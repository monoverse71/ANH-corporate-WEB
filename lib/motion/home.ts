import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The homepage's scroll direction. Every scene is pinned by CSS `position: sticky`, so the page keeps its natural
 * length and the visitor's own scrolling speed. GSAP only maps scroll position to transform, opacity and clip-path.
 */
export function direct(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const scrub = (trigger: Element, start = "top bottom", end = "bottom top") => ({ trigger, start, end, scrub: true });
  const one = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

  mm.add({ wide: "(min-width: 761px)", phone: "(max-width: 760px)" }, (c) => {
    const wide = Boolean(c.conditions?.wide);

    // 1. The camera moves in while the next chapter is drawn over it.
    const hero = one(".hero");
    if (hero) {
      gsap.timeline({ scrollTrigger: scrub(hero, "top top", wide ? "bottom bottom" : "bottom top"), defaults: { ease: "none" } })
        .fromTo(".hero-pic", { scale: 1 }, { scale: wide ? 1.12 : 1.06 }, 0)
        .fromTo(".hero-copy", { yPercent: 0, opacity: 1 }, { yPercent: wide ? -26 : 0, opacity: wide ? 0 : 1, duration: .8 }, .1);
    }

    // 2. The headline is inked in, word by word.
    const words = gsap.utils.toArray<HTMLElement>(".philosophy [data-word]");
    if (words.length) gsap.fromTo(words, { opacity: .14 }, { opacity: 1, ease: "none", stagger: .5, scrollTrigger: scrub(one(".philosophy h2")!, wide ? "top 82%" : "top 88%", wide ? "bottom 62%" : "bottom 72%") });

    // 3. One stroke of the ANH mark opens into a full picture, then each standard takes the screen in turn.
    const vision = one(".vision");
    if (vision) {
      const shut = wide ? "polygon(46% 24%, 64% 24%, 46% 76%, 28% 76%)" : "polygon(52% 26%, 88% 26%, 48% 74%, 12% 74%)";
      const open = wide ? "polygon(0% 0%, 139% 0%, 100% 100%, -39% 100%)" : "polygon(0% 0%, 190% 0%, 100% 100%, -90% 100%)";
      if (wide) {
        const items = gsap.utils.toArray<HTMLElement>(".vision li");
        const t = gsap.timeline({ scrollTrigger: scrub(vision, "top 35%", "bottom bottom"), defaults: { ease: "none" } });
        t.fromTo(".vision-pic", { clipPath: shut }, { clipPath: open, duration: 2.2, ease: "power1.inOut" }, 0)
          .fromTo(".vision-pic .pic", { scale: 1.14 }, { scale: 1, duration: 2.2 }, 0)
          .fromTo(".vision header", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5 }, 1.9);
        items.forEach((li, i) => {
          const at = 2.3 + i * 1.44;
          t.fromTo(li, { opacity: 0 }, { opacity: 1, duration: .3 }, at).fromTo(li.querySelector("h3"), { yPercent: 40 }, { yPercent: 0, duration: .5, ease: "power2.out" }, at);
          if (i < items.length - 1) t.to(li, { opacity: 0, duration: .22 }, at + 1.28);
        });
        t.to({}, { duration: .6 });
      } else {
        gsap.fromTo(".vision-pic", { clipPath: shut }, { clipPath: open, ease: "none", scrollTrigger: scrub(vision, "top 70%", "top top") });
      }
    }

    // 4. Each project moves the way its own picture suggests.
    const facade = one(".scene[data-scene='daylight'] .scene-pic");
    if (facade) gsap.fromTo(facade.querySelector("img"), { yPercent: wide ? -34 : -12 }, { yPercent: 0, ease: "none", scrollTrigger: wide ? scrub(facade.parentElement!, "top 60%", "bottom bottom") : scrub(facade, "top 80%", "bottom 50%") });
    for (const el of gsap.utils.toArray<HTMLElement>("[data-drift='soft']"))
      gsap.fromTo(el.querySelector("img"), { scale: wide ? 1.12 : 1.05 }, { scale: 1, ease: "none", scrollTrigger: scrub(el, "top bottom", "center center") });
    const night = one(".scene[data-scene='night']");
    if (night && wide) {
      const [a, b] = night.querySelectorAll(".scene-title span");
      gsap.timeline({ scrollTrigger: scrub(night, "top 70%", "bottom bottom"), defaults: { ease: "none" } })
        .fromTo("[data-tower]", { yPercent: 14 }, { yPercent: 0, duration: 1 }, 0)
        .fromTo(a!, { xPercent: 62, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1 }, .25)
        .fromTo(b!, { xPercent: -62, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1 }, .25)
        .fromTo(night.querySelector(".scene-facts"), { opacity: 0 }, { opacity: 1, duration: .4 }, 1.05).to({}, { duration: .5 });
    }
    if (wide) for (const el of gsap.utils.toArray<HTMLElement>("[data-rise]")) gsap.fromTo(el, { y: 90 }, { y: -50, ease: "none", scrollTrigger: scrub(el) });

    // 9. The last picture widens to the full screen.
    const finale = one(".finale-pic");
    if (finale) gsap.fromTo(finale, { clipPath: wide ? "inset(0% 16% 0% 16%)" : "inset(0% 7% 0% 7%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: scrub(finale, "top 90%", "top 20%") });
  });

  // Headlines change height when their typeface arrives, so measure once more if it was still on its way.
  if (document.fonts?.status === "loading") void document.fonts.ready.then(() => ScrollTrigger.refresh());
  return () => mm.revert();
}
