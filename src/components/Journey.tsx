import { useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, ScrollTrigger, useGSAP } from "../lib/smooth";

export default function Journey() {
  const { t, lang } = useLang();
  const j = t.journey;
  const list = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: list.current, start: "top 60%", end: "bottom 60%", scrub: 0.6 },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-entry]").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 60%",
            toggleClass: { targets: el, className: "is-active" },
          });
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-fill]", { scaleY: 1 });
      });
      return () => mm.revert();
    },
    { scope: list, dependencies: [lang], revertOnUpdate: true },
  );

  return (
    <section id="journey" aria-labelledby="journey-title" className="section relative border-t border-line outline-none">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <p className="path mb-6">{j.eyebrow}</p>
            <h2 id="journey-title" className="h-section">
              {j.title}
            </h2>
            <p className="sub-section mt-4">{j.titleMute}</p>
          </div>
          <div className="flex gap-6 text-[14px] text-mute lg:justify-end">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-plum" aria-hidden="true" />
              {j.work}
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-ink" aria-hidden="true" />
              {j.edu}
            </span>
          </div>
        </div>

        <ol ref={list} className="relative mt-16">
          {/* track, filled in as you scroll */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-line md:left-[187px]" />
          <span aria-hidden="true" data-fill className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-mute md:left-[187px]" />

          {j.entries.map((e) => (
            <li
              key={e.id}
              data-entry
              className="group/entry relative grid gap-x-10 gap-y-4 pb-16 pl-10 last:pb-0 md:grid-cols-[148px_minmax(0,1fr)] md:pl-0 lg:grid-cols-[148px_minmax(0,1fr)_minmax(0,320px)]"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-0.5 size-3 rounded-full border bg-void transition-colors duration-300 md:left-[182px] ${
                  e.kind === "work"
                    ? "border-plum group-[.is-active]/entry:bg-plum"
                    : "border-ink group-[.is-active]/entry:bg-ink"
                }`}
              />
              <p className="font-mono text-[13px] leading-5 text-faint tabular-nums md:text-right">{e.date}</p>

              <div className="md:pl-10">
                <div className="flex items-center gap-4">
                  {e.logo ? (
                    <span className="icon-tile grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl p-1.5">
                      {/* multiply lets a logo on a white square sit on the tile like a transparent one */}
                      <img src={e.logo} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" loading="lazy" />
                    </span>
                  ) : (
                    <span className="icon-tile grid size-12 shrink-0 place-items-center rounded-xl font-display text-[14px] font-semibold text-void">
                      SIT
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,28px)] leading-tight font-medium tracking-[-0.01em]">{e.role}</h3>
                    <p className="mt-0.5 text-[15px] text-mute">{e.org}</p>
                  </div>
                </div>
                <ul className="mt-5 max-w-[58ch] space-y-2 text-[16px] leading-7 text-mute">
                  {e.points.map((p) => (
                    <li key={p} className="relative pl-5">
                      <span aria-hidden="true" className="absolute top-3.5 left-0 h-px w-2 bg-faint" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {e.photo && (
                <div className="frame photo-frame relative aspect-[16/10] rounded-2xl bg-night md:col-start-2 md:ml-10 lg:col-start-3 lg:ml-0">
                  <img
                    src={e.photo}
                    alt={e.photoAlt}
                    loading="lazy"
                    className="h-full w-full rounded-2xl object-cover"
                    style={e.photoPos ? { objectPosition: e.photoPos } : undefined}
                  />
                  {e.photoTag && (
                    <span className="absolute bottom-3 left-3 rounded-md bg-[rgb(9_8_14/0.72)] px-2 py-1 font-mono text-[12px] text-ink">
                      {e.photoTag}
                    </span>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
