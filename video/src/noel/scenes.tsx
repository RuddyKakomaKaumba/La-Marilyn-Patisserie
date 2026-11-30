/**
 * Film de Noël 2026 : les cinq séquences. Chaque scène lit l'image globale
 * `f` et ne s'affiche que dans sa fenêtre (les fenêtres se chevauchent de
 * quelques images : ce sont les transitions).
 */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Logo } from "../components/Logo";
import { SANS, SERIF } from "../fonts";
import { EASE, tween } from "../lib/anim";
import { NOEL } from "./palette";
import { useLayout } from "./layout";
import { BAR as BAR_LEN, BEAT, FINAL_HIT, SEQ } from "./timeline";
import {
  Bauble,
  Bokeh,
  Burst,
  GoldFrame,
  LightLeak,
  NoelPhoto,
  PhotoKey,
  RibbonWipe,
  Snow,
  Star,
  StringLights,
  Twinkles,
  hit,
} from "./components/Festive";

/** Montrer la version festive du site au moment de l'appel final. */
export const SHOW_FESTIVE_SITE = true;

const win = (f: number, a: number, b: number) => f >= a && f < b;

/* ------------------------------------------------------- typographie */

/** Texte doré (dégradé champagne → or), avec un reflet qui le traverse. */
const GoldText: React.FC<{ children: React.ReactNode; size: number; shine?: number; spacing?: string; italic?: boolean; weight?: number; style?: React.CSSProperties }> = ({
  children,
  size,
  shine = -1,
  spacing = "0.04em",
  italic,
  weight = 300,
  style,
}) => (
  <div
    style={{
      fontFamily: SERIF,
      fontWeight: weight,
      fontStyle: italic ? "italic" : "normal",
      fontSize: size,
      lineHeight: 1.04,
      letterSpacing: spacing,
      whiteSpace: "nowrap",
      color: "transparent",
      backgroundImage: `linear-gradient(110deg, ${NOEL.gold} 0%, ${NOEL.champagne} 30%, ${NOEL.gold} 55%, #a8803f 100%)${
        shine >= 0
          ? `, linear-gradient(110deg, rgba(255,255,255,0) ${shine * 160 - 40}%, rgba(255,250,235,0.95) ${shine * 160 - 25}%, rgba(255,255,255,0) ${shine * 160 - 10}%)`
          : ""
      }`,
      backgroundBlendMode: "screen",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.55))",
      // Marge pour les accents des capitales (le dégradé ne peint que la boîte)
      padding: "0.2em 0.04em 0.12em",
      margin: "-0.2em -0.04em -0.12em",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Petit surtitre en capitales, encadré d'étoiles. */
const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; size?: number; opacity?: number }> = ({ children, color = NOEL.goldLight, size = 28, opacity = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, opacity, fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "0.3em", color, whiteSpace: "nowrap" }}>
    <span style={{ fontSize: size * 0.8 }}>✦</span>
    <span style={{ marginRight: "-0.3em" }}>{children}</span>
    <span style={{ fontSize: size * 0.8 }}>✦</span>
  </div>
);

/** Lettres qui apparaissent une à une, en fondu et au net. */
const Letters: React.FC<{ text: string; f: number; at: number; stagger?: number; render: (s: string) => React.ReactNode }> = ({ text, f, at, stagger = 2, render }) => (
  <div style={{ display: "flex" }}>
    {[...text].map((ch, i) => {
      const p = tween(f, at + i * stagger, at + i * stagger + 14, 0, 1, EASE.out);
      return (
        <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined, whiteSpace: "pre" }}>
          {render(ch === " " ? "\u00a0" : ch)}
        </span>
      );
    })}
  </div>
);

/** Fondu sombre sous la bande des sous-titres. */
const BottomShade: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, opacity, background: "linear-gradient(to top, rgba(20,12,8,0.92) 0%, rgba(20,12,8,0.55) 45%, rgba(20,12,8,0) 100%)", pointerEvents: "none" }} />
);

