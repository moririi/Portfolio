import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Sizes the name so its longest word spans the full width on one line,
 * capped by a share of the screen height so short screens still fit the hero.
 * Width scales linearly with font-size, so one measurement gives the answer.
 */
function useFitName(ref: RefObject<HTMLElement | null>, key: string, max: number, vhShare: number) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const fit = () => {
      const words = box.querySelectorAll<HTMLElement>("[data-word]");
      if (!words.length) return;
      const current = parseFloat(getComputedStyle(words[0]).fontSize) || 100;
      let widest = 0;
      words.forEach((w) => (widest = Math.max(widest, w.scrollWidth)));
      const avail = box.clientWidth;
      if (!widest || !avail) return;
      const cap = Math.min(max, window.innerHeight * vhShare);
      const size = Math.min(cap, (current * avail * 0.995) / widest);
      box.style.setProperty("--name-size", `${size.toFixed(2)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
      document.fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [ref, key, max, vhShare]);
}
import LiquidMetal from "./LiquidMetal";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL } from "../i18n/content";
import { gsap, useGSAP, scrollToId } from "../lib/smooth";
import { ArrowIcon, GitHubIcon } from "./icons";
import { onIntroDone } from "../lib/intro";

export default function Hero() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // held until the intro opens into the page
        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        tl.from("[data-char]", { yPercent: 115, duration: 1.4, stagger: 0.05 }, 0.1)
          .from("[data-fade]", { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.55);
        return onIntroDone(() => tl.play());
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  // English: two lines, MORIKAGE spanning the width and SHINJI set right. Japanese: one wide line.
  const bigName = lang === "ja" ? [t.hero.nameJa.join(" ")] : t.hero.name;
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitName(nameRef, bigName.join(" "), lang === "ja" ? 300 : 280, lang === "ja" ? 0.34 : 0.27);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      data-enter
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <LiquidMetal />
      {/* legibility veil under the intro line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(9,8,14,0.92)_0%,rgba(9,8,14,0.5)_32%,rgba(9,8,14,0)_60%)]"
      />

      <div className="wrap relative flex flex-1 flex-col justify-end pt-28 pb-12 md:pb-16">
        <p data-fade className="mb-4 font-mono text-[12px] leading-5 tracking-[0.01em] sm:text-[13px] text-mute md:mb-6">
          {t.hero.eyebrow}
        </p>
        <h1
          id="hero-title"
          ref={nameRef}
          className="font-display leading-[0.84] font-semibold tracking-[-0.02em] [filter:drop-shadow(0_16px_32px_rgb(9_8_14/0.5))]"
        >
          {lang === "ja" && (
            <span data-fade className="mb-3 block font-sans text-[15px] font-normal tracking-normal text-mute">
              Morikage Shinji
            </span>
          )}
          {bigName.map((word, idx) => (
            <span key={word} className={`block overflow-hidden pb-[0.05em] ${lang === "en" && idx === 1 ? "text-center" : ""}`}>
              <span
                data-word
                className={`inline-block whitespace-nowrap ${
                  lang === "ja"
                    ? "font-jp text-[length:var(--name-size,clamp(72px,17vw,300px))] leading-[1.12] font-bold"
                    : "text-[length:var(--name-size,clamp(48px,16vw,280px))] uppercase"
                }`}
              >
                {Array.from(word).map((c, i) => (
                  <span key={i} data-char className="chrome-text inline-block">
                    {c === " " ? " " : c}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
          <p data-fade className="max-w-[36rem] text-[18px] leading-7 text-mute">
            {t.hero.lead}
          </p>
          <div data-fade className="flex shrink-0 flex-wrap gap-3 max-sm:flex-col">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("projects");
              }}
              className="btn btn-primary max-sm:w-full"
            >
              {t.hero.primary}
              <ArrowIcon className="size-4 rotate-90" />
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn btn-ghost max-sm:w-full">
              <GitHubIcon className="size-4" />
              {t.hero.secondary}
            </a>
          </div>
        </div>
      </div>

      {lang === "en" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[18px] hidden -translate-y-1/2 font-jp text-[13px] tracking-[1em] text-white/40 [writing-mode:vertical-rl] min-[1480px]:block"
        >
          森蔭 新二
        </span>
      )}
    </section>
  );
}
