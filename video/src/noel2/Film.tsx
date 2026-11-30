/**
 * Film de Noël 2026, V2 : « L'atelier des petites attentions ».
 *
 * Une manufacture miniature vue de dessus. Le plateau de cupcakes est le fil
 * rouge ; la caméra le suit sans coupe, avec inertie, du réveil de l'atelier
 * jusqu'à la table de fête. Toutes les positions viennent de world.ts, tous
 * les instants de data/cues.json (partagé avec le son).
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Logo } from "../components/Logo";
import { QrCode } from "../components/QrCode";
import { SANS, SERIF } from "../fonts";
import { C, DURATION } from "./cues";
import { settle, smooth, spin, spring, travel } from "./physics";
import { DIVERT, P, camera, giftBox, heroTray, liftPlatform, moelleuxPlate } from "./world";
import { Belt, BRASS, Garland, GearTrain, GoldDust, Lamp, Plate as MetalPlate, Rail, SHADOW } from "./draw/Mech";
import { BOX, BoxBase, BoxLid, Envelope, Plaque, Plate, Ribbons, Tag, Tray } from "./draw/Things";
import voix from "./data/voix.json";

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ramp = (f: number, a: number, b: number) => smooth((f - a) / (b - a));

/* ================================================================ décor */

/** Sol : établi en bois sombre, puis tapis bordeaux de la salle à manger. */
const Floor: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute",
        left: -1400,
        top: -1200,
        width: 3880,
        height: P.wall2.y + 1200,
        backgroundColor: "#3a2416",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 150px), repeating-linear-gradient(90deg, rgba(255,220,170,0.04) 0px, rgba(0,0,0,0.05) 37px, rgba(255,220,170,0.03) 71px, rgba(0,0,0,0.04) 150px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: -1400,
        top: P.wall2.y,
        width: 3880,
        height: 2600,
        backgroundColor: "#4c1219",
        backgroundImage:
          "radial-gradient(circle at 20px 20px, rgba(217,181,109,0.16) 0 3px, rgba(0,0,0,0) 4px), radial-gradient(circle at 60px 60px, rgba(217,181,109,0.09) 0 2px, rgba(0,0,0,0) 3px)",
        backgroundSize: "80px 80px",
      }}
    />
  </>
);

/* ---------------------------------------------- S1 : l'atelier s'éveille */

const ENV_FROM = { x: 120, y: 250, rot: -16 };
const SLOT = { x: 540, y: 480 };

const WishMachine: React.FC<{ f: number }> = ({ f }) => {
  const lamp = clamp01((f - C.machineLamp) / 8) * (0.92 + 0.08 * Math.sin(f / 4));
  const gearAngle = spin(f, C.gearsStart, 2.6, 46);
  const shake = f > C.envSlot && f < C.envSlot + 14 ? settle(f, C.envSlot, 3, 6, 4) : 0;
  return (
    <>
      <MetalPlate x={P.machine.x} y={P.machine.y + shake} w={660} h={360}>
        {/* Fente à souhaits */}
        <div style={{ position: "absolute", left: 200, top: 22, width: 260, height: 20, borderRadius: 10, background: "#0d0604", boxShadow: "inset 0 4px 8px rgba(0,0,0,0.9), 0 0 0 3px rgba(217,181,109,0.8)" }} />
        {/* Hublot des engrenages */}
        <div style={{ position: "absolute", left: 60, top: 78, width: 540, height: 200, borderRadius: 100, background: "radial-gradient(ellipse at 50% 40%, #2a1a12 0%, #140b07 100%)", boxShadow: "inset 0 6px 20px rgba(0,0,0,0.9), 0 0 0 5px rgba(217,181,109,0.9)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -60, top: -78 }}>
            <GearTrain
              angle={gearAngle}
              gears={[
                { x: 170, y: 172, r: 74 },
                { x: 290, y: 150, r: 50, metal: "steel" },
                { x: 390, y: 186, r: 62 },
                { x: 500, y: 150, r: 44, metal: "steel" },
                { x: 580, y: 196, r: 56 },
              ]}
            />
          </div>
          <div style={{ position: "absolute", inset: 0, borderRadius: 100, background: `radial-gradient(ellipse at 50% 50%, rgba(255,190,100,${0.22 * lamp}) 0%, rgba(0,0,0,0) 70%)` }} />
          <div style={{ position: "absolute", left: 40, top: 14, width: 300, height: 40, borderRadius: 30, background: "linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0))" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: "#f1d79a", letterSpacing: "0.04em", textShadow: `0 0 ${12 * lamp}px rgba(255,200,120,${0.8 * lamp})` }}>La boîte à souhaits</div>
        </div>
      </MetalPlate>
      <Lamp x={P.machine.x - 290} y={P.machine.y - 140} r={20} on={lamp} />
      <Lamp x={P.machine.x + 290} y={P.machine.y - 140} r={20} on={lamp} />
    </>
  );
};

/** Goulotte d'arrivée du courrier, en laiton. */
const Chute: React.FC = () => {
  const dx = SLOT.x - ENV_FROM.x;
  const dy = SLOT.y - 40 - ENV_FROM.y;
  const len = Math.hypot(dx, dy) + 200;
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: ENV_FROM.x - 200, top: ENV_FROM.y - 100, width: len, height: 200, transformOrigin: "200px 100px", transform: `rotate(${a}deg)`, borderRadius: 18, background: "linear-gradient(180deg, #2a1a10 0%, #1c110a 100%)", boxShadow: `${SHADOW(1)}, inset 0 0 0 6px rgba(217,181,109,0.8)` }} />
  );
};

