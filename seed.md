# ClawAuth Seed

## One-liner

ClawAuth is the human-in-the-loop authorization layer for AI agents: agents can prepare powerful authenticated actions, but humans approve the exact scoped capability before credentials, money, accounts, or external writes are used.

## Product thesis

AI agents are becoming capable enough to deploy apps, buy domains, configure SaaS accounts, send money, post content, and operate businesses. The blocker is not intelligence; it is trust.

Today the choices are bad:

1. Give the agent broad API keys/session cookies/card access and hope it behaves.
2. Make the human manually complete every workflow and lose the leverage.
3. Build one-off approval glue for each provider.

ClawAuth is the missing middle: a reusable approval gateway where an agent asks for a one-time, policy-checked capability, the human approves or edits it, and the system executes only that bounded action with a permanent audit trail.

## YC-style framing

### Problem

Developers and operators want agents to finish real-world tasks, but credentialed actions are where the workflow collapses: payment, OAuth, account setup, domain registration, production deploys, social posting, DMs, email sends, destructive database changes, and anything with reputational or financial risk.

### Initial customer

Technical founders and AI-heavy operators who already run agents through tools like OpenClaw, Codex, Claude Code, Cursor, Devin, or custom MCP servers.

They have:

- many API keys and SaaS accounts
- repeated small but sensitive actions
- willingness to self-host if trust is not solved yet
- acute pain around “agent did 90%, now I have to babysit the last 10%”

### Wedge

Start with a narrow, obviously useful action: safely buying and attaching a Vercel domain.

Why it is a good wedge:

- concrete financial action
- API exists
- provider billing can hold the card, so ClawAuth avoids raw card handling
- exact max spend can be shown before approval
- DNS/project attachment is easy to audit
- domain purchase is common in startup workflows

First real target: `dearpediatrician.com` through Vercel Registrar API.

### Why now

- Agent tools are crossing from code-editing into business operations.
- MCP/OAuth/provider APIs are improving, but approval UX is fragmented.
- Users want autonomous leverage without giving agents blanket authority.
- Open-source + hosted hybrid products like Postiz prove users will adopt self-hostable control planes when trust matters.

## What ClawAuth is

A secure authorization gateway with five primitives:

1. **Intent** — the agent declares exactly what it wants to do.
2. **Policy** — ClawAuth classifies risk and decides whether human approval, MFA, spend caps, provider scopes, or additional checks are required.
3. **Approval** — the human sees a plain-language approval page with exact API calls, scope, expiry, spend ceiling, and rollback notes.
4. **Capability** — approval creates a short-lived, one-time execution grant.
5. **Audit** — every request, approval, denial, execution, and result is recorded.

## What ClawAuth is not

- Not a password manager replacement.
- Not a raw credit-card vault for agents.
- Not a way to bypass provider terms, MFA, fraud controls, or platform approvals.
- Not a generic “let the bot click around with my logged-in browser forever” system.
- Not fully autonomous money movement in v1.

## Product shape

### Open-source core

- self-hostable approval gateway
- encrypted provider secrets
- policy engine
- CLI/MCP/tool wrappers
- local audit log
- connector SDK

### Hosted SaaS

- managed approval URLs
- mobile-friendly approval inbox
- team roles
- encrypted secret storage/KMS
- webhook callbacks
- audit export
- policy templates
- hosted connectors

### CLI

Developer-friendly entry point:

```bash
clawauth login
clawauth secrets set vercel --token-from-stdin
clawauth request vercel domain.buy dearpediatrician.com --max-usd 25
clawauth approvals list
clawauth run <approved-request-id>
```

### Agent interface

Agents should not need to know every provider's scary details. They call one wrapper:

```json
{
  "provider": "vercel",
  "action": "registrar.domain.buy",
  "subject": "dearpediatrician.com",
  "constraints": {
    "maxAmountUsd": 25,
    "years": 1,
    "autoRenew": false,
    "projectIdOrName": "dearpediatrician"
  }
}
```

ClawAuth returns either:

- `approved_capability` — execute within exact bounds
- `needs_human_approval` — show approval URL
- `denied`
- `blocked_by_policy`

## MVP v0

The MVP should be boring, explicit, and hard to misuse.

### Must-have

- Local/hosted approval request model.
- One-time signed approval URLs.
- Expiring requests.
- Risk labels: `read`, `write`, `money`, `identity`, `destructive`, `reputation`.
- Policy gates requiring approval for money, identity, destructive, or public-posting actions.
- Provider secret references, not raw secrets in requests.
- Vercel connector for domain availability, price, purchase, and project-domain attach.
- Dry-run mode by default.
- Audit log.
- Human approval queue.

### Explicit non-goals for v0

- No raw card storage.
- No generic browser-password autofill.
- No autonomous purchase without human approval.
- No bypassing provider MFA or fraud checks.
- No multi-provider marketplace before the Vercel wedge works.

## First build path: Vercel domain purchase

### Agent prepares

