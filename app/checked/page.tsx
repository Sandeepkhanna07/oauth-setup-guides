import { listLibrary } from "@/lib/store";
import { Legend } from "../ui";
export const dynamic = "force-dynamic";

function count(o: unknown, acc: Record<string, number>) {
  if (Array.isArray(o)) o.forEach((x) => count(x, acc));
  else if (o && typeof o === "object") {
    const r = o as Record<string, unknown>;
    if (typeof r.label === "string" && typeof r.text === "string") acc[r.label] = (acc[r.label] ?? 0) + 1;
    Object.values(r).forEach((v) => count(v, acc));
  }
}

export default async function Checked() {
  const lib = (await listLibrary()).filter((g) => g.status === "guide").sort((a, b) => a.app_name.localeCompare(b.app_name));
  const rows = lib.map((g) => { const c: Record<string, number> = {}; count(g, c); return { g, c }; });
  return (
    <>
      <a className="back" href="/">&larr; All guides</a>
      <h1>What we checked, corrected and could not verify</h1>
      <p className="lead">A guide is only useful if you know how far to trust it. This page shows how each guide was checked, what we got wrong along the way, and what is still open.</p>

      <h2>The four labels</h2>
      <div className="card"><Legend /></div>

      <h2>What we tested for real</h2>
      <div className="card">
        <p style={{ margin: 0 }}>Only one thing: registering a GitHub OAuth App on a real account on 4 Dec 2026. It took about a minute, needed no review and had no approval wait. We did not run the sign-in flow, and we did not attempt any other provider. Every other claim in every guide is Documented (the provider's own page, linked) or Unverified. Estimated is used only for how much effort you should plan, never for approval waits.</p>
        <p className="mut" style={{ margin: "10px 0 0" }}>Why so little: most providers need a business account, a verified domain or a review queue. The agent reads public pages only and never logs in, and we did not create accounts or spend money. <a href="/guide/github">See the GitHub guide</a>.</p>
      </div>

      <h2>How the Composio managed OAuth directory is used</h2>
      <div className="card">
        <p style={{ margin: 0 }}>Every guide starts by checking Composio's managed OAuth directory page, because if a managed app exists a developer can skip registering their own. That page often does not mention an app. A missing mention is not proof, so the result is always shown as Unverified with a pointer to check the toolkit list.</p>
      </div>

      <h2>Label counts per guide</h2>
      <p className="sub">Counted live from the stored guides. Documented always links to a page on the provider's own domain.</p>
      <div className="card tw">
        <table className="table">
          <thead><tr><th>Guide</th><th>Tested</th><th>Documented</th><th>Estimated</th><th>Unverified</th><th>Corrections</th></tr></thead>
          <tbody>
            {rows.map(({ g, c }) => (
              <tr key={g.slug}>
                <td><a href={`/guide/${g.slug}`}>{g.app_name}</a></td>
                <td>{c.tested ?? 0}</td><td>{c.documented ?? 0}</td><td>{c.estimated ?? 0}</td><td>{c.unverified ?? 0}</td>
                <td>{g.investigation.corrections.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Corrections we made</h2>
      <div className="card">
        <ul style={{ margin: 0 }}>
          <li><b>Meta had no official pages.</b> A tester found it. The official-site step relied on open search, which returned no Meta pages. Now a guessed host is accepted only if a search limited to it returns real pages.</li>
          <li><b>The audit log claimed upgrades to Documented.</b> That wording came from the model. Code now removes it and writes a plain count of claims moved from Documented to Unverified.</li>
          <li><b>Composio directory claims.</b> "Not listed, so not available" was first shown as Documented and later as a conclusion. Both were wrong. It is now Unverified and says it is not proof either way.</li>
          <li><b>GitHub first-connection steps cited an archived page.</b> Found on review: five claims pointed to an old GitHub Enterprise Server 2.1 page. We re-read the current page and re-pointed them. One claim changed: a callback URL's subdirectories are only allowed when wildcard matching is on.</li>
          <li><b>Forum posts and third-party docs</b> (Zoom forum, Nango, Apideck and similar) are never Documented. Code enforces this.</li>
        </ul>
      </div>

      <h2>What we could not verify</h2>
      <div className="card">
        <ul style={{ margin: 0 }}>
          <li>Approval waits. Providers almost never publish them, so guides say "Not published" instead of guessing.</li>
          <li>Anything behind a login: provider consoles, review queues and partner portals.</li>
          <li>Whether a provider's rules changed since the date shown on each guide.</li>
          <li>Two live generation failures (Shopify once, Zoom once) that we could not diagnose. An automatic retry was added but not proven in every case.</li>
        </ul>
      </div>

      <h2>Scope and why</h2>
      <div className="card">
        <p style={{ margin: 0 }}>The hard part for a developer is not the form, it is not knowing the path: do I need my own app, how long, what could block me, and what can an agent do. So each guide answers those, step by step, with a source for each claim. We built ten library guides for apps with different setup paths, plus live generation for any app, instead of a hundred shallow ones.</p>
      </div>
    </>
  );
}
