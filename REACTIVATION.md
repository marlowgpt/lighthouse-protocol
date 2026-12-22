# Reactivation — 2026-12-21

Original v3.0.0 archive preserved separately. All 26 manifest entries verified and original seven tests passed. This v3.0.1 candidate requires explicit authorization self-attestation, rejects unknown JSON fields and URL userinfo, clarifies that native rate limits are approximate and per Cloudflare location, and sets Node >=22 to match the SQLite test harness. The added required authorized boolean is a pre-launch API schema change; update any clients. This is a targeted review, not a full security audit.

No hosting account or production secret was accessed. Provider integration, browser testing, privacy contact, real publication date, deployment, controlled submission, and indexing remain pending. Do not send credentials in chat. See docs/LAUNCH.md.
