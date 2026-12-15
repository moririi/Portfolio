import { useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, ScrollTrigger, useGSAP } from "../lib/smooth";
import { isSpace, tokens } from "../lib/words";

/*
 * The interlude before the projects, told in three steps as it scrolls in:
 *   1. one ring splits into three, a Venn of firmware, servers and screens
 *   2. the line drops into their overlap out of a blur, and holds
 *   3. while the screen is pinned, real screens from the projects fly out of the centre past the
 *      viewer: blurred and behind the rings while far, sharp and in front once close
 * The line then drops away and the rings ease back as the projects come up.
 */

// An equilateral Venn centred on 0,0: ring centres 280 apart, radius 250.
const R = 250;
const RINGS = [
  { cx: 0, cy: -162, turn: 220 }, // top
  { cx: -140, cy: 81, turn: -180 }, // bottom left
  { cx: 140, cy: 81, turn: 260 }, // bottom right
];
// symmetric about the centre point the three rings share, so the line can sit right on it
const VIEW = "-400 -420 800 840";

// Real screens from the three projects. fx/fy: where each crosses the screen plane, as a share of half the viewport.
const DESK = "w-[min(320px,max(24vw,168px),38svh)] rounded-[10px]";
const PHONE = "w-[min(136px,max(10.5vw,84px),17svh)] rounded-[16px]";
const TILES = [
  { src: "/projects/rc-home.png", w: 390, h: 844, cls: PHONE, fx: -0.62, fy: -0.36 },
  { src: "/projects/htprs-analytics.webp", w: 1100, h: 720, cls: DESK, fx: 0.58, fy: -0.42 },
  { src: "/projects/tinyboy-arena.webp", w: 1320, h: 860, cls: DESK, fx: -0.56, fy: 0.44 },
  { src: "/projects/rc-coralis.png", w: 390, h: 844, cls: PHONE, fx: 0.68, fy: 0.36 },
  { src: "/projects/htprs-form.webp", w: 1200, h: 780, cls: DESK, fx: 0.16, fy: -0.74 },
  { src: "/projects/tinyboy.jpg", w: 1280, h: 720, cls: DESK, fx: -0.12, fy: 0.74 },
];

const FAR = -3200; // where a screen starts, deep behind the page
const NEAR = 700; // where it leaves, past the viewer (perspective 1000px)
const FLIGHT = 0.42; // share of the pinned scroll one screen takes to fly through
const CROSS = (0 - FAR) / (NEAR - FAR); // share of a flight at which it passes the rings' plane

