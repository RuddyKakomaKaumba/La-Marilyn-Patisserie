/**
 * Pièces mécaniques de l'atelier, vues de dessus : engrenages, tapis,
 * rails, rivets, lampes et guirlandes. La lumière vient d'en haut à gauche :
 * toutes les ombres portent vers le bas et la droite.
 */
import React from "react";
import { random } from "remotion";

export const BRASS = "linear-gradient(135deg, #f1d79a 0%, #c79a4e 35%, #8a6326 70%, #d9b56d 100%)";
export const STEEL = "linear-gradient(135deg, #eef0f2 0%, #b9bec4 40%, #7e848b 75%, #d3d7dc 100%)";
export const SHADOW = (d = 1) => `${10 * d}px ${14 * d}px ${26 * d}px rgba(10,5,2,${0.55})`;

/* ------------------------------------------------------------ engrenage */
function gearPath(r: number, teeth: number, depth: number) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const ro = r;
    const ri = r - depth;
    const q = step / 4;
    const p = [
      [ri, a - q * 1.2],
      [ro, a - q * 0.55],
      [ro, a + q * 0.55],
      [ri, a + q * 1.2],
    ];
    p.forEach(([rr, aa]) => pts.push(`${(Math.cos(aa) * rr).toFixed(1)},${(Math.sin(aa) * rr).toFixed(1)}`));
  }
  return `M${pts.join(" L")} Z`;
}