function envelope(f: number) {
  const ex = travel(f, C.envStart, C.envSlot - 8, ENV_FROM.x, SLOT.x, 0.35);
  const ey = travel(f, C.envStart, C.envSlot - 8, ENV_FROM.y, SLOT.y - 40, 0.35);
  const dive = travel(f, C.envSlot - 10, C.envSlot + 4, 0, 1, 0.45);
  const chuteAngle = (Math.atan2(SLOT.y - 40 - ENV_FROM.y, SLOT.x - ENV_FROM.x) * 180) / Math.PI;
  const rot = interpolate(f, [C.envStart, C.envSlot - 12], [chuteAngle - 12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { x: ex, y: ey + dive * 120, rot, lift: 1 - dive, visible: f < C.envSlot + 6 };
}

const WorkLamp: React.FC<{ f: number }> = ({ f }) => {
  const on = clamp01((f - C.workLamp) / 6);
  const flick = f < C.workLamp + 10 ? (Math.floor(f) % 3 === 0 ? 0.6 : 1) : 1;
  return (
    <>
      {/* Pied de lampe d'atelier, vu de dessus */}
      <div style={{ position: "absolute", left: 830, top: 160, width: 140, height: 140, borderRadius: "50%", background: BRASS, boxShadow: SHADOW(1.4) }} />
      <div style={{ position: "absolute", left: 800, top: 130, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle at 45% 40%, #3b2b20 0%, #1a110b 70%)", boxShadow: "0 0 0 6px rgba(217,181,109,0.9)" }} />
      <Lamp x={900} y={230} r={34} on={on * flick} />
    </>
  );
};

/* ---------------------------------------------------- S2 : fabrication */

const Oven: React.FC<{ f: number }> = ({ f }) => {
  const glow = clamp01((f - C.ovenOpen) / 14);
  const hatch = ramp(f, C.ovenOpen, C.trayOut + 4);
  const pulse = 0.85 + 0.15 * Math.sin(f / 5);
  return (
    <>
      {/* Lueur qui se répand sur le tapis quand la trappe s'ouvre */}
      <div style={{ position: "absolute", left: 240, top: 1150, width: 600, height: 360, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 10%, rgba(255,140,50,${0.5 * glow * pulse}) 0%, rgba(255,120,40,0) 70%)` }} />
      <MetalPlate x={P.oven.x} y={P.oven.y} w={480} h={380} r={30} tone="linear-gradient(150deg, #3a3330 0%, #241f1c 60%, #171311 100%)">
        <div style={{ position: "absolute", left: 50, top: 50, width: 380, height: 210, borderRadius: 18, background: `radial-gradient(ellipse at 50% 60%, rgba(255,${120 + 60 * glow},60,${0.25 + 0.6 * glow * pulse}) 0%, rgba(80,20,5,0.9) 80%)`, boxShadow: "inset 0 0 26px rgba(0,0,0,0.85), 0 0 0 5px rgba(217,181,109,0.85)" }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 30 + i * 36, height: 6, borderRadius: 3, background: `rgba(255,${150 + 50 * glow},90,${0.2 + 0.6 * glow})`, boxShadow: `0 0 ${14 * glow}px rgba(255,140,50,${glow})` }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 282, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 16, letterSpacing: "0.36em", color: "#d9b56d" }}>FOUR À FOURNÉES</div>
        {/* Trappe de sortie : un volet de laiton qui se relève */}
        <div style={{ position: "absolute", left: 60, right: 60, bottom: -6, height: 34, borderRadius: 8, background: BRASS, transformOrigin: "50% 0%", transform: `scaleY(${1 - 0.85 * hatch})`, boxShadow: "0 6px 10px rgba(0,0,0,0.5)" }} />
      </MetalPlate>
    </>
  );
};

/** Portique de décoration : le chariot glisse au-dessus du plateau. */
function carriageX(f: number) {
  const out = travel(f, C.gantrySweep[0], C.gantrySweep[1], 250, 830, 0.3);
  const back = travel(f, C.trayResume + 6, C.trayResume + 70, 0, -580, 0.35);
  return out + back;
}
const Gantry: React.FC<{ f: number }> = ({ f }) => {
  const cx = carriageX(f);
  const lift = f < C.gantryStop ? 0.4 : f < C.gantrySweep[0] ? 0.4 * (1 - ramp(f, C.gantryStop, C.gantrySweep[0])) : ramp(f, C.gantryLift, C.gantryLift + 10) * 0.4;
  const working = f >= C.gantrySweep[0] && f <= C.gantrySweep[1] + 4;
  const y = P.gantry.y;
  return (
    <>
      {[130, 950].map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 14, background: BRASS, boxShadow: SHADOW(1.6) }} />
      ))}
      <Rail x0={130} x1={950} y={y - 30} t={16} />
      <Rail x0={130} x1={950} y={y + 30} t={16} />
      <div style={{ position: "absolute", left: cx - 58, top: y - 64, width: 116, height: 128, transform: `scale(${1 + 0.12 * lift})`, borderRadius: 18, background: "linear-gradient(150deg, #7c1f26 0%, #4c1017 100%)", boxShadow: `${10 + 20 * lift}px ${14 + 26 * lift}px ${20 + 20 * lift}px rgba(10,5,2,0.55), inset 0 0 0 3px rgba(217,181,109,0.9)` }}>
        <div style={{ position: "absolute", left: 30, top: 36, width: 56, height: 56, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #fff4dc 0%, #e8c98c 45%, #9b7334 100%)", boxShadow: working ? "0 0 30px rgba(255,220,150,0.95)" : "none" }} />
        <div style={{ position: "absolute", left: 50, top: 56, width: 16, height: 16, borderRadius: "50%", background: "#5a3d16" }} />
      </div>
      {working && <div style={{ position: "absolute", left: cx - 150, top: y - 150, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,225,160,0.45) 0%, rgba(255,225,160,0) 65%)" }} />}
    </>
  );
};

const Turntable: React.FC<{ f: number; rot: number }> = ({ f, rot }) => {
  const { x, y, r } = P.turntable;
  const lights = 16;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, #f0d595 0%, #c4964a 45%, #7d5722 100%)", boxShadow: SHADOW(1.3) }} />
      <div style={{ position: "absolute", inset: 22, borderRadius: "50%", transform: `rotate(${rot}deg)`, background: "repeating-conic-gradient(from 0deg, rgba(60,35,10,0.35) 0deg 2deg, rgba(0,0,0,0) 2deg 22.5deg), radial-gradient(circle, #5c1219 0%, #3a0b10 100%)", boxShadow: "inset 0 0 20px rgba(0,0,0,0.7)" }} />
      {Array.from({ length: lights }, (_, i) => {
        const a = (i / lights) * Math.PI * 2 - Math.PI / 2;
        const on = clamp01((f - C.turntable[0] + 6 - i * 1.4) / 4);
        return <Lamp key={i} x={r + Math.cos(a) * (r - 11)} y={r + Math.sin(a) * (r - 11)} r={7} on={on * (0.85 + 0.15 * Math.sin(f / 3 + i))} />;
      })}
    </div>
  );
};

const LightArch: React.FC<{ f: number }> = ({ f }) => {
  const y = P.arch.y;
  const n = 9;
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: y - 22, width: 840, height: 44, borderRadius: 22, background: "linear-gradient(180deg, #1f3a2a 0%, #13261b 100%)", boxShadow: `${SHADOW(1.8)}, inset 0 0 0 3px rgba(217,181,109,0.8)` }} />
      {Array.from({ length: n }, (_, i) => {
        // Les ampoules s'allument du centre vers les bords, au passage du plateau
        const d = Math.abs(i - (n - 1) / 2);
        const on = clamp01((f - C.arch[0] - d * 5) / 5);
        const colors = ["255,210,140", "255,95,85", "255,236,200", "130,220,170"];
        return <Lamp key={i} x={180 + i * 90} y={y} r={13} on={on * (0.85 + 0.15 * Math.sin(f / 4 + i * 1.7))} color={colors[i % colors.length]} />;
      })}
    </>
  );
};

/* -------------------------------------------- S3 : la grande galerie */

type SideTray = { lane: number; img: string; y0: number; pos?: string };
const SIDE: SideTray[] = [
  { lane: 0, img: "mini-burgers", y0: 3080 },
  { lane: 0, img: "pilis", y0: 3420 },
  { lane: 0, img: "ecrin-garni", y0: 3760, pos: "50% 75%" },
  { lane: 2, img: "velvet", y0: 2900 },
];
const sideY = (f: number, y0: number) => y0 + spin(f, C.galleryReveal - 60, 2.4, 40);

/** Bras articulé (deux segments) : cinématique inverse vers la cible. */
const ROBOT = { x: 1035, y: P.robot.y, l1: 300, l2: 280 };
function robotTarget(f: number) {
  const rest = { x: 900, y: 3330 };
  const m = moelleuxPlate(f);
  if (f < C.robotGrip - 50) return { ...rest, grip: 0, lift: 0 };
  if (f < C.robotGrip) {
    const k = ramp(f, C.robotGrip - 50, C.robotGrip - 4);
    const at = moelleuxPlate(C.robotGrip);
    return { x: rest.x + (at.x - rest.x) * k, y: rest.y + (at.y - rest.y) * k, grip: 0, lift: 0.2 * k };
  }
  if (f < C.robotPlace) return { x: m.x, y: m.y, grip: 1, lift: m.lift };
  const k = ramp(f, C.robotPlace + 4, C.robotPlace + 50);
  const at = moelleuxPlate(C.robotPlace);
  return { x: at.x + (rest.x - at.x) * k, y: at.y + (rest.y - at.y) * k, grip: 1 - clamp01((f - C.robotPlace) / 5), lift: 0.15 * (1 - k) };
}
const RobotArm: React.FC<{ f: number }> = ({ f }) => {
  const t = robotTarget(f);
  const dx = t.x - ROBOT.x;
  const dy = t.y - ROBOT.y;
  const d = Math.min(ROBOT.l1 + ROBOT.l2 - 1, Math.max(40, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const cosA = (ROBOT.l1 * ROBOT.l1 + d * d - ROBOT.l2 * ROBOT.l2) / (2 * ROBOT.l1 * d);
  const a1 = base + Math.acos(Math.max(-1, Math.min(1, cosA)));
  const ex = ROBOT.x + Math.cos(a1) * ROBOT.l1;
  const ey = ROBOT.y + Math.sin(a1) * ROBOT.l1;
  const a2 = Math.atan2(t.y - ey, t.x - ex);
  const seg = (x: number, y: number, a: number, l: number, w: number, z: number) => (
    <div style={{ position: "absolute", left: x, top: y - w / 2, width: l, height: w, borderRadius: w / 2, transformOrigin: `0 ${w / 2}px`, transform: `rotate(${(a * 180) / Math.PI}deg)`, background: "linear-gradient(180deg, #f1d79a 0%, #c49447 50%, #7a5520 100%)", boxShadow: `${8 + 10 * z}px ${12 + 14 * z}px ${16 + 10 * z}px rgba(10,5,2,0.5)` }} />
  );
  const grip = t.grip;
  return (
    <>
      <div style={{ position: "absolute", left: ROBOT.x - 80, top: ROBOT.y - 80, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #8a2530 0%, #4c1017 100%)", boxShadow: `${SHADOW(1.4)}, inset 0 0 0 5px rgba(217,181,109,0.9)` }} />
      {seg(ROBOT.x, ROBOT.y, a1, ROBOT.l1, 46, 0.6)}
      {seg(ex, ey, a2, Math.hypot(t.x - ex, t.y - ey), 36, 0.9)}
      <div style={{ position: "absolute", left: ex - 30, top: ey - 30, width: 60, height: 60, borderRadius: "50%", background: BRASS, boxShadow: "4px 6px 10px rgba(0,0,0,0.5), inset 0 0 0 4px rgba(90,60,20,0.6)" }} />
      <div style={{ position: "absolute", left: ROBOT.x - 34, top: ROBOT.y - 34, width: 68, height: 68, borderRadius: "50%", background: BRASS, boxShadow: "inset 0 0 0 5px rgba(90,60,20,0.6)" }} />
      {/* Pince : deux doigts qui se referment sur les bords de l'assiette */}
      {[-1, 1].map((s) => (
        <div key={s} style={{ position: "absolute", left: t.x - 10 + s * (150 - 30 * grip), top: t.y - 34, width: 20, height: 68, borderRadius: 8, background: BRASS, transform: `rotate(${(a2 * 180) / Math.PI + 90}deg) scale(${1 + 0.1 * t.lift})`, boxShadow: "4px 8px 10px rgba(0,0,0,0.5)" }} />
      ))}
    </>
  );
};

/** Élément suspendu : il défile plus vite que le sol (parallaxe) et reste légèrement flou. */
const Overhead: React.FC<{ y: number; camY: number; k?: number; children: React.ReactNode }> = ({ y, camY, k = 0.16, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${(y - camY) * k}px)`, filter: "blur(1.6px)" }}>{children}</div>
);

/** Mur de séparation, au premier plan (parallaxe + flou : profondeur). */
const Wall: React.FC<{ y: number; camY: number; f: number; kind: "curtain" | "doors" }> = ({ y, camY, f, kind }) => {
  const k = 0.22;
  const wy = y + (y - camY) * k;
  const door = kind === "doors" ? ramp(f, C.doors[0], C.doors[1]) : 0;
  return (
    <div style={{ position: "absolute", left: -600, top: wy - 70, width: 2280, height: 140, transform: "scale(1.06)", filter: "blur(2.5px)" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2a0d10 0%, #521822 45%, #2a0d10 100%)", boxShadow: "0 30px 50px rgba(0,0,0,0.6), 0 -10px 30px rgba(0,0,0,0.4)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, height: 6, background: BRASS }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, height: 6, background: BRASS }} />
      {kind === "curtain" &&
        Array.from({ length: 9 }, (_, i) => {
          const sway = settle(f, C.curtain[0] + i * 1.5, 12, 14, 12) + settle(f, C.curtain[1] + 40 + i, 6, 14, 10);
          return <div key={i} style={{ position: "absolute", left: 600 + 360 + i * 40, top: 16, width: 30, height: 120, borderRadius: 6, background: i % 2 ? PURPLE_STRIP : GOLD_STRIP, transformOrigin: "50% 0", transform: `rotate(${sway}deg)`, boxShadow: "4px 10px 12px rgba(0,0,0,0.45)" }} />;
        })}
      {kind === "doors" &&
        [-1, 1].map((s) => (
          <div
            key={s}
            style={{
              position: "absolute",
              left: s < 0 ? 600 + 290 : 600 + 540,
              top: 20,
              width: 250,
              height: 100,
              transform: `translateX(${s * 240 * door}px)`,
              borderRadius: 8,
              background: "linear-gradient(90deg, #f6efe3 0%, #e4d6c0 100%)",
              boxShadow: "inset 0 0 0 6px rgba(217,181,109,0.9), 8px 12px 16px rgba(0,0,0,0.5)",
            }}
          />
        ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 50 }}>
        <Garland f={f} y={0} x0={0} x1={2280} amp={14} count={26} onAt={0} stagger={0} seed={kind} />
      </div>
    </div>
  );
};
const PURPLE_STRIP = "linear-gradient(90deg, #3d1763, #8d5cc4, #4b1f78)";
const GOLD_STRIP = "linear-gradient(90deg, #8a6326, #f1d79a, #a77b35)";

/* ------------------------------------------- S4 : le cadeau prend forme */

const PackStation: React.FC<{ f: number }> = ({ f }) => {
  const g = giftBox(f);
  const lp = liftPlatform(f);
  return (
    <>
      {/* Dernier tapis, jusqu'à la table */}
      <Belt x={540} top={P.box.y + 160} bottom={P.table.y - 360} w={430} offset={f > C.craneLift[1] ? g.y : 0} tone="#2e2420" />
      {/* Plateforme élévatrice */}
      <div style={{ position: "absolute", left: P.box.x - 240, top: P.box.y - 210, width: 480, height: 420, borderRadius: 18, background: "repeating-linear-gradient(45deg, #2a2420 0 18px, #221d1a 18px 36px)", boxShadow: "inset 0 0 0 6px rgba(217,181,109,0.85)" }} />
      <div style={{ position: "absolute", left: P.box.x - 225, top: P.box.y - 195, width: 450, height: 390, borderRadius: 14, transform: `scale(${lp})`, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, rgba(0,0,0,0) 2px 30px), repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 2px, rgba(0,0,0,0) 2px 30px), linear-gradient(150deg, #5a5552 0%, #34302d 100%)", outline: "4px solid rgba(217,181,109,0.8)", boxShadow: `${8 + 60 * (lp - 1)}px ${12 + 90 * (lp - 1)}px 22px rgba(0,0,0,0.5)` }} />
      <Plaque x={P.box.x} y={P.box.y - 260} text="EMBALLAGE" w={260} />
    </>
  );
};

const Gift: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => {
  const g = giftBox(f);
  const lidOpen = 1 - travel(f, C.lidClose[0], C.lidClose[1], 0, 1, 0.4);
  const lidBounce = f > C.lidClose[1] ? settle(f, C.lidClose[1], 4, 8, 5) : 0;
  const v = ramp(f, C.ribbonV[0], C.ribbonV[1]);
  const h = ramp(f, C.ribbonH[0], C.ribbonH[1]);
  const bow = f < C.bow ? 0 : spring(f, C.bow, 16, 0.42);
  const tagOn = clamp01((f - C.tag[0]) / 8);
  const swing = f < C.tag[0] ? 70 : 70 + (-8 - 70) * spring(f, C.tag[0], 26, 0.3);
  const closed = f >= C.lidClose[1];
  return (
    <div style={{ position: "absolute", left: g.x, top: g.y, transform: `scale(${g.s})` }}>
      <BoxBase lift={g.lift} />
      {children}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-lidBounce}px)` }}>
        <BoxLid open={Math.max(0, lidOpen)} />
      </div>
      {closed && <Ribbons v={v} h={h} bow={bow} />}
      {closed && (
        <div style={{ position: "absolute", left: 20, top: 30 }}>
          <Tag swing={swing} on={tagOn} />
        </div>
      )}
      {/* Mâchoires de la plateforme qui saisissent le coffret */}
      {f >= C.craneGrip - 14 &&
        [-1, 1].map((s) => {
          const close = ramp(f, C.craneGrip - 14, C.craneGrip);
          const release = ramp(f, C.craneLift[1] + 2, C.craneLift[1] + 14);
          const off = 40 * (1 - close) + 60 * release;
          return <div key={s} style={{ position: "absolute", left: s * (BOX.w / 2 + 14 + off) - 14, top: -90, width: 28, height: 180, borderRadius: 10, background: BRASS, opacity: 1 - release, boxShadow: "4px 8px 10px rgba(0,0,0,0.5)" }} />;
        })}
    </div>
  );
};

/* --------------------------------------------------- S5 : table de fête */

const FestiveTable: React.FC<{ f: number }> = ({ f }) => {
  const { x, y } = P.table;
  const tw = 940;
  const th = 760;
  return (
    <>
      <div style={{ position: "absolute", left: x - tw / 2, top: y - th / 2, width: tw, height: th, borderRadius: 26, background: "radial-gradient(ellipse at 50% 45%, #fffdf8 0%, #f3ece1 70%, #e2d6c4 100%)", boxShadow: "18px 26px 40px rgba(10,2,2,0.6)" }} />
      {/* Chemin de table rouge et or */}
      <div style={{ position: "absolute", left: x - 150, top: y - th / 2, width: 300, height: th, background: "linear-gradient(90deg, #6e0f1a 0%, #9c1d2a 50%, #6e0f1a 100%)", boxShadow: "inset 0 0 0 5px rgba(217,181,109,0.85)" }} />
      {/* Branches de sapin et boules le long des bords */}
      {Array.from({ length: 18 }, (_, i) => {
        const top = i < 9;
        const px = x - tw / 2 + 50 + (i % 9) * ((tw - 100) / 8);
        const py = top ? y - th / 2 + 6 : y + th / 2 - 6;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: px - 46, top: py - 22, width: 92, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, #2f5a3a 0%, #1c3a25 70%, rgba(28,58,37,0) 72%)", transform: `rotate(${random(`pin${i}`) * 50 - 25}deg)` }} />
            {i % 2 === 0 && <div style={{ position: "absolute", left: px - 13, top: py - 13, width: 26, height: 26, borderRadius: "50%", background: i % 4 ? "radial-gradient(circle at 35% 30%, #ffe9b8, #c79a4e 60%, #7a5520)" : "radial-gradient(circle at 35% 30%, #ff9a9a, #b51f2e 60%, #6e0d16)", boxShadow: "3px 5px 6px rgba(0,0,0,0.4)" }} />}
          </React.Fragment>
        );
      })}
      {/* Les gourmandises de l'atelier, servies */}
      <Plate x={x - 330} y={y - 200} d={230} img="mini-moelleux" />
      <Plate x={x + 330} y={y - 200} d={230} img="mini-burgers" />
      <Plate x={x - 330} y={y + 200} d={230} img="pilis" />
      <Plate x={x + 330} y={y + 200} d={230} img="velvet" />
      {C.candles.map((c, i) => {
        const pos = [
          [x - 330, y],
          [x + 330, y],
          [x - 130, y + 300],
          [x + 130, y + 300],
        ][i];
        const on = clamp01((f - c) / 6) * (0.88 + 0.12 * Math.sin(f / 3 + i * 2));
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: pos[0] - 34, top: pos[1] - 34, width: 68, height: 68, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #fffaf0 0%, #efe4cf 70%, #cdbd9f 100%)", boxShadow: "6px 9px 12px rgba(0,0,0,0.45)" }} />
            <Lamp x={pos[0]} y={pos[1]} r={9} on={on} color="255,190,90" />
          </React.Fragment>
        );
      })}
    </>
  );
};

/* ============================================================ habillage */

/** Bokeh lointain au premier plan (lumières floues qui dérivent avec la caméra). */
const ForegroundBokeh: React.FC<{ f: number; cx: number; cy: number; on: number }> = ({ f, cx, cy, on }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 12 }, (_, i) => {
      const k = 1.5 + random(`bk${i}`) * 0.8;
      const sx = ((random(`bx${i}`) * 1600 - cx * (k - 1) * 0.5) % 1600 + 1600) % 1600 - 260;
      const sy = ((random(`by${i}`) * 2600 - cy * (k - 1) * 0.35) % 2600 + 2600) % 2600 - 340;
      const d = 90 + random(`bd${i}`) * 140;
      const c = ["255,205,140", "255,120,100", "255,236,205"][i % 3];
      return <div key={i} style={{ position: "absolute", left: sx, top: sy, width: d, height: d, borderRadius: "50%", background: `radial-gradient(circle, rgba(${c},${0.16 * on}) 0%, rgba(${c},${0.1 * on}) 55%, rgba(${c},0) 72%)`, filter: "blur(6px)", opacity: 0.7 + 0.3 * Math.sin(f / 20 + i) }} />;
    })}
  </AbsoluteFill>
);

type Line = { id: string; text: string; at: number; dur: number };
const LINES: Line[] = (voix as { lines: Line[] }).lines;

/** Sous-titres : discrets, posés dans la zone sûre, jamais pendant l'appel final. */
const Captions: React.FC<{ f: number }> = ({ f }) => (
  <>
    {LINES.filter((l) => l.id !== "n5").map((l) => {
      const a = l.at;
      const b = l.at + l.dur;
      if (f < a - 4 || f > b + 14) return null;
      const o = Math.min(clamp01((f - a + 4) / 8), clamp01((b + 14 - f) / 10));
      return (
        <div key={l.id} style={{ position: "absolute", left: 110, right: 150, top: 1330, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
          <div style={{ padding: "14px 26px", borderRadius: 18, background: "rgba(28,10,8,0.58)", backdropFilter: "blur(6px)", fontFamily: SERIF, fontSize: 40, lineHeight: 1.22, color: "#fbf1de", textAlign: "center", boxShadow: "0 0 0 1px rgba(217,181,109,0.35)" }}>{l.text}</div>
        </div>
      );
    })}
  </>
);

/**
 * Carte du QR code : elle glisse depuis le bas et se pose sur la table, devant
 * le cadeau (ressort + légère rotation qui se stabilise). Le décor passe
 * alors au second plan (flou de mise au point).
 */
const QR_SIZE = 350;
const QrCard: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = C.qrCard;
  if (f < a) return null;
  const k = spring(f, a, 26, 0.6);
  const y = (1 - k) * 900;
  const rot = (1 - k) * 9 + settle(f, b, 1.2, 12, 8);
  const lift = Math.max(0, 1 - (f - a) / (b - a));
  return (
    <div style={{ position: "absolute", left: 540 - 250, top: 560, width: 500, transform: `translateY(${y}px) rotate(${rot}deg) scale(${1 + 0.05 * lift})` }}>
      <div
        style={{
          padding: "26px 30px 30px",
          borderRadius: 26,
          background: "linear-gradient(160deg, #fffaf0 0%, #f3e6cc 100%)",
          boxShadow: `0 0 0 3px #d9b56d, 0 0 0 9px rgba(255,250,240,0.9), 0 0 0 11px rgba(217,181,109,0.8), ${14 + 30 * lift}px ${24 + 40 * lift}px ${40 + 20 * lift}px rgba(10,2,2,0.6)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 33, letterSpacing: "0.07em", color: "#8a1c24", textTransform: "uppercase", whiteSpace: "nowrap", textAlign: "center" }}>Commandez maintenant</div>
        <div style={{ marginTop: 6, marginBottom: 18, fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: "#6a4a2a", whiteSpace: "nowrap" }}>Scannez pour découvrir nos créations</div>
        <QrCode size={QR_SIZE} reveal={clamp01((f - b + 4) / 18)} style={{ boxShadow: "inset 0 0 0 2px rgba(138,28,36,0.25)" }} />
      </div>
    </div>
  );
};

/** Clap de fin : logo, accroche et invitation, dans la zone sûre. */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const [a, b, c] = C.cta;
  const fade = (at: number) => ({ opacity: clamp01((f - at) / 14), transform: `translateY(${(1 - smooth((f - at) / 18)) * 18}px)` });
  const veil = clamp01((f - C.logo + 20) / 40);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(20,4,6,${0.72 * veil}) 0%, rgba(20,4,6,${0.2 * veil}) 30%, rgba(20,4,6,0) 45%, rgba(20,4,6,0) 62%, rgba(20,4,6,${0.82 * veil}) 78%, rgba(20,4,6,${0.9 * veil}) 100%)` }} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Logo size={290} frame={f} at={C.logo} />
      </div>
      <QrCard f={f} />
      <div style={{ position: "absolute", top: 1300, left: 90, right: 90, textAlign: "center" }}>
        <div style={{ ...fade(a), fontFamily: SERIF, fontStyle: "italic", fontSize: 50, lineHeight: 1.15, color: "#fbf1de" }}>Pour les fêtes, partagez la gourmandise.</div>
        <div style={{ ...fade(b), marginTop: 26, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.34em", color: "#e7c47e" }}>LA MARILYN</div>
        <div style={{ ...fade(b + 4), marginTop: 6, fontFamily: SANS, fontSize: 21, letterSpacing: "0.42em", color: "rgba(251,241,222,0.75)" }}>L’ART DU GÂTEAU</div>
        <div style={{ ...fade(c), marginTop: 22, fontFamily: SANS, fontSize: 27, color: "#fbf1de", letterSpacing: "0.02em" }}>la-marilyn-patisserie.vercel.app</div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= film */

export const Scene: React.FC<{ cover?: boolean; at?: number }> = ({ cover, at }) => {
  const current = useCurrentFrame();
  const f = at ?? current;
  const cam = camera(f);
  const tray = heroTray(f);
  const env = envelope(f);
  const moe = moelleuxPlate(f);
  const beltA = f < C.trayOut ? Math.max(0, (f - C.beltStart) * 2) : tray.y;
  const lanes = spin(f, C.galleryReveal - 60, 2.4, 40);
  const reveal = clamp01((carriageX(Math.min(f, C.gantrySweep[1] + 1)) - (tray.x - 150)) / 300);
  const trayVisible = f < C.lidClose[1];
  const inGallery = f > C.arch[0] - 60 && f < C.curtain[1] + 140;

  // Lumière : nuit complète, puis la lampe d'atelier, puis l'atelier entier
  const night = interpolate(f, [0, C.workLamp, C.machineLamp, C.garlandOn + 40, 200], [0.97, 0.9, 0.78, 0.42, 0.22], { extrapolateRight: "clamp" });
  const lampSX = 540 + (900 - cam.x) * cam.z;
  const lampSY = 960 + (230 - cam.y) * cam.z;
  const machSX = 540 + (P.machine.x - cam.x) * cam.z;
  const machSY = 960 + (P.machine.y - cam.y) * cam.z;
  const spot = clamp01((f - C.workLamp) / 8);

  return (
    <AbsoluteFill style={{ backgroundColor: "#120805", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${540 - cam.x * cam.z}px, ${960 - cam.y * cam.z}px) scale(${cam.z})`, filter: !cover && f > C.qrCard[0] ? `blur(${5 * ramp(f, C.qrCard[0], C.qrCard[1] + 10)}px)` : undefined }}>
        <Floor />

        {/* S1 */}
        <Chute />
        {env.visible && <Envelope x={env.x} y={env.y} rot={env.rot} lift={env.lift} />}
        <WorkLamp f={f} />
        <WishMachine f={f} />

        {/* S2 : tapis, plateau, four, portique */}
        <Belt x={P.beltA.x} top={P.beltA.top} bottom={P.beltA.bottom} w={P.beltA.w} offset={beltA} />
        <Belt x={540} top={P.turntable.y + P.turntable.r - 20} bottom={P.wall1.y + 10} w={330} offset={f > C.turntable[1] ? tray.y : 0} />
        <Belt x={540} top={P.wall1.y - 10} bottom={P.box.y - 200} w={330} offset={f > C.turntable[1] ? tray.y : 0} />
        <Turntable f={f} rot={tray.rot} />

        {/* S3 : galerie (voies latérales) */}
        {inGallery && (
          <>
            <Belt x={P.gallery.lanes[0]} top={P.gallery.top} bottom={P.gallery.bottom} w={250} offset={lanes} tone="#302823" />
            <Belt x={P.gallery.lanes[2]} top={P.gallery.top} bottom={P.gallery.bottom} w={250} offset={lanes} tone="#302823" />
            {SIDE.map((s) => {
              const y = sideY(f, s.y0);
              if (y < P.gallery.top - 200 || y > P.gallery.bottom + 160) return null;
              return <Tray key={s.img} x={P.gallery.lanes[s.lane]} y={y} w={230} h={190} img={s.img} pos={s.pos} />;
            })}
            <Plaque x={540} y={P.gallery.top - 50} text="LA GALERIE DES GOURMANDISES" w={520} />
          </>
        )}
        {f < C.curtain[1] + 200 && <Tray x={moe.x} y={moe.y} w={230} h={190} img="mini-moelleux" lift={moe.lift} />}

        <FestiveTable f={f} />
        <PackStation f={f} />

        {/* Plateau-héros (dans le coffret à partir du moment où il y entre) */}
        {f < C.trayIntoBox[0] && trayVisible && (
          <Tray x={tray.x} y={tray.y} w={300} h={250} img="cupcakes-four" rot={tray.rot} s={tray.s}>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
              <Img src={staticFile("noel/photos/mini-cupcakes.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%" }} />
            </div>
          </Tray>
        )}
        <Gift f={f}>
          {f >= C.trayIntoBox[0] && trayVisible && (
            <div style={{ position: "absolute", left: 0, top: tray.y - P.box.y }}>
              <Tray x={0} y={0} w={300} h={250} img="mini-cupcakes" s={tray.s} pos="50% 40%" />
            </div>
          )}
        </Gift>

        {/* Ce qui passe au-dessus du plateau */}
        <Oven f={f} />
        <Gantry f={f} />
        <GoldDust f={f} from={C.gantrySweep[0] + 4} to={C.gantrySweep[1]} x={carriageX} y={P.gantry.y} />
        <LightArch f={f} />
        {f > C.galleryReveal - 120 && f < C.curtain[1] + 140 && <RobotArm f={f} />}

        {/* Guirlandes suspendues au-dessus de l'atelier (plus proches de l'objectif) */}
        <Overhead y={360} camY={cam.y}>
          <Garland f={f} y={360} amp={26} count={13} onAt={C.garlandOn} stagger={4} seed="s1" />
        </Overhead>
        <Overhead y={1500} camY={cam.y}>
          <Garland f={f} y={1500} amp={20} count={12} onAt={C.garlandOn + 30} stagger={3} seed="s2a" />
        </Overhead>
        <Overhead y={2150} camY={cam.y}>
          <Garland f={f} y={2150} amp={20} count={12} onAt={C.garlandOn + 40} stagger={3} seed="s2b" />
        </Overhead>

        {/* Murs au premier plan */}
        <Wall y={P.wall1.y} camY={cam.y} f={f} kind="curtain" />
        <Wall y={P.wall2.y} camY={cam.y} f={f} kind="doors" />
      </div>

      {/* Lumière */}
      <AbsoluteFill
        style={{
          background:
            f < 220
              ? `radial-gradient(circle at ${lampSX}px ${lampSY}px, rgba(255,180,90,${0.1 * spot}) 0px, rgba(0,0,0,0) ${380 * spot}px), radial-gradient(circle at ${machSX}px ${machSY}px, rgba(8,3,1,${night * 0.35}) 0px, rgba(8,3,1,${night}) ${300 + 900 * (1 - night)}px)`
              : "radial-gradient(ellipse at 50% 46%, rgba(8,3,1,0) 40%, rgba(8,3,1,0.42) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0.06), rgba(120,30,20,0.06))", mixBlendMode: "overlay" }} />
      <ForegroundBokeh f={f} cx={cam.x} cy={cam.y} on={clamp01((f - C.garlandOn) / 40)} />

      {!cover && <Captions f={f} />}
      {!cover && f >= C.logo - 30 && <EndCard f={f} />}
    </AbsoluteFill>
  );
};

/* ================================================================== son */

const VOICE_GAIN = 1;
/** Musique abaissée sous la voix (ducking), remontée entre les phrases. */
function musicVolume(f: number) {
  let duck = 0;
  for (const l of LINES) {
    const a = l.at - 8;
    const b = l.at + l.dur + 6;
    const k = Math.min(clamp01((f - a) / 8), clamp01((b + 12 - f) / 12));
    duck = Math.max(duck, k);
  }
  return 0.82 - 0.5 * duck;
}

export const Soundtrack: React.FC<{ voiceOnly?: boolean }> = ({ voiceOnly }) => (
  <>
    {!voiceOnly && <Audio src={staticFile("noel2/audio/musique.wav")} volume={(f) => musicVolume(f)} />}
    {!voiceOnly && <Audio src={staticFile("noel2/audio/atelier.wav")} volume={0.9} />}
    {LINES.map((l) => (
      <Sequence key={l.id} from={l.at} durationInFrames={l.dur + 30}>
        <Audio src={staticFile(`noel2/audio/${l.id}.wav`)} volume={VOICE_GAIN} />
      </Sequence>
    ))}
  </>
);

export const NoelV2: React.FC = () => (
  <>
    <Scene />
    <Soundtrack />
  </>
);

export const NoelV2Voix: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#120805" }}>
    <Soundtrack voiceOnly />
  </AbsoluteFill>
);
