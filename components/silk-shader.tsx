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
vec3 navy = vec3(0.078,0.157,0.294);
vec3 deep = vec3(0.035,0.075,0.150);
vec3 gold = vec3(0.788,0.647,0.361);
float wave(vec2 uv, float s){
  float v = 0.0;
  v += sin(uv.x*1.6 + t*0.09*s + sin(uv.y*1.3 + t*0.07)*1.4);
  v += sin(uv.y*2.1 - t*0.06*s + sin(uv.x*0.9 - t*0.05)*1.7)*0.7;
  v += sin((uv.x+uv.y)*1.2 + t*0.05)*0.5;
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / r.xy;
  vec2 q = (gl_FragCoord.xy - 0.5*r.xy) / min(r.x, r.y) * 2.2;
  float w = wave(q, 1.0);
  float folds = smoothstep(0.55, 1.0, sin(w*1.7 + q.x*0.6)*0.5 + 0.5);
  float sheen = pow(folds, 3.0);
  vec3 col = mix(deep, navy, uv.y*0.6 + 0.35 + w*0.06);
  col = mix(col, gold * 0.9, sheen * g * (0.45 + 0.4*uv.x));
  col += navy * 0.25 * folds;
  float v = smoothstep(1.4, 0.2, length(uv - vec2(0.55,0.5)));
  col *= 0.78 + 0.22*v;
  gl_FragColor = vec4(col, 1.0);
}`;

export function SilkShader({ glow = 0.5, className = "" }: { glow?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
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
  }, [glow]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#1d3a6b_0%,#14284b_45%,#0a1730_100%)] ${className}`}
    >
      <canvas ref={ref} className="h-full w-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
