// "documented" is only allowed when the source page is on the provider's own domain.
// Compared by second-level name (notion.so and developers.notion.com both count as "notion").
function sld(host: string): string {
  const p = host.toLowerCase().replace(/^www\./, "").split(".");
  if (p.length < 2) return p[0] ?? "";
  const last2 = p.slice(-2).join(".");
  if (["co.uk", "co.in", "com.au", "co.jp"].includes(last2) && p.length >= 3) return p[p.length - 3];
  return p[p.length - 2];
}

export function isOfficial(sourceUrl: string | undefined, providerDomain: string | undefined): boolean {
  if (!sourceUrl || !providerDomain) return false;
  try {
    const host = new URL(sourceUrl).hostname;
    if (/^(devforum|community|forum|forums|discuss|answers|ideas)\./i.test(host)) return false; // user-generated posts
    const prov = providerDomain.includes("://") ? new URL(providerDomain).hostname : providerDomain;
    return sld(host) === sld(prov);
  } catch { return false; }
}

export function downgradeThirdParty(g: any): number {
  let n = 0;
  const walk = (o: any) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (o.label === "documented" && o.source_url && !isOfficial(o.source_url, g?.provider_domain)) {
      let host = "";
      try { host = new URL(o.source_url).hostname; } catch {}
      o.label = "unverified";
      o.note = (o.note ? o.note + " " : "") + `Source (${host}) is not the provider's own page, so this is not treated as documented.`;
      n++;
    }
    Object.values(o).forEach(walk);
  };
  if (g?.provider_domain) walk(g);
  return n;
}

// The model auditor sometimes writes corrections that claim labels were raised to "documented".
// Remove those lines; our own deterministic note is added instead.
export function cleanCorrections(g: any, downgraded: number): void {
  const inv = g?.investigation;
  if (!inv) return;
  const list: string[] = Array.isArray(inv.corrections) ? inv.corrections : [];
  const kept = list.filter((t) => !/(to|as|into)\s+['"\u201c]?documented/i.test(String(t)) && !/documented.{0,40}third[- ]party|third[- ]party.{0,60}documented/i.test(String(t)));
  if (downgraded > 0) kept.push(`${downgraded} claim(s) were changed from Documented to Unverified because their source page is not on the provider's own domain.`);
  inv.corrections = kept;
}

// A directory page that does not mention an app is not proof that no managed OAuth exists.
const NEG = /(not|n't|no)\s+(be\s+)?(listed|mentioned|found|available|supported|appear|present|offered)|0 lines|zero lines|does not (list|mention|include|contain)|absent|unavailable/i;
export const MANAGED_UNCONFIRMED = "We could not confirm whether a managed OAuth option exists for this app. The Composio directory page we read does not mention it, which is not proof either way. Check the Composio toolkit list before registering your own app.";
export function softenManaged(g: any): void {
  const m = g?.managed_oauth;
  if (!m || typeof m.text !== "string") return;
  if (NEG.test(m.text) || /therefore|according to the provided|not available through composio/i.test(m.text)) {
    m.text = MANAGED_UNCONFIRMED;
    m.label = "unverified";
    delete m.note;
  }
  if (m.label !== "tested") m.label = "unverified";
}
