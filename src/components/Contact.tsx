import { useRef, type ReactNode } from "react";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL, LINKEDIN_URL } from "../i18n/content";
import { gsap, scrollToId, useGSAP } from "../lib/smooth";
import { ArrowIcon, GitHubIcon, LinkedInIcon } from "./icons";

function ContactCard({ href, label, value, icon }: { href: string; label: string; value: string; icon: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      lang="en"
      className="card-link group flex items-center gap-4 rounded-2xl border border-line bg-coal p-3 pr-5"
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-lime text-on-lime transition-colors duration-150 group-hover:bg-lime-hi">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-small text-faint">{label}</span>
        <span className="mt-0.5 block truncate text-title font-medium text-ink">{value}</span>
      </span>
      <ArrowIcon className="size-5 shrink-0 text-faint transition-colors duration-150 group-hover:text-ink" />
    </a>
  );
}

export default function Contact() {
  const { t } = useLang();
  const c = t.contact;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section relative bg-ground outline-none"
    >
      <div className="wrap">
        <h2 id="contact-title" className="h-section">
          {c.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,480px)] md:items-end lg:mt-16">
          <p className="max-w-[36rem] text-body text-mute">{c.body}</p>

          <div className="flex flex-col gap-3">
            <ContactCard href={GITHUB_URL} label="GitHub" value={c.github} icon={<GitHubIcon className="size-7" />} />
            <ContactCard href={LINKEDIN_URL} label="LinkedIn" value={c.linkedin} icon={<LinkedInIcon className="size-6" />} />
          </div>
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
            // measured last, after every pinned section above it has added its scroll space
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: 0.5, refreshPriority: -1 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden bg-coal pt-8">
      <div className="wrap flex flex-col gap-4 text-small text-faint sm:flex-row sm:items-center sm:justify-between">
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
        className="pointer-events-none mt-8 text-center font-display text-[clamp(56px,16.5vw,260px)] leading-[0.8] font-semibold tracking-[-0.03em] whitespace-nowrap text-plum/[0.16] select-none"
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
