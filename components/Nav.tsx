"use client";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";

export function Mark() {
  return (
    <a href="/#home" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
      <span aria-hidden className="grid grid-cols-2 gap-0.5">
        <i className="size-2.5 bg-bone" /><i className="size-2.5 bg-signal" /><i className="size-2.5 bg-bone" /><i className="size-2.5 bg-bone/30" />
      </span>
      PIXEL CRAFT
    </a>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);
  const links = NAV.map(([label, href]) => (
    <a key={href} href={href} onClick={() => setOpen(false)} className="py-3 text-sm text-ash transition-colors hover:text-bone lg:py-0">{label}</a>
  ));
  return (
    <header className="fixed inset-x-0 top-3 z-50">
      <div className="wrap">
        <nav aria-label="Main" className="rounded-3xl border border-white/10 bg-graphite/95 px-5 py-3">
          <div className="flex items-center justify-between">
            <Mark />
            <div className="hidden items-center gap-8 lg:flex">
              {links}
              <a href="/#contact" className="btn btn-red !min-h-10">Get a Quote</a>
            </div>
            <button className="min-h-11 px-2 text-sm font-semibold lg:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
              {open ? "Close" : "Menu"}
            </button>
          </div>
          {open && (
            <div id="menu" className="flex flex-col pt-3 lg:hidden">
              {links}
              <a href="/#contact" onClick={() => setOpen(false)} className="btn btn-red mt-2">Get a Quote</a>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
