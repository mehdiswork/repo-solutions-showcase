const TIME_ZONE = 'America/New_York';
function parts(date, timeZone = TIME_ZONE) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
  return Object.fromEntries(formatter.formatToParts(new Date(date)).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
}
function midnight(year, month, day, timeZone) {
  const target = Date.UTC(year, month - 1, day);
  let result = target;
  for (let i = 0; i < 3; i++) {
    const p = parts(result, timeZone);
    result += target - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  }
  return new Date(result);
}
function payrollWeek(at = new Date(), timeZone = TIME_ZONE) {
  const p = parts(at, timeZone);
  const calendar = new Date(Date.UTC(p.year, p.month - 1, p.day));
  calendar.setUTCDate(calendar.getUTCDate() - ((calendar.getUTCDay() + 6) % 7));
  const start = midnight(calendar.getUTCFullYear(), calendar.getUTCMonth() + 1, calendar.getUTCDate(), timeZone);
  calendar.setUTCDate(calendar.getUTCDate() + 7);
  const end = midnight(calendar.getUTCFullYear(), calendar.getUTCMonth() + 1, calendar.getUTCDate(), timeZone);
  return { start, end, timeZone };
}
const cents = (amount) => Math.round(Number(amount || 0) * 100);
function shiftSeconds(shift, start, end, now = new Date()) {
  const from = Math.max(+new Date(shift.startedAt), +start);
  const to = Math.min(+new Date(shift.endedAt || now), +end, +now);
  if (to <= from) return { seconds: 0, needsReview: false };
  const overlap = (a, b) => Math.max(0, Math.min(to, +new Date(b)) - Math.max(from, +new Date(a))) / 1000;
  const pauses = shift.pauseIntervals || [];
  let paused = pauses.reduce((sum, p) => sum + overlap(p.start, p.end), 0);
  if (shift.status === 'paused' && shift.pausedAt) paused += overlap(shift.pausedAt, now);
  const recorded = pauses.reduce((sum, p) => sum + (+new Date(p.end) - +new Date(p.start)) / 1000, 0);
  const unknown = Math.max(0, Number(shift.totalPausedSec || 0) - recorded);
  const fullShift = from === +new Date(shift.startedAt) && to === +new Date(shift.endedAt || now);
  // Legacy cross-week pauses have no timestamps; do not silently approve an estimate.
  const needsReview = unknown > 1 && !fullShift;
  paused += Math.min(unknown, (to - from) / 1000);
  return { seconds: Math.max(0, Math.floor((to - from) / 1000 - paused)), needsReview };
}
module.exports = { payrollWeek, cents, shiftSeconds, TIME_ZONE };
