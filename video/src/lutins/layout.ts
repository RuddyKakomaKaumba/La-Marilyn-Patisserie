/**
 * « Noël se prépare à l'atelier » — implantation du décor et chronologie.
 * 30 i/s, 45 s (1350 images). Les mêmes instants pilotent l'image et le son
 * (exportés en JSON pour scripts/lutins/build_audio.py).
 *
 * Repère : x le long du tapis (de la réception vers le sapin), y vertical,
 * z vers la caméra. Les lutins mesurent ~1 m bonnet compris ; les bûches
 * (1,7 m) sont donc, à leur échelle, de véritables pièces montées.
 */
import { clamp01 } from "./anim";
import { LOG } from "../buches/Buche";
import type { Kind } from "../buches/timeline";

export const FPS = 30;
export const DURATION = 1440; // 48 s : le clap reste lisible plus de 5 s une fois le QR code affiché

/* ------------------------------------------------------------ implantation */
export const BELT_Y = 0.42; // dessus du tapis
export const LOG_Y = BELT_Y + 0.024 + LOG.r * LOG.sy; // axe des bûches
export const LOG_TOP = LOG_Y + LOG.r * LOG.sy;
export const WALK_Y = 0.7; // passerelle des lutins, derrière le tapis
export const WALK_Z = -0.74; // ligne de travail des lutins
export const BELT_X0 = -9.5;
export const BELT_X1 = 16.4;
export const TUNNEL_X = -1.7; // mur d'où sortent les plateaux
export const ST = [0, 2.2, 4.4, 6.6]; // postes : Écrin, Flocon, Praliné, Fraise
export const PACK = ST.map((x) => x + 8.8); // zone d'emballage
export const KINDS: Kind[] = ["ecrin", "flocon", "praline", "fraise"];
export const NAMES = ["Écrin Vanillé & Coco", "Flocon de Coco", "Praliné Chocolat", "Fraise Velours"];
export const PRICES = ["15 000 FCFA", "15 000 FCFA", "18 000 FCFA", "15 000 FCFA"];

// Réception (avant-scène gauche) : bureau, machine à commandes, corde de la cloche
export const DESK = { x: -3.3, z: 0.95, y: 0.42 };
export const MACHINE = { x: -3.62, y: 0.445, z: 0.92 };
export const ROPE = { x: -2.3, z: 1.18 };
export const LEVER = { x: -2.6, z: -0.3 };
// Fin de ligne : sapin, toboggan à cadeaux, présentoir, pupitre du tampon
export const TREE = { x: 18.6, z: -1.1 };
export const PILE = { x: 18.0, z: 0.1 };
export const DISPLAY = { x: 22.4, z: 0.3 };
export const STAMP_DESK = { x: 16.9, z: 2.3 };

