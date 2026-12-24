// TEMPORARY: five ideas for the skills section, to compare with the original drum. Each one comes
// from the site's own world (a terminal, hardware, chrome, a developer's desk) and sets every name
// upright and large. The switch keeps its choice in localStorage. Once one is chosen, move it into
// Skills.tsx with its copy in content.ts for both languages, and delete this file.
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { skillRows, type Skill } from "../i18n/content";
import { gsap } from "../lib/smooth";
import SkillIcon from "./SkillIcon";
import { PANELS, type Tone } from "./skillPanels";

type Item = Skill & { cat: number };
const ALL: Item[] = skillRows.flatMap((row, cat) => row.map((s) => ({ ...s, cat })));
const N = ALL.length;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const pad2 = (n: number) => String(n).padStart(2, "0");
const toneOf = (name: string): Tone => PANELS.find((p) => p.name === name)?.tone ?? "ink";

export const SKILL_VARIANTS = [
  { id: "drum", n: "", label: "Original", desc: "" },
  { id: "flap", n: "1", label: "Departures", desc: "A split-flap board: each category flips, letter by letter, to its next tool" },
  { id: "led", n: "2", label: "LED sign", desc: "A dot-matrix sign that scrolls every tool past. Drag it, or hover to slow it" },
  { id: "keys", n: "3", label: "Keyboard", desc: "Custom keycaps that type out one tool at a time. Run the pointer over the keys to play" },
  { id: "reels", n: "4", label: "Slot reels", desc: "Three reels, one per category, that spin and land on a new tool. Tap a reel to spin" },
  { id: "stickers", n: "5", label: "Sticker lid", desc: "A laptop lid that keeps collecting tool stickers, peeling the oldest off as new ones go on" },
] as const;

export type SkillsVariantId = (typeof SKILL_VARIANTS)[number]["id"];
const KEY = "shin-skills-ab";

