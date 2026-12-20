/**
 * Outils d'animation du film « Le secret des fêtes ».
 *
 * Tout mouvement passe par des courbes avec accélération et freinage,
 * anticipation, dépassement amorti ou ressort, jamais par une interpolation
 * linéaire d'un point A à un point B.
 */
import * as THREE from "three";

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (6 * x - 15) + 10);
};
/** Progression lissée entre deux images. */
export const prog = (f: number, a: number, b: number) => smoother((f - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);

/** Anticipation : un petit recul avant de partir, puis un léger dépassement à l'arrivée. */
export function anticipate(t: number, back = 0.12, over = 0.06) {
  const x = clamp01(t);
  if (x < 0.22) return -back * Math.sin((x / 0.22) * Math.PI);
  const u = (x - 0.22) / 0.78;
  const s = smoother(u);
  return s + over * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u);
}

/** Ressort sous-amorti de 0 vers 1 (objet qui a du poids). */
export function spring(f: number, at: number, dur = 18, damping = 0.5) {
  if (f <= at) return 0;
  const w = (2 * Math.PI) / dur;
  const t = f - at;
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

/** Oscillation amortie après un choc. */
export function settle(f: number, at: number, amp: number, period = 10, decay = 9) {
  if (f < at) return 0;
  const t = f - at;
  return amp * Math.sin((2 * Math.PI * t) / period) * Math.exp(-t / decay);
}

/** Intégrale d'une vitesse qui monte en régime (rotation d'engrenage, défilement). */
export function spin(f: number, start: number, speed: number, ramp = 30, stop?: number, rampDown = 40) {
  const up = (t: number) => (t <= 0 ? 0 : t < ramp ? (speed * t * t) / (2 * ramp) : speed * (ramp / 2 + (t - ramp)));
  if (stop === undefined || f <= stop) return up(f - start);
  const base = up(stop - start);
  const t = Math.min(f - stop, rampDown);
  return base + speed * (t - (t * t) / (2 * rampDown));
}

/** Déplacement à profil de vitesse trapézoïdal (accélère, roule, freine). */
export function travel(f: number, f0: number, f1: number, a: number, b: number, ramp = 0.3) {
  if (f <= f0) return a;
  if (f >= f1) return b;
  const u = (f - f0) / (f1 - f0);
  const r = Math.min(0.49, ramp);
  const vmax = 1 / (1 - r);
  let p: number;
  if (u < r) p = (vmax * u * u) / (2 * r);
  else if (u > 1 - r) p = 1 - (vmax * (1 - u) * (1 - u)) / (2 * r);
  else p = vmax * (u - r / 2);
  return a + (b - a) * p;
}

/** Générateur pseudo-aléatoire déterministe (mêmes images à chaque rendu). */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/* ------------------------------------------------------------------ caméra */

export type CamKey = { f: number; pos: [number, number, number]; look: [number, number, number]; fov?: number; focus?: number; aperture?: number };

/**
 * Trajectoire de caméra : spline de Catmull-Rom centripète sur les positions
 * et les cibles, parcourue avec un temps lissé entre clés (pas d'à-coups),
 * plus un très léger flottement de « caméra portée ».
 */
export class CameraPath {
  keys: CamKey[];
  pos: THREE.CatmullRomCurve3;
  look: THREE.CatmullRomCurve3;
  constructor(keys: CamKey[]) {
    this.keys = keys;
    this.pos = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal", 0.5);
    this.look = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, "centripetal", 0.5);
  }
  /**
   * Paramètre de la courbe (0..1) à l'image f. L'indice de clé suit une
   * interpolation cubique monotone (Fritsch-Carlson) : la vitesse de la caméra
   * reste continue d'une clé à l'autre, avec un départ et un arrêt en douceur.
   * Une clé dupliquée (même position deux fois) crée un plan fixe.
   */
  u(f: number) {
    const k = this.keys;
    const n = k.length;
    if (f <= k[0].f) return { u: 0, i: 0, t: 0 };
    if (f >= k[n - 1].f) return { u: 1, i: n - 2, t: 1 };
    const d: number[] = [];
    for (let j = 0; j < n - 1; j++) d.push(1 / (k[j + 1].f - k[j].f));
    const m: number[] = [0];
    for (let j = 1; j < n - 1; j++) m.push(d[j - 1] * d[j] > 0 ? (2 * d[j - 1] * d[j]) / (d[j - 1] + d[j]) : 0);
    m.push(0);
    let i = 0;
    while (i < n - 2 && k[i + 1].f <= f) i++;
    const h = k[i + 1].f - k[i].f;
    const t = (f - k[i].f) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const idx = (2 * t3 - 3 * t2 + 1) * i + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * (i + 1) + (t3 - t2) * h * m[i + 1];
    const ii = Math.max(0, Math.min(n - 2, Math.floor(idx)));
    return { u: idx / (n - 1), i: ii, t: idx - ii };
  }
  at(f: number) {
    const { u, i, t } = this.u(f);
    const p = this.pos.getPoint(u);
    const l = this.look.getPoint(u);
    const a = this.keys[i];
    const b = this.keys[Math.min(i + 1, this.keys.length - 1)];
    const s = smooth(t);
    const fov = lerp(a.fov ?? 38, b.fov ?? 38, s);
    const focus = lerp(a.focus ?? p.distanceTo(l), b.focus ?? p.distanceTo(l), s);
    const aperture = lerp(a.aperture ?? 0.6, b.aperture ?? 0.6, s);
    // Flottement organique (très faible) : la caméra respire
    p.x += Math.sin(f / 47) * 0.012 + Math.sin(f / 23) * 0.005;
    p.y += Math.sin(f / 39 + 1.3) * 0.01;
    return { pos: p, look: l, fov, focus, aperture };
  }
}
