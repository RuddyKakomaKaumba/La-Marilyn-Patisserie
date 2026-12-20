/**
 * Les quatre bûches, modélisées et texturées en 3D (interprétations
 * stylisées, aucune photo). Chaque bûche a un état « avant poste » et un
 * état fini ; `p` (0 → 1) suit le travail de son poste. On ne montre jamais
 * l'intérieur : seulement l'enrobage et le décor.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, rng, smooth, spring } from "./lib";
import { M } from "./mats";
import type { Kind } from "./timeline";

export const LOG = { len: 1.7, r: 0.34, sy: 0.9 };

/* ----------------------------------------------------------- géométries */

const bodyGeo = (extra = 0) => {
  // Cylindre aux arêtes adoucies, couché le long de x. Construit à la main :
  // UV cylindriques sur le flanc, UV planaires sur les fonds (pas de pincement).
  const r = LOG.r + extra;
  const h = LOG.len / 2 + extra;
  const b = 0.06;
  const seg = 96;
  // Profil (x, rayon) : fond → arrondi → flanc → arrondi → fond
  const prof: [number, number][] = [];
  const ringN = 4;
  for (let k = 0; k <= ringN; k++) prof.push([-h, (r - b) * (k / ringN)]);
  for (let k = 1; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2);
    prof.push([-h + b - Math.cos(a) * b, r - b + Math.sin(a) * b]);
  }
  for (let k = 0; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2);
    prof.push([h - b + Math.sin(a) * b, r - b + Math.cos(a) * b]);
  }
  for (let k = ringN - 1; k >= 0; k--) prof.push([h, (r - b) * (k / ringN)]);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const P = prof.length;
  for (let i = 0; i < P; i++) {
    const [x, rr] = prof[i];
    const cap = i <= ringN || i >= P - 1 - ringN;
    for (let j = 0; j <= seg; j++) {
      const t = (j / seg) * Math.PI * 2;
      const y = Math.cos(t) * rr;
      const z = Math.sin(t) * rr;
      pos.push(x, y, z);
      if (cap) uv.push(0.5 + (z / r) * 0.25, 0.5 + (y / r) * 0.25);
      else uv.push((x + h) / (2 * h), j / seg);
    }
  }
  for (let i = 0; i < P - 1; i++)
    for (let j = 0; j < seg; j++) {
      const a0 = i * (seg + 1) + j;
      const b0 = a0 + seg + 1;
      idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.scale(1, LOG.sy, 1);
  g.computeVertexNormals();
  return g;
};

const geoCache: Record<string, THREE.BufferGeometry> = {};
const G = (k: string, make: () => THREE.BufferGeometry) => (geoCache[k] ??= make());

/** Point sur la surface supérieure de la bûche (angle a depuis le haut). */
export function onSurface(x: number, a: number, lift = 0): [number, number, number] {
  const r = LOG.r + lift;
  return [x, Math.cos(a) * r * LOG.sy, Math.sin(a) * r];
}

function flocon() {
  // Flocon de sucre à six branches (extrudé, biseauté)
  const s = new THREE.Shape();
  const arms = 6;
  for (let k = 0; k < arms * 2; k++) {
    const a = (k / (arms * 2)) * Math.PI * 2;
    const r = k % 2 ? 0.035 : 0.12;
    if (k === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2 });
}

function fraise() {
  // Profil de fraise stylisée (révolution), pointe vers le bas
  const pts: THREE.Vector2[] = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    const r = Math.sin(Math.PI * Math.pow(t, 0.8)) * 0.085 * (0.55 + 0.45 * t);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), -0.11 + t * 0.16));
  }
  return new THREE.LatheGeometry(pts, 32);
}

