# ADR 0001: ClawAuth starts as an approval gateway, not a general agent runtime

## Status

Proposed

## Context

The fastest way to make agents useful is to let them take real authenticated actions. The fastest way to get hurt is to give them blanket credentials.

## Decision

ClawAuth will own secrets, policy, approval, capability issuance, connector execution, and audit. It will not own the agent runtime.

Agents integrate through CLI/MCP/tool wrappers and receive approval URLs or result handles, not raw credentials.

## Consequences

- ClawAuth can serve OpenClaw, Codex, Claude Code, Cursor, Devin, and custom agents.
- Users can self-host for trust and later upgrade to SaaS for convenience.
- Connectors become the expansion surface.
