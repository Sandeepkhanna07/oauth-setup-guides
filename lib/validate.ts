// Input validation for the public generator. Cheap, strict, no network.
const MAX_LEN = 80;
const SECRET_LIKE = /(sk-[a-z0-9]{16,}|AIza[0-9A-Za-z_\-]{20,}|ghp_[0-9A-Za-z]{20,}|xox[abp]-[0-9A-Za-z-]{10,}|-----BEGIN|password\s*[:=]|api[_-]?key\s*[:=]|secret\s*[:=])/i;
const PRIVATE_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[?::1\]?)/i;

export type Checked = { ok: true; name: string; domain?: string } | { ok: false; error: string };

export function checkInput(raw: unknown): Checked {
  if (typeof raw !== "string") return { ok: false, error: "Enter an app name or website." };
  const s = raw.trim();
  if (s.length < 1) return { ok: false, error: "Enter an app name or website." };
  if (s.length > MAX_LEN) return { ok: false, error: `Keep it under ${MAX_LEN} characters.` };
  if (/[\u0000-\u001f<>`{}\\|]/.test(s)) return { ok: false, error: "Use plain text: an app name or a website." };
  if (SECRET_LIKE.test(s)) return { ok: false, error: "That looks like a credential. Do not enter secrets. Enter only an app name or public website." };
  if (/\s/.test(s) && /^https?:/i.test(s)) return { ok: false, error: "Enter a single website address." };

  if (/^https?:\/\//i.test(s) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(s)) {
    let u: URL;
    try { u = new URL(/^https?:/i.test(s) ? s : `https://${s}`); } catch { return { ok: false, error: "That website address is not valid." }; }
    if (u.username || u.password) return { ok: false, error: "Do not include credentials in a URL." };
    if (u.search || u.hash) return { ok: false, error: "Enter the site address without query strings (they can hold private tokens)." };
    if (PRIVATE_HOST.test(u.hostname) || !u.hostname.includes(".")) return { ok: false, error: "Only public websites are supported, not private or local addresses." };
    return { ok: true, name: u.hostname.replace(/^www\./, ""), domain: u.hostname.replace(/^www\./, "") };
  }
  if (!/^[\p{L}\p{N} .&'+\-]+$/u.test(s)) return { ok: false, error: "Use letters, numbers and spaces only." };
  return { ok: true, name: s };
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
