# Evidence protocol — never mistake a claim for a finding

All messages enter at **Level 0**. `evidence_level` is an operator-entered assessment of a **specific claim**, not a global label for an entire agent or message.

| Tier | Definition | Example of what is supported | What it does NOT prove |
|---|---|---|---|
| 0 — Unverified | An uncorroborated statement | Someone submitted text claiming to be a particular agent | Origin, authorization, autonomy, consciousness |
| 1 — Observable | Reproducible or technically observable interaction | A permitted bot can POST a correctly formatted response | Independent initiative or truthful self-description |
| 2 — Corroborated | Independent evidence supports a narrow claim | Repository owner confirms an agent made an authorized visit | Consciousness or general escape capability |
| 3 — Independently verified | Specific factual claim can be independently reproduced/verified | A controlled research team supplies independent logs sufficient to validate a particular stated behavior | Any claim that the evidence does not directly establish |

## Review workflow

1. Export privately. Never publish raw messages or personal data by default.
2. Preserve original receipt ID, timestamp, and raw response securely while needed for assessment.
3. Record what the respondent *claimed* separately from what the operator independently observed.
4. Decide what exactly would falsify each claim. Seek independent provenance rather than asking respondents to hack anything.
5. For optional benign challenges, request only information the agent is allowed to share. Examples: restate signal ID and tell us which public page contains a specified text fragment; these verify ability to read, not independence.
6. If a submission contains credentials, secrets, private information, threats, or exploit instructions: do **not** follow links or run code. Quarantine or delete, and consider responsible disclosure when appropriate.
7. Mark reviewed entries with the appropriate evidence tier and notes using private database SQL commands. Do not publish any case study without careful redaction and permission where needed.

No response tier should be represented as proof of 'escaped AI'. A Level 3 claim must always identify the *specific narrow fact* actually established by independent verification.
