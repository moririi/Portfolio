import { useEffect, useRef } from "react";
import { useLang } from "../i18n/LangProvider";
import { skillRows, type Skill } from "../i18n/content";
import { gsap } from "../lib/smooth";

function Chip({ s, hidden }: { s: Skill; hidden?: boolean }) {
  return (
    <li aria-hidden={hidden || undefined} className="lift flex shrink-0 items-center gap-3.5 rounded-2xl border border-line bg-night/80 py-3 pr-6 pl-3 select-none hover:border-plum/60">
      <span className="metal-tile grid size-12 place-items-center rounded-xl">
        {s.icon ? (
          <img src={`/icons/${s.icon}.svg`} alt="" draggable={false} className="size-7 object-contain" />
        ) : (
          <span className="font-mono text-[11px] font-medium text-void">{s.name.split(" ").pop()?.slice(0, 3).toUpperCase()}</span>
        )}
      </span>
      <span className="font-display text-[19px] font-medium whitespace-nowrap">{s.name}</span>
    </li>
  );
}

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
    let vel = 0;
    let lastScroll = window.scrollY;
    let boost = 0;

    const wrapX = (v: number) => gsap.utils.wrap(-setW * 2, -setW, v);
    const setX = gsap.quickSetter(tr, "x", "px");

    const onResize = () => (setW = tr.scrollWidth / 4);
    const ro = new ResizeObserver(onResize);
    ro.observe(tr);

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      const sy = window.scrollY;
      boost += (Math.min(Math.abs(sy - lastScroll) * 0.6, 40) - boost) * 0.1;
      lastScroll = sy;
      factor += (factorTarget - factor) * Math.min(1, dt * 6);
      if (!dragging) {
        if (!reduce) x += dir * (speed + boost * 6) * factor * dt;
        x += vel * dt;
        vel *= Math.pow(0.04, dt);
      }
      x = wrapX(x);
      setX(x);
    };
    gsap.ticker.add(tick);

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      vel = 0;
      vp.setPointerCapture(e.pointerId);
      vp.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      x += dx;
      vel = dx * 60;
    };
    const up = () => {
      dragging = false;
      vp.style.cursor = "";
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
      className="relative cursor-grab touch-pan-y overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
    >
      <ul ref={track} className="flex w-max gap-3 pr-3 will-change-transform">
        {[0, 1, 2, 3].map((copy) =>
          items.map((s) => (
            <Chip key={`${copy}-${s.name}`} s={s} hidden={copy > 0} />
          )),
        )}
      </ul>
    </div>
  );
}

export default function Skills() {
  const { t } = useLang();
  const k = t.skills;
  const speeds = [38, 30, 44];

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-line/60 bg-[radial-gradient(50%_60%_at_0%_100%,rgba(76,29,149,0.25),transparent)] py-[clamp(88px,12vh,140px)] outline-none"
    >
      <div className="wrap">
        <p className="eyebrow mb-5">{k.eyebrow}</p>
        <h2 id="skills-title" className="font-display text-[clamp(40px,5.4vw,76px)] leading-[0.98] font-semibold tracking-[-0.01em]">
          <span className="chrome-text">{k.title}</span>
        </h2>
        <p className="mt-4 text-lg text-mute">{k.titleMute}</p>
      </div>

      <div className="mt-14 space-y-8">
        {skillRows.map((row, i) => (
          <div key={i}>
            <div className="wrap mb-3 flex items-center gap-3 font-mono text-[12px] tracking-[0.16em] text-mute uppercase">
              <span className="text-plum-soft">0{i + 1}</span>
              {k.rows[i].label}
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
              <span className="text-[10px]">{row.length}</span>
            </div>
            <Marquee items={row} dir={i % 2 === 0 ? -1 : 1} speed={speeds[i]} />
          </div>
        ))}
      </div>
    </section>
  );
}
