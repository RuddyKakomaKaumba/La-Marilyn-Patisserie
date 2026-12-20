/**
 * « La Marilyn : le secret des fêtes » — film 3D vertical (1080×1920, 30 i/s).
 * Une seule scène continue : l'atelier s'éveille, quatre postes décorent les
 * quatre bûches, la grande machine dorée les enrubanne, le rideau s'ouvre sur
 * la table de fête, puis une étincelle révèle le logo.
 */
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SANS, SERIF, fontsReady } from "../fonts";
import { Buche } from "./Buche";
import { GrandMachine, GrandRibbons, Partition, logGlow } from "./Grand";
import { CameraPath, clamp01, smooth } from "./lib";
import { Post } from "./Post";
import { CANDLES, Room, candleLevel, flicker } from "./Room";
import { LOG_Y, Stations } from "./Stations";
import { KINDS, NAMES, STATION_WINDOWS, T, W, logState, stationProgress } from "./timeline";
import { Conveyor, Dust, Heart, LAMP_X, LAMP_Y, LAMP_Z, Lamps, PIPE, SparkHead, Sparks, Workshop, lampLevel, sparkU } from "./World";

/* ---------------------------------------------------------------- caméra */

const S = W.stations;
export const CAM = new CameraPath([
  // Acte 1 — macro sur la roue d'or dans le noir
  { f: 0, pos: [-3.85, 2.3, 0.15], look: [-4.3, 2.08, -0.92], fov: 42, focus: 1.15, aperture: 1.6 },
  { f: 40, pos: [-3.78, 2.42, 0.32], look: [-4.15, 2.2, -0.92], fov: 42, focus: 1.3, aperture: 1.5 },
  // On suit la lumière dans le conduit
  { f: 90, pos: [-3.05, 2.75, 1.05], look: [-3.55, 2.45, -0.55], fov: 44, focus: 1.7, aperture: 1.2 },
  { f: 130, pos: [-2.2, 2.25, 2.25], look: [-3.1, 1.65, 0.45], fov: 46, focus: 2.0, aperture: 1.0 },
  { f: 150, pos: [-2.05, 2.05, 2.55], look: [-2.98, 1.45, 1.02], fov: 46, focus: 1.9, aperture: 1.0 },
  // Recul et grue : l'atelier s'allume en cascade
  { f: 174, pos: [-2.5, 2.95, 3.4], look: [-2.0, 1.75, 0.3], fov: 48, focus: 3.3, aperture: 0.8 },
  { f: 204, pos: [-3.7, 3.3, 4.7], look: [0.6, 1.5, 0], fov: 50, focus: 6.0, aperture: 0.5 },
  { f: 236, pos: [-4.6, 3.9, 5.6], look: [4.0, 1.4, -0.4], fov: 52, focus: 8.5, aperture: 0.35 },
  // Acte 2 — poste 1 : légère contre-plongée sur la buse à perles
  { f: 268, pos: [0.55, 1.95, 3.05], look: [3.0, 1.7, 0], fov: 48, focus: 3.9, aperture: 0.9 },
  { f: 334, pos: [1.15, 1.85, 3.55], look: [3.2, 1.65, 0], fov: 48, focus: 4.1, aperture: 0.9 },
  // Poste 2 : plongée dans le nuage de coco
  { f: 380, pos: [S[1] - 1.85, 3.9, 2.6], look: [S[1], 1.5, 0], fov: 50, focus: 4.0, aperture: 0.9 },
  { f: 448, pos: [S[1] - 1.3, 3.7, 3.0], look: [S[1] + 0.1, 1.5, 0], fov: 50, focus: 4.0, aperture: 0.9 },
  // Poste 3 : on longe le nappage miroir d'un côté à l'autre (parallaxe)
  { f: 494, pos: [S[2] - 2.1, 2.05, 3.3], look: [S[2] - 0.2, 1.55, 0], fov: 46, focus: 3.3, aperture: 1.1 },
  { f: 562, pos: [S[2] + 2.0, 2.15, 3.4], look: [S[2] + 0.1, 1.55, 0], fov: 46, focus: 3.3, aperture: 1.1 },
  // Poste 4 : trois-quarts arrière, les buses de velours
  { f: 608, pos: [S[3] + 2.0, 2.6, 3.0], look: [S[3], 1.6, 0], fov: 48, focus: 3.7, aperture: 0.9 },
  { f: 676, pos: [S[3] + 1.5, 2.45, 3.45], look: [S[3] + 0.1, 1.55, 0], fov: 48, focus: 3.8, aperture: 0.9 },
  // Le convoi rejoint la grande machine : plan large en mouvement
  { f: 740, pos: [25.0, 3.4, 5.2], look: [30.5, 1.7, 0], fov: 52, focus: 7.0, aperture: 0.4 },
  // Acte 3 — contre-plongée sous les anneaux
  { f: 826, pos: [28.4, 1.35, 4.6], look: [32.0, 2.3, 0], fov: 52, focus: 5.6, aperture: 0.5 },
  { f: 900, pos: [31.6, 1.7, 4.7], look: [32.8, 1.9, 0], fov: 50, focus: 4.8, aperture: 0.6 },
  { f: 950, pos: [33.6, 2.0, 4.0], look: [36.0, 1.5, 0], fov: 48, focus: 4.3, aperture: 0.6 },
  // La porte s'ouvre, le rideau aussi : on suit les bûches sous l'arche
  { f: 995, pos: [36.3, 2.05, 1.5], look: [40.5, 1.5, 0], fov: 50, focus: 4.4, aperture: 0.6 },
  { f: 1040, pos: [39.5, 2.1, 0.35], look: [44.5, 1.35, 0], fov: 52, focus: 5.0, aperture: 0.5 },
  { f: 1085, pos: [40.0, 3.3, 2.6], look: [46.5, 1.25, 0], fov: 52, focus: 6.0, aperture: 0.45 },
  // Acte 4 — la révélation, lente, à hauteur de table
  { f: 1160, pos: [39.9, 2.75, 2.1], look: [47.0, 1.3, -0.1], fov: 48, focus: 5.6, aperture: 0.6 },
  { f: 1290, pos: [40.9, 2.45, 1.6], look: [47.3, 1.38, -0.05], fov: 46, focus: 4.6, aperture: 0.7 },
  // Acte 5 — on lève les yeux vers l'étincelle
  { f: 1340, pos: [41.1, 2.5, 1.5], look: [47.2, 2.6, 0], fov: 46, focus: 6.2, aperture: 1.6 },
  { f: 1500, pos: [41.2, 2.55, 1.48], look: [47.2, 2.75, 0], fov: 46, focus: 6.2, aperture: 1.8 },
]);

