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
