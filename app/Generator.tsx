"use client";
import { useEffect, useState } from "react";

export default function Generator() {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [err, setErr] = useState("");

  // Pre-fill from ?q= example chips on the home page.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    if (v) setQ(v.slice(0, 80));
  }, []);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setLog([]); setBusy(true);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: q }) });
      const reader = res.body!.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue;
          const m = JSON.parse(line);
          if (m.type === "progress") setLog((l) => [...l, m.message]);
          else if (m.type === "error") setErr(m.error);
          else if (m.type === "done") { window.location.href = `/guide/${m.slug}`; return; }
        }
      }
    } catch { setErr("Something went wrong. Try again."); }
    setBusy(false);
  }

  return (
    <form onSubmit={go}>
      <div className="row">
        <input type="text" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80}
          placeholder="An app name or website, like Figma or figma.com" aria-label="App name or website" />
        <button disabled={busy || q.trim().length < 2}>{busy ? "Working on it..." : "Write my guide"}</button>
      </div>
      <div className="notice">
        Enter only a public app name or website. No passwords, API keys or private links.
        What you type is sent to a free AI service to do the research.
      </div>
      {log.length > 0 && (
        <div className="prog" aria-live="polite">
          {log.map((l, i) => {
            const last = i === log.length - 1;
            return (
              <div key={i} className={`stage ${last && busy ? "now" : "done"}`}>
                <span className="dot">{last && busy ? "" : "✓"}</span>
                <span>{l}</span>
              </div>
            );
          })}
          {busy && <p className="mut small" style={{ margin: "8px 0 0 34px" }}>Reading public developer pages. This usually takes 20 to 100 seconds.</p>}
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </form>
  );
}
