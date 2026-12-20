/**
 * Chronologie du film (30 i/s, 50 s) et trajectoires des quatre bûches.
 * Les mêmes instants pilotent l'image et le son (exportés en JSON pour
 * scripts/buches/build_audio.py).
 */
import { settle, spin, travel } from "./lib";

export const FPS = 30;
export const DURATION = 1500;

export const T = {
  // Acte 1 : le réveil de l'atelier
  tick: 8,
  sparkOn: 22,
  gearKick: 30,
  sparkPath: [44, 148] as [number, number],
  switchFlip: 150,
  lamps: [158, 166, 174, 182, 190, 198], // allumage en cascade, du plus proche au plus lointain
  hatch: [176, 204] as [number, number],
  // Les bûches avancent d'un poste
  pulse1: [196, 250] as [number, number],
  // Acte 2 : les quatre postes
  s1: [262, 334] as [number, number],
  s2: [376, 448] as [number, number],
  s3: [490, 562] as [number, number],
  s4: [604, 676] as [number, number],
  // Le tapis emmène tout vers la grande machine (accumulation contre la butée)
  pulse2: 694,
  // Acte 3 : l'emballage magique
  rings: [826, 968] as [number, number],
  ribbons: [852, 958] as [number, number],
  burst: 930,
  gate: 966,
  out: 980,
  room: [1000, 1090] as [number, number],
  place: 1062,
  // Acte 4 : la révélation
  candles: [1096, 1106, 1116, 1126, 1136, 1146],
  // Acte 5 : le clap de fin
  spark: [1296, 1334] as [number, number],
  logo: 1328,
  text: [1350, 1372, 1394, 1414],
};

/** Postes de l'atelier (le long de x) et repères. */
export const W = {
  beltY: 1.0,
  beltStart: -4.1,
  beltEnd: 41.6,
  stations: [3, 9, 15, 21],
  final: 32.2,
  gateX: 36.4,
  tableX: [42.2, 53.5] as [number, number],
};

export type Kind = "ecrin" | "flocon" | "praline" | "fraise";
export const KINDS: Kind[] = ["ecrin", "flocon", "praline", "fraise"];
export const NAMES: Record<Kind, string> = {
  ecrin: "Écrin Vanillé & Coco",
  flocon: "Flocon de Coco",
  praline: "Praliné Chocolat",
  fraise: "Fraise Velours",
};
export const STATION_WINDOWS = [T.s1, T.s2, T.s3, T.s4];

const LOG_LEN = 1.7;
const GAP = 2.2;
/** Butées : la bûche de tête (fraise) s'arrête contre la porte, les autres contre la précédente. */
const STOPS = [W.gateX - LOG_LEN / 2 - 3 * GAP, W.gateX - LOG_LEN / 2 - 2 * GAP, W.gateX - LOG_LEN / 2 - GAP, W.gateX - LOG_LEN / 2];
const BELT_V = 0.24;
const beltDist = (f: number) => spin(f, T.pulse2, BELT_V, 22);
/** Image où chaque bûche touche sa butée (recherche par pas). */
const HIT = STOPS.map((stop, i) => {
  const d = stop - W.stations[i];
  let f = T.pulse2;
  while (beltDist(f) < d && f < T.pulse2 + 400) f += 0.25;
  return f;
});

/** Avance du tapis (pour faire défiler sa texture). */
export function beltOffset(f: number) {
  return travel(f, T.pulse1[0], T.pulse1[1], 0, 6, 0.4) + beltDist(f);
}

/** Place finale sur la table de fête (x, z) et ordre de pose. */
export const PLACES: [number, number][] = [
  [44.3, 0.55],
  [46.25, -0.5],
  [48.2, 0.55],
  [50.15, -0.5],
];

/** Position d'une bûche : x, z, hauteur ajoutée (soulèvement), rotation y. */
export function logState(i: number, f: number) {
  const s0 = W.stations[i] - 6;
  let x = s0;
  let z = 0;
  let lift = 0;
  let rot = 0;
  if (f < T.pulse2) {
    x = travel(f, T.pulse1[0], T.pulse1[1], s0, W.stations[i], 0.4);
    // Petite inertie à l'arrêt du tapis (la bûche glisse un peu puis se cale)
    if (f > T.pulse1[1]) x += settle(f, T.pulse1[1], 0.035, 12, 7);
  } else if (f < T.out) {
    const d = beltDist(f);
    const stop = STOPS[i];
    x = Math.min(W.stations[i] + d, stop);
    if (f > HIT[i]) x = stop + settle(f, HIT[i], -0.06, 9, 5);
  } else {
    // Sortie : la porte s'ouvre, le tapis repart, chacune rejoint la table
    const k = 3 - i; // la bûche de tête part la première
    const start = T.out + k * 7;
    const runX = STOPS[i] + 11.6;
    x = travel(f, start, start + 78, STOPS[i], runX, 0.35);
    const g0 = T.place + k * 9;
    const g1 = g0 + 46;
    if (f > g0) {
      const [px, pz] = PLACES[i];
      const u = Math.min(1, (f - g0) / (g1 - g0));
      const e = u * u * (3 - 2 * u);
      x = runX + (px - runX) * e;
      z = pz * e;
      lift = Math.sin(Math.PI * u) * 0.28;
      rot = (i % 2 ? 1 : -1) * 0.12 * e;
      if (f > g1) lift = settle(f, g1, -0.012, 8, 5);
    }
  }
  return { x, z, lift, rot };
}

/** Hauteur du décor appliqué par chaque poste (0 → 1). */
export function stationProgress(i: number, f: number) {
  const [a, b] = STATION_WINDOWS[i];
  return Math.max(0, Math.min(1, (f - a) / (b - a)));
}

export const CUES_FOR_AUDIO = { fps: FPS, duration: DURATION, T, HIT };
