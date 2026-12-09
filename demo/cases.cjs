const cases = [
  {
    caseId: 'DEMO-101',
    jobType: 'Voluntary',
    make: 'Demo Motors',
    model: 'Harbor',
    year: 2022,
    status: 'pending',
    assignedTo: { name: 'Demo driver' },
    driverResponse: 'accepted',
    pricing: { repoFee: 150, fuelSurcharge: 18 },
  },
  {
    caseId: 'DEMO-102',
    jobType: 'Live Hit',
    make: 'Demo Motors',
    model: 'Ridge',
    year: 2021,
    status: 'complete',
    requestStatus: 'Unit Delivered',
    assignedTo: { name: 'Demo driver' },
    paymentStatus: 'Paid',
    key: { needsKeyAnswered: true, needsKey: true, locksmithStatus: 'Key Complete' },
    pricing: { repoFee: 140, storage: 40, keys: 75 },
  },
];

const shift = {
  startedAt: '2026-02-04T13:00:00Z',
  endedAt: '2026-02-04T21:00:00Z',
  pauseIntervals: [{ start: '2026-02-04T17:00:00Z', end: '2026-02-04T17:30:00Z' }],
};

module.exports = { cases, shift };