const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.65 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(20,12,8,0) 45%, rgba(20,12,8,${strength}) 100%)`, pointerEvents: "none" }} />
);

/* ------------------------------------------------------------------ */
/* 1. Décembre est là                                                  */
/* ------------------------------------------------------------------ */
export const S1Decembre: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  if (!win(f, 0, SEQ.decembre.to + 14)) return null;
  // Une lumière chaude se pose sur la création et l'éclaire peu à peu
  const light = tween(f, 4, 64, 0, 1, EASE.inOut);
  const R = 10 + light * 130;
  const push = tween(f, 0, SEQ.decembre.to + 14, 1.22, 1.06, EASE.linear) + tween(f, 160, 194, 0, 0.18, EASE.in);
  const leak = tween(f, 164, 196, 0, 1, EASE.inOut);
  return (
    <AbsoluteFill style={{ backgroundColor: NOEL.ink }}>
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(circle at 42% 58%, #000 ${R}%, transparent ${R + 34}%)`,
          maskImage: `radial-gradient(circle at 42% 58%, #000 ${R}%, transparent ${R + 34}%)`,
          filter: `brightness(${0.35 + light * 0.75}) saturate(${0.8 + light * 0.3})`,
        }}
      >
        <NoelPhoto photo="velvet" zoom={push} focus="52% 66%" warm={0.55} style={{ inset: 0 }} />
      </AbsoluteFill>
      <Vignette strength={0.75} />
      {/* Voile sombre derrière le titre */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1100, background: "linear-gradient(to bottom, rgba(20,12,8,0.9) 0%, rgba(20,12,8,0.72) 45%, rgba(20,12,8,0) 100%)", opacity: tween(f, 20, 50, 0, 1) }} />
      {/* Lumières de fête : au loin, puis au premier plan */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: tween(f, 10, 50, 0, 0.9) }}>
        <Bokeh f={f} seed="s1-far" count={22} W={L.W} H={L.H} />
      </AbsoluteFill>
      <StringLights f={f} y={120} sag={150} count={13} onAt={16} stagger={3} W={L.W} />
      <Snow f={f} count={34} seed="s1" opacity={tween(f, 24, 70, 0, 0.75)} W={L.W} H={L.H} />
      <AbsoluteFill style={{ opacity: tween(f, 30, 80, 0, 0.8) }}>
        <Bokeh f={f} seed="s1-near" count={5} near W={L.W} H={L.H} />
      </AbsoluteFill>
      {/* DÉCEMBRE EST LÀ */}
      <div style={{ position: "absolute", left: 0, top: 470, width: L.W, display: "flex", flexDirection: "column", alignItems: "center", opacity: tween(f, 150, 172, 1, 0) }}>
        <Letters text="DÉCEMBRE" f={f} at={26} stagger={2} render={(ch) => <GoldText size={128} spacing="0.1em" shine={tween(f, 50, 96, 0, 1)}>{ch}</GoldText>} />
        <div style={{ height: 10 }} />
        <Letters text="est là" f={f} at={44} stagger={3} render={(ch) => <GoldText size={112} italic spacing="0.01em" shine={tween(f, 60, 104, 0, 1)}>{ch}</GoldText>} />
        <div style={{ marginTop: 26, opacity: tween(f, 62, 80, 0, 1) }}>
          <Star x={0} y={0} size={34} rot={f} />
        </div>
      </div>
      <BottomShade />
      <LightLeak p={leak} opacity={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Le plaisir de partager                                           */
/* ------------------------------------------------------------------ */
type Shot = { photo: PhotoKey; focus: string; z: [number, number]; pan?: [number, number]; lights?: boolean };
const SHOTS: Shot[] = [
  { photo: "mini-cupcakes", focus: "55% 45%", z: [1.4, 1.18] },
  { photo: "moelleux", focus: "52% 38%", z: [1.3, 1.22], pan: [-3, 3] },
  { photo: "buffet", focus: "45% 70%", z: [1.08, 1.22], lights: true },
  { photo: "ecrin-garni", focus: "50% 64%", z: [1.3, 1.12] },
];

export const S2Partage: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const from = SEQ.partage.from;
  if (!win(f, from - 16, SEQ.partage.to + 12)) return null;
  const i = Math.max(0, Math.min(SHOTS.length - 1, Math.floor((f - from) / BAR_LEN)));
  return (
    <AbsoluteFill style={{ backgroundColor: NOEL.ink, opacity: tween(f, from - 16, from - 2, 0, 1) }}>
      {SHOTS.map((s, k) => {
        const a = from + k * BAR_LEN;
        if (f < a - 12 || f > a + BAR_LEN + 12) return null;
        const t = (f - a) / BAR_LEN;
        const z = s.z[0] + (s.z[1] - s.z[0]) * Math.max(0, Math.min(1, t));
        const pan = s.pan ? s.pan[0] + (s.pan[1] - s.pan[0]) * t : 0;
        const rack = k === 0 ? tween(f, a - 10, a + 22, 12, 0, EASE.out) : tween(f, a - 10, a + 8, 6, 0, EASE.out);
        // Fondu enchaîné éclairé (la bascule 3 → 4 passe sous le ruban)
        const o = k === 3 ? (f >= a ? 1 : 0) : Math.min(tween(f, a - 10, a + 4, 0, 1), k === i || f < a + BAR_LEN ? 1 : tween(f, a + BAR_LEN, a + BAR_LEN + 10, 1, 0));
        return (
          <AbsoluteFill key={k} style={{ opacity: o }}>
            <NoelPhoto photo={s.photo} zoom={z} panX={pan} focus={s.focus} blur={rack} warm={0.5} style={{ inset: 0 }} />
            {s.lights && <StringLights f={f} y={150} sag={130} count={12} onAt={a - 6} stagger={1} W={L.W} seed={`s2-${k}`} bulb={13} />}
          </AbsoluteFill>
        );
      })}
      <Vignette strength={0.6} />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 }}>
        <Bokeh f={f} seed="s2-far" count={14} W={L.W} H={L.H} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.75 }}>
        <Bokeh f={f} seed="s2-near" count={4} near drift={(f - from) * 1.2} W={L.W} H={L.H} />
      </AbsoluteFill>
      <Snow f={f} count={26} seed="s2" opacity={0.55} W={L.W} H={L.H} />
      <Twinkles f={f} count={8} seed="s2tw" area={{ x: 120, y: 400, w: 840, h: 700 }} from={from + 3 * BAR_LEN} />
      <BottomShade />
      {/* Lumière chaude entre les plans */}
      {[1, 2].map((k) => (
        <LightLeak key={k} p={tween(f, from + k * BAR_LEN - 12, from + k * BAR_LEN + 14, 0, 1, EASE.inOut)} opacity={0.75} angle={k % 2 ? 115 : 65} />
      ))}
      <RibbonWipe p={tween(f, from + 3 * BAR_LEN - 14, from + 3 * BAR_LEN + 14, 0, 1, EASE.inOut)} W={L.W} H={L.H} />
      <RibbonWipe p={tween(f, SEQ.partage.to - 14, SEQ.partage.to + 14, 0, 1, EASE.inOut)} W={L.W} H={L.H} angle={32} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Les créations La Marilyn                                         */
