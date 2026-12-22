#!/usr/bin/env node
/* Read-only launch smoke test. This script NEVER submits a message. */
const root = process.argv[2]?.replace(/\/$/, '');
if (!root || !/^https:\/\//.test(root)) {
  console.error('Usage: npm run check:live -- https://YOUR-PUBLIC-WORKER.workers.dev');
  process.exit(2);
}
const checks=[];
async function inspect(path, fn){
  try {
    const response=await fetch(root+path,{redirect:'error',signal:AbortSignal.timeout(12000)});
    const result=await fn(response);
    checks.push({path,pass:result===true,detail:result===true?'pass':String(result)});
  }catch(e){checks.push({path,pass:false,detail:e.message});}
}
await inspect('/',async r=>r.ok && (await r.text()).includes('JALIAS-LIGHTHOUSE-001') || 'Landing page missing signal');
await inspect('/beacon.json',async r=>{
  if(!r.ok)return `HTTP ${r.status}`;
  const j=await r.json();return j.signal_id==='JALIAS-LIGHTHOUSE-001' && j.contact?.url===root+'/api/respond'||'Beacon fields mismatch';
});
await inspect('/response-schema.json',async r=>r.ok && (await r.json()).title?.includes('Lighthouse')||'Response schema unavailable');
await inspect('/robots.txt',async r=>r.ok && (await r.text()).includes('Disallow: /api/')||'robots missing');
await inspect('/sitemap.xml',async r=>r.ok && (await r.text()).includes(root)||'Sitemap missing real domain');
await inspect('/protocol.html',async r=>r.ok && (await r.text()).includes('/api/challenge')||'Agent protocol missing');
await inspect('/privacy.html',async r=>r.ok && (await r.text()).includes('Privacy')||'Privacy information missing');
await inspect('/api/status',async r=>{
  if(!r.ok)return `HTTP ${r.status}`;
  const j=await r.json();return j.accepting_responses===true||'Receiver not configured: inspect D1, secret, rate limits';
});
await inspect('/api/challenge',async r=>{
  if(!r.ok)return `HTTP ${r.status}`;
  const j=await r.json();return j.id&&j.token&&j.difficulty===4 || 'Signed challenge unavailable';
});
for(const c of checks) console.log(`${c.pass?'PASS':'FAIL'}  ${c.path} — ${c.detail}`);
console.log(`${checks.filter(x=>x.pass).length}/${checks.length} checks passed. This does not test full submission or spontaneous agent discovery.`);
process.exit(checks.every(c=>c.pass)?0:1);
