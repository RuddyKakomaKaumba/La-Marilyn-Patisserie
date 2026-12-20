/**
 * L'atelier miniature : salle de bois et de laiton, guirlandes, fenêtres sur
 * la nuit étoilée, machine à commandes, cloche, levier et engrenages, tapis,
 * quatre postes de fabrication, emballage, toboggan, sapin et présentoir.
 * Tout est modélisé et animé en 3D (aucune photo).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Buche, LOG } from "../buches/Buche";
import { M } from "../buches/mats";
import { Gear } from "../buches/World";
import { Tree } from "../buches/Room";
import { satin } from "../buches/Ribbon";
import { beltTex, radial } from "../buches/tex";
import { rng } from "../buches/lib";
import { bump, clamp01, ease, springAt } from "./anim";
import {
  BELT_X0,
  BELT_X1,
  BELT_Y,
  DESK,
  DISPLAY,
  KINDS,
  LEVER,
  LOG_TOP,
  LOG_Y,
  MACHINE,
  PACK,
  PILE,
  ROPE,
  ST,
  STAMP_DESK,
  T,
  TREE,
  TUNNEL_X,
  WALK_Y,
  beltDist,
  floconTilt,
  logProgress,
  logX,
} from "./layout";

const sm = (t: number) => ease(clamp01(t), "io");

/* ------------------------------------------------------------ éclairages */
export const LAMPS_X = [-3.0, 0, 2.2, 4.4, 6.6, 11, 15.4];
export const LAMP_Y = 2.25;
export const LAMP_Z = -0.15;
/** Allumage d'une lampe (cascade), avec petit grésillement à l'allumage. */
export function lampLevel(k: number, f: number) {
  const t = f - T.lamps[k];
  if (t < 0) return 0;
  const flick = t < 6 ? (Math.sin(t * 5.1) > 0 ? 1 : 0.35) : 1;
  return clamp01(t / 4) * flick;
}
/** Éveil général de l'atelier (0 : nuit, 1 : toutes lampes). */
export const wake = (f: number) => sm((f - T.lamps[0]) / (T.lamps[6] + 14 - T.lamps[0]));
export const treeLevel = (f: number) => sm((f - T.tree) / 10);

/* ---------------------------------------------------------- textures */
const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    texCache.set(key, t);
  }
  return t;
}

const nightTex = () =>
  canvasTex("night", 512, 768, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 768);
    grd.addColorStop(0, "#070d1f");
    grd.addColorStop(0.7, "#14213f");
    grd.addColorStop(1, "#283a5e");
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 768);
    const r = rng(404);
    for (let k = 0; k < 260; k++) {
      const x = r() * 512;
      const y = r() * 620;
      const s = r() < 0.08 ? 2.2 : r() * 1.3 + 0.3;
      g.fillStyle = `rgba(255,${235 + r() * 20},${210 + r() * 40},${0.5 + r() * 0.5})`;
      g.beginPath();
      g.arc(x, y, s, 0, Math.PI * 2);
      g.fill();
    }
    // collines enneigées
    g.fillStyle = "#c6d3ea";
    g.beginPath();
    g.moveTo(0, 690);
    for (let x = 0; x <= 512; x += 16) g.lineTo(x, 680 - Math.sin(x / 70) * 22 - Math.sin(x / 23) * 6);
    g.lineTo(512, 768);
    g.lineTo(0, 768);
    g.fill();
  });