/* ------------------------------------------------------------------ */

/** Fond de composition : velours profond avec halo et lumières lointaines. */
const Velvet: React.FC<{ f: number; tone: "red" | "green" | "cream"; seed: string }> = ({ f, tone, seed }) => {
  const L = useLayout();
  const bg =
    tone === "red"
      ? `radial-gradient(ellipse at 50% 40%, ${NOEL.red} 0%, ${NOEL.redDeep} 55%, #2a0710 100%)`
      : tone === "green"
        ? `radial-gradient(ellipse at 50% 40%, #2c6650 0%, ${NOEL.green} 45%, ${NOEL.greenDeep} 100%)`
        : `radial-gradient(ellipse at 50% 40%, #fffaf0 0%, ${NOEL.cream} 55%, #ecdcc0 100%)`;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ mixBlendMode: tone === "cream" ? "multiply" : "screen", opacity: tone === "cream" ? 0.18 : 0.55 }}>
        <Bokeh f={f} seed={seed} count={16} W={L.W} H={L.H} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Titre de catégorie, en haut de la composition. */
const Label: React.FC<{ f: number; at: number; title: string; sub?: string; dark?: boolean }> = ({ f, at, title, sub, dark }) => {
  const p = tween(f, at, at + 12, 0, 1, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, top: 268, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      {sub && <Eyebrow color={dark ? "#8a6a32" : NOEL.goldLight} size={24}>{sub}</Eyebrow>}
      <div style={{ height: 10 }} />
      {dark ? (
        <div style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 92, color: NOEL.chocolate, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{title}</div>
      ) : (
        <GoldText size={92} spacing="-0.01em" shine={tween(f, at + 4, at + 40, 0, 1)}>{title}</GoldText>
      )}
    </div>
  );
};

