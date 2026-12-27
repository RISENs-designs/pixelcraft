"use client";
import { useEffect, useRef } from "react";

export const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = window as any;
    let id: string | undefined;
    const render = () => {
      if (id !== undefined || !box.current || !w.turnstile) return;
      id = w.turnstile.render(box.current, { sitekey: SITE_KEY, action: "booking", theme: "dark", size: "flexible",
        callback: onToken, "expired-callback": () => onToken(""), "error-callback": () => onToken("") });
    };
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!script) { script = document.createElement("script"); script.src = SRC; script.async = true; document.head.appendChild(script); }
    script.addEventListener("load", render);
    render();
    return () => { script.removeEventListener("load", render); if (id !== undefined) w.turnstile.remove(id); };
  }, [onToken]);
  return <div ref={box} />;
}
