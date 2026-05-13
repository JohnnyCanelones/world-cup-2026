export const PREDICTION_LOCK_BUFFER_MS = 3 * 60 * 1000;

export function getPredictionLockTime(lockedAt: string) {
  return new Date(lockedAt).getTime() - PREDICTION_LOCK_BUFFER_MS;
}

export function isPredictionLocked(lockedAt: string, now = Date.now()) {
  return getPredictionLockTime(lockedAt) <= now;
}
