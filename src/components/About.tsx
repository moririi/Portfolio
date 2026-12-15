import { useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, useGSAP } from "../lib/smooth";
import { isSpace, tokens } from "../lib/words";

export default function About() {
  const { t, lang } = useLang();
  const a = t.about;
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);

  // the two paragraphs light up word by word as they scroll through the screen
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-w]",
          { opacity: 0.22 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: body.current, start: "top 80%", end: "bottom 45%", scrub: 0.4 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="section relative z-[1] bg-ground outline-none motion-safe:rounded-t-[20px] motion-safe:shadow-[0_-24px_48px_-8px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.08)] md:motion-safe:rounded-t-[28px]"
    >
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="frame photo-frame relative aspect-[4/5] self-start rounded-[20px] bg-coal max-lg:order-2 max-lg:max-h-[560px] max-lg:w-full">
          <img
            src="/photos/shin-tokyo.jpg"
            alt={a.photoAlt}
            width={745}
            height={909}
            loading="lazy"
            className="h-full w-full rounded-[20px] object-cover object-[50%_20%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[20px] bg-linear-to-b from-coal/0 from-60% to-coal/70"
          />
          <span
            aria-hidden="true"
            lang="ja"
            className="absolute bottom-6 left-6 font-jp text-[48px] leading-none font-bold text-ink [writing-mode:vertical-rl]"
          >
            森蔭新二
          </span>
        </div>

        <div className="flex flex-col">
          <h2 id="about-title" className="h-section">
            {a.title}
          </h2>
          <p className="sub-section mt-4">{a.titleMute}</p>

          <div ref={body} className="mt-8 max-w-[60ch] space-y-4 text-body text-ink">
            {a.body.map((para) => (
              <p key={para}>
                {tokens(para, lang).map((tok, i) =>
                  isSpace(tok) ? (
                    tok
                  ) : (
                    <span key={i} data-w>
                      {tok}
                    </span>
                  ),
                )}
              </p>
            ))}
          </div>

          <dl className="mt-12 grid overflow-hidden rounded-2xl border border-line sm:grid-cols-3">
            {a.facts.map((f, i) => (
              <div key={f.k} className={`px-5 py-4 ${i > 0 ? "border-line max-sm:border-t sm:border-l" : ""}`}>
                <dt className="text-small text-faint">{f.k}</dt>
                <dd className="mt-1 text-body text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-12 mb-4 text-small font-medium text-mute">{a.offTitle}</h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            {a.off.map((o) => (
              <li key={o.label} className="rounded-2xl border border-line bg-coal p-5">
                <span aria-hidden="true" lang="ja" className="flex h-12 items-end font-jp text-[40px] leading-none font-bold text-ink">
                  <span className={o.glyph.length > 1 ? "text-[28px]" : ""}>{o.glyph}</span>
                </span>
                <p className="mt-4 text-body font-medium text-ink">{o.label}</p>
                <p className="mt-1 text-small text-faint">{o.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
