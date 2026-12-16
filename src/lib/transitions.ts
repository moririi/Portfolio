import { gsap } from "gsap";

/**
 * Section transitions, run by scrollToId. Mosaic is the site's; Fade stands in under reduced
 * motion. Each shows only its own layer inside #wipe (see Wipe.tsx), sets its own start state,
 * calls jump() at the moment the page is hidden, and returns its timeline so the next click can
 * kill it.
 */
export type Transition = "mosaic" | "fade";

type Ctx = {
  root: HTMLElement;
  jump: () => void;
  /** where the click landed, or the centre for keyboard use */
  x: number;
  y: number;
};

/** Keep in step with the grid in Wipe.tsx. */
export const MOSAIC = { cols: 12, rows: 8 };

export function runTransition(kind: Transition, c: Ctx): gsap.core.Timeline {
  const { root, jump } = c;
  gsap.set(root.querySelectorAll("[data-layer]"), { autoAlpha: 0 });
  gsap.set(root, { autoAlpha: 1 });
  const layer = root.querySelector<HTMLElement>(`[data-layer="${kind}"]`)!;
  const tl = gsap.timeline({ onComplete: () => void gsap.set(root, { autoAlpha: 0 }) });

  if (kind === "fade") {
    // dips to the ground colour and back, nothing travels
    return tl
      .fromTo(layer, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, ease: "power2.in" })
      .add(jump)
      .to(layer, { autoAlpha: 0, duration: 0.42, ease: "power2.out" }, "+=0.06");
  }

  // tiles dissolve in from the click and out from the centre
  const tiles = gsap.utils.toArray<HTMLElement>(layer.querySelectorAll("[data-tile]"));
  const col = Math.min(MOSAIC.cols - 1, Math.max(0, Math.floor((c.x / window.innerWidth) * MOSAIC.cols)));
  const row = Math.min(MOSAIC.rows - 1, Math.max(0, Math.floor((c.y / window.innerHeight) * MOSAIC.rows)));
  const grid: [number, number] = [MOSAIC.rows, MOSAIC.cols];
  return tl
    .set(layer, { autoAlpha: 1 })
    .fromTo(tiles, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none", stagger: { grid, from: row * MOSAIC.cols + col, amount: 0.3 } })
    .add(jump, "+=0.03")
    .to(tiles, { opacity: 0, duration: 0.12, ease: "none", stagger: { grid, from: "center", amount: 0.36 } }, "+=0.03");
}
