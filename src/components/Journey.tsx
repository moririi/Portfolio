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
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="relative border-t border-line/60 bg-[radial-gradient(60%_40%_at_100%_0%,rgba(76,29,149,0.22),transparent)] py-[clamp(88px,12vh,140px)] outline-none"
    >
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <p className="eyebrow mb-5">{j.eyebrow}</p>
            <h2 id="journey-title" className="font-display text-[clamp(40px,5.4vw,76px)] leading-[0.98] font-semibold tracking-[-0.01em]">
              <span className="chrome-text">{j.title}</span>
              <span className="mt-3 block text-[0.46em] leading-tight font-medium tracking-normal text-mute">{j.titleMute}</span>
            </h2>
          </div>
          <div className="flex gap-5 font-mono text-[12px] tracking-[0.14em] text-mute uppercase lg:justify-end">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-plum" aria-hidden="true" />
              {j.work}
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full border border-chrome" aria-hidden="true" />
              {j.edu}
            </span>
          </div>
        </div>

        <ol ref={list} className="relative mt-12">
          {/* track */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-line md:left-[187px]" />
          <span
            aria-hidden="true"
            data-fill
            className="absolute top-2 bottom-2 left-[6px] w-[3px] origin-top rounded-full bg-[linear-gradient(180deg,#ffffff,#8f8aa6_30%,#8b5cf6_60%,#f2f0f7)] shadow-[0_0_18px_rgba(139,92,246,0.8)] md:left-[186px]"
          />

          {j.entries.map((e) => (
            <li
              key={e.id}
              data-entry
              className="group/entry relative grid gap-x-10 gap-y-4 pb-12 pl-10 last:pb-0 md:grid-cols-[150px_minmax(0,1fr)] md:pl-0 lg:grid-cols-[150px_minmax(0,1fr)_minmax(0,320px)]"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-0 size-[15px] rounded-full border-2 transition-all duration-500 md:left-[180px] ${
                  e.kind === "work" ? "border-plum bg-void" : "border-chrome bg-void"
                } group-[.is-active]/entry:scale-125 group-[.is-active]/entry:shadow-[0_0_0_6px_rgba(139,92,246,0.2),0_0_24px_rgba(139,92,246,0.9)] ${
                  e.kind === "work" ? "group-[.is-active]/entry:bg-plum" : "group-[.is-active]/entry:bg-chrome"
                }`}
              />
              <p className="font-mono text-[13px] tracking-wide text-mute md:pt-0.5 md:text-right">{e.date}</p>

              <div className="md:pl-10">
                <div className="flex items-center gap-4">
                  {e.logo ? (
                    <span className="metal-tile grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl p-1.5">
                      <img src={e.logo} alt="" className="max-h-full max-w-full object-contain" loading="lazy" />
                    </span>
                  ) : (
                    <span className="metal-tile grid size-12 shrink-0 place-items-center rounded-xl font-display text-sm font-semibold text-void">
                      SIT
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-tight font-medium">{e.role}</h3>
                    <p className="text-[15px] text-plum-soft">{e.org}</p>
                  </div>
                </div>
                <ul className="mt-5 max-w-[58ch] space-y-2.5 text-[16px] leading-relaxed text-ink/75">
                  {e.points.map((p) => (
                    <li key={p} className="relative pl-5">
                      <span aria-hidden="true" className="absolute top-[0.7em] left-0 h-px w-2.5 bg-plum-soft" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {e.photo && (
                <div className="chrome-edge photo-frame aspect-[16/10] rounded-2xl bg-night md:col-start-2 md:ml-10 lg:col-start-3 lg:ml-0">
                  <img
                    src={e.photo}
                    alt={e.photoAlt}
                    loading="lazy"
                    className="h-full w-full rounded-2xl object-cover grayscale-[35%] transition-[filter,transform] duration-700 group-[.is-active]/entry:grayscale-0"
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
