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
          <span className="absolute top-1/2 left-1/2 flex min-h-12 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-xl bg-ink py-2 pr-5 pl-2 text-[15px] font-medium text-void transition-[background-color,transform] duration-150 group-hover:bg-white group-active:scale-[0.97]">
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

/** A still frame of HTPRS: one ticket, the four checks it passed, and where it was routed. */
function TicketMock() {
  const { t } = useLang();
  const h = t.projects.htprs;
  return (
    <div
      className={`frame relative overflow-hidden rounded-[20px] bg-night ${FRAME_SHADOW}`}
      role="img"
      aria-label={`HTPRS: ${h.ticket} → P2 → ${h.route}`}
    >
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 font-mono text-[12px] text-faint">localhost:5000/helpdesk</span>
      </div>

      <div className="grid gap-4 p-5 sm:p-6">
        <div className="rounded-xl border border-line bg-void p-4">
          <div className="flex items-center justify-between gap-3 font-mono text-[12px] text-faint">
            <span className="tabular-nums">#1042 · Finance</span>
            <span>New</span>
          </div>
          <p className="mt-2 text-[15px] font-medium text-ink">{h.ticket}</p>
          <p className="mt-1 text-[14px] text-mute">{h.ticketBody}</p>
        </div>

        <ol className="grid grid-cols-4 gap-2">
          {h.steps.map((s, i) => {
            const last = i === h.steps.length - 1;
            return (
              <li key={s} className="flex items-center gap-2 rounded-lg border border-line bg-void px-2.5 py-2">
                <span
                  aria-hidden="true"
                  className={`grid size-4 shrink-0 place-items-center rounded-full text-[10px] ${last ? "bg-plum text-void" : "bg-panel text-mute"}`}
                >
                  ✓
                </span>
                <span className="truncate text-[12px] text-mute">{s}</span>
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-[auto_1fr] items-stretch gap-3">
          <div className="grid w-20 place-items-center rounded-xl border border-line bg-void">
            <div className="text-center">
              <div className="font-display text-[28px] leading-none font-medium text-plum tabular-nums">P2</div>
              <div className="mt-1 text-[11px] text-faint">Priority</div>
            </div>
          </div>
          <dl className="grid grid-cols-3 overflow-hidden rounded-xl border border-line bg-void">
            {h.fields.map((f, i) => (
              <div key={f.k} className={`px-3 py-2.5 ${i > 0 ? "border-l border-line" : ""}`}>
                <dt className="text-[11px] text-faint">{f.k}</dt>
                <dd className="mt-1 text-[14px] text-ink tabular-nums">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3">
          <span className="text-[14px] text-ink">{h.route}</span>
          <span className="flex gap-1 font-mono text-[11px]">
            {["Cyber", "HR", "Finance", "Infra"].map((d) => (
              <span key={d} className={`rounded-md px-2 py-1 ${d === "Infra" ? "bg-ink text-void" : "text-faint"}`}>
                {d}
              </span>
            ))}
          </span>
        </div>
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
          {p.items.map((item, idx) => (
            <article key={item.id} aria-labelledby={`${item.id}-title`} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                {item.video ? <VideoFrame id={item.video} title={item.name} label={p.watch} /> : <TicketMock />}
              </div>

              <div>
                <p className="font-mono text-[13px] text-faint">{item.code} · SIT</p>
                <h3 id={`${item.id}-title`} className="mt-4 font-display text-[clamp(32px,3.6vw,48px)] leading-none font-medium tracking-[-0.02em]">
                  {item.name}
                </h3>
                <p className="mt-3 text-[20px] leading-7 text-ink">{item.tagline}</p>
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

                <a href={item.repo} target="_blank" rel="noreferrer" className="btn btn-ghost mt-8 max-sm:w-full">
                  <GitHubIcon className="size-[18px]" />
                  {p.repo}
                  <ArrowIcon className="size-4 text-faint" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
