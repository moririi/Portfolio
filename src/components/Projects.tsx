import { useRef, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, ScrollTrigger, scrollToY, useGSAP } from "../lib/smooth";
import { ArrowIcon, GitHubIcon, PlayIcon } from "./icons";

const FRAME_SHADOW = "shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)]";

/** A still of the demo video; the YouTube player loads only when someone presses play. */
function VideoFrame({ id, title, label, poster }: { id: string; title: string; label: string; poster: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`frame photo-frame relative aspect-video overflow-hidden rounded-[20px] bg-coal ${FRAME_SHADOW}`}>
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full rounded-[20px]"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={`${label}: ${title}`}
        >
          <img
            src={poster}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
            className="h-full w-full rounded-[20px] object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 rounded-[20px] bg-coal/28" />
          <span className="absolute top-1/2 left-1/2 flex min-h-12 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-xl whitespace-nowrap bg-ink py-2 pr-5 pl-2 text-small font-medium text-coal transition-[background-color,transform] duration-150 group-hover:bg-white group-active:scale-[0.97]">
            <span className="grid size-8 place-items-center rounded-lg bg-coal text-ink">
              <PlayIcon className="size-4 translate-x-px" />
            </span>
            {label}
            <span className="font-mono text-small text-coal/60 tabular-nums">2:59</span>
          </span>
        </button>
      )}
    </div>
  );
}

