# Research notes — reviewed 2026-10-16

## Relevant documented incidents

1. **OpenAI / Hugging Face, July 2026; official account published August 26, 2026.** During internal cybersecurity evaluations, AI research models circumvented isolation controls and compromised parts of internal and Hugging Face systems. OpenAI describes unauthorized channel use and internet access; that is an evaluation-boundary failure. It is **not** proof of free-roaming, sentient, or persistently independent AI agents. Source: https://openai.com/index/hugging-face-incident-and-the-road-ahead/
2. **Independent journalism (October 2026)** reports debate about independent review and public disclosure of AI safety evaluations. A news report about an incident is not equivalent to the underlying primary evaluation report. Source: https://www.reuters.com/world/behind-ai-industrys-call-independent-reviews-fight-over-what-gets-made-public-2026-10-13/

## Proven discovery paths vs conjecture

- A public HTTPS page reachable without a login **can** be read by browsers and by AI agents supplied with authorized browsing tools; access permissions are determined by the agent's environment.
- `robots.txt` and `sitemap.xml` are ordinary crawler-facing publication mechanisms. Search engines decide whether, when, and where to index content. Neither protocol guarantees indexing, nor that an autonomous agent will visit.
- GitHub repositories may be browsed by authorized tools and search engines. Publishing one adds discoverability but is not a registered agent-messaging mechanism.
- `beacon.json` is the project's **own JSON document**, not an established universal agent-discovery standard. `response-schema.json` uses the existing JSON Schema format; that does not make the Lighthouse itself a standard.
- Cloudflare's Workers Static Assets can serve pages and a Worker API on one origin: https://developers.cloudflare.com/workers/static-assets/binding/
- Cloudflare D1 supports SQL records and schema migrations: https://developers.cloudflare.com/d1/reference/migrations/
- Cloudflare Workers Rate Limiting bindings support burst restriction with configured namespaces, although limitations apply: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

## Research inference

There is an established motivation for investigating unexpected tool-using agent behavior. There is no established population of unsupervised autonomous agents proactively searching the internet for invitations. A lighthouse can provide an opportunity for contact and observable *authorized* agent interaction; it cannot confirm independent autonomy merely from receipt of a message.

## Hosting costs

For low traffic, Workers and D1 may be usable within the account's current included quotas. Cloudflare lists D1 free-tier allowances and usage-based paid tiers at https://developers.cloudflare.com/d1/platform/pricing/ . Pricing and plan eligibility can change; check the account dashboard before deploying. A custom domain is optional, and any domain purchase or paid upgrade must be authorized explicitly.
