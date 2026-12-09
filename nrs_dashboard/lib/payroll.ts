export const PAYROLL_ROLES = ['driver', 'spotter', 'locksmith'] as const;
export type PayrollRole = (typeof PAYROLL_ROLES)[number];
export type SettlementKind = 'payment' | 'deduction';
export const PAYMENT_METHODS = ['Bank Transfer', 'Cash', 'Check', 'Other'] as const;
export const DEDUCTION_REASONS = ['Policy Violation', 'Damage', 'Advance Repayment', 'Other'] as const;
export const PAYROLL_CASE_TYPES = ['Involuntary', 'Dealer', 'Impound', 'Live Hit', 'Hook & Drop', 'Voluntary'];

export function isPayrollRole(value: unknown): value is PayrollRole {
  return PAYROLL_ROLES.includes(value as PayrollRole);
}
export function payrollRoleLabel(role: PayrollRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}
export const payrollPath = (role: PayrollRole, id: string) => `/admin/payroll/${role}/${encodeURIComponent(id)}`;
export const payrollApiPath = (role: PayrollRole, id: string) => `/v1/payroll/${role}/${encodeURIComponent(id)}`;
export const employeeProfilePath = (role: PayrollRole, id: string) => `/admin/${role === 'locksmith' ? 'locksmiths' : role === 'spotter' ? 'spotters' : 'drivers'}/${encodeURIComponent(id)}`;

export interface PayrollEmployee {
  userId: string;
  name: string;
  email?: string;
  role: PayrollRole;
  status?: string;
  payType: string;
  baseRate: number;
  workedHours: number;
  baseEarnings: number;
  commissions: number;
  totalEarnings: number;
  totalPaid: number;
  totalDeductions: number;
  pendingSettlement: number;
  lastPaymentAt?: string;
  jobsCompleted: number;
  revision: string | number;
  needsReview?: boolean;
}
export interface PayrollSummary {
  totalPendingPayouts: number;
  totalPaidThisMonth: number;
  activeHourlyWorkers: number;
  keysMadeThisMonth: number;
  activeWorkers: number;
  totalCasesThisMonth: number;
  totalEarnings: number;
  totalPaid: number;
  totalDeductions: number;
}
export interface PayrollJob {
  id: string;
  caseId?: string;
  caseNumber?: string;
  requestId?: string;
  vehicle?: string | { year?: string | number; make?: string; model?: string; vin?: string };
  jobType?: string;
  status: string;
  completedAt?: string;
  earnings?: number | null;
  source?: string;
  declineReason?: string;
}
export interface PayrollLedgerEntry {
  id: string;
  date: string;
  type: 'base' | 'commission' | 'job' | 'payment' | 'deduction' | 'legacy_payment';
  description: string;
  amount: number;
  signedAmount: number;
  runningBalance: number;
  paymentMethod?: string;
  reference?: string;
  reason?: string;
  notes?: string;
}
export interface PayrollDetail {
  employee: PayrollEmployee;
  revision: string | number;
  balanceCents: number;
  jobs: PayrollJob[];
  ledger: PayrollLedgerEntry[];
  timeZone?: string;
}
export interface SettlementWorker {
  id: string;
  name: string;
  role: PayrollRole;
  pending: number;
  revision: string | number;
  balanceCents?: number;
  needsReview?: boolean;
}
export const settlementWorker = (employee: PayrollEmployee): SettlementWorker => ({
  id: employee.userId, name: employee.name, role: employee.role,
  pending: employee.pendingSettlement, revision: employee.revision,
  balanceCents: Math.round(employee.pendingSettlement * 100),
  needsReview: employee.needsReview,
});

export function paymentTypeLabel(employee: Pick<PayrollEmployee, 'role' | 'payType' | 'baseRate'>) {
  if (employee.role === 'locksmith' || employee.payType === 'task') return 'Per Task';
  const rate = Number(employee.baseRate || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return employee.payType === 'weekly' ? `Weekly ($${rate}/wk)` : `Hourly ($${rate}/hr)`;
}

export function settlementAmountCents(value: string): number | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const amount = Math.round(Number(value) * 100);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
export function validPaymentDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T12:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}
export function payrollJobHref(role: PayrollRole, job: PayrollJob) {
  if (job.caseId) return `/admin/cases/${encodeURIComponent(job.caseId)}`;
  if (job.requestId) return `/admin/${role === 'locksmith' ? 'locksmith' : 'spotter'}-monitoring/${encodeURIComponent(job.requestId)}`;
  return null;
}

export type PayrollFilters = { search: string; status: string; jobType: string; page: number; sort: 'name' | 'payType' | 'totalEarnings' | 'totalPaid' | 'pendingSettlement'; direction: 'asc' | 'desc' };
export function parsePayrollFilters(query: Record<string, string | string[] | undefined> = {}): PayrollFilters {
  const value = (key: string) => typeof query[key] === 'string' ? query[key] as string : '';
  const status = value('status').toLowerCase(), page = Number(value('page'));
  const requestedSort = value('sort');
  return { search: value('search').slice(0, 100), status: ['pending', 'paid'].includes(status) ? status : 'all', jobType: value('jobType') || value('caseType'),
    page: Number.isSafeInteger(page) && page > 0 && page <= 100000 ? page : 1,
    sort: (['name', 'payType', 'totalEarnings', 'totalPaid', 'pendingSettlement'].includes(requestedSort) ? requestedSort : 'name') as PayrollFilters['sort'], direction: value('direction') === 'desc' ? 'desc' : 'asc' };
}
export function payrollListPath(role: PayrollRole, filters: PayrollFilters) {
  const query = new URLSearchParams({ role });
  if (filters.search) query.set('search', filters.search);
  if (filters.status !== 'all') query.set('status', filters.status);
  if (filters.jobType) query.set('jobType', filters.jobType);
  if (filters.page !== 1) query.set('page', String(filters.page));
  if (filters.sort !== 'name') query.set('sort', filters.sort);
  if (filters.direction !== 'asc') query.set('direction', filters.direction);
  return `/admin/payroll?${query}`;
}
export function payrollReturnPath(value: unknown, role: PayrollRole) {
  return typeof value === 'string' && /^\/admin\/payroll(?:\?[^#]*)?$/.test(value) ? value : `/admin/payroll?role=${role}`;
}
