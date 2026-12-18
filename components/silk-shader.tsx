// Fine gold "silk" lines over navy, drawn as a still SVG.
// No animation and no JavaScript, so it costs nothing on any phone or computer.

const LINES = [
  { d: "M-40 560 C 240 470, 420 300, 720 260 S 1180 330, 1480 180", w: 1.6, o: 0.9 },
  { d: "M-40 600 C 260 520, 460 340, 760 300 S 1200 380, 1480 240", w: 1, o: 0.55 },
  { d: "M-40 690 C 300 640, 520 520, 820 540 S 1220 640, 1480 560", w: 1.3, o: 0.6 },
  { d: "M-40 730 C 320 690, 560 580, 860 600 S 1240 700, 1480 640", w: 0.8, o: 0.35 },
];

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
  const strength = Math.min(Math.max(glow, 0), 1);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        overlay
          ? ""
          : "bg-[radial-gradient(120%_90%_at_75%_15%,#1f3d70_0%,#14284b_45%,#0a1730_100%)]"
      } ${className}`}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="silk-fade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#e3c27f" stopOpacity="0.15" />
            <stop offset="0.55" stopColor="#e3c27f" stopOpacity="0.9" />
            <stop offset="1" stopColor="#c9a55c" stopOpacity="0.5" />
          </linearGradient>
          <filter id="silk-glow" x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <g fill="none" stroke="url(#silk-fade)" opacity={strength}>
          <g filter="url(#silk-glow)" opacity="0.45">
            {LINES.slice(0, 3).map((l) => (
              <path key={l.d} d={l.d} strokeWidth={l.w * 4} />
            ))}
          </g>
          {LINES.map((l) => (
            <path key={l.d} d={l.d} strokeWidth={l.w} opacity={l.o} />
          ))}
        </g>
      </svg>
    </div>
  );
}
