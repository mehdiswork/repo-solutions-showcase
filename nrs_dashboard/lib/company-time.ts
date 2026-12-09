export const DEFAULT_TIME_ZONE = 'America/New_York';

function eventDate(value?: string | Date): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(+date) ? date : null;
}

/** Calendar grouping follows the company, even when the viewer is abroad. */
export function companyDayKey(value?: string | Date, timeZone = DEFAULT_TIME_ZONE): string {
  const date = eventDate(value);
  if (!date) return '';
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(value => value.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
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
  // Subtract a civil day, not 24 hours from now: daylight saving transitions
  // can make yesterday 23 or 25 hours long.
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  return day === yesterday ? 'Yesterday' : formatCompanyDate(value, timeZone);
}

export function formatCompanyDateTime(dateStr?: string, timeStr?: string, timeZone = DEFAULT_TIME_ZONE): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (!Number.isFinite(+date)) return '—';
  if (timeStr) {
    // These are calendar fields, not instants. Preserve the entered day/time.
    const day = dateStr.slice(0, 10);
    const [year, month, dayOfMonth] = day.split('-');
    const labelDate = new Date(`${day}T12:00:00Z`);
    const zone = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'short' }).formatToParts(labelDate).find(part => part.type === 'timeZoneName')?.value || timeZone;
    return `${Number(month)}/${Number(dayOfMonth)}/${year} at ${timeStr} ${zone}`;
  }
  return date.toLocaleString('en-US', { timeZone, month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
}
