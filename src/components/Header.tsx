import { useEffect, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL, type Lang } from "../i18n/content";
import { scrollToId } from "../lib/smooth";
import { GitHubIcon } from "./icons";

const ids = ["about", "journey", "projects", "skills", "contact"] as const;

/** Segmented control. The selected side is a raised surface; it responds on press. */
function LangToggle() {
  const { lang, setLang, t } = useLang();
  const opts: { v: Lang; label: string }[] = [
    { v: "en", label: "EN" },
    { v: "ja", label: "日本語" },
  ];
  return (
    <div role="group" aria-label={t.langLabel} className="flex items-center gap-1 rounded-[10px] border border-line bg-night p-1">
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          lang={o.v}
          aria-pressed={lang === o.v}
          onPointerDown={() => setLang(o.v)}
          onClick={() => setLang(o.v)}
          className={`min-h-9 rounded-md px-3 text-[13px] transition-colors duration-150 ${
            lang === o.v
              ? "bg-panel text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
              : "text-faint hover:text-ink"
          }`}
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
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-[10px] bg-ink px-4 py-3 text-sm font-medium text-void focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <header
        className={`material fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-b border-line bg-void/72 backdrop-blur-xl backdrop-saturate-150" : "border-b border-transparent"
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <a href="#top" onClick={go("top")} className="flex min-h-11 items-center gap-3" aria-label="Morikage Shinji">
            <span className="grid size-8 place-items-center rounded-lg border border-line-strong font-display text-[13px] font-semibold text-ink">
              MS
            </span>
            <span className="hidden text-[15px] font-medium text-ink sm:inline">{lang === "ja" ? "森蔭 新二" : "Morikage Shinji"}</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {ids.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={go(id)}
                className="flex min-h-11 items-center rounded-lg px-3 text-[14px] text-mute transition-colors duration-150 hover:text-ink"
              >
                {t.nav[id]}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="btn btn-ghost hidden !min-h-11 !px-3 md:inline-flex"
            >
              <GitHubIcon className="size-[18px]" />
            </a>
            <button
              type="button"
              className="btn btn-ghost !min-h-11 !px-3 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-[18px]" aria-hidden="true">
                <span className={`absolute left-0 h-px w-[18px] bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-[18px] bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* full-screen menu: fades and drops in from the bar it opens from, leaves the same way */}
      <div
        id="mobile-menu"
        className={`material fixed inset-0 z-40 bg-void/96 backdrop-blur-xl transition-[opacity,visibility,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="wrap flex h-full flex-col justify-center pt-16">
          {ids.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={go(id)}
              className="flex min-h-16 items-center border-b border-line font-display text-[36px] font-medium tracking-[-0.02em]"
            >
              {t.nav[id]}
            </a>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn btn-primary mt-8 w-full">
            <GitHubIcon className="size-[18px]" /> GitHub
          </a>
        </nav>
      </div>
    </>
  );
}
