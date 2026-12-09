type CostField = 'keyCost' | 'partsCost' | 'laborCost';
type Costs = Partial<Record<CostField, number>>;
type QuotedJob = { quote?: { status?: string; costBreakdown?: Costs }; costBreakdown?: Costs };

/** New quotes start empty; submitted zero-dollar line items remain explicit. */
export function quoteCostInput(job: QuotedJob | null, field: CostField): string {
  const amount = job?.quote?.costBreakdown?.[field] ?? job?.costBreakdown?.[field];
  const awaitingQuote = !job?.quote?.status || job.quote.status === 'Awaiting Quote';
  return amount == null || (awaitingQuote && amount === 0) ? '' : String(amount);
}
