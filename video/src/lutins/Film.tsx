/**
 * « La Marilyn : Noël se prépare à l'atelier » — film 3D vertical
 * (1080×1920, 30 i/s, 45 s). Atelier miniature, quatre lutins, quatre
 * créations ; montage en plans courts ; logo officiel en clap de fin.
 */
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SANS, SERIF, fontsReady } from "../fonts";
import { Post } from "../buches/Post";
import { Sparks } from "../buches/World";
import { Cast } from "./Cast";
import { Set, lampLevel, wake, LAMPS_X, displayLevel, treeLevel } from "./Set";
import { camAt, shotAt } from "./shots";
import { bump, clamp01, ease } from "./anim";
import { DESK, LOG_TOP, NAMES, PRICES, ST, STAMP_DESK, T } from "./layout";

const sm = (t: number) => ease(clamp01(t), "io");

/* ---------------------------------------------------------------- caméra */
const CameraRig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const c = camAt(f);
  const s = c.shot;
  // tremblement bref (sursaut, choc du tampon)
  const jolt = bump(f, T.startle, T.startle + 6) * (s.id === "1B" ? 0.012 : 0) + bump(f, T.stamp, T.stamp + 5) * (s.id === "6A" ? 0.01 : 0) + bump(f, T.bell, T.bell + 8) * (s.id === "1C" ? 0.008 : 0);
  const hand = 0.0025;
  camera.position.set(c.pos[0] + Math.sin(f * 0.13) * hand + Math.sin(f * 3.1) * jolt, c.pos[1] + Math.sin(f * 0.17 + 1) * hand + Math.cos(f * 2.7) * jolt, c.pos[2]);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  const cam = camera as THREE.PerspectiveCamera;
  if (cam.fov !== c.fov) {
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
  }
  return null;
};

/* -------------------------------------------------------------- lumières */
const Lights: React.FC<{ f: number }> = ({ f }) => {
  const s = shotAt(f);
  const w = wake(f);
  const k = s.key;
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(k[0], k[1], k[2]);
  const night = 1 - w;
  // la lumière principale se règle sur le plan (et respecte la nuit du début)
  const keyI = s.id.startsWith("1") && f < T.lamps[0] ? 5 : 13;
  const end = s.zone === "end";
  return (
    <>
      <primitive object={target} />
      <hemisphereLight args={["#ffe2c0", "#1a0e08", 0.12 + 0.45 * w]} />
      <directionalLight position={[k[0] - 1, 5, k[2] - 6]} intensity={0.5 + 0.6 * night} color="#8fa8ff" />
      <spotLight
        position={[k[0] + 1.6, k[1] + 3.2, k[2] + 2.6]}
        target={target}
        angle={0.55}
        penumbra={0.8}
        intensity={keyI * (end && f > T.reveal[0] ? 0.45 : 1)}
        distance={12}
        decay={1.2}
        color="#ffd9a8"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
      {/* contre-jour chaud qui détache les silhouettes */}
      <pointLight position={[k[0] - 1.2, k[1] + 1.2, k[2] - 1.6]} intensity={2.2 * (0.35 + 0.65 * w)} distance={5} decay={1.5} color="#ffb070" />
      {/* veilleuse du bureau : Pip est lisible dans la nuit */}
      <pointLight position={[DESK.x + 0.4, 0.9, DESK.z + 0.6]} intensity={1.6} distance={3} decay={1.6} color="#ffc27a" />
      {end && <pointLight position={[STAMP_DESK.x, 1.2, STAMP_DESK.z + 0.6]} intensity={1.8 * (0.5 + 0.5 * treeLevel(f))} distance={3} decay={1.5} color="#ffd29a" />}
      {end && displayLevel(f) > 0 && <hemisphereLight args={["#ffe8c8", "#2a140c", 0.25 * displayLevel(f)]} />}
    </>
  );
};

/* --------------------------------------------------------------- scène */
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const c = camAt(f);
  const s = c.shot;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  if (f >= T.wipe[1] + 4) return null;
  const exposure = s.id.startsWith("1") && f < T.lamps[0] ? 0.95 : 1.0;
  return (
    <>
      <color attach="background" args={["#0d0705"]} />
      <fog attach="fog" args={["#120a07", 14, 48]} />
      <CameraRig f={f} />
      <Lights f={f} />
      <Set f={f} zone={s.zone ?? "line"} />
      <Cast f={f} />
      {/* étincelle de satisfaction (flocon redressé), tintement du tampon */}
      <Sparks f={f} at={T.spark} origin={[ST[1] + 0.05, LOG_TOP + 0.08, 0]} count={40} speed={0.03} life={24} seed={11} />
      <Sparks f={f} at={T.tinkle} origin={[STAMP_DESK.x, 0.62, STAMP_DESK.z]} count={50} speed={0.035} life={26} seed={12} />
      <Sparks f={f} at={T.bell + 1} origin={[-2.3, 2.85, 1.18]} count={36} speed={0.04} life={24} seed={13} />
      <Post focus={d} aperture={s.aperture ?? 0.35} bloom={0.55} exposure={exposure} f={f} envLevel={0.35 + 0.65 * Math.max(wake(f), s.id === "1A" ? 0.3 : 0)} vignette={0.4} />
    </>
  );
};

