"use client";
import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/browser-db";
import { card, input, small } from "./ui";

type Booking = {
  id: string; reference: string; name: string; email: string; phone: string; service: string; description: string;
  budget: string; preferred_date: string; preferred_time: string; requirements: string; status: string; notes: string; created_at: string; notified_at?: string | null;
};
const STATUSES = ["pending", "approved", "waitlisted", "rejected", "completed", "cancelled"];
const wa = (b: Booking) => {
  const d = b.phone.replace(/\D/g, "");
  return `https://wa.me/${d.length === 10 ? "91" + d : d}?text=${encodeURIComponent(`Hello ${b.name}, this is Pixel Craft. Your request ${b.reference} (${b.service}) is now: ${b.status}.`)}`;
};

export default function Bookings() {
  const [items, setItems] = useState<Booking[]>([]);
  const [msg, setMsg] = useState("Loading…");
  const load = useCallback(async () => {
    const { data, error } = await db!.from("bookings").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) return setMsg(error.message);
    setItems(data); setMsg("");
  }, []);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, b: Booking) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const row = { status: get("status"), preferred_date: get("preferred_date"), preferred_time: get("preferred_time"), notes: get("notes") };
    const message = get("message").trim();
    // Email only when the client has something new to hear.
    const changed = row.status !== b.status || row.preferred_date !== b.preferred_date || row.preferred_time !== b.preferred_time.slice(0, 5) || message !== "";
    setMsg("Saving…");
    const { error } = await db!.from("bookings").update(row).eq("id", b.id);
    if (error) return setMsg(error.message);
    if (!f.get("notify") || !changed) { await load(); return setMsg(changed ? "Saved. Client not messaged." : "Saved. Nothing changed for the client, so nothing was sent."); }
    const sent = await db!.functions.invoke("notify-client", { body: { id: b.id, message } });
    const result = sent.error
      ? `NOT sent. ${(await sent.error.context?.json?.().catch(() => null))?.error ?? sent.error.message}`
      : `Email: ${sent.data.email}. WhatsApp: ${sent.data.whatsapp}.`;
    await load();
    setMsg(`Saved. ${result}`);
  }

  return (
    <div className="space-y-4">
      {msg && <p role="status" className="text-signal">{msg}</p>}
      <button className={small} onClick={load}>Refresh</button>
      {!items.length && !msg && <p className="text-ash">No requests yet.</p>}
      {items.map((b) => (
        <details key={b.id} className={card} data-status={b.status}>
          <summary className="cursor-pointer"><b>{b.reference}</b> · {b.name} · {b.service} <span className="text-signal">({b.status})</span></summary>
          <p className="mt-3 whitespace-pre-line break-words">{b.description}</p>
          <p className="mt-2 break-words text-sm text-ash">{b.phone} · {b.email}{b.budget && ` · Budget: ${b.budget}`}{b.requirements && ` · ${b.requirements}`}<br />Received {new Date(b.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{b.notified_at && ` · Last messaged ${new Date(b.notified_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`}</p>
          <div className="my-3 flex flex-wrap gap-2">
            <a className={small} href={wa(b)} target="_blank" rel="noopener noreferrer">WhatsApp client</a>
            <a className={small} href={`mailto:${encodeURIComponent(b.email).replace("%40", "@")}?subject=${encodeURIComponent(`Your Pixel Craft request ${b.reference}`)}`}>Email client</a>
          </div>
          <form className="grid gap-3 sm:grid-cols-3" onSubmit={(e) => save(e, b)}>
            <select name="status" aria-label="Status" className={input} defaultValue={b.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <input name="preferred_date" type="date" required aria-label="Appointment date" className={input} defaultValue={b.preferred_date} />
            <input name="preferred_time" type="time" required aria-label="Appointment time" className={input} defaultValue={b.preferred_time.slice(0, 5)} />
            <textarea name="notes" aria-label="Private notes" placeholder="Private notes" className={`${input} sm:col-span-3`} defaultValue={b.notes} />
            <textarea name="message" maxLength={1000} aria-label="Message to client" placeholder="Extra message to the client (optional)" className={`${input} sm:col-span-3`} />
            <label className="flex min-h-11 items-center gap-2 sm:col-span-3"><input type="checkbox" name="notify" defaultChecked className="size-5" /> Send the client an update (email and WhatsApp)</label>
            <button className="btn btn-red sm:col-span-3">Save</button>
          </form>
        </details>
      ))}
    </div>
  );
}
