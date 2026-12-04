"use client";
import { useState } from "react";
export default function Share({ title }: { title: string }) {
  const [ok, setOk] = useState(false);
  async function go() {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
    } catch { /* fall through to copy */ }
    try { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 2000); } catch {}
  }
  return <button type="button" className="share" onClick={go}>{ok ? "Link copied" : "Share this guide"}</button>;
}
