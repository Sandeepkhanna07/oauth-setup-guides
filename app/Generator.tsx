"use client";
import { useState } from "react";

export default function Generator() {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [err, setErr] = useState("");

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
        <input type="text" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="App name or website, e.g. Notion or notion.so" aria-label="App name or website" />
        <button disabled={busy || q.trim().length < 2}>{busy ? "Working..." : "Generate guide"}</button>
      </div>
      <div className="notice">Enter only a public app name or website. Do not enter passwords, API keys, private URLs or confidential information. Everything you enter goes to a free AI service.</div>
      {log.length > 0 && <ul className="mut">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      {err && <p role="alert" style={{ color: "#b91c1c" }}>{err}</p>}
    </form>
  );
}
