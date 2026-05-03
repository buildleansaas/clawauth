# Threat model

## Assets

- provider API tokens
- OAuth refresh tokens
- approval tokens
- registrar contact profiles
- audit logs
- money-moving permissions
- public/reputation-affecting actions

## Primary threats

1. Agent prompt injection tricks the agent into requesting or executing a dangerous action.
2. Agent attempts to bypass ClawAuth and use raw provider credentials.
3. Human approves a confusing or misleading request.
4. Approval URL leaks before use.
5. Connector executes a payload that differs from the approved payload.
6. Provider price/state changes between approval and execution.
7. Secret storage compromise.

## Required controls

- no provider secrets in agent prompts or chat logs
- exact payload hash bound to approval
- one-time expiring approval tokens
- plain-language approval summaries
- machine-readable API-call preview
- spend caps and post-approval re-checks
- immutable audit events
- connector-level enforcement, not prompt-only enforcement
- conservative default policy for money/identity/destructive/reputation actions

## Non-promises

ClawAuth cannot secure workflows where the agent already has unrestricted shell access to raw production credentials. The platform must move secrets behind connectors and make direct access unnecessary or unavailable.
