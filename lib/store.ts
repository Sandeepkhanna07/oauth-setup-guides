import { put, list } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";
import { Guide } from "./schema";
import { downgradeThirdParty, cleanCorrections, softenManaged } from "./labels";

const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const dir = path.join(process.cwd(), ".guides-local");
const seedDir = path.join(process.cwd(), "seed");

export async function saveGuide(g: Guide) {
  const body = JSON.stringify(g);
  if (useBlob) {
    await put(`guides/${g.slug}.json`, body, { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  } else {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, `${g.slug}.json`), body);
  }
}

async function readSeed(slug: string): Promise<Guide | null> {
  try { return JSON.parse(await fs.readFile(path.join(seedDir, `${slug}.json`), "utf8")); } catch { return null; }
}

function downgrade(g: any): any {
  const walk = (o: any) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    const t = typeof o.text === "string" ? o.text : "";
    if (o.label === "documented" && /composio/i.test(t) && /not (listed|mentioned|found|supported)/i.test(t)) { o.label = "unverified"; o.note = "Absence from a directory page is not proof. Unverified."; }
    Object.values(o).forEach(walk);
  };
  walk(g);
  cleanCorrections(g, downgradeThirdParty(g));
  softenManaged(g);
  if (g?.managed_oauth && g.managed_oauth.label === "documented") g.managed_oauth.label = "unverified";
  return g;
}

export async function getGuide(slug: string): Promise<Guide | null> {
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null;
  const seeded = await readSeed(slug);
  if (seeded) return downgrade(seeded);
  if (useBlob) {
    const r = await list({ prefix: `guides/${slug}.json`, limit: 1 });
    if (!r.blobs[0]) return null;
    const res = await fetch(r.blobs[0].url, { cache: "no-store" });
    return res.ok ? (downgrade(await res.json()) as Guide) : null;
  }
  try { return JSON.parse(await fs.readFile(path.join(dir, `${slug}.json`), "utf8")); } catch { return null; }
}

export async function listLibrary(): Promise<Guide[]> {
  try {
    const files = await fs.readdir(seedDir);
    const out: Guide[] = [];
    for (const f of files) if (f.endsWith(".json")) out.push(downgrade(JSON.parse(await fs.readFile(path.join(seedDir, f), "utf8"))));
    if (useBlob) {
      try {
        const r = await list({ prefix: "guides/", limit: 50 });
        const have = new Set(out.map((g) => g.slug));
        for (const b of r.blobs.slice(0, 30)) {
          const slug = b.pathname.replace(/^guides\//, "").replace(/\.json$/, "");
          if (have.has(slug)) continue;
          const res = await fetch(b.url, { cache: "no-store" });
          if (res.ok) { const g = downgrade(await res.json()) as Guide; if (g.status === "guide") out.push(g); }
        }
      } catch {}
    }
    return out;
  } catch { return []; }
}