const CamRig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const c = CAM.at(f);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.copy(c.pos);
  cam.lookAt(c.look);
  if (cam.fov !== c.fov) {
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
  }
  cam.near = 0.05;
  cam.far = 80;
  return null;
};

/* -------------------------------------------------------------- lumières */

/** Étincelle finale : elle naît entre les bûches et monte. */
const FINAL_FROM = new THREE.Vector3(47.2, 1.8, 0);
const FINAL_TO = new THREE.Vector3(47.2, 2.75, 0);
const finalSparkPos = (f: number) => {
  const t = smooth((f - T.spark[0]) / (T.spark[1] - T.spark[0]));
  const p = FINAL_FROM.clone().lerp(FINAL_TO, t);
  p.x += Math.sin(t * Math.PI * 3) * 0.12 * (1 - t);
  p.z += Math.cos(t * Math.PI * 3) * 0.12 * (1 - t);
  return p;
};

const Lights: React.FC<{ f: number }> = ({ f }) => {
  const c = CAM.at(f);
  const sw = smooth((f - T.switchFlip - 4) / 30);
  const room = smooth((f - 1000) / 60);
  const workshopDim = 1 - smooth((f - 1040) / 50);
  // Projecteur principal (ombres) : il suit l'action, chaud et doux
  const keyPos = c.look.clone().add(new THREE.Vector3(-1.4, 4.2, 2.4));
  const keyI = (sw * 55 * workshopDim + room * 40) * (1 - 0.5 * smooth((f - T.spark[0]) / 30));
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.copy(c.look);
  target.updateMatrixWorld();
  // Lampes de l'atelier ; les quatre premières deviennent ensuite les lumières de la salle
  const candle = CANDLES.map((_, k) => candleLevel(k, f) * flicker(f, k));
  const roomLights: { p: [number, number, number]; i: number; c: string; d: number }[] = [
    { p: [45.2, 1.7, 0.4], i: 2.2 * (candle[0] + candle[1] + candle[2]) * room, c: "#ffae5c", d: 6 },
    { p: [50.2, 1.7, -0.4], i: 2.2 * (candle[3] + candle[4] + candle[5]) * room, c: "#ffae5c", d: 6 },
    { p: [42.3, 4.4, 2.8], i: 13 * room, c: "#ffd2a0", d: 11 },
    { p: [56.3, 2.6, 0], i: 4 * room, c: "#8fb2ff", d: 6 },
  ];
  // Lueur de l'ampoule (acte 1) puis de la grande machine (acte 3)
  const bulb = smooth((f - T.sparkOn) / 18) * (1 - 0.6 * sw);
  const grand = smooth((f - T.rings[0]) / 40) * (1 - smooth((f - T.gate - 20) / 40)) + smooth((f - T.burst + 10) / 10) * (1 - smooth((f - T.burst - 10) / 40)) * 2;
  const bulbPos: [number, number, number] = f < 700 ? [-4.4, 3.1, -0.6] : [32.2, 2.8, 0.4];
  const bulbI = f < 700 ? bulb * 3.2 : grand * 9;
  // Étincelle (acte 1 dans le conduit, acte 5 au-dessus de la table)
  const u = sparkU(f);
  let sparkP = PIPE.getPoint(Math.min(1, u));
  let sparkI = f > T.sparkPath[0] - 4 && f < T.switchFlip + 8 ? 2.5 * (1 - smooth((f - T.switchFlip) / 8)) : 0;
  if (f >= T.spark[0] - 4) {
    sparkP = finalSparkPos(f);
    sparkI = 3 * smooth((f - T.spark[0] + 4) / 8);
  }
  return (
    <>
      <hemisphereLight args={["#ffe2c0", "#20110a", 0.04 + 0.22 * sw * workshopDim + 0.3 * room]} />
      <spotLight position={keyPos} target={target} angle={0.55} penumbra={0.85} intensity={keyI} distance={14} decay={1.6} color="#ffd9aa" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      {LAMP_X.map((x, k) => {
        const lamp = lampLevel(k, f) * workshopDim;
        const r = k < 4 ? roomLights[k] : null;
        const useRoom = r && f >= 1000;
        return (
          <pointLight
            key={k}
            position={useRoom ? r!.p : [x, LAMP_Y - 0.15, LAMP_Z]}
            intensity={useRoom ? r!.i : lamp * 7}
            distance={useRoom ? r!.d : 7}
            decay={1.5}
            color={useRoom ? r!.c : "#ffc98e"}
          />
        );
      })}
      <pointLight position={bulbPos} intensity={bulbI} distance={5} decay={1.6} color="#ffc070" />
      <pointLight position={sparkP} intensity={sparkI} distance={3.5} decay={1.8} color="#ffcf80" />
    </>
  );
};

