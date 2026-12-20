/**
 * « La Marilyn : Noël se prépare à l'atelier » — film 3D vertical
 * (1080×1920, 30 i/s, 48 s). Atelier miniature, quatre lutins, quatre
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
import { bump, clamp01, ease, springAt } from "./anim";
import qr from "./data/qr.json";
import { DESK, LOG_TOP, NAMES, PRICES, ST, STAMP_DESK, T, beltDist } from "./layout";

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
const WHITE = "#fffaf1";
const CHAMP = "#ecd3a0";
const VIOLET = "#4a1a9e";
/** Ombre portée nette + halo : contraste élevé sur n'importe quel fond. */
const punch = "0 6px 0 rgba(36,5,12,0.9), 0 16px 34px rgba(0,0,0,0.6)";
const KIN: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, textTransform: "uppercase", color: WHITE, textShadow: punch, whiteSpace: "pre" };

/**
 * 1. « LA MAGIE » — les lettres sont posées par le grand engrenage : chacune
 * pivote autour de son axe et se verrouille sur un cran (même cadence que le
 * cliquetis), puis la rotation continue les emporte.
 */
const WordMagie: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.txtMagie;
  if (f < a || f > b + 2) return null;
  const AXIS = 600; // distance (px) entre la ligne et l'axe de l'engrenage, sous le texte
  let n = 0;
  const line = (txt: string, size: number, color: string, top: number, spacing: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", ...KIN, fontSize: size, lineHeight: 1, letterSpacing: spacing, color }}>
      {txt.split("").map((ch, ci) => {
        const at = a + 3 * n++;
        const t = clamp01((f - at) / 6);
        const lock = ease(t, "back");
        const tick = bump(f, at + 4, at + 8);
        const leave = clamp01((f - (b - 10) - ci * 0.8) / 9);
        // petit arc (le cran avance d'une dent) : la lettre ne chevauche pas sa voisine
        const ang = (1 - lock) * -9 + ease(leave, "i") * 14;
        return (
          <span
            key={ci}
            style={{
              display: "inline-block",
              opacity: t > 0 ? Math.min(1, t * 2.2) * (1 - leave) : 0,
              transformOrigin: `50% ${AXIS}px`,
              transform: `rotate(${ang}deg) scale(${1 + tick * 0.07})`,
              color: tick > 0.35 ? GOLD : color,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
  return (
    <>
      {line("LA", 100, WHITE, 262, 28)}
      {line("MAGIE", 216, WHITE, 352, -4)}
    </>
  );
};

/**
 * 2. « EN PRÉPARATION » — le mot arrive avec le tapis, glisse à sa vitesse
 * sur un rail dont les crans défilent exactement comme le convoyeur, puis
 * repart vers la droite et sort du cadre.
 */
const WordPrep: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.txtPrep;
  if (f < a || f > b) return null;
  const xAt = (g: number) => {
    const inn = ease(clamp01((g - a) / 16), "o");
    const out = ease(clamp01((g - (b - 12)) / 12), "i");
    return (1 - inn) * -1150 + (g - a) * 0.9 + out * 1250;
  };
  const x = xAt(f);
  const v = xAt(f + 0.5) - xAt(f - 0.5);
  const skew = Math.max(-14, Math.min(14, -v * 0.22));
  const belt = beltDist(f) * 260; // les crans du rail suivent le tapis
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 300, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", transform: `translateX(${x}px) skewX(${skew}deg)` }}>
        <div style={{ ...KIN, fontSize: 70, letterSpacing: 22, color: CHAMP, lineHeight: 1 }}>EN</div>
        <div style={{ ...KIN, fontSize: 116, letterSpacing: -2, lineHeight: 1.08 }}>PRÉPARATION</div>
      </div>
      <svg width="1080" height="40" style={{ position: "absolute", left: 0, top: 214, opacity: clamp01((f - a) / 6) * (1 - clamp01((f - (b - 6)) / 6)) }}>
        <line x1="70" y1="20" x2="1010" y2="20" stroke={GOLD} strokeWidth="3" opacity="0.55" />
        <line x1="70" y1="20" x2="1010" y2="20" stroke={GOLD} strokeWidth="9" strokeDasharray="4 22" strokeDashoffset={-belt} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/**
 * 3. « À PARTAGER » — un ruban de satin violet traverse l'écran et dévoile le
 * mot sur son passage ; un nœud se forme au bout ; la poussée du paquet vers
 * le toboggan chasse le tout vers la droite.
 */
const WordShare: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.txtShare;
  if (f < a || f > b) return null;
  const sweep = ease(clamp01((f - a) / 14), "io"); // le ruban traverse
  const edge = -80 + sweep * 1240; // bord d'attaque du ruban (px)
  const bow = springAt(f, T.bow + 8, 12); // en même temps que le nœud du coffret à l'image
  const push = ease(clamp01((f - (b - 9)) / 9), "i") * 1300;
  const top = 300;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, height: 320, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${push}px) skewX(${-push * 0.008}deg)` }}>
        <svg width="1080" height="320" viewBox="0 0 1080 320" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="satinV" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a4de0" />
              <stop offset="0.35" stopColor="#5a28c4" />
              <stop offset="0.7" stopColor={VIOLET} />
              <stop offset="1" stopColor="#2e0f6e" />
            </linearGradient>
            <clipPath id="ribClip">
              <rect x="-200" y="0" width={edge + 200} height="320" />
            </clipPath>
          </defs>
          <g clipPath="url(#ribClip)">
            <path d="M-40 206 C 240 184, 520 228, 800 200 S 1040 196, 1120 204 L 1120 262 C 1040 254, 800 258, 520 280 S 240 244, -40 264 Z" fill="url(#satinV)" />
            <path d="M-40 214 C 240 192, 520 236, 800 208 S 1040 204, 1120 212" fill="none" stroke="#b79cff" strokeWidth="3" opacity="0.55" />
          </g>
          {/* le nœud se forme à droite du mot */}
          {bow > 0.01 && (
            <g transform={`translate(905 214) scale(${bow})`}>
              <path d="M0 0 C -30 -60, -95 -40, -80 -6 C -70 18, -25 10, 0 0 Z" fill="url(#satinV)" />
              <path d="M0 0 C 30 -60, 95 -40, 80 -6 C 70 18, 25 10, 0 0 Z" fill="url(#satinV)" />
              <path d="M-4 4 L -34 70 L -18 62 L -12 78 Z" fill="#3a138c" />
              <path d="M4 4 L 30 72 L 16 64 L 10 80 Z" fill="#3a138c" />
              <ellipse cx="0" cy="0" rx="15" ry="17" fill="#5a28c4" />
            </g>
          )}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 92,
            textAlign: "center",
            ...KIN,
            fontSize: 124,
            letterSpacing: -2,
            lineHeight: 1,
            WebkitMaskImage: `linear-gradient(90deg, black ${edge - 60}px, transparent ${edge}px)`,
          }}
        >
          À PARTAGER
        </div>
      </div>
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

/** Rideau de ruban doré qui balaie l'écran vers le clap de fin. */
const RibbonWipe: React.FC<{ f: number }> = ({ f }) => {
  const [a, b] = T.wipe;
  if (f < a || f > b + 8) return null;
  const t = ease(clamp01((f - a) / (b - a)), "io");
  const y = 2400 - t * 3200;
  const fade = 1 - clamp01((f - b) / 8); // le fond se fond dans celui du clap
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
      <g transform={`translate(0 ${y}) rotate(-18 540 0)`} opacity={fade}>
        <rect x="-600" y="-40" width="2400" height="4200" fill="#4a0b19" />
        <path d="M-600 -40 C 0 -120, 600 60, 1800 -60 L 1800 120 C 600 220, 0 40, -600 120 Z" fill="url(#rib)" />
        <path d="M-600 -10 C 0 -90, 600 90, 1800 -30" fill="none" stroke="#fff4d4" strokeWidth="5" opacity="0.7" />
      </g>
    </svg>
  );
};

/** QR code (segno, correction Q) : modules sombres sur fond blanc, marge de 4 modules. */
const QrCard: React.FC<{ size: number; reveal: number }> = ({ size, reveal }) => {
  const n = qr.size;
  const quiet = 4;
  const cell = size / (n + quiet * 2);
  const mid = (n - 1) / 2;
  const maxD = Math.hypot(mid, mid);
  return (
    <div style={{ width: size, height: size, borderRadius: 22, background: "#ffffff", boxShadow: `0 0 0 3px ${GOLD}, 0 24px 50px rgba(0,0,0,0.45)` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges">
        {qr.rows.map((row, y) =>
          row.split("").map((bit, x) => {
            if (bit !== "1") return null;
            const dd = Math.hypot(x - mid, y - mid) / maxD;
            const on = reveal >= 1 || reveal * 1.5 - dd > 0;
            if (!on) return null;
            return <rect key={`${x}-${y}`} x={(x + quiet) * cell} y={(y + quiet) * cell} width={cell + 0.5} height={cell + 0.5} fill="#1a0408" />;
          }),
        )}
      </svg>
    </div>
  );
};

/** Pictogramme de bulle de discussion avec combiné (générique, pas le logo de la marque WhatsApp). */
const ChatIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill="#5a0f1f" />
    <path d="M32 13c-10.5 0-19 7.9-19 17.6 0 4 1.4 7.6 3.8 10.6L14.6 50l9.4-3.1c2.5 1.1 5.2 1.7 8 1.7 10.5 0 19-7.9 19-17.6S42.5 13 32 13z" fill="none" stroke={WHITE} strokeWidth="3.4" strokeLinejoin="round" />
    <path d="M25.4 23.6c.7-.7 1.8-.6 2.3.2l1.6 2.6c.4.6.3 1.5-.3 2l-1.2 1.1c.9 2.2 2.7 4.1 5 5.1l1.1-1.2c.5-.6 1.4-.7 2-.3l2.6 1.6c.8.5.9 1.6.2 2.3l-1.4 1.4c-1 1-2.5 1.3-3.8.8-4.6-1.8-8.3-5.4-10.1-10-.5-1.3-.2-2.8.8-3.8z" fill={WHITE} />
  </svg>
);

/**
 * Clap de fin publicitaire : logo officiel (fichier d'origine, simple mise à
 * l'échelle), phrase d'invitation, CTA dominant, WhatsApp, QR code du site.
 * Une fois révélés, numéro et QR code restent parfaitement immobiles.
 */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.wipe[1] - 4) return null;
  const e = T.end;
  const logo = sm((f - T.logo) / 18);
  const ph = sm((f - e[0]) / 14);
  const cta = (k: number) => clamp01((f - e[1] - k * 3) / 9);
  const wa = sm((f - e[2]) / 12);
  const qrIn = sm((f - e[3]) / 10);
  const qrReveal = clamp01((f - e[3]) / 14);
  const bar = ease(clamp01((f - e[1] - 10) / 14), "io");
  // scintillements fixes, uniquement dans les marges (jamais sur le QR code ni les textes)
  const glints = [
    [70, 120], [190, 70], [330, 150], [760, 96], [905, 64], [1010, 170], [52, 760], [1030, 640], [44, 1320], [1036, 1260], [120, 1700], [960, 1760], [520, 1830], [300, 1640], [800, 1690],
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 38%, #6e1528 0%, #4a0b19 52%, #2a0510 100%)" }}>
      <div style={{ position: "absolute", inset: 34, borderRadius: 34, border: `2px solid rgba(233,207,154,0.45)` }} />
      {glints.map(([x, y], k) => {
        const tw = 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.11 + k * 1.7));
        const sz = 8 + (k % 3) * 5;
        return (
          <svg key={k} width={sz * 2} height={sz * 2} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x - sz, top: y - sz, opacity: logo * tw }}>
            <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill={GOLD} />
          </svg>
        );
      })}
      {/* logo officiel sur médaillon ivoire */}
      <div style={{ position: "absolute", left: 540 - 160, top: 222, width: 320, height: 320, borderRadius: 160, background: "radial-gradient(circle at 50% 40%, #fffdf8, #f4ead8)", boxShadow: `0 0 0 3px ${GOLD}, 0 18px 40px rgba(0,0,0,0.45)`, opacity: logo, transform: `scale(${0.9 + 0.1 * ease(logo, "back")})` }}>
        <Img src={staticFile("brand/logo-la-marilyn.png")} style={{ position: "absolute", left: 160 - 147, top: 160 - 142, width: 294, height: 285 }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 566, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 50, lineHeight: 1.12, color: CHAMP, opacity: ph, transform: `translateY(${(1 - ph) * 16}px)` }}>
        Pour les fêtes,
        <br />
        partagez la gourmandise.
      </div>
      {/* CTA dominant */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 702, textAlign: "center" }}>
        {["COMMANDEZ", "VOS BÛCHES"].map((w, k) => {
          const t = cta(k);
          const pop = ease(t, "back");
          return (
            <div key={k} style={{ ...KIN, fontSize: 118, lineHeight: 1.0, letterSpacing: -2, color: k ? GOLD : WHITE, opacity: Math.min(1, t * 2.5), transform: `translateY(${(1 - pop) * 50}px) scale(${1.18 - 0.18 * pop})` }}>
              {w}
            </div>
          );
        })}
        <div style={{ height: 6, width: 560 * bar, margin: "18px auto 0", borderRadius: 3, background: `linear-gradient(90deg, transparent, ${GOLD} 20%, ${GOLD} 80%, transparent)` }} />
      </div>
      {/* WhatsApp */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 972, display: "flex", justifyContent: "center", opacity: wa, transform: `translateY(${(1 - wa) * 24}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 40px 16px 18px", borderRadius: 999, background: WHITE, boxShadow: "0 16px 36px rgba(0,0,0,0.4)" }}>
          <ChatIcon s={76} />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: "#9a6a2a" }}>WHATSAPP</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: 0.5, color: "#2b0610", lineHeight: 1.05 }}>+237 694 76 89 72</div>
          </div>
        </div>
      </div>
      {/* QR code vers le site */}
      <div style={{ position: "absolute", left: 540 - 180, top: 1120, opacity: qrIn, transform: `scale(${0.94 + 0.06 * qrIn})` }}>
        <QrCard size={360} reveal={qrReveal} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1498, textAlign: "center", opacity: qrIn }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: WHITE }}>SCANNEZ POUR COMMANDER</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, color: CHAMP, marginTop: 6 }}>la-marilyn-patisserie.vercel.app</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1586, textAlign: "center", fontFamily: SANS, fontSize: 19, color: "rgba(236,211,160,0.55)", opacity: qrIn }}>
        Images de synthèse stylisées — visuels non contractuels.
      </div>
    </AbsoluteFill>
  );
};

const Overlays: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <WordMagie f={f} />
    <WordPrep f={f} />
    {[0, 1, 2, 3].map((i) => (
      <PriceTag key={i} f={f} i={i} />
    ))}
    <WordShare f={f} />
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
