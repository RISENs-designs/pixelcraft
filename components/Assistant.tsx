"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { db } from "@/lib/browser-db";
import Turnstile, { SITE_KEY } from "@/components/Turnstile";
import { SERVICES, SITE } from "@/lib/site";

// Answers come only from this file and lib/site.ts, so it cannot invent prices or availability.
type Msg = { from: "bot" | "you"; text: string };
type Step = { key: string; ask: string; optional?: boolean; type?: string; check?: (v: string) => string | null };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const STEPS: Step[] = [
  { key: "Name", ask: "What is your full name?", check: (v) => (v.length < 2 ? "Please enter your name." : null) },
  { key: "Email", ask: "Your email address?", type: "email", check: (v) => (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v) ? null : "That email doesn't look right.") },
  { key: "Phone", ask: "Your WhatsApp or mobile number?", type: "tel", check: (v) => (/^\+?[\d\s-]{10,16}$/.test(v) ? null : "Please enter at least 10 digits.") },
  { key: "Service", ask: "Which service do you need?" },
  { key: "Project", ask: "Tell me about your project.", check: (v) => (v.length < 10 ? "A little more detail, please." : null) },
  { key: "Budget", ask: "Budget range? (optional)", optional: true },
  { key: "Preferred date", ask: "Preferred appointment date?", type: "date", check: (v) => (v >= today() ? null : "Please pick today or a later date.") },
  { key: "Preferred time", ask: "Preferred time? (India time)", type: "time" },
  { key: "Additional notes", ask: "Anything else? (optional)", optional: true },
];

const ANSWERS: [RegExp, string][] = [
  [/price|cost|rate|charge|quote|how much|budget/i, "Price depends on the scope, so I can't quote a figure. Tap “Start a request” and the team will quote before any work starts."],
  [/how long|time ?line|deliver|deadline|urgent|days/i, "Timelines vary by project. The team agrees a date with you as part of the quote."],
  [/contact|email|phone|number|whatsapp|call|owner|human/i, `WhatsApp ${SITE.phone} or email ${SITE.email}.`],
  [/process|how (does|do) (it|you)|steps|start/i, "Tell us your idea, agree the scope and price, review drafts, then receive the final work."],
  [/appointment|book|meet/i, "Tap “Start a request” and give your preferred date and time. It is confirmed only when the team replies."],
  [/portfolio|sample|previous|your work/i, "Open Services to see published projects, or ask the team on WhatsApp for samples."],
  [/service|what (do|can) you|offer/i, `We offer ${SERVICES.map((s) => s.name).join(", ")}. Which interests you?`],
];
const KEYWORDS = [/video|reel|wedding|youtube|edit|motion|lyric/i, /poster|graphic|logo|brand|invit|flyer|banner/i, /mom[e]?nto|troph|award|certificate|gift|souvenir/i, /web|site|app|shop|commerce|landing|ui/i, /secur|cyber|hack|vulnerab|network/i, /\bai\b|artificial|generat/i];

function reply(text: string) {
  const i = KEYWORDS.findIndex((k) => k.test(text));
  const hit = ANSWERS.find(([k]) => k.test(text))?.[1];
  if (hit) return hit;
  if (i >= 0) return `That fits our ${SERVICES[i].name} service: ${SERVICES[i].items.join(", ")}. Tap “Start a request” to share your details.`;
  if (/^(hi|hello|hey|namaste)\b/i.test(text)) return "Hello! Ask me about our services, or start a request.";
  return "I don't have an answer for that. Please ask the team on WhatsApp.";
}

