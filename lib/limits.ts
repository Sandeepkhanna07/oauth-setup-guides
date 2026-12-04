// Best-effort rate limiting. In-memory per server instance (serverless instances reset),
// plus a hard cap on research work per run. Documented as a limitation in the README.
const hits = new Map<string, number[]>();
let dayKey = ""; let dayCount = 0;

export const LIMITS = { perIpPerHour: 4, globalPerDay: 60, maxSearches: 5, maxExtractUrls: 8, maxPageChars: 12000, maxConcurrent: 2 };
let running = 0;

export function checkRate(ip: string): { ok: true } | { ok: false; error: string } {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (dayKey !== today) { dayKey = today; dayCount = 0; }
  if (dayCount >= LIMITS.globalPerDay) return { ok: false, error: "The free daily quota for live guides is used up. Try again tomorrow, or open a ready guide from the library." };
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (arr.length >= LIMITS.perIpPerHour) return { ok: false, error: "You have reached the hourly limit for new guides. Try again later." };
  if (running >= LIMITS.maxConcurrent) return { ok: false, error: "Busy right now (free-tier limits). Try again in a minute." };
  arr.push(now); hits.set(ip, arr); dayCount++;
  return { ok: true };
}
export const begin = () => { running++; };
export const end = () => { running = Math.max(0, running - 1); };
