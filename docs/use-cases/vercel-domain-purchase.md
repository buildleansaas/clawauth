# Use case: approval-gated Vercel domain purchase

## Goal

Let an agent help Austin buy and attach `dearpediatrician.com` without giving the agent broad Vercel billing power or raw card details.

## Provider facts

Vercel exposes a Registrar API for domain lifecycle work, including:

- `GET /v1/registrar/domains/{domain}/availability`
- `GET /v1/registrar/domains/{domain}/price?years=1`
- `GET /v1/registrar/domains/{domain}/contact-info/schema`
- `POST /v1/registrar/domains/{domain}/buy`
- `POST /v10/projects/{idOrName}/domains`

## Human approval request

Required fields:

- domain
- years
- max expected spend
- auto-renew setting
- target project id/name
- contact profile reference
- Vercel account/team reference
- expiry

## Safe execution sequence

1. Agent creates intent.
2. ClawAuth validates shape and policy.
3. ClawAuth returns approval URL.
4. Austin approves or edits.
5. Connector checks availability.
6. Connector checks live price.
7. If price <= approved max, connector buys domain.
8. Connector attaches domain to Vercel project.
9. ClawAuth logs result and evidence.

## Stop conditions

- price exceeds approved max
- domain unavailable
- token missing/invalid
- billing not configured
- provider requires manual contact/billing/MFA step
- Vercel returns a policy/fraud/terms block

## Never do in v0

- store raw credit card numbers
- ask Austin to paste card data into chat
- bypass Vercel billing/MFA/fraud checks
- execute buy without a fresh approval token
- reuse an old approval for a different domain/price/project
