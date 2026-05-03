const DOMAIN_RE = /^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}\.)+[a-z]{2,63}$/i;

export function createVercelDomainPurchaseIntent(input) {
  const domain = normalizeDomain(input.domain);
  const years = Number(input.years ?? 1);
  const maxAmountUsd = Number(input.maxAmountUsd ?? input.maxUsd ?? input.maxAmount);
  const autoRenew = parseBoolean(input.autoRenew ?? false);
  const projectIdOrName = String(input.projectIdOrName ?? input.project ?? '').trim();

  if (!DOMAIN_RE.test(domain)) throw new Error(`Invalid domain: ${input.domain}`);
  if (!Number.isInteger(years) || years < 1 || years > 10) throw new Error('years must be an integer from 1 to 10');
  if (!Number.isFinite(maxAmountUsd) || maxAmountUsd <= 0) throw new Error('maxAmountUsd is required for money-moving actions');
  if (!projectIdOrName) throw new Error('projectIdOrName is required');

  return {
    provider: 'vercel',
    action: 'registrar.domain.buy',
    subject: domain,
    riskLevel: 'high',
    riskLabels: ['money', 'identity', 'infrastructure'],
    constraints: {
      domain,
      years,
      autoRenew,
      maxAmount: {
        currency: 'USD',
        value: maxAmountUsd,
      },
      projectIdOrName,
      contactProfileRef: input.contactProfileRef ?? 'default-registrar-contact',
      teamId: input.teamId ?? null,
    },
    requiredSecrets: [
      {
        provider: 'vercel',
        secretRef: input.vercelSecretRef ?? 'vercel:default:api-token',
        purpose: 'registrar and project domain API calls',
      },
    ],
    forbiddenData: ['raw_card_number', 'cvv', 'bank_account_number', 'password'],
    executionPlan: [
      {
        step: 'check_availability',
        method: 'GET',
        path: `/v1/registrar/domains/${domain}/availability`,
        stopIf: 'available !== true',
      },
      {
        step: 'check_price',
        method: 'GET',
        path: `/v1/registrar/domains/${domain}/price?years=${years}`,
        stopIf: `purchasePrice > ${maxAmountUsd}`,
      },
      {
        step: 'load_contact_schema',
        method: 'GET',
        path: `/v1/registrar/domains/${domain}/contact-info/schema`,
        stopIf: 'required contact fields are missing from contact profile',
      },
      {
        step: 'buy_domain',
        method: 'POST',
        path: `/v1/registrar/domains/${domain}/buy`,
        bodyShape: {
          autoRenew,
          years,
          expectedPrice: `<= ${maxAmountUsd} USD`,
          contactInformation: '<resolved contactProfileRef at execution time>',
        },
      },
      {
        step: 'attach_domain_to_project',
        method: 'POST',
        path: `/v10/projects/${projectIdOrName}/domains`,
        bodyShape: {
          name: domain,
        },
      },
    ],
    humanSummary: `Approve purchase of ${domain} on Vercel for up to $${maxAmountUsd} and attach it to ${projectIdOrName}.`,
  };
}

function normalizeDomain(domain) {
  return String(domain ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function parseBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return ['1', 'true', 'yes', 'y'].includes(value.toLowerCase());
  return Boolean(value);
}
