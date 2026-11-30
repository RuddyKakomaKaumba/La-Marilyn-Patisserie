/**
 * L'atelier, vu de dessus : positions des postes (repère du monde, en px
 * à l'échelle 1) et trajectoires des objets, image par image.
 *
 * Le plateau de cupcakes est le fil rouge : il sort du four, passe sous le
 * portique de décoration, tourne sur le plateau tournant, traverse la grande
 * galerie, entre dans le coffret ; le coffret est porté par la grue jusqu'à
 * la table de fête. La caméra le suit avec inertie.
 */
import { C, DURATION } from "./cues";
import { follow, settle, spring, travel } from "./physics";

export const W = 1080;

/** Postes de l'atelier (centres, repère du monde). */
export const P = {
  machine: { x: 540, y: 640 },
  oven: { x: 540, y: 1080 },
  beltA: { x: 540, top: 1180, bottom: 2300, w: 330 },
  gantry: { y: 1720 },
  turntable: { x: 540, y: 2440, r: 235 },
  arch: { y: 2860 },
  gallery: { top: 2980, bottom: 4330, lanes: [215, 540, 865] },
  robot: { x: 715, y: 3560 },
  wall1: { y: 4380 },
  box: { x: 540, y: 4820 },
  wall2: { y: 5640 },
  table: { x: 540, y: 6360 },
  gift: { x: 540, y: 6280 },
};

/** Plateau de cupcakes : position (centre), rotation et échelle. */
export function heroTray(f: number) {
  let y: number;
  let x = 540;
  let rot = 0;
  let s = 1;
  if (f < C.trayOut) y = P.oven.y + 40;
  else if (f < C.gantryStop) y = travel(f, C.trayOut, C.gantryStop, P.oven.y + 40, P.gantry.y, 0.35);
  else if (f < C.trayResume) y = P.gantry.y + settle(f, C.gantryStop, 5, 10, 6);
  else if (f < C.turntable[0]) y = travel(f, C.trayResume, C.turntable[0], P.gantry.y, P.turntable.y, 0.4);
  else if (f < C.turntable[1]) {
    y = P.turntable.y;
    rot = travel(f, C.turntable[0], C.turntable[1], 0, 360, 0.45);
  } else if (f < C.curtain[1]) y = travel(f, C.turntable[1], C.curtain[1], P.turntable.y, P.wall1.y + 120, 0.12);
  else if (f < C.trayIntoBox[1]) {
    y = travel(f, C.curtain[1], C.trayIntoBox[1], P.wall1.y + 120, P.box.y, 0.4);
    s = 1 - 0.08 * Math.min(1, Math.max(0, (f - C.trayIntoBox[0]) / (C.trayIntoBox[1] - C.trayIntoBox[0])));
  } else {
    y = P.box.y + settle(f, C.trayIntoBox[1], 3, 8, 5);
    s = 0.92;
  }
  return { x, y, rot, s };
}

/** Vitesse du tapis central (px par image), pour faire défiler sa texture. */
export function beltOffset(f: number) {
  // Le tapis suit le plateau quand il le porte : même déplacement.
  const t = heroTray(f);
  if (f < C.beltStart) return 0;
  if (f < C.trayOut) return (f - C.beltStart) * 2;
  return t.y + (f > C.turntable[1] ? 0 : 0);
}

/**
 * Coffret : posé sur la plateforme d'emballage, il est saisi par les mâchoires
 * (craneGrip), monté à hauteur de table (craneLift), puis porté par le dernier
 * tapis jusqu'à la table de fête où il glisse et se pose (landing).
 */
export function giftBox(f: number) {
  const x = P.box.x;
  let y = P.box.y;
  let lift = 0; // 0 au sol de l'atelier, 1 à hauteur de table
  if (f >= C.craneLift[0]) {
    const u = Math.min(1, (f - C.craneLift[0]) / (C.craneLift[1] - C.craneLift[0]));
    lift = 0.5 - 0.5 * Math.cos(Math.PI * u);
    y = travel(f, C.craneLift[1] + 4, C.landing, P.box.y, P.gift.y, 0.32) + settle(f, C.landing, 5, 10, 6);
  }
  return { x, y, s: 1 + 0.07 * lift, lift };
}

/** Plateforme élévatrice sous le coffret : monte avec lui, redescend à vide. */
export function liftPlatform(f: number) {
  const up = Math.min(1, Math.max(0, (f - C.craneLift[0]) / (C.craneLift[1] - C.craneLift[0])));
  const down = Math.min(1, Math.max(0, (f - (C.craneLift[1] + 30)) / 26));
  const k = (0.5 - 0.5 * Math.cos(Math.PI * up)) * (0.5 + 0.5 * Math.cos(Math.PI * down));
  return 1 + 0.07 * k;
}