/* ------------------------------------------------------------ la scène */

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const c = CAM.at(f);
  const sw = smooth((f - T.switchFlip - 4) / 30);
  const glow = logGlow(f);
  const u = sparkU(f);
  const pipeSparkOn = f > T.sparkPath[0] - 2 && f < T.switchFlip + 6 ? 1 - smooth((f - T.switchFlip) / 6) : 0;
  // Exposition et post-production pilotées par l'histoire
  const exposure = 0.55 + 0.5 * sw - 0.08 * smooth((f - 1000) / 60) - 0.32 * smooth((f - T.spark[0]) / 40);
  const bloom = 0.55 + 0.35 * (1 - sw) + 0.5 * smooth((f - T.burst + 6) / 8) * (1 - smooth((f - T.burst - 6) / 30)) + 0.05 * smooth((f - 1090) / 60);
  return (
    <>
      <color attach="background" args={["#0d0705"]} />
      <fog attach="fog" args={["#120a07", 9, 34]} />
      <CamRig f={f} />
      <Lights f={f} />
      <Workshop />
      <Conveyor f={f} />
      <Lamps f={f} />
      <Heart f={f} />
      <Stations f={f} />
      <GrandMachine f={f} />
      <GrandRibbons f={f} />
      <Partition f={f} />
      <Room f={f} />
      {f < 1100 && <Dust f={f} level={0.25 + 0.75 * sw} />}
      {f >= 980 && <Dust f={f} level={0.6} x0={39} x1={56} count={500} color="#ffd8a8" />}
      <SparkHead pos={PIPE.getPoint(Math.min(1, u))} level={pipeSparkOn} f={f} />
      <Sparks f={f} at={T.switchFlip} origin={[-2.98, 1.5, 1.05]} count={40} speed={0.035} life={22} seed={5} />
      {f >= T.spark[0] - 4 && <SparkHead pos={finalSparkPos(f)} level={smooth((f - T.spark[0] + 4) / 8)} f={f} size={1.4} />}
      <Sparks f={f} at={T.spark[1]} origin={[FINAL_TO.x, FINAL_TO.y, FINAL_TO.z]} count={120} speed={0.06} life={40} seed={17} />
      {KINDS.map((k, i) => {
        const s = logState(i, f);
        const p = f < STATION_WINDOWS[i][0] ? 0 : stationProgress(i, f);
        return (
          <group key={k} position={[s.x, LOG_Y + s.lift, s.z]} rotation={[0, s.rot, 0]}>
            <Buche kind={k} p={p} f={f} glow={glow} wx={s.x} />
          </group>
        );
      })}
      <Post focus={c.focus} aperture={c.aperture} bloom={bloom} exposure={exposure} f={f} vignette={0.42} envLevel={0.08 + 0.92 * sw} />
    </>
  );
};

