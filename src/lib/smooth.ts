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

/** The destination's name for the wipe: the menu's own label, or the name in the bar for the top. */
function labelFor(id: string) {
  const sel = id === "top" ? "[data-brand-name]" : `[data-nav="${id}"]`;
  return document.querySelector(sel)?.textContent?.trim() ?? "";
}

let wipe: gsap.core.Timeline | null = null;

/**
 * In-page navigation. A black sheet rises from the edge in the direction of travel (the bottom when
 * the section is further down, the top when it is above), the page jumps underneath it while it
 * shows the section's name, and the sheet goes back the way it came. About 0.7s.
 * A second click mid-wipe starts from wherever the sheet is, so it never snaps.
 * Reduced motion: the sheet only fades in and out, nothing travels.
 */
export function scrollToId(id: string) {
  const el = id === "top" ? 0 : document.getElementById(id);
  if (el === null) return;
  const root = document.getElementById("wipe");
  const sheet = root?.querySelector<HTMLElement>("[data-wipe-sheet]");
  const label = root?.querySelector<HTMLElement>("[data-wipe-label]");
  const edge = root?.querySelector<HTMLElement>("[data-wipe-edge]");
  if (!root || !sheet || !label || !edge) return jumpTo(el);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targetY = el === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY;
  const now = Number(gsap.getProperty(sheet, "yPercent")) || 0;
  const moving = wipe?.isActive() ?? false;
  // keep the side a moving sheet came from; otherwise enter from the side we are travelling to
  const from = moving && now !== 0 ? Math.sign(now) * 100 : targetY >= window.scrollY ? 100 : -100;
  wipe?.kill();
  label.textContent = labelFor(id);
  gsap.set(root, { autoAlpha: 1 });
  gsap.set(edge, from > 0 ? { top: 0, bottom: "auto" } : { top: "auto", bottom: 0 });

  if (reduce) {
    wipe = gsap
      .timeline({ onComplete: () => void gsap.set(root, { autoAlpha: 0 }) })
      .set(sheet, { yPercent: 0 })
      .fromTo(sheet, { opacity: Number(gsap.getProperty(sheet, "opacity")) || 0 }, { opacity: 1, duration: 0.15, ease: "none" })
      .set(label, { opacity: 1, y: 0 })
      .add(() => jumpTo(el))
      .to(sheet, { opacity: 0, duration: 0.2, ease: "none" }, "+=0.15");
    return;
  }

  const start = moving ? now : from;
  // a sheet already part-way in needs less time to close
  const covered = Math.max(0.3 * (Math.abs(start) / 100), 0.05);
  wipe = gsap
    .timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => void gsap.set(root, { autoAlpha: 0 }) })
    .set(sheet, { opacity: 1, yPercent: start })
    .to(sheet, { yPercent: 0, duration: covered })
    .fromTo(label, { opacity: 0, y: from > 0 ? 16 : -16 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, Math.max(covered - 0.12, 0))
    .add(() => jumpTo(el), covered)
    .to(label, { opacity: 0, duration: 0.14, ease: "none" }, covered + 0.14)
    .to(sheet, { yPercent: from, duration: 0.3 }, "<");
}

/** Scroll to a page offset in pixels, smoothly when Lenis is running. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y });
}

export { gsap, ScrollTrigger, useGSAP };
