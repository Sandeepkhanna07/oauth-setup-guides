import Generator from "./Generator";
import { listLibrary } from "@/lib/store";
import { Legend } from "./ui";
export const dynamic = "force-dynamic";

const examples = ["Shopify", "Slack", "Stripe", "Linear", "Notion"];

export default async function Home() {
  const lib = await listLibrary();
  return (
    <>
      <h1>How hard is it to connect your app?</h1>
      <p className="lead">
        Type any app. An agent reads its public developer pages and writes a plain-English guide:
        how long setup takes, what could block you, and which parts an agent can do for you.
      </p>

      <div className="search">
        <Generator />
        <div className="chips">
          <span className="mut small">Try:</span>
          {examples.map((e) => (
            <a className="chip" key={e} href={`/?q=${encodeURIComponent(e)}`}>{e}</a>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>How to read these guides</h3>
        <p className="sub" style={{ margin: "0 0 4px" }}>Every claim carries one of four labels, so you always know how much to trust it.</p>
        <Legend />
      </div>

      {lib.length > 0 && (
        <>
          <h2>Ready guides</h2>
          <div className="grid">
            {lib.map((g) => (
              <a className="gcard" key={g.slug} href={`/guide/${g.slug}`}>
                <div className="gtop">
                  <b>{g.app_name}</b>
                  {g.paths[0] && <span className={`badge ${g.paths[0].difficulty}`}>{g.paths[0].difficulty}</span>}
                </div>
                <p>{g.summary}</p>
              </a>
            ))}
          </div>
        </>
      )}

      <p className="foot">
        The agent reads public pages only. It cannot see inside provider consoles, review queues or
        partner portals, and approval times are never guessed. Guides show the date their sources were read.
      </p>
    </>
  );
}
