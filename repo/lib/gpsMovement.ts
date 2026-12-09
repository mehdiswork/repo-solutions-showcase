export const MAX_SHIFT_ACCURACY_M = 50;
export const STATIONARY_SPEED_MPS = 1.5;

function positive(value: number | null | undefined) {
  return Number.isFinite(value) && Number(value) > 0 ? Number(value) : null;
}

export function movementThresholdM(
  previousAccuracy?: number,
  currentAccuracy?: number
) {
  const previous = positive(previousAccuracy);
  const current = positive(currentAccuracy);
  if (!previous && !current) return 45;
  const uncertainty = (previous || current || 0) + (current || previous || 0);
  return Math.max(45, Math.min(120, uncertainty * 1.5));
}

export function isLikelyRealMovement({
  distanceM,
  elapsedMs,
  previousAccuracy,
  currentAccuracy,
  speed,
}: {
  distanceM: number;
  elapsedMs: number;
  previousAccuracy?: number;
  currentAccuracy?: number | null;
  speed?: number | null;
}) {
  if (currentAccuracy != null && currentAccuracy > MAX_SHIFT_ACCURACY_M) return false;
  if (!Number.isFinite(distanceM) || distanceM < 0 || elapsedMs <= 0) return false;

  const thresholdM = movementThresholdM(previousAccuracy, currentAccuracy ?? undefined);
  const hasSpeed = speed != null && Number.isFinite(speed) && speed >= 0;
  const impliedSpeed = distanceM / (elapsedMs / 1000);
  if (hasSpeed && speed < STATIONARY_SPEED_MPS) return false;
  if (hasSpeed && impliedSpeed > Math.max(speed * 3, speed + 15)) return false;
  if (distanceM < thresholdM) return false;
  if (
    !hasSpeed &&
    impliedSpeed < STATIONARY_SPEED_MPS &&
    distanceM < Math.max(100, thresholdM * 2)
  ) return false;
  return true;
}