/* ------------------------------------------------------------- chronologie */
export const T = {
  // S1 — l'alerte
  capsule: 4, // la capsule tombe dans le tube
  thunk: 13,
  ding: 15,
  lampFlash: [15, 70] as [number, number],
  startle: 35,
  ticket: [40, 52] as [number, number],
  grab: 53,
  run: [66, 82] as [number, number],
  ropePull: 84,
  bell: 86,
  lamps: [100, 105, 110, 115, 120, 125, 130],
  tree: 137,
  boltRun: [118, 150] as [number, number],
  // S2 — mise en route
  leverGrab: 158,
  leverPull: 171,
  gearKick: 173,
  txtMagie: [197, 240] as [number, number], // « LA MAGIE » : lettres posées par l'engrenage, cran par cran
  steam: 226,
  txtPrep: [242, 286] as [number, number], // « EN PRÉPARATION » : porté par le convoyeur
  belt1: [238, 326] as [number, number], // le tapis amène les quatre plateaux
  hatPuff: 292,
  hatCatch: 306,
  hatBack: 317,
  // S3 — fabrication
  nozzle: [334, 400] as [number, number], // Écrin : perles + crème
  pearl: [384, 412] as [number, number], // Lili pose la perle à la pince
  ecrinFinish: [404, 426] as [number, number],
  sieve: [432, 486] as [number, number], // Flocon : tamis, nuage
  cloud: 442,
  emerge: 468,
  sneeze: 490,
  glaze: [520, 588] as [number, number], // Praliné : rideau de chocolat
  crank: [512, 590] as [number, number],
  mist: [606, 640] as [number, number], // Fraise : brume de velours (transition)
  fraiseDeco: [638, 690] as [number, number],
  tags: [400, 478, 572, 662], // étiquettes de prix
  // S4 — contrôle qualité
  inspect: [700, 760] as [number, number],
  lens: [760, 792] as [number, number],
  fix: [800, 836] as [number, number],
  spark: 837,
  proud: [848, 880] as [number, number],
  // S5 — emballage
  belt2: [880, 918] as [number, number],
  boxFold: 916,
  lid: 934,
  ribbon: 944,
  bow: 952,
  label: 966,
  txtShare: [940, 976] as [number, number], // « À PARTAGER » : dévoilé par le ruban violet, chassé par la poussée
  push: 974,
  slide: [978, 1004] as [number, number],
  lastGift: [1008, 1036] as [number, number],
  crane: [998, 1060] as [number, number],
  // S6 — validation et clap de fin
  stampUp: 1068,
  stamp: 1080,
  tinkle: 1082,
  reveal: [1102, 1108, 1114, 1120],
  wipe: [1194, 1216] as [number, number],
  logo: 1212,
  // clap : phrase, CTA, WhatsApp, QR code (immobile dès end[3] + 14 jusqu'à la fin)
  end: [1226, 1240, 1258, 1268] as [number, number, number, number],
};

/* --------------------------------------------------------- bûches et tapis */
const ease = (t: number) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** Avance douce (accélération puis freinage) entre deux images. */
const glide = (f: number, a: number, b: number) => {
  const t = clamp01((f - a) / (b - a));
  // vitesse en trapèze : 25 % d'accélération, 25 % de freinage
  const r = 0.25;
  const vmax = 1 / (1 - r);
  if (t < r) return (vmax * t * t) / (2 * r);
  if (t > 1 - r) return 1 - (vmax * (1 - t) * (1 - t)) / (2 * r);
  return vmax * (t - r / 2);
};
export const PULSE1 = 9.9;
export const PULSE2 = 8.8;
/** Distance parcourue par le tapis. */
export const beltDist = (f: number) => PULSE1 * glide(f, T.belt1[0], T.belt1[1]) + PULSE2 * glide(f, T.belt2[0], T.belt2[1]);
/** Petit retour élastique quand le tapis s'arrête (les plateaux se calent). */
const settleAt = (f: number, at: number, amp: number) => (f > at ? amp * Math.exp(-(f - at) / 6) * Math.sin((f - at) / 2.2) : 0);

export function logX(i: number, f: number) {
  return ST[i] - PULSE1 + beltDist(f) + settleAt(f, T.belt1[1], 0.03) + settleAt(f, T.belt2[1], 0.03);
}

/** Avancement du décor de chaque bûche (0 → 1). */
export function logProgress(i: number, f: number) {
  const r = (a: number, b: number) => clamp01((f - a) / (b - a));
  switch (i) {
    case 0:
      // perles déposées par la buse (0 → 0,6), puis filets d'or (0,6 → 1)
      return f < T.ecrinFinish[0] ? 0.6 * r(T.nozzle[0] + 8, T.nozzle[1]) : 0.6 + 0.4 * r(T.ecrinFinish[0], T.ecrinFinish[1]);
    case 1:
      return r(T.sieve[0] + 4, T.sieve[1] + 20);
    case 2:
      return r(T.glaze[0], T.glaze[1] + 14);
    default:
      // velours caché par la brume, puis rosaces et fraises
      return f < T.fraiseDeco[0] ? 0.5 * r(T.mist[0] + 6, T.mist[1] - 4) : 0.5 + 0.5 * r(T.fraiseDeco[0], T.fraiseDeco[1]);
  }
}

/** Le flocon de sucre central est posé de travers jusqu'à la correction de Mira. */
export function floconTilt(f: number) {
  if (f < T.fix[0] + 8) return 1;
  return 1 - ease((f - T.fix[0] - 8) / 22);
}

export const CUES_FOR_AUDIO = { fps: FPS, duration: DURATION, T };
