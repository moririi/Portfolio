import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { gsap, setScrollLocked } from "../lib/smooth";
import { markIntroDone } from "../lib/intro";
import { cssColor } from "../lib/cssColor";

/**
 * Opening screen: a card of soft chrome on the page's ground. Broad swells roll slowly through
 * its surface, shading it from silver-white to navy slate, and one dark pool low on the left
 * wears a spectral rim. Its outline breathes. A terminal is typed across the top, on the
 * slate, and a frosted run bar rests along the bottom edge.
 * Run (Enter, the button or a tap on the card) prints the install, melts the card into a
 * droplet, and the droplet opens into the page.
 */

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform float uScale;   // fits the card to narrow screens
uniform float uMorph;   // 0 card -> 1 droplet
uniform float uWobble;  // liquid jiggle impulse
uniform float uZoom;    // droplet grows to open the page
uniform vec2 uTilt;     // pointer moves the reflections
uniform vec3 uBgLo;     // --intro-bg-lo, the ground at the bottom
uniform vec3 uBgHi;     // --intro-bg-hi, the ground at the top
uniform vec3 uTint;     // --blob-tint, multiplied into the metal

vec3 mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float sdRoundBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

const float CARD_W = 0.27;
const float CARD_H = 0.28;
const float DROP_R = 0.13;

float shapeD(vec2 p){
  float m = uMorph;
  vec2 b = mix(vec2(CARD_W, CARD_H), vec2(DROP_R), m) * uScale;
  float r = mix(0.07, DROP_R, m) * uScale;
  r = min(r, min(b.x, b.y));
  vec2 q = p / uZoom;
  // the outline breathes, like a liquid only just holding its shape
  float amp = (0.008 + 0.022 * uWobble + 0.004 * m) * uScale;
  q += amp * vec2(snoise(vec3(q*2.2, uTime*0.35)), snoise(vec3(q*2.2 + 9.1, uTime*0.35)));
  return sdRoundBox(q, b, r) * uZoom;
}

float heightOf(float d){
  float w = mix(0.034, DROP_R, uMorph) * uScale * uZoom;
  float t = clamp(-d / w, 0.0, 1.0);
  return sqrt(1.0 - (1.0 - t)*(1.0 - t)) * w;
}

// The studio the chrome reflects: soft and wide, white low on the left, falling away to a
// navy slate overhead and to the right, with a grey wall at the far left. Nothing in it is
// crisp, so the folds of the surface only ever shade it.
vec3 studio(vec2 q){
  float s = dot(q, vec2(0.78, 0.62));
  float v = mix(0.97, 0.3, smoothstep(-0.7, 0.75, s));
  v = mix(v, 0.2, smoothstep(-0.05, 0.6, q.y));
  v = mix(v, 0.62, smoothstep(-0.8, -1.5, q.x));
  return v * mix(vec3(0.56, 0.58, 0.86), vec3(0.98, 0.98, 1.0), smoothstep(0.2, 0.9, v));
}

