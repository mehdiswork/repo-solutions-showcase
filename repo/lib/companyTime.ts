export const DEFAULT_TIME_ZONE = 'America/New_York';

function eventDate(value?: string | Date): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(+date) ? date : null;
}

export function companyCalendarParts(value: string | Date, timeZone = DEFAULT_TIME_ZONE) {
  const date = eventDate(value);
  if (!date) throw new RangeError('A valid company event instant is required');
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const part = (type: string) => Number(parts.find(item => item.type === type)?.value);
  return { year: part('year'), month: part('month'), day: part('day'),
    hour: part('hour') % 24, minute: part('minute'), second: part('second') };
}

/** The same company calendar grouping used by the dashboard, independent of the phone. */
export function companyDayKey(value?: string | Date, timeZone = DEFAULT_TIME_ZONE): string {
  const date = eventDate(value);
  if (!date) return '';
  const parts = companyCalendarParts(date, timeZone);
  return `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

/** First real instant of a company calendar day, including daylight-saving transitions. */
export function companyStartOfDay(dayKey: string, timeZone = DEFAULT_TIME_ZONE): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) throw new RangeError('Expected a YYYY-MM-DD company day');
  const target = Date.parse(`${dayKey}T00:00:00Z`);
  if (!Number.isFinite(target) || new Date(target).toISOString().slice(0, 10) !== dayKey) {
    throw new RangeError('Invalid company calendar day');
  }
  let instant = target;
  for (let attempt = 0; attempt < 4; attempt++) {
    const p = companyCalendarParts(new Date(instant), timeZone);
    const represented = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const next = instant + target - represented;
    if (next === instant) return new Date(instant);
    instant = next;
  }
  // Some zones historically moved the clock at midnight. If 00:00 does not
  // exist, select the first real instant of that civil day rather than using
  // the phone's offset or silently shifting a financial range to yesterday.
  let lower = target - 2 * 86400000;
  let upper = target + 2 * 86400000;
  while (lower < upper) {
    const middle = Math.floor((lower + upper) / 2);
    if (companyDayKey(new Date(middle), timeZone) < dayKey) lower = middle + 1;
    else upper = middle;
  }
  const result = new Date(lower);
  if (companyDayKey(result, timeZone) !== dayKey) throw new RangeError('This company calendar day does not exist');
  return result;
}

export function formatCompanyDate(value?: string | Date, timeZone = DEFAULT_TIME_ZONE): string {
  return eventDate(value)?.toLocaleDateString('en-US', { timeZone, month: 'long', day: '2-digit', year: 'numeric' }) || '—';
}

export function formatCompanyTime(value?: string | Date, timeZone = DEFAULT_TIME_ZONE): string {
  return eventDate(value)?.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) || '—';
}

export function formatCompanyRelativeDate(value?: string | Date, timeZone = DEFAULT_TIME_ZONE, now = new Date()): string {
  const day = companyDayKey(value, timeZone);
  if (!day) return '—';
  const today = companyDayKey(now, timeZone);
  if (day === today) return 'Today';
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  return day === yesterday ? 'Yesterday' : formatCompanyDate(value, timeZone);
}

export function formatCompanyInstant(value?: string | Date, timeZone = DEFAULT_TIME_ZONE): string {
  return eventDate(value)?.toLocaleString('en-US', { timeZone, month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) || '—';
}

/** A date-only business field is a calendar label, never a UTC event to shift. */
export function formatCalendarDate(value?: string | Date): string {
  const day = value instanceof Date ? eventDate(value)?.toISOString().slice(0, 10) : value?.slice(0, 10);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '—';
  const date = eventDate(`${day}T12:00:00Z`);
  if (!date || date.toISOString().slice(0, 10) !== day) return '—';
  return date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: '2-digit', year: 'numeric' });
}
