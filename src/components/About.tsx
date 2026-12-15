import { useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, useGSAP } from "../lib/smooth";

/** Words for English, word-ish segments for Japanese, with spaces kept as plain text. */
function tokens(text: string, lang: string): string[] {
  if (lang === "ja") {
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment(t: string): Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) return Array.from(new Seg("ja", { granularity: "word" }).segment(text), (s) => s.segment);
    return Array.from(text);
  }
  return text.split(/(\s+)/);
}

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
    <section ref={root} id="about" aria-labelledby="about-title" className="section relative outline-none">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="frame photo-frame relative aspect-[4/5] self-start rounded-[20px] bg-night max-lg:order-2 max-lg:max-h-[560px] max-lg:w-full">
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
            className="pointer-events-none absolute inset-0 rounded-[20px] bg-[linear-gradient(180deg,rgb(9_8_14/0)_60%,rgb(9_8_14/0.7)_100%)]"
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
          <p className="path mb-6">{a.eyebrow}</p>
          <h2 id="about-title" className="h-section">
            {a.title}
          </h2>
          <p className="sub-section mt-4">{a.titleMute}</p>

          <div ref={body} className="mt-8 max-w-[60ch] space-y-4 text-[17px] leading-7 text-ink">
            {a.body.map((para) => (
              <p key={para}>
                {tokens(para, lang).map((tok, i) =>
                  /^\s+$/.test(tok) ? (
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

          <dl className="mt-10 grid overflow-hidden rounded-2xl border border-line sm:grid-cols-3">
            {a.facts.map((f, i) => (
              <div key={f.k} className={`px-5 py-4 ${i > 0 ? "border-line max-sm:border-t sm:border-l" : ""}`}>
                <dt className="text-[13px] text-faint">{f.k}</dt>
                <dd className="mt-1 text-[15px] text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-12 mb-4 text-[15px] font-medium text-mute">{a.offTitle}</h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            {a.off.map((o) => (
              <li key={o.label} className="rounded-2xl border border-line bg-night p-5">
                <span aria-hidden="true" lang="ja" className="flex h-12 items-end font-jp text-[40px] leading-none font-bold text-ink">
                  <span className={o.glyph.length > 1 ? "text-[28px]" : ""}>{o.glyph}</span>
                </span>
                <p className="mt-4 text-[16px] font-medium text-ink">{o.label}</p>
                <p className="mt-1 text-[14px] leading-5 text-faint">{o.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
