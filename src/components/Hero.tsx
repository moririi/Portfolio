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
      // scrollWidth rounds to whole pixels, so tiny corrections would flip back
      // and forth forever; half a pixel is below what anyone can see
      if (Math.abs(size - current) < 0.5) return;
      box.style.setProperty("--name-size", `${size.toFixed(2)}px`);
    };
    fit();
    // the box's height follows the font-size set here, so only its width matters
    let lastW = box.clientWidth;
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === lastW) return;
      lastW = box.clientWidth;
      fit();
    });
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

  // Stacked sheets: the hero holds still while About slides up over it, and sinks back into the
  // black page as it goes: a little smaller, corners rounding, dimming. Tied to the scroll, so it
  // reverses exactly when scrolling back up. The section is pinned; the sheet inside it moves.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", pin: true, pinSpacing: false, scrub: true },
          })
          .to("[data-sheet]", { scale: 0.92, borderRadius: 28, ease: "none" }, 0)
          .to("[data-dim]", { opacity: 0.7, ease: "none" }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // English: two lines, MORIKAGE spanning the width and SHINJI set right. Japanese: one wide line.
  const bigName = lang === "ja" ? [t.hero.nameJa.join("")] : t.hero.name;
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitName(nameRef, bigName.join(" "), lang === "ja" ? 300 : 280, lang === "ja" ? 0.34 : 0.27);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      data-enter
      className="relative"
    >
      <div data-sheet className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ground">
        <LiquidMetal />
        {/* legibility veil under the intro line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-ground/92 from-0% via-ground/50 via-32% to-ground/0 to-60%"
        />
  
        <div className="wrap relative flex flex-1 flex-col justify-end pt-28 pb-12 md:pb-16">
          <h1
            id="hero-title"
            ref={nameRef}
            className="font-display leading-[0.84] font-semibold tracking-[-0.02em] [filter:drop-shadow(0_16px_32px_color-mix(in_srgb,var(--color-coal)_50%,transparent))]"
          >
            {lang === "ja" && (
              <span data-fade className="mb-3 block font-sans text-small font-normal tracking-normal text-mute">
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
            <p data-fade className="max-w-[36rem] text-body text-mute">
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
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" lang="en" className="btn btn-ghost max-sm:w-full">
                <GitHubIcon className="size-4" />
                {t.hero.secondary}
              </a>
            </div>
          </div>
        </div>
  
        {lang === "en" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-[18px] hidden -translate-y-1/2 font-jp text-small tracking-[1em] text-ink/55 [writing-mode:vertical-rl] min-[1480px]:block"
          >
            森蔭新二
          </span>
        )}
        <div data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-coal opacity-0" />
      </div>
    </section>
  );
}