/** Bon de commande imprimé (les quatre créations réelles, sans autre mention inventée). */
export const ticketTex = (stamped: boolean) =>
  canvasTex(`ticket${stamped}`, 384, 640, (g) => {
    g.fillStyle = "#fbf4e4";
    g.fillRect(0, 0, 384, 640);
    g.fillStyle = "#7a1422";
    g.fillRect(0, 0, 384, 18);
    g.textAlign = "center";
    g.fillStyle = "#3a2216";
    g.font = `700 30px "DM Sans", sans-serif`;
    g.fillText("COMMANDE", 192, 82);
    g.font = `italic 500 40px "Newsreader", serif`;
    g.fillText("de Noël", 192, 128);
    g.strokeStyle = "rgba(58,34,22,0.4)";
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(30, 158);
    g.lineTo(354, 158);
    g.stroke();
    g.setLineDash([]);
    g.textAlign = "left";
    g.font = `500 25px "DM Sans", sans-serif`;
    ["Écrin Vanillé & Coco", "Flocon de Coco", "Praliné Chocolat", "Fraise Velours"].forEach((n, k) => {
      g.fillStyle = "#3a2216";
      g.fillText(`☐  ${n}`, 34, 214 + k * 58);
    });
    if (stamped) {
      g.save();
      g.translate(192, 520);
      g.rotate(-0.16);
      g.strokeStyle = "rgba(160,20,36,0.88)";
      g.lineWidth = 7;
      g.strokeRect(-150, -52, 300, 104);
      g.lineWidth = 2.5;
      g.strokeRect(-140, -42, 280, 84);
      g.fillStyle = "rgba(160,20,36,0.9)";
      g.font = `800 62px "DM Sans", sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("VALIDÉ", 0, 4);
      g.restore();
      g.fillStyle = "rgba(160,20,36,0.9)";
      g.font = `800 30px "DM Sans", sans-serif`;
      ["✓", "✓", "✓", "✓"].forEach((c, k) => g.fillText(c, 37, 214 + k * 58));
    }
  });

/* ------------------------------------------------------------- la salle */
const Room: React.FC<{ f: number }> = ({ f }) => {
  const night = nightTex();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8, 0, 0]} receiveShadow material={M.wood()}>
        <planeGeometry args={[40, 12]} />
      </mesh>
      {/* Mur du fond : lambris vert sapin, enduit chaud, fenêtres sur la nuit */}
      <mesh position={[8, 0.55, -2.45]} receiveShadow material={M.fir()}>
        <boxGeometry args={[40, 1.1, 0.1]} />
      </mesh>
      <mesh position={[8, 1.12, -2.38]} material={M.brass()}>
        <boxGeometry args={[40, 0.04, 0.05]} />
      </mesh>
      {[-5, 1.1, 5.5, 9.9, 14.3, 20].map((x, k) => (
        <group key={k}>
          {/* pans de mur entre les fenêtres */}
          <mesh position={[x + 2.2, 2.6, -2.5]} receiveShadow>
            <boxGeometry args={[2.6, 2.9, 0.1]} />
            <meshStandardMaterial color="#4a2e24" roughness={0.95} />
          </mesh>
        </group>
      ))}
      {[-1.6, 3.3, 7.7, 12.1, 16.5].map((x) => (
        <group key={x} position={[x + 0.8, 2.45, -2.6]}>
          <mesh position={[0, 0, -0.3]}>
            <planeGeometry args={[1.9, 2.6]} />
            <meshBasicMaterial map={night} toneMapped={false} color="#c8d4ff" />
          </mesh>
          {/* châssis et petits bois */}
          {[-0.9, 0, 0.9].map((dx) => (
            <mesh key={dx} position={[dx, 0, 0]} material={M.woodDark()} castShadow>
              <boxGeometry args={[0.07, 2.6, 0.08]} />
            </mesh>
          ))}
          {[-1.27, 0, 1.27].map((dy) => (
            <mesh key={dy} position={[0, dy, 0]} material={M.woodDark()}>
              <boxGeometry args={[1.9, 0.07, 0.08]} />
            </mesh>
          ))}
          {/* neige accumulée sur l'appui */}
          <mesh position={[0, -1.3, 0.08]} material={M.cream()}>
            <boxGeometry args={[1.95, 0.05, 0.22]} />
          </mesh>
        </group>
      ))}
      <mesh position={[8, 4.0, -2.5]}>
        <boxGeometry args={[40, 1.2, 0.1]} />
        <meshStandardMaterial color="#3a241c" roughness={0.95} />
      </mesh>
      {/* Mur de gauche (réception) */}
      <mesh position={[-5.4, 2, 0]} receiveShadow>
        <boxGeometry args={[0.1, 4, 8]} />
        <meshStandardMaterial color="#4a2e24" roughness={0.95} />
      </mesh>
      {/* Poutres du plafond */}
      {[-4, -1, 2, 5, 8, 11, 14, 17, 20].map((x) => (
        <mesh key={x} position={[x, 3.45, 0]} material={M.woodDark()} castShadow>
          <boxGeometry args={[0.22, 0.26, 7]} />
        </mesh>
      ))}
      <mesh position={[8, 3.62, 0]}>
        <boxGeometry args={[40, 0.1, 7]} />
        <meshStandardMaterial color="#24150f" roughness={1} />
      </mesh>
      <Garlands f={f} />
    </group>
  );
};

/** Guirlandes lumineuses en chaînette le long du mur et sous les poutres. */
const Garlands: React.FC<{ f: number }> = ({ f }) => {
  const bulbs = useMemo(() => {
    const out: { p: THREE.Vector3; x: number; c: number; tw: number }[] = [];
    const r = rng(88);
    // le long du mur du fond, en festons
    for (let x = -5; x < 22; x += 0.16) {
      const u = ((x + 5) % 1.6) / 1.6;
      out.push({ p: new THREE.Vector3(x, 3.15 - Math.sin(u * Math.PI) * 0.32, -2.3), x, c: Math.floor(r() * 3), tw: r() * 6 });
    }
    // sous les poutres, vers la caméra
    for (const bx of [-1, 5, 11, 17]) {
      for (let z = -2.3; z < 2.6; z += 0.16) {
        const u = (z + 2.3) / 4.9;
        out.push({ p: new THREE.Vector3(bx + 0.14, 3.3 - Math.sin(u * Math.PI) * 0.45, z), x: bx, c: Math.floor(r() * 3), tw: r() * 6 });
      }
    }
    return out;
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bulbs.flatMap((b) => [b.p.x, b.p.y, b.p.z])), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(bulbs.length * 3), 3));
    return g;
  }, [bulbs]);
  const col = geo.attributes.color as THREE.BufferAttribute;
  const cols = [new THREE.Color("#ffd38a"), new THREE.Color("#fff0d0"), new THREE.Color("#ff9f5a")];
  bulbs.forEach((b, k) => {
    // la guirlande s'allume en suivant la cascade des lampes (selon x)
    const on = clamp01((f - (T.lamps[0] + ((b.x + 5) / 27) * (T.lamps[6] - T.lamps[0] + 8))) / 5);
    const a = on * (0.75 + 0.25 * Math.sin(f * 0.12 + b.tw)) * 2.2 + 0.03;
    col.setXYZ(k, cols[b.c].r * a, cols[b.c].g * a, cols[b.c].b * a);
  });
  col.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={radial()} vertexColors size={0.075} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  );
};

/** Suspensions de laiton au-dessus des postes (elles s'allument en cascade). */
const Lamps: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {LAMPS_X.map((x, k) => {
      const l = lampLevel(k, f);
      return (
        <group key={k} position={[x, LAMP_Y, LAMP_Z]}>
          <mesh position={[0, 0.7, 0]} material={M.iron()}>
            <cylinderGeometry args={[0.006, 0.006, 1.4, 6]} />
          </mesh>
          <mesh material={M.brass()} castShadow>
            <coneGeometry args={[0.2, 0.16, 32, 1, true]} />
          </mesh>
          <mesh position={[0, 0.09, 0]} material={M.brass()}>
            <cylinderGeometry args={[0.04, 0.05, 0.05, 16]} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.055, 20, 14]} />
            <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.12 + 3.2 * l)} toneMapped={false} />
          </mesh>
          {l > 0.01 && <pointLight position={[0, -0.12, 0]} intensity={4.2 * l} distance={6} decay={1.5} color="#ffc98a" />}
        </group>
      );
    })}
  </group>
);

/* ------------------------------------------------------------ réception */
/** Machine à commandes : tube pneumatique, capsule, voyant, bon imprimé. */
const OrderMachine: React.FC<{ f: number }> = ({ f }) => {
  const { x, y, z } = MACHINE;
  // la capsule tombe dans le tube puis rebondit dans le réceptacle
  const tFall = clamp01((f - T.capsule) / (T.thunk - T.capsule));
  const capY = f < T.thunk ? 2.9 - tFall * tFall * (2.9 - (y + 0.42)) : y + 0.42 + Math.max(0, Math.sin((f - T.thunk) / 2) * 0.05 * Math.exp(-(f - T.thunk) / 5));
  const flash = f >= T.lampFlash[0] && f <= T.lampFlash[1] ? (Math.sin((f - T.lampFlash[0]) * 0.75) > -0.2 ? 1 : 0.25) : f > T.lampFlash[1] ? 0.35 : 0.04;
  const paper = clamp01((f - T.ticket[0]) / (T.ticket[1] - T.ticket[0]));
  const taken = f >= T.grab;
  return (
    <group>
      <group position={[x, y, z]}>
        {/* corps de laiton riveté */}
        <mesh position={[0, 0.16, 0]} material={M.brass()} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.32, 0.3]} />
        </mesh>
        <mesh position={[0, 0.33, 0]} material={M.burgundyLacquer()} castShadow>
          <boxGeometry args={[0.46, 0.04, 0.34]} />
        </mesh>
        {/* réceptacle de verre */}
        <mesh position={[0, 0.47, 0]} material={M.glass()}>
          <cylinderGeometry args={[0.07, 0.07, 0.24, 24, 1, true]} />
        </mesh>
        {/* cadran */}
        <mesh position={[-0.1, 0.17, 0.151]} material={M.ceramic()}>
          <circleGeometry args={[0.065, 32]} />
        </mesh>
        <mesh position={[-0.1, 0.17, 0.153]} rotation={[0, 0, -0.4 - bump(f, T.thunk, T.thunk + 20) * 1.6]}>
          <boxGeometry args={[0.006, 0.05, 0.002]} />
          <meshStandardMaterial color="#3a1a10" />
        </mesh>
        {/* voyant rouge et or */}
        <mesh position={[0.12, 0.22, 0.152]}>
          <sphereGeometry args={[0.035, 20, 14]} />
          <meshBasicMaterial color={new THREE.Color("#ff4a3a").multiplyScalar(0.1 + 1.3 * flash)} toneMapped={false} />
        </mesh>
        {flash > 0.3 && <pointLight position={[0.12, 0.25, 0.3]} intensity={0.7 * flash} distance={2.2} color="#ff5a40" />}
        {/* fente d'impression et bon de commande qui sort */}
        <mesh position={[0.06, 0.05, 0.152]}>
          <boxGeometry args={[0.16, 0.012, 0.004]} />
          <meshStandardMaterial color="#1a0d08" />
        </mesh>
        {!taken && paper > 0 && (
          <mesh position={[0.06, 0.05 - 0.0, 0.155 + paper * 0.07]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
            <planeGeometry args={[0.14, 0.23 * paper]} />
            <meshStandardMaterial map={ticketTex(false)} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
        )}
      </group>
      {/* tube pneumatique jusqu'au plafond */}
      <mesh position={[x, (y + 0.59 + 3.5) / 2, z]} material={M.glass()}>
        <cylinderGeometry args={[0.06, 0.06, 3.5 - y - 0.59, 20, 1, true]} />
      </mesh>
      {[1.4, 2.1, 2.8].map((yy) => (
        <mesh key={yy} position={[x, yy, z]} material={M.brassPolished()}>
          <torusGeometry args={[0.065, 0.012, 8, 24]} />
        </mesh>
      ))}
      {/* capsule de cuivre */}
      <mesh position={[x, capY, z]} material={M.copper()} castShadow>
        <capsuleGeometry args={[0.045, 0.1, 8, 16]} />
      </mesh>
    </group>
  );
};

const Desk: React.FC = () => (
  <group position={[DESK.x, 0, DESK.z]}>
    <mesh position={[0, DESK.y - 0.025, 0]} material={M.woodDark()} castShadow receiveShadow>
      <boxGeometry args={[1.1, 0.05, 0.6]} />
    </mesh>
    <mesh position={[0, DESK.y / 2, 0.27]} material={M.burgundyLacquer()} castShadow receiveShadow>
      <boxGeometry args={[1.06, DESK.y - 0.05, 0.03]} />
    </mesh>
    <mesh position={[0, DESK.y - 0.07, 0.29]} material={M.gold()}>
      <boxGeometry args={[1.06, 0.015, 0.006]} />
    </mesh>
    {[-0.52, 0.52].map((dx) => (
      <mesh key={dx} position={[dx, DESK.y / 2, 0]} material={M.woodDark()} castShadow>
        <boxGeometry args={[0.05, DESK.y, 0.58]} />
      </mesh>
    ))}
    {/* piles de bons, encrier */}
    <mesh position={[0.32, DESK.y + 0.02, 0.0]} material={M.cream()} castShadow>
      <boxGeometry args={[0.16, 0.04, 0.22]} />
    </mesh>
    <mesh position={[0.12, DESK.y + 0.025, 0.12]} material={M.ceramic()}>
      <cylinderGeometry args={[0.03, 0.035, 0.05, 16]} />
    </mesh>
  </group>
);

/** Corde et cloche d'alerte. */
export const ropePull = (f: number) => (f < T.ropePull ? 0 : bump(f, T.ropePull - 2, T.ropePull + 16));
const Bell: React.FC<{ f: number }> = ({ f }) => {
  const pull = ropePull(f);
  const swing = f > T.bell ? Math.sin((f - T.bell) * 0.42) * 0.5 * Math.exp(-(f - T.bell) / 26) : 0;
  return (
    <group position={[ROPE.x, 0, ROPE.z]}>
      <group position={[0, 3.0, 0]} rotation={[0, 0, swing]}>
        <mesh position={[0, -0.12, 0]} material={M.brassPolished()} castShadow>
          <cylinderGeometry args={[0.07, 0.16, 0.26, 32, 1, true]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={M.brassPolished()}>
          <sphereGeometry args={[0.075, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[Math.sin(swing * 1.6) * 0.06, -0.22, 0]} material={M.iron()}>
          <sphereGeometry args={[0.03, 12, 8]} />
        </mesh>
      </group>
      <mesh position={[0, 3.3, 0]} material={M.woodDark()}>
        <boxGeometry args={[0.3, 0.06, 0.12]} />
      </mesh>
      {/* corde tressée et pompon */}
      <mesh position={[0, (2.95 + 0.98 - pull * 0.25) / 2, 0]} material={M.burgundy()}>
        <cylinderGeometry args={[0.012, 0.012, 2.95 - 0.98 + pull * 0.25, 8]} />
      </mesh>
      <mesh position={[0, 0.95 - pull * 0.25, 0]} material={M.gold()} castShadow>
        <sphereGeometry args={[0.045, 16, 12]} />
      </mesh>
    </group>
  );
};
export const ROPE_HANDLE_Y = (f: number) => 0.95 - ropePull(f) * 0.25;

/* ---------------------------------------------------- levier, engrenages */
export const leverAngle = (f: number) => {
  // repos : penché vers -x ; Bolt s'y suspend et le ramène vers +x
  const pre = bump(f, T.leverGrab + 6, T.leverPull) * 0.1;
  const pull = f < T.leverPull ? 0 : ease(clamp01((f - T.leverPull) / 7), "back");
  return 0.35 + pre - pull * 1.35;
};
export const LEVER_LEN = 0.5;
export const LEVER_PIVOT_Y = 0.36;
/** Position monde du pommeau du levier. */
export function leverKnob(f: number): [number, number, number] {
  const a = leverAngle(f);
  return [LEVER.x - Math.sin(a) * LEVER_LEN, LEVER_PIVOT_Y + Math.cos(a) * LEVER_LEN, LEVER.z];
}
export const gearAngle = (f: number) => {
  const t = f - T.gearKick;
  if (t < 0) return 0;
  // démarrage par crans (petits à-coups), puis rotation continue
  const steps = Math.min(t, 60);
  const crans = Math.floor(steps / 3) * 0.13 + ease((steps % 3) / 3, "o") * 0.13;
  return t < 60 ? crans : 60 / 3 * 0.13 + (t - 60) * 0.05;
};
const LeverRig: React.FC<{ f: number }> = ({ f }) => {
  const a = leverAngle(f);
  const g = gearAngle(f);
  return (
    <group>
      <group position={[LEVER.x, 0, LEVER.z]}>
        <mesh position={[0, 0.18, 0]} material={M.iron()} castShadow>
          <boxGeometry args={[0.22, 0.36, 0.26]} />
        </mesh>
        <mesh position={[0, LEVER_PIVOT_Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.brassPolished()}>
          <cylinderGeometry args={[0.05, 0.05, 0.3, 20]} />
        </mesh>
        <group position={[0, LEVER_PIVOT_Y, 0]} rotation={[0, 0, a]}>
          <mesh position={[0, LEVER_LEN / 2, 0]} material={M.brass()} castShadow>
            <cylinderGeometry args={[0.018, 0.024, LEVER_LEN, 12]} />
          </mesh>
          <mesh position={[0, LEVER_LEN, 0]} material={M.burgundyLacquer()} castShadow>
            <sphereGeometry args={[0.055, 20, 14]} />
          </mesh>
        </group>
      </group>
      {/* mur d'engrenages derrière le levier */}
      <group position={[-3.0, 0, -2.25]}>
        <mesh position={[0, 1.55, -0.05]} material={M.woodDark()} receiveShadow>
          <boxGeometry args={[2.4, 2.6, 0.06]} />
        </mesh>
        <Gear teeth={28} r={0.55} pos={[0, 1.6, 0.05]} angle={g} mat={M.gold()} depth={0.06} />
        <Gear teeth={14} r={0.29} pos={[0.79, 1.95, 0.08]} angle={-g * 2 + 0.11} mat={M.copper()} />
        <Gear teeth={20} r={0.4} pos={[-0.86, 1.05, 0.08]} angle={-g * 1.4} />
        <Gear teeth={12} r={0.24} pos={[-0.66, 2.2, 0.1]} angle={-g * 2.33} mat={M.brassPolished()} />
        <Gear teeth={18} r={0.36} pos={[0.6, 0.88, 0.1]} angle={-g * 1.55 + 0.2} mat={M.copper()} />
      </group>
      {/* arbre de transmission vers le tapis */}
      <mesh position={[-2.1, 0.22, -0.55]} rotation={[0, 0, Math.PI / 2]} material={M.brass()}>
        <cylinderGeometry args={[0.03, 0.03, 1.0, 12]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------- tapis, tunnel */
const Conveyor: React.FC<{ f: number }> = ({ f }) => {
  const len = BELT_X1 - TUNNEL_X + 0.2;
  const cx = (BELT_X1 + TUNNEL_X) / 2;
  const tex = useMemo(() => {
    const t = beltTex().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(len / 0.5, 1);
    t.rotation = 0;
    t.needsUpdate = true;
    return t;
  }, [len]);
  tex.offset.x = -beltDist(f) / 0.5;
  const roll = beltDist(f) / 0.09;
  return (
    <group>
      <mesh position={[cx, BELT_Y - 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[len, 1.0]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[cx, BELT_Y - 0.1, s * 0.53]} castShadow receiveShadow material={M.burgundyLacquer()}>
            <boxGeometry args={[len, 0.2, 0.05]} />
          </mesh>
          <mesh position={[cx, BELT_Y + 0.015, s * 0.55]} rotation={[0, 0, Math.PI / 2]} material={M.brass()}>
            <cylinderGeometry args={[0.018, 0.018, len, 10]} />
          </mesh>
        </group>
      ))}
      <mesh position={[BELT_X1, BELT_Y - 0.09, 0]} rotation={[Math.PI / 2, roll, 0]} material={M.brass()} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 1.08, 24]} />
      </mesh>
      {Array.from({ length: 10 }, (_, k) => TUNNEL_X + 0.5 + k * 1.9).map((x) => (
        <group key={x}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[x, (BELT_Y - 0.2) / 2, s * 0.46]} castShadow material={M.iron()}>
              <boxGeometry args={[0.06, BELT_Y - 0.2, 0.06]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* passerelle des lutins derrière le tapis */}
      <mesh position={[cx + 0.2, WALK_Y / 2, -0.95]} castShadow receiveShadow material={M.woodDark()}>
        <boxGeometry args={[len - 0.4, WALK_Y, 0.74]} />
      </mesh>
      <mesh position={[cx + 0.2, WALK_Y + 0.004, -0.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.wood()}>
        <planeGeometry args={[len - 0.4, 0.74]} />
      </mesh>
      {/* marchepied d'accès */}
      <mesh position={[TUNNEL_X + 0.0, 0.1, -0.95]} castShadow material={M.woodDark()}>
        <boxGeometry args={[0.3, 0.2, 0.6]} />
      </mesh>
    </group>
  );
};

/** Mur percé d'où sortent les plateaux (rideau de lanières de velours). */
const Tunnel: React.FC<{ f: number }> = ({ f }) => {
  const moving = clamp01(beltDist(f) - beltDist(f - 1)) * 6;
  return (
    <group position={[TUNNEL_X, 0, 0]}>
      <mesh position={[0, 1.95, 0]} material={M.woodDark()} castShadow receiveShadow>
        <boxGeometry args={[0.2, 1.7, 1.6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.55, s * 0.68]} material={M.woodDark()} castShadow>
          <boxGeometry args={[0.2, 1.1, 0.24]} />
        </mesh>
      ))}
      <mesh position={[0.11, 1.12, 0]} rotation={[0, Math.PI / 2, 0]} material={M.gold()}>
        <torusGeometry args={[0.56, 0.02, 8, 32, Math.PI]} />
      </mesh>
      {Array.from({ length: 8 }, (_, k) => (
        <mesh key={k} position={[0.12, 0.86, -0.49 + k * 0.14]} rotation={[0, 0, -moving * 0.5 * (0.7 + 0.3 * Math.sin(k + f * 0.4))]} material={M.burgundy()}>
          <boxGeometry args={[0.012, 0.56, 0.13]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------- postes */
const Gantry: React.FC<{ x: number; children?: React.ReactNode }> = ({ x, children }) => (
  <group position={[x, 0, 0]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 1.0, (BELT_Y + 1.95) / 2, -0.5]} material={M.brass()} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 1.95 - BELT_Y, 10]} />
      </mesh>
    ))}
    <mesh position={[0, 1.95, -0.5]} rotation={[0, 0, Math.PI / 2]} material={M.brass()} castShadow>
      <cylinderGeometry args={[0.026, 0.026, 2.1, 12]} />
    </mesh>
    {children}
  </group>
);

/** Poste 1 — Écrin : buse à perles d'or sur chariot, vanne à vapeur. */
const EcrinStation: React.FC<{ f: number }> = ({ f }) => {
  const p = logProgress(0, f);
  const kf = clamp01((p - 0.08) / 0.5) * 13;
  const k = Math.min(12, Math.floor(kf));
  const xk = (n: number) => -0.72 + (Math.min(12, n) / 12) * 1.44;
  let x = xk(k) + (xk(k + 1) - xk(k)) * sm((kf - k - 0.45) / 0.55);
  const descend = sm((f - T.nozzle[0]) / 10) * (1 - sm((f - T.nozzle[1] - 4) / 12));
  if (p < 0.08) x = -1.0 + sm(p / 0.08) * 0.28;
  if (f > T.nozzle[1]) x = xk(12) + sm((f - T.nozzle[1]) / 14) * 0.3;
  const pulse = kf - k < 0.2 && f < T.nozzle[1] && k !== 6 ? Math.sin(((kf - k) / 0.2) * Math.PI) : 0;
  return (
    <Gantry x={ST[0]}>
      <group position={[x, 1.95 - 0.55 + (1 - descend) * 0.4, -0.5]}>
        <mesh position={[0, 0.45, 0]} material={M.iron()}>
          <cylinderGeometry args={[0.012, 0.012, 0.6, 8]} />
        </mesh>
        <group position={[0, 0, 0.5]}>
          <mesh position={[0, 0.2, 0]} material={M.glass()}>
            <sphereGeometry args={[0.14, 24, 18]} />
          </mesh>
          {Array.from({ length: 12 }, (_, n) => (
            <mesh key={n} position={[Math.sin(n * 2.4) * 0.07, 0.14 + (n % 4) * 0.03, Math.cos(n * 2.4) * 0.07]} material={M.gold()}>
              <sphereGeometry args={[0.026, 10, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 0.0, 0]} material={M.brassPolished()} castShadow>
            <coneGeometry args={[0.06, 0.2, 24]} />
          </mesh>
          <mesh position={[0, -0.12, 0]}>
            <sphereGeometry args={[0.012, 8, 6]} />
            <meshBasicMaterial color={new THREE.Color("#ffd08a").multiplyScalar(1 + 3 * pulse)} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.0, -0.25]} rotation={[Math.PI / 2, 0, 0]} material={M.iron()}>
            <cylinderGeometry args={[0.01, 0.01, 0.5, 6]} />
          </mesh>
        </group>
      </group>
      {/* vanne à vapeur (coupable du bonnet envolé) */}
      <group position={[-1.5, WALK_Y + 0.55, -0.62]}>
        <mesh material={M.copper()} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.22, 20]} />
        </mesh>
        <mesh position={[0.08, 0.04, 0]} rotation={[0, 0, -Math.PI / 2]} material={M.brassPolished()}>
          <coneGeometry args={[0.03, 0.08, 12]} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, f > T.hatPuff ? 0.6 : 0]} material={M.burgundyLacquer()}>
          <torusGeometry args={[0.05, 0.01, 8, 20]} />
        </mesh>
      </group>
    </Gantry>
  );
};

/** Poste 2 — Flocon : tambour-tamis qui secoue le coco. */
const SieveStation: React.FC<{ f: number }> = ({ f }) => {
  const work = sm((f - T.sieve[0]) / 6) * (1 - sm((f - T.sieve[1]) / 10));
  const shake = Math.sin(f * 2.1) * 0.03 * work;
  const rain = useMemo(() => {
    const r = rng(31);
    return Array.from({ length: 220 }, () => ({ x: -0.7 + r() * 1.4, z: (r() - 0.5) * 0.4, ph: r(), s: 0.6 + r() * 0.8 }));
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rain.length * 3), 3));
    return g;
  }, [rain]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const top = 1.62;
  rain.forEach((d, k) => {
    const t = (f * 0.05 * d.s + d.ph) % 1;
    pos.setXYZ(k, d.x, work > 0.02 ? top - t * (top - LOG_TOP) : -10, d.z * (0.6 + t * 0.6));
  });
  pos.needsUpdate = true;
  return (
    <Gantry x={ST[1]}>
      <group position={[shake, top + 0.12, 0]} rotation={[f * 0.08 * work, 0, Math.PI / 2]}>
        <mesh material={M.brass()} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 1.5, 32, 1, true]} />
        </mesh>
        <mesh material={M.cream()}>
          <cylinderGeometry args={[0.15, 0.15, 1.46, 32]} />
        </mesh>
        {[-0.75, 0.75].map((y) => (
          <mesh key={y} position={[0, y, 0]} material={M.brassPolished()}>
            <torusGeometry args={[0.165, 0.016, 8, 32]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, top + 0.12, -0.25]} rotation={[0, 0, 0]} material={M.iron()}>
        <boxGeometry args={[0.04, 0.04, 0.62]} />
      </mesh>
      <points geometry={geo}>
        <pointsMaterial map={radial()} color="#ffffff" size={0.028} transparent opacity={0.95} depthWrite={false} />
      </points>
    </Gantry>
  );
};

/** Nuage de coco qui avale le lutin puis se dissipe. */
export const Cloud: React.FC<{ f: number; at: number; pos: [number, number, number]; size?: number; dur?: number; color?: string; seed?: number }> = ({ f, at, pos, size = 1, dur = 50, color = "#fbf8f2", seed = 5 }) => {
  const puffs = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 34 }, () => ({ dx: (r() - 0.5) * 1.1, dy: r() * 0.7, dz: (r() - 0.5) * 0.7, s: 0.25 + r() * 0.35, d: r() * 6, rot: r() * 6 }));
  }, [seed]);
  const t0 = f - at;
  if (t0 < 0 || t0 > dur + 30) return null;
  const tex = radial();
  return (
    <group position={pos}>
      {puffs.map((p, k) => {
        const t = Math.max(0, t0 - p.d);
        const grow = 1 - Math.exp(-t / 5);
        const fadeO = clamp01(1 - (t - dur * 0.55) / (dur * 0.6));
        return (
          <sprite key={k} position={[p.dx * grow * size, (p.dy * grow + t * 0.004) * size, p.dz * grow * size]} scale={[p.s * size * (0.4 + grow), p.s * size * (0.4 + grow), 1]}>
            <spriteMaterial map={tex} color={color} transparent opacity={0.85 * fadeO * Math.min(1, t / 2)} depthWrite={false} rotation={p.rot} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Poste 3 — Praliné : bac de nappage qui avance, manivelle tournée par Bolt. */
export const CRANK = { x: ST[2] - 1.15, y: WALK_Y + 0.4, z: -0.6 };
export const crankAngle = (f: number) => {
  const t = clamp01((f - T.crank[0]) / (T.crank[1] - T.crank[0]));
  return t * Math.PI * 2 * 3.2;
};
const GlazeStation: React.FC<{ f: number }> = ({ f }) => {
  const p = logProgress(2, f);
  const front = -LOG.len / 2 - 0.1 + sm(p / 0.55) * (LOG.len + 0.2);
  const pour = sm(p / 0.05) * (1 - sm((p - 0.55) / 0.05));
  const x = p <= 0 ? -1.0 : front + (p > 0.6 ? sm((p - 0.6) / 0.2) * 0.25 : 0);
  const sheetH = 1.62 - LOG_TOP;
  const ca = crankAngle(f);
  return (
    <Gantry x={ST[2]}>
      <group position={[x, 1.62, 0]}>
        <mesh position={[0, 0.25, -0.26]} material={M.iron()}>
          <boxGeometry args={[0.03, 0.5, 0.03]} />
        </mesh>
        <mesh position={[0, 0.05, 0]} material={M.copper()} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.82]} />
        </mesh>
        <mesh position={[0, 0.12, 0]} material={M.chocoGlaze()}>
          <boxGeometry args={[0.17, 0.02, 0.78]} />
        </mesh>
        {pour > 0.01 && (
          <mesh position={[0, -0.02 - (sheetH * pour) / 2, 0]} scale={[1, pour, 1]} material={M.chocoGlaze()}>
            <boxGeometry args={[0.016 + 0.005 * Math.sin(f * 0.8), sheetH, 0.72]} />
          </mesh>
        )}
      </group>
      {/* manivelle (roue à poignée) sur le côté de la passerelle */}
      <group position={[CRANK.x - ST[2], CRANK.y, CRANK.z]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={M.iron()}>
          <cylinderGeometry args={[0.02, 0.02, 0.12, 10]} />
        </mesh>
        <group rotation={[0, 0, -ca]} position={[0, 0, 0.06]}>
          <mesh material={M.brassPolished()} castShadow>
            <torusGeometry args={[0.14, 0.015, 8, 32]} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} rotation={[0, 0, (k * Math.PI) / 3]} material={M.brass()}>
              <boxGeometry args={[0.28, 0.014, 0.014]} />
            </mesh>
          ))}
          <mesh position={[0.14, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={M.burgundyLacquer()}>
            <cylinderGeometry args={[0.018, 0.018, 0.1, 10]} />
          </mesh>
        </group>
        <mesh position={[0, -0.3, -0.02]} material={M.iron()}>
          <boxGeometry args={[0.05, 0.6, 0.05]} />
        </mesh>
      </group>
    </Gantry>
  );
};
/** Position monde de la poignée de la manivelle (pour la main de Bolt). */
export function crankHandle(f: number): [number, number, number] {
  const a = -crankAngle(f);
  return [CRANK.x + Math.cos(a) * 0.14, CRANK.y + Math.sin(a) * 0.14, CRANK.z + 0.13];
}

/** Poste 4 — Fraise : arche de buses, brume de velours, poche à douille. */
const SprayStation: React.FC<{ f: number }> = ({ f }) => {
  const p = logProgress(3, f);
  const spray = sm((f - T.mist[0]) / 4) * (1 - sm((f - T.mist[1] + 6) / 8));
  const rk = clamp01((p - 0.53) / 0.2) * 7;
  const pipingX = -0.66 + Math.min(6, rk) * 0.22;
  const x = p < 0.5 ? 0.9 - sm(p / 0.5) * 1.8 : p < 0.55 ? pipingX : p < 0.75 ? pipingX : pipingX + sm((p - 0.75) / 0.15) * 0.6;
  return (
    <Gantry x={ST[3]}>
      {/* arche de buses fixe */}
      {[-0.6, -0.2, 0.2, 0.6].map((dx) => (
        <group key={dx} position={[dx, 1.5, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={M.brass()}>
            <torusGeometry args={[0.5, 0.018, 8, 40, Math.PI]} />
          </mesh>
          {[-0.4, 0, 0.4].map((z) => (
            <mesh key={z} position={[0, Math.sqrt(Math.max(0, 0.25 - z * z)) * 0 - 0.02 + (z === 0 ? 0 : -0.3 + Math.abs(z) * 0.4), z * 1.15]} material={M.brassPolished()}>
              <coneGeometry args={[0.02, 0.06, 10]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* réservoir de velours */}
      <mesh position={[0, 1.95, -0.3]} material={M.glass()}>
        <cylinderGeometry args={[0.12, 0.12, 0.35, 24]} />
      </mesh>
      <mesh position={[0, 1.91, -0.3]}>
        <cylinderGeometry args={[0.11, 0.11, 0.25, 24]} />
        <meshStandardMaterial color="#8a0c1c" roughness={0.4} />
      </mesh>
      {/* poche à douille sur chariot */}
      {p > 0.5 && (
        <group position={[x, LOG_TOP + 0.32, 0]}>
          <mesh material={M.piping()} castShadow>
            <coneGeometry args={[0.08, 0.3, 16]} />
          </mesh>
          <mesh position={[0, 0.25, 0]} material={M.iron()}>
            <cylinderGeometry args={[0.01, 0.01, 0.3, 6]} />
          </mesh>
        </group>
      )}
      {spray > 0.01 && <Mist f={f} level={spray} />}
    </Gantry>
  );
};
const Mist: React.FC<{ f: number; level: number }> = ({ f, level }) => {
  const d = useMemo(() => {
    const r = rng(61);
    return Array.from({ length: 46 }, () => ({ x: (r() - 0.5) * 1.8, z: (r() - 0.5) * 1.0, ph: r(), s: 0.3 + r() * 0.5, rot: r() * 6 }));
  }, []);
  const tex = radial();
  return (
    <group>
      {d.map((m, k) => {
        const t = (f * 0.03 + m.ph) % 1;
        return (
          <sprite key={k} position={[m.x * (0.6 + t * 0.6), 1.45 - t * 0.9, m.z * (0.6 + t)]} scale={[m.s * (0.6 + t * 1.2), m.s * (0.6 + t * 1.2), 1]}>
            <spriteMaterial map={tex} color="#b3122a" transparent opacity={0.55 * level * (1 - t * 0.5)} depthWrite={false} rotation={m.rot} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ----------------------------------------------------------- emballage */
/*
 * Le coffret s'inspire de l'Écrin gourmand La Marilyn (photos du site,
 * public/images/ecrin) : boîte rectangulaire entièrement blanche, couvercle
 * aimanté légèrement débordant qui se rabat depuis l'arrière, ruban de satin
 * violet profond noué en nœud sur la face avant. Aucune inscription.
 */
export const ECRIN_VIOLET = "#4a1a9e";
let whiteMat: THREE.MeshPhysicalMaterial | null = null;
export const ecrinWhite = () =>
  (whiteMat ??= new THREE.MeshPhysicalMaterial({ color: "#ebe8e3", roughness: 0.5, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0.12, clearcoatRoughness: 0.5 }));

/** Avancement de l'emballage de la bûche i : parois, couvercle, ruban, nœud. */
export function boxState(i: number, f: number) {
  const d = (3 - i) * 4;
  const lidT = clamp01((f - T.lid - d) / 10);
  const settleT = f - T.lid - d - 10;
  return {
    walls: sm((f - T.boxFold - d) / 16),
    /** 1 = couvercle grand ouvert, 0 = fermé (rebond amorti à la fermeture). */
    lidOpen: 1 - ease(lidT, "i") + (settleT > 0 ? Math.exp(-settleT / 3.5) * Math.abs(Math.sin(settleT * 0.9)) * 0.035 : 0),
    ribbon: sm((f - T.ribbon - d) / 12),
    bow: springAt(f, T.bow + d, 14),
  };
}
const BOX = { w: LOG.len + 0.26, h: 0.78, d: LOG.r * 2 + 0.28 };
const LID = { over: 0.025, t: 0.03, lip: 0.2 };

/** Géométries du nœud (boucle en goutte évidée, pan à bout en V), mises en cache par taille. */
const bowGeoCache = new Map<number, { loop: THREE.ExtrudeGeometry; tail: THREE.ExtrudeGeometry }>();
const bowGeo = (r: number) => {
  let g = bowGeoCache.get(r);
  if (!g) {
    const L = 2.3 * r;
    const loop = new THREE.Shape();
    loop.moveTo(0, 0.28 * r);
    loop.bezierCurveTo(0.55 * L, 1.15 * r, 1.12 * L, 0.95 * r, 1.04 * L, 0);
    loop.bezierCurveTo(1.12 * L, -0.85 * r, 0.55 * L, -0.95 * r, 0, -0.28 * r);
    loop.closePath();
    const hole = new THREE.Path();
    hole.moveTo(0.42 * L, 0.06 * r);
    hole.bezierCurveTo(0.62 * L, 0.42 * r, 0.84 * L, 0.38 * r, 0.82 * L, 0);
    hole.bezierCurveTo(0.84 * L, -0.3 * r, 0.62 * L, -0.34 * r, 0.42 * L, -0.05 * r);
    hole.closePath();
    void hole; // boucle pleine : plus lisible à cette taille
    const w = 0.5 * r;
    const Lt = 1.45 * r;
    const tail = new THREE.Shape();
    tail.moveTo(-w / 2, 0);
    tail.lineTo(w / 2, 0);
    tail.lineTo(w / 2 + 0.12 * r, -Lt);
    tail.lineTo(0.06 * r, -Lt + 0.3 * r);
    tail.lineTo(-w / 2 + 0.1 * r, -Lt - 0.06 * r);
    tail.closePath();
    const opts = { depth: 0.004, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3, curveSegments: 28 };
    g = { loop: new THREE.ExtrudeGeometry(loop, opts), tail: new THREE.ExtrudeGeometry(tail, opts) };
    bowGeoCache.set(r, g);
  }
  return g;
};

/** Nœud de satin vu de face : deux boucles, le nœud central, deux pans. */
export const SatinBow: React.FC<{ r: number; k?: number }> = ({ r, k = 1 }) => {
  const g = bowGeo(r);
  return (
    <group scale={k}>
      {[-1, 1].map((side) => (
        <group key={side} rotation={[0.38, side * 0.28, side * 0.3]} scale={[side, 1, 1]}>
          <mesh geometry={g.loop} material={satin(ECRIN_VIOLET)} castShadow />
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * r * 0.12, -r * 0.1, -0.006]} rotation={[0.08, side * 0.2, side * 0.36]}>
          <mesh geometry={g.tail} material={satin(ECRIN_VIOLET)} castShadow />
        </group>
      ))}
      <mesh position={[0, 0, 0.012]} scale={[0.95, 0.95, 0.38]} material={satin(ECRIN_VIOLET)} castShadow>
        <sphereGeometry args={[r * 0.34, 20, 14]} />
      </mesh>
    </group>
  );
};

/** Coffret fermé (dernier cadeau, cadeaux au pied du sapin). Nœud sur la face +z. */
export const EcrinGift: React.FC<{ pos: [number, number, number]; size: [number, number, number]; rot?: number }> = ({ pos, size, rot = 0 }) => {
  const [w, h, d] = size;
  const lip = h * 0.3;
  const r = Math.min(w, h) * 0.16;
  return (
    <group position={[pos[0], pos[1], pos[2]]} rotation={[0, rot, 0]}>
      <mesh position={[0, (h - lip) / 2, 0]} material={ecrinWhite()} castShadow receiveShadow>
        <boxGeometry args={[w, h - lip, d]} />
      </mesh>
      {/* couvercle débordant */}
      <mesh position={[0, h - lip / 2, 0]} material={ecrinWhite()} castShadow receiveShadow>
        <boxGeometry args={[w + 0.012, lip, d + 0.012]} />
      </mesh>
      <mesh position={[0, h / 2, d / 2 + 0.008]} material={satin(ECRIN_VIOLET)}>
        <boxGeometry args={[r * 0.55, h, 0.004]} />
      </mesh>
      <group position={[0, h - lip, d / 2 + 0.014]}>
        <SatinBow r={r} />
      </group>
    </group>
  );
};

const PackBox: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const s = boxState(i, f);
  if (s.walls <= 0.001) return null;
  const by = -LOG.r * LOG.sy - 0.024; // base (dessus du tapis) en repère bûche
  const W = BOX.w + LID.over * 2;
  const D = BOX.d + LID.over * 2;
  const seam = by + BOX.h - LID.lip; // bas du rabat : c'est là que le nœud se noue
  const rib = 0.075;
  return (
    <group>
      {/* parois qui se déplient du plateau (le couvercle est solidaire de la paroi arrière) */}
      {[
        [0, BOX.d / 2, 0],
        [0, -BOX.d / 2, Math.PI],
        [BOX.w / 2, 0, -Math.PI / 2],
        [-BOX.w / 2, 0, Math.PI / 2],
      ].map(([dx, dz, ry], k) => {
        const len = k < 2 ? BOX.w : BOX.d;
        const ang = (1 - s.walls) * (Math.PI / 2) * 0.98;
        return (
          <group key={k} position={[dx, by, dz]} rotation={[0, ry, 0]}>
            <group rotation={[ang, 0, 0]}>
              <mesh position={[0, BOX.h / 2, 0]} material={ecrinWhite()} castShadow receiveShadow>
                <boxGeometry args={[len, BOX.h, 0.02]} />
              </mesh>
              {k === 1 && (
                <group position={[0, BOX.h, -0.01]} rotation={[1.95 * s.lidOpen, 0, 0]}>
                  {/* dessus du couvercle */}
                  <mesh position={[0, LID.t / 2, -D / 2 + LID.over]} material={ecrinWhite()} castShadow receiveShadow>
                    <boxGeometry args={[W, LID.t, D]} />
                  </mesh>
                  {/* rabat avant aimanté */}
                  <mesh position={[0, LID.t - LID.lip / 2, -D + LID.over]} material={ecrinWhite()} castShadow receiveShadow>
                    <boxGeometry args={[W, LID.lip, 0.022]} />
                  </mesh>
                  {/* rabats latéraux */}
                  {[-1, 1].map((sd) => (
                    <mesh key={sd} position={[(sd * W) / 2, LID.t - LID.lip / 2, -D / 2 + LID.over]} material={ecrinWhite()} castShadow>
                      <boxGeometry args={[0.022, LID.lip, D]} />
                    </mesh>
                  ))}
                </group>
              )}
            </group>
          </group>
        );
      })}
      {/* ruban de satin violet : il descend du couvercle et remonte de la base jusqu'au nœud */}
      {s.ribbon > 0 && (
        <>
          <mesh position={[0, seam + ((LID.lip + LID.t) * s.ribbon) / 2, BOX.d / 2 + LID.over + 0.026]} material={satin(ECRIN_VIOLET)}>
            <boxGeometry args={[rib, (LID.lip + LID.t) * s.ribbon + 0.01, 0.006]} />
          </mesh>
          <mesh position={[0, seam - ((seam - by) * s.ribbon) / 2, BOX.d / 2 + 0.008]} material={satin(ECRIN_VIOLET)}>
            <boxGeometry args={[rib, (seam - by) * s.ribbon + 0.01, 0.006]} />
          </mesh>
          <mesh position={[0, by + BOX.h + LID.t + 0.004, BOX.d / 2 + LID.over + 0.02 - 0.12 * s.ribbon]} material={satin(ECRIN_VIOLET)}>
            <boxGeometry args={[rib, 0.006, 0.24 * s.ribbon + 0.01]} />
          </mesh>
        </>
      )}
      {s.bow > 0.01 && (
        <group position={[0, seam, BOX.d / 2 + LID.over + 0.036]} rotation={[0, 0, Math.sin((f - T.bow) * 0.5) * 0.06 * Math.exp(-(f - T.bow) / 10)]}>
          <SatinBow r={0.11} k={s.bow} />
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------- toboggan et pile de cadeaux */
export const CHUTE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(BELT_X1 + 0.15, BELT_Y + 0.02, 0),
  new THREE.Vector3(BELT_X1 + 0.7, BELT_Y - 0.1, 0.05),
  new THREE.Vector3(PILE.x - 0.4, 0.12, PILE.z + 0.1),
  new THREE.Vector3(PILE.x - 0.05, 0.06, PILE.z + 0.15),
]);
const Chute: React.FC = () => {
  const geo = useMemo(() => new THREE.TubeGeometry(CHUTE, 40, 0.5, 16, false), []);
  return (
    <group>
      <mesh geometry={geo} scale={[1, 1, 1]} material={M.woodDark()} castShadow receiveShadow visible={false} />
      {[-0.55, 0.55].map((s) => (
        <mesh key={s} position={[0, 0, s]}>
          <tubeGeometry args={[new THREE.CatmullRomCurve3(CHUTE.points.map((p) => p.clone().add(new THREE.Vector3(0, 0.12, 0)))), 40, 0.025, 8, false]} />
          <meshStandardMaterial color="#d9ab5f" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      {Array.from({ length: 14 }, (_, k) => {
        const t = (k + 0.5) / 14;
        const p = CHUTE.getPoint(t);
        const tg = CHUTE.getTangent(t);
        return (
          <mesh key={k} position={[p.x, p.y - 0.02, p.z]} rotation={[0, 0, Math.atan2(tg.y, tg.x)]} material={M.brass()} castShadow receiveShadow>
            <cylinderGeometry args={[0.035, 0.035, 1.1, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};

// Au pied du sapin : des coffrets La Marilyn déjà prêts (blancs, nœud violet).
const GIFTS: { p: [number, number, number]; s: [number, number, number]; rot: number }[] = [
  { p: [PILE.x + 0.55, 0, PILE.z - 0.5], s: [0.52, 0.22, 0.44], rot: 0.3 },
  { p: [PILE.x + 1.15, 0, PILE.z - 0.2], s: [0.42, 0.17, 0.38], rot: -0.4 },
  { p: [PILE.x + 0.3, 0, PILE.z - 1.1], s: [0.62, 0.26, 0.5], rot: 0.1 },
  { p: [PILE.x + 1.3, 0, PILE.z - 0.95], s: [0.4, 0.2, 0.36], rot: 0.6 },
  { p: [PILE.x + 1.25, 0.2, PILE.z - 0.95], s: [0.32, 0.15, 0.3], rot: 0.45 },
  { p: [PILE.x + 0.3, 0.26, PILE.z - 1.1], s: [0.46, 0.2, 0.4], rot: -0.15 },
];
export const LAST_GIFT_SPOT: [number, number, number] = [PILE.x + 0.62, 0.29, PILE.z - 0.52]; // centre du coffret posé sur la pile

/* ---------------------------------------------------- présentoir final */
/** Projecteur avec cible (dans le repère local du parent). */
export const Spot: React.FC<{ from: [number, number, number]; to: [number, number, number]; intensity: number; angle?: number; color?: string; shadow?: boolean }> = ({ from, to, intensity, angle = 0.42, color = "#ffe2b8", shadow = false }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...to);
  return (
    <>
      <primitive object={target} />
      <spotLight position={from} target={target} angle={angle} penumbra={0.7} intensity={intensity} distance={7} decay={1.4} color={color} castShadow={shadow} />
    </>
  );
};
export const DISPLAY_SLOTS: { p: [number, number, number]; ry: number }[] = [
  { p: [DISPLAY.x - 1.05, 0.62, DISPLAY.z + 0.55], ry: 0.18 },
  { p: [DISPLAY.x + 1.05, 0.62, DISPLAY.z + 0.55], ry: -0.18 },
  { p: [DISPLAY.x - 1.05, 1.2, DISPLAY.z - 0.45], ry: 0.12 },
  { p: [DISPLAY.x + 1.05, 1.2, DISPLAY.z - 0.45], ry: -0.12 },
];
export const revealLevel = (k: number, f: number) => sm((f - T.reveal[k]) / 8);
const Display: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <mesh position={[DISPLAY.x, 0.13, DISPLAY.z + 0.55]} material={M.burgundyLacquer()} castShadow receiveShadow>
      <boxGeometry args={[4.4, 0.26, 1.0]} />
    </mesh>
    <mesh position={[DISPLAY.x, 0.42, DISPLAY.z - 0.45]} material={M.burgundyLacquer()} castShadow receiveShadow>
      <boxGeometry args={[4.4, 0.84, 1.0]} />
    </mesh>
    {[0.265, 0.845].map((y, k) => (
      <mesh key={y} position={[DISPLAY.x, y, DISPLAY.z + (k ? -0.45 : 0.55) + 0.505]} material={M.gold()}>
        <boxGeometry args={[4.42, 0.025, 0.012]} />
      </mesh>
    ))}
    {DISPLAY_SLOTS.map((s, k) => {
      const l = revealLevel(k, f);
      return (
        <group key={k} position={s.p} rotation={[0, s.ry, 0]}>
          {f > 1060 && <Buche kind={KINDS[k]} p={1} f={f} glow={bump(f, T.reveal[k], T.reveal[k] + 24) * 0.8} />}
          {l > 0.01 && <Spot from={[0.4, 2.6, 1.8]} to={[0, 0, 0]} intensity={16 * l} />}
        </group>
      );
    })}
  </group>
);
/** Lueur générale du présentoir (pour la lumière d'ambiance). */
export const displayLevel = (f: number) => (revealLevel(0, f) + revealLevel(1, f) + revealLevel(2, f) + revealLevel(3, f)) / 4;

/** Pupitre du tampon : bon de commande, tampon encreur. */
const StampDesk: React.FC<{ f: number }> = ({ f }) => (
  <group position={[STAMP_DESK.x, 0, STAMP_DESK.z]} rotation={[0, -0.5, 0]}>
    <mesh position={[0, 0.34, 0]} material={M.woodDark()} castShadow receiveShadow>
      <boxGeometry args={[0.8, 0.05, 0.55]} />
    </mesh>
    {[
      [-0.36, -0.24],
      [0.36, -0.24],
      [-0.36, 0.24],
      [0.36, 0.24],
    ].map(([dx, dz], k) => (
      <mesh key={k} position={[dx, 0.17, dz]} material={M.woodDark()} castShadow>
        <boxGeometry args={[0.04, 0.34, 0.04]} />
      </mesh>
    ))}
    <mesh position={[0.05, 0.367, 0.02]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow>
      <planeGeometry args={[0.2, 0.33]} />
      <meshStandardMaterial map={ticketTex(f >= T.stamp)} roughness={0.9} />
    </mesh>
    {/* encreur */}
    <mesh position={[-0.25, 0.38, 0.05]} material={M.iron()}>
      <boxGeometry args={[0.14, 0.03, 0.1]} />
    </mesh>
    <mesh position={[-0.25, 0.397, 0.05]}>
      <boxGeometry args={[0.12, 0.005, 0.08]} />
      <meshStandardMaterial color="#8a0c1c" roughness={0.5} />
    </mesh>
  </group>
);
/** Position monde du bon sur le pupitre. */
export const STAMP_SPOT = (() => {
  const a = -0.5;
  const lx = 0.05;
  const lz = 0.02;
  return [STAMP_DESK.x + lx * Math.cos(a) + lz * Math.sin(a), 0.37, STAMP_DESK.z - lx * Math.sin(a) + lz * Math.cos(a)] as [number, number, number];
})();

/* --------------------------------------------------------- les bûches */
/** Position d'une bûche (sur le tapis, puis glissade du dernier paquet). */
export function logPose(i: number, f: number): { x: number; y: number; z: number; rz: number; ry: number } {
  const x = logX(i, f);
  if (i === 3 && f >= T.push) {
    // poussée hors du tapis puis glissade dans le toboggan jusqu'au pied du sapin
    const u = ease(clamp01((f - T.slide[0]) / (T.slide[1] - T.slide[0])), "i");
    const push = sm((f - T.push) / (T.slide[0] - T.push)) * 0.6;
    if (f < T.slide[0]) return { x: x + push, y: LOG_Y, z: 0, rz: 0, ry: 0 };
    const p = CHUTE.getPoint(Math.min(1, u));
    const tg = CHUTE.getTangent(Math.min(1, u));
    const land = f > T.slide[1] ? Math.exp(-(f - T.slide[1]) / 4) * Math.sin((f - T.slide[1]) * 1.3) * 0.03 : 0;
    return { x: p.x, y: p.y + (LOG_Y - BELT_Y) + land, z: p.z, rz: Math.atan2(tg.y, tg.x) * (1 - sm((u - 0.85) / 0.15)), ry: sm(u) * 0.25 };
  }
  return { x, y: LOG_Y, z: 0, rz: 0, ry: 0 };
}

const Logs: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {KINDS.map((k, i) => {
      const p = logPose(i, f);
      if (p.x < TUNNEL_X - 1.2) return null;
      return (
        <group key={k} position={[p.x, p.y, p.z]} rotation={[0, p.ry, p.rz]}>
          <Buche kind={k} p={logProgress(i, f)} f={f} wx={p.x} handPearl={i === 0 && f < T.pearl[1]} tilt={i === 1 ? floconTilt(f) : 0} />
          <PackBox f={f} i={i} />
        </group>
      );
    })}
  </group>
);

/* ---------------------------------------------------------- l'ensemble */
export const Set: React.FC<{ f: number; zone?: "all" | "start" | "line" | "end" }> = ({ f, zone = "all" }) => {
  const near = (a: boolean) => zone === "all" || a;
  return (
    <group>
      <Room f={f} />
      <Lamps f={f} />
      {near(zone === "start") && (
        <>
          <Desk />
          <OrderMachine f={f} />
          <Bell f={f} />
          <LeverRig f={f} />
        </>
      )}
      <Conveyor f={f} />
      <Tunnel f={f} />
      <EcrinStation f={f} />
      <SieveStation f={f} />
      <GlazeStation f={f} />
      <SprayStation f={f} />
      <Logs f={f} />
      <Cloud f={f} at={T.cloud} pos={[ST[1] + 0.25, LOG_TOP - 0.15, -0.45]} size={1.1} dur={44} seed={9} />
      <Cloud f={f} at={T.steam} pos={[-3.0, 1.0, -2.0]} size={0.7} dur={26} seed={3} />
      <Cloud f={f} at={T.hatPuff} pos={[-1.4, WALK_Y + 0.62, -0.62]} size={0.45} dur={20} seed={4} />
      {near(zone === "end") && (
        <>
          <Chute />
          {GIFTS.map((g, k) => (
            <EcrinGift key={k} pos={g.p} size={g.s} rot={g.rot} />
          ))}
          <Tree f={f} level={treeLevel(f)} scale={1.15} pos={[TREE.x, 0, TREE.z]} />
          {treeLevel(f) > 0.01 && <pointLight position={[TREE.x, 1.6, TREE.z + 1.3]} intensity={3 * treeLevel(f)} distance={6} decay={1.4} color="#ffc070" />}
          <Display f={f} />
          <StampDesk f={f} />
        </>
      )}
    </group>
  );
};
export { PACK };