// One crisp thing in the studio: a pool low on the left, drifting. A pale lip falls through
// periwinkle to a soft slate at its heart, the same cool family as the rest of the studio,
// and a fine crease runs round its edge. It is read per wavelength, each seeing it a touch
// larger or smaller, so the crease splits into a spectrum: gold on the outside, then red,
// then a cool blue against the lip.
// r: distance from the pool's centre; x: 0 red to 1 blue
vec3 pool(vec3 base, float r, float x){
  float pd = r - (0.24 + 0.019 * (x - 0.5) * 2.0);
  vec3 deep = mix(vec3(0.25, 0.27, 0.42), vec3(0.58, 0.62, 0.84), smoothstep(-0.17, -0.04, pd));
  deep = mix(deep, vec3(0.88, 0.91, 0.99), smoothstep(-0.055, -0.022, pd));
  vec3 c = mix(deep, base, smoothstep(-0.005, 0.005, pd));
  return c * (1.0 - 0.85 * exp(-pow(pd / 0.011, 2.0)));
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * uRes) / uRes.y;
  float e = 1.5 / uRes.y;

  float d  = shapeD(p);
  float dx = shapeD(p + vec2(e, 0.0));
  float dy = shapeD(p + vec2(0.0, e));
  float h  = heightOf(d);
  float hx = heightOf(dx);
  float hy = heightOf(dy);

  // the ground (silver by default) with a soft contact shadow
  vec3 bg = mix(uBgLo, uBgHi, smoothstep(0.0, 1.0, frag.y / uRes.y));
  float ds = shapeD(p + vec2(0.0, 0.045 * uScale));
  bg *= 1.0 - 0.28 * exp(-max(ds, 0.0) * 16.0 / uScale) * (1.0 - smoothstep(1.0, 3.0, uZoom));

  vec3 n = vec3(-(hx - h) / e, -(hy - h) / e, 1.0);
  // a softly domed face with one or two broad swells rolling slowly through it
  vec2 rel = p / (uScale * uZoom);
  n.xy += rel * mix(1.0, 0.4, uMorph);
  float tt = uTime * 0.07;
  vec2 wq = rel * 1.5;
  vec2 warp = vec2(snoise(vec3(wq * 0.7, tt)), snoise(vec3(wq * 0.7 + 5.2, tt)));
  // calmer behind the terminal in the top left, so the text keeps to the slate
  float calm = 1.0 - 0.5 * smoothstep(0.0, 0.14, rel.y) * smoothstep(0.12, -0.08, rel.x) * (1.0 - uMorph);
  vec2 sw = mix(0.34, 0.25, uMorph) * calm * vec2(snoise(vec3(wq + warp * 0.5, tt * 1.3)), snoise(vec3(wq + warp * 0.5 + 3.7, tt * 1.3)));
  n.xy += sw;
  n = normalize(n);
  vec2 q = n.xy * 2.0 * n.z + uTilt * 0.25;

  // the studio once, then the pool at nine wavelengths for its spectral rim. The pool is
  // held partly to the card, so the swells bend it without carrying it off the lower left.
  vec3 base = studio(q);
  vec2 pq = mix(q, rel * 2.0, mix(0.72, 0.0, uMorph));
  vec2 pc = vec2(-0.24, -0.44) + vec2(0.08 * sin(uTime * 0.11), 0.05 * cos(uTime * 0.083));
  float pr = length((pq - pc) * vec2(1.05, 0.85));
  vec3 col = vec3(0.0);
  vec3 wsum = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float x = float(i) / 8.0;
    vec3 w = exp(-pow((vec3(x) - vec3(0.12, 0.5, 0.88)) / 0.24, vec3(2.0)));
    col += pool(base, pr, x) * w;
    wsum += w;
  }
  col /= wsum;
  // the pool fades as the card melts, so the droplet is plain chrome with no stray ring in it
  col = mix(col, base, smoothstep(0.15, 0.6, uMorph));

  float fres = pow(1.0 - n.z, 3.0);
  col += fres * 0.15;
  col += pow(max(dot(n, normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 60.0) * 0.2;
  col = mix(col, col * mix(vec3(1.0), uTint * 1.05, 0.65), 0.08);

  float aa = fwidth(d) * 1.2;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  vec3 outc = mix(bg, col, inside);
  float g = fract(sin(dot(frag, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
  outc += (g - 0.5) * 0.015;
  outColor = vec4(outc, 1.0);
}`;

const CARD_W = 0.27; // keep in step with the shader
const CARD_H = 0.28;
const DROP_R = 0.13;
const COMMAND = "npx start @shin";

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "compile failed");
  return s;
}

const cardScale = () => Math.min(1, window.innerWidth / window.innerHeight / 0.72);

export default function Intro() {
  const { t } = useLang();
  const term = t.hero.terminal;
  const [show, setShow] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [glFailed, setGlFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cmd = useRef<HTMLSpanElement>(null);
  const u = useRef({ morph: 0, wobble: 0, zoom: 1, tiltX: 0, tiltY: 0 });
  const stage = useRef<"typing" | "waiting" | "running" | "done">("typing");
  const typeTl = useRef<gsap.core.Timeline | null>(null);

  // reduced motion: no intro at all
  useEffect(() => {
    if (!show) markIntroDone();
  }, [show]);

  // lock the page and keep it at the top while the intro is up
  useEffect(() => {
    if (!show) return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setScrollLocked(true);
    return () => setScrollLocked(false);
  }, [show]);

  // the card's HTML layer matches the shader's card
  useEffect(() => {
    if (!show) return;
    const size = () => {
      const s = cardScale();
      const vh = window.innerHeight;
      root.current?.style.setProperty("--cw", `${2 * CARD_W * s * vh}px`);
      root.current?.style.setProperty("--ch", `${2 * CARD_H * s * vh}px`);
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, [show]);

  // WebGL
  useEffect(() => {
    if (!show) return;
    const c = canvas.current;
    if (!c) return;
    const gl = c.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) {
      setGlFailed(true);
      return;
    }
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link failed");
    } catch (e) {
      console.warn("[Intro]", e);
      setGlFailed(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const L = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: L("uRes"), time: L("uTime"), scale: L("uScale"), morph: L("uMorph"), wobble: L("uWobble"), zoom: L("uZoom"), tilt: L("uTilt") };

    // colours come from CSS so the intro follows the palette
    gl.uniform3fv(L("uBgLo"), cssColor("--intro-bg-lo", [0.059, 0.035, 0.071]));
    gl.uniform3fv(L("uBgHi"), cssColor("--intro-bg-hi", [0.22, 0.122, 0.231]));
    gl.uniform3fv(L("uTint"), cssColor("--blob-tint", [1, 0.878, 0.957]));

    let w = 1;
    let h = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.round(c.clientWidth * dpr);
      h = Math.round(c.clientHeight * dpr);
      c.width = w;
      c.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const v = u.current;
      v.tiltX += (target.x - v.tiltX) * 0.05;
      v.tiltY += (target.y - v.tiltY) * 0.05;
      gl.uniform2f(U.res, w, h);
      gl.uniform1f(U.time, (now - start) / 1000);
      gl.uniform1f(U.scale, cardScale());
      gl.uniform1f(U.morph, v.morph);
      gl.uniform1f(U.wobble, v.wobble);
      gl.uniform1f(U.zoom, v.zoom);
      gl.uniform2f(U.tilt, v.tiltX, v.tiltY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [show]);

  // typing
  useEffect(() => {
    if (!show || !root.current) return;
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-irow]");
      const out = gsap.utils.toArray<HTMLElement>("[data-iout]");
      gsap.set([...rows, ...out], { autoAlpha: 0 });
      gsap.set("[data-ihint]", { autoAlpha: 0, y: 8 });
      const typed = { n: 0 };
      // rows: the dots, the window title, the comment, the prompt
      typeTl.current = gsap
        .timeline({ delay: 0.5, onComplete: () => (stage.current = "waiting") })
        .from(card.current, { autoAlpha: 0, duration: 0.8 })
        .to(rows.slice(0, 2), { autoAlpha: 1, duration: 0.2, stagger: 0.1 }, "-=0.2")
        .to(rows[2], { autoAlpha: 1, duration: 0.2 }, "+=0.15")
        .to(rows[3], { autoAlpha: 1, duration: 0.2 }, "+=0.2")
        .to(typed, {
          n: COMMAND.length,
          duration: COMMAND.length * 0.06,
          ease: "none",
          onUpdate: () => {
            if (cmd.current) cmd.current.textContent = COMMAND.slice(0, Math.round(typed.n));
          },
        })
        .to("[data-ihint]", { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, "+=0.3");
    }, root);
    return () => ctx.revert();
  }, [show]);

  const finish = () => {
    stage.current = "done";
    markIntroDone();
    setScrollLocked(false);
    setShow(false);
  };

  const enter = () => {
    if (stage.current === "running" || stage.current === "done") return;
    if (cmd.current) cmd.current.textContent = COMMAND;
    typeTl.current?.progress(1);
    stage.current = "running";
    const el = root.current!;
    const out = el.querySelectorAll<HTMLElement>("[data-iout]");
    const v = u.current;
    const vh = window.innerHeight;
    const tl = gsap.timeline();

    tl.to("[data-ihint]", { autoAlpha: 0, duration: 0.25 }, 0)
      .to(out, { autoAlpha: 1, duration: 0.1, stagger: 0.16 }, 0.2)
      .to(card.current, { autoAlpha: 0, filter: "blur(6px)", duration: 0.5 }, "+=0.45");

    if (glFailed) {
      tl.to(el, { autoAlpha: 0, duration: 0.7, onStart: markIntroDone, onComplete: finish });
      return;
    }

    // melt into a droplet
    tl.to(v, { wobble: 1, duration: 0.25, ease: "power2.out" }, "<")
      .to(v, { morph: 1, duration: 1.2, ease: "power3.inOut" }, "<")
      .to(v, { wobble: 0, duration: 1.4, ease: "power2.out" }, "-=0.5");

    // the droplet opens into the page
    const hole = { r: 0 };
    tl.to(v, {
      zoom: 14,
      duration: 1.3,
      ease: "expo.in",
      onUpdate: () => {
        // the opening follows the droplet's rim
        hole.r = Math.max(-2, (v.zoom - 1.15) * DROP_R * cardScale() * vh);
        el.style.setProperty("--hole", `${hole.r}px`);
      },
    }, "-=0.2")
      .add(markIntroDone, "-=0.45")
      .add(finish);
  };

  const skip = () => {
    if (stage.current === "done") return;
    stage.current = "running";
    gsap.to(root.current, { autoAlpha: 0, duration: 0.5, onStart: markIntroDone, onComplete: finish });
  };

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        enter();
      } else if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!show) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.label}
      className="fixed inset-0 z-[200] isolate overflow-hidden bg-[var(--intro-bg-hi)] text-[var(--intro-ink)]"
      style={{
        WebkitMaskImage: "radial-gradient(circle at 50% 50%, transparent var(--hole, -2px), #000 calc(var(--hole, -2px) + 1px))",
        maskImage: "radial-gradient(circle at 50% 50%, transparent var(--hole, -2px), #000 calc(var(--hole, -2px) + 1px))",
      }}
    >
      {!glFailed && <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />}

      {/* the card's HTML layer, sized to the metal card: the terminal, then the run bar */}
      <div
        ref={card}
        onClick={enter}
        className="absolute top-1/2 left-1/2 h-[var(--ch)] w-[var(--cw)] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
      >
        <div
          className={`absolute inset-0 overflow-hidden rounded-[calc(var(--cw)*0.125)] px-[calc(var(--cw)*0.09)] pt-[calc(var(--cw)*0.08)] font-mono text-[length:max(13px,calc(var(--cw)*0.033))] leading-[1.9] font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.4)] ${
            glFailed ? "bg-[linear-gradient(170deg,#3a3140_0%,#4b4453_36%,#dcd9e1_62%,#f6f4f8_100%)]" : ""
          }`}
        >
          <div data-irow className="mb-[0.5em] flex gap-[0.5em]" aria-hidden="true">
            <span className="size-[0.55em] rounded-full bg-white/45" />
            <span className="size-[0.55em] rounded-full bg-white/45" />
            <span className="size-[0.55em] rounded-full bg-white/45" />
          </div>
          <div data-irow className="text-white/75">{term.title}</div>
          <div data-irow className="text-white/75">{term.comment}</div>
          <div data-irow>
            <span className="text-white/75">~ $</span> <span ref={cmd} className="font-semibold" />
            <span className="caret ml-[0.15em]" aria-hidden="true" />
          </div>
          {term.lines.map(([k, val]) => (
            <div data-iout key={k} className="flex gap-[0.8em]">
              <span className="text-white/75">✓</span>
              <span className="w-[5em] shrink-0 text-white/75 max-sm:hidden">{k}</span>
              <span className="font-semibold">{val}</span>
            </div>
          ))}
        </div>

        <div
          data-ihint
          onClick={(e) => e.stopPropagation()}
          className="intro-bar absolute inset-x-[calc(var(--cw)*0.06)] bottom-[calc(var(--cw)*0.06)]"
        >
          <p className="pointer-coarse:hidden">
            {t.intro.press}
            <kbd className="intro-key">{t.intro.key}</kbd>
            {t.intro.toRun}
          </p>
          <p className="hidden pointer-coarse:block">{t.intro.tap}</p>
          <button type="button" autoFocus onClick={enter} className="intro-run">
            {t.intro.run} <span aria-hidden="true">↵</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={skip}
        className="absolute right-[clamp(20px,4vw,56px)] bottom-6 min-h-11 text-small text-[var(--intro-ink)]/80 transition-colors duration-150 hover:text-[var(--intro-ink)]"
      >
        {t.intro.skip}
      </button>
      <p className="absolute bottom-6 left-[clamp(20px,4vw,56px)] flex min-h-11 items-center text-small text-[var(--intro-ink)]/80">
        Morikage Shinji · <span lang="ja" className="ml-2 normal-case">森蔭新二</span>
      </p>
    </div>
  );
}