const GREETING = "Hello! Welcome to Pixel Craft. I'm your digital assistant. Looking for creative designs, video editing, web development, or something innovative? Let me help you get started!";

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Msg[]>([{ from: "bot", text: GREETING }]);
  const [step, setStep] = useState(-1); // -1 chatting, STEPS.length reviewing
  const [data, setData] = useState<Record<string, string>>({});
  const [value, setValue] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const [ref, setRef] = useState("");
  const [sending, setSending] = useState(false);
  const path = usePathname();
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0); // a token works once, so a retry needs a fresh widget
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [log, open]);

  const say = (...m: Msg[]) => setLog((l) => [...l, ...m]);
  const start = () => { setRef(""); setData({}); setStep(0); setValue(""); say({ from: "bot", text: STEPS[0].ask }); };
  const cancel = () => { setStep(-1); setValue(""); say({ from: "bot", text: ref ? "Thank you. Ask me anything else." : "Request closed. Nothing was saved." }); };

  function send(raw: string) {
    const v = raw.trim().slice(0, 600);
    const s = STEPS[step];
    if (!v && !s?.optional) return;
    setValue("");
    const you: Msg = { from: "you", text: v || "Skip" };
    if (!s) return say(you, { from: "bot", text: reply(v) });
    const error = v && s.check?.(v);
    if (error) return say(you, { from: "bot", text: error });
    setData((d) => ({ ...d, [s.key]: v }));
    setStep(step + 1);
    say(you, { from: "bot", text: STEPS[step + 1]?.ask ?? "Please check your details below." });
  }

  async function submit() {
    setSending(true);
    const fields = {
      p_name: data.Name, p_email: data.Email, p_phone: data.Phone, p_service: data.Service, p_description: data.Project,
      p_budget: data.Budget ?? "", p_date: data["Preferred date"], p_time: data["Preferred time"], p_requirements: data["Additional notes"] ?? "",
    };
    let reference = "";
    let problem = "";
    if (SITE_KEY) {
      const res = await db!.functions.invoke("submit-booking", { body: { ...fields, token } });
      if (res.error) problem = (await res.error.context?.json?.().catch(() => null))?.error ?? "Please try again.";
      else reference = res.data.reference;
    } else {
      const res = await db!.rpc("submit_booking", fields);
      if (res.error) problem = res.error.message;
      else reference = res.data;
    }
    setSending(false);
    setToken("");
    setAttempt((a) => a + 1);
    if (problem) return say({ from: "bot", text: `Your request was not saved: ${problem} You can still send it on WhatsApp.` });
    setRef(reference);
    say({ from: "bot", text: `Received. Your reference is ${reference}. The team will contact you to confirm the appointment.` });
  }

  const summary = STEPS.filter((s) => data[s.key]).map((s) => `${s.key}: ${data[s.key]}`).join("\n");
  const request = `NEW PIXEL CRAFT REQUEST\n${ref && `Booking ID: ${ref}\n`}\n${summary}`;
  const s = STEPS[step];
  const chip = "min-h-11 rounded-full border border-white/20 px-4 text-sm hover:border-signal";

  if (path.startsWith("/admin")) return null;
  return (
    <>
      {open && (
        <section aria-label="Pixel Assistant chat" onKeyDown={(e) => e.key === "Escape" && setOpen(false)} className="fixed bottom-56 right-3 z-[55] flex h-[min(32rem,calc(100svh-15rem))] w-[min(23rem,calc(100vw-1.5rem))] flex-col rounded-3xl border border-white/15 bg-graphite shadow-2xl">
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-3">
            <h2 className="font-bold">PIXEL ASSISTANT</h2>
            <button onClick={() => setOpen(false)} className="min-h-11 text-sm text-ash">Close</button>
          </header>
          <div role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {log.map((m, i) => <p key={i} className={`w-fit max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2 ${m.from === "bot" ? "bg-steel" : "ml-auto bg-[#d90f24] text-white"}`}>{m.text}</p>)}
            {step === STEPS.length && (
              <div className="space-y-3 rounded-2xl border border-signal/50 p-4">
                <p className="whitespace-pre-line break-words">{summary}</p>
                <p className="text-ash">{ref ? `Saved as ${ref}. You can also send us a copy.` : "Check the details, then send. By sending, you agree to updates by email or WhatsApp. Your booking is confirmed only when the team replies."}</p>
                {db && !ref && SITE_KEY && <Turnstile key={attempt} onToken={setToken} />}
                {db && !ref && <button onClick={submit} disabled={sending || (!!SITE_KEY && !token)} className="btn btn-red w-full">{sending ? "Sending…" : "Confirm and submit"}</button>}
                <a href={`https://wa.me/918848913042?text=${encodeURIComponent(request)}`} target="_blank" rel="noopener noreferrer" className="btn btn-line w-full">Send on WhatsApp</a>
                <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("New project request")}&body=${encodeURIComponent(request)}`} className="btn btn-line w-full">Send by Email</a>
              </div>
            )}
            <div ref={end} />
          </div>
          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {step === -1 && <><button className={chip} onClick={start}>Start a request</button>{["Services", "Pricing", "Contact"].map((q) => <button key={q} className={chip} onClick={() => send(q)}>{q}</button>)}</>}
            {s?.key === "Service" && [...SERVICES.map((x) => x.name), "Something else"].map((n) => <button key={n} className={chip} onClick={() => send(n)}>{n}</button>)}
            {s?.optional && <button className={chip} onClick={() => send("")}>Skip</button>}
            {step >= 0 && <button className={chip} onClick={cancel}>{step === STEPS.length ? (ref ? "Done" : "Discard") : "Cancel"}</button>}
          </div>
          {step < STEPS.length && s?.key !== "Service" && (
            <form className="flex gap-2 border-t border-white/10 p-3" onSubmit={(e) => { e.preventDefault(); send(value); }}>
              <input id="assistant-input" aria-label={s?.ask ?? "Your question"} type={s?.type ?? "text"} min={s?.type === "date" ? today() : undefined} maxLength={600} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Type here" className="min-h-11 min-w-0 flex-1 rounded-full bg-void px-4 text-base [color-scheme:dark]" />
              <button className="btn btn-red !min-h-11 !px-5">Send</button>
            </form>
          )}
        </section>
      )}
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Chat with Pixel Assistant" className="fixed bottom-[9.5rem] right-5 z-[55] grid size-14 place-items-center rounded-full bg-[#d90f24] shadow-xl">
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M4 5h16v11H10l-5 4v-4H4z" /><path d="M8 10.500h.01M12 10.500h.01M16 10.500h.01" strokeLinecap="round" strokeWidth="2.5" /></svg>
      </button>
    </>
  );
}
