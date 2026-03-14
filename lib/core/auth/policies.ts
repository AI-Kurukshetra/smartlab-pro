export const SESSION_POLICY = {
  maxIdleMinutes: 30,
  maxAbsoluteHours: 12,
};

export function isSessionStale(lastAuthenticatedAtIso: string, now = new Date()): boolean {
  const lastAuth = new Date(lastAuthenticatedAtIso);
  if (Number.isNaN(lastAuth.getTime())) {
    return true;
  }

  const ageMs = now.getTime() - lastAuth.getTime();
  const maxAgeMs = SESSION_POLICY.maxAbsoluteHours * 60 * 60 * 1000;
  return ageMs > maxAgeMs;
}
