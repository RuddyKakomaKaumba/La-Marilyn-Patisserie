/**
 * La salle de fête : table nappée de crème, chemin de table bordeaux (il
 * prolonge le tapis de l'atelier), bougies, branches de sapin, boules,
 * paquets, verres, sapin décoré et fenêtre sur la neige.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, rng, smooth } from "./lib";
import { M } from "./mats";
import { satin } from "./Ribbon";
import { radial } from "./tex";
import { T, W } from "./timeline";
import { PART_X } from "./Grand";

export const TABLE = { x0: W.tableX[0], x1: W.tableX[1], hw: 1.3, y: W.beltY };
export const CANDLES: [number, number][] = [
  [45.25, 1.12],
  [46.3, -1.1],
  [48.2, 1.12],
  [49.2, -1.1],
  [51.2, 1.12],
  [52.9, -1.1],
];
const ROOM_X1 = 57;

export const candleLevel = (k: number, f: number) => smooth((f - T.candles[k]) / 8);
export const flicker = (f: number, k: number) => 0.86 + 0.08 * Math.sin(f * 0.9 + k * 2.1) + 0.06 * Math.sin(f * 2.3 + k);

/** Branches de sapin : aiguilles en instances le long d'une courbe. */
export const FirGarland: React.FC<{ curve: THREE.Curve<THREE.Vector3>; n?: number; spread?: number; seed?: number }> = ({ curve, n = 1600, spread = 0.11, seed = 3 }) => {
  const mesh = useMemo(() => {
    const g = new THREE.ConeGeometry(0.006, 0.09, 3);
    g.translate(0, 0.045, 0);
    const m = new THREE.InstancedMesh(g, M.fir(), n);
    const r = rng(seed);
    const o = new THREE.Object3D();
    for (let k = 0; k < n; k++) {
      const p = curve.getPoint(r());
      const dir = new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize();
      o.position.copy(p).addScaledVector(dir, r() * spread * 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      o.scale.setScalar(0.7 + r() * 0.6);
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
      const c = new THREE.Color("#1f4a33").offsetHSL(0, 0, (r() - 0.5) * 0.08);
      m.setColorAt(k, c);
    }
    m.castShadow = true;
    return m;
  }, [curve, n, spread, seed]);
  return <primitive object={mesh} />;
};

/** Petite boule de Noël laquée avec son attache. */
export const Bauble: React.FC<{ pos: [number, number, number]; color: string; r?: number }> = ({ pos, color, r = 0.06 }) => (
  <group position={pos}>
    <mesh castShadow>
      <sphereGeometry args={[r, 28, 20]} />
      <meshPhysicalMaterial color={color} metalness={0.6} roughness={0.18} clearcoat={1} />
    </mesh>
    <mesh position={[0, r * 1.02, 0]} material={M.gold()}>
      <cylinderGeometry args={[r * 0.25, r * 0.25, r * 0.3, 12]} />
    </mesh>
  </group>
);

/** Paquet-cadeau avec ruban de satin croisé et nœud. */
export const Gift: React.FC<{ pos: [number, number, number]; size: [number, number, number]; paper: string; ribbon: string; rot?: number }> = ({ pos, size, paper, ribbon, rot = 0 }) => {
  const [w, h, d] = size;
  return (
    <group position={[pos[0], pos[1] + h / 2, pos[2]]} rotation={[0, rot, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshPhysicalMaterial color={paper} roughness={0.55} sheen={0.5} sheenColor="#ffffff" />
      </mesh>
      <mesh material={satin(ribbon)}>
        <boxGeometry args={[w + 0.004, h + 0.004, d * 0.16]} />
      </mesh>
      <mesh material={satin(ribbon)}>
        <boxGeometry args={[w * 0.16, h + 0.004, d + 0.004]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * w * 0.12, h / 2 + 0.025, 0]} rotation={[Math.PI / 2, 0, s * 0.5]} material={satin(ribbon)}>
          <torusGeometry args={[0.035, 0.012, 8, 20]} />
        </mesh>
      ))}
    </group>
  );
};

/** Flûte de verre. */
const Flute: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <mesh position={[0, 0.005, 0]} material={M.glass()}>
      <cylinderGeometry args={[0.045, 0.045, 0.01, 24]} />
    </mesh>
    <mesh position={[0, 0.08, 0]} material={M.glass()}>
      <cylinderGeometry args={[0.006, 0.006, 0.15, 8]} />
    </mesh>
    <mesh position={[0, 0.24, 0]} material={M.glass()}>
      <cylinderGeometry args={[0.04, 0.022, 0.18, 24, 1, true]} />
    </mesh>
    <mesh position={[0, 0.215, 0]}>
      <cylinderGeometry args={[0.034, 0.022, 0.12, 20]} />
      <meshPhysicalMaterial color="#f2c96b" roughness={0.1} transparent opacity={0.7} />
    </mesh>
  </group>
);

