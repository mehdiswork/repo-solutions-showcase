/** HTML time inputs require HH:mm, including for older mobile AM/PM values. */
export function pickupTimeInput(value?: string): string {
  const time = String(value || '').trim();
  const clock = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*(AM|PM)?$/i.exec(time);
  if (!clock) return '';
  let hour = Number(clock[1]);
  if (clock[3]) {
    if (hour < 1 || hour > 12) return '';
    hour = hour % 12 + (clock[3].toUpperCase() === 'PM' ? 12 : 0);
  } else if (hour > 23) return '';
  return `${String(hour).padStart(2, '0')}:${clock[2]}`;
}
