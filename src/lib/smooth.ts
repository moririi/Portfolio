import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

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

export function scrollToId(id: string) {
  const el = id === "top" ? 0 : document.getElementById(id);
  if (el === null) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  } else {
    if (el === 0) window.scrollTo({ top: 0 });
    else el.scrollIntoView();
  }
  if (el !== 0) {
    // move focus for keyboard and screen-reader users
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}

/** Scroll to a page offset in pixels, smoothly when Lenis is running. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y });
}

export { gsap, ScrollTrigger, useGSAP };
