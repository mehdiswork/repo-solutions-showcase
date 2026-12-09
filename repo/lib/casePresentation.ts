export type CasePresentationSource = {
  _id?: string;
  caseId?: string | null;
  caseReference?: string | null;
  requestId?: string | null;
  requestStatus?: string | null;
  status?: string | null;
  caseStatus?: string | null;
  assignedTo?: unknown;
  driverResponse?: string | null;
  jobType?: string | null;
  licensePlate?: string | null;
  tagNumber?: string | null;
  vehicleNumber?: string | null;
  vin?: string | null;
  make?: string | null;
  model?: string | null;
  year?: number | string | null;
  notes?: string | null;
  createdAt?: string | Date | null;
  scheduledDate?: string | Date | null;
  scheduledTime?: string | null;
  pickupDate?: string | Date | null;
  pickupTime?: string | null;
  dueDate?: string | Date | null;
  vehicle?: {
    vin?: string | null;
    make?: string | null;
    model?: string | null;
    year?: number | string | null;
    licensePlate?: string | null;
    tagNumber?: string | null;
    vehicleNumber?: string | null;
  } | null;
};

export type CasePresentation = {
  reference: string;
  status: string;
  caseStatus: string;
  jobType: string;
  vehicle: string;
  vin: string;
  tagNumber: string;
  notes: string;
  date: string;
  time: string;
  additionalDates: { label: string; date: string; time?: string }[];
};

function valueOrDash(value: unknown): string {
  const normalized = String(value ?? "").trim();
  return normalized || "—";
}

function firstRecorded(...values: unknown[]): unknown {
  return values.find((value) => value !== null && value !== undefined && String(value).trim() !== '');
}

function formatDate(value: string | Date | null | undefined): string {
  // Scheduled and due dates are date-only business fields, just like pickupDate.
  return formatPickupDate(value);
}

// pickupDate is a calendar date stored as UTC midnight, not an instant to
// convert to the phone's timezone (which could incorrectly show yesterday).
function formatPickupDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const raw = value instanceof Date
    ? Number.isNaN(value.getTime()) ? '' : value.toISOString()
    : value;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(raw);
  if (!match) return "—";
  const [, year, month, day] = match;
  const parsed = new Date(`${year}-${month}-${day}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== `${year}-${month}-${day}`) return "—";
  return `${day}/${month}/${year}`;
}

/**
 * One presentation contract for Case and SpotterRequest API shapes.
 * This keeps Spotter Cases and Driver Tasks from formatting the same job
 * differently (year order, missing VIN/notes, or a different reference).
 */
export function presentCase(source: CasePresentationSource): CasePresentation {
  const year = firstRecorded(source.vehicle?.year, source.year);
  const make = firstRecorded(source.vehicle?.make, source.make);
  const model = firstRecorded(source.vehicle?.model, source.model);
  const vin = firstRecorded(source.vehicle?.vin, source.vin);
  // "Tag Number" in the product is the vehicle's plate/vehicle number.
  // Cases store it at the root while Spotter requests store it in vehicle.
  const tagNumber = firstRecorded(
    source.vehicle?.licensePlate, source.vehicle?.tagNumber, source.vehicle?.vehicleNumber,
    source.licensePlate, source.tagNumber, source.vehicleNumber,
  );
  const vehicle = [year, make, model]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");

  const additionalDates: CasePresentation["additionalDates"] = [];
  if (source.scheduledDate) {
    additionalDates.push({
      label: "Scheduled",
      date: formatDate(source.scheduledDate),
      time: valueOrDash(source.scheduledTime),
    });
  }
  if (source.dueDate) {
    additionalDates.push({ label: "Due", date: formatDate(source.dueDate) });
  }

  const caseStatus = valueOrDash(source.caseStatus || source.status);
  const terminalStatus = { complete: "Delivered", released: "Collected" }[caseStatus.toLowerCase()];
  const rawStatus = valueOrDash(source.requestStatus || source.status);
  const isDirectCaseShape = !source.vehicle && Boolean(source.caseId || source.make || source.model || source.vin);
  const directCaseStatuses: Record<string, string> = {
    complete: "Delivered",
    released: "Collected",
  };
  const workflowStatus = isDirectCaseShape
    ? rawStatus.toLowerCase() === "pending"
      ? source.assignedTo
        ? source.driverResponse === 'accepted' ? 'Driver Accepted' : source.driverResponse === 'rejected' ? 'Driver Declined' : "Driver Assigned"
        : "Waiting Driver"
      : directCaseStatuses[rawStatus.toLowerCase()] || rawStatus
    : rawStatus;

  return {
    reference: valueOrDash(source.caseReference || source.caseId || source.requestId || source._id),
    // The request status represents the shared Spotter → Driver workflow.
    // For ordinary cases there is no linked request, so use Case.status.
    status: terminalStatus || workflowStatus,
    caseStatus,
    jobType: valueOrDash(source.jobType),
    vehicle: vehicle || "Vehicle",
    vin: valueOrDash(vin),
    tagNumber: valueOrDash(tagNumber),
    notes: valueOrDash(source.notes || "No notes"),
    // Never substitute createdAt when the vehicle has not been picked up yet.
    date: formatPickupDate(source.pickupDate),
    time: valueOrDash(source.pickupTime),
    additionalDates,
  };
}
