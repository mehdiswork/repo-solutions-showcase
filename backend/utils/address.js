function isValidLocationText(value) {
  return typeof value === "string" && value.trim().length >= 3 && value.length <= 500 && /[\p{L}\p{N}]/u.test(value);
}

function normalizeCoordinates(value) {
  if (!value || typeof value !== "object") return undefined;
  const latitude = Number(value.latitude);
  const longitude = Number(value.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return undefined;
  return { latitude, longitude };
}

function normalizeAddress(value) {
  if (typeof value === "string") {
    const name = value.trim();
    return name ? { name } : null;
  }
  if (!value || typeof value !== "object") return null;

  const name = String(value.name || value.address || value.formattedAddress || "").trim();
  if (!name) return null;

  const normalized = {
    name,
    address: String(value.address || value.name || value.formattedAddress || "").trim(),
    placeId: String(value.placeId || "").trim(),
    city: String(value.city || "").trim(),
    state: String(value.state || "").trim().toUpperCase(),
    zipCode: String(value.zipCode || value.postalCode || "").trim(),
    country: String(value.country || "US").trim().toUpperCase(),
  };
  const coordinates = normalizeCoordinates(value.coordinates);
  if (coordinates) normalized.coordinates = coordinates;
  return normalized;
}

function locationError(res, message) {
  return res.status(400).json({
    success: false,
    message,
    field: "location",
    errors: [{ field: "location", message }],
  });
}

module.exports = { normalizeAddress, normalizeCoordinates, locationError, isValidLocationText };