/** Bras robotisé : il saisit l'assiette de mini moelleux et la pose derrière le plateau. */
export const MOELLEUX_START = { x: P.gallery.lanes[2], y: 3180 };
export function moelleuxPlate(f: number) {
  // Sur le tapis de droite jusqu'à la prise, puis porté, puis sur le tapis central
  const grip = C.robotGrip;
  const place = C.robotPlace;
  const laneY = (ff: number) => travel(ff, C.galleryReveal - 40, grip - 6, MOELLEUX_START.y, P.robot.y, 0.35);
  if (f < grip) return { x: MOELLEUX_START.x, y: laneY(f), lift: 0 };
  const hero = heroTray(f);
  if (f < place) {
    const u = (f - grip) / (place - grip);
    const k = 0.5 - 0.5 * Math.cos(Math.PI * u);
    const tx = P.gallery.lanes[1];
    const ty = heroTray(place).y - 420;
    return { x: MOELLEUX_START.x + (tx - MOELLEUX_START.x) * k, y: P.robot.y + (ty - P.robot.y) * k, lift: Math.sin(Math.PI * u) };
  }
  const base = heroTray(place).y - 420;
  if (f < C.curtain[1]) return { x: P.gallery.lanes[1], y: base + hero.y - heroTray(place).y, lift: 0 };
  // Après le rideau : le tapis l'emmène plus loin, puis un aiguillage la pousse à gauche
  const y0 = base + heroTray(C.curtain[1]).y - heroTray(place).y;
  const y = travel(f, C.curtain[1], C.curtain[1] + 80, y0, DIVERT.y, 0.3);
  const x = travel(f, C.curtain[1] + 70, C.curtain[1] + 112, P.gallery.lanes[1], DIVERT.x, 0.35);
  return { x, y, lift: 0 };
}

/** Où l'aiguillage dépose l'assiette de mini moelleux (à gauche du coffret). */
export const DIVERT = { x: 175, y: 4535 };

/* ---------------------------------------------------------- caméra */

type Key = { f: number; x: number; y: number; z: number };

/** Cadrages clés ; entre deux clés, la caméra glisse avec inertie. */
const KEYS: Key[] = [
  { f: 0, x: 470, y: 560, z: 1.75 },
  { f: C.envSlot, x: 520, y: 600, z: 1.6 },
  { f: C.gearsStart + 20, x: 600, y: 680, z: 1.25 },
  { f: C.ovenOpen, x: 540, y: 900, z: 1.18 },
];

function target(f: number) {
  // Avant la sortie du plateau : cadrages clés
  if (f < C.trayOut) {
    let i = 0;
    while (i < KEYS.length - 1 && KEYS[i + 1].f <= f) i++;
    const a = KEYS[i];
    const b = KEYS[Math.min(i + 1, KEYS.length - 1)];
    const u = b.f === a.f ? 1 : Math.max(0, Math.min(1, (f - a.f) / (b.f - a.f)));
    const k = 0.5 - 0.5 * Math.cos(Math.PI * u);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
  }
  const t = heroTray(f);
  // Fabrication : on suit le plateau de près (un peu en avance dans le sens du mouvement)
  if (f < C.galleryReveal) {
    const z = f > C.gantryStop - 20 && f < C.trayResume + 10 ? 1.32 : 1.15;
    return { x: 540, y: t.y + 90, z };
  }
  // Galerie : plan large, la caméra suit de loin
  if (f < C.curtain[0]) return { x: 540, y: Math.min(t.y + 260, P.gallery.bottom - 300), z: 0.82 };
  // Passage du mur, puis poste du coffret
  if (f < C.craneLift[0]) return { x: 540, y: f < C.trayIntoBox[0] ? t.y + 160 : P.box.y + 40, z: f < C.trayIntoBox[0] ? 1.0 : 1.28 };
  // La grue porte le coffret jusqu'à la table
  const g = giftBox(f);
  if (f < C.landing) return { x: 540, y: g.y + 60, z: 1.0 };
  // Clap de fin : la caméra s'élève doucement au-dessus de la table
  return { x: 540, y: P.gift.y + 40 + 110 * Math.min(1, (f - C.landing) / 90), z: 0.92 - 0.06 * Math.min(1, (f - C.landing) / 120) };
}

const CX = follow((f) => target(f).x, DURATION, 0.16);
const CY = follow((f) => target(f).y, DURATION, 0.13);
const CZ = follow((f) => target(f).z, DURATION, 0.1);

export function camera(f: number) {
  const i = Math.max(0, Math.min(DURATION, Math.round(f)));
  return { x: CX[i], y: CY[i], z: CZ[i] };
}

export { spring };
