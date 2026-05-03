#!/usr/bin/env node
import { createActionRequest } from '../src/action-request.js';
import { createVercelDomainPurchaseIntent } from '../src/vercel-domain.js';

const [command, ...argv] = process.argv.slice(2);

if (!command || ['-h', '--help', 'help'].includes(command)) {
  printHelp();
  process.exit(0);
}

try {
  if (command === 'prepare-vercel-domain') {
    const flags = parseFlags(argv);
    const intent = createVercelDomainPurchaseIntent({
      domain: flags.domain,
      projectIdOrName: flags.project,
      years: flags.years,
      maxAmountUsd: flags['max-usd'],
      autoRenew: flags['auto-renew'],
      teamId: flags['team-id'],
      contactProfileRef: flags['contact-profile'],
      vercelSecretRef: flags['vercel-secret'],
    });
    const packet = createActionRequest(intent, {
      actor: flags.actor ?? 'openclaw-agent',
      approvalBaseUrl: flags['approval-base'] ?? 'https://clawauth.local/approve',
      ttlSeconds: flags.ttl ? Number(flags.ttl) : 600,
      signingSecret: process.env.CLAWAUTH_SIGNING_SECRET,
    });
    console.log(JSON.stringify(packet, null, 2));
  } else {
    throw new Error(`Unknown command: ${command}`);
  }
} catch (error) {
  console.error(`clawauth: ${error.message}`);
  process.exit(1);
}

function parseFlags(args) {
  const out = {};
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument: ${arg}`);
    const key = arg.slice(2);
    const next = args[i + 1];
    if (next === undefined || next.startsWith('--')) {
      out[key] = true;
    } else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
}

function printHelp() {
  console.log(`ClawAuth prototype CLI\n\nUsage:\n  clawauth prepare-vercel-domain --domain dearpediatrician.com --project dearpediatrician --years 1 --max-usd 25 --auto-renew false\n\nThis spike only prepares approval packets. It does not execute provider API calls.`);
}
