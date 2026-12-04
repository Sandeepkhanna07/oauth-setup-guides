import { notFound } from "next/navigation";
import { getGuide } from "@/lib/store";
import PathView from "./PathView";
import type { Claim } from "@/lib/schema";
export const dynamic = "force-dynamic";

export function Cl({ c }: { c: Claim }) {
  return (<li><span className={`lab ${c.label}`}>{c.label}</span>{c.text}{c.source_url && <> <a href={c.source_url} target="_blank" rel="noopener noreferrer">source</a></>}{c.note && <span className="mut"> ({c.note})</span>}</li>);
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = await getGuide(slug);
  if (!g) notFound();
  const steps = (title: string, s: typeof g.register) => s.length > 0 && (<><h2>{title}</h2><ul>{s.map((x, i) => (<li key={i}><span className="who">{x.who === "agent" ? "AGENT CAN DO" : "YOU DO"}</span><span className={`lab ${x.label}`}>{x.label}</span>{x.text}{x.source_url && <> <a href={x.source_url} target="_blank" rel="noopener noreferrer">source</a></>}</li>))}</ul></>);
  const list = (title: string, c: Claim[]) => c.length > 0 && (<><h2>{title}</h2><ul>{c.map((x, i) => <Cl key={i} c={x} />)}</ul></>);
  return (
    <>
      <p><a href="/">&larr; All guides</a></p>
      <h1>{g.app_name} OAuth setup</h1>
      <p className="mut">{g.provider_domain} &middot; sources read {g.generated_at.slice(0, 10)}{g.generation_seconds ? ` · generated in ${g.generation_seconds}s` : ""}</p>
      <p>{g.summary}</p>
      {g.status !== "guide" && <div className="card"><b>{g.status.replace("_", " ")}</b><p>{g.status_note}</p>{g.candidates && <ul>{g.candidates.map((c) => <li key={c}>{c}</li>)}</ul>}</div>}
      {g.paths.length > 0 && <PathView paths={g.paths} />}
      {g.managed_oauth && <><h2>1. Do you need your own app?</h2><ul><Cl c={g.managed_oauth} /></ul></>}
      {list("2. Before you start", g.before_you_start)}
      {steps("3. Register the app", g.register)}
      {steps("4. First connection", g.first_connection)}
      {list("5. Going to production", g.production)}
      {list("6. If you are stuck", g.stuck)}
      {g.agent_assets.length > 0 && <><h2>Ready-to-use material from the agent</h2>{g.agent_assets.map((a, i) => (<div className="card" key={i}><b>{a.title}</b> <span className="mut">({a.kind.replace("_", " ")})</span><pre>{a.content}</pre></div>))}</>}
      <h2>7. Investigation record</h2>
      <div className="card">
        <b>Pages visited</b><ul>{g.investigation.pages_visited.map((p, i) => <li key={i}><a href={p.url} target="_blank" rel="noopener noreferrer">{p.url}</a> <span className="mut">{p.result}</span></li>)}</ul>
        {g.investigation.tested.length > 0 && <><b>Tested hands-on</b><ul>{g.investigation.tested.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.blocked_by_login.length > 0 && <><b>Blocked by a login wall (we attempted the page)</b><ul>{g.investigation.blocked_by_login.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.uncertain.length > 0 && <><b>Still uncertain</b><ul>{g.investigation.uncertain.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.corrections.length > 0 && <><b>Corrections made by the audit</b><ul>{g.investigation.corrections.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      </div>
    </>
  );
}
