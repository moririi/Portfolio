import { useEffect, useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { skillRows, type Skill } from "../i18n/content";
import { gsap } from "../lib/smooth";

function Chip({ s, hidden }: { s: Skill; hidden?: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      className="card-link flex shrink-0 items-center gap-3 rounded-2xl border border-line bg-night py-2 pr-5 pl-2 select-none"
    >
      <span className="icon-tile grid size-11 place-items-center rounded-[10px]">
        {s.icon ? (
          <img src={`/icons/${s.icon}.svg`} alt="" draggable={false} className="size-6 object-contain" />
        ) : (
          <span className="font-mono text-[11px] font-medium text-void">{s.name.split(" ").pop()?.slice(0, 3)}</span>
        )}
      </span>
      <span className="text-[17px] font-medium whitespace-nowrap text-ink">{s.name}</span>
    </li>
  );
}

/**
 * A row that drifts on its own, slows under the pointer, and can be grabbed.
 * The drag follows the pointer 1:1 from where it was grabbed, and on release
 * the row keeps the pointer's velocity and decays, so there is no seam.
 */
function Marquee({ items, dir, speed = 40 }: { items: Skill[]; dir: 1 | -1; speed?: number }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (!vp || !tr) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let setW = tr.scrollWidth / 4;
    let x = dir === 1 ? -setW : 0;
    let factor = 1;
    let factorTarget = 1;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let vel = 0; // px/s

    const wrapX = (v: number) => gsap.utils.wrap(-setW * 2, -setW, v);
    const setX = gsap.quickSetter(tr, "x", "px");

    const ro = new ResizeObserver(() => (setW = tr.scrollWidth / 4));
    ro.observe(tr);

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      factor += (factorTarget - factor) * Math.min(1, dt * 6);
      if (!dragging) {
        if (!reduce) x += dir * speed * factor * dt;
        x += vel * dt;
        vel *= Math.pow(0.05, dt); // momentum decays like a flick
      }
      x = wrapX(x);
      setX(x);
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
      const dx = e.clientX - lastX;
      const dtMs = Math.max(e.timeStamp - lastT, 1);
      x += dx;
      // smoothed velocity from recent moves, for the hand-off on release
      vel = vel * 0.6 + (dx / dtMs) * 1000 * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      vp.style.cursor = "";
      // a pause before release means no throw
      if (e.timeStamp - lastT > 80) vel = 0;
    };
    const enter = () => (factorTarget = 0.15);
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
  }, [dir, speed]);

  return (
    <div
      ref={viewport}
      className="relative cursor-grab touch-pan-y overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
    >
      <ul ref={track} className="flex w-max gap-3 pr-3">
        {[0, 1, 2, 3].map((copy) => items.map((s) => <Chip key={`${copy}-${s.name}`} s={s} hidden={copy > 0} />))}
      </ul>
    </div>
  );
}

export default function Skills() {
  const { t } = useLang();
  const k = t.skills;
  const speeds = [36, 28, 40];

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

      <div className="mt-16 space-y-8">
        {skillRows.map((row, i) => (
          <div key={i}>
            <div className="wrap mb-3 flex items-center gap-3 text-[14px] text-mute">
              {k.rows[i].label}
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
              <span className="font-mono text-[12px] text-faint tabular-nums">{row.length}</span>
            </div>
            <Marquee items={row} dir={i % 2 === 0 ? -1 : 1} speed={speeds[i]} />
          </div>
        ))}
      </div>
    </section>
  );
}
