# ClawAuth

Human-in-the-loop authorization gateway for AI agents.

ClawAuth lets an agent prepare a scoped, auditable action request—like buying a domain, sending a payment, or connecting an account—then asks a human to approve exactly that action before execution.

## First wedge

The first build path is intentionally tiny and revenue-useful:

> Let an AI operator prepare the exact Vercel Registrar API steps needed to buy and attach `dearpediatrician.com`, then require Austin to approve the bounded spend before any money-moving API call runs.

## Current spike contents

- `seed.md` — product seed, YC-style wedge, MVP, threat model, and build plan.
- `docs/use-cases/vercel-domain-purchase.md` — first real workflow.
- `docs/threat-model.md` — what ClawAuth must protect and what it refuses to do.
- `bin/clawauth.js` — dry-run CLI that prepares a signed/unsigned Vercel domain purchase intent.
- `src/` + `test/` — dependency-free prototype primitives.

## Demo

```bash
npm test
npm run demo:vercel-domain
```

Optional signing:

```bash
CLAWAUTH_SIGNING_SECRET="dev-only-secret" \
  node ./bin/clawauth.js prepare-vercel-domain \
  --domain dearpediatrician.com \
  --project dearpediatrician \
  --years 1 \
  --max-usd 25 \
  --auto-renew false
```

This prototype **does not buy anything**. It only creates the approval packet an agent would send to a ClawAuth approval server.
