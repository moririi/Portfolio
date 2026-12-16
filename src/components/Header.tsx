import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { GITHUB_URL, LINKEDIN_URL, type Lang } from "../i18n/content";
import { scrollToId } from "../lib/smooth";
import { GitHubIcon, LinkedInIcon } from "./icons";

const ids = ["about", "journey", "projects", "skills", "contact"] as const;
type Id = (typeof ids)[number];

/** EN | 日本語 as two words; the current one in full ink. Responds on press. */
function LangToggle() {
  const { lang, setLang, t } = useLang();
  const opts: { v: Lang; label: string }[] = [
    { v: "en", label: "EN" },
    { v: "ja", label: "日本語" },
  ];
  return (
    <div role="group" aria-label={t.langLabel} className="flex items-center">
      {opts.map((o, i) => (
        <Fragment key={o.v}>
          {i > 0 && <span aria-hidden="true" className="h-4 w-px bg-line-strong" />}
          <button
            type="button"
            lang={o.v}
            aria-pressed={lang === o.v}
            onPointerDown={() => setLang(o.v)}
            onClick={() => setLang(o.v)}
            className={`min-h-11 rounded-[10px] px-3 text-small transition-colors duration-150 ${
              lang === o.v ? "font-medium text-ink" : "text-faint hover:text-mute"
            }`}
          >
            {o.label}
          </button>
        </Fragment>
      ))}
    </div>
  );
}

/** The section crossing the middle of the screen, if it has a link in the bar. */
function useActiveSection() {
  const [active, setActive] = useState<Id | null>(null);
  useEffect(() => {
    const seen = new Set<Id>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id as Id) : seen.delete(e.target.id as Id)));
        setActive(ids.find((id) => seen.has(id)) ?? null);
      },
      { rootMargin: "-49% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

/**
 * Hidden while reading downwards, back as soon as the reader scrolls up, always shown near the top.
 * A jump (a menu link, back to top) leaves it showing: the reader just used it.
 */
function useTucked(open: boolean) {
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let run = 0; // distance travelled in the current direction
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      last = y;
      if (y < 120 || Math.abs(d) > window.innerHeight * 0.6) {
        run = 0;
        setTucked(false);
        return;
      }
      run = Math.sign(d) === Math.sign(run) ? run + d : d;
      if (run > 32) setTucked(true);
      else if (run < -32) setTucked(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return tucked && !open;
}

export default function Header() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const tucked = useTucked(open);
  const active = useActiveSection();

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

  // The marker under the current link: one lime line that slides from link to link, measured from
  // the label itself. It fades in where it lands the first time instead of sliding in from the left.
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const shown = useRef(false);
  useLayoutEffect(() => {
    const place = () => {
      const m = marker.current;
      const label = active ? nav.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`) : null;
      if (!m) return;
      if (!label || !label.offsetWidth) {
        m.style.opacity = "0";
        shown.current = false;
        return;
      }
      m.style.transition = shown.current ? "" : "none";
      m.style.transform = `translateX(${label.offsetLeft}px) scaleX(${label.offsetWidth})`;
      m.style.opacity = "1";
      if (!shown.current) {
        void m.offsetWidth; // apply the jump before turning the transition back on
        m.style.transition = "";
        shown.current = true;
      }
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [active, lang]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-[10px] bg-ink px-4 py-3 text-small font-medium text-coal focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      {/* One black bar floating 12px under the top, its contents on the page's own edges.
          Every control is 44px with a 10px radius inside the bar's 16px (16 - 6 of padding). */}
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          tucked ? "-translate-y-[calc(100%+8px)] focus-within:translate-y-0" : ""
        }`}
      >
        <div className="wrap">
          <div className="material -mx-3 grid h-14 grid-cols-[1fr_auto] items-center rounded-2xl border border-line bg-coal/80 p-1.5 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl backdrop-saturate-150 lg:grid-cols-[1fr_auto_1fr]">
            <a
              href="#top"
              onClick={go("top")}
              className="flex min-h-11 items-center gap-3 justify-self-start rounded-[10px] px-1.5"
              aria-label="Morikage Shinji"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-ink font-display text-small font-semibold text-coal">
                MS
              </span>
              <span className="hidden text-small font-medium text-ink sm:inline">
                {lang === "ja" ? "森蔭新二" : "Morikage Shinji"}
              </span>
            </a>

            <nav ref={nav} aria-label="Primary" className="relative hidden items-center lg:flex">
              {ids.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={go(id)}
                  aria-current={active === id ? "location" : undefined}
                  className={`flex min-h-11 items-center rounded-[10px] px-3 text-small transition-colors duration-150 ${
                    active === id ? "text-ink" : "text-mute hover:text-ink"
                  }`}
                >
                  <span data-nav={id}>{t.nav[id]}</span>
                </a>
              ))}
              <span
                ref={marker}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[7px] left-0 h-[2px] w-px origin-left bg-lime opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </nav>

            <div className="flex items-center gap-1 justify-self-end">
              <LangToggle />
              <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-line md:block" />
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="hidden size-11 place-items-center rounded-[10px] text-mute transition-colors duration-150 hover:bg-coal-up hover:text-ink md:grid"
              >
                <GitHubIcon className="size-[18px]" />
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="hidden size-11 place-items-center rounded-[10px] text-mute transition-colors duration-150 hover:bg-coal-up hover:text-ink md:grid"
              >
                <LinkedInIcon className="size-4" />
              </a>
              <button
                type="button"
                className="grid size-11 place-items-center rounded-[10px] text-ink transition-colors duration-150 hover:bg-coal-up lg:hidden"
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
        </div>
      </header>

      {/* full-screen menu: fades and drops in from the bar it opens from, leaves the same way */}
      <div
        id="mobile-menu"
        className={`material fixed inset-0 z-40 bg-coal/96 backdrop-blur-xl transition-[opacity,visibility,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="wrap flex h-full flex-col justify-center pt-20">
          {ids.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={go(id)}
              aria-current={active === id ? "location" : undefined}
              className="flex min-h-16 items-center justify-between border-b border-line font-display text-display font-medium"
            >
              {t.nav[id]}
              {active === id && <span aria-hidden="true" className="size-2 rounded-full bg-lime" />}
            </a>
          ))}
          <div className="mt-8 grid grid-cols-2 gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" lang="en" className="btn btn-primary">
              <GitHubIcon className="size-[18px]" /> GitHub
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" lang="en" className="btn btn-ghost">
              <LinkedInIcon className="size-[17px]" /> LinkedIn
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
