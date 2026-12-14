#!/usr/bin/env node
/**
 * Batch European KYB & VIES VAT Verification using 7 Official Zero-Key Registries.
 * Usage:
 *   export APIFY_TOKEN="apify_api_xxxx"
 *   node eu_kyb_batch.mjs
 */
const TOKEN = process.env.APIFY_TOKEN;
if (!TOKEN) {
  console.error('Set APIFY_TOKEN first: https://console.apify.com/settings/integrations');
  process.exit(1);
}

async function callActor(slug, input) {
  const resp = await fetch(
    `https://api.apify.com/v2/acts/${slug}/run-sync-get-dataset-items?token=${encodeURIComponent(TOKEN)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  );
  if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
  return resp.json();
}

const kyb = await callActor('poetsc~eu-global-company-kyb-api', {
  mode: 'kyb_bundle',
  queries: ['Doctolib', 'Equinor', 'Supercell'],
  registries: ['fr_sirene', 'uk_ch', 'no_brreg', 'fi_prh'],
  vatNumbers: ['IE6388047V', 'DE129274202'],
  includeParentTree: true,
  maxItems: 5,
});

console.table(
  kyb.map((r) => ({
    query: r.query,
    legalName: r.legalName,
    country: r.country,
    lei: r.lei,
    status: r.status,
    revenueEur: r.latestRevenueEur,
    employees: r.employees,
    vatValid: r.vatVerification?.valid ?? '-',
  })),
);
