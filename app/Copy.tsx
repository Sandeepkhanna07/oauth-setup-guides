"use client";
import { useState } from "react";
export default function Copy({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="copy" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch {} }}>{ok ? "Copied" : "Copy"}</button>;
}
