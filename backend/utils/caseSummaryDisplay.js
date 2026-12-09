// Old summaries store the technical timezone beside the pickup time.
// Strip only that generated segment on read; do not rewrite saved dates,
// timezone metadata, or user notes. New summaries omit the suffix already.
function caseSummaryDisplay(summary) {
  if (typeof summary !== "string") return summary;
  return summary.replace(
    /(^|\. )(Pickup:[^().\r\n]*?)\s+\((?:[A-Za-z_+-]+\/[A-Za-z_+\-/]+|America\/New York)\)(?=\.|$)/gi,
    "$1$2"
  );
}

module.exports = caseSummaryDisplay;
