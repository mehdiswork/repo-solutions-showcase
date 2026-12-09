const CASE_PRICING_FIELDS = Object.freeze([
  'repoFee', 'incentiveFee', 'fuelSurcharge', 'keys', 'mileage', 'storage', 'flatbed',
  'redemptionFee', 'personalPropertyFee', 'transportFee', 'overdueFee', 'bailOutFee',
]);

function casePricingTotal(pricing = {}) {
  return CASE_PRICING_FIELDS.reduce((sum, field) => sum + (pricing?.[field] || 0), 0);
}

// Lean documents and aggregation pipelines cannot read the model's virtual.
// Keep their fee set identical to the invoice/case total, including legacy rows
// that predate one or more pricing fields.
function casePricingExpression(prefix = 'pricing', fields = CASE_PRICING_FIELDS) {
  return { $add: fields.map(field => ({ $ifNull: [`$${prefix}.${field}`, 0] })) };
}

function caseReleaseFees(pricing = {}) {
  return {
    towingFee: pricing?.repoFee || 0,
    storageFee: pricing?.storage || 0,
    administrativeFee: CASE_PRICING_FIELDS.filter(field => field !== 'repoFee' && field !== 'storage')
      .reduce((sum, field) => sum + (pricing?.[field] || 0), 0),
  };
}

function hasReleaseFeeSnapshot(fees) {
  return ['towingFee', 'storageFee', 'administrativeFee'].some(field => Number(fees?.[field]) > 0);
}

module.exports = { CASE_PRICING_FIELDS, casePricingTotal, casePricingExpression, caseReleaseFees, hasReleaseFeeSnapshot };
