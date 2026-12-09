import { useLang } from "../i18n/LangProvider";

export default function About() {
  const { t, lang } = useLang();
  const a = t.about;

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-[clamp(88px,12vh,140px)] outline-none">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="chrome-edge photo-frame relative aspect-[4/5] self-start rounded-[28px] bg-night max-lg:order-2 max-lg:max-h-[560px] max-lg:w-full">
          <img
            src="/photos/shin-tokyo.jpg"
            alt={a.photoAlt}
            width={745}
            height={909}
            loading="lazy"
            className="h-full w-full rounded-[28px] object-cover object-[50%_20%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(180deg,rgba(7,6,11,0)_55%,rgba(7,6,11,0.75)_100%)] mix-blend-normal"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px] bg-[radial-gradient(70%_50%_at_80%_100%,rgba(139,92,246,0.45),transparent)] mix-blend-screen"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-5 left-5 font-jp text-[56px] leading-none font-bold text-white/90 [writing-mode:vertical-rl]"
          >
            森蔭
          </span>
        </div>

        <div className="flex flex-col">
          <p className="eyebrow mb-5">{a.eyebrow}</p>
          <h2 id="about-title" className="font-display text-[clamp(40px,5.4vw,76px)] leading-[0.98] font-semibold tracking-[-0.01em]">
            <span className="chrome-text">{a.title}</span>
            <span className="mt-3 block text-[0.46em] leading-tight font-medium tracking-normal text-mute">{a.titleMute}</span>
          </h2>

          <div className="mt-8 space-y-4 text-[17px] leading-relaxed text-ink/80">
            {a.body.map((p) => (
              <p key={p} className="max-w-[60ch]">
                {p}
              </p>
            ))}
          </div>

          <dl className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {a.facts.map((f) => (
              <div key={f.k} className="bg-void px-5 py-4">
                <dt className="font-mono text-[11px] tracking-[0.16em] text-plum-soft uppercase">{f.k}</dt>
                <dd className="mt-1.5 text-[15px] text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-12 mb-4 font-mono text-[12px] tracking-[0.18em] text-mute uppercase">{a.offTitle}</h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            {a.off.map((o) => (
              <li
                key={o.label}
                className="group lift relative overflow-hidden rounded-2xl border border-line bg-night p-5 hover:border-plum/60"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-plum/30 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className={`chrome-text flex h-12 items-end font-jp leading-none font-bold ${o.glyph.length > 1 ? "text-[34px]" : "text-[48px]"}`}
                >
                  {o.glyph}
                </span>
                <p className="mt-4 font-display text-lg font-medium" lang={lang}>
                  {o.label}
                </p>
                <p className="mt-1 text-sm leading-snug text-mute">{o.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
