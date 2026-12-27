"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { db } from "@/lib/browser-db";
import { input } from "./ui";
import Projects from "./Projects";
import Services from "./Services";
import Bookings from "./Bookings";
import TwoStep from "./TwoStep";

const TABS = ["Overview", "Projects", "Services", "Bookings"] as const;
type Tab = (typeof TABS)[number];

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [tab, setTab] = useState<Tab>("Overview");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const uid = session?.user.id;
  useEffect(() => {
    setVerified(null);
    if (uid) db!.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data }) => setVerified(data?.currentLevel === "aal2"));
  }, [uid]);
  useEffect(() => {
    setAdmin(null);
    if (uid && verified) db!.rpc("is_admin").then(({ data, error }) => { setAdmin(!error && data === true); if (error) setMessage(error.message); });
  }, [uid, verified]);
  // Log out after 15 idle minutes.
  useEffect(() => {
    if (!uid) return;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => db!.auth.signOut(), 15 * 60_000); };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => addEventListener(e, reset));
    reset();
    return () => { clearTimeout(timer); events.forEach((e) => removeEventListener(e, reset)); };
  }, [uid]);

  const shell = (children: React.ReactNode) => <main className="mx-auto min-h-svh max-w-md space-y-4 px-5 py-24"><h1 className="text-3xl font-bold">Owner login</h1>{children}{message && <p role="status" className="text-signal">{message}</p>}</main>;
  if (!db) return shell(<p>The database is not configured. Add the Supabase settings and rebuild.</p>);
  if (session === undefined) return shell(<p>Loading…</p>);

  if (session && verified === null) return shell(<p>Checking access…</p>);
  // Password reset also needs the second step, so a hijacked inbox is not enough.
  const needsCode = session && !verified;
  if (needsCode) return shell(<TwoStep onDone={() => setVerified(true)} />);

  if (recovery && session)
    return shell(
      <form className="space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await db!.auth.updateUser({ password: String(new FormData(e.currentTarget).get("password")) });
        if (error) return setMessage(error.message);
        setMessage(""); setRecovery(false);
      }}>
        <input className={input} name="password" type="password" minLength={10} required autoComplete="new-password" placeholder="New password (10+ characters)" />
        <button className="btn btn-red w-full">Save new password</button>
      </form>
    );

  if (!session)
    return shell(
      <form className="space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setMessage("Signing in…");
        const { error } = await db!.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
        setMessage(error ? error.message : "");
      }}>
        <input className={input} name="email" type="email" required autoComplete="username" placeholder="Email" />
        <input className={input} name="password" type="password" required autoComplete="current-password" placeholder="Password" />
        <button className="btn btn-red w-full">Log in</button>
        <button type="button" className="min-h-11 text-sm text-ash underline" onClick={async (e) => {
          const email = e.currentTarget.form!.email.value;
          if (!email) return setMessage("Type your email first.");
          const { error } = await db!.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
          setMessage(error ? error.message : "If that account exists, a reset email is on its way.");
        }}>Forgot password?</button>
      </form>
    );

  if (admin === null) return shell(<p>Checking access…</p>);
  if (!admin) return shell(<><p>This account is not an owner account.</p><button className="btn btn-line" onClick={() => db!.auth.signOut()}>Log out</button></>);

  return (
    <div className="mx-auto min-h-svh max-w-6xl gap-8 px-4 py-6 pb-40 md:flex">
      <nav aria-label="Dashboard" className="mb-6 flex flex-wrap gap-2 md:w-48 md:flex-col">
        <p className="w-full pb-2 font-display font-bold">PIXEL CRAFT</p>
        {TABS.map((t) => <button key={t} aria-current={tab === t} onClick={() => setTab(t)} className={`min-h-11 rounded-xl px-4 text-left ${tab === t ? "bg-[#d90f24] font-semibold" : "bg-graphite"}`}>{t}</button>)}
        <button onClick={() => db!.auth.signOut()} className="min-h-11 rounded-xl px-4 text-left text-ash">Log out</button>
      </nav>
      <main className="min-w-0 flex-1">
        <h1 className="mb-6 text-3xl font-bold">{tab}</h1>
        {tab === "Overview" && <Overview go={setTab} />}
        {tab === "Projects" && <Projects />}
        {tab === "Services" && <Services />}
        {tab === "Bookings" && <Bookings />}
      </main>
    </div>
  );
}

function Overview({ go }: { go: (t: Tab) => void }) {
  const [stats, setStats] = useState<[string, number | string, Tab][]>([]);
  useEffect(() => {
    const count = (table: string, status?: string) => {
      const q = db!.from(table).select("*", { count: "exact", head: true });
      return (status ? q.eq("status", status) : q).then((r) => (r.error ? "?" : (r.count ?? 0)));
    };
    Promise.all([count("bookings", "pending"), count("bookings"), count("projects", "published"), count("projects", "draft")])
      .then(([a, b, c, d]) => setStats([["New requests", a, "Bookings"], ["All requests", b, "Bookings"], ["Published projects", c, "Projects"], ["Drafts", d, "Projects"]]));
  }, []);
  if (!stats.length) return <p>Loading…</p>;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(([label, n, t]) => <button key={label} onClick={() => go(t)} className="rounded-2xl border border-white/10 bg-graphite p-5 text-left hover:border-signal"><span className="block font-display text-4xl font-bold">{n}</span><span className="text-sm text-ash">{label}</span></button>)}
    </div>
  );
}
