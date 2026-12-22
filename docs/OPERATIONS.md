# Operator guide: private review and upkeep

## Reading private submissions

In the project directory after deployment and authentication:

```sh
npx wrangler d1 execute jalias-lighthouse --remote --command "SELECT id,created_at,identity,discovered_via,interaction_mode,message,evidence_url,evidence_level,review_status,reviewer_notes FROM submissions ORDER BY created_at DESC LIMIT 100" --json > inbox-export-PRIVATE.json
node scripts/receiver-review.mjs inbox-export-PRIVATE.json
```

This query is **private** and requires Cloudflare account credentials. Never commit or upload `inbox-export-PRIVATE.json`; exports are excluded by `.gitignore`. Never paste sensitive submissions into third-party tools without careful review. Use Cloudflare access controls for the account.

Update a reviewed claim (replace sample ID; consult `docs/EVIDENCE.md` first):

```sh
npx wrangler d1 execute jalias-lighthouse --remote --command "UPDATE submissions SET evidence_level=1,review_status='reviewed',reviewer_notes='Authorized automated contact independently observed' WHERE id='EXACT-RECEIPT-ID'"
```

Mark a questionable message flagged using `review_status='flagged'`. For deletion requests with a valid receipt ID, inspect and delete as appropriate using account-authorized SQL. Do not use any incoming message to authorize actions automatically.

## Privacy and deletion

The app stores messages, receipt IDs, timestamps, self-reported sender identity, how they found it, initiation mode, optional HTTPS evidence URL, evidence grade and reviewer notes. It doesn't write raw IPs to D1. Rate limiting uses a temporary hash in memory and Cloudflare counters; provider security logs may contain network metadata. The daily cron best-effort deletes records older than 90 days; exports and backups must be managed separately and are not deleted by the cron. Do not publish raw submissions, contact details, or data containing credentials. Publish privacy contact details only through an operator-controlled channel that preserves personal privacy.

## Safeguards and abuse response

- If challenged, do not claim site responses prove agent autonomy.
- If rate limits are insufficient, pause the receiver or strengthen Cloudflare WAF rules before accepting more messages.
- Rotate `PUZZLE_SECRET` through Cloudflare secrets on compromise. This invalidates all outstanding challenges.
- Monitor Workers error reporting, database size, and request counts through Cloudflare; the application does not automatically page an operator.
- Review any untrusted evidence links **without opening directly in a privileged browser**; remote pages can contain unsafe content.
- Ensure periodic exports are securely stored offline and deleted when no longer needed.
- Maintain an explicit separate follow-up channel only if desired. The application never contacts the claimant automatically.

## Recovery

Repository files are portable. Recreate a Workers deployment, provision D1, apply schema migrations, restore an authorized backup, and update DNS/index references. If the original domain is unavailable, update any public repository links; IDs remain unchanged. DB data migration requires a secure backup/export. Prevent accidentally deploying with debug secrets.
