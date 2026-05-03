import crypto from 'node:crypto';
import { payloadHash, signPayload } from './signing.js';

export function createActionRequest(intent, options = {}) {
  const now = options.now ? new Date(options.now) : new Date();
  const ttlSeconds = options.ttlSeconds ?? 600;
  const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);
  const request = {
    schemaVersion: 'clawauth.action_request.v0',
    requestId: options.requestId ?? `car_${crypto.randomUUID()}`,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    actor: options.actor ?? 'agent',
    status: 'needs_human_approval',
    riskLevel: intent.riskLevel,
    intent,
    policy: defaultPolicyFor(intent),
  };
  const hash = payloadHash(request);
  return {
    request,
    payloadHash: hash,
    signature: signPayload(request, options.signingSecret) ?? 'UNSIGNED_DRY_RUN',
    approval: {
      method: 'human_callback',
      url: `${options.approvalBaseUrl ?? 'https://clawauth.local/approve'}/${request.requestId}?hash=${hash.slice(0, 16)}`,
      expiresAt: request.expiresAt,
    },
  };
}

export function defaultPolicyFor(intent) {
  const labels = new Set(intent.riskLabels ?? []);
  const requiresHuman = labels.has('money') || labels.has('identity') || labels.has('destructive') || labels.has('reputation');
  return {
    requiresHumanApproval: requiresHuman,
    requiresFreshProviderStateCheck: labels.has('money'),
    oneTimeUse: true,
    maxTtlSeconds: 600,
    denyIfPayloadChanges: true,
  };
}