function rosette() {
  // Rosace de crème pochée à la douille cannelée : cône torsadé à huit cannelures
  const pts: THREE.Vector2[] = [];
  for (let k = 0; k <= 20; k++) {
    const t = k / 20;
    const r = 0.055 * Math.pow(1 - t, 0.75) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 3)));
    pts.push(new THREE.Vector2(Math.max(0.001, r), t * 0.085));
  }
  const g = new THREE.LatheGeometry(pts, 64);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k);
    const y = p.getY(k);
    const z = p.getZ(k);
    const a = Math.atan2(z, x) + y * 30;
    const m = 1 + 0.2 * Math.cos(8 * a);
    p.setXYZ(k, x * m, y, z * m);
  }
  g.computeVertexNormals();
  return g;
}

function nugget(seed: number) {
  const g = new THREE.IcosahedronGeometry(0.03, 1);
  const r = rng(seed);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.7 + r() * 0.6), p.getY(k) * (0.6 + r() * 0.5), p.getZ(k) * (0.7 + r() * 0.6));
  g.computeVertexNormals();
  return g;
}

/* --------------------------------------------------------- composants */

const Board: React.FC = () => (
  <mesh position={[0, -LOG.r * LOG.sy - 0.012, 0]} receiveShadow castShadow material={M.goldSatin()}>
    <boxGeometry args={[LOG.len + 0.22, 0.024, LOG.r * 2 + 0.24]} />
  </mesh>
);

/** Petit moignon de branche sur le dessus (la silhouette classique de la bûche). */
const Stub: React.FC<{ mat: THREE.Material; x?: number }> = ({ mat, x = 0.38 }) => (
  <mesh position={[x, LOG.r * LOG.sy * 0.82, 0.08]} rotation={[0.35, 0, -0.25]} castShadow material={mat}>
    <cylinderGeometry args={[0.1, 0.12, 0.2, 40]} />
  </mesh>
);

