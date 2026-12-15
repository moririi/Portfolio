import { useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL } from "../i18n/content";
import { gsap, scrollToId, useGSAP } from "../lib/smooth";
import { ArrowIcon, GitHubIcon } from "./icons";

export default function Contact() {
  const { t } = useLang();
  const c = t.contact;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section relative flex min-h-[100svh] flex-col justify-center border-t border-line outline-none"
    >
      <div className="wrap">
        <p className="path mb-6">{c.eyebrow}</p>
        <h2 id="contact-title" className="font-display text-[clamp(56px,9vw,136px)] leading-[0.96] font-medium tracking-[-0.03em]">
          {c.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,480px)] md:items-end">
          <p className="max-w-[36rem] text-[18px] leading-7 text-mute">{c.body}</p>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="card-link group flex items-center gap-4 rounded-2xl border border-line bg-night p-3 pr-5"
          >
            <span className="icon-tile grid size-14 shrink-0 place-items-center rounded-xl text-void">
              <GitHubIcon className="size-7" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-faint">GitHub</span>
              <span className="mt-0.5 block truncate text-[20px] font-medium text-ink">{c.github}</span>
            </span>
            <ArrowIcon className="size-5 shrink-0 text-faint transition-colors duration-150 group-hover:text-ink" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const c = t.contact;
  const root = useRef<HTMLElement>(null);

  // the wordmark rises out of the page's bottom edge as the footer scrolls in, letter by letter
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-mk]",
          { yPercent: 110, scaleY: 1.8 },
          {
            yPercent: 0,
            scaleY: 1,
            ease: "none",
            stagger: 0.08,
            transformOrigin: "50% 100%",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: 0.5 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line pt-8">
      <div className="wrap flex flex-col gap-4 text-[14px] text-faint sm:flex-row sm:items-center sm:justify-between">
        <p>
          © 2026 Morikage Shinji · <span lang="ja">森蔭新二</span>
          <span className="block sm:ml-3 sm:inline sm:border-l sm:border-line sm:pl-3">{c.built}</span>
        </p>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("top");
          }}
          className="link-draw inline-flex min-h-11 items-center self-start text-mute hover:text-ink sm:self-auto"
        >
          {c.top} ↑
        </a>
      </div>
      <p
        aria-hidden="true"
        className="mt-8 text-center font-display text-[clamp(56px,16.5vw,260px)] leading-[0.8] font-semibold tracking-[-0.03em] whitespace-nowrap text-[rgb(238_236_244/0.07)] select-none"
      >
        {Array.from("MORIKAGE").map((ch, i) => (
          <span key={i} data-mk className="inline-block">
            {ch}
          </span>
        ))}
      </p>
    </footer>
  );
}
