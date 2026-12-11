export const STEPS = 26;
export const MIN_TOTAL_MS = 1200;
export const MIN_STEP_MS = 20;

export function validate(body) {
  const s = body && body.stamps;
  if (!Array.isArray(s) || s.length !== STEPS) return null;
  if (!s.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 3.6e6)) return null;
  if (s[0] !== 0) return null;
  for (let i = 1; i < STEPS; i++) if (s[i] - s[i - 1] < MIN_STEP_MS) return null;
  if (s[STEPS - 1] < MIN_TOTAL_MS) return null;
  return { time_ms: s[STEPS - 1], stamps: s };
}
