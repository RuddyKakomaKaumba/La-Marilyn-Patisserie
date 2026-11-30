/**
 * Décors de Noël du film : bokeh, guirlande lumineuse, flocons, étoiles,
 * ruban, boules photo et cadres. Tout est dessiné (aucune image de stock) ;
 * les seules photographies sont les vraies créations de La Marilyn.
 */
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import photos from "../data/photos.json";
import { EASE, tween } from "../../lib/anim";
import { NOEL } from "../palette";

export type PhotoKey = keyof typeof photos;
export const photoSrc = (k: PhotoKey) => staticFile(`noel/photos/${photos[k].file}`);
export const photoBlur = (k: PhotoKey) => staticFile(`noel/photos/${k}-flou.jpg`);

/** Retombée rapide après un choc (0 → 1 → 0). */
export const hit = (f: number, at: number, len = 8) => (f < at ? 0 : Math.exp(-(f - at) / (len / 3)));

/* ------------------------------------------------------------- photos */

/**
 * Photographie d'une création, cadrée (cover : proportions respectées),
 * avec mouvement de caméra et étalonnage chaud optionnel.
 */
export const NoelPhoto: React.FC<{
  photo: PhotoKey;
  zoom?: number;
  panX?: number;
  panY?: number;
  focus?: string;
  blur?: number;
  warm?: number;
  style?: React.CSSProperties;
}> = ({ photo, zoom = 1, panX = 0, panY = 0, focus = "50% 50%", blur = 0, warm = 0, style }) => (
  <div style={{ position: "absolute", overflow: "hidden", ...style }}>
    <Img
      src={photoSrc(photo)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: focus,
        transform: `translate(${panX}%, ${panY}%) scale(${zoom})`,
        transformOrigin: focus,
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
      }}
    />
    {warm > 0 && (
      <div
        style={{
          position: "absolute",
          inset: 0,
          mixBlendMode: "soft-light",
          background: `linear-gradient(160deg, rgba(255,190,110,${0.55 * warm}) 0%, rgba(200,70,40,${0.25 * warm}) 60%, rgba(60,20,10,${0.4 * warm}) 100%)`,
        }}
      />
    )}
  </div>
);

