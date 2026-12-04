import { notFound } from "next/navigation";
import { getGuide } from "@/lib/store";
import PathView from "./PathView";
import Copy from "../../Copy";
import Share from "../../Share";
import { Lab, Src, Legend, Item } from "../../ui";
import type { Claim, Guide } from "@/lib/schema";
export const dynamic = "force-dynamic";

function Steps({ s }: { s: Guide["register"] }) {
  if (!s.length) return null;
  return (
    <ol className="steps">
      {s.map((x, i) => (
        <li className="step" key={i}>
          <div className="body">
            <div>{x.text}</div>
            <div className="tags">
              <span className={`who ${x.who}`}>{x.who === "agent" ? "Agent can do" : "You do"}</span>
              <Lab l={x.label} />
              <Src url={x.source_url} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Claims({ c }: { c: Claim[] }) {
  if (!c.length) return null;
  return <ul className="list">{c.map((x, i) => <Item key={i} c={x} />)}</ul>;
}

function Stage({ pin, red, title, sub, children }: { pin: string; red?: boolean; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className={`jstage${red ? " red" : ""}`}>
      <div className="pin">{pin}</div>
      <h2 className="jtitle">{title}</h2>
      {sub && <p className="sub">{sub}</p>}
      {children}
    </section>
  );
}

// A production claim that is really a gate: review, approval, verification, audit.
const ROADBLOCK = /review|approval|verif|audit|assessment|attestation/i;

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = await getGuide(slug);
  if (!g) notFound();
  const hasStart = !!g.managed_oauth || g.before_you_start.length > 0;
  return (
    <>
      <a className="back" href="/">&larr; All guides</a>
      <div className="titlerow"><h1>{g.app_name}</h1><Share title={`${g.app_name} OAuth setup guide`} /></div>
      <p className="meta">
        {g.provider_domain && <>{g.provider_domain} &middot; </>}sources read {g.generated_at.slice(0, 10)}
        {g.generation_seconds ? ` · researched in ${g.generation_seconds}s` : ""}
      </p>

      <p className="summary">{g.summary}</p>

      {g.status !== "guide" && (
        <div className="card">
          <b>{g.status.replace(/_/g, " ")}</b>
          {g.status_note && <p className="sub" style={{ margin: "8px 0 0" }}>{g.status_note}</p>}
          {g.candidates && <ul>{g.candidates.map((c) => <li key={c}>{c}</li>)}</ul>}
        </div>
      )}

      {g.paths.length > 0 && (
        <>
          <h2>What are you building?</h2>
          <PathView paths={g.paths} />
        </>
      )}

      <h2>The journey</h2>
      <div className="journey">
        {hasStart && (
          <Stage pin="Start" title="Before you register" sub="We check Composio's managed OAuth directory first, because a managed app would let you skip registering your own. Then get what you need ready.">
            {g.managed_oauth && <ul className="list"><Item c={g.managed_oauth} /></ul>}
            <Claims c={g.before_you_start} />
          </Stage>
        )}
        {g.register.length > 0 && (
          <Stage pin="Register" title="Register the app" sub="From zero to a working app registration.">
            <Steps s={g.register} />
          </Stage>
        )}
        {g.first_connection.length > 0 && (
          <Stage pin="First connection" title="Connect your first user" sub="From registration to a real sign-in.">
            <Steps s={g.first_connection} />
          </Stage>
        )}
        {g.production.length > 0 && (
          <Stage pin="Production" title="Open it to real users" sub="What it takes to go live. Gates and reviews are marked as roadblocks.">
            <ul className="list">
              {g.production.map((x, i) => <Item key={i} c={x} road={ROADBLOCK.test(x.text)} />)}
            </ul>
          </Stage>
        )}
        {g.stuck.length > 0 && (
          <Stage pin="Roadblocks" red title="If you get stuck" sub="Known roadblocks and what to do about them.">
            <Claims c={g.stuck} />
          </Stage>
        )}
      </div>

      {g.agent_assets.length > 0 && (
        <>
          <h2>Ready-to-use material from the agent</h2>
          <p className="sub">Copy these straight into your app settings or emails.</p>
          {g.agent_assets.map((a, i) => (
            <div className="card" key={i}>
              <div className="asset">
                <b>{a.title}</b>
                <Copy text={a.content} />
              </div>
              <p className="mut small" style={{ margin: "4px 0 0" }}>{a.kind.replace(/_/g, " ")}</p>
              <pre>{a.content}</pre>
            </div>
          ))}
        </>
      )}

      <details>
        <summary>How we know this: labels and sources</summary>
        <Legend />
      </details>

      <details>
        <summary>Investigation record: what the agent actually did</summary>
        <h3 style={{ marginTop: 12 }}>Pages visited</h3>
        <ul>{g.investigation.pages_visited.map((p, i) => <li key={i}><a href={p.url} target="_blank" rel="noopener noreferrer">{p.url}</a> <span className="mut">{p.result}</span></li>)}</ul>
        {g.investigation.tested.length > 0 && <><h3>Tested hands-on</h3><ul>{g.investigation.tested.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.blocked_by_login.length > 0 && <><h3>Blocked by a login wall (we attempted the page)</h3><ul>{g.investigation.blocked_by_login.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.uncertain.length > 0 && <><h3>Still uncertain</h3><ul>{g.investigation.uncertain.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {g.investigation.corrections.length > 0 && <><h3>Corrections made by the audit</h3><ul>{g.investigation.corrections.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      </details>

      <p className="foot">
        This guide is built from public pages read on {g.generated_at.slice(0, 10)}.
        Providers change their rules; re-check before you build on it.
      </p>
    </>
  );
}
