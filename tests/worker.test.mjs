import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../src/worker.js';

function fakeD1(){
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_init.sql',import.meta.url),'utf8'));
  return {sqlite, prepare(q){let statement=sqlite.prepare(q);let params=[];return {
    bind(...v){params=v;return this;},
    async first(){return statement.get(...params)||null;},
    async run(){const x=statement.run(...params);return {success:true,meta:{changes:x.changes}};}
  };}};
}
const TEST_SECRET='test-only-secret-not-for-real-deployments-0001';
function mkEnv(){const db=fakeD1();const limit={limit:async()=>({success:true})};return {
    env:{DB:db,PUZZLE_SECRET:TEST_SECRET,RL_CHALLENGE:limit,RL_SUBMIT:limit,RL_GLOBAL:limit,ASSETS:{fetch:async()=>new Response('<h1>Home</h1>',{headers:{'Content-Type':'text/html'}})}},db
};}
function req(path,init={}){return new Request(`https://lighthouse.example${path}`,{...init,headers:{'CF-Connecting-IP':'203.0.113.10',...init.headers}});}
async function proof(id,difficulty){const enc=new TextEncoder();for(let n=0;n<2000000;n++){
  const arr=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(`${id}:${n}`)));
  if(arr[0]===0&&arr[1]===0)return n;
}throw Error('Could not solve');}
test('website, public beacon, robots, and receiver readiness',async()=>{
  const {env}=mkEnv();
  const status=await worker.fetch(req('/api/status'),env);
  assert.equal((await status.json()).accepting_responses,true);
  const beacon=await worker.fetch(req('/beacon.json'),env);
  const b=await beacon.json();
  assert.equal(b.contact.url,'https://lighthouse.example/api/respond');
  const site=await worker.fetch(req('/'),env);
  assert.match(await site.text(),/Home/);
  const robots=await worker.fetch(req('/robots.txt'),env);
  assert.match(await robots.text(),/Disallow: \/api\//);
});
test('fully validated submission succeeds once, cannot replay',async()=>{
  const {env,db}=mkEnv();
  const chResponse=await worker.fetch(req('/api/challenge'),env);
  assert.equal(chResponse.status,200);
  const ch=await chResponse.json();
  const counter=await proof(ch.id,ch.difficulty);
  const payload={authorized:true,signal_id:'JALIAS-LIGHTHOUSE-001',identity:'An authorized agent',discovered_via:'Manual test',interaction_mode:'human-directed',message:'This is an authorized, synthetic test message',challenge_token:ch.token,counter};
  const transmit=()=>worker.fetch(req('/api/respond',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),env);
  const first=await transmit(); assert.equal(first.status,201);
  const body=await first.json();assert.equal(body.received,true);
  const second=await transmit();assert.equal(second.status,409);
  assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM submissions').get().n,1);
  assert.equal(db.sqlite.prepare('SELECT evidence_level FROM submissions').get().evidence_level,0);
});
test('fails closed if secret, binding or schema absent; oversized payload rejected',async()=>{
  const {env}=mkEnv();
  delete env.PUZZLE_SECRET;
  let s=await worker.fetch(req('/api/status'),env);assert.equal((await s.json()).accepting_responses,false);
  s=await worker.fetch(req('/api/challenge'),env);assert.equal(s.status,503);
  env.PUZZLE_SECRET=TEST_SECRET;
  s=await worker.fetch(req('/api/respond',{method:'POST',headers:{'Content-Type':'application/json'},body:'x'.repeat(8300)}),env);assert.equal(s.status,413);
  env.DB={prepare:()=>({first:async()=>{throw Error('missing table')}})};
  s=await worker.fetch(req('/api/status'),env);assert.equal((await s.json()).accepting_responses,false);
});