/** Cadre de photo élégant : double filet doré, ombre profonde. */
export const GoldFrame: React.FC<{
  photo: PhotoKey;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom?: number;
  focus?: string;
  radius?: number;
  opacity?: number;
  transform?: string;
  warm?: number;
}> = ({ photo, x, y, w, h, zoom = 1, focus, radius = 18, opacity = 1, transform, warm = 0.4 }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      opacity,
      transform,
      borderRadius: radius,
      boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 0 2px ${NOEL.gold}, 0 0 0 9px rgba(20,12,8,0.55), 0 0 0 10.5px rgba(236,210,156,0.55)`,
      overflow: "hidden",
      backgroundColor: NOEL.chocolate,
    }}
  >
    <NoelPhoto photo={photo} zoom={zoom} focus={focus} warm={warm} style={{ inset: 0 }} />
  </div>
);

/* ------------------------------------------------------------ lumière */

const BOKEH_COLORS = ["255,214,150", "255,190,120", "236,120,90", "255,236,200", "140,200,150"];

/**
 * Bokeh : lumières de fête floues, sur plusieurs plans. Les plus grosses
 * (proches) bougent davantage : effet de profondeur.
 */
export const Bokeh: React.FC<{
  f: number;
  count?: number;
  seed?: string;
  opacity?: number;
  drift?: number;
  W?: number;
  H?: number;
  near?: boolean;
}> = ({ f, count = 26, seed = "bokeh", opacity = 1, drift = 0, W = 1080, H = 1920, near = false }) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    {Array.from({ length: count }, (_, i) => {
      const d = random(`${seed}-d-${i}`);
      const size = near ? 160 + d * 260 : 30 + d * 150;
      const x = random(`${seed}-x-${i}`) * W + Math.sin(f / (70 + i * 4) + i) * (10 + d * 30) - drift * (0.3 + d);
      const y = random(`${seed}-y-${i}`) * H + Math.cos(f / (90 + i * 3) + i) * (8 + d * 20);
      const c = BOKEH_COLORS[Math.floor(random(`${seed}-c-${i}`) * BOKEH_COLORS.length)];
      const flicker = 0.75 + 0.25 * Math.sin(f / (11 + (i % 5) * 3) + i * 2.3);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - size / 2,
            top: y - size / 2,
            width: size,
            height: size,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${c},${near ? 0.22 : 0.55}) 0%, rgba(${c},${near ? 0.16 : 0.35}) 55%, rgba(${c},0) 72%)`,
            boxShadow: near ? undefined : `inset 0 0 ${size * 0.08}px rgba(${c},0.35)`,
            opacity: flicker * (near ? 0.7 : 0.4 + d * 0.5),
            filter: near ? "blur(6px)" : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Lumière chaude qui balaie l'image (fuite de lumière, en mode écran). */
export const LightLeak: React.FC<{ p: number; opacity?: number; angle?: number }> = ({ p, opacity = 0.8, angle = 115 }) => (
  <AbsoluteFill
    style={{
      mixBlendMode: "screen",
      opacity,
      pointerEvents: "none",
      background: `linear-gradient(${angle}deg, rgba(255,170,80,0) ${p * 220 - 120}%, rgba(255,190,110,0.85) ${p * 220 - 80}%, rgba(255,235,190,0.95) ${p * 220 - 60}%, rgba(255,150,70,0.6) ${p * 220 - 40}%, rgba(255,150,70,0) ${p * 220}%)`,
    }}
  />
);

const BULB_COLORS = ["#ffd58a", "#ff5a4f", "#ffe9c2", "#6fd39a", "#ffb347"];

/**
 * Guirlande lumineuse : fil en chaînette, ampoules qui s'allument l'une
 * après l'autre, puis scintillent doucement.
 */
export const StringLights: React.FC<{
  f: number;
  y: number;
  sag?: number;
  count?: number;
  onAt?: number;
  stagger?: number;
  W?: number;
  seed?: string;
  bulb?: number;
}> = ({ f, y, sag = 110, count = 14, onAt = 0, stagger = 2, W = 1080, seed = "gl", bulb = 15 }) => {
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [-40 + t * (W + 80), y + sag * 4 * t * (1 - t) + Math.sin(f / 40 + t * 6) * 2];
  });
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  return (
    <>
      <svg width={W} height={y + sag + 80} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
        <path d={d} stroke="rgba(30,40,30,0.95)" strokeWidth={3} fill="none" />
        <path d={d} stroke="rgba(236,210,156,0.25)" strokeWidth={1} fill="none" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const bx = -40 + t * (W + 80);
        const by = y + sag * 4 * t * (1 - t) + Math.sin(f / 40 + t * 6) * 2 + 10;
        const on = tween(f, onAt + i * stagger, onAt + i * stagger + 6, 0, 1, EASE.out);
        const tw = 0.82 + 0.18 * Math.sin(f / (6 + (i % 4)) + i * 1.7 + random(`${seed}-${i}`) * 6);
        const c = BULB_COLORS[i % BULB_COLORS.length];
        const s = bulb;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: bx - s * 3.2,
                top: by + s * 0.6 - s * 3.2,
                width: s * 6.4,
                height: s * 6.4,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${c}aa 0%, ${c}33 35%, ${c}00 70%)`,
                opacity: on * tw,
              }}
            />
            <div style={{ position: "absolute", left: bx - s * 0.28, top: by - s * 0.4, width: s * 0.56, height: s * 0.5, borderRadius: 2, backgroundColor: "#2b3328" }} />
            <div
              style={{
                position: "absolute",
                left: bx - s * 0.42,
                top: by,
                width: s * 0.84,
                height: s * 1.25,
                borderRadius: "50% 50% 48% 48% / 40% 40% 60% 60%",
                background: on > 0.05 ? `radial-gradient(circle at 40% 35%, #fff 0%, ${c} 45%, ${c}cc 100%)` : "rgba(90,80,70,0.8)",
                boxShadow: on > 0.05 ? `0 0 ${10 * on}px ${c}` : undefined,
                opacity: 0.55 + 0.45 * Math.max(on * tw, 0),
              }}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Flocons légers, clairsemés, qui tombent en se balançant. */
