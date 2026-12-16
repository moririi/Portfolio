import { useEffect, useRef, useState } from "react";
import { isIntroDone } from "../lib/intro";
import { cssColor, type RGB } from "../lib/cssColor";

/**
 * Full-bleed liquid-chrome background: morphing metaballs shaded as polished metal,
 * with a purple studio light and an iridescent rim. A droplet follows the pointer.
 * WebGL2 only; falls back to a still CSS rendering.
 */

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform vec2 uCenter;
uniform float uScale;
uniform vec3 uBg;   // --color-ground
uniform vec3 uGlow; // --blob-glow
uniform vec3 uTint; // --blob-tint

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

float ball(vec2 q, vec2 c, float r){ vec2 d = q - c; return r*r / (dot(d,d) + 1e-4); }

float field(vec2 p){
  float t = uTime;
  vec2 q = (p - uCenter) / uScale;
  q += 0.07 * vec2(snoise(vec3(q*1.6, t*0.16)), snoise(vec3(q*1.6 + 7.3, t*0.16)));
  float f = 0.0;
  f += ball(q, vec2( 0.16*sin(t*0.37),       0.12*cos(t*0.29)),        0.24);
  f += ball(q, vec2(-0.20*cos(t*0.31+1.7),   0.17*sin(t*0.41+0.6)),    0.19);
  f += ball(q, vec2( 0.19*sin(t*0.23+2.4),  -0.18*cos(t*0.35+1.1)),    0.17);
  f += ball(q, vec2(-0.05*cos(t*0.5+0.4),    0.26*sin(t*0.27+2.0)),    0.12);
  vec2 m = (uMouse - uCenter) / uScale;
  f += uMouseOn * ball(q, m, 0.085);
  return f;
}

float height(float f){ return sqrt(clamp(1.0 - 1.0/max(f, 1e-3), 0.0, 1.0)); }

