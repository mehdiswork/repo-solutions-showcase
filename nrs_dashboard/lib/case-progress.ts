type File = { url?: string };
export type CaseProgressSource = {
  status?: string;
  requestStatus?: string | null;
  jobType?: string;
  assignedTo?: unknown;
  driverResponse?: string;
  paymentStatus?: string;
  images?: Partial<Record<'docs' | 'repoOrder' | 'otherDocuments' | 'release' | 'personalPropertiesForm' | 'personalPropertiesNotice' | 'driverLicense', File[]>>;
  release?: { releaseDocuments?: File[] };
};

export function caseStatusLabel(record: CaseProgressSource): string {
  if (record.status === 'released') return 'Collected';
  if (record.status === 'complete') return 'Delivered';
  if (record.requestStatus) return record.requestStatus;
  if (!record.assignedTo) return 'Waiting Driver';
  if (record.driverResponse === 'accepted') return 'Driver Accepted';
  if (record.driverResponse === 'rejected') return 'Driver Declined';
  return 'Driver Assigned';
}

/** These are recorded milestones, not an index that completes every earlier
 * step. A scheduled pickup/assignment is not delivery; prepayment is not a
 * completed recovery report. Document uploads are tracked independently: the
 * release API does not impose the same document checklist on every case. */
export function caseProgress(record: CaseProgressSource) {
  const released = record.status === 'released';
  const reportComplete = record.status === 'complete' || released;
  const atYard = reportComplete || record.requestStatus === 'Unit Delivered';
  const paid = record.paymentStatus === 'Paid';
  const ready = reportComplete && Boolean(record.assignedTo) && paid;
  const documentCategories = ['docs', 'repoOrder', 'otherDocuments', 'release', 'personalPropertiesForm', 'personalPropertiesNotice', 'driverLicense'] as const;
  const urls = new Set([
    ...documentCategories.flatMap(category => record.images?.[category] || []),
    ...(record.release?.releaseDocuments || []),
  ].map(file => file.url).filter(Boolean));
  const current = released ? null : !atYard ? 'yard' : !paid ? 'paid' : !ready ? 'ready' : 'released';
  return [
    { key: 'created', label: 'Case Created', done: true, detail: 'Case opened' },
    { key: 'yard', label: record.jobType === 'Hook & Drop' ? 'Delivered' : 'At Yard', done: atYard,
      detail: atYard ? 'Delivery recorded' : 'Awaiting delivery' },
    { key: 'docs', label: 'Documents', done: urls.size > 0,
      detail: `${urls.size} uploaded` },
    { key: 'paid', label: 'Paid', done: paid,
      detail: paid ? 'Payment settled' : record.paymentStatus || 'Not Paid' },
    { key: 'ready', label: 'Ready For Release', done: ready,
      detail: ready ? 'Release checks passed' : !reportComplete ? 'Complete recovery report' : !record.assignedTo ? 'Driver required' : 'Payment required' },
    { key: 'released', label: 'Released', done: released,
      detail: released ? 'Vehicle collected' : 'Awaiting release' },
  ].map(stage => ({ ...stage, current: stage.key === current && !stage.done }));
}
