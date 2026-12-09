import { useEffect, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL, type Lang } from "../i18n/content";
import { scrollToId } from "../lib/smooth";
import { GitHubIcon } from "./icons";

const ids = ["about", "journey", "projects", "skills", "contact"] as const;

function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  const opts: { v: Lang; label: string }[] = [
    { v: "en", label: "EN" },
    { v: "ja", label: "日本語" },
  ];
  return (
    <div
      role="group"
      aria-label={t.langLabel}
      className={`relative flex items-center rounded-full border border-line bg-night/70 p-1 backdrop-blur ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 rounded-full bg-gradient-to-b from-white to-[#cfcbe0] shadow-[0_6px_20px_-6px_rgba(139,92,246,.8)] transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ left: lang === "en" ? 4 : "calc(42%)", width: lang === "en" ? "calc(42% - 4px)" : "calc(58% - 4px)" }}
      />
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          lang={o.v}
          aria-pressed={lang === o.v}
          onClick={() => setLang(o.v)}
          className={`relative z-10 min-h-9 rounded-full px-3.5 font-mono text-[12px] tracking-wider transition-colors ${
            lang === o.v ? "text-void" : "text-mute hover:text-ink"
          } ${o.v === "en" ? "w-[42%]" : "w-[58%]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Header() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-white px-4 py-3 text-sm font-medium text-void focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled ? "border-b border-line/70 bg-void/70 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="wrap flex h-[72px] items-center justify-between gap-6">
          <a href="#top" onClick={go("top")} className="group flex min-h-11 items-center gap-3" aria-label="Morikage Shinji">
            <span className="chrome-edge grid size-9 place-items-center rounded-xl bg-night font-display text-[15px] font-semibold">
              <span className="chrome-text">SM</span>
            </span>
            <span className="hidden font-mono text-[12px] tracking-[0.2em] text-mute uppercase transition-colors group-hover:text-ink sm:inline">
              {lang === "ja" ? "森蔭" : "Morikage"}
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {ids.map((id, i) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={go(id)}
                className="group flex min-h-11 items-center gap-2 rounded-full px-3.5 text-[14px] text-mute transition-colors hover:text-ink"
              >
                <span className="font-mono text-[10px] text-plum-soft/70">0{i + 1}</span>
                <span className="link-draw">{t.nav[id]}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle className="w-[150px]" />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="btn btn-ghost hidden !min-h-11 !px-4 md:inline-flex"
            >
              <GitHubIcon className="size-4" />
            </a>
            <button
              type="button"
              className="btn btn-ghost !min-h-11 !px-4 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-5" aria-hidden="true">
                <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-void/95 backdrop-blur-xl transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="wrap flex h-full flex-col justify-center gap-2 pt-16">
          {ids.map((id, i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={go(id)}
              className="flex min-h-14 items-baseline gap-4 border-b border-line py-3 font-display text-4xl font-medium"
            >
              <span className="font-mono text-xs text-plum-soft">0{i + 1}</span>
              {t.nav[id]}
            </a>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn btn-primary mt-8 w-full">
            <GitHubIcon className="size-4" /> GitHub
          </a>
        </nav>
      </div>
    </>
  );
}
