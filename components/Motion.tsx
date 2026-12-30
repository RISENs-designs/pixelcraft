"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// All scroll animation in one place. Content is visible without JS or with reduced motion.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true }); // phone address bar showing/hiding must not recalculate mid-scroll
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-chars] .char", { yPercent: 60, opacity: 0, stagger: 0.022, duration: 0.6, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) =>
        gsap.from(el.children, { y: 50, opacity: 0, stagger: 0.1, duration: 0.7, scrollTrigger: { trigger: el, start: "top 85%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) =>
        gsap.from(el, { textContent: 0, snap: { textContent: 1 }, duration: 1.4, scrollTrigger: { trigger: el, start: "top 90%" } })
      );
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) =>
        gsap.to(el, { yPercent: 35, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } })
      );

      // Thin progress line along the top of the screen.
      gsap.to("[data-progress]", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

      // Headline words drift apart as the opening scrolls away. Nothing is pinned, so scrolling never stalls.
      gsap.utils.toArray<HTMLElement>("[data-chars] > span").forEach((word, i) =>
        gsap.to(word, { x: (i % 2 ? 1 : -1) * (60 + i * 18), y: -30 - i * 12, rotation: (i % 2 ? 1 : -1) * 10, opacity: 0, ease: "none", scrollTrigger: { trigger: "#home", start: "top top", end: "bottom 30%", scrub: true } })
      );

      // Big service bands slide in opposite directions.
      gsap.utils.toArray<HTMLElement>("[data-band]").forEach((el) => {
        const dir = Number(el.dataset.band);
        gsap.fromTo(el, { xPercent: dir > 0 ? -20 : 0 }, { xPercent: dir > 0 ? 0 : -20, ease: "none", force3D: true, scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Section headings rise word by word.
      gsap.utils.toArray<HTMLElement>("h2").forEach((h) =>
        SplitText.create(h, {
          type: "words", mask: "words", wordsClass: "split", autoSplit: true,
          onSplit: (split) => gsap.from(split.words, { yPercent: 120, rotation: 6, duration: 0.7, stagger: 0.08, ease: "back.out(1.6)", scrollTrigger: { trigger: h, start: "top 88%" } }),
        })
      );
      // Story text lights up word by word as you read.
      gsap.utils.toArray<HTMLElement>("[data-light]").forEach((p) =>
        SplitText.create(p, {
          type: "words", aria: "none", autoSplit: true,
          onSplit: (split) => gsap.from(split.words, { opacity: 0.12, stagger: 0.05, ease: "none", scrollTrigger: { trigger: p, start: "top 88%", end: "bottom 55%", scrub: true } }),
        })
      );
      // Work tiles flip up into place.
      gsap.utils.toArray<HTMLElement>("[data-flip]").forEach((el) =>
        gsap.from(el.children, { rotationX: -85, y: 90, opacity: 0, transformPerspective: 800, transformOrigin: "50% 0%", duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } })
      );
      // The process line draws itself, one step at a time.
      gsap.utils.toArray<HTMLElement>("[data-steps]").forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 60%", scrub: true } });
        gsap.utils.toArray<HTMLElement>("li", el).forEach((li) =>
          tl.from(li.querySelector("[data-line]"), { scaleX: 0, ease: "none" }).from(li.querySelectorAll(":scope > :not([data-line])"), { y: 30, opacity: 0.1, stagger: 0.1 }, "<0.2")
        );
      });
      // The contact card assembles out of pixels.
      const tiles: HTMLElement[] = [];
      gsap.utils.toArray<HTMLElement>("[data-pixels]").forEach((el) => {
        const grid = document.createElement("div");
        grid.setAttribute("aria-hidden", "true");
        grid.className = "pixels";
        for (let i = 0; i < 48; i++) grid.appendChild(document.createElement("i"));
        el.appendChild(grid);
        tiles.push(grid);
        gsap.to(grid.children, { scale: 0, opacity: 0, duration: 0.5, ease: "power2.in", stagger: { amount: 1, from: "random" }, scrollTrigger: { trigger: el, start: "top 70%" }, onComplete: () => grid.remove() });
        gsap.from(el, { scale: 0.82, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
      });
      return () => tiles.forEach((t) => t.remove());
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);
  return null;
}