/* ------------------------------------------------------------- les textes */

const fade = (f: number, a: number, b: number, inD = 12, outD = 14) => clamp01(Math.min((f - a) / inD, (b - f) / outD));

const Line: React.FC<{ f: number; a: number; b: number; children: React.ReactNode; top: number; size?: number; italic?: boolean }> = ({ f, a, b, children, top, size = 58, italic = true }) => {
  const o = fade(f, a, b, 16, 16);
  if (o <= 0) return null;
  const rise = (1 - smooth((f - a) / 22)) * 18;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: top + rise,
        textAlign: "center",
        fontFamily: SERIF,
        fontStyle: italic ? "italic" : "normal",
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.18,
        color: "#f6e7c8",
        opacity: o,
        textShadow: "0 2px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)",
        letterSpacing: 0.2,
      }}
    >
      {children}
    </div>
  );
};

/** Titre de poste : numéro, nom de la création, filet doré qui se trace. */
const StationTitle: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const [a, b] = STATION_WINDOWS[i];
  const s0 = a + 34;
  const s1 = b + 34;
  const o = fade(f, s0, s1, 14, 12);
  if (o <= 0) return null;
  const line = smooth((f - s0 - 4) / 18);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 330, paddingTop: 60, textAlign: "center", opacity: o, color: "#f6e7c8", textShadow: "0 2px 16px rgba(0,0,0,0.8)", background: "radial-gradient(ellipse 60% 50% at 50% 55%, rgba(12,6,4,0.55), rgba(12,6,4,0))" }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: 8, color: "#e3c27e" }}>{`N° ${i + 1}`}</div>
      <div style={{ height: 2, width: 260 * line, margin: "16px auto 18px", background: "linear-gradient(90deg, transparent, #e3c27e, transparent)" }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 66, lineHeight: 1.05, transform: `translateY(${(1 - smooth((f - s0) / 18)) * 14}px)` }}>{NAMES[KINDS[i]]}</div>
    </div>
  );
};

