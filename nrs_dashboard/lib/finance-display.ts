import { formatCompanyDate } from './company-time';

export const formatMoney = (amount: number) =>
  Number(amount || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Salary payment dates are calendar entries, stored as midnight UTC. */
export function formatPaymentCalendarDate(value?: string): string {
  if (!value) return '—';
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return '—';
  const date = new Date(`${day}T12:00:00Z`);
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== day) return '—';
  return date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFinanceDate(value?: string, timeZone?: string): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? formatPaymentCalendarDate(value)
    : formatCompanyDate(value, timeZone);
}