/** Engrenage en laiton (ou acier), rayon r, tournant de `angle` degrés. */
export const Gear: React.FC<{ x: number; y: number; r: number; teeth?: number; angle: number; metal?: "brass" | "steel"; spokes?: number }> = ({
  x,
  y,
  r,
  teeth = Math.round(r / 6),
  angle,
  metal = "brass",
  spokes = 5,
}) => {
  const id = `g${Math.round(x)}-${Math.round(y)}-${r}`;
  const c = metal === "brass" ? ["#f3dca3", "#c49447", "#7a5520"] : ["#f2f4f6", "#aab0b7", "#6c7279"];
  return (
    <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`} style={{ position: "absolute", left: x - r - 20, top: y - r - 20, overflow: "visible" }}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={c[0]} />
          <stop offset="55%" stopColor={c[1]} />
          <stop offset="100%" stopColor={c[2]} />
        </radialGradient>
      </defs>
      {/* Ombre portée */}
      <path d={gearPath(r, teeth, r * 0.14)} transform={`translate(7 10) rotate(${angle})`} fill="rgba(10,5,2,0.45)" style={{ filter: "blur(4px)" }} />
      <g transform={`rotate(${angle})`}>
        <path d={gearPath(r, teeth, r * 0.14)} fill={`url(#${id})`} stroke="rgba(60,40,15,0.6)" strokeWidth={1.2} />
        <circle r={r * 0.7} fill="none" stroke="rgba(60,40,15,0.35)" strokeWidth={2} />
        {Array.from({ length: spokes }, (_, i) => {
          const a = (i / spokes) * Math.PI * 2;
          return (
            <ellipse
              key={i}
              cx={Math.cos(a) * r * 0.45}
              cy={Math.sin(a) * r * 0.45}
              rx={r * 0.16}
              ry={r * 0.11}
              transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * r * 0.45} ${Math.sin(a) * r * 0.45})`}
              fill="rgba(25,14,6,0.75)"
            />
          );
        })}
        <circle r={r * 0.17} fill={c[2]} stroke={c[0]} strokeWidth={2} />
        <circle r={r * 0.07} fill="#1a0f07" />
      </g>
      {/* Reflet fixe (la lumière ne tourne pas avec la pièce) */}
      <circle r={r * 0.95} fill="url(#none)" stroke="rgba(255,240,200,0.18)" strokeWidth={2} strokeDasharray={`${r * 0.9} ${r * 6}`} transform="rotate(-140)" />
    </svg>
  );
};

/**
 * Train d'engrenages : chaque roue engrène la précédente (sens inversé,
 * vitesse inversement proportionnelle au rayon).
 */
export const GearTrain: React.FC<{ gears: { x: number; y: number; r: number; metal?: "brass" | "steel" }[]; angle: number }> = ({ gears, angle }) => {
  let a = angle;
  return (
    <>
      {gears.map((g, i) => {
        if (i > 0) a = (-a * gears[i - 1].r) / g.r + (i % 2 ? 360 / Math.round(g.r / 6) / 2 : 0);
        return <Gear key={i} {...g} angle={a} />;
      })}
    </>
  );
};

/* ----------------------------------------------------------- tapis */

/**
 * Tapis roulant vertical : bande de caoutchouc à nervures qui défile de
 * `offset` px, rails latéraux en laiton et rouleaux aux extrémités.
 */
export const Belt: React.FC<{ x: number; top: number; bottom: number; w: number; offset: number; tone?: string }> = ({ x, top, bottom, w, offset, tone = "#2b2622" }) => {
  const h = bottom - top;
  const rib = 26;
  return (
    <div style={{ position: "absolute", left: x - w / 2 - 22, top: top - 10, width: w + 44, height: h + 20 }}>
      {/* Châssis et ombre */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "#1a120d", boxShadow: SHADOW(1.2) }} />
      {/* Bande */}
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 10,
          width: w,
          height: h,
          borderRadius: 6,
          backgroundColor: tone,
          backgroundImage: `repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 3px, rgba(0,0,0,0.25) 3px, rgba(0,0,0,0.25) 5px, rgba(0,0,0,0) 5px, rgba(0,0,0,0) ${rib}px)`,
          backgroundPosition: `0 ${offset % rib}px`,
          boxShadow: "inset 0 0 18px rgba(0,0,0,0.65)",
        }}
      />
      {/* Rails latéraux */}
      {[0, w + 30].map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l + 2, top: 4, width: 10, height: h + 12, borderRadius: 5, background: BRASS, boxShadow: "2px 3px 5px rgba(0,0,0,0.5)" }} />
      ))}
      {/* Rivets */}
      {Array.from({ length: Math.floor(h / 120) }, (_, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: 4, top: 50 + i * 120, width: 6, height: 6, borderRadius: 3, background: "#5b4320" }} />
          <div style={{ position: "absolute", left: w + 34, top: 50 + i * 120, width: 6, height: 6, borderRadius: 3, background: "#5b4320" }} />
        </React.Fragment>
      ))}
    </div>
  );
};

/** Rail de laiton horizontal (portique, grue). */
export const Rail: React.FC<{ x0: number; x1: number; y: number; t?: number }> = ({ x0, x1, y, t = 14 }) => (
  <div style={{ position: "absolute", left: x0, top: y - t / 2, width: x1 - x0, height: t, borderRadius: t / 2, background: BRASS, boxShadow: "4px 8px 12px rgba(10,5,2,0.5)" }} />
);

/** Plaque métallique rivetée (carter de machine). */
export const Plate: React.FC<{ x: number; y: number; w: number; h: number; r?: number; tone?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  w,
  h,
  r = 22,
  tone = "linear-gradient(145deg, #7c1f26 0%, #5a1219 55%, #3c0b10 100%)",
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      borderRadius: r,
      background: tone,
      boxShadow: `${SHADOW(1.4)}, inset 0 0 0 3px rgba(217,181,109,0.85), inset 0 0 0 7px rgba(40,10,10,0.6), inset 0 2px 18px rgba(255,220,180,0.15)`,
      ...style,
    }}
  >
    {[
      [14, 14],
      [w - 22, 14],
      [14, h - 22],
      [w - 22, h - 22],
    ].map(([l, t], i) => (
      <div key={i} style={{ position: "absolute", left: l, top: t, width: 8, height: 8, borderRadius: 4, background: BRASS, boxShadow: "1px 1px 2px rgba(0,0,0,0.6)" }} />
    ))}
    {children}
  </div>
);

/** Lampe vue de dessus : dôme de verre, filament, halo quand elle est allumée. */
export const Lamp: React.FC<{ x: number; y: number; r: number; on: number; color?: string }> = ({ x, y, r, on, color = "255,196,110" }) => (
  <>
    <div style={{ position: "absolute", left: x - r * 6, top: y - r * 6, width: r * 12, height: r * 12, borderRadius: "50%", background: `radial-gradient(circle, rgba(${color},${0.55 * on}) 0%, rgba(${color},${0.18 * on}) 30%, rgba(${color},0) 65%)`, pointerEvents: "none" }} />
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: on > 0.05 ? `radial-gradient(circle at 40% 38%, #fffaf0 0%, rgba(${color},1) 35%, rgba(${color},0.75) 70%, rgba(120,70,20,0.9) 100%)` : "radial-gradient(circle at 40% 38%, #8a8378 0%, #4a443c 70%, #2a2520 100%)",
        boxShadow: `0 0 ${30 * on}px rgba(${color},${on}), inset 0 0 0 3px rgba(217,181,109,0.9)`,
      }}
    />
  </>
);

const BULBS = ["255,210,140", "255,90,80", "255,236,200", "120,215,160", "255,180,80"];

/**
 * Guirlande vue de dessus : un fil qui serpente avec des ampoules qui
 * s'allument une à une (à partir de `onAt`) puis scintillent.
 */
export const Garland: React.FC<{ f: number; y: number; x0?: number; x1?: number; amp?: number; count?: number; onAt: number; stagger?: number; seed?: string }> = ({
  f,
  y,
  x0 = -40,
  x1 = 1120,
  amp = 30,
  count = 14,
  onAt,
  stagger = 4,
  seed = "gar",
}) => {
  const pts = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    return [x0 + t * (x1 - x0), y + Math.sin(t * Math.PI * 3 + 0.6) * amp];
  });
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  return (
    <>
      <svg width={1200} height={y + amp + 60} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={d} stroke="rgba(10,5,2,0.4)" strokeWidth={5} fill="none" transform="translate(8 14)" style={{ filter: "blur(3px)" }} />
        <path d={d} stroke="#22301f" strokeWidth={4} fill="none" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const bx = x0 + t * (x1 - x0);
        const by = y + Math.sin(t * Math.PI * 3 + 0.6) * amp;
        const on = Math.max(0, Math.min(1, (f - onAt - i * stagger) / 5));
        const tw = 0.8 + 0.2 * Math.sin(f / (5 + (i % 4)) + random(`${seed}${i}`) * 6);
        const c = BULBS[i % BULBS.length];
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: bx - 60, top: by - 60, width: 120, height: 120, borderRadius: "50%", background: `radial-gradient(circle, rgba(${c},${0.5 * on * tw}) 0%, rgba(${c},0) 65%)` }} />
            <div style={{ position: "absolute", left: bx - 9, top: by - 9, width: 18, height: 18, borderRadius: "50%", background: on > 0.05 ? `radial-gradient(circle at 40% 35%, #fff 0%, rgba(${c},1) 55%)` : "#5c564d", boxShadow: on > 0.05 ? `0 0 ${16 * on}px rgba(${c},${on})` : undefined }} />
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Paillettes d'or qui tombent puis se posent (traînée de la décoration lumineuse). */
export const GoldDust: React.FC<{ f: number; from: number; to: number; x: (f: number) => number; y: number; spread?: number; seed?: string }> = ({ f, from, to, x, y, spread = 120, seed = "dust" }) => {
  if (f < from) return null;
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const born = from + (i / 34) * (to - from);
        if (f < born) return null;
        const age = f - born;
        if (age > 26) return null;
        const bx = x(born) + (random(`${seed}x${i}`) - 0.5) * 40;
        const dy = (random(`${seed}y${i}`) - 0.5) * spread;
        const s = 3 + random(`${seed}s${i}`) * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: bx + (random(`${seed}d${i}`) - 0.5) * age * 2,
              top: y + dy,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#fff1c9",
              boxShadow: "0 0 10px rgba(255,215,130,0.95)",
              opacity: Math.max(0, 1 - age / 26),
            }}
          />
        );
      })}
    </>
  );
};