- domain: `dearpediatrician.com`
- years: `1`
- auto-renew: human choice
- max expected price: e.g. `$25`
- contact profile: pre-saved registrar contact reference
- target Vercel project: `dearpediatrician` or project id

### ClawAuth verifies

- domain syntax is valid
- provider connector is `vercel`
- action is `registrar.domain.buy`
- max spend exists
- expiry exists
- contact profile is referenced, not pasted into chat
- Vercel token is stored in ClawAuth, not in the agent prompt

### Approval page says

> Approve Vercel domain purchase?
>
> Domain: dearpediatrician.com  
> Years: 1  
> Auto-renew: false  
> Maximum spend: $25  
> Then attach to project: dearpediatrician  
> Expires: 10 minutes  
>
> API calls after approval:
>
> 1. GET /v1/registrar/domains/dearpediatrician.com/availability
> 2. GET /v1/registrar/domains/dearpediatrician.com/price?years=1
> 3. POST /v1/registrar/domains/dearpediatrician.com/buy
> 4. POST /v10/projects/dearpediatrician/domains

### Execution guardrails

- If price is above max, stop and ask again.
- If domain is unavailable, stop.
- If provider requires extra contact fields, stop and ask human to complete profile.
- If Vercel rejects payment/billing, stop; do not ask agent for card numbers.
- If attach fails, domain purchase remains logged with next manual remediation.

## Security model

### Secret handling

- Store provider secrets encrypted at rest.
- Self-host: libsodium/age envelope encryption with a local master key or cloud KMS.
- SaaS: KMS-backed envelope encryption, per-user data keys, audit every decrypt.
- Agent requests reference `secretRef`, never raw keys.
- Execution service decrypts only inside the connector runtime and only after an approved capability exists.

### Approval tokens

- short-lived
- one-time use
- signed
- bound to actor, request id, exact payload hash, and expiry
- revoked on edit/deny/timeout

### Policy

Default policy should be conservative:

- money: human approval always
- identity/OAuth/account creation: human approval always
- public post/message/email: human approval until user upgrades policy
- destructive infra/data changes: human approval + optional MFA
- read-only API calls: may be pre-approved with scopes/rate limits

### Bypass reality

A malicious or sloppy agent can ignore a wrapper if it has direct secrets. ClawAuth only works when:

- provider keys live in ClawAuth, not in the agent runtime
- agents get narrow tool wrappers instead of raw shell/env access
- CI/infra uses ClawAuth policies for sensitive actions
- logs make bypass attempts obvious

The product promise is not magic safety. It is **least-authority execution with visible approval gates**.

## Differentiation

Existing pieces:

- OAuth PKCE/device flow: auth handoff
- Stripe Checkout/PaymentIntent: payment approval/capture model
- GitHub App install flow: scoped app authorization
- password managers: secret storage
- Vercel MCP/API: provider operations
- agent frameworks: tool calling

ClawAuth combines them into a single agent-native control plane for approval, secrets, policy, execution, and audit.

## Product loops

1. User adds one provider key.
2. Agent completes one annoying sensitive task safely.
3. Audit log builds trust.
4. User adds more providers.
5. Team adds policies and shared approval inbox.
6. Connectors become distribution.

## First 7-day build plan

### Day 1 — seed + scaffold

- repo
- seed doc
- threat model
- Vercel domain workflow
- dry-run CLI that creates approval request JSON

### Day 2 — local approval server

- SQLite schema
- create request endpoint
- approval page
- approve/deny/edit
- signed capability token

### Day 3 — secret vault v0

- local encrypted secret store
- `clawauth secrets set/get-ref`
- no raw secrets in logs

### Day 4 — Vercel connector dry-run

- availability
- price
- contact schema
- simulated buy/attach plan

### Day 5 — Vercel connector live gated mode

- live read calls allowed
- live buy call requires approved capability
- max price guard

### Day 6 — OpenClaw/Codex adapter

- tool wrapper contract
- promptable skill/docs
- approval URL back to Telegram/web

### Day 7 — first dogfood

- prepare `dearpediatrician.com` purchase request
- Austin approval
- execute if approved
- log proof and failure modes

## Open questions

- Hosted SaaS name: ClawAuth vs ActionGate.
- Should the open-source repo be `clawauth` and hosted brand be `ClawAuth Cloud`?
- What KMS path first: local age key, cloud KMS, or both?
- How much should run as MCP vs CLI vs web app?
- What is the first hosted billing model: per-user, per-seat, per-approval, or connector bundle?

## Pitch draft

> ClawAuth is the approval and secrets control plane for AI agents. Instead of giving agents blanket API keys, browser sessions, or card access, teams store credentials once, define policies, and let agents request one-time capabilities. Humans approve sensitive actions through secure callback pages, and ClawAuth executes only the approved action with a full audit trail. We start with Vercel domain purchases because it is a concrete money-moving workflow every startup understands, then expand into deploys, SaaS setup, posting, email, and payments.
