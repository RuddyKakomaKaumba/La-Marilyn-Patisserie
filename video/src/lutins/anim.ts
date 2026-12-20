/**
 * Outils d'animation par images clés : pistes (nombres ou vecteurs),
 * courbes d'accélération (dont dépassement et rebond), trajectoires de
 * marche avec distance parcourue (pour caler le pas sur le déplacement).
 */

export type Ease = "io" | "i" | "o" | "lin" | "back" | "step" | "pop";

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export function ease(t: number, e: Ease = "io") {
  t = clamp01(t);
  switch (e) {
    case "lin":
      return t;
    case "i":
      return t * t * t;
    case "o":
      return 1 - Math.pow(1 - t, 3);
    case "back": {
      // léger dépassement puis retour (fin vivante)
      const c = 1.7;
      return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
    }
    case "pop": {
      // arrivée élastique amortie
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -9 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1;
    }
    case "step":
      return t < 1 ? 0 : 1;
    default:
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

export type Key<V> = [number, V, Ease?];

/** Piste numérique : valeur à l'image f, interpolée entre clés. */
export function track(keys: Key<number>[]) {
  return (f: number) => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i];
      if (f <= f1) {
        const [f0, v0] = keys[i - 1];
        return v0 + (v1 - v0) * ease((f - f0) / (f1 - f0), e ?? "io");
      }
    }
    return keys[keys.length - 1][1];
  };
}

/** Piste vectorielle (tuples de même longueur). */
export function vtrack(keys: Key<number[]>[]) {
  return (f: number) => {
    if (f <= keys[0][0]) return keys[0][1].slice();
    for (let i = 1; i < keys.length; i++) {
      const [f1, v1, e] = keys[i];
      if (f <= f1) {
        const [f0, v0] = keys[i - 1];
        const t = ease((f - f0) / (f1 - f0), e ?? "io");
        return v0.map((a, k) => a + (v1[k] - a) * t);
      }
    }
    return keys[keys.length - 1][1].slice();
  };
}

/** Trajectoire au sol (x, z) avec distance cumulée, pour la marche. */
export function walkPath(keys: Key<number[]>[]) {
  const pos = vtrack(keys);
  const f0 = keys[0][0];
  const f1 = keys[keys.length - 1][0];
  const dist: number[] = [0];
  let prev = pos(f0);
  for (let f = f0 + 1; f <= f1 + 1; f++) {
    const p = pos(f);
    dist.push(dist[dist.length - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
    prev = p;
  }
  return {
    pos,
    /** distance parcourue à l'image f */
    dist: (f: number) => {
      const i = Math.max(0, Math.min(dist.length - 1, f - f0));
      const a = Math.floor(i);
      const b = Math.min(dist.length - 1, a + 1);
      return dist[a] + (dist[b] - dist[a]) * (i - a);
    },
    /** vitesse instantanée (unités par image) */
    speed: (f: number) => {
      const a = pos(f - 1);
      const b = pos(f + 1);
      return Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    },
    /** cap (direction du déplacement), ou undefined à l'arrêt */
    heading: (f: number) => {
      const a = pos(f - 2);
      const b = pos(f + 2);
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      if (Math.hypot(dx, dz) < 1e-4) return undefined;
      return Math.atan2(dx, dz);
    },
  };
}

/** Clignement automatique (toutes les ~3 s, avec variation). */
export function autoBlink(f: number, seed = 0) {
  const period = 84 + (seed % 5) * 9;
  const t = (f + seed * 37) % period;
  return t < 5 ? Math.sin((t / 5) * Math.PI) : 0;
}

/** Ressort amorti déclenché à l'image `at` (0 → 1 avec rebond). */
export function springAt(f: number, at: number, dur = 16) {
  if (f <= at) return 0;
  return ease((f - at) / dur, "pop");
}

/** Pulsation 0→1→0 entre deux images. */
export function bump(f: number, a: number, b: number) {
  if (f <= a || f >= b) return 0;
  return Math.sin(((f - a) / (b - a)) * Math.PI);
}

/** Interpolation d'angle par le plus court chemin. */
export function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
