/**
 * Generates a short plain-text summary for a Case document.
 * Called on create and on every update that touches a relevant field.
 * Zero external dependencies — pure logic.
 *
 * @param {object} data - Partial or full case fields
 * @returns {string} A one-paragraph human-readable summary
 */
function generateCaseSummary(data) {
  const {
    jobType,
    year,
    make,
    model,
    vin,
    location,
    status,
    requestStatus,
    assignedTo,
    key,
    condition,
    notes,
    pickupDate,
    pickupTime,
    yard,
    badgeNumber,
    dispatchNumber,
    storageUnitNumber,
    personalPropertiesNoticeMailed,
  } = data;

  const parts = [];

  // ── Vehicle identity ──────────────────────────────────────────────────────
  const vehicleParts = [year, make, model].filter(Boolean);
  const vehicleStr = vehicleParts.length ? vehicleParts.join(" ") : null;

  const typeLabel = jobType || "Repo";
  parts.push(vehicleStr ? `${typeLabel} — ${vehicleStr}` : typeLabel);

  if (vin) parts.push(`VIN: ${vin}`);

  // ── Location ──────────────────────────────────────────────────────────────
  const locName =
    location && typeof location === "object" ? location.name : location;
  if (locName) parts.push(`Located in ${locName}`);

  // ── Status ────────────────────────────────────────────────────────────────
  const statusLabels = {
    pending: "Pending review",
    complete: "Completed",
    released: "Released",
  };
  const terminalCaseStatus = status === "complete" || status === "released";
  const effectiveStatus = terminalCaseStatus ? statusLabels[status] : requestStatus;
  if (effectiveStatus) {
    parts.push(effectiveStatus);
  } else if (status) {
    parts.push(statusLabels[status] || `Status: ${status}`);
  }

  // ── Assignment ────────────────────────────────────────────────────────────
  if (assignedTo) {
    // assignedTo may be a populated object { name } or a plain string ID
    const driverName =
      assignedTo && typeof assignedTo === "object" ? assignedTo.name : null;
    parts.push(driverName ? `Assigned to ${driverName}` : "Driver assigned");
  } else {
    parts.push("No driver assigned yet");
  }

  // ── Key situation (action required?) ─────────────────────────────────────
  // Do not invent a key answer. `hasKey` has a legacy Boolean default, while
  // `hasKeyAnswered` records whether somebody actually selected Yes or No.
  if (key?.hasKeyAnswered && key?.hasKey) {
    parts.push("Key available");
  } else if (key?.hasKeyAnswered) {
    parts.push("No key");
  }

  if (key?.needsKeyAnswered && key?.needsKey) {
    const locksmithLabels = {
      Pending: "Waiting for locksmith",
      "In Progress": "Locksmith working",
      "Key Complete": "Locksmith key service completed",
      "Cannot Be Done": "Locksmith could not complete the key service",
    };
    parts.push(locksmithLabels[key?.locksmithStatus] || "Locksmith required");
  } else if (key?.needsKeyAnswered) {
    parts.push("Admin confirmed no additional key is needed");
    if (key?.decisionNote) {
      const decisionNote = String(key.decisionNote).trim();
      parts.push(
        decisionNote.length > 100
          ? `Key decision note: ${decisionNote.slice(0, 100)}…`
          : `Key decision note: ${decisionNote}`
      );
    }
  }

  // ── Delivery details supplied by the driver ─────────────────────────────
  const pickupDateValue = pickupDate instanceof Date
    ? pickupDate.toISOString().slice(0, 10)
    : String(pickupDate || "").slice(0, 10);
  const pickupParts = [pickupDateValue, pickupTime].filter(Boolean);
  if (pickupParts.length) {
    parts.push(`Pickup: ${pickupParts.join(" at ")}`);
  }

  const yardName = yard && typeof yard === "object"
    ? yard.name || yard.address
    : yard;
  if (yardName) parts.push(`Delivery yard: ${yardName}`);
  if (badgeNumber) parts.push(`Badge number: ${String(badgeNumber).trim()}`);
  if (dispatchNumber) parts.push(`Dispatch number: ${String(dispatchNumber).trim()}`);
  if (storageUnitNumber) parts.push(`Storage unit: ${String(storageUnitNumber).trim()}`);

  const noticeLabels = {
    yes: "Personal properties release notice mailed: Yes",
    no: "Personal properties release notice mailed: No",
    not_needed: "Personal properties release notice mailed: No need",
  };
  if (noticeLabels[personalPropertiesNoticeMailed]) {
    parts.push(noticeLabels[personalPropertiesNoticeMailed]);
  }

  // ── Vehicle condition ─────────────────────────────────────────────────────
  if (condition) parts.push(`Condition: ${condition}`);

  // ── Notes (truncated) ────────────────────────────────────────────────────
  if (notes) {
    const trimmed = notes.trim();
    parts.push(
      trimmed.length > 100 ? `Note: ${trimmed.slice(0, 100)}…` : `Note: ${trimmed}`
    );
  }

  return parts.join(". ") + ".";
}

module.exports = generateCaseSummary;
