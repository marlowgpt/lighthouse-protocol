# Build verification record — 2026-10-16

## Checks completed

- Node.js local test suite: **7/7 passing** (`npm test`), including a real SQLite-backed simulation of the D1 schema.
- HMAC token validation: valid accepted, tampered or expired rejected.
- Proof-of-work verifier: valid accepted, malformed rejected.
- Submission schema: accepts permitted fields, rejects invalid signal ID, unsupported mode, excessive message and forbidden URLs.
- Worker receiver: succeeds with valid signed challenge, saves exactly one private message, rejects challenge replay (HTTP 409).
- Receiver fails closed when secret or D1 table is not configured.
- Streamed request body rejects payloads over 8 KiB; static and beacon routes are checked in local unit tests.
- Public response JSON Schema parses successfully.

## Checks not completed

- Cloudflare Wrangler installation / development-server smoke test: dependency installation stalled in this environment; its installation and production behavior **remain unverified**.
- Public deployment, DNS, third-party search indexing, provider rate-limiting behavior, live D1 performance, and real authorized agent submission: all **pending operator-controlled deployment**.
- Visual browser screenshot test was attempted but the headless browser did not finish in this container. Page styling is included but not marked visually approved.

**Project state:** Repository files complete, core logic locally tested. Public service not yet online.
