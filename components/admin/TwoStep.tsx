"use client";
import { useEffect, useRef, useState } from "react";
import { db } from "@/lib/browser-db";
import { input } from "./ui";

// Second login step. First visit: scan a QR code. Later visits: type the 6-digit code.
export default function TwoStep({ onDone }: { onDone: () => void }) {
  const [factor, setFactor] = useState<{ id: string; qr?: string; secret?: string } | null>(null);
  const [msg, setMsg] = useState("Loading…");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const { data, error } = await db!.auth.mfa.listFactors();
      if (error) return setMsg(error.message);
      const ready = data.totp[0];
      if (ready) { setFactor({ id: ready.id }); return setMsg(""); }
      // Clear a half-finished setup before starting again.
      for (const f of data.all.filter((f) => f.status === "unverified")) await db!.auth.mfa.unenroll({ factorId: f.id });
      const added = await db!.auth.mfa.enroll({ factorType: "totp" });
      if (added.error) return setMsg(added.error.message);
      setFactor({ id: added.data.id, qr: added.data.totp.qr_code, secret: added.data.totp.secret });
      setMsg("");
    })();
  }, []);

  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      const code = String(new FormData(e.currentTarget).get("code"));
      setMsg("Checking…");
      const { error } = await db!.auth.mfa.challengeAndVerify({ factorId: factor!.id, code });
      if (error) return setMsg(error.message);
      onDone();
    }}>
      {factor?.qr && (
        <>
          <p>Scan this with an authenticator app (Google Authenticator or Microsoft Authenticator), then enter the code it shows.</p>
          <img src={factor.qr} alt="QR code for your authenticator app" className="size-48 rounded-lg bg-white p-2" />
          <p className="break-all text-sm text-ash">Can&apos;t scan? Enter this key: {factor.secret}</p>
        </>
      )}
      {factor && (
        <>
          <input className={input} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required placeholder="6-digit code" aria-label="6-digit code" />
          <button className="btn btn-red w-full">Verify</button>
        </>
      )}
      {msg && <p role="status" className="text-signal">{msg}</p>}
      <button type="button" className="min-h-11 text-sm text-ash underline" onClick={() => db!.auth.signOut()}>Log out</button>
    </form>
  );
}
