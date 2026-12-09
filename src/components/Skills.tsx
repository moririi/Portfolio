import { useEffect, useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { skillRows, type Skill } from "../i18n/content";
import { gsap } from "../lib/smooth";

type Kind = "full" | "half" | "vert";
type Tone = "ink" | "inv" | "plum";
type Panel = { name: string; label?: string; kind: Kind; tone?: Tone };

/**
 * The drum is set like a poster: short names stand full height, long names
 * run up the panel, a few blocks are inverted and one carries the accent.
 */
const PANELS: Panel[] = [
  { name: "Git", kind: "full" },
  { name: "TypeScript", kind: "vert" },
  { name: "JavaScript", kind: "vert" },
  { name: "React", kind: "full", tone: "inv" },
  { name: "Python", kind: "vert" },
  { name: "Flask", kind: "half" },
  { name: "Docker", kind: "vert" },
  { name: "C++", kind: "full" },
  { name: "Tailwind CSS", kind: "vert" },
  { name: "Java", kind: "full" },
  { name: "Next.js", kind: "vert", tone: "inv" },
  { name: "Vite", kind: "half", tone: "plum" },
  { name: "Arduino", kind: "vert" },
  { name: "HTML", kind: "full" },
  { name: "VS Code", kind: "vert" },
  { name: "SQLite", kind: "vert" },
  { name: "CSS", kind: "full", tone: "inv" },
  { name: "Node.js", kind: "vert" },
  { name: "Sass", kind: "half" },
  { name: "MySQL", kind: "vert" },
  { name: "GitHub", kind: "vert", tone: "inv" },
  { name: "Tricentis Tosca", label: "Tosca", kind: "vert" },
  { name: "Figma", kind: "full" },
];

// letter advance as a share of cap height: tall, narrow poster letters
const RATIO = 0.4;
// cap height of Clash Display as a share of its font size
const CAP = 0.72;
const PAD = 10;
const FOOT = 24;
const GAP = 6;

const lookup = new Map<string, { s: Skill; cat: number }>();
skillRows.forEach((row, cat) => row.forEach((s) => lookup.set(s.name, { s, cat })));

/** Width of the word area as a multiple of its height. */
function units(p: Panel) {
  const word = (p.label ?? p.name).toUpperCase();
  if (p.kind === "full") return word.length * RATIO;
  if (p.kind === "half") return word.length * RATIO * 0.56;
  return Math.min(0.45, Math.max(0.16, 1 / (word.length * RATIO)));
}

function Word({ p }: { p: Panel }) {
  const word = (p.label ?? p.name).toUpperCase();
  // the half word sits in 56% of the word area, so its box is wider for its height
  const u = (p.kind === "half" ? units(p) / 0.56 : units(p)) * 100;
  const common = {
    fontFamily: "var(--font-display)",
    fontWeight: 600,
    lengthAdjust: "spacingAndGlyphs" as const,
    fill: "currentColor",
  };
  if (p.kind === "vert") {
    return (
      <svg viewBox={`0 0 ${u} 100`} preserveAspectRatio="none" className="block h-full w-full overflow-visible">
        <text transform="rotate(-90)" x={-100} y={u} fontSize={u / CAP} textLength={100} {...common}>
          {word}
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${u} 100`} preserveAspectRatio="none" className="block h-full w-full overflow-visible">
      <text x={0} y={100} fontSize={100 / CAP} textLength={u} {...common}>
        {word}
      </text>
    </svg>
  );
}

const toneClass: Record<Tone, string> = {
  ink: "bg-night text-ink",
  inv: "bg-ink text-void",
  plum: "bg-plum text-void",
};

function Icon({ s, size }: { s: Skill; size: number }) {
  return (
    <span
      className="icon-tile grid shrink-0 place-items-center rounded-[6px]"
      style={{ width: size, height: size }}
    >
      {s.icon ? (
        <img src={`/icons/${s.icon}.svg`} alt="" draggable={false} style={{ width: size * 0.66, height: size * 0.66 }} />
      ) : (
        <span className="font-mono text-[9px] font-medium text-void">Tos</span>
      )}
    </span>
  );
}

function DrumPanel({ p, cats }: { p: Panel; cats: string[] }) {
  const hit = lookup.get(p.name);
  if (!hit) return null;
  const { s, cat } = hit;
  const tone = p.tone ?? "ink";
  const meta = tone === "ink" ? "text-faint" : "text-void/60";
  return (
    <li
      data-panel
      data-units={units(p)}
      data-kind={p.kind}
      className={`absolute top-0 left-1/2 flex h-full flex-col overflow-hidden rounded-[4px] [backface-visibility:hidden] ${toneClass[tone]}`}
      style={{ padding: PAD }}
    >
      {p.kind === "half" && (
        <div className="flex items-center justify-between gap-2">
          <Icon s={s} size={36} />
          <span className={`font-mono text-[11px] ${meta}`}>{String(cat + 1).padStart(2, "0")}</span>
        </div>
      )}
      <div data-word className={p.kind === "half" ? "mt-auto" : "flex-1"}>
        <Word p={p} />
      </div>
      {p.kind !== "half" && (
        <div className="mt-2 flex items-center justify-between gap-2" style={{ height: FOOT }}>
          <Icon s={s} size={FOOT} />
          <span data-cat className={`truncate font-mono text-[11px] ${meta}`}>
            {cats[cat]}
          </span>
        </div>
      )}
    </li>
  );
}

/**
 * A slow drum of skill names. It turns on its own, eases off under the
 * pointer and can be spun by hand: the drag tracks the pointer 1:1 at the
 * front face, and on release the drum keeps the pointer's speed and decays.
 */
function Drum({ cats }: { cats: string[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const vp = viewport.current;
    const rg = ring.current;
    if (!vp || !rg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panels = Array.from(rg.querySelectorAll<HTMLElement>("[data-panel]"));

    let R = 1000;
    const layout = () => {
      const H = rg.clientHeight;
      const wordH = H - PAD * 2 - FOOT - 8;
      // wide screens wrap the set twice, so the drum is broad and its curve stays shallow
      const used = window.innerWidth >= 768 ? panels : panels.slice(0, PANELS.length);
      panels.forEach((el) => (el.style.display = used.includes(el) ? "" : "none"));
      const widths = used.map((el) => parseFloat(el.dataset.units || "1") * wordH + PAD * 2);
      const total = widths.reduce((a, w) => a + w + GAP, 0);
      R = total / (Math.PI * 2);
      let acc = 0;
      used.forEach((el, i) => {
        const w = widths[i];
        const theta = (acc + w / 2) / R;
        acc += w + GAP;
        el.style.width = `${w}px`;
        el.style.marginLeft = `${-w / 2}px`;
        el.style.transform = `rotateY(${theta}rad) translateZ(${R}px)`;
        const half = el.dataset.kind === "half";
        const word = el.querySelector<HTMLElement>("[data-word]");
        if (word && half) word.style.height = `${wordH * 0.56}px`;
        const cat = el.querySelector<HTMLElement>("[data-cat]");
        if (cat) cat.style.display = w > 200 ? "" : "none";
      });
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(rg);
    document.fonts?.ready.then(layout);

    let rot = 0; // radians
    let factor = 1;
    let factorTarget = 1;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let vel = 0; // rad/s
    const SPEED = 0.07; // rad/s, about 90 s a turn

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      factor += (factorTarget - factor) * Math.min(1, dt * 5);
      if (!dragging) {
        if (!reduce) rot -= SPEED * factor * dt;
        rot += vel * dt;
        vel *= Math.pow(0.08, dt);
      }
      rg.style.transform = `translateZ(${-R}px) rotateY(${rot}rad)`;
    };
    gsap.ticker.add(tick);

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastT = e.timeStamp;
      vel = 0;
      vp.setPointerCapture(e.pointerId);
      vp.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const d = (e.clientX - lastX) / R;
      const dtMs = Math.max(e.timeStamp - lastT, 1);
      rot += d;
      vel = vel * 0.6 + (d / dtMs) * 1000 * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      vp.style.cursor = "";
      if (e.timeStamp - lastT > 80) vel = 0;
    };
    const enter = () => (factorTarget = 0.2);
    const leave = () => (factorTarget = 1);

    vp.addEventListener("pointerdown", down);
    vp.addEventListener("pointermove", move);
    vp.addEventListener("pointerup", up);
    vp.addEventListener("pointercancel", up);
    vp.addEventListener("mouseenter", enter);
    vp.addEventListener("mouseleave", leave);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      vp.removeEventListener("pointerdown", down);
      vp.removeEventListener("pointermove", move);
      vp.removeEventListener("pointerup", up);
      vp.removeEventListener("pointercancel", up);
      vp.removeEventListener("mouseenter", enter);
      vp.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div
      ref={viewport}
      aria-hidden="true"
      className="relative cursor-grab touch-pan-y overflow-hidden select-none [perspective:2400px]"
    >
      <ul ref={ring} className="relative mx-auto h-[200px] [transform-style:preserve-3d] md:h-[300px]">
        {[0, 1].map((copy) => PANELS.map((p) => <DrumPanel key={`${copy}-${p.name}`} p={p} cats={cats} />))}
      </ul>
      {/* the drum turns away into shadow at both sides */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#09080e_0%,rgb(9_8_14/0)_22%,rgb(9_8_14/0)_78%,#09080e_100%)]" />
    </div>
  );
}

export default function Skills() {
  const { t } = useLang();
  const k = t.skills;
  const cats = k.rows.map((r) => r.label);

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="section relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-line outline-none"
    >
      <div className="wrap">
        <p className="path mb-6">{k.eyebrow}</p>
        <h2 id="skills-title" className="h-section">
          {k.title}
        </h2>
        <p className="sub-section mt-4">{k.titleMute}</p>
      </div>

      <div className="mt-14">
        <Drum cats={cats} />
      </div>

      <div className="wrap mt-8">
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[14px] text-mute">
          {skillRows.map((row, i) => (
            <li key={i} className="flex items-baseline gap-2">
              <span className="font-mono text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {cats[i]}
              <span className="font-mono text-[12px] text-faint tabular-nums">{row.length}</span>
            </li>
          ))}
        </ul>
        {/* the drum is decorative; this is the list for screen readers */}
        <div className="sr-only">
          {skillRows.map((row, i) => (
            <ul key={i} aria-label={cats[i]}>
              {row.map((s) => (
                <li key={s.name}>{s.name}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
