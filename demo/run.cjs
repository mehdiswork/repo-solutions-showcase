const { cases, shift } = require('./cases.cjs');
const { isSpotterCaseType } = require('../backend/constants/caseWorkflow.js');
const { casePricingTotal } = require('../backend/utils/casePricing.js');
const generateCaseSummary = require('../backend/utils/generateCaseSummary.js');
const { payrollWeek, shiftSeconds } = require('../backend/utils/payrollWeek.js');
const { caseProgress } = require('../nrs_dashboard/lib/case-progress.ts');
const { presentCase } = require('../repo/lib/casePresentation.ts');

const formatMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

for (const record of cases) {
  const mobile = presentCase(record);
  const completed = caseProgress(record).filter((step) => step.done).map((step) => step.label);
  const intake = isSpotterCaseType(record.jobType) ? 'Field agent request' : 'Direct intake';
  console.log(`\n${mobile.reference} | ${mobile.vehicle} | ${intake}`);
  console.log(`  Status: ${mobile.status}`);
  console.log(`  Milestones: ${completed.join(', ')}`);
  console.log(`  Case fees: ${formatMoney.format(casePricingTotal(record.pricing))}`);
  console.log(`  ${generateCaseSummary(record)}`);
}

const week = payrollWeek(shift.startedAt);
const payable = shiftSeconds(shift, week.start, week.end, new Date(shift.endedAt));
console.log(`\nPayroll week: ${week.start.toISOString()} to ${week.end.toISOString()} (${week.timeZone})`);
console.log(`  Payable time for the example shift: ${payable.seconds / 3_600} hours`);
