import { useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { ArrowIcon, GitHubIcon, PlayIcon } from "./icons";

const FRAME_SHADOW = "shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)]";

function VideoFrame({ id, title, label }: { id: string; title: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);

  return (
    <div className={`frame photo-frame relative aspect-video overflow-hidden rounded-[20px] bg-night ${FRAME_SHADOW}`}>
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
            src={thumb}
            onLoad={(e) => {
              // YouTube serves a 120px grey placeholder when maxres is missing
              if ((e.currentTarget as HTMLImageElement).naturalWidth < 200) setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
            }}
            onError={() => setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
            alt=""
            loading="lazy"
            className="h-full w-full rounded-[20px] object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 rounded-[20px] bg-[rgb(9_8_14/0.28)]" />
          <span className="absolute top-1/2 left-1/2 flex min-h-12 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-xl whitespace-nowrap bg-ink py-2 pr-5 pl-2 text-[15px] font-medium text-void transition-[background-color,transform] duration-150 group-hover:bg-white group-active:scale-[0.97]">
            <span className="grid size-8 place-items-center rounded-lg bg-void text-ink">
              <PlayIcon className="size-4 translate-x-px" />
            </span>
            {label}
            <span className="font-mono text-[13px] text-void/60 tabular-nums">2:59</span>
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
    <div className={`rounded-[34px] border border-line-strong bg-panel p-[6px] ${FRAME_SHADOW} ${extra}`}>
      <div className="photo-frame overflow-hidden rounded-[28px] bg-void">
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
      className="group grid grid-cols-2 items-start gap-5 px-2 sm:gap-8 sm:px-8"
    >
      {phone("/projects/rc-home.png", r.home)}
      {phone("/projects/rc-coralis.png", r.building, "mt-12 sm:mt-16")}
    </a>
  );
}

/** The real HTPRS analytics page, captured from the app running locally, in a plain browser frame. */
function BrowserShot({ src, alt, url }: { src: string; alt: string; url: string }) {
  return (
    <div className={`frame overflow-hidden rounded-[20px] bg-night ${FRAME_SHADOW}`}>
      <div aria-hidden="true" className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 truncate font-mono text-[12px] text-faint">{url}</span>
      </div>
      <div className="photo-frame bg-white">
        <img src={src} alt={alt} width={1100} height={720} loading="lazy" className="block h-auto w-full" />
      </div>
    </div>
  );
}

export default function Projects() {
  const { t } = useLang();
  const p = t.projects;

  return (
    <section id="projects" aria-labelledby="projects-title" className="section relative border-t border-line outline-none">
      <div className="wrap">
        <p className="path mb-6">{p.eyebrow}</p>
        <h2 id="projects-title" className="h-section">
          {p.title}
        </h2>
        <p className="sub-section mt-4">{p.titleMute}</p>

        <div className="mt-16 space-y-24 lg:space-y-32">
          {p.items.map((item) => (
            <article key={item.id} aria-labelledby={`${item.id}-title`} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="font-mono text-[13px] text-faint">{item.code}</p>
                <h3 id={`${item.id}-title`} className="mt-4 font-display text-[clamp(32px,3.6vw,48px)] leading-none font-medium tracking-[-0.02em]">
                  {item.name}
                </h3>
                <p className="mt-3 text-[20px] leading-7 text-ink [text-wrap:balance]">{item.tagline}</p>
                <p className="mt-4 max-w-[56ch] text-[16px] leading-7 text-mute">{item.body}</p>

                <ul className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-[15px] leading-6 text-mute">
                      <span aria-hidden="true" className="mt-2.5 size-1 shrink-0 rounded-full bg-faint" />
                      {pt}
                    </li>
                  ))}
                </ul>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {item.stack.map((s) => (
                    <li key={s} className="rounded-md border border-line px-2 py-1 font-mono text-[12px] text-mute">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                {item.live ? (
                  <PhoneShots href={item.live} label={p.live} />
                ) : item.video ? (
                  <VideoFrame id={item.video} title={item.name} label={p.watch} />
                ) : (
                  <BrowserShot src="/projects/htprs-analytics.webp" alt={p.htprs} url="localhost:5000/analytics" />
                )}

                <div className={`mt-8 flex flex-wrap gap-3 max-sm:flex-col ${item.live ? "sm:px-8" : ""}`}>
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
      </div>
    </section>
  );
}
