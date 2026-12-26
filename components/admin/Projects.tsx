"use client";
import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/browser-db";
import { card, input, slugify, small } from "./ui";

type Media = { id: string; kind: "image" | "video"; url: string; sort_order: number };
type Project = {
  id: string; category_id: string; slug: string; title: string; description: string; cover_url: string | null;
  completed_on: string | null; client_name: string | null; tags: string[]; tools: string[]; status: "draft" | "published";
  featured: boolean; external_url: string | null; sort_order: number; project_media: Media[];
};
type Category = { id: string; name: string };
const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);
const storagePath = (url: string) => url.split("/storage/v1/object/public/portfolio/")[1];

export default function Projects() {
  const [items, setItems] = useState<Project[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState<string | null>(null); // project id or "new"
  const [msg, setMsg] = useState("Loading…");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      db!.from("projects").select("*, project_media(*)").order("sort_order").order("created_at", { ascending: false }),
      db!.from("project_categories").select("id, name").order("sort_order"),
    ]);
    if (p.error || c.error) return setMsg((p.error ?? c.error)!.message);
    setItems(p.data as Project[]); setCats(c.data); setMsg("");
  }, []);
  useEffect(() => { load(); }, [load]);

  const current = items.find((p) => p.id === editing);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const row = {
      title: s("title"), description: s("description"), category_id: s("category_id"), status: s("status"),
      completed_on: s("completed_on") || null, client_name: s("client_name") || null, external_url: s("external_url") || null,
      tags: list(s("tags")), tools: list(s("tools")), featured: f.get("featured") === "on", sort_order: Number(s("sort_order")) || 0,
    };
    setBusy(true); setMsg("Saving…");
    const res = current
      ? await db!.from("projects").update(row).eq("id", current.id).select("id").single()
      : await db!.from("projects").insert({ ...row, slug: `${slugify(row.title) || "project"}-${crypto.randomUUID().slice(0, 6)}` }).select("id").single();
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    await load(); setEditing(res.data.id);
    setMsg(current ? "Saved." : "Saved. Now add images or videos below.");
  }

  async function addMedia(files: FileList) {
    if (!current) return;
    setBusy(true);
    let order = current.project_media.length;
    let cover = current.cover_url;
    let problem = "";
    for (const file of Array.from(files)) {
      setMsg(`Uploading ${file.name}…`);
      const path = `${current.id}/${crypto.randomUUID()}.${file.name.split(".").pop()!.toLowerCase()}`;
      const up = await db!.storage.from("portfolio").upload(path, file, { contentType: file.type });
      if (up.error) { problem = `${file.name}: ${up.error.message}`; continue; }
      const url = db!.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
      const kind = file.type.startsWith("video") ? "video" : "image";
      const added = await db!.from("project_media").insert({ project_id: current.id, kind, url, sort_order: order++ });
      if (added.error) { problem = added.error.message; await db!.storage.from("portfolio").remove([path]); continue; }
      if (!cover && kind === "image") { cover = url; await db!.from("projects").update({ cover_url: url }).eq("id", current.id); }
    }
    await load(); setBusy(false); setMsg(problem || "Uploaded.");
  }

  async function run(action: PromiseLike<{ error: { message: string } | null }>, done: string) {
    const { error } = await action;
    await load(); setMsg(error ? error.message : done);
  }

  async function removeMedia(m: Media) {
    if (!current || !confirm("Delete this file?")) return;
    if (current.cover_url === m.url) await db!.from("projects").update({ cover_url: null }).eq("id", current.id);
    const path = storagePath(m.url);
    if (path) await db!.storage.from("portfolio").remove([path]);
    await run(db!.from("project_media").delete().eq("id", m.id), "File deleted.");
  }

  async function removeProject() {
    if (!current || !confirm(`Delete "${current.title}" and its files? This cannot be undone.`)) return;
    const paths = current.project_media.map((m) => storagePath(m.url)).filter(Boolean);
    if (paths.length) await db!.storage.from("portfolio").remove(paths);
    const { error } = await db!.from("projects").delete().eq("id", current.id);
    if (!error) setEditing(null);
    await load(); setMsg(error ? error.message : "Project deleted.");
  }

  const status = msg && <p role="status" className="mb-4 text-signal">{msg}</p>;

  if (editing) {
    const p = current;
    const field = (label: string, el: React.ReactNode) => <label className="block text-sm text-ash">{label}<div className="mt-1 text-bone">{el}</div></label>;
    return (
      <>
        <button className={`${small} mb-4`} onClick={() => { setEditing(null); setMsg(""); }}>← All projects</button>
        {status}
        <form key={editing} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {field("Title", <input className={input} name="title" required defaultValue={p?.title} />)}
          {field("Service", <select className={input} name="category_id" required defaultValue={p?.category_id ?? filter}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>)}
          <div className="sm:col-span-2">{field("Description", <textarea className={input} name="description" rows={5} defaultValue={p?.description} />)}</div>
          {field("Status", <select className={input} name="status" defaultValue={p?.status ?? "draft"}><option value="draft">Draft (hidden)</option><option value="published">Published (visible)</option></select>)}
          {field("Completion date", <input className={input} name="completed_on" type="date" defaultValue={p?.completed_on ?? ""} />)}
          {field("Client name (optional, shown publicly)", <input className={input} name="client_name" defaultValue={p?.client_name ?? ""} />)}
          {field("External link (optional)", <input className={input} name="external_url" type="url" defaultValue={p?.external_url ?? ""} />)}
          {field("Tags, separated by commas", <input className={input} name="tags" defaultValue={p?.tags.join(", ")} />)}
          {field("Software and tools, separated by commas", <input className={input} name="tools" defaultValue={p?.tools.join(", ")} />)}
          {field("Order (lower shows first)", <input className={input} name="sort_order" type="number" defaultValue={p?.sort_order ?? 0} />)}
          <label className="flex min-h-11 items-center gap-2 self-end"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="size-5" /> Featured project</label>
          <button disabled={busy} className="btn btn-red sm:col-span-2">{p ? "Save changes" : "Create project"}</button>
        </form>
        {p && (
          <section className="mt-10">
            <h2 className="mb-2 text-xl font-bold">Images and videos</h2>
            <p className="mb-3 text-sm text-ash">JPG, PNG, WebP, MP4 or WebM, up to 50 MB each. Compress videos to 1080p H.264 first. Only upload work you are allowed to show.</p>
            <input type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" aria-label="Upload files" onChange={(e) => { if (e.target.files?.length) addMedia(e.target.files); e.target.value = ""; }} className="block w-full text-sm" />
            <form className="mt-3 flex gap-2" onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              await run(db!.from("project_media").insert({ project_id: p.id, kind: "video", url: String(new FormData(form).get("yt")), sort_order: p.project_media.length }), "Video link added.");
              form.reset();
            }}>
              <input className={input} name="yt" type="url" required pattern="https://(www\.)?(youtube\.com|youtu\.be)/.*" placeholder="Or paste a YouTube link" aria-label="YouTube link" />
              <button className={small}>Add</button>
            </form>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {[...p.project_media].sort((a, b) => a.sort_order - b.sort_order).map((m) => (
                <li key={m.id} className={card}>
                  {m.kind === "image" ? <img src={m.url} alt="" className="aspect-video w-full rounded-lg object-cover" /> : <p className="break-all text-sm">Video: <a className="underline" href={m.url} target="_blank" rel="noopener noreferrer">open</a></p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.kind === "image" && (p.cover_url === m.url ? <span className="self-center text-sm text-signal">Cover</span> : <button className={small} onClick={() => run(db!.from("projects").update({ cover_url: m.url }).eq("id", p.id), "Cover changed.")}>Set cover</button>)}
                    <button className={small} onClick={() => removeMedia(m)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
            <button onClick={removeProject} className="mt-10 min-h-11 text-signal underline">Delete this project</button>
          </section>
        )}
      </>
    );
  }

  const shown = items.filter((p) => !filter || p.category_id === filter);
  return (
    <>
      {status}
      <div className="mb-4 flex flex-wrap gap-3">
        <select aria-label="Filter by service" className={`${input} !w-auto`} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All services</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn btn-red" onClick={() => { setEditing("new"); setMsg(""); }}>Add project</button>
      </div>
      {!shown.length && !msg && <p className="text-ash">No projects yet.</p>}
      <ul className="space-y-3">
        {shown.map((p) => (
          <li key={p.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <div><p className="font-semibold">{p.title}{p.featured && " ★"}</p><p className="text-sm text-ash">{cats.find((c) => c.id === p.category_id)?.name} · {p.status}</p></div>
            <div className="flex gap-2">
              <button className={small} onClick={() => run(db!.from("projects").update({ status: p.status === "draft" ? "published" : "draft" }).eq("id", p.id), p.status === "draft" ? "Published." : "Hidden.")}>{p.status === "draft" ? "Publish" : "Unpublish"}</button>
              <button className={small} onClick={() => { setEditing(p.id); setMsg(""); }}>Edit</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
