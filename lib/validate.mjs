export const STEPS = 26;
export const MIN_TOTAL_MS = 500;
export const MIN_STEP_MS = 0.5;

export function validate(body) {
  const s = body && body.stamps;
  if (!Array.isArray(s) || s.length !== STEPS) return null;
  if (!s.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 3.6e6)) return null;
  if (s[0] !== 0) return null;
  for (let i = 1; i < STEPS; i++) if (s[i] - s[i - 1] <= MIN_STEP_MS) return null;
  if (s[STEPS - 1] <= MIN_TOTAL_MS) return null;
  return { time_ms: s[STEPS - 1], stamps: s };
}

export const DAILY_EPOCH = Date.UTC(2026, 11, 6); // Daily Dash #1, same as the client
export const MAX_WPM = 400;
export const dailyDay = (nowMs) => Math.floor((nowMs - DAILY_EPOCH) / 864e5) + 1;

// n is the user's local Daily Dash number; local dates differ from UTC by at most one day.
export function validateDaily(body, nowMs) {
  const n = body && body.n, w = body && body.wpm;
  if (!Number.isInteger(n) || n < 1 || Math.abs(n - dailyDay(nowMs)) > 1) return null;
  if (typeof w !== 'number' || !Number.isFinite(w) || w <= 0 || w > MAX_WPM) return null;
  return { day: n, wpm: Math.round(w * 100) / 100 };
}
