import type { CSSProperties } from "react";

export type FxState = "idle" | "sending" | "sent" | "error";

const SPARKS: [number, number, number, number, string][] = [
  [-70, 64, 15, 0, "#fff"], [-35, 70, 11, 0.05, "#7ddec8"], [0, 52, 16, 0.02, "#ffe4d4"],
  [32, 66, 11, 0.08, "#fff"], [68, 62, 15, 0.03, "#7ddec8"], [110, 66, 11, 0.07, "#ffe4d4"],
  [150, 70, 15, 0.01, "#fff"], [185, 60, 10, 0.09, "#7ddec8"], [225, 72, 13, 0.04, "#ffe4d4"],
  [258, 64, 11, 0.06, "#fff"],
];

const EDGE = (() => {
  const pts: string[] = [];
  for (let y = 0; y <= 136; y += 2) {
    const x = 22 + 6 * Math.sin((2 * Math.PI * y) / 68) + 2.5 * Math.sin((4 * Math.PI * y) / 68 + 1);
    pts.push(`${x.toFixed(1)},${y}`);
  }
  const line = "M" + pts.join(" L");
  return { line, fill: line + " L0,136 L0,0 Z" };
})();

function Edge({ cls }: { cls: string }) {
  return (
    <svg className={`lg-edge ${cls}`} width="32" height="136" viewBox="0 0 32 136" aria-hidden="true">
      <path d={EDGE.fill} fill="rgba(255,255,255,.2)" />
      <path d={EDGE.line} transform="translate(-8 0)" fill="none" stroke="rgba(206,78,14,.34)" strokeWidth="2.2" strokeLinecap="round" />
      <path d={EDGE.line} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="7" strokeLinejoin="round" />
      <path d={EDGE.line} fill="none" stroke="rgba(255,255,255,.95)" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function LiquidFx() {
  return (
    <>
      <span className="lg-clip" aria-hidden="true">
        <span className="lg-liquid lg-echo"><span className="lg-body" /><Edge cls="lg-e2" /></span>
        <span className="lg-liquid lg-main"><span className="lg-body" /><Edge cls="lg-e1" /></span>
        <span className="lg-flash" />
      </span>
      <span className="lg-burst" aria-hidden="true">
        <i className="lg-rg" />
        <i className="lg-rg lg-rg2" />
        {SPARKS.map(([a, d, s, dl, c], i) => {
          const r = (a * Math.PI) / 180;
          const k = Math.cos(r) > 0 ? 0.75 : 1.15;
          const style = {
            "--dx": `${(Math.cos(r) * d * k).toFixed(1)}px`,
            "--dy": `${(Math.sin(r) * d * 0.8).toFixed(1)}px`,
            "--s": `${s}px`,
            "--dl": `${dl}s`,
            background: c,
          } as CSSProperties;
          return <i key={i} className="lg-st" style={style} />;
        })}
      </span>
    </>
  );
}

export function LiquidRing() {
  return (
    <svg className="lg-ring" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="16.5" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="3" />
      <circle className="lg-prog" cx="24" cy="24" r="16.5" fill="none" stroke="var(--lg-mint)" strokeWidth="3" strokeLinecap="round" strokeDasharray="103.7" transform="rotate(-90 24 24)" />
    </svg>
  );
}

export function LiquidCheck() {
  return (
    <svg className="lg-chk" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M15.5 24.5 21.5 30.5 32.5 18" fill="none" stroke="var(--ink)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