const Candle: React.FC<{ x: number; z: number; k: number; f: number }> = ({ x, z, k, f }) => {
  const l = candleLevel(k, f);
  const fl = flicker(f, k);
  const h = 0.3 + (k % 3) * 0.06;
  const tex = radial();
  return (
    <group position={[x, TABLE.y, z]}>
      {/* Bougeoir de laiton */}
      <mesh position={[0, 0.02, 0]} material={M.brass()} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.04, 28]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={M.brassPolished()} castShadow>
        <cylinderGeometry args={[0.022, 0.03, 0.14, 20]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.brass()}>
        <cylinderGeometry args={[0.045, 0.03, 0.03, 24]} />
      </mesh>
      <mesh position={[0, 0.19 + h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, h, 20]} />
        <meshPhysicalMaterial color="#f6eedd" roughness={0.6} sheen={0.4} emissive="#ffb86b" emissiveIntensity={0.18 * l} />
      </mesh>
      {l > 0.01 && (
        <group position={[0, 0.19 + h + 0.035, 0]} scale={[1, fl, 1]}>
          <mesh>
            <sphereGeometry args={[0.012, 12, 10]} />
            <meshBasicMaterial color={new THREE.Color("#fff1c9").multiplyScalar(4 * l)} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.02, 0]} scale={[1, 2.4, 1]}>
            <sphereGeometry args={[0.012, 12, 10]} />
            <meshBasicMaterial color={new THREE.Color("#ffb054").multiplyScalar(2.6 * l)} toneMapped={false} transparent opacity={0.85} />
          </mesh>
          <sprite scale={[0.16 * l, 0.2 * l, 1]} position={[0, 0.02, 0]}>
            <spriteMaterial map={tex} color={new THREE.Color("#ffb867").multiplyScalar(0.45 * l * fl)} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </group>
      )}
    </group>
  );
};

/** Sapin décoré, dans le coin de la salle. */
export const Tree: React.FC<{ f: number; pos: [number, number, number]; level?: number; scale?: number }> = ({ f, pos, level = 1, scale = 1 }) => {
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 120; k++) {
      const t = k / 120;
      const a = t * Math.PI * 2 * 7;
      const r = (1 - t) * 0.95 + 0.04;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.35 + t * 2.4, Math.sin(a) * r));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const lights = useMemo(() => {
    const r = rng(17);
    return Array.from({ length: 60 }, (_, k) => ({ p: curve.getPoint(r()), tw: r() * 6, c: k % 3 }));
  }, [curve]);
  return (
    <group position={pos} scale={scale}>
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[0, 0.7 + k * 0.48, 0]} material={M.fir()} castShadow>
          <coneGeometry args={[1.0 - k * 0.18, 0.95, 28, 1, true]} />
        </mesh>
      ))}
      <FirGarland curve={curve} n={2600} spread={0.32} seed={21} />
      {lights.map((l, k) => {
        const a = 0.6 + 0.4 * Math.sin(f * 0.15 + l.tw);
        return (
          <mesh key={k} position={l.p}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshBasicMaterial color={new THREE.Color(l.c === 0 ? "#ffd38a" : l.c === 1 ? "#ffe9c4" : "#ffb070").multiplyScalar(2.6 * a * level + 0.05 * (1 - level))} toneMapped={false} />
          </mesh>
        );
      })}
      {Array.from({ length: 16 }, (_, k) => {
        const p = curve.getPoint((k + 0.5) / 16.5);
        return <Bauble key={k} pos={[p.x * 1.08, p.y - 0.05, p.z * 1.08]} color={k % 3 === 0 ? "#7a0f22" : k % 3 === 1 ? "#d9b35f" : "#f3e6cf"} r={0.07} />;
      })}
      <mesh position={[0, 3.0, 0]} material={M.gold()}>
        <octahedronGeometry args={[0.13, 0]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={M.woodDark()}>
        <cylinderGeometry args={[0.1, 0.12, 0.4, 16]} />
      </mesh>
    </group>
  );
};

