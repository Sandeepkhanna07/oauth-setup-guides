import Generator from "./Generator";
import { listLibrary } from "@/lib/store";
export const dynamic = "force-dynamic";

export default async function Home() {
  const lib = await listLibrary();
  return (
    <>
      <h1>OAuth Setup Guides</h1>
      <p className="mut">Type any app. An agent reads its public developer pages and writes a guide: how hard the OAuth app setup is, how long it takes, what could block you, and what an agent can do for you. Every claim is labelled Tested, Documented, Estimated or Unverified, with its source.</p>
      <Generator />
      <h2>Ready guides</h2>
      {lib.length === 0 && <p className="mut">No ready guides yet.</p>}
      {lib.map((g) => (
        <div className="card" key={g.slug}>
          <a href={`/guide/${g.slug}`}><b>{g.app_name}</b></a>{" "}
          {g.paths[0] && <span className={`badge ${g.paths[0].difficulty}`}>{g.paths[0].difficulty}</span>}
          <div className="mut">{g.summary}</div>
        </div>
      ))}
      <p className="mut" style={{ marginTop: 40, fontSize: 14 }}>The agent reads public pages only. It cannot see inside provider consoles, review queues or partner portals. Guides show the date their sources were read.</p>
    </>
  );
}
