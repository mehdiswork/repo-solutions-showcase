const assert = require('node:assert/strict');
const { test } = require('node:test');
const { cases, shift } = require('../demo/cases.cjs');
const { isDirectCaseType, isSpotterCaseType, isSupportedCaseType } = require('../backend/constants/caseWorkflow.js');
const { casePricingTotal, caseReleaseFees } = require('../backend/utils/casePricing.js');
const { payrollWeek, shiftSeconds } = require('../backend/utils/payrollWeek.js');
const { caseProgress } = require('../nrs_dashboard/lib/case-progress.ts');
const { presentCase } = require('../repo/lib/casePresentation.ts');
const { quoteCostInput } = require('../repo/lib/locksmithQuote.ts');

test('distinguishes direct case intake and field agent requests', () => {
  assert.equal(isDirectCaseType(cases[0].jobType), true);
  assert.equal(isSpotterCaseType(cases[1].jobType), true);
  assert.equal(isDirectCaseType(cases[1].jobType), false);
  assert.equal(isSupportedCaseType('Pics & CR'), false);
});

test('totals release fees from the recorded pricing fields', () => {
  assert.equal(casePricingTotal(cases[1].pricing), 255);
  assert.deepEqual(caseReleaseFees(cases[1].pricing), { towingFee: 140, storageFee: 40, administrativeFee: 75 });
});

test('distinguishes assignment from delivery and readiness for release', () => {
  assert.equal(presentCase(cases[0]).status, 'Driver Accepted');
  assert.equal(caseProgress(cases[0]).find(({ key }) => key === 'yard').done, false);
  assert.equal(presentCase(cases[1]).status, 'Delivered');
  assert.equal(caseProgress(cases[1]).find(({ key }) => key === 'ready').done, true);
});

test('keeps an untouched quote field blank and preserves an explicit zero', () => {
  assert.equal(quoteCostInput({ quote: { status: 'Awaiting Quote', costBreakdown: { laborCost: 0 } } }, 'laborCost'), '');
  assert.equal(quoteCostInput({ quote: { status: 'Accepted', costBreakdown: { laborCost: 0 } } }, 'laborCost'), '0');
});

test('uses the company time zone for payroll and deducts timed breaks', () => {
  const week = payrollWeek(shift.startedAt);
  assert.equal(week.start.toISOString(), '2026-02-02T05:00:00.000Z');
  assert.equal(week.end.toISOString(), '2026-02-09T05:00:00.000Z');
  assert.deepEqual(shiftSeconds(shift, week.start, week.end, new Date(shift.endedAt)), { seconds: 27_000, needsReview: false });
  const daylightSavingWeek = payrollWeek('2025-03-09T15:00:00Z');
  assert.equal((daylightSavingWeek.end - daylightSavingWeek.start) / 3_600_000, 167);
});
