import { companyDayKey, companyStartOfDay, DEFAULT_TIME_ZONE } from './companyTime';

/** Expense summaries follow the company's civil day/week, including DST. */
export function expensePeriods(now = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  const dayKey = companyDayKey(now, timeZone);
  const day = new Date(dayKey + 'T00:00:00Z');
  const tomorrow = new Date(+day);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const monday = new Date(+day);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const nextMonday = new Date(+monday);
  nextMonday.setUTCDate(nextMonday.getUTCDate() + 7);
  const start = (value: Date) => companyStartOfDay(value.toISOString().slice(0, 10), timeZone).toISOString();
  return { dayStart: start(day), dayEnd: start(tomorrow), weekStart: start(monday), weekEnd: start(nextMonday) };
}

export function expenseSummaryQuery(now = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  return Object.entries(expensePeriods(now, timeZone)).map(([key, value]) => key + '=' + encodeURIComponent(value)).join('&');
}

/** Use the expense date consistently for both the list and period totals. */
export function expenseDate(expense: { date?: string; createdAt?: string }) {
  return expense.date || expense.createdAt;
}
