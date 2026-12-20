/**
 * Lutin-figurine articulé : squelette (bassin, buste, tête, bras à coude,
 * jambes à genou avec pied à plat), visage expressif (yeux qui suivent une
 * cible, clignements, sourcils, bouche), bonnet souple à quatre segments
 * dont la pointe réagit à l'inertie du personnage (suivi amorti), tunique
 * qui s'évase. Style « figurine haut de gamme » assumé.
 */
import React, { useMemo } from "react";
import { createPortal } from "@react-three/fiber";
import * as THREE from "three";
import { autoBlink } from "./anim";

export type Arm = [pitch: number, raise: number, yaw: number, elbow: number];
export type Pose = {
  x: number;
  z: number;
  y?: number;
  yaw: number;
  crouch?: number;
  lean?: number;
  roll?: number;
  twist?: number;
  head?: [number, number, number];
  look?: [number, number, number];
  lookAmt?: number;
  armL?: Arm;
  armR?: Arm;
  walk?: number;
  walkAmt?: number;
  smile?: number;
  open?: number;
  brow?: number;
  blink?: number;
  squint?: number;
  hatOff?: { pos: [number, number, number]; rot: [number, number, number] } | null;
  dust?: number;
  /** Agrandissement d'un œil (gag de la loupe) : [gauche, droit]. */
  eyeScale?: [number, number];
  /** Cibles monde des mains (cinématique inverse à deux os), et dosage 0 → 1. */
  reachL?: [number, number, number];
  reachR?: [number, number, number];
  reachLAmt?: number;
  reachRAmt?: number;
};

export type Look = {
  skin: string;
  tunic: string;
  hat: string;
  trim?: string;
  glasses?: boolean;
  scale?: number;
  seed?: number;
};

const THIGH = 0.12;
const SHIN = 0.11;
const ANKLE = 0.035;
const LEG = THIGH + SHIN + ANKLE;
const NECK_Y = 0.27;
const HEAD_Y = 0.13;

