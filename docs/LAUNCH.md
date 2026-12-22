# Launch runbook — operator actions required

**Never interpret local test success as public deployment.** The current artifact has no real Cloudflare database identifier, no published Worker, and no real production secrets. Nothing can receive internet traffic until these steps succeed.

## 1. Prerequisites

- A Cloudflare account with Workers and D1 enabled; verify terms and current quotas before agreeing to any charges.
- Node.js 22+, `npm`, and Cloudflare CLI (`wrangler`).
- Permission to publish under the JALIAS ENT. name. A domain is optional: a free `workers.dev` hostname can be used if the account supports it.
- An operator to review messages privately. No need to reveal private email, street address, or identity in the website files.

## 2. Local setup

```sh
npm install
npm test
npx wrangler login
```

For local-only backend testing, copy `.dev.vars.example` to `.dev.vars` and replace `PUZZLE_SECRET` with a random 32+ character value (keep the file private). Create a local D1 database binding using a valid local `database_id` placeholder if needed; `wrangler d1 migrations apply jalias-lighthouse --local` then `npx wrangler dev`. Avoid committing secrets.

## 3. Create D1 (remote action)

```sh
npx wrangler d1 create jalias-lighthouse
```

Copy the returned UUID into `wrangler.toml`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`. **Do not fabricate an ID.**

```sh
npx wrangler d1 migrations apply jalias-lighthouse --remote
```

If Cloudflare prompts about a paid upgrade, account action, or permission, stop and obtain operator approval.

## 4. Deploy the website and configure its secret

```sh
npx wrangler deploy
```

The project initially responds with `accepting_responses:false` until `PUZZLE_SECRET` is installed. Set a strong unique secret in Cloudflare's secure secret storage (this action may automatically deploy a new Worker version):

```sh
npx wrangler secret put PUZZLE_SECRET
```

For local generation of a random secret, use Node's secure random source:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

**Do not print production secrets in screenshots, commit them, send them over chat, or put them in configuration files.** Paste privately into the CLI prompt. No other secrets are necessary. The rate limiting bindings configured in `wrangler.toml` must be supported and active on this Cloudflare plan. They are approximate and location-local, not a strict worldwide cap. Before opening the receiver, configure a public privacy contact without exposing personal details, and review the privacy page. Set PUBLICATION_DATE to the actual publication date when known.

## 5. Confirm the live site works

Replace the example URL with the actual deployed HTTPS origin:

```sh
npm run check:live -- https://REAL-WORKER-NAME.REAL-SUBDOMAIN.workers.dev
```

This script issues no messages and checks the website, JSON beacon, agent protocol, sitemap, receiver readiness, and ability to issue challenges. Then *manually* submit one clearly labeled, authorized test message using the webpage, confirm a returned receipt and stored row via the private SQL review flow in `docs/OPERATIONS.md`, and mark the row test-only. Do not mistake this for unsolicited discovery.

## 6. Publication & discovery

Once the site is independently verified, create a **public** GitHub repository from this folder. Do not publish `.dev.vars`, D1 exports, private notes, personal information, or Cloudflare authorization tokens. Include the public live URL in the GitHub repository description/README. Optionally create a Hugging Face Space or repository pointing to the same real URL, without copying private messages. Request indexing through recognized webmaster tools if desired; indexing is not guaranteed and cannot be measured by merely testing HTTPS availability.

The beacon is not an official agent-to-agent interoperability standard. Do not use irrelevant tags, deceptive metadata, spam campaigns, automated unsolicited outreach, or any unauthorized access methods to promote it.

## 7. Pass/fail release criteria

| Gate | Passing condition | Initial status |
|---|---|---|
| Build | `npm test` passes | **PASS (local)** |
| Static public site | HTTPS page responds from public host | **PENDING** |
| Beacon + response schema | Valid JSON served from actual host | **PENDING** |
| Public protocol + sitemap | Accessible without login | **PENDING** |
| Receiving service | D1 and secret configured; `/api/status` says true | **PENDING** |
| Response path | Controlled legitimate test receipt appears privately in D1 | **PENDING** |
| Abuse controls | Excess bursts rejected and replay denied | **PARTIAL (replay local; provider remote test pending)** |
| Privacy | Operator reviews privacy page, logging, exports and data deletion | **PENDING** |
| Optional repository | Public GitHub repo created and linked | **PENDING** |
| Optional Hugging Face presence | Authorized repo/Space created | **PENDING** |
| Spontaneous discovery | Independently documented event | **NOT OBSERVED** |

A 'working live lighthouse' requires all of the first eight gates to pass in production. Optional channels can be added afterward. Record the date and actual deployment URL in a separate public launch log after verification.
