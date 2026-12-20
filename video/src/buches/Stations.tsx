/**
 * Les quatre postes de l'atelier. Chacun est une petite machine de laiton
 * en porte-à-faux au-dessus du tapis, avec sa plaque gravée et son geste :
 *  1. buse à perles d'or (Écrin Vanillé & Coco)
 *  2. tamis rotatif et nuage de coco (Flocon de Coco)
 *  3. chariot de nappage miroir (Praliné Chocolat)
 *  4. buses de velours (Fraise Velours)
 * Les décors sont des interprétations visuelles, pas une liste d'ingrédients.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { LOG } from "./Buche";
import { clamp01, rng, smooth } from "./lib";
import { M } from "./mats";
import { engraved, radial } from "./tex";
import { NAMES, KINDS, W, stationProgress } from "./timeline";

export const LOG_Y = W.beltY + 0.024 + LOG.r * LOG.sy;
const TOP = LOG_Y + LOG.r * LOG.sy;
const RAIL_Y = 2.42;

/** Bâti commun : colonne arrière, poutre, rail du chariot, plaque gravée. */
const Frame: React.FC<{ i: number; on: number }> = ({ i, on }) => {
  const plaque = engraved(NAMES[KINDS[i]], "BÛCHE DE NOËL");
  return (
    <group>
      {[-1.05, 1.05].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.45, -0.85]} castShadow receiveShadow material={M.brass()}>
            <boxGeometry args={[0.12, 2.9, 0.12]} />
          </mesh>
          <mesh position={[x, 0.04, -0.85]} material={M.iron()}>
            <boxGeometry args={[0.3, 0.08, 0.3]} />
          </mesh>
          {/* Console en porte-à-faux */}
          <mesh position={[x, RAIL_Y + 0.12, -0.38]} castShadow material={M.brass()}>
            <boxGeometry args={[0.08, 0.08, 1.0]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.86, -0.85]} castShadow material={M.woodDark()}>
        <boxGeometry args={[2.5, 0.42, 0.16]} />
      </mesh>
      <mesh position={[0, 2.86, -0.765]}>
        <planeGeometry args={[1.6, 0.4]} />
        <meshStandardMaterial map={plaque} metalness={0.6} roughness={0.35} emissive="#ffcf8a" emissiveMap={plaque} emissiveIntensity={0.05 + 0.1 * on} />
      </mesh>
      {/* Rail du chariot */}
      <mesh position={[0, RAIL_Y + 0.12, 0]} rotation={[0, 0, Math.PI / 2]} material={M.brassPolished()} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 2.2, 16]} />
      </mesh>
      <mesh position={[0, RAIL_Y + 0.12, 0.12]} rotation={[0, 0, Math.PI / 2]} material={M.brassPolished()}>
        <cylinderGeometry args={[0.018, 0.018, 2.2, 12]} />
      </mesh>
      {/* Petite lampe de poste : elle s'allume quand le poste travaille */}
      <group position={[0.78, 2.66, -0.6]}>
        <mesh material={M.copper()} rotation={[0.5, 0, 0]}>
          <coneGeometry args={[0.1, 0.14, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.04, 0.02]}>
          <sphereGeometry args={[0.035, 12, 10]} />
          <meshBasicMaterial color={new THREE.Color("#ffd49a").multiplyScalar(0.3 + 3 * on)} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Chariot coulissant sur le rail, avec son outil sous lui. */
const Carriage: React.FC<{ x: number; children?: React.ReactNode; drop?: number }> = ({ x, children, drop = 0 }) => (
  <group position={[x, RAIL_Y, 0.04]}>
    <mesh castShadow material={M.brass()} position={[0, 0.12, 0]}>
      <boxGeometry args={[0.26, 0.16, 0.3]} />
    </mesh>
    <mesh position={[0, 0.12, 0.16]} material={M.brassPolished()}>
      <cylinderGeometry args={[0.04, 0.04, 0.02, 20]} />
    </mesh>
    <group position={[0, -drop, 0]}>{children}</group>
  </group>
);

/* ----------------------------------------------------------- poste 1 */

