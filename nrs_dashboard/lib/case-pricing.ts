import type { Pricing } from '@/types/case';

export const CASE_PRICING_FIELDS = ['repoFee', 'incentiveFee', 'fuelSurcharge', 'keys', 'mileage', 'storage', 'flatbed', 'redemptionFee', 'personalPropertyFee', 'transportFee', 'overdueFee', 'bailOutFee'] as const satisfies readonly (keyof Pricing)[];

/** The invoice, case details and release record all charge the same fee fields. */
export function casePricingTotal(pricing?: Partial<Pricing> | null): number {
  return CASE_PRICING_FIELDS.reduce((total, field) => {
    const amount = Number(pricing?.[field] ?? 0);
    return total + (Number.isFinite(amount) ? amount : 0);
  }, 0);
}

export const CASE_PRICING_LABELS: Record<typeof CASE_PRICING_FIELDS[number], string> = {
  repoFee: 'Repo Fee', incentiveFee: 'Incentive Fee', fuelSurcharge: 'Fuel Surcharge', keys: 'Keys', mileage: 'Mileage', storage: 'Storage', flatbed: 'Flatbed', redemptionFee: 'Redemption Fee', personalPropertyFee: 'Personal Property Fee', transportFee: 'Transport Fee', overdueFee: 'Oversize Fee', bailOutFee: 'Bail Out Fee',
};

export type ReleaseFeeBreakdown = { towingFee?: number; storageFee?: number; administrativeFee?: number };
/** A saved release breakdown is historical; later case edits must not rewrite it. */
export function releaseFeeLines(pricing?: Partial<Pricing>, saved?: ReleaseFeeBreakdown): { label: string; amount: number }[] {
  const snapshot = [
    { label: 'Towing Fee', amount: saved?.towingFee || 0 },
    { label: 'Storage Fee', amount: saved?.storageFee || 0 },
    { label: 'Administrative Fee', amount: saved?.administrativeFee || 0 },
  ];
  return snapshot.some(item => item.amount !== 0) ? snapshot.filter(item => item.amount !== 0)
    : CASE_PRICING_FIELDS.map(field => ({ label: CASE_PRICING_LABELS[field], amount: pricing?.[field] || 0 })).filter(item => item.amount !== 0);
}
export function releaseFeeTotal(pricing?: Partial<Pricing>, saved?: ReleaseFeeBreakdown): number {
  return releaseFeeLines(pricing, saved).reduce((sum, item) => sum + item.amount, 0);
}