/* ------------------------------------------------------------ matériaux */
function mats(look: Look) {
  const skin = new THREE.MeshPhysicalMaterial({ color: look.skin, roughness: 0.55, sheen: 0.35, sheenColor: new THREE.Color("#ffd9c4"), clearcoat: 0.12, clearcoatRoughness: 0.6 });
  const tunic = new THREE.MeshPhysicalMaterial({ color: look.tunic, roughness: 0.8, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(look.tunic).lerp(new THREE.Color("#ffffff"), 0.35) });
  const hat = new THREE.MeshPhysicalMaterial({ color: look.hat, roughness: 0.8, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(look.hat).lerp(new THREE.Color("#ffffff"), 0.35) });
  const fur = new THREE.MeshPhysicalMaterial({ color: look.trim ?? "#f6efe2", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#ffffff") });
  const leather = new THREE.MeshStandardMaterial({ color: "#3a2116", roughness: 0.55 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e6bb63", metalness: 1, roughness: 0.25 });
  gold.userData.envBoost = 2;
  const white = new THREE.MeshStandardMaterial({ color: "#fbfaf7", roughness: 0.25 });
  const pupil = new THREE.MeshStandardMaterial({ color: "#1a0f0a", roughness: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: "#3b1712", roughness: 0.6 });
  const brow = new THREE.MeshStandardMaterial({ color: "#2b1a12", roughness: 0.8 });
  const cheek = new THREE.MeshBasicMaterial({ color: "#ff8a7a", transparent: true, opacity: 0.32, depthWrite: false });
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  return { skin, tunic, hat, fur, leather, gold, white, pupil, dark, brow, cheek, shine };
}
type Mats = ReturnType<typeof mats>;

/* ------------------------------------------------------------ squelette */
type Rig = ReturnType<typeof buildRig>;

function mesh(g: THREE.BufferGeometry, m: THREE.Material, pos?: [number, number, number], rot?: [number, number, number], scale?: [number, number, number]) {
  const o = new THREE.Mesh(g, m);
  if (pos) o.position.set(...pos);
  if (rot) o.rotation.set(...rot);
  if (scale) o.scale.set(...scale);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

function buildRig(m: Mats, look: Look) {
  const root = new THREE.Group();
  const scaleG = new THREE.Group();
  scaleG.scale.setScalar(look.scale ?? 1);
  root.add(scaleG);
  const hips = new THREE.Group();
  scaleG.add(hips);

  // Tunique évasée (profil de révolution), ceinture et boucle
  const tunicPts: THREE.Vector2[] = [];
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    const y = -0.06 + t * 0.34;
    const r = 0.142 - 0.05 * Math.pow(t, 0.8) + 0.012 * Math.sin(t * Math.PI);
    tunicPts.push(new THREE.Vector2(r, y));
  }
  tunicPts.push(new THREE.Vector2(0.001, 0.28));
  const torso = mesh(new THREE.LatheGeometry(tunicPts, 32), m.tunic);
  hips.add(torso);
  // Ourlet à dents (bord de la tunique)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    hips.add(mesh(new THREE.ConeGeometry(0.03, 0.05, 4), m.tunic, [Math.sin(a) * 0.13, -0.075, Math.cos(a) * 0.13], [Math.PI, a, 0]));
  }
  hips.add(mesh(new THREE.TorusGeometry(0.118, 0.014, 8, 32), m.leather, [0, 0.05, 0], [Math.PI / 2, 0, 0]));
  hips.add(mesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), m.gold, [0, 0.05, 0.123]));
  // Col de fourrure en zigzag
  hips.add(mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 24), m.fur, [0, 0.265, 0], [Math.PI / 2, 0, 0]));

  // Tête
  const neck = new THREE.Group();
  neck.position.y = NECK_Y;
  hips.add(neck);
  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  neck.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.135, 40, 30), m.skin, [0, 0, 0], undefined, [1, 0.96, 0.95]));
  // Oreilles pointues
  for (const s of [-1, 1]) head.add(mesh(new THREE.ConeGeometry(0.035, 0.11, 16), m.skin, [s * 0.13, 0.01, -0.01], [0, 0, -s * 1.05], [1, 1, 0.55]));
  head.add(mesh(new THREE.SphereGeometry(0.024, 20, 14), m.skin, [0, -0.012, 0.132]));
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(0.026, 16, 10), m.cheek, [s * 0.072, -0.03, 0.105], undefined, [1, 0.7, 0.4]));
  // Yeux (paupière = échelle verticale), pupilles mobiles, reflets
  const eyes: { g: THREE.Group; pupil: THREE.Group }[] = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(s * 0.047, 0.018, 0.112);
    g.rotation.set(0, s * 0.32, 0);
    g.add(mesh(new THREE.SphereGeometry(0.03, 24, 18), m.white, [0, 0, 0], undefined, [0.9, 1.15, 0.6]));
    const pupil = new THREE.Group();
    pupil.add(mesh(new THREE.SphereGeometry(0.017, 18, 14), m.pupil, [0, 0, 0.012], undefined, [1, 1.1, 0.6]));
    pupil.add(mesh(new THREE.SphereGeometry(0.005, 8, 6), m.shine, [0.006, 0.008, 0.022]));
    g.add(pupil);
    head.add(g);
    eyes.push({ g, pupil });
  }
  // Sourcils
  const brows: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), m.brow, [s * 0.048, 0.072, 0.118], [0, 0, Math.PI / 2]);
    head.add(b);
    brows.push(b);
  }
  // Bouche : arc souriant + ouverture
  const mouth = new THREE.Group();
  mouth.position.set(0, -0.055, 0.118);
  mouth.rotation.x = -0.3;
  head.add(mouth);
  const smileArc = mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24, Math.PI * 0.8), m.dark, [0, 0.012, 0], [0, 0, Math.PI + Math.PI * 0.1]);
  mouth.add(smileArc);
  const mouthOpen = mesh(new THREE.SphereGeometry(0.025, 20, 14), m.dark, [0, 0, -0.004], undefined, [1, 0.6, 0.3]);
  mouth.add(mouthOpen);

  // Lunettes rondes (contrôleuse)
  if (look.glasses) {
    for (const s of [-1, 1]) head.add(mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 32), m.gold, [s * 0.048, 0.018, 0.132], [0, s * 0.25, 0]));
    head.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.024, 6), m.gold, [0, 0.022, 0.138], [0, 0, Math.PI / 2]));
  }

  // Bonnet : bord de fourrure + quatre segments souples + pompon
  const hatRoot = new THREE.Group();
  hatRoot.position.set(0, 0.07, -0.005);
  hatRoot.rotation.x = -0.12;
  head.add(hatRoot);
  hatRoot.add(mesh(new THREE.TorusGeometry(0.128, 0.028, 10, 36), m.fur, [0, 0, 0], [Math.PI / 2, 0, 0]));
  const segs: THREE.Group[] = [];
  let parent: THREE.Object3D = hatRoot;
  const segH = 0.085;
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group();
    g.position.y = k === 0 ? 0.01 : segH;
    const r0 = 0.125 * (1 - k / 4.4);
    const r1 = 0.125 * (1 - (k + 1) / 4.4);
    g.add(mesh(new THREE.CylinderGeometry(Math.max(0.012, r1), r0, segH + 0.012, 28, 1, true), m.hat, [0, segH / 2, 0]));
    // rotule : comble l'ouverture quand le segment se plie
    if (k > 0) g.add(mesh(new THREE.SphereGeometry(r0 * 0.98, 24, 14), m.hat));
    parent.add(g);
    segs.push(g);
    parent = g;
  }
  const pom = mesh(new THREE.SphereGeometry(0.038, 20, 14), m.fur, [0, segH + 0.02, 0]);
  segs[3].add(pom);
  // Calotte (ferme le haut de la tête sous le bonnet)
  hatRoot.add(mesh(new THREE.SphereGeometry(0.124, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m.hat, [0, 0.0, 0]));

  // Bras
  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group();
    sh.position.set(s * 0.1, 0.225, 0);
    hips.add(sh);
    sh.add(mesh(new THREE.SphereGeometry(0.034, 16, 12), m.tunic));
    const up = new THREE.Group();
    sh.add(up);
    up.add(mesh(new THREE.CylinderGeometry(0.03, 0.027, 0.12, 14), m.tunic, [0, -0.06, 0]));
    const el = new THREE.Group();
    el.position.y = -0.12;
    up.add(el);
    el.add(mesh(new THREE.SphereGeometry(0.027, 12, 10), m.tunic));
    el.add(mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.1, 14), m.tunic, [0, -0.05, 0]));
    el.add(mesh(new THREE.TorusGeometry(0.024, 0.009, 8, 20), m.fur, [0, -0.1, 0], [Math.PI / 2, 0, 0]));
    const hand = new THREE.Group();
    hand.position.y = -0.115;
    el.add(hand);
    hand.add(mesh(new THREE.SphereGeometry(0.03, 16, 12), m.skin, [0, -0.012, 0], undefined, [0.9, 1.05, 0.75]));
    hand.add(mesh(new THREE.CapsuleGeometry(0.009, 0.02, 4, 8), m.skin, [s * -0.022, -0.004, 0.014], [0.4, 0, s * 0.6]));
    return { sh, up, el, hand };
  });

  // Jambes : cuisse, genou, tibia, botte à pointe recourbée et grelot
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group();
    hip.position.set(s * 0.052, 0, 0);
    hips.add(hip);
    hip.add(mesh(new THREE.CylinderGeometry(0.034, 0.03, THIGH, 12), m.leather, [0, -THIGH / 2, 0]));
    const knee = new THREE.Group();
    knee.position.y = -THIGH;
    hip.add(knee);
    knee.add(mesh(new THREE.CylinderGeometry(0.03, 0.028, SHIN, 12), m.leather, [0, -SHIN / 2, 0]));
    const foot = new THREE.Group();
    foot.position.y = -SHIN;
    knee.add(foot);
    foot.add(mesh(new THREE.SphereGeometry(0.042, 18, 12), m.leather, [0, -0.012, 0.022], undefined, [0.85, 0.6, 1.5]));
    foot.add(mesh(new THREE.ConeGeometry(0.02, 0.07, 12), m.leather, [0, 0.0, 0.09], [-1.0, 0, 0]));
    foot.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), m.gold, [0, 0.03, 0.115]));
    return { hip, knee, foot };
  });

  return { root, hips, neck, head, eyes, brows, mouth, smileArc, mouthOpen, hatRoot, segs, arms, legs };
}