/** Two real screens of the live Rider Copilot app, set in phone frames; the pair opens the app. */
function PhoneShots({ href, label }: { href: string; label: string }) {
  const { t } = useLang();
  const r = t.projects.rider;
  const phone = (src: string, alt: string, extra = "") => (
    <div className={`rounded-[34px] border border-line-strong bg-coal p-[6px] ${FRAME_SHADOW} ${extra}`}>
      <div className="photo-frame overflow-hidden rounded-[28px] bg-coal">
        <img src={src} alt={alt} width={390} height={844} loading="lazy" className="block h-auto w-full" />
      </div>
    </div>
  );
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label}: Rider Copilot`}
      className="group grid grid-cols-2 items-start gap-5 px-2 sm:gap-8 sm:px-8 showcase:max-w-[calc((100svh-290px)*0.92+64px)]"
    >
      {phone("/projects/rc-home.png", r.home)}
      {phone("/projects/rc-coralis.png", r.building, "mt-12 sm:mt-16")}
    </a>
  );
}

/** The real HTPRS analytics page, captured from the app running locally, in a plain browser frame. */
function BrowserShot({ src, alt, url }: { src: string; alt: string; url: string }) {
  return (
    <div className={`frame overflow-hidden rounded-[20px] bg-coal ${FRAME_SHADOW}`}>
      <div aria-hidden="true" className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 truncate font-mono text-small text-faint">{url}</span>
      </div>
      <div className="photo-frame bg-white">
        <img src={src} alt={alt} width={1100} height={720} loading="lazy" className="block h-auto w-full" />
      </div>
    </div>
  );
}

/** Wide and tall enough to pin the projects as one full-screen showcase. Keep in step with the
 *  `showcase` variant in index.css. Anywhere else the projects simply stack. */
const SHOWCASE = "(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

export default function Projects() {
  const { t, lang } = useLang();
  const p = t.projects;
  const n = p.items.length;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  /** Scroll to where project i sits whole on the pinned screen. */
  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    scrollToY(st.start + ((i + 0.35) / n) * (st.end - st.start));
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(SHOWCASE, () => {
        const slides = gsap.utils.toArray<HTMLElement>("[data-slide]");
        const fills = gsap.utils.toArray<HTMLElement>("[data-fill]");
        const segs = gsap.utils.toArray<HTMLElement>("[data-seg]");
        const OPEN = "inset(-12% -12% -12% -12%)"; // wide enough to keep the frames' shadows

        gsap.set(slides.slice(1), { opacity: 0 });
        gsap.set(slides.map((s) => s.querySelector("[data-visual]")), { clipPath: OPEN });

        // one unit of scroll per project: its bar fills, then it hands over to the next
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        slides.forEach((slide, i) => {
          tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, i);
          const next = slides[i + 1];
          if (!next) return;
          const at = i + 0.6;
          tl.to(slide.querySelectorAll("[data-part]"), { y: -40, opacity: 0, duration: 0.24, stagger: 0.02, ease: "power1.in" }, at)
            .to(slide.querySelector("[data-visual]"), { clipPath: "inset(-12% -12% 112% -12%)", y: -40, duration: 0.3, ease: "power2.in" }, at)
            .set(slide, { opacity: 0 }, at + 0.3)
            .set(next, { opacity: 1 }, at + 0.2)
            .fromTo(next.querySelector("[data-visual]"), { clipPath: "inset(112% -12% -12% -12%)", y: 60 }, { clipPath: OPEN, y: 0, duration: 0.34, ease: "power2.out" }, at + 0.2)
            .fromTo(next.querySelectorAll("[data-part]"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, stagger: 0.025, ease: "power2.out" }, at + 0.24);
        });

        let active = -1;
        const setActive = (i: number) => {
          if (i === active) return;
          active = i;
          slides.forEach((s, k) => (s.style.pointerEvents = k === i ? "" : "none"));
          segs.forEach((s, k) => s.toggleAttribute("data-active", k === i));
        };
        setActive(0);

        trigger.current = ScrollTrigger.create({
          trigger: stage.current,
          start: "top top",
          end: () => `+=${innerHeight * n * 0.9}`,
          pin: true,
          scrub: 0.5,
          animation: tl,
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n + 0.25))),
        });

        // tabbing into a project that is not on screen brings it on screen
        const onFocus = (e: FocusEvent) => {
          const i = slides.indexOf((e.target as HTMLElement).closest("[data-slide]") as HTMLElement);
          if (i >= 0 && i !== active) goTo(i);
        };
        stage.current?.addEventListener("focusin", onFocus);

        return () => {
          stage.current?.removeEventListener("focusin", onFocus);
          slides.forEach((s) => (s.style.pointerEvents = ""));
          segs.forEach((s) => s.removeAttribute("data-active"));
          trigger.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="section relative bg-ground outline-none showcase:pb-0">
      <div className="wrap">
        <h2 id="projects-title" className="h-section">
          {p.title}
        </h2>
        <p className="sub-section mt-4">{p.titleMute}</p>
      </div>

      {/* Pinned, the stage centres each project between the header and the progress bar. Before the pin,
          its top margin keeps the first project about 128px under the heading at any screen height:
          the row (643px tall at most) is centred in a slot of 100svh - 192px that starts 88px down.
          Where the margin goes negative the stage overlaps the heading, so it lets clicks through. */}
      <div ref={stage} className="mt-12 lg:mt-16 showcase:pointer-events-none showcase:mt-[min(36px,calc(456px-50svh))] showcase:h-svh">
        <div className="wrap h-full">
          <div className="relative h-full">
            <div className="space-y-24 lg:space-y-32 showcase:space-y-0">
              {p.items.map((item) => (
                <article
                  key={item.id}
                  data-slide
                  aria-labelledby={`${item.id}-title`}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 showcase:pointer-events-auto showcase:absolute showcase:inset-x-0 showcase:top-[88px] showcase:bottom-[104px] showcase:content-center showcase:items-start"
                >
                  <div>
                    <h3 data-part id={`${item.id}-title`} className="font-display text-display font-medium">
                      {item.name}
                    </h3>
                    <p data-part className="mt-3 font-mono text-small text-faint">
                      {item.code}
                    </p>
                    <p data-part className="mt-6 text-title text-ink [text-wrap:balance]">
                      {item.tagline}
                    </p>
                    <p data-part className="mt-4 max-w-[56ch] text-body text-mute">
                      {item.body}
                    </p>

                    <ul data-part className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                      {item.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-3 text-small text-mute">
                          <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-plum" />
                          {pt}
                        </li>
                      ))}
                    </ul>

                    <ul data-part className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                      {item.stack.map((s) => (
                        <li key={s} className="rounded-md bg-coal px-2 py-1 font-mono text-small text-mute">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div data-visual>
                      {item.live ? (
                        <PhoneShots href={item.live} label={p.live} />
                      ) : item.video ? (
                        <div className="showcase:max-w-[calc((100svh-290px)*1.6)]">
                          <VideoFrame id={item.video} title={item.name} label={p.watch} poster="/projects/tinyboy.jpg" />
                        </div>
                      ) : (
                        <div className="showcase:max-w-[calc((100svh-320px)*1.5)]">
                          <BrowserShot src="/projects/htprs-analytics.webp" alt={p.htprs} url="localhost:5000/analytics" />
                        </div>
                      )}
                    </div>

                    <div data-part className={`mt-8 flex flex-wrap gap-3 max-sm:flex-col ${item.live ? "sm:px-8" : ""}`}>
                      {item.live && (
                        <a href={item.live} target="_blank" rel="noreferrer" className="btn btn-primary max-sm:w-full">
                          {p.live}
                          <ArrowIcon className="size-4" />
                        </a>
                      )}
                      <a href={item.repo} target="_blank" rel="noreferrer" className="btn btn-ghost max-sm:w-full">
                        <GitHubIcon className="size-[18px]" />
                        {p.repo}
                        <ArrowIcon className="size-4 text-faint" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* one segment per project; each fills as its project scrolls past, and jumps to it */}
            <nav aria-label={p.progress} className="pointer-events-auto absolute inset-x-0 bottom-8 hidden grid-cols-3 gap-4 showcase:grid">
              {p.items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  data-seg
                  onClick={() => goTo(i)}
                  className="group flex min-h-11 cursor-pointer flex-col justify-end gap-3 text-left"
                >
                  <span className="flex items-baseline gap-3 text-small text-faint transition-colors duration-200 group-hover:text-mute group-data-[active]:text-ink">
                    <span className="font-mono tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {item.name}
                  </span>
                  <span className="relative block h-[2px] overflow-hidden rounded-full bg-line-strong">
                    <span data-fill className="absolute inset-0 origin-left scale-x-0 rounded-full bg-lime" />
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
