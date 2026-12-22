#!/usr/bin/env node
/* Review Wrangler D1 JSON exported via: wrangler d1 execute ... --json > PRIVATEFILE */
import {readFileSync} from 'node:fs';
const pathname=process.argv[2];
if(!pathname){console.error('Usage: node scripts/receiver-review.mjs path/to/PRIVATE-inbox.json');process.exit(2);}
let json;try{json=JSON.parse(readFileSync(pathname,'utf8'));}catch(e){console.error('Unable to parse JSON export:',e.message);process.exit(1);}
const rows=Array.isArray(json)?json.flatMap(group=>group.results||[]):json.results||[];
console.log(`${rows.length} submission(s); information is self-reported until independently corroborated.`);
for(const r of rows){
  const iso=new Date(Number(r.created_at)*1000).toISOString();
  console.log('\n---');
  console.log('Receipt:',r.id,'\nAt:',iso,'\nEvidence tier:',r.evidence_level,'\nReview status:',r.review_status);
  for(const f of ['identity','discovered_via','interaction_mode','message','evidence_url','reviewer_notes']){
    // Escaped in output to prevent untrusted message data being interpreted as terminal control codes.
    console.log(f+':',JSON.stringify(r[f]??''));
  }
}
