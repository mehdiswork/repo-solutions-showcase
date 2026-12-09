const MAX_ACCEPTED_ACCURACY_M = 50;
const MAX_PLAUSIBLE_SPEED_MPS = 45;
const STATIONARY_SPEED_MPS = 1.5;

function finitePositive(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

/**
 * Minimum displacement that can be distinguished from the uncertainty of two
 * GPS fixes. GPS `accuracy` is a radius, so using only half of the worst fix
 * (the old behaviour) turns normal stationary drift into driven distance.
 */
function movementThresholdM(previousAccuracy, currentAccuracy) {
  const previous = finitePositive(previousAccuracy);
  const current = finitePositive(currentAccuracy);
  if (!previous && !current) return 45;

  const uncertainty = (previous || current || 0) + (current || previous || 0);
  return Math.max(45, Math.min(120, uncertainty * 1.5));
}

function classifyMovement({
  distanceM,
  elapsedSec,
  previousAccuracy,
  currentAccuracy,
  speed,
}) {
  const accuracy = Number(currentAccuracy);
  if (Number.isFinite(accuracy) && accuracy > MAX_ACCEPTED_ACCURACY_M) {
    return { accepted: false, reason: "low_accuracy" };
  }

  if (!Number.isFinite(distanceM) || distanceM < 0 || !Number.isFinite(elapsedSec) || elapsedSec <= 0) {
    return { accepted: false, reason: "invalid_jump" };
  }

  const impliedSpeed = distanceM / elapsedSec;
  if (impliedSpeed > MAX_PLAUSIBLE_SPEED_MPS) {
    return { accepted: false, reason: "invalid_jump" };
  }

  const thresholdM = movementThresholdM(previousAccuracy, currentAccuracy);
  const reportedSpeed = Number(speed);
  const hasReportedSpeed = Number.isFinite(reportedSpeed) && reportedSpeed >= 0;

  // Android/iOS fused speed is considerably more reliable than comparing two
  // coordinates while the phone is stationary. Never turn a large accuracy
  // jump into mileage when the sensor itself says the device is not moving.
  if (hasReportedSpeed && reportedSpeed < STATIONARY_SPEED_MPS) {
    return { accepted: false, reason: "stationary", thresholdM };
  }

  // Reject a coordinate jump that strongly disagrees with the OS speed. This
  // catches cell/Wi-Fi hand-offs which can move a stationary fix hundreds of
  // metres without reporting corresponding physical motion.
  if (
    hasReportedSpeed &&
    impliedSpeed > Math.max(reportedSpeed * 3, reportedSpeed + 15)
  ) {
    return { accepted: false, reason: "invalid_jump", thresholdM };
  }

  if (distanceM < thresholdM) {
    return { accepted: false, reason: "stationary", thresholdM };
  }

  // When the OS cannot provide speed, a very slow apparent displacement is
  // normally drift. Spotter mileage is vehicle mileage, not sub-walking-speed
  // motion inside the GPS accuracy circle.
  if (
    !hasReportedSpeed &&
    impliedSpeed < STATIONARY_SPEED_MPS &&
    distanceM < Math.max(100, thresholdM * 2)
  ) {
    return { accepted: false, reason: "stationary", thresholdM };
  }

  return { accepted: true, reason: "movement", thresholdM };
}

function haversineM(a, b) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusM = 6371000;
  const dLat = toRad(Number(b.lat) - Number(a.lat));
  const dLng = toRad(Number(b.lng) - Number(a.lng));
  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(Number(a.lat))) *
      Math.cos(toRad(Number(b.lat))) *
      Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusM * Math.asin(Math.sqrt(value));
}

/**
 * Rebuild distance from accepted track points with the current filter. This
 * repairs shifts created by older builds whose looser filter counted GPS drift.
 */
function calculateTrackDistanceKm(track) {
  if (!Array.isArray(track) || track.length < 2) return 0;

  let anchor = track[0];
  let distanceM = 0;
  for (let index = 1; index < track.length; index += 1) {
    const point = track[index];
    if (point?.segmentStart) {
      anchor = point;
      continue;
    }
    if (
      !Number.isFinite(Number(anchor?.lat)) ||
      !Number.isFinite(Number(anchor?.lng)) ||
      !Number.isFinite(Number(point?.lat)) ||
      !Number.isFinite(Number(point?.lng))
    ) {
      continue;
    }

    const anchorTime = new Date(anchor.timestamp).getTime();
    const pointTime = new Date(point.timestamp).getTime();
    const elapsedSec = (pointTime - anchorTime) / 1000;
    const segmentM = haversineM(anchor, point);
    const movement = classifyMovement({
      distanceM: segmentM,
      elapsedSec,
      previousAccuracy: anchor.accuracy,
      currentAccuracy: point.accuracy,
      speed: point.speed,
    });
    if (!movement.accepted) continue;

    distanceM += segmentM;
    anchor = point;
  }
  return +(distanceM / 1000).toFixed(3);
}

module.exports = {
  MAX_ACCEPTED_ACCURACY_M,
  MAX_PLAUSIBLE_SPEED_MPS,
  STATIONARY_SPEED_MPS,
  movementThresholdM,
  classifyMovement,
  calculateTrackDistanceKm,
};