/* ------------------------------------------------------- typographie */
const GOLD = "#e8c47a";
const CREAM = "#f8ecd4";
const shadow = "0 3px 18px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.5)";

/** « La magie se prépare » : chaque lettre tombe en place sur un cran d'engrenage. */
const TitleGears: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.title1;
  if (f < a || f > b + 2) return null;
  const words = ["La magie", "se prépare"];
  let n = 0;
  const out = sm((f - (b - 9)) / 9);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 108, lineHeight: 1.05, color: CREAM, textShadow: shadow }}>
      {words.map((w, wi) => (
        <div key={wi} style={{ whiteSpace: "pre" }}>
          {w.split("").map((ch, ci) => {
            const at = a + 3 * n++;
            const t = clamp01((f - at) / 9);
            const e = ease(t, "back");
            const tick = bump(f, at, at + 4);
            return (
              <span
                key={ci}
                style={{
                  display: "inline-block",
                  opacity: t > 0 ? 1 - out : 0,
                  transform: `translateY(${(1 - e) * -60 - out * 40}px) rotate(${(1 - e) * (ci % 2 ? 14 : -14)}deg) scale(${0.6 + 0.4 * e + tick * 0.06})`,
                  color: tick > 0.3 ? GOLD : CREAM,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ))}
      <div style={{ height: 3, width: 420 * sm((f - a - 30) / 20) * (1 - out), margin: "22px auto 0", background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
    </div>
  );
};

/** « Une touche de douceur » : dévoilée par un masque qui suit la buse. */
const TitleCream: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.title2;
  if (f < a || f > b) return null;
  const reveal = clamp01((f - a) / 34);
  const out = sm((f - (b - 10)) / 10);
  const edge = reveal * 120 - 10;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: 1 - out, transform: `translateY(${-out * 20}px)` }}>
      <div
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 96,
          lineHeight: 1.08,
          color: CREAM,
          textShadow: shadow,
          WebkitMaskImage: `linear-gradient(90deg, black ${edge}%, transparent ${edge + 10}%)`,
        }}
      >
        Une touche
        <br />
        de douceur
      </div>
      {/* filet de crème qui se trace sous le texte */}
      <svg width="600" height="60" viewBox="0 0 600 60" style={{ display: "block", margin: "6px auto 0" }}>
        <path d="M20 30 C 120 6, 200 54, 300 30 S 480 6, 580 30" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" strokeDasharray="640" strokeDashoffset={640 * (1 - reveal)} />
      </svg>
    </div>
  );
};

/** Étiquette de prix suspendue (balancement amorti), nom et prix réels. */
const PriceTag: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const at = T.tags[i];
  const shotEnd = [428, 512, 602, 700][i];
  const t = f - at;
  if (t < 0 || f >= shotEnd) return null;
  const drop = ease(clamp01(t / 12), "o");
  const swing = Math.sin(t * 0.28) * 9 * Math.exp(-t / 22);
  const out = sm((f - (shotEnd - 8)) / 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290 - (1 - drop) * 260, display: "flex", justifyContent: "center", opacity: drop * (1 - out) }}>
      <div style={{ transformOrigin: "50% -90px", transform: `rotate(${swing}deg)` }}>
        <div style={{ position: "absolute", left: "50%", top: -90, width: 2, height: 90, background: GOLD, opacity: 0.8 }} />
        <div
          style={{
            position: "relative",
            minWidth: 560,
            padding: "30px 46px 34px",
            borderRadius: 26,
            background: "linear-gradient(180deg, #fbf3e3, #f1e2c6)",
            border: `3px solid ${GOLD}`,
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            textAlign: "center",
            color: "#4a1a1a",
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: 12, width: 16, height: 16, marginLeft: -8, borderRadius: 8, border: `2px solid ${GOLD}`, background: "#0d0705" }} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: "#9a7432", marginTop: 8 }}>{`N° ${i + 1}`}</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, lineHeight: 1.1, margin: "6px 0 10px" }}>{NAMES[i]}</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: "#7a1422" }}>{PRICES[i]}</div>
        </div>
      </div>
    </div>
  );
};

/** « Quatre créations à partager » : les mots arrivent en courbe. */
const TitleFour: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.title3;
  if (f < a || f > b + 20) return null;
  const words = [
    { w: "Quatre", size: 128, from: [-500, -120] },
    { w: "créations", size: 92, from: [520, -60] },
    { w: "à partager", size: 92, from: [-480, 80] },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", color: CREAM, textShadow: shadow }}>
      {words.map((w, k) => {
        const t = clamp01((f - a - k * 7) / 16);
        const e = ease(t, "back");
        // trajectoire courbe : arc de cercle vers la place finale
        const arc = Math.sin(t * Math.PI) * 60;
        return (
          <div
            key={k}
            style={{
              fontSize: w.size,
              lineHeight: 1.04,
              color: k === 0 ? GOLD : CREAM,
              opacity: Math.min(1, t * 2),
              transform: `translate(${w.from[0] * (1 - e)}px, ${w.from[1] * (1 - e) - arc}px) rotate(${(1 - e) * (k % 2 ? 10 : -10)}deg)`,
            }}
          >
            {w.w}
          </div>
        );
      })}
    </div>
  );
};

