/**
 * Mouvements « physiques » : rien ne démarre ni ne s'arrête d'un coup.
 * - travel : déplacement avec accélération, croisière et freinage (inertie) ;
 * - settle : petite oscillation amortie après un arrêt (poids) ;
 * - follow : poursuite amortie (caméra qui suit un objet avec retard).
 */

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Courbe d'accélération puis de freinage (cosinus), sans à-coup. */
export const smooth = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

/**
 * Déplacement de a à b entre deux images : profil de vitesse en trapèze
 * (accélère pendant `ramp`, roule, puis freine). Renvoie la position.
 */
export function travel(f: number, f0: number, f1: number, a: number, b: number, ramp = 0.3) {
  if (f <= f0) return a;
  if (f >= f1) return b;
  const u = (f - f0) / (f1 - f0);
  const r = Math.min(0.49, ramp);
  // Aire sous la courbe de vitesse (trapèze normalisé)
  const vmax = 1 / (1 - r);
  let p: number;
  if (u < r) p = (vmax * u * u) / (2 * r);
  else if (u > 1 - r) p = 1 - (vmax * (1 - u) * (1 - u)) / (2 * r);
  else p = vmax * (u - r / 2);
  return a + (b - a) * p;
}

/** Oscillation amortie après un arrêt (amplitude en unités de l'objet). */
export function settle(f: number, at: number, amp: number, period = 9, decay = 8) {
  if (f < at) return 0;
  const t = f - at;
  return amp * Math.sin((2 * Math.PI * t) / period) * Math.exp(-t / decay);
}

/**
 * Ressort sous-amorti (de 0 à 1) : arrivée avec un léger dépassement puis
 * stabilisation, comme un objet qui a du poids. `dur` ≈ temps de réponse.
 */
export function spring(f: number, at: number, dur = 18, damping = 0.55) {
  if (f <= at) return 0;
  const w = (2 * Math.PI) / dur;
  const t = f - at;
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

/**
 * Intégrale d'une vitesse qui démarre à `start` (montée en régime sur
 * `rampFrames`) : angle des engrenages, défilement des tapis.
 */
export function spin(f: number, start: number, speed: number, rampFrames = 40) {
  if (f <= start) return 0;
  const t = f - start;
  if (t < rampFrames) return (speed * t * t) / (2 * rampFrames);
  return speed * (rampFrames / 2 + (t - rampFrames));
}

/**
 * Poursuite amortie (ressort critique) précalculée image par image :
 * la valeur suit sa cible avec inertie, sans jamais sauter.
 */
export function follow(target: (f: number) => number, frames: number, omega = 0.14) {
  const out = new Float64Array(frames + 1);
  let x = target(0);
  let v = 0;
  for (let f = 0; f <= frames; f++) {
    const tgt = target(f);
    // Intégration d'un ressort critique (pas d'une image)
    const a = omega * omega * (tgt - x) - 2 * omega * v;
    v += a;
    x += v;
    out[f] = x;
  }
  return out;
}
