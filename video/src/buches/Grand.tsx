/**
 * Acte 3 : la grande machine dorée (tunnel d'anneaux armillaires), les
 * rubans de satin qui s'enroulent, la gerbe d'étincelles, la porte qui
 * s'ouvre et la cloison de velours qui sépare l'atelier de la salle de fête.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, settle, smooth, spin, travel } from "./lib";
import { M } from "./mats";
import { Ribbon } from "./Ribbon";
import { LOG_Y } from "./Stations";
import { T, W } from "./timeline";
import { Sparks } from "./World";

export const RING_X = [29.6, 32.2, 34.8];
const RING_Y = 1.55;

/** Ornement : couronne de perles sur un anneau. */
const Beads: React.FC<{ r: number; n: number }> = ({ r, n }) => (
  <>
    {Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2;
      return (
        <mesh key={k} position={[0, Math.cos(a) * r, Math.sin(a) * r]} material={M.brassPolished()}>
          <sphereGeometry args={[0.035, 12, 10]} />
        </mesh>
      );
    })}
  </>
);

export const GrandMachine: React.FC<{ f: number }> = ({ f }) => {
  const spinA = spin(f, T.rings[0], 0.035, 30, T.rings[1] + 10, 30);
  const tilt = smooth((f - T.rings[0]) / 40) * (1 - smooth((f - T.rings[1]) / 30));
  const glowK = smooth((f - T.burst + 20) / 20) * (1 - smooth((f - T.gate - 30) / 40));
  // La porte : légère anticipation (elle recule) puis s'ouvre avec rebond
  const g = f - T.gate;
  const open = g < 0 ? 0 : g < 5 ? -0.05 * Math.sin((g / 5) * Math.PI) : smooth((g - 5) / 22) * 1.75 + settle(f, T.gate + 27, 0.06, 10, 5);
  return (
    <group>
      {/* Socle et piliers de laiton */}
      {RING_X.map((x, k) => (
        <group key={x} position={[x, 0, 0]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 0.55, s * 1.25]} castShadow material={M.brass()}>
              <cylinderGeometry args={[0.09, 0.13, 1.1, 24]} />
            </mesh>
          ))}
          {/* Anneau extérieur fixe, gravé de perles */}
          <group position={[0, RING_Y, 0]}>
            <mesh rotation={[0, Math.PI / 2, 0]} material={M.gold()} castShadow>
              <torusGeometry args={[1.32, 0.055, 16, 120]} />
            </mesh>
            <Beads r={1.32} n={36} />
            {/* Anneaux intérieurs : ils tournent et basculent (cardan) */}
            <group rotation={[spinA * (k % 2 ? -1 : 1), 0, 0]}>
              <group rotation={[0, 0, tilt * 0.5 * (k === 1 ? 1 : -1)]}>
                <mesh rotation={[0, Math.PI / 2, 0]} material={M.brassPolished()} castShadow>
                  <torusGeometry args={[1.12, 0.035, 12, 100]} />
                </mesh>
                {[0, 1, 2, 3].map((q) => (
                  <mesh key={q} position={[0, Math.cos((q * Math.PI) / 2) * 1.12, Math.sin((q * Math.PI) / 2) * 1.12]} material={M.gold()}>
                    <octahedronGeometry args={[0.07, 0]} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      ))}
      {/* Couronne supérieure qui relie les anneaux */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[32.2, RING_Y + 1.12, s * 0.5]} rotation={[0, 0, Math.PI / 2]} material={M.brass()} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 5.6, 16]} />
        </mesh>
      ))}
      {/* Lanterne centrale : elle s'embrase au moment de la gerbe */}
      <group position={[32.2, RING_Y + 1.55, 0]}>
        <mesh material={M.brass()}>
          <cylinderGeometry args={[0.04, 0.2, 0.3, 6]} />
        </mesh>
        <mesh position={[0, -0.28, 0]} material={M.glass()}>
          <sphereGeometry args={[0.22, 24, 18]} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <icosahedronGeometry args={[0.1, 1]} />
          <meshBasicMaterial color={new THREE.Color("#ffd28a").multiplyScalar(0.6 + 5 * glowK)} toneMapped={false} />
        </mesh>
      </group>
      {/* Porte de laiton ajourée */}
      {[-1, 1].map((s) => (
        <group key={s} position={[W.gateX, 0, s * 0.68]} rotation={[0, s * open, 0]}>
          <group position={[0, 0, -s * 0.34]}>
            <mesh position={[0, 1.45, 0]} castShadow material={M.brass()}>
              <boxGeometry args={[0.05, 1.0, 0.66]} />
            </mesh>
            {[1.12, 1.45, 1.78].map((y) => (
              <mesh key={y} position={[0.03, y, 0]} material={M.gold()}>
                <torusGeometry args={[0.12, 0.012, 8, 32]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      <mesh position={[W.gateX, 2.05, 0]} castShadow material={M.brass()}>
        <boxGeometry args={[0.1, 0.12, 1.6]} />
      </mesh>
      {/* Gerbes d'étincelles au sommet des anneaux */}
      {RING_X.map((x, k) => (
        <Sparks key={x} f={f} at={T.burst + k * 4} origin={[x, RING_Y + 1.32, 0]} count={70} speed={0.05} seed={k + 3} />
      ))}
      <Sparks f={f} at={T.burst + 2} origin={[32.2, RING_Y + 1.25, 0]} count={90} speed={0.07} seed={11} />
    </group>
  );
};

/* ---------------------------------------------------------------- rubans */

const RIBBON_COLORS = ["#7a0f22", "#d9b35f", "#1f5a3c", "#f3e6cf"];

/** Trajet hélicoïdal autour des bûches, puis envol vers la salle. */
const helix = (k: number) => (s: number) => {
  const x0 = 27.6;
  const len = 9.2;
  const ph = (k / 4) * Math.PI * 2;
  if (s <= len) {
    const a = ph + (s / len) * Math.PI * 2 * 3.2;
    const r = 0.62 + 0.08 * Math.sin(s * 2 + k);
    return new THREE.Vector3(x0 + s, LOG_Y + 0.05 + Math.cos(a) * r * 0.85, Math.sin(a) * r);
  }
  // Au-delà : le ruban s'échappe en spirale large vers la salle, en montant
  const e = s - len;
  const a = ph + Math.PI * 2 * 3.2 + e * 1.3;
  const r = 0.62 + e * 0.35;
  return new THREE.Vector3(x0 + len + e * 1.1, LOG_Y + 0.05 + Math.cos(a) * r * 0.85 + e * 0.25, Math.sin(a) * r);
};
const helixFns = [0, 1, 2, 3].map(helix);

export const GrandRibbons: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {RIBBON_COLORS.map((c, k) => {
      const a = T.ribbons[0] + k * 6;
      if (f < a) return null;
      // La tête court le long de l'hélice ; à l'ouverture de la porte, le ruban s'envole
      const head = travel(f, a, T.ribbons[1], 0, 9.4, 0.25) + Math.max(0, f - T.gate + 4) * 0.16 + Math.max(0, f - T.gate - 10) * 0.012 * (f - T.gate - 10);
      const length = Math.min(head, 7.5);
      return <Ribbon key={c} path={helixFns[k]} head={head} length={length} width={0.1} twist={2.2} flutter={0.03} f={f + k * 13} color={c} seg={140} />;
    })}
  </group>
);

/* --------------------------------------------- cloison et rideaux de velours */

export const PART_X = 38.6;

const wallGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(-4.2, 0);
  s.lineTo(4.2, 0);
  s.lineTo(4.2, 5.2);
  s.lineTo(-4.2, 5.2);
  s.closePath();
  const h = new THREE.Path();
  h.moveTo(-1.2, 0);
  h.lineTo(-1.2, 2.2);
  h.absarc(0, 2.2, 1.2, Math.PI, 0, true);
  h.lineTo(1.2, 0);
  h.closePath();
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 32 });
  g.rotateY(Math.PI / 2);
  return g;
};

/** Rideau à plis : surface ondulée, ses plis se resserrent quand il s'ouvre. */
const Curtain: React.FC<{ side: -1 | 1; open: number; f: number }> = ({ side, open, f }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 3.4, 56, 8), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const gather = 1 - open * 0.78;
  for (let k = 0; k < pos.count; k++) {
    const u = base[k * 3] + 0.5; // 0 = bord central, 1 = côté mur
    const y0 = base[k * 3 + 1];
    const az = 1.28 - (1 - u) * 1.28 * gather;
    const fold = Math.sin(u * Math.PI * 10) * (0.035 + 0.09 * open) + Math.sin(f / 20 + y0 * 0.8) * 0.012 * (1 - open);
    // Le bas du rideau suit un peu moins vite (inertie du tissu)
    const lag = (1 - (y0 + 1.7) / 3.4) * Math.sin(open * Math.PI) * 0.12 * (1 - u);
    pos.setXYZ(k, -side * (az - lag), y0, fold);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} position={[PART_X - 0.12, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#5e0f1c" roughness={0.85} sheen={1} sheenColor="#d0485e" sheenRoughness={0.4} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const Partition: React.FC<{ f: number }> = ({ f }) => {
  const wall = useMemo(() => wallGeo(), []);
  const open = smooth((f - (T.gate - 6)) / 34);
  return (
    <group>
      <mesh geometry={wall} position={[PART_X, 0, 0]} material={M.woodDark()} castShadow receiveShadow />
      {/* Encadrement doré de l'arche */}
      <mesh position={[PART_X - 0.02, 2.2, 0]} rotation={[0, Math.PI / 2, 0]} material={M.gold()}>
        <torusGeometry args={[1.22, 0.04, 12, 64, Math.PI]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[PART_X - 0.02, 1.1, s * 1.22]} material={M.gold()}>
          <cylinderGeometry args={[0.04, 0.04, 2.2, 12]} />
        </mesh>
      ))}
      <Curtain side={-1} open={open} f={f} />
      <Curtain side={1} open={open} f={f} />
      {/* Embrases dorées */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[PART_X - 0.15, 1.3, s * (1.25 - 0.9 * open)]} material={M.gold()}>
          <torusGeometry args={[0.07, 0.015, 8, 24]} />
        </mesh>
      ))}
    </group>
  );
};

/** Éclat doré qui balaie les bûches au moment de la gerbe. */
export const logGlow = (f: number) => clamp01(smooth((f - T.burst + 8) / 10) * (1 - smooth((f - T.burst - 6) / 34)));
