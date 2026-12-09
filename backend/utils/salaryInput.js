const { createHash } = require('node:crypto');

function invalid(message) { const error = new Error(message); error.status = 400; throw error; }
function salaryInput(body, { partial = false } = {}) {
  const result = {};
  if (!partial || Object.hasOwn(body, 'amount')) {
    const raw = body.amount;
    if (!['string', 'number'].includes(typeof raw) || !String(raw).trim() ||
        (typeof raw === 'string' && !/^\d+(?:\.\d{1,2})?$/.test(raw.trim()))) invalid('Amount must be a positive number with at most two decimal places');
    const amount = Number(raw), cents = Math.round(amount * 100);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(cents) || cents <= 0 || Math.abs(amount * 100 - cents) > 1e-6) invalid('Amount must be a positive number with at most two decimal places');
    result.amount = cents / 100;
  }
  if (!partial || Object.hasOwn(body, 'paymentDate')) {
    const value = body.paymentDate;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) invalid('A valid payment date is required');
    const day = value.slice(0, 10), date = new Date(value);
    const calendar = new Date(day + 'T00:00:00.000Z');
    if (!Number.isFinite(+date) || !Number.isFinite(+calendar) || calendar.toISOString().slice(0, 10) !== day) invalid('A valid payment date is required');
    // Manual salaries represent a calendar day selected by the administrator,
    // not an instant. Offset-bearing API clients must preserve that same day.
    result.paymentDate = calendar;
  }
  if (!partial || Object.hasOwn(body, 'status')) {
    const status = body.status ?? 'Pending';
    if (!['Pending', 'Paid', 'Cancelled'].includes(status)) invalid('Choose Pending, Paid or Cancelled');
    result.status = status;
  }
  if (!partial || Object.hasOwn(body, 'notes')) {
    if (body.notes != null && typeof body.notes !== 'string') invalid('Notes must be text');
    result.notes = body.notes || '';
  }
  return result;
}
function salaryRequestId(body) {
  if (body.requestId === undefined) return undefined;
  if (typeof body.requestId !== 'string' || !/^[A-Za-z0-9_:-]{8,100}$/.test(body.requestId)) invalid('Invalid payment request identifier');
  return body.requestId;
}
function salaryFingerprint(employeeId, input) {
  return createHash('sha256').update(JSON.stringify({ employeeId: String(employeeId), amount: input.amount,
    paymentDate: input.paymentDate.toISOString(), status: input.status, notes: input.notes })).digest('hex');
}
module.exports = { salaryInput, salaryRequestId, salaryFingerprint };