export const Snow: React.FC<{ f: number; count?: number; seed?: string; opacity?: number; W?: number; H?: number }> = ({
  f,
  count = 40,
  seed = "snow",
  opacity = 0.8,
  W = 1080,
  H = 1920,
}) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    {Array.from({ length: count }, (_, i) => {
      const d = random(`${seed}-d-${i}`);
      const size = 3 + d * d * 9;
      const speed = 0.6 + d * 1.8;
      const x0 = random(`${seed}-x-${i}`) * W;
      const y0 = random(`${seed}-y-${i}`) * (H + 100);
      const y = (((y0 + f * speed) % (H + 100)) + H + 100) % (H + 100) - 50;
      const x = x0 + Math.sin(f / (30 + i * 2) + i) * (12 + d * 22);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: "50%",
            backgroundColor: "rgba(255,252,245,0.95)",
            boxShadow: "0 0 6px rgba(255,255,255,0.6)",
            filter: d > 0.75 ? "blur(1.5px)" : undefined,
            opacity: 0.45 + d * 0.5,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Étoile dorée à quatre branches. */
export const Star: React.FC<{ x: number; y: number; size: number; opacity?: number; rot?: number; color?: string }> = ({
  x,
  y,
  size,
  opacity = 1,
  rot = 0,
  color = NOEL.goldLight,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 0 ${size * 0.25}px rgba(255,220,150,0.8))` }}>
    <path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12 7.2-.9 11.1-4.8 12-12Z" fill={color} />
  </svg>
);

/** Étoiles qui scintillent à des positions fixes. */
export const Twinkles: React.FC<{ f: number; count?: number; seed?: string; area?: { x: number; y: number; w: number; h: number }; from?: number }> = ({
  f,
  count = 10,
  seed = "tw",
  area = { x: 0, y: 0, w: 1080, h: 1920 },
  from = 0,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const p = 0.5 + 0.5 * Math.sin((f - from) / (7 + (i % 4) * 2) + i * 2.1);
      const inn = tween(f, from + i * 3, from + i * 3 + 12, 0, 1);
      return (
        <Star
          key={i}
          x={area.x + random(`${seed}-x-${i}`) * area.w}
          y={area.y + random(`${seed}-y-${i}`) * area.h}
          size={(14 + random(`${seed}-s-${i}`) * 30) * (0.6 + 0.5 * p)}
          opacity={inn * (0.25 + 0.75 * p)}
          rot={f * 0.8 + i * 30}
        />
      );
    })}
  </>
);

/** Éclat d'étincelles dorées depuis un point. */
export const Burst: React.FC<{ f: number; at: number; x: number; y: number; count?: number; size?: number; seed?: string }> = ({
  f,
  at,
  x,
  y,
  count = 18,
  size = 1,
  seed = "burst",
}) => {
  const t = f - at;
  if (t < 0 || t > 34) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`${seed}-a-${i}`) * 0.6;
        const v = (160 + random(`${seed}-v-${i}`) * 220) * size;
        const p = tween(t, 0, 30, 0, 1, EASE.out);
        const s = (10 + random(`${seed}-s-${i}`) * 18) * size;
        return (
          <Star
            key={i}
            x={x + Math.cos(a) * v * p}
            y={y + Math.sin(a) * v * p + 50 * size * p * p}
            size={s}
            opacity={tween(t, 14, 34, 1, 0)}
            rot={t * 9 + i * 20}
          />
        );
      })}
    </>
  );
};

/* -------------------------------------------------------------- ruban */

/**
 * Ruban de satin rouge bordé d'or qui traverse l'écran en diagonale
 * (transition). À mi-course il couvre toute l'image : on change de scène
 * dessous. `p` va de 0 à 1.
 */
export const RibbonWipe: React.FC<{ p: number; W?: number; H?: number; angle?: number }> = ({ p, W = 1080, H = 1920, angle = -32 }) => {
  if (p <= 0 || p >= 1) return null;
  const width = 2600;
  const travel = (W + H) * 1.6;
  const off = (p - 0.5) * travel;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: W / 2 - width / 2,
          top: H / 2 - 2200,
          width,
          height: 4400,
          transform: `rotate(${angle}deg) translateX(${off}px)`,
          background: `linear-gradient(90deg,
            ${NOEL.gold} 0px, ${NOEL.goldLight} 10px, ${NOEL.gold} 22px, ${NOEL.redDeep} 24px,
            ${NOEL.red} 18%, ${NOEL.redBright} 34%, #e0525c 42%, ${NOEL.red} 52%, ${NOEL.redDeep} 70%, ${NOEL.red} 86%,
            ${NOEL.redDeep} calc(100% - 24px), ${NOEL.gold} calc(100% - 22px), ${NOEL.goldLight} calc(100% - 10px), ${NOEL.gold} 100%)`,
          boxShadow: "0 0 80px rgba(0,0,0,0.6)",
        }}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- boules photo */

const CAP = "linear-gradient(90deg, #8a6a32 0%, #f3dfae 45%, #b08944 70%, #6d5124 100%)";

/**
 * Boule de Noël photo : une création dans une sphère de verre, suspendue à
 * un ruban, qui se balance comme un pendule.
 */
export const Bauble: React.FC<{
  f: number;
  photo: PhotoKey;
  x: number;
  top: number;
  length: number;
  r: number;
  at: number;
  focus?: string;
  swing?: number;
  ribbon?: string;
}> = ({ f, photo, x, top, length, r, at, focus = "50% 50%", swing = 4, ribbon = NOEL.red }) => {
  const t = f - at;
  if (t < 0) return null;
  // Descente avec rebond, puis balancement amorti
  const drop = tween(t, 0, 22, -length - r * 2 - 300, 0, (u) => 1 - Math.pow(1 - u, 3)) + Math.sin(Math.max(0, t - 22) / 3.2) * 18 * Math.exp(-Math.max(0, t - 22) / 10);
  const angle = Math.sin(t / 26 + x) * swing * (0.6 + 0.4 * Math.exp(-t / 60)) + Math.sin(t / 9) * 2.2 * Math.exp(-t / 18);
  const L = length + drop;
  return (
    <div style={{ position: "absolute", left: x, top, width: 0, height: 0, transform: `rotate(${angle}deg)`, transformOrigin: "0 0" }}>
      {/* Ruban */}
      <div style={{ position: "absolute", left: -3, top: 0, width: 6, height: Math.max(0, L), background: `linear-gradient(90deg, ${ribbon}, #e2626b, ${ribbon})` }} />
      {/* Attache dorée */}
      <div style={{ position: "absolute", left: -r * 0.22, top: L - 4, width: r * 0.44, height: r * 0.26, borderRadius: 4, background: CAP, boxShadow: "0 2px 6px rgba(0,0,0,0.4)" }} />
      {/* Sphère */}
      <div
        style={{
          position: "absolute",
          left: -r,
          top: L + r * 0.18,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 0 3px ${NOEL.gold}, 0 0 0 7px rgba(236,210,156,0.35)`,
        }}
      >
        <NoelPhoto photo={photo} zoom={1.15} focus={focus} warm={0.35} style={{ inset: 0 }} />
        {/* Reflets du verre */}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 18%, rgba(255,255,255,0) 32%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(20,8,4,0.45) 100%)" }} />
      </div>
    </div>
  );
};