/* ------------------------------------------------------ pose → squelette */

const UPPER = 0.12;
const FORE = 0.115;
/** Cinématique inverse du bras : épaule → coude → main, coude vers le bas et l'extérieur. */
function solveArm(A: { sh: THREE.Group; up: THREE.Group; el: THREE.Group }, side: number, target: THREE.Vector3, w: number, s: number) {
  const t = A.sh.worldToLocal(target.clone());
  const L1 = UPPER;
  const L2 = FORE + 0.012;
  let d = t.length();
  const dir = d > 1e-5 ? t.clone().divideScalar(d) : new THREE.Vector3(0, -1, 0);
  d = Math.max(0.03, Math.min(L1 + L2 - 0.002, d));
  void s;
  const e = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
  // vecteur main dans le repère du bras (coude plié vers l'avant)
  const h = new THREE.Vector3(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize();
  const pole = new THREE.Vector3(side * 0.6, -1, -0.5).normalize();
  const pPerp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (pPerp.lengthSq() < 1e-6) pPerp.set(0, 0, -1);
  pPerp.normalize();
  const a = new THREE.Vector3().crossVectors(dir, pPerp).normalize();
  const lx = new THREE.Vector3(1, 0, 0);
  const lz = new THREE.Vector3().crossVectors(lx, h);
  const wz = new THREE.Vector3().crossVectors(a, dir);
  const Lm = new THREE.Matrix4().makeBasis(lx, h, lz);
  const Wm = new THREE.Matrix4().makeBasis(a, dir, wz);
  const R = Wm.multiply(Lm.transpose());
  const q = new THREE.Quaternion().setFromRotationMatrix(R);
  A.up.quaternion.slerp(q, w);
  A.el.rotation.x = A.el.rotation.x * (1 - w) + -e * w;
}

/** Position approximative de la tête (pour l'inertie du bonnet). */
function headPos(p: Pose, s: number): THREE.Vector3 {
  const lean = p.lean ?? 0;
  const h = (LEG * (1 - (p.crouch ?? 0) * 0.35) + 0.4 * Math.cos(lean)) * s;
  const fwd = 0.4 * Math.sin(lean) * s;
  return new THREE.Vector3(p.x + Math.sin(p.yaw) * fwd, (p.y ?? 0) + h, p.z + Math.cos(p.yaw) * fwd);
}

function applyPose(r: Rig, p: Pose, f: number, look: Look, hatBend: [number, number]) {
  const s = look.scale ?? 1;
  r.root.position.set(p.x, p.y ?? 0, p.z);
  r.root.rotation.set(0, p.yaw, 0);
  const walk = p.walk ?? 0;
  const wa = p.walkAmt ?? 0;
  const crouch = p.crouch ?? 0;
  // Bassin : hauteur selon la flexion + rebond de marche
  const bob = wa * 0.016 * Math.abs(Math.sin(walk));
  const hipH = LEG * (1 - crouch * 0.35) - bob;
  r.hips.position.set(0, hipH, 0);
  r.hips.rotation.set((p.lean ?? 0) + wa * 0.08, (p.twist ?? 0) + Math.sin(walk) * 0.12 * wa, (p.roll ?? 0) + Math.sin(walk) * 0.04 * wa, "YXZ");
  // Jambes : flexion par cinématique inverse (pied au sol), balancier de marche
  const d = Math.max(0.12, Math.min(THIGH + SHIN - 0.001, hipH - ANKLE));
  const kneeA = Math.PI - Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN));
  const thighA = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
  r.legs.forEach((L, k) => {
    const ph = walk + (k ? Math.PI : 0);
    const swing = Math.sin(ph) * 0.5 * wa;
    const lift = Math.max(0, Math.cos(ph)) * 0.9 * wa;
    L.hip.rotation.set(-thighA - swing - lift * 0.35 - (p.lean ?? 0), 0, 0);
    L.knee.rotation.set(kneeA + lift, 0, 0);
    L.foot.rotation.set(thighA - kneeA + swing + lift * 0.35 - lift + (p.lean ?? 0), 0, 0);
  });
  // Bras : épaule (avant, écart, rotation), coude ; balancier opposé à la marche
  [p.armL ?? [0, 0.15, 0, 0.3], p.armR ?? [0, 0.15, 0, 0.3]].forEach((a, k) => {
    const A = r.arms[k];
    const sgn = k ? 1 : -1;
    const swing = -Math.sin(walk + (k ? 0 : Math.PI)) * 0.55 * wa;
    A.up.rotation.set(-(a[0] + swing), sgn * a[2], sgn * a[1] + sgn * 0.08, "YZX");
    A.el.rotation.set(-a[3], 0, 0);
  });
  // Mains guidées vers une cible (corde, levier, manivelle, tampon…)
  const reach: [([number, number, number] | undefined), number][] = [
    [p.reachL, p.reachLAmt ?? 1],
    [p.reachR, p.reachRAmt ?? 1],
  ];
  if (reach.some(([t, w]) => t && w > 0)) {
    r.root.updateMatrixWorld(true);
    reach.forEach(([t, w], k) => {
      if (!t || w <= 0) return;
      solveArm(r.arms[k], k ? 1 : -1, new THREE.Vector3(...t), w, s);
    });
  }
  // Tête : rotation explicite + regard vers une cible
  let [hy, hp, hr] = p.head ?? [0, 0, 0];
  let ex = 0;
  let ey = 0;
  if (p.look) {
    r.root.updateMatrixWorld(true);
    const hw = new THREE.Vector3();
    r.neck.getWorldPosition(hw);
    hw.y += HEAD_Y * s;
    const dir = new THREE.Vector3(...p.look).sub(hw);
    const yawW = Math.atan2(dir.x, dir.z) - p.yaw - (p.twist ?? 0);
    const yawL = Math.atan2(Math.sin(yawW), Math.cos(yawW));
    const pitchW = -Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) - (p.lean ?? 0);
    const amt = p.lookAmt ?? 0.65;
    hy += Math.max(-1.1, Math.min(1.1, yawL)) * amt;
    hp += Math.max(-0.7, Math.min(0.7, pitchW)) * amt;
    ex = Math.max(-1, Math.min(1, (yawL * (1 - amt)) / 0.5));
    ey = Math.max(-1, Math.min(1, (-pitchW * (1 - amt)) / 0.4));
  }
  r.neck.rotation.set(hp * 0.4, hy * 0.4, hr * 0.4, "YXZ");
  r.head.rotation.set(hp * 0.6, hy * 0.6, hr * 0.6, "YXZ");
  const blink = Math.max(p.blink ?? 0, autoBlink(f, look.seed ?? 0));
  const squint = p.squint ?? 0;
  r.eyes.forEach((e, k) => {
    const es = p.eyeScale ? p.eyeScale[k] : 1;
    e.g.scale.set(es, es * Math.max(0.06, 1 - blink - squint * 0.45), es);
    e.pupil.position.set(ex * 0.011, ey * 0.012, 0);
  });
  const brow = p.brow ?? 0;
  r.brows.forEach((b, k) => {
    const sg = k ? 1 : -1;
    b.position.y = 0.072 + brow * 0.014;
    b.rotation.z = Math.PI / 2 + sg * brow * 0.25;
  });
  const smile = p.smile ?? 0.4;
  const open = p.open ?? 0;
  r.smileArc.scale.set(0.6 + 0.5 * Math.abs(smile), Math.max(0.15, smile), 1);
  r.smileArc.rotation.z = smile >= 0 ? Math.PI + Math.PI * 0.1 : Math.PI * 0.1;
  r.smileArc.position.y = smile >= 0 ? 0.012 : -0.016;
  r.smileArc.visible = open < 0.5;
  r.mouthOpen.scale.set(0.8 + open * 0.2, 0.15 + open * 0.95, 0.3);
  r.mouthOpen.visible = open > 0.05;
  // Bonnet : affaissement naturel + suivi amorti de l'inertie
  const droopX = -0.9;
  const droopZ = 0.35;
  r.segs.forEach((g, k) => {
    const w = 0.1 + k * 0.17;
    g.rotation.set((droopX + hatBend[0]) * w, 0, (droopZ + hatBend[1]) * w);
  });
  // Bonnet arraché (gag) : il quitte la tête
  if (p.hatOff) {
    r.hatRoot.visible = false;
  } else {
    r.hatRoot.visible = true;
  }
}