vec3 env(vec3 r){
  float v = r.y + 0.35*r.x + 0.18*sin(3.0*r.x + uTime*0.35);
  float bands = 0.5 + 0.5*sin(v*5.0 + uTime*0.25);
  bands = pow(bands, 2.6);
  vec3 dark = vec3(0.035, 0.03, 0.06);
  vec3 lite = vec3(0.96, 0.95, 1.0);
  vec3 c = mix(dark, lite, bands);
  c += uGlow * pow(max(0.0, -r.y), 1.6) * 0.9;
  c += vec3(1.0) * pow(max(0.0, r.y), 8.0) * 0.7;
  return c;
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5*uRes) / uRes.y;
  float eps = 1.5 / uRes.y;

  float f  = field(p);
  float fx = field(p + vec2(eps, 0.0));
  float fy = field(p + vec2(0.0, eps));

  float h  = height(f);
  float hx = height(fx);
  float hy = height(fy);

  float aa = fwidth(f) * 1.2;
  float inside = smoothstep(1.0 - aa, 1.0 + aa, f);

  // background: the page's ground with a bloom of the glow colour around the metal
  float d = length(p - uCenter);
  vec3 bg = uBg;
  bg += uGlow * 0.56 * 0.16 * exp(-d * 2.8 / uScale);
  bg += uGlow * 0.12 * smoothstep(0.35, 0.98, f) * (1.0 - inside);
  float vign = smoothstep(1.4, 0.2, length(p * vec2(0.8, 1.0)));
  bg *= mix(0.6, 1.0, vign);

  vec3 n = normalize(vec3(-(hx - h) / eps * 0.22, -(hy - h) / eps * 0.22, 1.0));
  vec3 V = vec3(0.0, 0.0, -1.0);
  vec3 R = reflect(V, n);
  R.z = -R.z;
  vec3 dsp = vec3(n.xy * 0.07, 0.0);
  vec3 col;
  col.r = env(normalize(R + dsp)).r;
  col.g = env(R).g;
  col.b = env(normalize(R - dsp)).b;

  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);
  vec3 irid = 0.5 + 0.5*cos(6.2831*(fres*1.3 + vec3(0.0, 0.33, 0.67)) + uTime*0.4);
  col = mix(col, irid * 1.15, fres * 0.6);
  col *= mix(vec3(1.0), uTint * 1.06, 0.55);
  // soft specular sheen
  col += pow(max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 40.0) * 0.6;

  vec3 outc = mix(bg, col, inside);
  // fine grain to keep gradients from banding
  float g = fract(sin(dot(frag, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
  outc += (g - 0.5) * 0.018;
  outColor = vec4(outc, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log ?? "shader compile failed");
  }
  return s;
}

export default function LiquidMetal({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) {
      setFailed(true);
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
      console.warn("[LiquidMetal]", e);
      setFailed(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      mouse: gl.getUniformLocation(prog, "uMouse"),
      mouseOn: gl.getUniformLocation(prog, "uMouseOn"),
      center: gl.getUniformLocation(prog, "uCenter"),
      scale: gl.getUniformLocation(prog, "uScale"),
      bg: gl.getUniformLocation(prog, "uBg"),
      glow: gl.getUniformLocation(prog, "uGlow"),
      tint: gl.getUniformLocation(prog, "uTint"),
    };

    // colours come from CSS, so the hero follows the palette tokens
    const colors: Record<"bg" | "glow" | "tint", RGB> = {
      bg: cssColor("--color-ground", [0.11, 0.063, 0.125]),
      glow: cssColor("--blob-glow", [0.784, 0.435, 0.788]),
      tint: cssColor("--blob-tint", [1, 0.878, 0.957]),
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0, on: 0 };
    const mouse = { x: 0, y: 0, on: 0 };
    const center = { x: 0, y: 0 };
    let scale = 1;
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (rect.width > 1600 ? 0.75 : 0.9);
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      const aspect = rect.width / Math.max(rect.height, 1);
      if (aspect >= 1.1) {
        center.x = aspect * 0.12;
        center.y = -0.02;
        scale = 0.92;
      } else {
        center.x = 0;
        center.y = 0.27;
        scale = Math.min(0.72, aspect * 0.95);
      }
      if (!mouse.on) {
        mouse.x = target.x = center.x;
        mouse.y = target.y = center.y;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY > rect.bottom) return;
      target.x = (e.clientX - rect.left - rect.width / 2) / rect.height;
      target.y = -(e.clientY - rect.top - rect.height / 2) / rect.height;
      target.on = e.pointerType === "mouse" ? 1 : 0;
    };
    const onLeave = () => (target.on = 0);

    let raf = 0;
    let visible = true;
    const start = performance.now();
    let last = start;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.pow(0.0015, dt);
      mouse.x += (target.x - mouse.x) * k;
      mouse.y += (target.y - mouse.y) * k;
      mouse.on += (target.on - mouse.on) * k * 0.6;
      gl.uniform2f(u.res, w, h);
      gl.uniform1f(u.time, reduce ? 12 : (now - start) / 1000 + 12);
      gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.uniform1f(u.mouseOn, mouse.on);
      gl.uniform2f(u.center, center.x, center.y);
      gl.uniform1f(u.scale, scale);
      gl.uniform3fv(u.bg, colors.bg);
      gl.uniform3fv(u.glow, colors.glow);
      gl.uniform3fv(u.tint, colors.tint);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let drewOnce = false;
    const loop = (now: number) => {
      // one frame for the backdrop, then idle until the intro has opened the page
      if (isIntroDone() || !drewOnce) {
        draw(now);
        drewOnce = true;
      }
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible && !was && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);

    const onVis = () => {
      const was = visible;
      visible = document.visibilityState === "visible";
      if (visible && !was && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`absolute inset-0 ${className}`} aria-hidden="true">
      {/* still fallback, also the backdrop while the shader warms up */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(38% 46% at 70% 50%, #ece9f7 0%, #8d86a8 32%, #2b2540 52%, color-mix(in srgb, color-mix(in srgb, var(--blob-glow) 55%, black) 55%, transparent) 62%, transparent 78%), var(--color-ground)",
        }}
      />
      {!failed && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