/** Entrée d'un cadre : glisse, se redresse et se pose. */
const enter = (f: number, at: number, dx = 0, dy = 120) => {
  const p = tween(f, at, at + 14, 0, 1, EASE.out);
  return { p, tx: (1 - p) * dx, ty: (1 - p) * dy, s: 0.86 + p * 0.14 };
};

export const S3Creations: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const from = SEQ.creations.from;
  if (!win(f, from - 2, SEQ.creations.to + 16)) return null;
  const c = Math.floor((f - from) / BAR_LEN); // composition en cours (0 à 4)
  // Passage d'une composition à l'autre : le nouveau fond glisse depuis la droite
  const slide = (k: number) => tween(f, from + k * BAR_LEN - 8, from + k * BAR_LEN + 6, 1080, 0, EASE.out);
  const comps = [
    // 0. Ouverture : titre et cascade de créations
    (cf: number, a0: number) => (
      <>
        <Velvet f={cf} tone="green" seed="c0" />
        {(["noir-or", "velvet", "mini-cupcakes", "ecrin-garni", "blanc-or", "mini-burgers"] as PhotoKey[]).map((p, i) => {
          const col = i % 3;
          const x = 200 + col * 340 + (i > 2 ? 60 : -40);
          const y = 1680 - tween(cf, a0 - 6 + i * 3, a0 + 70, 0, 1150 + (i % 2) * 120, EASE.linear);
          return <GoldFrame key={p} photo={p} x={x} y={y} w={250} h={320} radius={14} opacity={0.9} transform={`rotate(${(i % 2 ? 1 : -1) * (4 + i)}deg)`} />;
        })}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 50% 42%, rgba(13,42,32,0.96) 0%, rgba(13,42,32,0.8) 55%, rgba(13,42,32,0) 100%)" }} />
        <div style={{ position: "absolute", left: 0, top: 660, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Eyebrow opacity={tween(cf, a0 + 2, a0 + 12, 0, 1)}>NOËL & NOUVEL AN</Eyebrow>
          <div style={{ height: 22 }} />
          <Letters text="Les créations" f={cf} at={a0 + 6} stagger={1} render={(ch) => <GoldText size={108} italic spacing="0">{ch}</GoldText>} />
          <Letters text="LA MARILYN" f={cf} at={a0 + 16} stagger={1} render={(ch) => <GoldText size={88} spacing="0.16em" shine={tween(cf, a0 + 26, a0 + 56, 0, 1)}>{ch}</GoldText>} />
        </div>
      </>
    ),
    // 1. Cake Design : triptyque
    (cf: number, a0: number) => {
      const l = enter(cf, a0 + 7, -300, 60);
      const m = enter(cf, a0, 0, 160);
      const r = enter(cf, a0 + 14, 300, 60);
      return (
        <>
          <Velvet f={cf} tone="red" seed="c1" />
          <GoldFrame photo="blanc-or" x={230 + l.tx} y={900 + l.ty} w={340} h={470} focus="50% 35%" opacity={l.p} transform={`rotate(-6deg) scale(${l.s})`} />
          <GoldFrame photo="turquoise" x={850 + r.tx} y={900 + r.ty} w={340} h={470} focus="50% 40%" opacity={r.p} transform={`rotate(6deg) scale(${r.s})`} />
          <GoldFrame photo="noir-or" x={540} y={850 + m.ty} w={500} h={660} focus="50% 42%" zoom={1.04 + (cf - a0) * 0.0015} opacity={m.p} transform={`scale(${m.s})`} />
          <Twinkles f={cf} count={7} seed="c1tw" area={{ x: 60, y: 450, w: 960, h: 850 }} from={a0 + 10} />
          <Label f={cf} at={a0 + 2} title="Cake Design" sub="SUR MESURE" />
        </>
      );
    },
    // 2. Gâteaux gourmands : collage
    (cf: number, a0: number) => {
      const v = enter(cf, a0, 0, 140);
      const p = enter(cf, a0 + 8, -260, 0);
      const m = enter(cf, a0 + 15, 260, 0);
      return (
        <>
          <Velvet f={cf} tone="green" seed="c2" />
          <GoldFrame photo="velvet" x={540} y={740 + v.ty} w={760} h={560} focus="50% 55%" zoom={1.08 + (cf - a0) * 0.001} opacity={v.p} transform={`rotate(-2deg) scale(${v.s})`} />
          <GoldFrame photo="praline" x={320 + p.tx} y={1140} w={420} h={310} focus="50% 55%" opacity={p.p} transform={`rotate(-5deg) scale(${p.s})`} />
          <GoldFrame photo="marbre" x={770 + m.tx} y={1160} w={420} h={310} focus="50% 55%" opacity={m.p} transform={`rotate(4deg) scale(${m.s})`} />
          <Label f={cf} at={a0 + 2} title="Gâteaux gourmands" sub="À PARTAGER" />
        </>
      );
    },
    // 3. Mignardises : grille qui se compose sur le temps
    (cf: number, a0: number) => {
      const cells: [PhotoKey, number, number, string][] = [
        ["mini-burgers", 300, 700, "50% 50%"],
        ["mini-cupcakes", 780, 700, "55% 50%"],
        ["mini-moelleux", 300, 1120, "50% 55%"],
        ["pilis", 780, 1120, "50% 50%"],
      ];
      return (
        <>
          <Velvet f={cf} tone="cream" seed="c3" />
          {cells.map(([ph, x, y, foc], i) => {
            const e = enter(cf, a0 + i * 7, 0, 90);
            return <GoldFrame key={ph} photo={ph} x={x} y={y + e.ty} w={410} h={390} focus={foc} opacity={e.p} transform={`scale(${e.s}) rotate(${(i % 2 ? 1 : -1) * 1.5}deg)`} warm={0.25} />;
          })}
          {[0, 1, 2].map((k) => (
            <Star key={k} x={[540, 120, 960][k]} y={[910, 1340, 470][k]} size={34} rot={cf * 1.2 + k * 40} color={NOEL.gold} opacity={tween(cf, a0 + 20 + k * 4, a0 + 30 + k * 4, 0, 0.9)} />
          ))}
          <Label f={cf} at={a0 + 2} title="Mignardises" sub="BOUCHÉES DE FÊTE" dark />
        </>
      );
    },
    // 4. L'Écrin gourmand : le coffret s'ouvre
    (cf: number, a0: number) => {
      const e = enter(cf, a0, 0, 120);
      const stage = cf < a0 + BEAT ? "ecrin-ferme" : cf < a0 + BEAT * 2 ? "ecrin-ouvert" : "ecrin-garni";
      const flash = hit(cf, a0 + BEAT * 2, 8);
      return (
        <>
          <Velvet f={cf} tone="red" seed="c4" />
          <GoldFrame photo={stage as PhotoKey} x={540} y={840 + e.ty} w={700} h={820} focus={stage === "ecrin-garni" ? "50% 60%" : "50% 50%"} zoom={stage === "ecrin-garni" ? 1.05 + (cf - a0 - 30) * 0.002 : 1.04} opacity={e.p} transform={`scale(${e.s + flash * 0.03})`} />
          <AbsoluteFill style={{ backgroundColor: "#fff3dc", opacity: flash * 0.35, pointerEvents: "none" }} />
          <Burst f={cf} at={a0 + BEAT * 2} x={540} y={840} seed="ecrin" size={1.2} />
          <Label f={cf} at={a0 + 2} title="L’Écrin gourmand" sub="UN CADEAU GOURMAND" />
        </>
      );
    },
  ];
  return (
    <AbsoluteFill>
      {comps.map((render, k) => {
        if (k < c - 1 || k > c + 1) return null;
        const a0 = from + k * BAR_LEN;
        if (f < a0 - 8 || f > a0 + BAR_LEN + 8) return null;
        return (
          <AbsoluteFill key={k} style={{ transform: `translateX(${k === 0 ? 0 : slide(k)}px)`, boxShadow: "-30px 0 60px rgba(0,0,0,0.5)" }}>
            {render(f, a0)}
          </AbsoluteFill>
        );
      })}
      <Snow f={f} count={18} seed="s3" opacity={c === 3 ? 0 : 0.5} />
      <RibbonWipe p={tween(f, SEQ.creations.to - 14, SEQ.creations.to + 14, 0, 1, EASE.inOut)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. La signature de Noël                                             */
/* ------------------------------------------------------------------ */
const BAUBLES: { photo: PhotoKey; x: number; length: number; r: number; focus: string; ribbon: string }[] = [
  { photo: "blanc-or", x: 170, length: 240, r: 112, focus: "50% 35%", ribbon: NOEL.red },
  { photo: "velvet", x: 365, length: 430, r: 124, focus: "50% 55%", ribbon: NOEL.gold },
  { photo: "noir-or", x: 540, length: 170, r: 132, focus: "50% 40%", ribbon: NOEL.red },
  { photo: "mini-cupcakes", x: 715, length: 440, r: 124, focus: "55% 50%", ribbon: NOEL.gold },
  { photo: "ecrin-garni", x: 910, length: 250, r: 112, focus: "50% 62%", ribbon: NOEL.red },
];

export const S4Signature: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const from = SEQ.signature.from;
  if (!win(f, from - 2, SEQ.signature.to + 16)) return null;
  const logoAt = from + 4 * BEAT;
  const push = tween(f, from, SEQ.signature.to, 1, 1.05, EASE.linear);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 58%, #2f6a52 0%, ${NOEL.green} 38%, ${NOEL.greenDeep} 75%, #06150f 100%)` }}>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.6 }}>
        <Bokeh f={f} seed="s4" count={24} W={L.W} H={L.H} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <StringLights f={f} y={96} sag={90} count={15} onAt={from - 2} stagger={1} W={L.W} seed="s4gl" bulb={13} />
        {BAUBLES.map((b, i) => (
          <Bauble key={b.photo} f={f} photo={b.photo} x={b.x} top={140} length={b.length} r={b.r} at={from + 2 + i * 6} focus={b.focus} ribbon={b.ribbon} />
        ))}
        {/* Logo et signature */}
        <div style={{ position: "absolute", left: 0, top: 930, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: -140, top: -140, right: -140, bottom: -140, borderRadius: "50%", background: "radial-gradient(circle, rgba(236,210,156,0.45) 0%, rgba(236,210,156,0.12) 40%, rgba(236,210,156,0) 68%)", opacity: tween(f, logoAt, logoAt + 20, 0, 1) }} />
            <div style={{ borderRadius: "50%", backgroundColor: "rgba(13,42,32,0.85)", padding: 10, boxShadow: "0 18px 50px rgba(0,0,0,0.5)", opacity: tween(f, logoAt - 4, logoAt + 6, 0, 1) }}>
              <Logo size={170} frame={f} at={logoAt} />
            </div>
          </div>
          <div style={{ height: 40 }} />
          <Letters text="PARTAGEZ" f={f} at={logoAt + 14} stagger={2} render={(ch) => <GoldText size={88} spacing="0.14em" shine={tween(f, logoAt + 34, logoAt + 80, 0, 1)}>{ch}</GoldText>} />
          <div style={{ height: 6 }} />
          <Letters text="la joie des fêtes" f={f} at={logoAt + 24} stagger={1} render={(ch) => <GoldText size={92} italic spacing="0" shine={tween(f, logoAt + 44, logoAt + 90, 0, 1)}>{ch}</GoldText>} />
        </div>
        <Burst f={f} at={logoAt} x={540} y={1025} seed="logo" size={1.4} count={22} />
      </AbsoluteFill>
      <Twinkles f={f} count={12} seed="s4tw" area={{ x: 40, y: 150, w: 1000, h: 1250 }} from={from + 20} />
      <Snow f={f} count={44} seed="s4" opacity={0.75} W={L.W} H={L.H} />
      <Vignette strength={0.55} />
      <RibbonWipe p={tween(f, SEQ.signature.to - 14, SEQ.signature.to + 14, 0, 1, EASE.inOut)} angle={32} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Appel final                                                      */
/* ------------------------------------------------------------------ */

/** Téléphone montrant l'accueil de la version festive du site (neige animée). */
const FestivePhone: React.FC<{ f: number; x: number; y: number; w: number; at: number }> = ({ f, x, y, w, at }) => {
  const k = w / 390;
  const h = 844 * k;
  const bezel = 10;
  const frame = Math.floor(f / 5) % 6;
  const p = tween(f, at, at + 18, 0, 1, EASE.out);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2 - bezel,
        top: y - h / 2 - bezel,
        width: w + bezel * 2,
        height: h + bezel * 2,
        borderRadius: 40,
        background: "linear-gradient(145deg, #4a3b2c 0%, #17100c 30%, #0a0706 65%, #3c2f22 100%)",
        boxShadow: `0 50px 110px rgba(0,0,0,0.6), inset 0 0 0 1.5px rgba(236,210,156,0.55)`,
        opacity: p,
        transform: `perspective(1800px) rotateY(${-10 + (1 - p) * -20}deg) rotateX(4deg) translateY(${(1 - p) * 80}px)`,
      }}
    >
      <div style={{ position: "absolute", left: bezel, top: bezel, width: w, height: h, borderRadius: 30, overflow: "hidden" }}>
        <Img src={staticFile(`noel/site/accueil-${frame}.jpg`)} style={{ width: w, height: h, display: "block" }} />
      </div>
    </div>
  );
};