/** Fenêtre : nuit bleutée, neige qui tombe, petits bois. */
const Window: React.FC<{ f: number }> = ({ f }) => {
  const snow = useMemo(() => {
    const r = rng(71);
    const n = 500;
    const base = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      base[k * 3] = ROOM_X1 + 0.3 + r() * 3;
      base[k * 3 + 1] = r() * 4;
      base[k * 3 + 2] = -1.8 + r() * 3.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    return { g, base, n };
  }, []);
  const pos = snow.g.attributes.position as THREE.BufferAttribute;
  for (let k = 0; k < snow.n; k++) {
    const y = (((snow.base[k * 3 + 1] + 4 - f * 0.012 * (0.6 + (k % 5) * 0.15)) % 4) + 4) % 4;
    pos.setXYZ(k, snow.base[k * 3], 0.9 + y, snow.base[k * 3 + 2] + Math.sin(f / 30 + k) * 0.06);
  }
  pos.needsUpdate = true;
  return (
    <group>
      {/* Ciel nocturne */}
      <mesh position={[ROOM_X1 + 3.5, 2.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8, 5]} />
        <meshBasicMaterial color="#1b2a44" />
      </mesh>
      <mesh position={[ROOM_X1 + 2, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 6]} />
        <meshStandardMaterial color="#c9d6ea" roughness={1} />
      </mesh>
      <points geometry={snow.g}>
        <pointsMaterial map={radial()} color="#eef4ff" size={0.05} transparent opacity={0.9} depthWrite={false} />
      </points>
      {/* Châssis et petits bois */}
      {[-1.05, 0, 1.05].map((z) => (
        <mesh key={z} position={[ROOM_X1 - 0.02, 2.45, z]} material={M.woodDark()}>
          <boxGeometry args={[0.08, 2.5, 0.07]} />
        </mesh>
      ))}
      {[1.2, 2.45, 3.7].map((y) => (
        <mesh key={y} position={[ROOM_X1 - 0.02, y, 0]} material={M.woodDark()}>
          <boxGeometry args={[0.08, 0.07, 2.2]} />
        </mesh>
      ))}
    </group>
  );
};

