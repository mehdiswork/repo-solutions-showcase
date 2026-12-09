function expenseSummaryRange(query) {
  const keys = ['dayStart', 'dayEnd', 'weekStart', 'weekEnd'];
  if (keys.every((key) => query[key] === undefined)) return null; // Legacy mobile clients.
  const range = {};
  for (const key of keys) {
    const value = query[key];
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T.*Z$/.test(value) || !Number.isFinite(Date.parse(value))) {
      throw new Error('Invalid expense summary date range');
    }
    range[key] = new Date(value);
  }
  const dayHours = (range.dayEnd - range.dayStart) / 3600000;
  const weekHours = (range.weekEnd - range.weekStart) / 3600000;
  if (dayHours < 23 || dayHours > 25 || weekHours < 167 || weekHours > 169 ||
      range.dayStart < range.weekStart || range.dayEnd > range.weekEnd) {
    throw new Error('Invalid expense summary date range');
  }
  return range;
}

function expenseSummaryPipeline(filter, range) {
  return [
    { $match: filter },
    // createdAt is only a fallback for legacy rows with no expense date.
    { $set: { expenseDate: { $ifNull: ['$date', '$createdAt'] } } },
    { $match: { expenseDate: { $gte: range.weekStart, $lt: range.weekEnd } } },
    { $group: { _id: null, weekTotal: { $sum: '$amount' }, todayTotal: { $sum: {
      $cond: [{ $and: [{ $gte: ['$expenseDate', range.dayStart] }, { $lt: ['$expenseDate', range.dayEnd] }] }, '$amount', 0],
    } } } },
  ];
}

module.exports = { expenseSummaryRange, expenseSummaryPipeline };
