import { companyDayKey } from './companyTime';

type SalaryDate = { paymentDate: string; locksmithPaymentId?: string | null };
type SalaryPeriod = 'All' | 'This Week' | 'This Month';

/** Manual salaries store a calendar date; job settlements store an instant. */
export function salaryPaymentDay(record: SalaryDate, timeZone: string): string {
  if (record.locksmithPaymentId) return companyDayKey(record.paymentDate, timeZone);
  const day = record.paymentDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
  const parsed = new Date(`${day}T12:00:00Z`);
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === day ? day : '';
}

export function salaryMatchesPeriod(record: SalaryDate, period: SalaryPeriod, timeZone: string, now = new Date()): boolean {
  if (period === 'All') return true;
  const paymentDay = salaryPaymentDay(record, timeZone);
  const today = companyDayKey(now, timeZone);
  if (!paymentDay || !today) return false;
  if (period === 'This Month') return paymentDay.slice(0, 7) === today.slice(0, 7);

  // UTC arithmetic here operates on calendar labels, never elapsed local days:
  // the company's Monday–Sunday week stays correct across DST and year changes.
  const calendarDay = new Date(`${today}T12:00:00Z`);
  const daysSinceMonday = (calendarDay.getUTCDay() + 6) % 7;
  const monday = new Date(+calendarDay - daysSinceMonday * 86400000);
  const nextMonday = new Date(+monday + 7 * 86400000);
  return paymentDay >= monday.toISOString().slice(0, 10) && paymentDay < nextMonday.toISOString().slice(0, 10);
}