export const Room: React.FC<{ f: number }> = ({ f }) => {
  const runnerCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(PART_X + 0.5, 4.3, -3.4),
        new THREE.Vector3(43, 3.7, -3.42),
        new THREE.Vector3(47.5, 4.3, -3.42),
        new THREE.Vector3(52, 3.7, -3.42),
        new THREE.Vector3(56.5, 4.3, -3.4),
      ]),
    [],
  );
  const swag = useMemo(
    () =>
      new THREE.CatmullRomCurve3([new THREE.Vector3(ROOM_X1 - 0.15, 3.95, -1.4), new THREE.Vector3(ROOM_X1 - 0.18, 3.75, 0), new THREE.Vector3(ROOM_X1 - 0.15, 3.95, 1.4)]),
    [],
  );
  const tableSprigs = useMemo(
    () =>
      [44.3, 46.25, 48.2, 50.15].map(
        (x, k) =>
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(x - 0.5, TABLE.y + 0.03, (k % 2 ? 1 : -1) * 0.78),
            new THREE.Vector3(x, TABLE.y + 0.05, (k % 2 ? 1 : -1) * 0.72),
            new THREE.Vector3(x + 0.55, TABLE.y + 0.03, (k % 2 ? 1 : -1) * 0.8),
          ]),
      ),
    [],
  );
  const cx = (TABLE.x0 + TABLE.x1) / 2;
  const len = TABLE.x1 - TABLE.x0;
  return (
    <group>
      {/* Sol, murs bordeaux et soubassement vert sapin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[48, 0.002, 0]} receiveShadow material={M.woodDark()}>
        <planeGeometry args={[19, 9]} />
      </mesh>
      <mesh position={[48, 2.6, -3.6]} receiveShadow material={M.burgundy()}>
        <boxGeometry args={[18.8, 5.2, 0.1]} />
      </mesh>
      <mesh position={[48, 0.6, -3.52]} material={M.fir()}>
        <boxGeometry args={[18.8, 1.2, 0.08]} />
      </mesh>
      <mesh position={[48, 1.22, -3.46]} material={M.gold()}>
        <boxGeometry args={[18.8, 0.035, 0.04]} />
      </mesh>
      {/* Mur du fond (fenêtre) */}
      {[
        [ROOM_X1, 0.6, -2.4, 2.4, 1.2],
        [ROOM_X1, 0.6, 2.4, 2.4, 1.2],
        [ROOM_X1, 4.45, 0, 1.5, 8],
        [ROOM_X1, 0.6, 0, 1.2, 2.4],
        [ROOM_X1, 2.4, -2.4, 2.4, 2.6],
        [ROOM_X1, 2.4, 2.4, 2.4, 2.6],
      ].map(([x, y, z, h, w], k) => (
        <mesh key={k} position={[x + 0.05, y, z]} material={M.burgundy()} receiveShadow>
          <boxGeometry args={[0.1, h, w]} />
        </mesh>
      ))}
      <Window f={f} />
      <FirGarland curve={swag} n={900} spread={0.16} seed={8} />
      <FirGarland curve={runnerCurve} n={2200} spread={0.18} seed={9} />
      {[0.15, 0.35, 0.55, 0.75, 0.9].map((t, k) => {
        const p = runnerCurve.getPoint(t);
        return <Bauble key={k} pos={[p.x, p.y - 0.12, p.z + 0.1]} color={k % 2 ? "#d9b35f" : "#7a0f22"} r={0.08} />;
      })}
      <Tree f={f} pos={[55.2, 0, -2.3]} />
      {/* Table : plateau, nappe crème tombante, chemin bordeaux */}
      <mesh position={[cx, TABLE.y - 0.03, 0]} castShadow receiveShadow material={M.woodDark()}>
        <boxGeometry args={[len, 0.06, TABLE.hw * 2]} />
      </mesh>
      <mesh position={[cx, TABLE.y - 0.2, 0]} castShadow receiveShadow material={M.cream()}>
        <boxGeometry args={[len + 0.06, 0.4, TABLE.hw * 2 + 0.06]} />
      </mesh>
      <mesh position={[cx, TABLE.y + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.cream()}>
        <planeGeometry args={[len + 0.06, TABLE.hw * 2 + 0.06]} />
      </mesh>
      <mesh position={[cx - 0.3, TABLE.y + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.burgundy()}>
        <planeGeometry args={[len + 0.6, 1.0]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[cx - 0.3, TABLE.y + 0.004, s * 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={M.gold()}>
          <planeGeometry args={[len + 0.6, 0.02]} />
        </mesh>
      ))}
      {/* Pieds de table */}
      {[TABLE.x0 + 0.3, TABLE.x1 - 0.3].map((x) =>
        [-1, 1].map((s) => (
          <mesh key={`${x}${s}`} position={[x, 0.4, s * (TABLE.hw - 0.2)]} material={M.woodDark()}>
            <cylinderGeometry args={[0.06, 0.05, 0.8, 16]} />
          </mesh>
        )),
      )}
      {/* Passerelle de laiton entre le tapis et la table */}
      <mesh position={[(W.beltEnd + TABLE.x0) / 2, TABLE.y - 0.008, 0]} material={M.brass()} receiveShadow>
        <boxGeometry args={[TABLE.x0 - W.beltEnd + 0.3, 0.016, 1.0]} />
      </mesh>
      {CANDLES.map(([x, z], k) => (
        <Candle key={k} x={x} z={z} k={k} f={f} />
      ))}
      {tableSprigs.map((c, k) => (
        <FirGarland key={k} curve={c} n={320} spread={0.12} seed={30 + k} />
      ))}
      {[
        [44.0, 0.82, "#d9b35f"],
        [45.1, -0.78, "#7a0f22"],
        [47.0, 0.8, "#f3e6cf"],
        [48.6, -0.8, "#d9b35f"],
        [50.6, 0.82, "#7a0f22"],
        [52.2, -0.82, "#d9b35f"],
      ].map(([x, z, c], k) => (
        <Bauble key={k} pos={[x as number, TABLE.y + 0.05, z as number]} color={c as string} r={0.05} />
      ))}
      <Flute pos={[43.7, TABLE.y, -1.05]} />
      <Flute pos={[52.4, TABLE.y, 1.05]} />
      <Flute pos={[48.0, TABLE.y, 1.1]} />
      <Gift pos={[53.0, TABLE.y, 0.2]} size={[0.32, 0.22, 0.32]} paper="#f3e6cf" ribbon="#7a0f22" rot={0.3} />
      <Gift pos={[55.6, 0, 0.6]} size={[0.5, 0.36, 0.42]} paper="#7a0f22" ribbon="#d9b35f" rot={-0.2} />
      <Gift pos={[54.6, 0, -0.8]} size={[0.4, 0.3, 0.4]} paper="#1f4a33" ribbon="#f3e6cf" rot={0.5} />
      <Gift pos={[54.1, 0, 0.9]} size={[0.3, 0.5, 0.3]} paper="#d9b35f" ribbon="#7a0f22" rot={0.1} />
      {/* Chaises (silhouettes de bois au premier plan) */}
      {[44.5, 48, 51.5].map((x) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0, s * 1.85]}>
            <mesh position={[0, 0.5, 0]} material={M.woodDark()} castShadow>
              <boxGeometry args={[0.5, 0.05, 0.5]} />
            </mesh>
            <mesh position={[0, 1.0, s * 0.23]} material={M.woodDark()} castShadow>
              <boxGeometry args={[0.5, 1.0, 0.05]} />
            </mesh>
            <mesh position={[0, 0.53, 0]} material={M.burgundy()}>
              <boxGeometry args={[0.44, 0.04, 0.44]} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
};

export const roomLevel = (f: number) => clamp01((f - T.room[0]) / (T.room[1] - T.room[0]));
