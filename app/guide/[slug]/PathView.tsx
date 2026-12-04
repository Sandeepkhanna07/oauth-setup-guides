"use client";
import { useState } from "react";
import type { Guide } from "@/lib/schema";
import { Lab, Src } from "../../ui";

export default function PathView({ paths }: { paths: Guide["paths"] }) {
  const [i, setI] = useState(0);
  const p = paths[i];
  return (
    <div className="card">
      <div className="glance">
        <div className="tile">
          <div className="k">How hard</div>
          <div className="v"><span className={`badge ${p.difficulty}`}>{p.difficulty}</span></div>
        </div>
        <div className="tile">
          <div className="k">Your effort</div>
          <div className="v">{p.setup_effort.text}</div>
          <Lab l={p.setup_effort.label} /><Src url={p.setup_effort.source_url} />
        </div>
        <div className="tile">
          <div className="k">Approval wait</div>
          <div className="v">{p.approval_wait.text}</div>
          <Lab l={p.approval_wait.label} /><Src url={p.approval_wait.source_url} />
        </div>
      </div>
      {paths.length > 1 && (
        <>
          <p className="q">Pick what you are building:</p>
          <div className="tabs">
            {paths.map((x, k) => (
              <button type="button" key={x.id} className={k === i ? "on" : ""} onClick={() => setI(k)}>{x.name}</button>
            ))}
          </div>
        </>
      )}
      <p className="mut" style={{ margin: "10px 0 0" }}>{p.difficulty_reason}</p>
      {p.requirements.length > 0 && (
        <>
          <p className="q">What this path needs:</p>
          <ul className="list">
            {p.requirements.map((r, k) => (
              <li className="item" key={k}>
                <div>{r.text}</div>
                <div className="tags"><Lab l={r.label} /><Src url={r.source_url} />{r.note && <span className="note">{r.note}</span>}</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
