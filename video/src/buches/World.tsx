/**
 * L'atelier : sol, murs, étagères, piliers, lampes suspendues avec cônes de
 * lumière, poussière en suspension, le tapis roulant et le « cœur » de la
 * machine (engrenages, ampoule, conduit lumineux, interrupteur).
 * Tout est modélisé ; aucune image photographique.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, prog, rng, settle, smooth, spin } from "./lib";
import { M } from "./mats";
import { beam, beltTex, radial } from "./tex";
import { T, W, beltOffset } from "./timeline";

const geoCache: Record<string, THREE.BufferGeometry> = {};
const G = <T extends THREE.BufferGeometry>(k: string, make: () => T) => (geoCache[k] ??= make()) as T;

/* ---------------------------------------------------------- engrenages */

/** Roue dentée extrudée : denture trapézoïdale, moyeu, rayons ajourés. */
export function gearGeo(teeth: number, r: number, depth = 0.06, spokes = 5) {
  return G(`gear${teeth}:${r}:${depth}:${spokes}`, () => {
    const s = new THREE.Shape();
    const td = r * 0.12;
    const n = teeth * 4;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      const ph = k % 4;
      const rr = ph === 1 || ph === 2 ? r + td : r - td * 0.3;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (k === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    // Ajours entre les rayons
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2 + 0.22;
      const a1 = ((k + 1) / spokes) * Math.PI * 2 - 0.22;
      const h = new THREE.Path();
      const ri = r * 0.3;
      const ro = r * 0.72;
      h.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      h.absarc(0, 0, ro, a0, a1, false);
      h.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
      h.absarc(0, 0, ri, a1, a0, true);
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.18, bevelSize: r * 0.02, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

export const Gear: React.FC<{ teeth: number; r: number; pos: [number, number, number]; angle: number; mat?: THREE.Material; depth?: number; rot?: [number, number, number] }> = ({
  teeth,
  r,
  pos,
  angle,
  mat,
  depth = 0.06,
  rot = [0, 0, 0],
}) => (
  <group position={pos} rotation={rot}>
    <mesh geometry={gearGeo(teeth, r, depth)} rotation={[0, 0, angle]} material={mat ?? M.brass()} castShadow receiveShadow />
    <mesh rotation={[Math.PI / 2, 0, 0]} material={M.brassPolished()}>
      <cylinderGeometry args={[r * 0.16, r * 0.16, depth * 2.4, 24]} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------- l'atelier */

export const Workshop: React.FC = () => {
  const shelves = useMemo(() => {
    const r = rng(5);
    const items: { x: number; y: number; kind: number; h: number; rad: number }[] = [];
    for (let x = -7; x < 37.6; x += 0.42 + r() * 0.5) {
      for (const y of [1.6, 2.5, 3.4]) if (r() > 0.35) items.push({ x, y, kind: Math.floor(r() * 3), h: 0.18 + r() * 0.3, rad: 0.07 + r() * 0.09 });
    }
    return items;
  }, []);
  return (
    <group>
      {/* Sol de planches cirées */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[16, 0, 0]} receiveShadow material={M.wood()}>
        <planeGeometry args={[60, 16]} />
      </mesh>
      {/* Mur du fond : soubassement vert sapin, enduit chaud au-dessus */}
      <mesh position={[15.8, 0.7, -3.6]} receiveShadow material={M.fir()}>
        <boxGeometry args={[45.6, 1.4, 0.1]} />
      </mesh>
      <mesh position={[15.8, 1.44, -3.52]} material={M.brass()}>
        <boxGeometry args={[45.6, 0.05, 0.06]} />
      </mesh>
      <mesh position={[15.8, 3.2, -3.62]} receiveShadow>
        <boxGeometry args={[45.6, 3.6, 0.1]} />
        <meshStandardMaterial color="#3b2a22" roughness={0.95} />
      </mesh>
      {/* Étagères de bois chargées de bocaux, moules de cuivre et pots */}
      {[1.55, 2.45, 3.35].map((y) => (
        <mesh key={y} position={[15, y - 0.03, -3.3]} castShadow receiveShadow material={M.woodDark()}>
          <boxGeometry args={[46, 0.05, 0.5]} />
        </mesh>
      ))}
      {shelves.map((s, k) => (
        <mesh
          key={k}
          position={[s.x, s.y + s.h / 2, -3.3 + ((k * 37) % 5) * 0.04]}
          material={s.kind === 0 ? M.copper() : s.kind === 1 ? M.ceramic() : M.glass()}
          castShadow
        >
          {s.kind === 0 ? <cylinderGeometry args={[s.rad * 1.3, s.rad, s.h * 0.5, 24]} /> : <cylinderGeometry args={[s.rad, s.rad, s.h, 20]} />}
        </mesh>
      ))}
      {/* Piliers et poutres : rythme de l'espace, plans de profondeur */}
      {[-6, 0, 6, 12, 18, 24, 30].map((x) => (
        <group key={x}>
          <mesh position={[x + 3, 2.6, -3.2]} castShadow material={M.woodDark()}>
            <boxGeometry args={[0.3, 5.2, 0.3]} />
          </mesh>
          <mesh position={[x + 3, 5.1, 0]} material={M.woodDark()}>
            <boxGeometry args={[0.28, 0.32, 8]} />
          </mesh>
        </group>
      ))}
      {/* Conduites de cuivre courant le long du mur */}
      {[4.3, 4.5].map((y, k) => (
        <mesh key={y} position={[16, y, -3.35 + k * 0.12]} rotation={[0, 0, Math.PI / 2]} material={M.copper()}>
          <cylinderGeometry args={[0.035, 0.035, 45, 12]} />
        </mesh>
      ))}
    </group>
  );
};

/* --------------------------------------------------------------- tapis */

export const Conveyor: React.FC<{ f: number }> = ({ f }) => {
  const len = W.beltEnd - W.beltStart;
  const cx = (W.beltStart + W.beltEnd) / 2;
  const tex = useMemo(() => {
    const t = beltTex().clone();
    t.repeat.set(len / 0.9, 1);
    t.rotation = 0;
    t.needsUpdate = true;
    return t;
  }, [len]);
  // Texture : lattes perpendiculaires au déplacement
  tex.offset.x = -beltOffset(f) / 0.9;
  const legs = useMemo(() => {
    const out: number[] = [];
    for (let x = W.beltStart + 0.4; x < W.beltEnd; x += 2.6) out.push(x);
    return out;
  }, []);
  const rollerA = spin(f, T.pulse1[0], 0.6, 10, T.pulse1[1], 12) + spin(f, T.pulse2, 0.55, 22);
  return (
    <group>
      <mesh position={[cx, W.beltY - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[len, 1.1]} />
        <meshStandardMaterial map={tex} roughness={0.8} color="#ffffff" />
      </mesh>
      {/* Châssis : flancs sombres et rails de laiton */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[cx, W.beltY - 0.13, s * 0.6]} castShadow receiveShadow material={M.iron()}>
            <boxGeometry args={[len + 0.2, 0.26, 0.06]} />
          </mesh>
          <mesh position={[cx, W.beltY + 0.02, s * 0.62]} rotation={[0, 0, Math.PI / 2]} material={M.brass()}>
            <cylinderGeometry args={[0.025, 0.025, len + 0.2, 12]} />
          </mesh>
        </group>
      ))}
      {/* Rouleaux d'extrémité (ils tournent quand le tapis avance) */}
      {[W.beltStart, W.beltEnd].map((x) => (
        <mesh key={x} position={[x, W.beltY - 0.1, 0]} rotation={[Math.PI / 2, rollerA, 0]} material={M.brass()} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1.18, 24]} />
        </mesh>
      ))}
      {legs.map((x) => (
        <group key={x}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[x, (W.beltY - 0.25) / 2, s * 0.52]} castShadow material={M.iron()}>
              <boxGeometry args={[0.08, W.beltY - 0.25, 0.08]} />
            </mesh>
          ))}
          <mesh position={[x, 0.32, 0]} material={M.iron()}>
            <boxGeometry args={[0.06, 0.06, 1.04]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* -------------------------------------------------- lampes suspendues */

export const LAMP_X = [0, 6, 12, 18, 24, 29.5];
export const LAMP_Y = 3.75;
export const LAMP_Z = -0.95;

/** Intensité (0 → 1) d'une lampe : allumage en cascade avec léger scintillement. */
export function lampLevel(k: number, f: number) {
  const at = T.lamps[k];
  if (f < at) return 0;
  const t = f - at;
  // Le filament hésite, puis prend
  const flick = t < 8 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 2.3)) : 1;
  return smooth(t / 10) * flick;
}

export const Lamps: React.FC<{ f: number }> = ({ f }) => {
  const beamTex = beam();
  return (
    <group>
      {LAMP_X.map((x, k) => {
        const l = lampLevel(k, f);
        const sway = Math.sin(f / 40 + k) * 0.01 * l;
        return (
          <group key={x} position={[x, LAMP_Y, LAMP_Z]} rotation={[0, 0, sway]}>
            <mesh position={[0, 0.7, 0]} material={M.iron()}>
              <cylinderGeometry args={[0.008, 0.008, 1.4, 6]} />
            </mesh>
            {/* Abat-jour de cuivre */}
            <mesh position={[0, 0.06, 0]} castShadow material={M.copper()}>
              <cylinderGeometry args={[0.09, 0.34, 0.26, 40, 1, true]} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.085, 0.33, 0.255, 40, 1, true]} />
              <meshStandardMaterial color="#f5e6cf" side={THREE.BackSide} emissive="#ffcf8a" emissiveIntensity={0.4 * l} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <sphereGeometry args={[0.07, 20, 14]} />
              <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.15 + 3.2 * l)} toneMapped={false} />
            </mesh>
            {/* Cône de lumière dans la poussière */}
            <mesh position={[0, -1.25, 0]}>
              <cylinderGeometry args={[0.3, 1.25, 2.4, 40, 1, true]} />
              <meshBasicMaterial map={beamTex} color="#ffcf90" transparent opacity={0.075 * l} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* -------------------------------------------- poussière dans la lumière */

export const Dust: React.FC<{ f: number; level: number; x0?: number; x1?: number; count?: number; color?: string }> = ({
  f,
  level,
  x0 = -6,
  x1 = 38,
  count = 1400,
  color = "#ffe2b0",
}) => {
  const { geo, base } = useMemo(() => {
    const r = rng(77 + count);
    const base = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      base[k * 3] = x0 + r() * (x1 - x0);
      base[k * 3 + 1] = 0.6 + r() * 3.6;
      base[k * 3 + 2] = -2.6 + r() * 5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    return { geo: g, base };
  }, [count, x0, x1]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let k = 0; k < count; k++) {
    const ph = k * 1.7;
    pos.setXYZ(k, base[k * 3] + Math.sin(f / 70 + ph) * 0.12, base[k * 3 + 1] + Math.sin(f / 90 + ph * 0.7) * 0.1 - ((f * 0.0015 + k * 0.37) % 0.4), base[k * 3 + 2] + Math.cos(f / 80 + ph) * 0.1);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={radial()} color={color} size={0.035} transparent opacity={0.55 * level} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/* ------------------------------------------------ le cœur de la machine */

/** Trajet du conduit lumineux : de l'ampoule jusqu'à l'interrupteur. */
export const PIPE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-4.4, 3.02, -0.82),
    new THREE.Vector3(-4.0, 2.75, -0.7),
    new THREE.Vector3(-3.55, 2.62, -0.62),
    new THREE.Vector3(-3.3, 2.2, -0.45),
    new THREE.Vector3(-3.2, 1.85, -0.05),
    new THREE.Vector3(-3.08, 1.62, 0.5),
    new THREE.Vector3(-2.98, 1.5, 0.98),
  ],
  false,
  "centripetal",
);
export const SWITCH_POS = new THREE.Vector3(-2.98, 1.42, 1.05);

/** Avancée de la lumière dans le conduit (0 → 1), avec une accélération finale. */
export const sparkU = (f: number) => {
  const t = clamp01((f - T.sparkPath[0]) / (T.sparkPath[1] - T.sparkPath[0]));
  return t * t * (3 - 2 * t) * 0.6 + t * 0.4;
};

export const Heart: React.FC<{ f: number }> = ({ f }) => {
  const tube = useMemo(() => G("pipe", () => new THREE.TubeGeometry(PIPE, 220, 0.03, 12, false)), []);
  const core = useMemo(() => G("pipeCore", () => new THREE.TubeGeometry(PIPE, 220, 0.014, 8, false)), []);
  const u = sparkU(f);
  core.setDrawRange(0, Math.floor(core.index!.count * u / 6) * 6);
  // Les engrenages : la grande roue démarre au premier coup, les autres suivent
  // quand la lumière les atteint (rapports de dents respectés)
  const kick = spin(f, T.gearKick, 0.018, 14) + settle(f, T.gearKick, 0.06, 8, 4);
  const wake = spin(f, T.sparkPath[0] + 20, 0.03, 40);
  const a1 = kick + wake;
  const a2 = (-a1 * 24) / 14 + 0.12;
  const a3 = (a1 * 24) / 32;
  const a4 = (-a3 * 32) / 12 + 0.2;
  const bulb = smooth((f - T.sparkOn) / 18) * (0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37));
  const flip = f < T.switchFlip - 6 ? 0 : f < T.switchFlip ? -0.12 * smooth((f - T.switchFlip + 6) / 6) : -0.12 + 1.15 * smooth((f - T.switchFlip) / 4) + settle(f, T.switchFlip + 4, 0.08, 6, 4);
  return (
    <group>
      {/* Armoire de laiton et bois sombre */}
      <mesh position={[-4.35, 1.75, -1.25]} castShadow receiveShadow material={M.woodDark()}>
        <boxGeometry args={[2.6, 3.5, 0.4]} />
      </mesh>
      <mesh position={[-4.35, 1.95, -1.03]} receiveShadow material={M.brass()}>
        <boxGeometry args={[2.3, 2.6, 0.04]} />
      </mesh>
      {/* Rivets */}
      {Array.from({ length: 16 }, (_, k) => {
        const side = k % 4;
        const t = Math.floor(k / 4) / 3;
        const x = side < 2 ? -5.45 + t * 2.2 : side === 2 ? -5.45 : -3.25;
        const y = side === 0 ? 3.2 : side === 1 ? 0.7 : 0.7 + t * 2.5;
        return (
          <mesh key={k} position={[x, y, -1.0]} material={M.brassPolished()}>
            <sphereGeometry args={[0.025, 10, 8]} />
          </mesh>
        );
      })}
      {/* Train d'engrenages : or au centre, laiton et cuivre autour */}
      <Gear teeth={24} r={0.5} pos={[-4.3, 2.05, -0.92]} angle={a1} mat={M.gold()} depth={0.07} />
      <Gear teeth={14} r={0.29} pos={[-3.61, 2.42, -0.9]} angle={a2} mat={M.copper()} />
      <Gear teeth={32} r={0.66} pos={[-4.98, 1.15, -0.95]} angle={a3} />
      <Gear teeth={12} r={0.25} pos={[-4.2, 1.05, -0.9]} angle={a4} mat={M.brassPolished()} />
      <Gear teeth={18} r={0.36} pos={[-5.0, 2.72, -0.93]} angle={-a1 * 1.33} mat={M.copper()} />
      {/* Ampoule de verre : la première lueur naît ici */}
      <group position={[-4.4, 3.25, -0.85]}>
        <mesh material={M.glass()}>
          <sphereGeometry args={[0.2, 32, 24]} />
        </mesh>
        <mesh>
          <torusKnotGeometry args={[0.05, 0.008, 64, 6, 2, 5]} />
          <meshBasicMaterial color={new THREE.Color("#ffc46a").multiplyScalar(0.15 + 1.5 * bulb)} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.24, 0]} material={M.brass()}>
          <cylinderGeometry args={[0.09, 0.11, 0.12, 24]} />
        </mesh>
      </group>
      {/* Conduit de verre et son cœur de lumière */}
      <mesh geometry={tube} material={M.glass()} />
      <mesh geometry={core}>
        <meshBasicMaterial color={new THREE.Color("#ffcf7a").multiplyScalar(1.6)} toneMapped={false} />
      </mesh>
      {/* Colliers de laiton le long du conduit */}
      {[0.12, 0.3, 0.5, 0.7, 0.88].map((t) => {
        const p = PIPE.getPoint(t);
        const tg = PIPE.getTangent(t);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
        return (
          <mesh key={t} position={p} quaternion={q} material={M.brassPolished()}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 16]} />
          </mesh>
        );
      })}
      {/* Pupitre et interrupteur à levier */}
      <group position={[SWITCH_POS.x, 0, SWITCH_POS.z]}>
        <mesh position={[0, 0.65, 0]} castShadow material={M.woodDark()}>
          <boxGeometry args={[0.36, 1.3, 0.36]} />
        </mesh>
        <mesh position={[0, 1.33, 0]} castShadow material={M.brass()}>
          <boxGeometry args={[0.42, 0.08, 0.42]} />
        </mesh>
        <mesh position={[0, 1.4, 0]} material={M.burgundyLacquer()}>
          <cylinderGeometry args={[0.1, 0.12, 0.06, 32]} />
        </mesh>
        <group position={[0, 1.43, 0]} rotation={[0, 0, 0.6 - flip]}>
          <mesh position={[0, 0.13, 0]} material={M.brassPolished()} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.26, 12]} />
          </mesh>
          <mesh position={[0, 0.27, 0]} material={M.burgundyLacquer()} castShadow>
            <sphereGeometry args={[0.04, 20, 14]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Étincelle : tête lumineuse qui court dans le conduit, avec traînée. */
export const SparkHead: React.FC<{ pos: THREE.Vector3; level: number; f: number; size?: number }> = ({ pos, level, f, size = 1 }) => {
  if (level <= 0.01) return null;
  const tex = radial();
  return (
    <group position={pos}>
      <sprite scale={[0.2 * size * level, 0.2 * size * level, 1]}>
        <spriteMaterial map={tex} color={new THREE.Color("#ffd28a").multiplyScalar(1.4)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite scale={[0.06 * size, 0.06 * size, 1]} material-rotation={f * 0.2}>
        <spriteMaterial map={tex} color={new THREE.Color("#ffffff").multiplyScalar(2.2 * level)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

/** Gerbe d'étincelles (particules balistiques), déclenchée à l'image `at`. */
export const Sparks: React.FC<{ f: number; at: number; origin: [number, number, number]; count?: number; speed?: number; life?: number; seed?: number; color?: string }> = ({
  f,
  at,
  origin,
  count = 60,
  speed = 0.06,
  life = 34,
  seed = 1,
  color = "#ffcf7a",
}) => {
  const data = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => {
      const th = r() * Math.PI * 2;
      const ph = Math.acos(1 - r() * 1.4);
      const v = speed * (0.4 + r());
      return { vx: Math.sin(ph) * Math.cos(th) * v, vy: Math.cos(ph) * v, vz: Math.sin(ph) * Math.sin(th) * v, l: life * (0.5 + r() * 0.7), d: r() * 4 };
    });
  }, [count, speed, life, seed]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const t0 = f - at;
  if (t0 < 0 || t0 > life * 1.4 + 6) return null;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const c = new THREE.Color(color);
  data.forEach((d, k) => {
    const t = Math.max(0, t0 - d.d);
    const drag = (1 - Math.exp(-t / 14)) * 14;
    pos.setXYZ(k, origin[0] + d.vx * drag, origin[1] + d.vy * drag - 0.0011 * t * t, origin[2] + d.vz * drag);
    const a = t <= 0 ? 0 : clamp01(1 - t / d.l) * (0.6 + 0.4 * Math.sin(t * 1.7 + k));
    col.setXYZ(k, c.r * a * 3, c.g * a * 3, c.b * a * 3);
  });
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={radial()} vertexColors size={0.06} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  );
};

export const workshopLevel = (f: number) => prog(f, T.lamps[0], T.lamps[5] + 12);
