"use client";
import { useState } from "react";
import type { Guide } from "@/lib/schema";

export default function PathView({ paths }: { paths: Guide["paths"] }) {
  const [i, setI] = useState(0);
  const p = paths[i];
  const Item = ({ c }: { c: { text: string; label: string; source_url?: string; note?: string } }) => (<li><span className={`lab ${c.label}`}>{c.label}</span>{c.text}{c.source_url && <> <a href={c.source_url} target="_blank" rel="noopener noreferrer">source</a></>}{c.note && <span className="mut"> ({c.note})</span>}</li>);
  return (
    <div className="card">
      {paths.length > 1 && <div className="tabs"><p className="mut" style={{ margin: "0 0 6px" }}>What are you building?</p>{paths.map((x, k) => <button key={x.id} className={k === i ? "on" : ""} onClick={() => setI(k)}>{x.name}</button>)}</div>}
      <p><span className={`badge ${p.difficulty}`}>{p.difficulty}</span> {p.difficulty_reason}</p>
      <ul>
        <li><b>Setup effort:</b> <Item c={p.setup_effort} /></li>
        <li><b>Approval wait:</b> <Item c={p.approval_wait} /></li>
      </ul>
      <b>Requirements for this path</b>
      <ul>{p.requirements.map((r, k) => <Item key={k} c={r} />)}</ul>
    </div>
  );
}
