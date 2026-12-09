import { useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { ArrowIcon, GitHubIcon, PlayIcon } from "./icons";

function VideoFrame({ id, title, label }: { id: string; title: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);

  return (
    <div className="chrome-edge photo-frame relative aspect-video overflow-hidden rounded-[24px] bg-night shadow-[0_40px_100px_-30px_rgba(76,29,149,0.8)]">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full rounded-[24px]"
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
            className="h-full w-full rounded-[24px] object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 rounded-[24px] bg-[radial-gradient(circle_at_center,rgba(7,6,11,0.1),rgba(7,6,11,0.55))]" />
          <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full bg-white/95 py-2 pr-5 pl-2 text-[14px] font-medium text-void shadow-[0_20px_60px_-10px_rgba(139,92,246,0.9)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
            <span className="grid size-10 place-items-center rounded-full bg-void text-white">
              <PlayIcon className="size-4 translate-x-px" />
            </span>
            {label} · 2:59
          </span>
        </button>
      )}
    </div>
  );
}

function TicketMock() {
  const { t } = useLang();
  const h = t.projects.htprs;
  return (
    <div
      className="chrome-edge relative overflow-hidden rounded-[24px] bg-[#0f0d17] shadow-[0_40px_100px_-30px_rgba(76,29,149,0.8)]"
      role="img"
      aria-label={`HTPRS: ${h.ticket} → P2 → ${h.route}`}
    >
      <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
        <span className="size-2.5 rounded-full bg-white/30" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/10" />
        <span className="ml-3 font-mono text-[11px] text-mute">localhost:5000/helpdesk</span>
      </div>

      <div className="grid gap-5 p-5 sm:p-7">
        {/* incoming ticket */}
        <div className="rounded-xl border border-line bg-void/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-mute">#1042 · Finance</span>
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-mute">NEW</span>
          </div>
          <p className="mt-2 text-[15px] font-medium text-ink">{h.ticket}</p>
          <p className="mt-1 text-[13px] text-mute">{h.ticketBody}</p>
        </div>

        {/* pipeline */}
        <div className="relative">
          <div className="absolute top-[13px] right-6 left-6 h-px overflow-hidden bg-line">
            <span className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-plum-soft to-transparent animate-[pulse-run_3s_linear_infinite]" />
          </div>
          <ol className="relative grid grid-cols-4 gap-2">
            {h.steps.map((s, i) => (
              <li key={s} className="flex flex-col items-center gap-2 text-center">
                <span
                  className="grid size-[27px] place-items-center rounded-full border border-plum/70 bg-[#0f0d17] font-mono text-[11px] text-plum-soft animate-[step-glow_3s_ease-in-out_infinite]"
                  style={{ animationDelay: `${i * 0.75}s` }}
                >
                  ✓
                </span>
                <span className="font-mono text-[10.5px] text-mute">{s}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* AI result */}
        <div className="grid grid-cols-[auto_1fr] items-stretch gap-4">
          <div className="metal-tile grid w-[84px] place-items-center rounded-xl text-void">
            <div className="text-center">
              <div className="font-display text-[30px] leading-none font-semibold">P2</div>
              <div className="mt-1 font-mono text-[9px] tracking-widest uppercase">priority</div>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
            {h.fields.map((f) => (
              <div key={f.k} className="bg-void/80 px-3 py-2.5">
                <dt className="font-mono text-[9.5px] tracking-wider text-mute uppercase">{f.k}</dt>
                <dd className="mt-1 text-[13.5px] text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-plum/40 bg-plum/10 px-4 py-3">
          <span className="text-[14px] text-ink">{h.route}</span>
          <span className="flex gap-1.5 font-mono text-[10px]">
            {["Cyber", "HR", "Finance", "Infra"].map((d) => (
              <span
                key={d}
                className={`rounded-md px-2 py-1 ${d === "Infra" ? "bg-white text-void" : "border border-line text-mute"}`}
              >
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
    <section id="projects" aria-labelledby="projects-title" className="relative border-t border-line/60 py-[clamp(88px,12vh,140px)] outline-none">
      <div className="wrap">
        <p className="eyebrow mb-5">{p.eyebrow}</p>
        <h2 id="projects-title" className="max-w-[16ch] font-display text-[clamp(40px,5.4vw,76px)] leading-[0.98] font-semibold tracking-[-0.01em]">
          <span className="chrome-text">{p.title}</span>
        </h2>
        <p className="mt-4 max-w-[48ch] text-lg text-mute">{p.titleMute}</p>

        <div className="mt-14 space-y-24 lg:space-y-20">
          {p.items.map((item, idx) => (
            <article
              key={item.id}
              aria-labelledby={`${item.id}-title`}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                {item.video ? <VideoFrame id={item.video} title={item.name} label={p.watch} /> : <TicketMock />}
              </div>

              <div>
                <div className="flex items-center gap-3 font-mono text-[12px] tracking-[0.14em] text-mute uppercase">
                  <span className="rounded-full border border-line px-2.5 py-1 text-plum-soft">{item.code}</span>
                  SIT · {String(idx + 1).padStart(2, "0")}
                </div>
                <h3 id={`${item.id}-title`} className="mt-5 font-display text-[clamp(34px,4vw,56px)] leading-none font-semibold tracking-[-0.01em]">
                  {item.name}
                </h3>
                <p className="mt-3 text-xl text-plum-soft">{item.tagline}</p>
                <p className="mt-5 max-w-[56ch] text-[16.5px] leading-relaxed text-ink/75">{item.body}</p>

                <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-[15px] text-ink/85">
                      <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-plum" />
                      {pt}
                    </li>
                  ))}
                </ul>

                <ul className="mt-7 flex flex-wrap gap-2" aria-label="Stack">
                  {item.stack.map((s) => (
                    <li key={s} className="rounded-full border border-line bg-night px-3 py-1.5 font-mono text-[12px] text-mute">
                      {s}
                    </li>
                  ))}
                </ul>

                <a href={item.repo} target="_blank" rel="noreferrer" className="btn btn-ghost mt-8 max-sm:w-full">
                  <GitHubIcon className="size-4" />
                  {p.repo}
                  <ArrowIcon className="size-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