const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const logo = smooth((f - T.logo) / 26);
  const halo = smooth((f - T.logo + 6) / 10) * (1 - 0.6 * smooth((f - T.logo - 10) / 40));
  const t = T.text;
  const o = (k: number) => smooth((f - t[k]) / 18);
  const y = (k: number) => (1 - smooth((f - t[k]) / 22)) * 16;
  if (f < T.logo - 10) return null;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,5,3,0.7) 0%, rgba(10,5,3,0.55) 60%, rgba(10,5,3,0.75) 80%, rgba(10,5,3,0.35) 100%)", opacity: smooth((f - T.logo + 10) / 30) }} />
      {/* Halo de l'étincelle qui révèle le logo */}
      <div style={{ position: "absolute", left: 540 - 420, top: 790 - 420, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,150,0.55) 0%, rgba(255,190,110,0.18) 35%, rgba(0,0,0,0) 70%)", opacity: halo }} />
      <div style={{ position: "absolute", left: 540 - 190, top: 790 - 190, width: 380, height: 380, opacity: logo, transform: `scale(${0.86 + 0.14 * logo})`, filter: `drop-shadow(0 0 ${24 * halo}px rgba(255,210,140,0.8))`, WebkitMaskImage: `radial-gradient(circle, black ${logo * 75}%, transparent ${logo * 75 + 12}%)` }}>
        <div style={{ position: "absolute", inset: 28, borderRadius: "50%", background: "radial-gradient(circle, rgba(18,9,6,0.85) 40%, rgba(18,9,6,0) 72%)" }} />
        <Img src={staticFile("brand/logo-la-marilyn.png")} style={{ position: "absolute", inset: 0, width: 380, height: 380, objectFit: "contain", mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 470, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 60, lineHeight: 1.15, color: "#f6e7c8", opacity: o(0), transform: `translateY(${y(0)}px)`, textShadow: "0 2px 20px rgba(0,0,0,0.8)" }}>
        Pour les fêtes,
        <br />
        partagez la gourmandise.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", fontFamily: SERIF, fontWeight: 500, fontSize: 84, letterSpacing: 14, color: "#ecd29a", opacity: o(1), transform: `translateY(${y(1)}px)`, textShadow: "0 2px 22px rgba(0,0,0,0.8)" }}>
        LA MARILYN
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1138, textAlign: "center", opacity: o(2), transform: `translateY(${y(2)}px)` }}>
        <div style={{ height: 2, width: 220, margin: "0 auto 26px", background: "linear-gradient(90deg, transparent, #e3c27e, transparent)" }} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: "#f6e7c8", textShadow: "0 2px 18px rgba(0,0,0,0.8)" }}>Découvrez nos bûches de Noël</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: o(3), transform: `translateY(${y(3)}px)` }}>
        <span style={{ display: "inline-block", padding: "16px 34px", borderRadius: 999, border: "1.5px solid rgba(227,194,126,0.75)", background: "rgba(20,10,6,0.55)", fontFamily: SANS, fontWeight: 500, fontSize: 36, letterSpacing: 1, color: "#f6e7c8" }}>
          la-marilyn-patisserie.vercel.app
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: SANS, fontSize: 22, letterSpacing: 1, color: "rgba(246,231,200,0.55)", opacity: o(3) }}>
        Bûches en images de synthèse stylisées — visuels non contractuels.
      </div>
    </AbsoluteFill>
  );
};

const Overlays: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Line f={f} a={34} b={140} top={300}>
      Il paraît que les plus belles attentions
      <br />
      se préparent avec un peu de magie…
    </Line>
    <Line f={f} a={204} b={262} top={300}>
      … et beaucoup de gourmandise.
    </Line>
    {[0, 1, 2, 3].map((i) => (
      <StationTitle key={i} f={f} i={i} />
    ))}
    <Line f={f} a={1150} b={1288} top={300}>
      Pour Noël, La Marilyn a imaginé
      <br />
      quatre douceurs à partager.
    </Line>
    <EndCard f={f} />
  </AbsoluteFill>
);

/* -------------------------------------------------------------- le film */

export const BuchesFilm: React.FC<{ withAudio?: boolean; at?: number }> = ({ withAudio = true, at }) => {
  const frame = useCurrentFrame();
  const f = at ?? frame;
  const { width, height } = useVideoConfig();
  // Les plaques gravées sont dessinées avec les polices du site : on attend qu'elles soient prêtes
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Polices des plaques gravées"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: "#0d0705" }}>
      {ready && (
        <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 2, 5] }} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene f={f} />
        </ThreeCanvas>
      )}
      <Overlays f={f} />
      {withAudio && <Audio src={staticFile("buches/audio/mix.wav")} />}
    </AbsoluteFill>
  );
};

export const BuchesCover: React.FC = () => <BuchesFilm withAudio={false} at={1240} />;

export const _keep = interpolate;
