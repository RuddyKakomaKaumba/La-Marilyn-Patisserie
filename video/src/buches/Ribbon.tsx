/**
 * Ruban de satin : une bande souple qui suit une trajectoire, se vrille et
 * ondule (déformation recalculée à chaque image). Matériau satiné à reflets
 * anisotropes simulés par le « sheen » et un léger vernis.
 */
import React, { useMemo } from "react";
import * as THREE from "three";

export type RibbonProps = {
  path: (s: number) => THREE.Vector3; // position le long du trajet (s en mètres)
  head: number; // abscisse de la tête du ruban
  length: number; // longueur visible
  width?: number;
  twist?: number; // tours de vrille sur la longueur
  flutter?: number; // amplitude d'ondulation
  f: number;
  color: string;
  seg?: number;
  up?: THREE.Vector3;
};

const matCache = new Map<string, THREE.MeshPhysicalMaterial>();
export const satin = (color: string) => {
  let m = matCache.get(color);
  if (!m) {
    const c = new THREE.Color(color);
    m = new THREE.MeshPhysicalMaterial({
      color: c,
      roughness: 0.32,
      sheen: 1,
      sheenRoughness: 0.35,
      sheenColor: c.clone().lerp(new THREE.Color("#ffffff"), 0.45),
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      side: THREE.DoubleSide,
    });
    m.userData.envBoost = 1.2;
    matCache.set(color, m);
  }
  return m;
};

export const Ribbon: React.FC<RibbonProps> = ({ path, head, length, width = 0.09, twist = 1.2, flutter = 0.06, f, color, seg = 90, up = new THREE.Vector3(0, 1, 0) }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((seg + 1) * 2 * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < seg; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    return g;
  }, [seg]);
  if (length <= 0.001) return null;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const tmp = new THREE.Vector3();
  const side = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const s = head - u * length;
    const p = path(s);
    const p2 = path(s + 0.02);
    const tg = tmp.copy(p2).sub(p).normalize();
    side.crossVectors(tg, up).normalize();
    const nrm = new THREE.Vector3().crossVectors(side, tg).normalize();
    // Vrille progressive + ondulation qui voyage le long du ruban
    const a = twist * Math.PI * 2 * u + Math.sin(f / 9 - u * 8) * 0.5;
    const w = side.clone().multiplyScalar(Math.cos(a)).add(nrm.clone().multiplyScalar(Math.sin(a)));
    const wave = nrm.clone().multiplyScalar(Math.sin(f / 6 - u * 14) * flutter * u);
    const taper = Math.min(1, (1 - u) * 6) * (0.75 + 0.25 * Math.min(1, u * 8));
    const hw = (width / 2) * taper;
    pos.setXYZ(i * 2, p.x + w.x * hw + wave.x, p.y + w.y * hw + wave.y, p.z + w.z * hw + wave.z);
    pos.setXYZ(i * 2 + 1, p.x - w.x * hw + wave.x, p.y - w.y * hw + wave.y, p.z - w.z * hw + wave.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return <mesh geometry={geo} material={satin(color)} castShadow frustumCulled={false} />;
};