export const S5Final: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const from = SEQ.final.from;
  if (!win(f, from - 2, SEQ.final.to)) return null;
  const finalHit = hit(f, FINAL_HIT, 12);
  const out = tween(f, SEQ.final.to - 24, SEQ.final.to, 1, 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${NOEL.red} 0%, ${NOEL.redDeep} 50%, #22060c 100%)` }}>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5 }}>
        <Bokeh f={f} seed="s5" count={20} W={L.W} H={L.H} />
      </AbsoluteFill>
      <StringLights f={f} y={86} sag={80} count={15} onAt={from} stagger={1} W={L.W} seed="s5gl" bulb={12} />
      <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: "absolute", left: 0, top: 268, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Eyebrow opacity={tween(f, from + 4, from + 16, 0, 1)}>NOËL & NOUVEL AN</Eyebrow>
          <div style={{ height: 26 }} />
          <div style={{ transform: `scale(${1 + finalHit * 0.04})` }}>
            <Letters text="LA MARILYN" f={f} at={from + 8} stagger={2} render={(ch) => <GoldText size={100} spacing="0.2em" shine={Math.max(tween(f, from + 30, from + 70, 0, 1), tween(f, FINAL_HIT, FINAL_HIT + 30, 0, 1))}>{ch}</GoldText>} />
          </div>
          <div style={{ height: 16 }} />
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, letterSpacing: "0.32em", marginRight: "-0.32em", color: NOEL.champagne, opacity: tween(f, from + 26, from + 40, 0, 1) }}>
            L’ART DU GÂTEAU
          </div>
        </div>
        {SHOW_FESTIVE_SITE && <FestivePhone f={f} x={540} y={865} w={262} at={from + 20} />}
        <div style={{ position: "absolute", left: 0, top: 1224, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity: tween(f, from + 40, from + 56, 0, 1), transform: `translateY(${tween(f, from + 40, from + 56, 20, 0, EASE.out)}px)` }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 300, fontSize: 56, color: NOEL.cream, textShadow: "0 6px 24px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
            Préparez vos commandes pour les fêtes
          </div>
          <div style={{ height: 22 }} />
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, color: NOEL.champagne, letterSpacing: "0.01em", paddingBottom: 8, borderBottom: `2px solid ${NOEL.gold}` }}>
            la-marilyn-patisserie.vercel.app
          </div>
        </div>
      </AbsoluteFill>
      <Burst f={f} at={FINAL_HIT} x={540} y={390} seed="final" size={1.5} count={26} />
      <LightLeak p={tween(f, FINAL_HIT - 4, FINAL_HIT + 26, 0, 1, EASE.inOut)} opacity={0.45} />
      <Snow f={f} count={40} seed="s5" opacity={0.65} W={L.W} H={L.H} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

