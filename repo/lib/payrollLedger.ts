/** Dollar amounts are authoritative server totals, shared with admin Payroll. */
export type PayrollLedger = {
  mode: 'ledger';
  scope?: 'all';
  timeZone?: string;
  summary: { totalEarnings: number; totalPaid: number; totalDeductions: number; pendingSettlement: number; legacyManualPaid?: number; needsReview?: boolean };
  ledger: { id: string; date: string; type: string; description: string; amount: number; signedAmount: number; runningBalance: number; paymentMethod?: string; reference?: string; reason?: string; notes?: string }[];
};

export type SelfPayroll = Omit<PayrollLedger, 'mode'> & {
  employee: { userId: string; role: string; name: string };
  workSystem: { payType: 'hourly' | 'weekly' | 'per_job'; baseRate: number };
  commissionRules: { id: string; jobType: string; amount: number }[];
  jobs: { id: string; caseId?: string | null; caseNumber?: string; requestId?: string | null; status: string; completed: boolean; assignedToWorker?: boolean; earnings: number; vehicle?: { year?: number; make?: string; model?: string; vin?: string } }[];
};

export function driverPayrollJobRoute(job: SelfPayroll['jobs'][number]) {
  if (job.assignedToWorker === false || /declined|rejected|reassigned/i.test(job.status)) return null;
  if (job.requestId) return { pathname: '/(tabs)/spotRequestDetail' as const, params: { id: job.requestId } };
  if (job.caseId) return { pathname: '/(both)/repoForm' as const, params: { caseId: job.caseId } };
  return null;
}

type Totals = { paid?: { total: number }; pending?: { total: number }; processing?: { total: number }; ledger?: PayrollLedger };
export function locksmithWalletAmounts(jobs?: Totals | null, manual?: Totals | null) {
  if (jobs?.ledger?.mode === 'ledger') {
    const summary = jobs.ledger.summary;
    return { earned: summary.totalEarnings, paid: summary.totalPaid, unpaid: summary.pendingSettlement, deductions: summary.totalDeductions };
  }
  const round = (value: number) => Math.round(value * 100) / 100;
  const paid = round((jobs?.paid?.total || 0) + (manual?.paid?.total || 0));
  const unpaid = round((jobs?.pending?.total || 0) + (manual?.pending?.total || 0));
  return { earned: round(paid + unpaid + (jobs?.processing?.total || 0)), paid, unpaid, deductions: 0 };
}
