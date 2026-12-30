"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const HEADING = "WE TURN IDEAS INTO DIGITAL EXPERIENCES.";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"none" | "still" | "live">("none");
  const [active, setActive] = useState(true);

  useEffect(() => {
    const test = document.createElement("canvas");
    const gl = test.getContext("webgl2");
    const weak = (navigator.hardwareConcurrency ?? 8) <= 2;
    if (gl && !weak) setMode(matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "live");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section id="home" ref={ref} className="relative flex min-h-svh items-end overflow-hidden pb-16 pt-28 lg:items-center">
      <div className="glow absolute -right-1/4 top-0 h-[90vh] w-[90vw]" />
      <div className="absolute inset-0">
        {mode === "none" ? (
          <div className="absolute right-[10%] top-[18%] font-display text-[9rem] font-bold text-steel" aria-hidden>PC</div>
        ) : (
          <Scene still={mode === "still"} active={active} onLost={() => setMode("none")} />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-transparent lg:bg-gradient-to-r" />
      <div data-hero-copy className="wrap relative w-full">
        <p data-reveal className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-signal">Pixel Craft · Creative & Technology Studio</p>
        <h1 data-chars aria-label={HEADING} className="max-w-3xl text-[clamp(2.4rem,6.4vw,5.6rem)] font-bold leading-[0.98]">
          {HEADING.split(" ").map((w, i) => (
            <span key={i} aria-hidden className="inline-block whitespace-nowrap pr-[0.24em]">
              {[...w].map((c, j) => <span key={j} className="char">{c}</span>)}
            </span>
          ))}
        </h1>
        <p data-reveal className="mt-6 max-w-xl text-lg text-ash">
          From creative visuals to intelligent technology, we transform imagination into impactful digital solutions.
        </p>
        <div data-reveal className="mt-9 flex flex-wrap gap-4">
          <a href="#work" className="btn btn-red">Explore Our Work</a>
          <a href="#contact" className="btn btn-line">Start a Project</a>
        </div>
      </div>
    </section>
  );
}
