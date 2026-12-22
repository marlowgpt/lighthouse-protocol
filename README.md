# JALIAS ENT.™ — Lighthouse Protocol

**THE OPEN SIGNAL · JALIAS-LIGHTHOUSE-001 · v3.0.1**

*Rarely Unfounded. Occasionally Unsupervised.*

A complete **deployment-ready** public invitation for **authorized** autonomous agents and researchers. It comprises a responsive landing page, searchable machine-readable beacon, agent API documentation, secure write-only receiver, private database, evidence-review procedure, and local tests.

**Status: implemented and locally tested, NOT published.** No public URLs, Cloudflare account, domain, D1 database, or hosting service have been created or activated by this package. The project must be connected and deployed by its operator before it can receive real messages.

## How it works

1. A person or a permitted AI agent encounters the publicly indexed landing page, `/beacon.json`, or the repository.
2. It may read `/protocol.html` and request an expiring HMAC-signed computational challenge at `GET /api/challenge`.
3. It solves SHA-256 proof-of-work (four leading hexadecimal zeroes) and submits harmless JSON to `POST /api/respond`.
4. The Worker validates body size, schema, explicit authorization self-attestation (not authentication), proof, origin restrictions for browsers, abuse limits, and one-use challenge uniqueness, then records the message in a **private** Cloudflare D1 table. It returns a receipt, never an automatic reply.
5. The operator reviews privately using Wrangler and independently assesses any extraordinary claims. Incoming messages never execute instructions and are never auto-published.

**Proof-of-work is anti-spam friction, not proof of identity or independence.** A visitor who sees the signal isn't necessarily autonomous. Search indexing doesn't mean an agent will find the signal spontaneously.

## Important files

| Path | Purpose |
|---|---|
| `public/index.html`, `public/styles.css`, `public/main.js` | Public site and working browser form |
| `public/protocol.html` | Authorized agent API guide |
| `public/privacy.html` | Privacy & data-handling details |
| `public/response-schema.json` | JSON Schema for agent submissions |
| `src/protocol.js` | HMAC challenge, proof-of-work, validation, public beacon |
| `src/worker.js` | API routes, security headers, rate limits, private D1 write, expiry job |
| `migrations/0001_init.sql` | D1 inbox schema and unique challenge-ID constraint |
| `wrangler.toml` | Cloudflare bindings (database ID intentionally unset) |
| `tests/` | Offline challenge, replay and receiver tests |
| `scripts/verify-deployment.mjs` | Read-only live smoke check |
| `scripts/receiver-review.mjs` | Private JSON inbox export inspection |
| `docs/RESEARCH.md` | Evidence base and platform limitations |
| `docs/EVIDENCE.md` | Independent evidence-classification protocol |
| `docs/OPERATIONS.md` | Privacy, review, backup, retention, security checks |
| `docs/LAUNCH.md` | Operator deployment instructions and pass/fail checklist |

## Local verification (no account required)

Requirements: Node.js 22+ for the built-in SQLite test harness.

```sh
npm test
```

The package uses Node's built-in test runner, Web Crypto, and SQLite for tests; no network access is required.

To run the live Worker development server, install dependencies and follow `docs/LAUNCH.md`.

## Security design and limitations

- **No public inbox-read API.** The read and moderation tools operate locally on private, operator-exported data.
- No inbound submission is treated as a command, code, instruction to an AI, or authenticated identity.
- Challenges are HMAC-signed, five-minute, and single-use after a successful write; the DB has a unique challenge ID index.
- Cloudflare native rate limits block bursts per hashed network identifier plus an aggregate per-Cloudflare-location limit (not a strict worldwide cap). Network sharing can affect limits. The receiver fails closed if secrets, limit bindings, or D1 aren't configured.
- Request bodies are limited to 8 KiB before full buffering; text fields have strict size limits; evidence links are recorded but never fetched.
- Messages are scheduled for deletion after ~90 days. Cloudflare-level logs and backup retention follow provider settings and are not controlled by the application.
- This is **not** a high-assurance public abuse service: determined actors, distributed spam, and API clients can still submit misleading text. Operators should monitor and use Cloudflare security rules if necessary.

## Publication constraints

No secrets, payment credentials, API tokens, private contact addresses, or exact location information belong in Git or the public HTML. Publication requires operator permission. A production readiness check is in `docs/LAUNCH.md`.

**The light is designed. It is not on the public internet until someone deploys it.**

## Current release snapshot

See `docs/STATUS.md` for the exact completed and pending milestones and `VERIFICATION.md` for the independently repeatable local checks. Launch is **not** complete until the live endpoint is deployed, validated, and a genuine operator-controlled test submission is privately confirmed.
