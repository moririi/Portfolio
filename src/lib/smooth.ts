import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { runTransition } from "./transitions";

gsap.registerPlugin(ScrollTrigger, useGSAP);

let lenis: Lenis | null = null;
let locked = false;

/** Freeze page scrolling (used while the intro covers the page). */
export function setScrollLocked(on: boolean) {
  locked = on;
  document.documentElement.style.overflow = on ? "hidden" : "";
  if (on) lenis?.stop();
  else lenis?.start();
}

export function startSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ lerp: 0.1, anchors: false, autoRaf: false });
  if (locked) lenis.stop();
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

/** Jump straight to a section, no scrolling in between. */
function jumpTo(el: HTMLElement | 0) {
  const y = el === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY;
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });
  ScrollTrigger.update();
  if (el !== 0) {
    // move focus for keyboard and screen-reader users
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}

let wipe: gsap.core.Timeline | null = null;

// where the last press landed, so the mosaic dissolves in from the link that was clicked
let press = { x: 0, y: 0, t: -Infinity };
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => (press = { x: e.clientX, y: e.clientY, t: performance.now() }), { passive: true, capture: true });
}

/**
 * In-page navigation: a mosaic of tiles dissolves in from the clicked link, the page jumps
 * underneath, and the tiles clear from the centre (see lib/transitions.ts). A second click
 * mid-way kills the first and starts again. Reduced motion: a plain fade instead.
 */
export function scrollToId(id: string) {
  const el = id === "top" ? 0 : document.getElementById(id);
  if (el === null) return;
  const root = document.getElementById("wipe");
  if (!root) return jumpTo(el);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const recent = performance.now() - press.t < 1500;
  wipe?.kill();
  wipe = runTransition(reduce ? "fade" : "mosaic", {
    root,
    jump: () => jumpTo(el),
    x: recent ? press.x : window.innerWidth / 2,
    y: recent ? press.y : window.innerHeight / 2,
  });
}
/** Scroll to a page offset in pixels, smoothly when Lenis is running. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y });
}

export { gsap, ScrollTrigger, useGSAP };
