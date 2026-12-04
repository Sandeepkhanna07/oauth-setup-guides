import type { Claim } from "@/lib/schema";

export const LABEL_WORDS: Record<string, { name: string; plain: string }> = {
  tested: { name: "Tested", plain: "We did this ourselves on a real account." },
  documented: { name: "Documented", plain: "The company's own docs say so. Source linked." },
  estimated: { name: "Estimated", plain: "Our rough guess at your effort. Never used for approval times." },
  unverified: { name: "Unverified", plain: "We could not confirm this from the company's own pages." },
};

export function Lab({ l }: { l: string }) {
  const w = LABEL_WORDS[l] ?? LABEL_WORDS.unverified;
  return <span className={`lab ${l}`} title={w.plain}>{w.name}</span>;
}

export function Src({ url }: { url?: string }) {
  if (!url) return null;
  return <a className="src" href={url} target="_blank" rel="noopener noreferrer">source ↗</a>;
}

export function Legend() {
  return (
    <div className="legend">
      {Object.entries(LABEL_WORDS).map(([k, w]) => (
        <div key={k}><Lab l={k} /><span>{w.plain}</span></div>
      ))}
    </div>
  );
}

export function Item({ c, road }: { c: Claim; road?: boolean }) {
  return (
    <li className="item">
      <div>{c.text}</div>
      <div className="tags">
        {road && <span className="roadtag">Roadblock</span>}
        <Lab l={c.label} /><Src url={c.source_url} />
        {c.note && <span className="note">{c.note}</span>}
      </div>
    </li>
  );
}
