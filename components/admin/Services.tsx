"use client";
import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/browser-db";
import { card, input, slugify, small } from "./ui";

type Category = { id: string; name: string; summary: string; offerings: string[]; sort_order: number };

export default function Services() {
  const [items, setItems] = useState<Category[]>([]);
  const [msg, setMsg] = useState("Loading…");
  const load = useCallback(async () => {
    const { data, error } = await db!.from("project_categories").select("*").order("sort_order");
    if (error) return setMsg(error.message);
    setItems(data); setMsg("");
  }, []);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, id?: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const row = {
      name: String(f.get("name")).trim(), summary: String(f.get("summary")).trim(),
      offerings: String(f.get("offerings")).split(",").map((x) => x.trim()).filter(Boolean), sort_order: Number(f.get("sort_order")) || 0,
    };
    const { error } = id
      ? await db!.from("project_categories").update(row).eq("id", id)
      : await db!.from("project_categories").insert({ ...row, slug: slugify(row.name) });
    if (error) return setMsg(error.message);
    if (!id) form.reset();
    await load(); setMsg("Saved. The website updates within a minute.");
  }
  async function remove(c: Category) {
    if (!confirm(`Delete "${c.name}"?`)) return;
    const { error } = await db!.from("project_categories").delete().eq("id", c.id);
    await load(); setMsg(error ? (error.code === "23503" ? "Move or delete its projects first." : error.message) : "Deleted.");
  }

  const fields = (c?: Category) => (
    <>
      <input className={input} name="name" required defaultValue={c?.name} placeholder="Service name" aria-label="Service name" />
      <input className={input} name="summary" defaultValue={c?.summary} placeholder="One-line description" aria-label="Description" />
      <textarea className={input} name="offerings" defaultValue={c?.offerings.join(", ")} placeholder="What it includes, separated by commas" aria-label="What it includes" />
      <input className={input} name="sort_order" type="number" defaultValue={c?.sort_order ?? items.length + 1} aria-label="Order" />
    </>
  );
  return (
    <div className="space-y-4">
      <p className="text-sm text-ash">These control the service pages under Services. The home page cards are still fixed text.</p>
      {msg && <p role="status" className="text-signal">{msg}</p>}
      {items.map((c) => (
        <details key={c.id} className={card}>
          <summary className="cursor-pointer font-semibold">{c.name}</summary>
          <form className="mt-3 space-y-3" onSubmit={(e) => save(e, c.id)}>{fields(c)}
            <div className="flex gap-2"><button className={small}>Save</button><button type="button" className={small} onClick={() => remove(c)}>Delete</button></div>
          </form>
        </details>
      ))}
      <form key={items.length} className={`${card} space-y-3`} onSubmit={(e) => save(e)}>
        <h2 className="font-bold">Add a service</h2>{fields()}<button className="btn btn-red">Add service</button>
      </form>
    </div>
  );
}
