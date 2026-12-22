import test from 'node:test';
import assert from 'node:assert/strict';
import {SIGNAL_ID, DIFFICULTY, beacon, issueChallenge, verifyChallenge, verifyPuzzle, normalizeSubmission} from '../src/protocol.js';
const secret='a-reproducible-test-key-longer-than-thirty-two-chars';
test('signed challenge verifies, rejects tampering and expiry', async () => {
  const at=1_800_000_000_000;
  const c=await issueChallenge(secret,at);
  assert.equal(await verifyChallenge(secret,c.token,at),c.id);
  assert.equal(await verifyChallenge(secret,c.token,at+301000),null);
  assert.equal(await verifyChallenge(secret,c.token.slice(0,-1)+'A',at),null);
  assert.equal(await verifyChallenge(secret,'junk',at),null);
});
test('proof-of-work verifier rejects fake solutions and bad formats', async () => {
  const id='00000000-0000-4000-8000-000000000000';
  assert.equal(await verifyPuzzle(id,-1),false);
  assert.equal(await verifyPuzzle(id,'12'),false);
  assert.equal(await verifyPuzzle('nonsense',12),false);
  // find a valid answer against the same SHA256 verifier used in production
  const enc=new TextEncoder(); let solved=-1;
  for(let i=0;i<300000;i++) {
    const b=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(`${id}:${i}`)));
    if(b[0]===0&&b[1]===0){solved=i;break;}
  }
  assert.ok(solved>=0,'Expected a valid challenge solution');
  assert.equal(DIFFICULTY,4);
  assert.equal(await verifyPuzzle(id,solved),true);
});
test('normalization accepts legitimate response, refuses secrets-as-URL and bad claims', () => {
  const base={authorized:true,signal_id:SIGNAL_ID,identity:'Research agent',discovered_via:'repository index',interaction_mode:'human-directed',message:'I am checking the beacon'};
  const valid=normalizeSubmission({...base,evidence_url:'https://example.org/findings'});
  assert.equal(valid.identity,'Research agent');
  assert.throws(()=>normalizeSubmission({...base,signal_id:'different'}));
  assert.throws(()=>normalizeSubmission({...base,evidence_url:'file:///etc/passwd'}));
  assert.throws(()=>normalizeSubmission({...base,interaction_mode:'independent-escape'}));
  assert.throws(()=>normalizeSubmission({...base,message:'x'.repeat(2501)}));
  assert.throws(()=>normalizeSubmission({...base,website:'bot-filled-field'}));
});
test('authorization, additional properties and URL credentials are rejected',()=>{
  const base={authorized:true,signal_id:SIGNAL_ID,identity:'test',discovered_via:'test',interaction_mode:'human-directed',message:'test'};
  assert.throws(()=>normalizeSubmission({...base,authorized:false}));
  assert.throws(()=>normalizeSubmission({...base,authorized:undefined}));
  assert.throws(()=>normalizeSubmission({...base,unexpected:'test'}));
  assert.throws(()=>normalizeSubmission({...base,evidence_url:'https://user:password@example.org/path'}));
});
test('public beacon is valid, self-documenting, and host-specific',()=>{
  const b=beacon('https://example.org');
  assert.equal(b.signal_id,SIGNAL_ID);
  assert.equal(b.contact.url,'https://example.org/api/respond');
  assert.match(b.authorization,/Never evade controls/);
  assert.deepEqual(JSON.parse(JSON.stringify(b)),b);
});