/** Rideau de ruban doré qui balaie l'écran vers le clap de fin. */
const RibbonWipe: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.wipe;
  if (f < a || f > b + 6) return null;
  const t = ease(clamp01((f - a) / (b - a)), "io");
  const y = 2400 - t * 3200;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b88a3e" />
          <stop offset="0.35" stopColor="#f6dc9c" />
          <stop offset="0.6" stopColor="#d4a656" />
          <stop offset="1" stopColor="#9c7130" />
        </linearGradient>
      </defs>
      <g transform={`translate(0 ${y}) rotate(-18 540 0)`}>
        <rect x="-600" y="-40" width="2400" height="4200" fill="#f6efe2" />
        <path d="M-600 -40 C 0 -120, 600 60, 1800 -60 L 1800 120 C 600 220, 0 40, -600 120 Z" fill="url(#rib)" />
        <path d="M-600 -10 C 0 -90, 600 90, 1800 -30" fill="none" stroke="#fff4d4" strokeWidth="5" opacity="0.7" />
      </g>
    </svg>
  );
};

/** Clap de fin : le logo officiel, intact, sur fond crème. */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.wipe[1] - 4) return null;
  const logo = sm((f - T.logo) / 22);
  const e = T.end;
  const o = (k: number) => sm((f - e[k]) / 16);
  const y = (k: number) => (1 - sm((f - e[k]) / 20)) * 22;
  const glints = Array.from({ length: 26 }, (_, k) => {
    const x = (k * 397) % 1080;
    const yy = ((k * 211 + f * (0.6 + (k % 5) * 0.2)) % 2100) - 100;
    return { x, y: 1920 - yy, s: 3 + (k % 4) * 2, a: 0.25 + 0.25 * Math.sin(f * 0.15 + k) };
  });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, #fbf5ea 0%, #f3e8d4 70%, #eadbc0 100%)" }}>
      {glints.map((g, k) => (
        <div key={k} style={{ position: "absolute", left: g.x, top: g.y, width: g.s, height: g.s, borderRadius: g.s, background: "#d9b35f", opacity: g.a * logo }} />
      ))}
      {/* logo officiel : fichier d'origine, proportions et couleurs inchangées */}
      <Img
        src={staticFile("brand/logo-la-marilyn.png")}
        style={{ position: "absolute", left: 540 - 254, top: 430, width: 508, height: 492, opacity: logo, transform: `scale(${0.92 + 0.08 * logo})` }}
      />
      <div style={{ position: "absolute", left: 70, right: 70, top: 990, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 66, lineHeight: 1.15, color: "#5a1420", opacity: o(0), transform: `translateY(${y(0)}px)` }}>
        Pour les fêtes,
        <br />
        partagez la gourmandise.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1196, textAlign: "center", opacity: o(1), transform: `translateY(${y(1)}px)` }}>
        <div style={{ height: 2, width: 240, margin: "0 auto 26px", background: `linear-gradient(90deg, transparent, #b88a3e, transparent)` }} />
        <div style={{ fontFamily: SERIF, fontSize: 54, color: "#3a2216" }}>Découvrez nos bûches de Noël</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1348, textAlign: "center", opacity: o(2), transform: `translateY(${y(2)}px)` }}>
        <span style={{ display: "inline-block", padding: "18px 38px", borderRadius: 999, background: "#5a1420", fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fbf3e3", letterSpacing: 0.5 }}>
          la-marilyn-patisserie.vercel.app
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1478, textAlign: "center", fontFamily: SANS, fontSize: 22, color: "rgba(58,34,22,0.5)", opacity: o(2) }}>
        Images de synthèse stylisées — visuels non contractuels.
      </div>
    </AbsoluteFill>
  );
};

const Overlays: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <TitleGears f={f} />
    <TitleCream f={f} />
    {[0, 1, 2, 3].map((i) => (
      <PriceTag key={i} f={f} i={i} />
    ))}
    <TitleFour f={f} />
    <EndCard f={f} />
    <RibbonWipe f={f} />
  </AbsoluteFill>
);

/* -------------------------------------------------------------- le film */
export const LutinsFilm: React.FC<{ withAudio?: boolean; at?: number }> = ({ withAudio = true, at }) => {
  const frame = useCurrentFrame();
  const f = at ?? frame;
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Polices (bon de commande)"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: "#0d0705" }}>
      {ready && f < T.wipe[1] + 4 && (
        <ThreeCanvas width={width} height={height} camera={{ fov: 40, position: [0, 2, 5], near: 0.02, far: 60 }} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene f={f} />
        </ThreeCanvas>
      )}
      <Overlays f={f} />
      {withAudio && <Audio src={staticFile("lutins/audio/mix.wav")} />}
    </AbsoluteFill>
  );
};

export const LutinsCover: React.FC = () => <LutinsFilm withAudio={false} at={1150} />;
export const _l = [lampLevel, LAMPS_X];
