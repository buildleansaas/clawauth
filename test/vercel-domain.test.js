import test from 'node:test';
import assert from 'node:assert/strict';
import { createActionRequest } from '../src/action-request.js';
import { createVercelDomainPurchaseIntent } from '../src/vercel-domain.js';

test('creates a human-approved Vercel domain purchase intent with spend cap', () => {
  const intent = createVercelDomainPurchaseIntent({
    domain: 'DearPediatrician.com',
    project: 'dearpediatrician',
    years: 1,
    maxAmountUsd: 25,
    autoRenew: false,
  });

  assert.equal(intent.subject, 'dearpediatrician.com');
  assert.equal(intent.constraints.maxAmount.value, 25);
  assert.equal(intent.constraints.autoRenew, false);
  assert.deepEqual(intent.riskLabels.includes('money'), true);
  assert.equal(intent.executionPlan.at(0).path, '/v1/registrar/domains/dearpediatrician.com/availability');
  assert.equal(intent.executionPlan.at(3).method, 'POST');
  assert.equal(intent.executionPlan.at(4).path, '/v10/projects/dearpediatrician/domains');
  assert.deepEqual(intent.forbiddenData.includes('raw_card_number'), true);
});

test('requires a max spend before money-moving action can be prepared', () => {
  assert.throws(() => createVercelDomainPurchaseIntent({
    domain: 'dearpediatrician.com',
    project: 'dearpediatrician',
    years: 1,
  }), /maxAmountUsd/);
});

test('wraps intent in expiring approval request and conservative policy', () => {
  const intent = createVercelDomainPurchaseIntent({
    domain: 'dearpediatrician.com',
    project: 'dearpediatrician',
    years: 1,
    maxAmountUsd: 25,
  });
  const packet = createActionRequest(intent, {
    now: '2026-05-03T05:00:00.000Z',
    requestId: 'car_test',
    signingSecret: 'test-secret',
  });

  assert.equal(packet.request.status, 'needs_human_approval');
  assert.equal(packet.request.policy.requiresHumanApproval, true);
  assert.equal(packet.request.policy.oneTimeUse, true);
  assert.equal(packet.request.expiresAt, '2026-05-03T05:10:00.000Z');
  assert.notEqual(packet.signature, 'UNSIGNED_DRY_RUN');
  assert.match(packet.approval.url, /car_test/);
});
