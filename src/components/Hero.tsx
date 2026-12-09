import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Sizes the name so its longest word always fits the column on one line.
 * Width scales linearly with font-size, so one measurement gives the answer.
 */
function useFitName(ref: RefObject<HTMLElement | null>, key: string, max: number) {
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
      const size = Math.min(max, (current * avail * 0.97) / widest);
      box.style.setProperty("--name-size", `${size.toFixed(2)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [ref, key, max]);
}
import LiquidMetal from "./LiquidMetal";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL } from "../i18n/content";
import { gsap, useGSAP, scrollToId } from "../lib/smooth";
import { ArrowIcon, GitHubIcon } from "./icons";

const COMMAND = "npx start @shin";

function Terminal() {
  const { t } = useLang();
  const term = t.hero.terminal;
  const root = useRef<HTMLDivElement>(null);
  const cmd = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      if (reduce) {
        if (cmd.current) cmd.current.textContent = COMMAND;
        return;
      }
      gsap.set(rows, { autoAlpha: 0 });
      const typed = { n: 0 };
      const tl = gsap.timeline({ delay: 1.1 });
      tl.to(rows[0], { autoAlpha: 1, duration: 0.2 })
        .to(rows[1], { autoAlpha: 1, duration: 0.2 }, "+=0.15")
        .to(typed, {
          n: COMMAND.length,
          duration: COMMAND.length * 0.055,
          ease: "none",
          onUpdate: () => {
            if (cmd.current) cmd.current.textContent = COMMAND.slice(0, Math.round(typed.n));
          },
        })
        .to(rows.slice(2, 5), { autoAlpha: 1, duration: 0.15, stagger: 0.28 }, "+=0.35")
        .to(rows.slice(5), { autoAlpha: 1, duration: 0.2, stagger: 0.22 }, "+=0.3");
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="chrome-edge w-full max-w-[440px] rounded-[22px] bg-[rgba(14,12,21,0.55)] p-5 font-mono text-[12.5px] leading-[1.9] text-ink/85 shadow-[0_30px_80px_-20px_rgba(76,29,149,0.7)] backdrop-blur-2xl"
    >
      <div className="mb-3 flex items-center gap-1.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-white/70" />
        <span className="size-2.5 rounded-full bg-white/45" />
        <span className="size-2.5 rounded-full bg-white/25" />
        <span className="ml-3 text-[11px] text-mute">{term.title}</span>
      </div>
      <div data-row className="text-mute">{term.comment}</div>
      <div data-row>
        <span className="text-plum-soft">~ $</span> <span ref={cmd} className="text-white" />
        <span className="caret ml-0.5 text-plum-soft" aria-hidden="true" />
      </div>
      <div data-row className="text-mute">{term.install}</div>
      <div data-row className="pl-4 text-mute">@shin/portfolio@2026.12</div>
      <div data-row className="text-mute">
        {term.proceed} <span className="text-white">y</span>
      </div>
      {term.lines.map(([k, v]) => (
        <div data-row key={k} className="flex gap-3">
          <span className="text-plum-soft">✓</span>
          <span className="w-[68px] shrink-0 text-mute">{k}</span>
          <span className="text-white">{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-char]", { yPercent: 115, duration: 1.4, stagger: 0.045 }, 0.2)
          .from("[data-fade]", { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.6)
          .from("[data-term]", { y: 40, autoAlpha: 0, scale: 0.96, duration: 1.4 }, 0.7);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const bigName = lang === "ja" ? [t.hero.nameJa] : t.hero.name;
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitName(nameRef, bigName.join(" "), lang === "ja" ? 220 : 168);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      data-enter
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <LiquidMetal />
      {/* legibility veil on the text side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,11,0.85)_0%,rgba(7,6,11,0.35)_45%,rgba(7,6,11,0)_70%)] max-[1100px]:bg-[linear-gradient(0deg,rgba(7,6,11,0.95)_0%,rgba(7,6,11,0.55)_50%,rgba(7,6,11,0)_75%)]"
      />

      <div className="wrap relative flex flex-1 flex-col justify-end pt-28 pb-14 min-[1100px]:justify-center min-[1100px]:pb-24">
        <div className="grid items-end gap-10 min-[1100px]:grid-cols-[1.25fr_1fr]">
          <div>
            <p data-fade className="eyebrow mb-6">
              {t.hero.eyebrow}
            </p>
            <h1 id="hero-title" ref={nameRef} className="font-display leading-[0.86] font-semibold tracking-[-0.02em]">
              {lang === "ja" && (
                <span data-fade className="mb-3 block font-mono text-[13px] font-normal tracking-[0.3em] text-mute uppercase">
                  Morikage Shinji
                </span>
              )}
              {bigName.map((word) => (
                <span key={word} className="block overflow-hidden pb-[0.06em]">
                  <span
                    data-word
                    className={`inline-block whitespace-nowrap ${
                      lang === "ja"
                        ? "font-jp text-[length:var(--name-size,clamp(96px,15vw,220px))] font-bold"
                        : "text-[length:var(--name-size,clamp(48px,8vw,140px))]"
                    }`}
                  >
                    {Array.from(word).map((c, i) => (
                      <span key={i} data-char className="chrome-text inline-block">
                        {c}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>
            <p data-fade className="mt-7 max-w-[52ch] text-[17px] leading-relaxed text-ink/80 md:text-lg">
              {t.hero.lead}
            </p>
            <div data-fade className="mt-9 flex flex-wrap gap-3 max-sm:flex-col">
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

          <div data-term className="hidden justify-end min-[1100px]:flex">
            <Terminal />
          </div>
        </div>
      </div>

      {lang === "en" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[18px] hidden -translate-y-1/2 font-jp text-[13px] tracking-[1em] text-white/40 [writing-mode:vertical-rl] min-[1100px]:block"
        >
          森蔭
        </span>
      )}

      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-mute uppercase min-[1100px]:flex"
      >
        {t.hero.scroll}
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.4s_ease-in-out_infinite] bg-white" />
        </span>
      </div>
    </section>
  );
}
