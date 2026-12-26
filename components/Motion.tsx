"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// All scroll animation in one place. Content is visible without JS or with reduced motion.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-chars] .char", { yPercent: 60, opacity: 0, stagger: 0.022, duration: 0.6, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) =>
        gsap.from(el.children, { y: 50, opacity: 0, stagger: 0.1, duration: 0.7, scrollTrigger: { trigger: el, start: "top 85%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-mask]").forEach((el) =>
        gsap.from(el, { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power4.inOut", scrollTrigger: { trigger: el, start: "top 80%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) =>
        gsap.from(el, { textContent: 0, snap: { textContent: 1 }, duration: 1.4, scrollTrigger: { trigger: el, start: "top 90%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) =>
        gsap.to(el, { yPercent: 35, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } })
      );
    });
    // Horizontal service gallery: large screens only; phones swipe natively.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)", () => {
      const track = document.querySelector<HTMLElement>("[data-track]");
      if (!track) return;
      const view = track.parentElement!;
      view.style.overflowX = "hidden";
      const distance = () => track.scrollWidth - view.clientWidth;
      const tween = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: "#services", start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
      });
      // Keyboard users: bring a focused card into view.
      const onFocus = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest("article");
        const st = tween.scrollTrigger;
        if (!card || !st) return;
        view.scrollLeft = 0;
        window.scrollTo({ top: st.start + Math.min(card.offsetLeft - track.offsetLeft, distance()), behavior: "instant" });
      };
      track.addEventListener("focusin", onFocus);
      return () => { track.removeEventListener("focusin", onFocus); view.style.overflowX = ""; };
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);
  return null;
}