export const Buche: React.FC<{ kind: Kind; p: number; f: number; glow?: number; wx?: number; handPearl?: boolean; tilt?: number; board?: boolean }> = ({ kind, p, f, glow = 0, wx = 0, handPearl = false, tilt = 0, board = true }) => {
  const body = useMemo(() => G("body", () => bodyGeo()), []);
  const shell = useMemo(() => G("shell", () => bodyGeo(0.006)), []);
  return (
    <group>
      {board && <Board />}
      {kind === "ecrin" && <Ecrin p={p} body={body} handPearl={handPearl} />}
      {kind === "flocon" && <Flocon p={p} f={f} body={body} shell={shell} tilt={tilt} />}
      {kind === "praline" && <Praline p={p} body={body} shell={shell} wx={wx} />}
      {kind === "fraise" && <Fraise p={p} body={body} shell={shell} wx={wx} />}
      {glow > 0.01 && (
        <mesh scale={[1.04, 1.06, 1.06]}>
          <primitive object={shell} attach="geometry" />
          <meshBasicMaterial color={new THREE.Color("#ffcf7a").multiplyScalar(0.9)} transparent opacity={0.22 * glow} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* Écrin Vanillé & Coco : ivoire, perles d'or posées une à une, deux filets d'or. */
const Ecrin: React.FC<{ p: number; body: THREE.BufferGeometry; handPearl?: boolean }> = ({ p, body, handPearl }) => {
  const pearls = 13;
  return (
    <>
      <mesh geometry={body} material={M.ecrin()} castShadow receiveShadow />
      <Stub mat={M.stub("#f6ead4", 0.45)} />
      {/* Filets d'or : ils s'enroulent (arc qui grandit) */}
      {[-0.52, 0.52].map((x, k) => {
        const t = smooth((p - 0.62 - k * 0.08) / 0.22);
        if (t <= 0.001) return null;
        return (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, LOG.sy, 1]} material={M.gold()} castShadow>
            <torusGeometry args={[LOG.r + 0.004, 0.011, 10, 96, Math.PI * 2 * t]} />
          </mesh>
        );
      })}
      {Array.from({ length: pearls }, (_, k) => {
        const x = -0.72 + (k / (pearls - 1)) * 1.44;
        // Chaque perle tombe de la buse, rebondit et se pose
        const at = 0.08 + (k / pearls) * 0.5;
        const t = (p - at) * 72;
        if (t < 0) return null;
        // Variante : la perle centrale est posée à la main (par un lutin)
        if (handPearl && k === 6) return null;
        const fall = Math.max(0, 1 - t / 7);
        const s = spring(t, 0, 9, 0.45);
        const [px, py, pz] = onSurface(x, 0, 0.022);
        return (
          <mesh key={k} position={[px, py + fall * fall * 0.5, pz]} scale={0.6 + 0.4 * s} material={M.gold()} castShadow>
            <sphereGeometry args={[0.03, 20, 14]} />
          </mesh>
        );
      })}
    </>
  );
};

/* Flocon de Coco : blanc neige, voile de coco qui se dépose, flocons de sucre. */
const Flocon: React.FC<{ p: number; f: number; body: THREE.BufferGeometry; shell: THREE.BufferGeometry; tilt?: number }> = ({ p, f, body, shell, tilt = 0 }) => {
  const star = useMemo(() => G("flocon", flocon), []);
  const coco = M.coco();
  coco.opacity = smooth((p - 0.05) / 0.6);
  return (
    <>
      <mesh geometry={body} material={M.flocon()} castShadow receiveShadow />
      <mesh geometry={shell} material={coco} />
      <Stub mat={M.stub("#fbfaf7", 0.6)} />
      <Flakes p={p} />
      {[-0.45, 0.05, 0.55].map((x, k) => {
        const s = spring((p - 0.62 - k * 0.09) * 72, 0, 14, 0.4);
        if (s <= 0.001) return null;
        const [px, py, pz] = onSurface(x + (k === 1 ? tilt * 0.06 : 0), (k - 1) * 0.35, 0.03 + (k === 1 ? Math.abs(tilt) * 0.03 : 0));
        return (
          <mesh key={k} geometry={star} material={M.sugar()} position={[px, py, pz]} rotation={[-Math.PI / 2 + (k - 1) * 0.35 + (k === 1 ? tilt * 0.5 : 0), k === 1 ? tilt * 0.35 : 0, f * 0.004 + k + (k === 1 ? tilt * 0.6 : 0)]} scale={s * (k === 1 ? 1.25 : 0.95)} castShadow />
        );
      })}
    </>
  );
};

/** Copeaux de coco en volume, posés sur l'enrobage à mesure qu'ils tombent. */
const FLAKES = 520;
const Flakes: React.FC<{ p: number }> = ({ p }) => {
  const { mesh, data } = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.03, 0.012, 2, 1);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.pow(pos.getX(k) / 0.015, 2) * 0.004);
    g.computeVertexNormals();
    const m = new THREE.InstancedMesh(g, M.flake(), FLAKES);
    m.castShadow = false;
    const r = rng(123);
    const data = Array.from({ length: FLAKES }, () => ({ x: -0.8 + r() * 1.6, a: (r() - 0.5) * 2.6, rx: r() * 6, ry: r() * 6, rz: r() * 6, s: 0.7 + r() * 0.9, at: 0.06 + r() * 0.55 }));
    return { mesh: m, data };
  }, []);
  const o = new THREE.Object3D();
  data.forEach((d, k) => {
    const t = (p - d.at) * 60;
    const v = Math.max(0, Math.min(1, t / 5));
    const [x, y, z] = onSurface(d.x, d.a, 0.006);
    o.position.set(x, y + (1 - v) * 0.4, z);
    o.rotation.set(d.rx, d.ry, d.rz);
    o.scale.setScalar(v > 0 ? d.s : 0.0001);
    o.updateMatrix();
    mesh.setMatrixAt(k, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

/* Praliné Chocolat : un glaçage miroir recouvre la bûche, éclats pralinés, poudre d'or. */
const Praline: React.FC<{ p: number; body: THREE.BufferGeometry; shell: THREE.BufferGeometry; wx: number }> = ({ p, body, shell, wx }) => {
  const nuggets = useMemo(() => Array.from({ length: 6 }, (_, k) => G(`nug${k}`, () => nugget(90 + k))), []);
  const glaze = useMemo(() => {
    const m = M.chocoGlaze().clone();
    m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)];
    return m;
  }, []);
  // Le nappage avance d'un bout à l'autre (plan de coupe, en repère monde, qui suit la buse)
  const front = -LOG.len / 2 - 0.1 + smooth(p / 0.55) * (LOG.len + 0.2);
  glaze.clippingPlanes![0].constant = p >= 1 ? 1e4 : wx + front;
  const r = rng(7);
  const bits = Array.from({ length: 22 }, (_, k) => ({ x: -0.7 + r() * 1.4, a: (r() - 0.5) * 0.9, s: 0.8 + r() * 0.7, ry: r() * 6, g: k % 6, at: 0.6 + r() * 0.3 }));
  return (
    <>
      <mesh geometry={body} material={M.chocoMatte()} castShadow receiveShadow />
      <mesh geometry={shell} material={glaze} />
      <Stub mat={p > 0.5 ? M.chocoGlaze() : M.stub("#5a3020", 0.7)} />
      {bits.map((b, k) => {
        const t = (p - b.at) * 72;
        if (t < 0) return null;
        const fall = Math.max(0, 1 - t / 6);
        const [px, py, pz] = onSurface(b.x, b.a, 0.012);
        return <mesh key={k} geometry={nuggets[b.g]} material={M.praline()} position={[px, py + fall * fall * 0.6, pz]} rotation={[b.ry, b.ry * 2, 0]} scale={b.s} castShadow />;
      })}
    </>
  );
};

/* Fraise Velours : le velours rouge recouvre la bûche, rosaces crème, fraises. */
const Fraise: React.FC<{ p: number; body: THREE.BufferGeometry; shell: THREE.BufferGeometry; wx: number }> = ({ p, body, shell, wx }) => {
  const berry = useMemo(() => G("fraise", fraise), []);
  const rose = useMemo(() => G("rosette", rosette), []);
  const vel = useMemo(() => {
    const m = M.velvet().clone();
    m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)];
    return m;
  }, []);
  // Le velours est pulvérisé de droite à gauche
  const front = LOG.len / 2 + 0.1 - smooth(p / 0.5) * (LOG.len + 0.2);
  vel.clippingPlanes![0].constant = p >= 1 ? 1e4 : -(wx + front);
  return (
    <>
      <mesh geometry={body} material={M.velvetBase()} castShadow receiveShadow />
      <mesh geometry={shell} material={vel} />
      <Stub mat={p > 0.35 ? M.velvet() : M.stub("#ead2c4", 0.55)} x={-0.42} />
      {Array.from({ length: 7 }, (_, k) => {
        const x = -0.66 + k * 0.22;
        const s = spring((p - 0.55 - k * 0.025) * 72, 0, 10, 0.5);
        if (s <= 0.001) return null;
        const [px, py, pz] = onSurface(x, 0, 0.012);
        return <mesh key={k} geometry={rose} material={M.piping()} position={[px, py - 0.01, pz]} rotation={[0, k, 0]} scale={s} castShadow />;
      })}
      {[-0.33, 0.12, 0.5].map((x, k) => {
        const t = (p - 0.74 - k * 0.07) * 72;
        if (t < 0) return null;
        const fall = Math.max(0, 1 - t / 8);
        const s = spring(t, 0, 12, 0.45);
        const [px, py, pz] = onSurface(x, (k - 1) * 0.25, 0.07);
        return (
          <group key={k} position={[px, py + fall * fall * 0.45, pz]} rotation={[0.2 * (k - 1), k * 1.1 + 0.4, (k % 2 ? 1 : -1) * 1.35]} scale={0.6 + 0.4 * s}>
            <mesh geometry={berry} material={M.strawberry()} castShadow />
            {[0, 1, 2, 3, 4].map((l) => (
              <mesh key={l} position={[0, 0.052, 0]} rotation={[0.9, (l / 5) * Math.PI * 2, 0]} material={M.leaf()}>
                <planeGeometry args={[0.025, 0.06]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};

export const progressClamp = clamp01;
