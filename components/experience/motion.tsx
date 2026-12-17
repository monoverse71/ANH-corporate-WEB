"use client";
import { useEffect } from "react";

/**
 * Starts the homepage's motion. The page is complete without it: nothing is hidden until this runs,
 * and it does not run for anyone who asks their device for less motion.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    // which project is on screen, for the project bar
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".scene-nav a")];
    const current = new IntersectionObserver((seen) => {
      for (const e of seen) if (e.isIntersecting) for (const a of links) {
        if (a.hash === `#${e.target.id}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      }
    }, { rootMargin: "-45% 0px -54%" });
    document.querySelectorAll(".scene").forEach((s) => current.observe(s));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => current.disconnect();

    const wipes = new IntersectionObserver((seen) => {
      for (const e of seen) if (e.isIntersecting) { e.target.classList.add("in"); wipes.unobserve(e.target); }
    }, { rootMargin: "0px 0px -14%" });
    // A picture is closed only once it has loaded and is still below the screen. A late one simply appears.
    document.querySelectorAll(".wipe").forEach((n) => {
      const img = n.querySelector("img");
      const close = () => { if (n.getBoundingClientRect().top > innerHeight) { n.classList.add("ready"); wipes.observe(n); } };
      if (!img) return;
      if (img.complete && img.naturalWidth) close(); else img.addEventListener("load", close, { once: true });
    });
    root.classList.add("motion");

    // GSAP is fetched once the first screen is done, or at the first scroll if that comes sooner.
    let stop: (() => void) | undefined, gone = false, asked = false;
    const start = () => {
      if (asked) return;
      asked = true;
      void import("@/lib/motion/home").then((m) => { if (!gone) stop = m.direct(); });
    };
    const whenIdle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined; // missing in older Safari
    const idle = whenIdle?.(start, { timeout: 2500 }) ?? 0;
    const timer = idle ? 0 : window.setTimeout(start, 1200);
    addEventListener("scroll", start, { once: true, passive: true });
    return () => {
      gone = true; stop?.(); current.disconnect(); wipes.disconnect(); root.classList.remove("motion");
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer); removeEventListener("scroll", start);
    };
  }, []);
  return null;
}