const Pearls: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  // La buse vient au-dessus de chaque perle (13 perles réparties sur 0.08 → 0.58)
  const kf = clamp01((p - 0.08) / 0.5) * 13;
  const k = Math.min(12, Math.floor(kf));
  const local = kf - k;
  const xk = (n: number) => -0.72 + (Math.min(12, n) / 12) * 1.44;
  let x = xk(k) + (xk(k + 1) - xk(k)) * smooth((local - 0.45) / 0.55);
  if (p < 0.08) x = -1.1 + smooth(p / 0.08) * (1.1 - 0.72);
  if (p > 0.6) x = xk(12) + smooth((p - 0.6) / 0.25) * 0.3;
  const pulse = local < 0.2 ? Math.sin((local / 0.2) * Math.PI) : 0;
  return (
    <Carriage x={x} drop={0.03 * pulse}>
      {/* Réservoir de verre rempli de perles d'or */}
      <mesh position={[0, 0.34, 0]} material={M.glass()}>
        <sphereGeometry args={[0.15, 24, 18]} />
      </mesh>
      {Array.from({ length: 14 }, (_, n) => (
        <mesh key={n} position={[Math.sin(n * 2.4) * 0.07, 0.28 + (n % 4) * 0.03, Math.cos(n * 2.4) * 0.07]} material={M.gold()}>
          <sphereGeometry args={[0.028, 10, 8]} />
        </mesh>
      ))}
      <mesh position={[0, -0.06, 0]} material={M.brassPolished()} castShadow>
        <coneGeometry args={[0.06, 0.22, 24]} />
      </mesh>
      <mesh position={[0, -0.19, 0]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshBasicMaterial color={new THREE.Color("#ffd08a").multiplyScalar(1 + 3 * pulse)} toneMapped={false} />
      </mesh>
      {f < 0 && null}
    </Carriage>
  );
};

/* ----------------------------------------------------------- poste 2 */

const Sieve: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  const work = smooth(p / 0.08) * (1 - smooth((p - 0.66) / 0.12));
  const rain = useMemo(() => {
    const r = rng(31);
    return Array.from({ length: 260 }, () => ({ x: -0.75 + r() * 1.5, z: (r() - 0.5) * 0.5, ph: r(), s: 0.6 + r() * 0.8 }));
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rain.length * 3), 3));
    return g;
  }, [rain]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  rain.forEach((d, k) => {
    const t = (f * 0.045 * d.s + d.ph) % 1;
    const y = 2.18 - t * (2.18 - TOP - 0.02);
    pos.setXYZ(k, d.x + Math.sin(f / 7 + k) * 0.01, work > 0.02 ? y : -10, d.z * (0.6 + t * 0.6));
  });
  pos.needsUpdate = true;
  return (
    <group>
      {/* Tambour-tamis rotatif */}
      <group position={[0, 2.25, 0]}>
        <mesh rotation={[f * 0.12 * work, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 1.7, 40, 1, true]} />
          <meshStandardMaterial color="#c9a46a" metalness={0.8} roughness={0.45} wireframe />
        </mesh>
        <mesh rotation={[f * 0.12 * work, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 1.66, 32]} />
          <meshStandardMaterial color="#fbf7ef" roughness={0.9} />
        </mesh>
        {[-0.87, 0.87].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.brass()} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 40]} />
          </mesh>
        ))}
        <mesh position={[0, 0.2, -0.25]} rotation={[0.9, 0, 0]} material={M.brass()}>
          <boxGeometry args={[1.7, 0.03, 0.5]} />
        </mesh>
      </group>
      <points geometry={geo}>
        <pointsMaterial color="#fffaf0" size={0.022} map={radial()} transparent opacity={0.95 * work} depthWrite={false} />
      </points>
    </group>
  );
};

/** Nuage de poudre blanche : bouffées qui gonflent puis se dissipent. */
const Powder: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  const puffs = useMemo(() => {
    const r = rng(44);
    return Array.from({ length: 26 }, () => ({ x: -0.9 + r() * 1.8, z: (r() - 0.5) * 0.9, y: r() * 0.4, at: 0.08 + r() * 0.5, s: 0.4 + r() * 0.5, rot: r() * 6 }));
  }, []);
  const tex = radial();
  return (
    <group>
      {puffs.map((d, k) => {
        const t = (p - d.at) / 0.3;
        if (t <= 0 || t >= 1) return null;
        const a = Math.sin(Math.PI * t) * 0.32;
        const s = d.s * (0.4 + t * 1.3);
        return (
          <sprite key={k} position={[d.x, TOP + 0.05 + d.y + t * 0.35, d.z]} scale={[s, s * 0.8, 1]}>
            <spriteMaterial map={tex} color="#fffaf2" transparent opacity={a} depthWrite={false} rotation={d.rot + f * 0.01} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ----------------------------------------------------------- poste 3 */

const Glazer: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  const front = -LOG.len / 2 - 0.1 + smooth(p / 0.55) * (LOG.len + 0.2);
  const pour = smooth(p / 0.05) * (1 - smooth((p - 0.55) / 0.05));
  const parked = p > 0.6 ? smooth((p - 0.6) / 0.2) * 0.25 : 0;
  const x = p < 0.0 ? -1.05 : front + parked;
  const sheetH = 2.18 - TOP + 0.02;
  return (
    <group>
      <Carriage x={x}>
        {/* Bac de cuivre et son rideau de nappage miroir */}
        <mesh position={[0, -0.12, 0]} material={M.copper()} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.9]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={M.chocoGlaze()}>
          <boxGeometry args={[0.17, 0.02, 0.86]} />
        </mesh>
        {pour > 0.01 && (
          <mesh position={[0, -0.2 - (sheetH * pour) / 2, 0]} scale={[1, pour, 1]} material={M.chocoGlaze()}>
            <boxGeometry args={[0.018 + 0.006 * Math.sin(f * 0.8), sheetH, 0.8]} />
          </mesh>
        )}
      </Carriage>
      {/* Trémie à éclats pralinés */}
      <group position={[0.1, 2.3, -0.2]}>
        <mesh material={M.glass()}>
          <coneGeometry args={[0.18, 0.32, 24, 1, true]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={M.brass()}>
          <cylinderGeometry args={[0.19, 0.19, 0.06, 24]} />
        </mesh>
      </group>
    </group>
  );
};

/** Poussière d'or : paillettes qui scintillent en tombant. */
const GoldDust: React.FC<{ p: number; f: number; from: number; to: number }> = ({ p, f, from, to }) => {
  const d = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 120 }, () => ({ x: -0.8 + r() * 1.6, z: (r() - 0.5) * 0.6, ph: r(), tw: r() * 6 }));
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(d.length * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(d.length * 3), 3));
    return g;
  }, [d]);
  const on = smooth((p - from) / 0.05) * (1 - smooth((p - to) / 0.08));
  if (on <= 0.01) return null;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  d.forEach((q, k) => {
    const t = (f * 0.012 + q.ph) % 1;
    pos.setXYZ(k, q.x, TOP + 0.6 - t * 0.6, q.z * (1 - t * 0.5));
    const a = on * Math.max(0, Math.sin(f * 0.6 + q.tw)) * 2.5;
    col.setXYZ(k, 1 * a, 0.8 * a, 0.45 * a);
  });
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={radial()} vertexColors size={0.03} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  );
};

