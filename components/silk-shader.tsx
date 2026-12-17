"use client";

import { useEffect, useRef } from "react";

// A slow navy-and-gold "silk" light effect drawn on the GPU.
// - Draws one still frame for people who prefer reduced motion.
// - Pauses when off screen or when the tab is hidden, to save battery.
// - If WebGL isn't available, the CSS gradient behind it shows instead.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float t;
uniform float g;
uniform float o;
vec3 navy = vec3(0.078,0.157,0.294);
vec3 deep = vec3(0.028,0.062,0.130);
vec3 gold = vec3(0.86,0.66,0.30);
float ribbon(vec2 q, float k, float ph, float w){
  float f = q.y + 0.38*sin(q.x*1.1 + t*0.08 + ph) + 0.16*sin(q.x*2.3 - t*0.06 + ph*2.0) + k;
  float d = abs(f);
  return exp(-d*d/(w*w));
}
void main(){
  vec2 uv = gl_FragCoord.xy / r.xy;
  vec2 q = (gl_FragCoord.xy - 0.5*r.xy) / max(r.x, r.y) * 3.0;
  vec3 col = mix(deep, navy, smoothstep(-0.2, 1.1, uv.y + 0.25*uv.x));
  float soft = ribbon(q, -0.15, 0.0, 0.45) * 0.5 + ribbon(q, 0.55, 2.1, 0.35) * 0.35;
  col += vec3(0.06,0.10,0.19) * soft;
  float lines = ribbon(q, -0.15, 0.0, 0.018) + 0.7*ribbon(q, -0.05, 0.4, 0.012)
              + 0.6*ribbon(q, 0.55, 2.1, 0.014) + 0.45*ribbon(q, 0.65, 2.5, 0.010);
  float glow = ribbon(q, -0.15, 0.0, 0.12)*0.35 + ribbon(q, 0.55, 2.1, 0.10)*0.25;
  float fade = smoothstep(-0.1, 0.9, uv.x);
  float a = clamp((lines * 0.9 + glow * 0.6) * g * (0.35 + 0.65*fade), 0.0, 1.0);
  col += gold * a;
  gl_FragColor = o > 0.5 ? vec4(gold * a, a) : vec4(col, 1.0);
}`;

export function SilkShader({
  glow = 0.5,
  className = "",
  overlay = false,
}: {
  glow?: number;
  className?: string;
  /** Only the gold lines, drawn over a photo. */
  overlay?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: overlay,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uG = gl.getUniformLocation(prog, "g");
    gl.uniform1f(uG, glow);
    gl.uniform1f(gl.getUniformLocation(prog, "o"), overlay ? 1 : 0);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const start = performance.now() - 40_000;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr * 0.75));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr * 0.75));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uR, w, h);
    };
    const draw = (now: number) => {
      size();
      gl.uniform1f(uT, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = "1";
    };
    const loop = (now: number) => {
      draw(now);
      if (visible && !still && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      if (still) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) resume();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => still && draw(performance.now()));
    ro.observe(canvas);
    document.addEventListener("visibilitychange", resume);
    resume();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [glow, overlay]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${overlay ? "" : "bg-[radial-gradient(120%_90%_at_70%_20%,#1d3a6b_0%,#14284b_45%,#0a1730_100%)]"} ${className}`}
    >
      <canvas ref={ref} className="h-full w-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