/* ------------------------------------------------------------ composant */

export type ElfProps = {
  look: Look;
  poseAt: (f: number) => Pose;
  f: number;
  /** Accessoire tenu en main : élément, ou fonction recevant la main déjà posée. */
  propR?: React.ReactNode | ((hand: THREE.Object3D) => React.ReactNode);
  propL?: React.ReactNode | ((hand: THREE.Object3D) => React.ReactNode);
  visible?: boolean;
};

export const Elf: React.FC<ElfProps> = ({ look, poseAt, f, propR, propL, visible = true }) => {
  const m = useMemo(() => mats(look), [look]);
  const rig = useMemo(() => buildRig(m, look), [m, look]);
  const looseHat = useMemo(() => {
    // Copie du bonnet pour le gag du bonnet qui s'envole
    const g = rig.hatRoot.clone(true);
    g.visible = false;
    return g;
  }, [rig]);
  if (!visible) return null;
  const p = poseAt(f);
  const s = look.scale ?? 1;
  // Inertie : réponse amortie aux accélérations passées de la tête
  let bx = 0;
  let bz = 0;
  const hp = (k: number) => headPos(poseAt(f - k), s);
  const pos = [hp(0), hp(1)];
  for (let k = 0; k < 16; k++) {
    pos.push(hp(k + 2));
    const a = pos[k].clone().sub(pos[k + 1].clone().multiplyScalar(2)).add(pos[k + 2]);
    const h = Math.exp(-k / 6) * Math.cos(k * 0.42);
    // repère local du lutin
    const fwd = a.x * Math.sin(p.yaw) + a.z * Math.cos(p.yaw);
    const side = a.x * Math.cos(p.yaw) - a.z * Math.sin(p.yaw);
    bx += fwd * h;
    bz += side * h - a.y * h * 0.3;
  }
  const K = 55 / s;
  const hatBend: [number, number] = [Math.max(-1.2, Math.min(1.2, -bx * K)), Math.max(-1.2, Math.min(1.2, bz * K))];
  applyPose(rig, p, f, look, hatBend);
  rig.root.updateMatrixWorld(true);
  // Poussière blanche (nuage de coco) : les couleurs blanchissent
  const dust = p.dust ?? 0;
  const tint = (mat: THREE.MeshPhysicalMaterial, base: string) => mat.color.set(base).lerp(new THREE.Color("#f4f1ea"), dust * 0.8);
  tint(m.tunic, look.tunic);
  tint(m.hat, look.hat);
  tint(m.skin, look.skin);
  if (p.hatOff) {
    looseHat.visible = true;
    looseHat.position.set(...p.hatOff.pos);
    looseHat.rotation.set(...p.hatOff.rot);
    looseHat.scale.setScalar(s);
  } else looseHat.visible = false;
  return (
    <>
      <primitive object={rig.root} />
      <primitive object={looseHat} />
      {propR && createPortal(<>{typeof propR === "function" ? propR(rig.arms[1].hand) : propR}</>, rig.arms[1].hand)}
      {propL && createPortal(<>{typeof propL === "function" ? propL(rig.arms[0].hand) : propL}</>, rig.arms[0].hand)}
    </>
  );
};

/** Palette des quatre lutins. */
export const PIP: Look = { skin: "#9a6646", tunic: "#1f5a3c", hat: "#8a1626", seed: 1 };
export const BOLT: Look = { skin: "#5e3a26", tunic: "#7a1422", hat: "#1f5a3c", scale: 1.08, seed: 2 };
export const LILI: Look = { skin: "#c48a64", tunic: "#efe2c8", hat: "#8a1626", trim: "#fbf7ef", scale: 0.92, seed: 3 };
export const MIRA: Look = { skin: "#7a4b30", tunic: "#1f5a3c", hat: "#d9b35f", glasses: true, seed: 4 };
