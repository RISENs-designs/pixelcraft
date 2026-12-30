"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// All scroll animation in one place. Content is visible without JS or with reduced motion.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    const large = "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)";
    // Hero holds still while the headline scatters and the 3D logo bursts into pixels.
    mm.add(large, () => {
      gsap.timeline({ scrollTrigger: { trigger: "#home", start: "top top", end: "+=80%", pin: true, scrub: 0.6, refreshPriority: 2 } })
        .fromTo("[data-chars] > span",
          { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 },
          { x: () => gsap.utils.random(-260, 260), y: () => gsap.utils.random(-320, -60), rotation: () => gsap.utils.random(-35, 35), scale: 1.25, opacity: 0, ease: "power2.in", immediateRender: false }, 0)
        .fromTo("[data-hero-copy] > :not(h1)", { y: 0, autoAlpha: 1 }, { y: 80, autoAlpha: 0, ease: "power1.in", immediateRender: false }, 0);
    });
    // Horizontal service gallery: large screens only; phones swipe natively.
    mm.add(large, () => {
      const track = document.querySelector<HTMLElement>("[data-track]");
      if (!track) return;
      const view = track.parentElement!;
      view.style.overflowX = "hidden";
      const distance = () => track.scrollWidth - view.clientWidth;
      // Cards turn in 3D as they travel past the middle of the screen.
      const cards = gsap.utils.toArray<HTMLElement>("article", track);
      const tilt = () => cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const d = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - innerWidth / 2) / (innerWidth / 2));
        gsap.set(card, { rotationY: d * -28, scale: 1 - Math.abs(d) * 0.1, transformPerspective: 900 });
      });
      const tween = gsap.to(track, {
        x: () => -distance(), ease: "none", onUpdate: tilt,
        scrollTrigger: { trigger: "#services", start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: 1, onRefresh: tilt },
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
      gsap.to("[data-progress]", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

      // Big service bands slide in opposite directions and lean with scroll speed.
      gsap.utils.toArray<HTMLElement>("[data-band]").forEach((el) => {
        const dir = Number(el.dataset.band);
        gsap.fromTo(el, { xPercent: dir > 0 ? -30 : 0 }, { xPercent: dir > 0 ? 0 : -30, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.4 } });
      });
      const lean = gsap.quickTo("[data-band] > span", "skewX", { duration: 0.4, ease: "power3" });
      ScrollTrigger.create({ onUpdate: (self) => lean(gsap.utils.clamp(-14, 14, self.getVelocity() / -150)) });
      const settle = () => lean(0);
      ScrollTrigger.addEventListener("scrollEnd", settle);

      // Section headings rise letter by letter.
      gsap.utils.toArray<HTMLElement>("h2").forEach((h) =>
        SplitText.create(h, {
          type: "words,chars", mask: "words", wordsClass: "split", autoSplit: true,
          onSplit: (split) => gsap.from(split.chars, { yPercent: 120, rotation: 12, duration: 0.7, stagger: 0.02, ease: "back.out(1.6)", scrollTrigger: { trigger: h, start: "top 88%" } }),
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
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 60%", scrub: 0.5 } });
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
        for (let i = 0; i < 96; i++) grid.appendChild(document.createElement("i"));
        el.appendChild(grid);
        tiles.push(grid);
        gsap.to(grid.children, { scale: 0, opacity: 0, duration: 0.5, ease: "power2.in", stagger: { amount: 1, from: "random" }, scrollTrigger: { trigger: el, start: "top 70%" }, onComplete: () => grid.remove() });
        gsap.from(el, { scale: 0.82, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
      });
      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        tiles.forEach((t) => t.remove());
      };
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);
  return null;
}