export function useSkillsVariant() {
  const [v, setV] = useState<SkillsVariantId>(() => {
    try {
      const s = localStorage.getItem(KEY);
      return (SKILL_VARIANTS.find((x) => x.id === s)?.id ?? "drum") as SkillsVariantId;
    } catch {
      return "drum";
    }
  });
  const set = (next: SkillsVariantId) => {
    setV(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  };
  return [v, set] as const;
}

export function SkillsCompareBar({ value, onChange }: { value: SkillsVariantId; onChange: (v: SkillsVariantId) => void }) {
  return (
    <div role="group" aria-label="Compare carousels" className="mt-6 flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-small text-faint">Compare</span>
      {SKILL_VARIANTS.map((v) => (
        <button
          key={v.id}
          type="button"
          aria-pressed={value === v.id}
          onClick={() => onChange(v.id)}
          className={`flex min-h-10 items-center gap-2 rounded-full border px-4 text-small transition-colors duration-150 ${
            value === v.id ? "border-ink bg-ink text-coal" : "border-line-strong text-mute hover:border-ink/40 hover:text-ink"
          }`}
        >
          {v.n && <span className="font-mono opacity-60">{v.n}</span>}
          {v.label}
        </button>
      ))}
    </div>
  );
}

export function SkillsVariant({ id, cats }: { id: SkillsVariantId; cats: string[] }) {
  return (
    <>
      <style>{LAB_CSS}</style>
      {id === "flap" && <Departures cats={cats} />}
      {id === "led" && <LedSign />}
      {id === "keys" && <Keyboard cats={cats} />}
      {id === "reels" && <Reels cats={cats} />}
      {id === "stickers" && <StickerLid />}
    </>
  );
}

const LAB_CSS = `
.flap{position:relative;flex:none;width:var(--c);height:calc(var(--c)*1.4);perspective:calc(var(--c)*8);font-family:var(--font-mono);font-weight:500;font-size:calc(var(--c)*0.92);line-height:1;color:var(--color-ink)}
.flap>span{position:absolute;left:0;right:0;height:calc(50% - 0.5px);overflow:hidden;background:linear-gradient(180deg,#261d2b,#1e1723)}
.flap>.t,.flap>.f{top:0;border-radius:calc(var(--c)*0.12) calc(var(--c)*0.12) 0 0}
.flap>.b{bottom:0;border-radius:0 0 calc(var(--c)*0.12) calc(var(--c)*0.12);background:linear-gradient(180deg,#201824,#19131d)}
.flap>.f{z-index:2;transform-origin:50% 100%;visibility:hidden;background:linear-gradient(180deg,#2c2231,#231b28)}
.flap i{position:absolute;left:0;right:0;height:calc(var(--c)*1.4);display:grid;place-items:center;font-style:normal}
.flap>.t i,.flap>.f i{top:0}
.flap>.b i{bottom:0}

.key{position:relative;flex:1 1 auto;padding-bottom:6px;border-radius:12px;background:#07040a;cursor:default}
.key-cap{position:relative;height:calc(var(--kh) - 6px);display:flex;align-items:center;justify-content:center;gap:10px;padding:0 16px;border-radius:12px;background:linear-gradient(180deg,#2d2333,#221a27);box-shadow:inset 0 1px 0 rgb(255 255 255/.09),inset 0 -2px 0 rgb(0 0 0/.3);color:var(--color-ink);font-size:15px;font-weight:500;white-space:nowrap;transition:transform 90ms ease-out,box-shadow 160ms ease-out}
@media (max-width:639px){.key-cap{gap:8px;padding:0 12px;font-size:14px}}
.key-inv{background:#8d7f88}.key-inv .key-cap{background:linear-gradient(180deg,#fff8fc,#e9dce5);color:#0e0811}
.key-lime{background:#9c4f80}.key-lime .key-cap{background:linear-gradient(180deg,#fbb6df,#f08cca);color:#0e0811}
.key.is-down .key-cap{transform:translateY(5px);box-shadow:inset 0 1px 0 rgb(255 255 255/.05)}
.key.is-lit .key-cap{box-shadow:inset 0 1px 0 rgb(255 255 255/.09),0 0 0 2px var(--color-lime),0 0 26px rgb(247 154 211/.4)}

.sticker{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%) rotate(var(--r));animation:slap 560ms cubic-bezier(.2,.9,.3,1.15) var(--d,0ms) both}
.sticker.peel{animation:peel 420ms cubic-bezier(.4,0,.6,1) both}
@keyframes slap{0%{opacity:0;transform:translate(-50%,-50%) rotate(calc(var(--r) + 16deg)) scale(1.45)}55%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r)) scale(.96)}100%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r)) scale(1)}}
@keyframes peel{0%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r))}100%{opacity:0;transform:translate(-50%,-64%) rotate(calc(var(--r) - 14deg)) scale(1.08)}}
@media (prefers-reduced-motion: reduce){.sticker,.sticker.peel{animation-duration:1ms}}
`;

/* ---------- 1 Departures: a split-flap board */

const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.+-";
const CELLS = 15;

type Cell = { t: HTMLElement; b: HTMLElement; f: HTMLElement; fi: HTMLElement; cur: string; target: string; at: number; anim?: Animation };

const FlapCells = memo(function FlapCells() {
  return (
    <div data-cells className="flex gap-[3px] sm:gap-1">
      {Array.from({ length: CELLS }, (_, i) => (
        <span key={i} className="flap">
          <span className="t">
            <i> </i>
          </span>
          <span className="b">
            <i> </i>
          </span>
          <span className="f">
            <i> </i>
          </span>
        </span>
      ))}
    </div>
  );
});

function Departures({ cats }: { cats: string[] }) {
  const board = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState([0, 0, 0]);
  const hover = useRef(false);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const still = reduced();
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]")).map((row) => ({
      led: row.querySelector<HTMLElement>("[data-led]"),
      cells: Array.from(row.querySelectorAll<HTMLElement>(".flap")).map((c): Cell => {
        const [t, b, f] = Array.from(c.children) as HTMLElement[];
        return { t: t.firstElementChild as HTMLElement, b: b.firstElementChild as HTMLElement, f, fi: f.firstElementChild as HTMLElement, cur: " ", target: " ", at: 0 };
      }),
    }));
    const pos = [-1, -1, -1];
    const due = [0, 0, 0];
    const start = performance.now();
    due.forEach((_, r) => (due[r] = start + 250 + r * 450));

    const show = (cell: Cell, ch: string) => {
      cell.t.textContent = ch;
      cell.b.textContent = ch;
      cell.cur = ch;
    };
    const step = (cell: Cell) => {
      const next = CHARSET[(CHARSET.indexOf(cell.cur) + 1) % CHARSET.length];
      cell.anim?.cancel();
      cell.b.textContent = cell.cur;
      cell.fi.textContent = cell.cur;
      cell.t.textContent = next;
      cell.f.style.visibility = "visible";
      const a = cell.f.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: 55, easing: "ease-in" });
      a.onfinish = () => {
        cell.f.style.visibility = "hidden";
        cell.b.textContent = next;
      };
      cell.anim = a;
      cell.cur = next;
    };
    const advance = (r: number, now: number) => {
      const row = skillRows[r];
      pos[r] = (pos[r] + 1) % row.length;
      const word = row[pos[r]].name.toUpperCase().padEnd(CELLS, " ").slice(0, CELLS);
      rows[r].cells.forEach((cell, i) => {
        const ch = CHARSET.includes(word[i]) ? word[i] : " ";
        cell.target = ch;
        cell.at = now + i * 32;
        if (still) show(cell, ch);
      });
      rows[r].led?.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 500, iterations: 2 });
      setIdx((cur) => cur.map((v, k) => (k === r ? pos[r] : v)));
    };

    const tick = () => {
      const now = performance.now();
      rows.forEach((row, r) => {
        if (!hover.current && now >= due[r]) {
          advance(r, now);
          due[r] = now + (still ? 6000 : 4200);
        }
        if (still) return;
        row.cells.forEach((cell) => {
          if (cell.cur !== cell.target && now >= cell.at) {
            step(cell);
            cell.at = now + 58;
          }
        });
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <div className="wrap">
      <div
        ref={board}
        aria-hidden="true"
        onMouseEnter={() => (hover.current = true)}
        onMouseLeave={() => (hover.current = false)}
        className="rounded-[20px] border border-line bg-[#0b070d] px-4 py-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_24px_48px_rgb(0_0_0/0.35)] [--c:18px] sm:px-6 sm:[--c:30px] md:[--c:36px] lg:[--c:30px] xl:[--c:44px]"
      >
        <div className="hidden grid-cols-[200px_1fr_auto] gap-6 border-b border-line py-3 font-mono text-[11px] text-faint lg:grid">
          <span>Category</span>
          <span>Now showing</span>
          <span>No.</span>
        </div>
        {skillRows.map((row, r) => {
          const s = row[idx[r]];
          return (
            <div key={r} data-row className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-0 lg:grid-cols-[200px_1fr_auto]">
              <div className="flex items-center gap-3 font-mono text-small text-mute">
                <span data-led className="size-2 shrink-0 rounded-full bg-lime shadow-[0_0_10px_rgb(247_154_211/0.6)]" />
                <span>
                  {pad2(r + 1)} {cats[r]}
                </span>
              </div>
              <div className="order-last col-span-2 lg:order-none lg:col-span-1">
                <FlapCells />
              </div>
              <div className="flex items-center gap-3">
                <SkillIcon s={s} size={32} />
                <span className="font-mono text-small text-faint tabular-nums">
                  {pad2(idx[r] + 1)}/{pad2(row.length)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 2 LED sign: a dot-matrix ticker */

// 5x7 glyphs, '#' lit
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  ".": ["..", "..", "..", "..", "..", "##", "##"],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
  "*": [".....", ".....", "..#..", ".###.", "..#..", ".....", "....."],
};

function ledColumns(text: string) {
  const cols: number[] = [];
  for (const ch of text) {
    const g = GLYPHS[ch] ?? GLYPHS[" "];
    for (let x = 0; x < g[0].length; x++) {
      let m = 0;
      for (let y = 0; y < 7; y++) if (g[y][x] === "#") m |= 1 << y;
      cols.push(m);
    }
    cols.push(0);
  }
  return cols;
}

const LED_TEXT = ALL.map((s) => s.name.toUpperCase()).join("   *   ") + "   *   ";

function dotSprite(size: number, dpr: number, lit: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(size * dpr);
  const g = c.getContext("2d")!;
  const r = c.width / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  if (lit) {
    grad.addColorStop(0, "rgba(255,240,249,1)");
    grad.addColorStop(0.2, "rgba(250,170,220,1)");
    grad.addColorStop(0.3, "rgba(247,154,211,0.55)");
    grad.addColorStop(1, "rgba(247,154,211,0)");
  } else {
    grad.addColorStop(0, "rgba(253,244,249,0.09)");
    grad.addColorStop(0.3, "rgba(253,244,249,0.06)");
    grad.addColorStop(0.32, "rgba(253,244,249,0)");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

function LedSign() {
  const box = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const c = cvs.current;
    const ctx = c?.getContext("2d");
    if (!el || !c || !ctx) return;
    const still = reduced();
    const cols = ledColumns(LED_TEXT);
    const L = cols.length;
    const ROWS = 9; // seven lit rows and a dark row above and below
    let pitch = 10;
    let W = 0;
    let H = 0;
    let vis = 0;
    let lit = dotSprite(1, 1, true);
    let off: HTMLCanvasElement = dotSprite(1, 1, false);
    let pos = 0;
    let shown = -1;
    let f = 1;
    let ft = 1;
    let vel = 0;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;

    const draw = () => {
      const start = Math.floor(pos);
      shown = start;
      ctx.clearRect(0, 0, W, H);
      const x0 = (W - vis * pitch) / 2;
      const S = pitch * 2.6;
      for (let i = 0; i < vis; i++) {
        const m = cols[mod(start + i, L)];
        for (let y = 0; y < ROWS; y++) {
          const on = y > 0 && y < 8 && (m >> (y - 1)) & 1;
          const cx = x0 + i * pitch + pitch / 2;
          const cy = y * pitch + pitch / 2;
          ctx.drawImage(on ? lit : off, cx - S / 2, cy - S / 2, S, S);
        }
      }
    };
    const layout = () => {
      // only the width matters; the canvas sets the height itself
      if (el.clientWidth === W) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      pitch = el.clientWidth >= 1024 ? 12 : el.clientWidth >= 640 ? 9 : 6;
      W = el.clientWidth;
      vis = Math.floor(W / pitch);
      H = ROWS * pitch;
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lit = dotSprite(pitch * 2.6, dpr, true);
      off = dotSprite(pitch * 2.6, dpr, false);
      draw();
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      f += (ft - f) * Math.min(1, dt * 5);
      if (!dragging) {
        if (!still) pos += 15 * f * dt;
        pos += vel * dt;
        vel *= Math.pow(0.08, dt);
      }
      if (Math.floor(pos) !== shown) draw();
    };
    gsap.ticker.add(tick);
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastT = e.timeStamp;
      vel = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const d = -(e.clientX - lastX) / pitch;
      const dtMs = Math.max(e.timeStamp - lastT, 1);
      pos += d;
      vel = vel * 0.6 + (d / dtMs) * 1000 * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      if (e.timeStamp - lastT > 80) vel = 0;
    };
    const enter = () => (ft = 0.25);
    const leave = () => (ft = 1);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div className="wrap">
      <div className="rounded-[18px] border border-line bg-[#070408] p-3 shadow-[inset_0_2px_12px_rgb(0_0_0/0.7),0_24px_48px_rgb(0_0_0/0.35)] sm:p-4">
        <div ref={box} aria-hidden="true" className="cursor-grab touch-pan-y select-none active:cursor-grabbing">
          <canvas ref={cvs} className="block w-full" />
        </div>
      </div>
    </div>
  );
}

/* ---------- 3 Keyboard: custom keycaps that type one tool at a time */

function Keyboard({ cats }: { cats: string[] }) {
  const [down, setDown] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [typed, setTyped] = useState(0);
  const hover = useRef(false);
  const seq = useRef(0);
  const upTimer = useRef<number | undefined>(undefined);

  const press = (i: number) => {
    seq.current = i;
    setDown(i);
    setShown(i);
    setTyped(reduced() ? ALL[i].name.length : 0);
    window.clearTimeout(upTimer.current);
    upTimer.current = window.setTimeout(() => setDown(null), 150);
  };
  useEffect(() => () => window.clearTimeout(upTimer.current), []);

  // type the name out, one character at a time
  useEffect(() => {
    if (typed >= ALL[shown].name.length) return;
    const id = window.setTimeout(() => setTyped((t) => t + 1), 55);
    return () => window.clearTimeout(id);
  }, [shown, typed]);

  useEffect(() => {
    if (reduced()) return;
    const id = window.setInterval(() => {
      if (!hover.current) press((seq.current + 1) % N);
    }, 2100);
    return () => window.clearInterval(id);
  }, []);

  const s = ALL[shown];
  return (
    <div className="wrap">
      <div className="flex items-center justify-between gap-4 rounded-[16px] border border-line bg-[#0b070d] px-5 py-4 md:px-7 md:py-5">
        <p aria-hidden="true" className="min-w-0 overflow-hidden font-display text-[length:clamp(30px,5.2vw,68px)] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap text-ink">
          <span className="mr-[0.35em] align-middle font-mono text-[0.42em] font-normal tracking-normal text-faint">~ $</span>
          {s.name.slice(0, typed)}
          <span className="caret ml-[0.06em] align-baseline" />
        </p>
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          <SkillIcon s={s} size={40} />
          <span className="font-mono text-small text-faint">{cats[s.cat]}</span>
        </div>
      </div>
      <div className="mt-6 [perspective:1600px]">
        <div
          aria-hidden="true"
          onMouseEnter={() => (hover.current = true)}
          onMouseLeave={() => (hover.current = false)}
          className="origin-bottom rounded-[24px] border border-line bg-[linear-gradient(180deg,#1b141f,#110c14)] p-3 shadow-[0_30px_60px_rgb(0_0_0/0.5),inset_0_1px_0_rgb(255_255_255/0.05)] [--kh:52px] sm:p-5 md:[--kh:64px] md:[transform:rotateX(16deg)]"
        >
          {skillRows.map((row, r) => (
            <div key={r} className="flex flex-wrap gap-2 sm:gap-3 [&+&]:mt-2 sm:[&+&]:mt-3">
              {row.map((t) => {
                const i = ALL.findIndex((x) => x.name === t.name);
                const tone = toneOf(t.name);
                return (
                  <div
                    key={t.name}
                    onMouseEnter={() => press(i)}
                    onClick={() => press(i)}
                    className={`key ${tone === "ink" ? "" : `key-${tone}`} ${down === i ? "is-down" : ""} ${shown === i ? "is-lit" : ""}`}
                  >
                    <span className="key-cap">
                      <SkillIcon s={t} size={22} />
                      {t.name}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 4 Slot reels: one reel per category */

const COPIES = 5;

function Reels({ cats }: { cats: string[] }) {
  const wide = () => window.matchMedia("(min-width: 768px)").matches;
  const [rowH, setRowH] = useState(() => (wide() ? 76 : 56));
  const [idx, setIdx] = useState([0, 0, 0]);
  const strips = useRef<(HTMLDivElement | null)[]>([]);
  const spinning = useRef(false);
  const hover = useRef(false);
  const S0 = (n: number) => COPIES * n - n - 2;
  const st = useRef(skillRows.map((r) => ({ n: r.length, s: S0(r.length), i: 0 })));
  const H = rowH * 3;
  const yFor = (s: number) => H / 2 - (s + 0.5) * rowH;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setRowH(mq.matches ? 76 : 56);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    st.current.forEach((r, k) => {
      const el = strips.current[k];
      if (el) gsap.set(el, { y: yFor(r.s) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowH]);

  const spin = () => {
    if (spinning.current) return;
    spinning.current = true;
    const still = reduced();
    let left = st.current.length;
    st.current.forEach((r, k) => {
      const el = strips.current[k];
      if (!el) return;
      const travel = 2 * r.n + 1;
      const target = r.s - travel;
      const done = () => {
        r.i = (r.i + travel) % r.n;
        r.s = target;
        while (r.s <= S0(r.n) - r.n) r.s += r.n;
        gsap.set(el, { y: yFor(r.s), filter: "blur(0px)" });
        setIdx((cur) => cur.map((v, j) => (j === k ? r.i : v)));
        if (--left === 0) spinning.current = false;
      };
      if (still) return done();
      const dur = 1.3 + k * 0.35;
      gsap
        .timeline({ onComplete: done })
        .to(el, { y: yFor(target), duration: dur, ease: "back.out(1.15)" }, 0)
        .fromTo(el, { filter: "blur(0px)" }, { filter: "blur(2.5px)", duration: 0.18, ease: "none" }, 0)
        .to(el, { filter: "blur(0px)", duration: dur * 0.45, ease: "power2.out" }, dur * 0.4);
    });
  };
  const spinRef = useRef(spin);
  spinRef.current = spin;
  useEffect(() => {
    const id = window.setInterval(() => !hover.current && spinRef.current(), reduced() ? 6000 : 3800);
    const els = strips.current;
    return () => {
      window.clearInterval(id);
      els.forEach((el) => el && gsap.killTweensOf(el));
    };
  }, []);

  return (
    <div className="wrap" onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)}>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        {skillRows.map((row, k) => {
          const n = row.length;
          const K0 = S0(n);
          return (
            <div key={k}>
              <div className="mb-3 flex items-baseline justify-between font-mono text-small">
                <span className="text-mute">
                  {pad2(k + 1)} {cats[k]}
                </span>
                <span className="text-faint tabular-nums">
                  {pad2(idx[k] + 1)}/{pad2(n)}
                </span>
              </div>
              <div
                aria-hidden="true"
                onClick={() => spin()}
                className="relative cursor-pointer overflow-hidden rounded-[14px] border border-line bg-coal-hi shadow-[inset_0_2px_14px_rgb(0_0_0/0.6)]"
                style={{ height: H }}
              >
                <div
                  ref={(el) => {
                    strips.current[k] = el;
                  }}
                  className="absolute inset-x-0 top-0 will-change-transform"
                >
                  {Array.from({ length: COPIES * n }, (_, j) => {
                    const s = row[mod(K0 - j, n)];
                    return (
                      <div key={j} className="flex items-center gap-3 px-4 md:gap-4 md:px-5" style={{ height: rowH }}>
                        <SkillIcon s={s} size={rowH >= 70 ? 40 : 32} />
                        <span className="font-display text-[length:clamp(22px,2.4vw,32px)] leading-none font-semibold tracking-[-0.03em] whitespace-nowrap text-ink">
                          {s.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#17111a_0%,rgb(23_17_26/0.55)_26%,transparent_40%,transparent_60%,rgb(23_17_26/0.55)_74%,#17111a_100%)]" />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 border-y border-lime/40" style={{ height: rowH }} />
                <span className="pointer-events-none absolute top-1/2 left-0 size-0 -translate-y-1/2 border-y-[7px] border-l-[9px] border-y-transparent border-l-lime" />
                <span className="pointer-events-none absolute top-1/2 right-0 size-0 -translate-y-1/2 border-y-[7px] border-r-[9px] border-y-transparent border-r-lime" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 5 Sticker lid */

const SLOTS = [
  { x: 15, y: 21, r: -8 },
  { x: 39, y: 15, r: 5 },
  { x: 64, y: 19, r: -4 },
  { x: 86, y: 25, r: 9 },
  { x: 17, y: 56, r: 6 },
  { x: 83, y: 60, r: -7 },
  { x: 17, y: 86, r: -3 },
  { x: 46, y: 82, r: 8 },
  { x: 75, y: 86, r: -10 },
];

type Placed = { id: number; slot: number; tool: number; r: number; peel?: boolean; delay?: number };

function Sticker({ s }: { s: Item }) {
  const tone = toneOf(s.name);
  const inner = tone === "inv" ? "bg-coal text-ink" : tone === "lime" ? "bg-lime text-on-lime" : "bg-white text-coal";
  const short = s.name.length <= 4;
  const logo = s.icon ? (
    <img src={`/icons/${s.icon}.svg`} alt="" draggable={false} className="size-[1.6em] shrink-0" />
  ) : (
    <span className="font-mono text-[0.8em] font-medium">Tos</span>
  );
  return (
    <div className={`bg-white p-[0.32em] shadow-[0_0.4em_1em_rgb(0_0_0/0.45)] ${short ? "rounded-[0.9em]" : "rounded-full"}`}>
      <div
        className={`flex items-center font-display leading-none font-bold tracking-[-0.02em] whitespace-nowrap ${inner} ${
          short ? "flex-col gap-[0.35em] rounded-[0.65em] px-[0.7em] py-[0.6em]" : "gap-[0.45em] rounded-full py-[0.5em] pr-[0.9em] pl-[0.55em]"
        }`}
      >
        {tone === "inv" && s.icon ? <span className="grid size-[1.9em] place-items-center rounded-full bg-white">{logo}</span> : logo}
        {s.name}
      </div>
    </div>
  );
}

function StickerLid() {
  const [placed, setPlaced] = useState<Placed[]>([]);
  const list = useRef<Placed[]>([]);
  const nextTool = useRef(0);
  const nextId = useRef(0);
  const hover = useRef(false);

  useEffect(() => {
    const still = reduced();
    const timers: number[] = [];
    list.current = [];
    nextTool.current = 0;
    const commit = (l: Placed[]) => {
      list.current = l;
      setPlaced(l);
    };
    const add = (delayFill = 0) => {
      const live = list.current.filter((p) => !p.peel);
      const used = new Set(live.map((p) => p.slot));
      const free = SLOTS.map((_, i) => i).filter((i) => !used.has(i));
      let l = list.current;
      let slot: number;
      let delay = delayFill;
      if (free.length) slot = free[0];
      else {
        const oldest = live[0];
        slot = oldest.slot;
        l = l.map((p) => (p.id === oldest.id ? { ...p, peel: true } : p));
        delay = 260;
        timers.push(window.setTimeout(() => commit(list.current.filter((p) => p.id !== oldest.id)), 450));
      }
      const r = SLOTS[slot].r + ((nextId.current * 7) % 9) - 4;
      commit([...l, { id: nextId.current++, slot, tool: nextTool.current++ % N, r, delay }]);
    };
    // the first set goes on in a quick run, then one swaps every so often
    for (let i = 0; i < SLOTS.length; i++) add(still ? 0 : 200 + i * 170);
    const id = window.setInterval(() => !hover.current && add(), still ? 6000 : 1600);
    return () => {
      window.clearInterval(id);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <div className="wrap">
      <div
        aria-hidden="true"
        onMouseEnter={() => (hover.current = true)}
        onMouseLeave={() => (hover.current = false)}
        className="relative mx-auto aspect-[16/10] w-full max-w-[920px] overflow-hidden rounded-[clamp(16px,3vw,32px)] border border-white/10 bg-[radial-gradient(120%_90%_at_28%_0%,#3b3441_0%,#25202a_45%,#19151c_100%)] shadow-[0_40px_80px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.1)] [--st:10px] sm:[--st:12px] md:[--st:15px] lg:[--st:18px]"
      >
        {/* brushed grain and the light along the top edge */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.018)_0_1px,transparent_1px_3px)]" />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-[linear-gradient(180deg,rgb(255_255_255/0.06),transparent)]" />
        {/* the mark in the middle, pressed into the metal */}
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(36px,7vw,84px)] leading-none font-bold tracking-[-0.04em] text-white/[0.06] [text-shadow:0_1px_0_rgb(255_255_255/0.08),0_-1px_0_rgb(0_0_0/0.5)]">
          MS
        </span>
        <div className="absolute inset-0 text-[length:var(--st)]">
          {placed.map((p) => (
            <div
              key={p.id}
              className={`sticker ${p.peel ? "peel" : ""}`}
              style={{ ["--x" as string]: `${SLOTS[p.slot].x}%`, ["--y" as string]: `${SLOTS[p.slot].y}%`, ["--r" as string]: `${p.r}deg`, ["--d" as string]: `${p.delay ?? 0}ms`, zIndex: p.id }}
            >
              <Sticker s={ALL[p.tool]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