/* ----------------------------------------------------------- poste 4 */

const Sprayer: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  const front = LOG.len / 2 + 0.1 - smooth(p / 0.5) * (LOG.len + 0.2);
  const spray = smooth(p / 0.04) * (1 - smooth((p - 0.5) / 0.04));
  // Ensuite la poche à douille vient au-dessus de chaque rosace
  const rk = clamp01((p - 0.53) / 0.2) * 7;
  const pipingX = -0.66 + Math.min(6, rk) * 0.22;
  const x = p < 0.52 ? front : p < 0.55 ? front + (pipingX - front) * smooth((p - 0.52) / 0.03) : p < 0.75 ? pipingX : pipingX + smooth((p - 0.75) / 0.15) * 0.6;
  const tex = radial();
  const mist = useMemo(() => {
    const r = rng(61);
    return Array.from({ length: 18 }, () => ({ a: (r() - 0.5) * 0.8, ph: r(), s: 0.12 + r() * 0.16 }));
  }, []);
  return (
    <Carriage x={x}>
      {/* Tête à trois buses */}
      {[-0.22, 0, 0.22].map((z) => (
        <mesh key={z} position={[0, -0.1, z]} material={M.brassPolished()} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 0.16, 16]} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, 0]} material={M.glass()}>
        <cylinderGeometry args={[0.08, 0.08, 0.3, 24]} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 24]} />
        <meshStandardMaterial color="#8a0c1c" roughness={0.4} />
      </mesh>
      {/* Brume de velours rouge */}
      {spray > 0.01 &&
        mist.map((m, k) => {
          const t = (f * 0.06 + m.ph) % 1;
          const y = -0.2 - t * (RAIL_Y - 0.2 - TOP);
          return (
            <sprite key={k} position={[Math.sin(m.a * 3) * 0.05 * t, y, m.a * t * 0.6]} scale={[m.s * (0.5 + t), m.s * (0.5 + t), 1]}>
              <spriteMaterial map={tex} color="#b3122a" transparent opacity={0.4 * spray * (1 - t * 0.6)} depthWrite={false} />
            </sprite>
          );
        })}
      {/* Douille cannelée (rosaces) */}
      <mesh position={[0, -0.16, -0.12]} material={M.piping()} castShadow>
        <coneGeometry args={[0.05, 0.14, 8]} />
      </mesh>
    </Carriage>
  );
};

/* ------------------------------------------------------------ ensemble */

export const Stations: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {W.stations.map((sx, i) => {
      const p = stationProgress(i, f);
      const on = p > 0 && p < 1 ? 1 : p >= 1 ? 0.35 : 0;
      return (
        <group key={sx} position={[sx, 0, 0]}>
          <Frame i={i} on={on} />
          {i === 0 && <Pearls p={p} f={f} />}
          {i === 1 && (
            <>
              <Sieve p={p} f={f} />
              <Powder p={p} f={f} />
            </>
          )}
          {i === 2 && (
            <>
              <Glazer p={p} f={f} />
              <GoldDust p={p} f={f} from={0.82} to={1.0} />
            </>
          )}
          {i === 3 && <Sprayer p={p} f={f} />}
          {i === 0 && <GoldDust p={p} f={f} from={0.6} to={0.95} />}
        </group>
      );
    })}
  </group>
);
