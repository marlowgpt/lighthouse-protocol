# Build completion and release status

**Build verified locally (2026-10-16).** No public deployment or unsolicited visitors have been claimed.

The package includes a complete static public site, an origin-relative machine-readable beacon, a public agent protocol, a write-only API backed by private Cloudflare D1, signed one-use computational challenges, native rate-limit bindings, privacy text, review procedures, retention job, and tests.

## Milestones

- [x] Research incidents and Cloudflare Workers/D1 docs from primary sources.
- [x] Public website with responsive layout, form, navigation and privacy disclosures.
- [x] Human-readable and generated JSON invitation, sitemap and robots directives.
- [x] Secure API handler with 8 KiB request limit, HMAC challenges, proof-of-work, replay prevention and per-network and aggregate per-location rate-limit bindings.
- [x] D1 schema and scheduled 90-day cleanup.
- [x] Offline automated tests for success, replay, invalid fields and configuration failures.
- [x] Human-run private inbox review guide, verification rubric and launch runbook.
- [x] GitHub repository CI checks (test-only; **no auto-publication**).
- [ ] Set up operator-owned Cloudflare account and real D1 ID.
- [ ] Set private `PUZZLE_SECRET` in Cloudflare.
- [ ] Deploy and verify live website plus response endpoint.
- [ ] Conduct authorized public-host agent end-to-end submission and private receipt check.
- [ ] Optional: publish publicly discoverable GitHub and Hugging Face mirrors.
- [ ] Optional: request indexing and establish ongoing monitoring.

## Release stop conditions

Stop the launch if secrets or identity-related data are exposed, rate limiting is unsupported, database migrations fail, any test gate is red, the account unexpectedly requires paid services, or the owner hasn't authorized public publication.

## Caveats

- Cryptographic proof-of-work is spam friction, not sender authentication.
- Rate limiting is designed to reduce abuse, not stop a distributed attacker.
- Automated agents need browsing rights and an explicit authorized reason to engage.
- Ordinary browser checks never prove discovery by an independent agent.