export default function Orbit() {
  const { t, lang } = useLang();
  const o = t.orbit;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rings = gsap.utils.toArray<SVGGElement>("[data-ring]");
        const words = gsap.utils.toArray<HTMLElement>("[data-word]");
        const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]");

        // 1 + 2: as the section scrolls in, the rings split apart, then the line drops into the overlap
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "top top", scrub: 0.6 },
          })
          .fromTo(rings, { x: (i) => -RINGS[i].cx, y: (i) => -RINGS[i].cy, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, 0)
          .fromTo(
            words,
            { yPercent: -70, opacity: 0, filter: "blur(12px)" },
            { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.24, stagger: 0.035, ease: "power2.out" },
            0.5,
          );

        // 3: the pinned fly-through
        gsap.set(tiles, { xPercent: -50, yPercent: -50, z: FAR, opacity: 0, filter: "blur(8px)" });
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        tiles.forEach((tile, i) => {
          const at = 0.04 + i * 0.085;
          tl.set(tile, { x: () => TILES[i].fx * innerWidth * 0.5, y: () => TILES[i].fy * innerHeight * 0.5, zIndex: 1 }, 0)
            .to(tile, { z: NEAR, duration: FLIGHT }, at)
            .to(tile, { opacity: 1, duration: FLIGHT * 0.2 }, at)
            .to(tile, { filter: "blur(0px)", duration: FLIGHT * 0.55 }, at)
            .set(tile, { zIndex: 3 }, at + FLIGHT * CROSS);
        });
        // the dots travel their rings with the scroll, not on a loop of their own
        rings.forEach((ring, i) => {
          tl.to(ring.querySelector("[data-dot]"), { rotation: RINGS[i].turn, transformOrigin: "50% 50%", duration: 1 }, 0);
        });
        tl.to(words, { yPercent: 70, opacity: 0, filter: "blur(10px)", duration: 0.1, stagger: 0.012, ease: "power1.in" }, 0.82)
          .to("[data-venn]", { scale: 1.12, opacity: 0.35, duration: 0.14, ease: "power1.in" }, 0.86);

        ScrollTrigger.create({
          trigger: stage.current,
          start: "top top",
          end: "+=240%",
          pin: true,
          scrub: 0.6,
          animation: tl,
          invalidateOnRefresh: true,
        });
      });

      // with a mouse, the scene shifts a little in depth: near screens move more than far ones
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        const el = stage.current;
        if (!el) return;
        const px = gsap.quickTo(el, "--px", { duration: 0.8, ease: "power3.out" });
        const py = gsap.quickTo(el, "--py", { duration: 0.8, ease: "power3.out" });
        const vx = gsap.quickTo("[data-venn]", "x", { duration: 0.8, ease: "power3.out" });
        const vy = gsap.quickTo("[data-venn]", "y", { duration: 0.8, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / innerWidth - 0.5;
          const ny = e.clientY / innerHeight - 0.5;
          px(50 - nx * 16);
          py(50 - ny * 16);
          vx(nx * -12);
          vy(ny * -12);
        };
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} aria-labelledby="orbit-title" className="relative bg-coal">
      <div
        ref={stage}
        className="relative h-svh overflow-hidden [--px:50] [--py:50] [perspective:1000px]"
        style={{ perspectiveOrigin: "calc(var(--px) * 1%) calc(var(--py) * 1%)" }}
      >
        {/* the three rings, one dot riding each. The outer box centres them with CSS translate and
            the inner one takes GSAP's parallax and scale, so the two transforms never overwrite each other. */}
        <div
          aria-hidden="true"
          className="absolute top-[calc(50%+32px)] left-1/2 z-[2] aspect-[800/840] w-[min(92vw,(100svh-64px)*0.92)] -translate-x-1/2 -translate-y-1/2"
        >
          <div data-venn className="absolute inset-0">
            <svg viewBox={VIEW} className="absolute inset-0 h-full w-full overflow-visible">
              {RINGS.map((r) => (
                <g key={`${r.cx}`} transform={`translate(${r.cx} ${r.cy})`}>
                  <g data-ring>
                    <circle r={R} fill="none" className="stroke-line-strong" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    {/* the invisible ring makes the group's centre the ring's centre, so the dot turns around it */}
                    <g data-dot>
                      <circle r={R} fill="none" />
                      <circle cx={R} cy={0} r={4} className="fill-lime" />
                    </g>
                  </g>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* real screens from the projects, flying out of the centre */}
        {TILES.map((tile) => (
          <div
            key={tile.src}
            data-tile
            aria-hidden="true"
            className={`pointer-events-none absolute top-[calc(50%+32px)] left-1/2 z-[1] overflow-hidden bg-coal-hi opacity-0 shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)] outline outline-1 outline-[rgb(238_236_244/0.1)] motion-reduce:hidden ${tile.cls}`}
          >
            <img src={tile.src} alt="" width={tile.w} height={tile.h} loading="lazy" decoding="async" className="block h-auto w-full" />
          </div>
        ))}

        <h2
          id="orbit-title"
          className={`absolute top-[calc(50%+32px)] left-1/2 z-[4] w-[min(92vw,900px)] -translate-x-1/2 -translate-y-1/2 text-center text-display font-medium text-ink [text-shadow:0_0_24px_color-mix(in_srgb,var(--color-coal)_90%,transparent),0_0_6px_color-mix(in_srgb,var(--color-coal)_70%,transparent)] ${
            lang === "ja" ? "font-jp leading-[1.3]" : "font-display"
          }`}
        >
          {o.title.map((line) => (
            <span key={line} className="block">
              {tokens(line, lang).map((tok, i) =>
                isSpace(tok) ? (
                  tok
                ) : (
                  <span key={i} data-word className="inline-block">
                    {tok}
                  </span>
                ),
              )}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
