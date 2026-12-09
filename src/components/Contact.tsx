import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL } from "../i18n/content";
import { scrollToId } from "../lib/smooth";
import { ArrowIcon, GitHubIcon } from "./icons";

export default function Contact() {
  const { t } = useLang();
  const c = t.contact;

  return (

      <section
        id="contact"
        aria-labelledby="contact-title"
        className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-line/60 py-[clamp(96px,16vh,180px)] outline-none"
      >
        {/* slow chrome orb */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -z-10 size-[min(90vw,900px)] -translate-x-1/2 -translate-y-1/2 animate-[spin_40s_linear_infinite] rounded-full opacity-50 blur-[90px] [background:conic-gradient(from_0deg,#4c1d95,#d9d8e3,#8b5cf6,#07060b,#b9a6ff,#4c1d95)]"
        />
        <div className="wrap flex flex-col items-center text-center">
          <p className="eyebrow mb-6">{c.eyebrow}</p>
          <h2 id="contact-title" className="font-display text-[clamp(52px,10vw,160px)] leading-[0.9] font-semibold tracking-[-0.03em]">
            {c.title.map((line) => (
              <span key={line} className="chrome-text block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink/75">{c.body}</p>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="group chrome-edge lift mt-12 flex w-full max-w-[560px] items-center gap-5 rounded-[22px] bg-night/80 p-4 pr-6 text-left backdrop-blur-xl"
          >
            <span className="metal-tile grid size-16 shrink-0 place-items-center rounded-2xl text-void">
              <GitHubIcon className="size-8" />
            </span>
            <span className="flex-1">
              <span className="block font-mono text-[11px] tracking-[0.18em] text-plum-soft uppercase">GitHub</span>
              <span className="mt-1 block font-display text-[clamp(20px,2.4vw,28px)] font-medium">{c.github}</span>
            </span>
            <span className="grid size-12 place-items-center rounded-full border border-line transition-all duration-300 group-hover:rotate-45 group-hover:border-plum group-hover:bg-plum group-hover:text-white">
              <ArrowIcon className="size-5" />
            </span>
          </a>
        </div>
      </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const c = t.contact;
  return (

      <footer className="relative overflow-hidden border-t border-line/60 pt-10">
        <div className="wrap flex flex-col gap-4 text-sm text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Morikage Shinji · <span lang="ja">森蔭</span>
            <span className="block sm:ml-3 sm:inline sm:border-l sm:border-line sm:pl-3">{c.built}</span>
          </p>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("top");
            }}
            className="link-draw inline-flex min-h-11 items-center self-start text-ink sm:self-auto"
          >
            {c.top} ↑
          </a>
        </div>
        <p
          aria-hidden="true"
          className="chrome-text mt-6 text-center font-display text-[clamp(56px,16.5vw,260px)] leading-[0.8] font-semibold tracking-[-0.03em] opacity-90 select-none"
        >
          MORIKAGE
        </p>
      </footer>

  );
}
