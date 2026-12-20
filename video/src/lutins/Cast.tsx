/**
 * Le jeu des quatre lutins, image par image.
 *  - Pip (réception) : somnole, sursaute, lit la commande, sonne la cloche ;
 *    plus tard, nuage de coco, dernier paquet, tampon « VALIDÉ ».
 *  - Bolt (machines) : accourt, se suspend au levier, tourne la manivelle,
 *    pousse le paquet dans le toboggan.
 *  - Lili (finitions) : bonnet envolé et rattrapé, perle posée à la pince.
 *  - Mira (contrôle) : loupe, œil grossi, flocon redressé.
 * Chaque geste vise un objet réel du décor (cinématique inverse des bras).
 */
import React from "react";
import * as THREE from "three";
import { Elf, PIP, BOLT, LILI, MIRA, Pose } from "./Elf";
import { bump, clamp01, ease, track, vtrack, walkPath } from "./anim";
import { BELT_Y, DESK, DISPLAY, LOG_TOP, MACHINE, PILE, ROPE, ST, STAMP_DESK, T, WALK_Y, WALK_Z, logX } from "./layout";
import { CRANK, LAST_GIFT_SPOT, ROPE_HANDLE_Y, STAMP_SPOT, crankHandle, leverKnob, ticketTex } from "./Set";
import { M } from "../buches/mats";
import { satin } from "../buches/Ribbon";

const sm = (t: number) => ease(clamp01(t), "io");
type V3 = [number, number, number];
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Respiration et micro-mouvements (un personnage n'est jamais figé). */
const idle = (f: number, seed: number) => ({
  lean: Math.sin(f / 23 + seed) * 0.02,
  roll: Math.sin(f / 31 + seed * 2) * 0.015,
  head: [Math.sin(f / 37 + seed) * 0.05, Math.sin(f / 29 + seed * 3) * 0.03, 0] as V3,
});
const FACE_CAM: V3 = [0, 1, 12];

/* ------------------------------------------------------------ accessoires */

/** Outil long tenu en main (pince) : il pointe vers une cible du monde. */
const Tool: React.FC<{ hand: THREE.Object3D; tip: V3; pearl?: boolean; flake?: boolean; color?: string }> = ({ hand, tip, pearl }) => {
  const local = hand.worldToLocal(new THREE.Vector3(...tip));
  const len = local.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), local.clone().normalize());
  return (
    <group quaternion={q}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.006, len / 2, 0]} rotation={[0, 0, -s * 0.012]} material={M.brassPolished()} castShadow>
          <boxGeometry args={[0.006, len, 0.012]} />
        </mesh>
      ))}
      {pearl && (
        <mesh position={[0, len, 0]} material={M.gold()}>
          <sphereGeometry args={[0.03, 20, 14]} />
        </mesh>
      )}
    </group>
  );
};

const Ticket: React.FC<{ flutter: number }> = ({ flutter }) => (
  <mesh position={[0, -0.06, 0.03]} rotation={[0.3 + flutter, 0, 0.1]}>
    <planeGeometry args={[0.13, 0.21]} />
    <meshStandardMaterial map={ticketTex(false)} side={THREE.DoubleSide} roughness={0.9} />
  </mesh>
);

const Magnifier: React.FC = () => (
  <group rotation={[0.2, 0, 0]}>
    <mesh position={[0, -0.06, 0.02]} material={M.woodDark()} castShadow>
      <cylinderGeometry args={[0.012, 0.014, 0.12, 10]} />
    </mesh>
    <group position={[0, 0.05, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh material={M.brassPolished()} castShadow>
        <torusGeometry args={[0.07, 0.01, 10, 32]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.glass()}>
        <circleGeometry args={[0.068, 32]} />
      </mesh>
    </group>
  </group>
);

/** Le tampon « VALIDÉ » : il suit les deux mains de Pip. */
export const stampPos = (f: number): V3 => {
  const base: V3 = [STAMP_SPOT[0], STAMP_SPOT[1] + 0.07, STAMP_SPOT[2]];
  const up = track([
    [T.stampUp - 10, 0.14],
    [T.stampUp, 0.18],
    [T.stamp - 6, 0.38, "o"],
    [T.stamp, 0, "i"],
    [T.stamp + 8, 0],
    [T.stamp + 18, 0.2, "o"],
    [T.stamp + 30, 0.12],
  ])(f);
  return [base[0] - 0.04, base[1] + up, base[2] + 0.02];
};
const Stamp: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.stampUp - 20) return null;
  const p = stampPos(f);
  const squash = 1 - bump(f, T.stamp - 1, T.stamp + 5) * 0.12;
  return (
    <group position={p} scale={[1 + (1 - squash), squash, 1 + (1 - squash)]}>
      <mesh position={[0, 0.02, 0]} material={M.burgundyLacquer()} castShadow>
        <boxGeometry args={[0.13, 0.04, 0.09]} />
      </mesh>
      <mesh position={[0, 0.0, 0]}>
        <boxGeometry args={[0.12, 0.012, 0.08]} />
        <meshStandardMaterial color="#8a0c1c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={M.woodDark()} castShadow>
        <cylinderGeometry args={[0.018, 0.022, 0.09, 12]} />
      </mesh>
      <mesh position={[0, 0.14, 0]} material={M.woodDark()} castShadow>
        <sphereGeometry args={[0.035, 16, 12]} />
      </mesh>
    </group>
  );
};

/** Petit paquet que Pip pose au sommet de la pile. */
export const lastGiftPos = (f: number): V3 => {
  const start: V3 = [PILE.x + 1.25, 0.32, PILE.z + 0.62];
  const lift: V3 = [PILE.x + 0.95, 0.66, PILE.z + 0.05];
  const t0 = T.lastGift[0];
  const t1 = T.lastGift[1];
  if (f < t0) return start;
  if (f < t1 - 8) return mix3(start, lift, sm((f - t0) / (t1 - 8 - t0)));
  return mix3(lift, LAST_GIFT_SPOT, sm((f - t1 + 8) / 8));
};
const LastGift: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.lastGift[0] - 30) return null;
  const p = lastGiftPos(f);
  return (
    <group position={p} rotation={[0, 0.4, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.18, 0.22]} />
        <meshPhysicalMaterial color="#7a1422" roughness={0.5} sheen={0.5} sheenColor="#ffffff" />
      </mesh>
      <mesh material={satin("#e8c47a")}>
        <boxGeometry args={[0.245, 0.185, 0.04]} />
      </mesh>
      <mesh material={satin("#e8c47a")}>
        <boxGeometry args={[0.04, 0.185, 0.225]} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * 0.03, 0.105, 0]} rotation={[Math.PI / 2, 0, k * 0.5]} material={satin("#e8c47a")}>
          <torusGeometry args={[0.03, 0.01, 8, 18]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ Pip */
const pipRun = walkPath([
  [T.run[0], [DESK.x + 0.25, DESK.z - 0.45]],
  [T.run[0] + 9, [DESK.x + 0.85, DESK.z - 0.32], "lin"],
  [T.run[1], [ROPE.x - 0.02, ROPE.z - 0.1], "o"],
]);
const pipGift = walkPath([
  [T.lastGift[0] - 4, [PILE.x + 1.45, PILE.z + 0.75]],
  [T.lastGift[0] + 14, [PILE.x + 1.0, PILE.z + 0.35]],
]);
const PIP_DESK: V3 = [DESK.x + 0.25, 0, DESK.z - 0.45];
const LAMP_POS: V3 = [MACHINE.x + 0.12, MACHINE.y + 0.22, MACHINE.z + 0.16];
const TICKET_OUT: V3 = [MACHINE.x + 0.06, MACHINE.y + 0.06, MACHINE.z + 0.26];

function pipPose(f: number): Pose {
  const id = idle(f, 1);
  if (f < T.run[0]) {
    // Somnole accoudé au bureau, puis sursaute, lit la commande
    const doze = f < T.startle;
    const jump = bump(f, T.startle, T.startle + 9) * 0.1;
    const nod = doze ? Math.sin(f / 7) * 0.08 + 0.25 : 0;
    const shock = sm((f - T.startle) / 3);
    const reading = sm((f - T.grab - 2) / 6);
    const deskL: V3 = [PIP_DESK[0] - 0.1, DESK.y + 0.02, PIP_DESK[2] + 0.2];
    const deskR: V3 = [PIP_DESK[0] + 0.1, DESK.y + 0.02, PIP_DESK[2] + 0.2];
    const readPos: V3 = [PIP_DESK[0] - 0.02, 0.62, PIP_DESK[2] + 0.2];
    let reachL: V3 | undefined = deskL;
    let reachLAmt = 1 - shock;
    if (f >= T.grab - 6) {
      const g = sm((f - (T.grab - 6)) / 6);
      reachL = f < T.grab ? mix3(deskL, TICKET_OUT, g) : mix3(TICKET_OUT, readPos, reading);
      reachLAmt = 1;
    }
    return {
      x: PIP_DESK[0],
      z: PIP_DESK[2],
      y: jump,
      yaw: -0.15 * shock,
      lean: doze ? 0.32 + id.lean : 0.08 - jump,
      crouch: doze ? 0.2 : 0.05,
      head: doze ? [0.1, nod, 0.25] : [0, 0, 0],
      look: doze ? undefined : f < T.grab - 2 ? LAMP_POS : f < T.grab + 4 ? TICKET_OUT : readPos,
      lookAmt: 0.8,
      blink: doze ? 1 : 0,
      brow: doze ? -0.2 : f < T.grab + 6 ? 1 : 0.5 + 0.5 * sm((f - T.grab - 8) / 4),
      open: doze ? 0 : f < T.startle + 12 ? 0.8 : f > T.grab + 8 ? 0.6 : 0.2,
      smile: 0.1,
      reachL,
      reachLAmt,
      reachR: doze ? deskR : undefined,
      reachRAmt: 1 - shock,
      armR: [2.0 * bump(f, T.startle, T.startle + 14), 0.6, 0, 0.4],
    };
  }
  if (f < T.lamps[0] + 10) {
    // Course jusqu'à la corde, saut, traction
    const p = pipRun.pos(f);
    const ph = pipRun.dist(f) / 0.12 * Math.PI;
    const running = f < T.run[1] + 2 ? 1 : 0;
    const jump = bump(f, T.run[1], T.ropePull + 10) * 0.26;
    const grabbing = f >= T.run[1] + 2;
    return {
      x: p[0],
      z: p[1],
      y: jump,
      yaw: pipRun.heading(f) ?? 0.4,
      walk: ph,
      walkAmt: running * 1.25,
      lean: running * 0.28,
      crouch: bump(f, T.run[1] - 2, T.run[1] + 3) * 0.6 + bump(f, T.ropePull + 6, T.ropePull + 16) * 0.5,
      look: grabbing ? [ROPE.x, 1.6, ROPE.z] : [ROPE.x, 1.2, ROPE.z],
      lookAmt: 0.7,
      brow: 0.8,
      open: 0.5,
      reachR: grabbing ? [ROPE.x, ROPE_HANDLE_Y(f) - 0.02, ROPE.z] : undefined,
      armL: [1.0, 0.7, 0, 0.6],
    };
  }
  if (f < 600) {
    // Poste Flocon : curiosité, nuage, éternuement
    const x = ST[1] + 0.62;
    const lookSieve: V3 = [ST[1], 1.8, 0];
    const inCloud = f > T.cloud + 2 && f < T.emerge;
    const dust = sm((f - T.cloud - 6) / 8) * (1 - 0.35 * sm((f - T.sneeze) / 6));
    const sneeze = bump(f, T.sneeze - 10, T.sneeze) * 0.25 - bump(f, T.sneeze, T.sneeze + 8) * 0.35;
    const shake = f > T.sneeze + 6 && f < T.sneeze + 22 ? Math.sin(f * 2.2) * 0.25 : 0;
    return {
      x,
      z: WALK_Z + 0.06,
      y: WALK_Y,
      yaw: -0.35,
      lean: (f < T.cloud ? 0.15 * sm((f - T.sieve[0]) / 8) : 0) - sneeze + id.lean,
      roll: shake * 0.3,
      head: [shake, (f < T.cloud ? -0.25 : 0) - sneeze, 0],
      look: f < T.cloud ? lookSieve : f > T.sneeze + 20 ? FACE_CAM : undefined,
      lookAmt: 0.5,
      blink: inCloud ? 1 : bump(f, T.emerge + 6, T.emerge + 10) + bump(f, T.emerge + 14, T.emerge + 18) + (f > T.sneeze - 3 && f < T.sneeze + 2 ? 1 : 0),
      brow: f < T.cloud ? 0.4 : f < T.sneeze ? 0.9 : 0.2,
      open: f > T.cloud && f < T.cloud + 8 ? 0.8 : f > T.sneeze - 12 && f < T.sneeze ? 0.4 : f > T.sneeze && f < T.sneeze + 6 ? 0.9 : 0,
      smile: f > T.sneeze + 18 ? 0.8 : 0.1,
      squint: f > T.sneeze - 12 && f < T.sneeze ? 0.5 : 0,
      dust,
      armL: inCloud ? [1.6 + Math.sin(f * 0.9) * 0.6, 0.6, 0, 0.5] : [0.3, 0.2, 0, 0.5],
      armR: inCloud ? [1.6 + Math.cos(f * 0.9) * 0.6, 0.6, 0, 0.5] : [0.3, 0.2, 0, 0.5],
    };
  }
  if (f < 1060) {
    // Pied du sapin : le dernier paquet
    const p = pipGift.pos(f);
    const ph = pipGift.dist(f) / 0.12 * Math.PI;
    const g = lastGiftPos(f);
    const tip = bump(f, T.lastGift[1] - 10, T.lastGift[1] + 6) * 0.06;
    return {
      x: p[0],
      z: p[1],
      y: tip,
      yaw: pipGift.heading(f) ?? -0.9,
      walk: ph,
      walkAmt: f < T.lastGift[0] + 14 ? 1 : 0,
      lean: 0.05 - tip,
      look: f < T.lastGift[1] + 6 ? g : FACE_CAM,
      lookAmt: 0.6,
      reachL: add3(g, [-0.12, 0, 0.04]),
      reachR: add3(g, [0.12, 0, 0.04]),
      reachLAmt: 1 - sm((f - T.lastGift[1] - 4) / 8),
      reachRAmt: 1 - sm((f - T.lastGift[1] - 4) / 8),
      armL: [0.2, 0.4, 0, 0.6],
      armR: [0.2, 0.4, 0, 0.6],
      brow: 0.5,
      smile: f > T.lastGift[1] ? 1 : 0.6,
    };
  }
  if (f < T.reveal[0]) {
    // Pupitre : le tampon « VALIDÉ »
    const s = stampPos(f);
    const slam = bump(f, T.stamp - 6, T.stamp + 4);
    return {
      x: STAMP_DESK.x + 0.226,
      z: STAMP_DESK.z - 0.31,
      yaw: -0.5,
      y: 0,
      lean: 0.12 + slam * 0.3 - bump(f, T.stampUp, T.stamp - 6) * 0.15,
      crouch: slam * 0.4,
      look: f < T.stamp + 10 ? STAMP_SPOT : FACE_CAM,
      lookAmt: 0.7,
      reachL: add3(s, [-0.06, 0.13, 0.02]),
      reachR: add3(s, [0.06, 0.13, 0.02]),
      brow: f < T.stamp ? -0.4 : 1,
      squint: f < T.stamp ? 0.3 : 0,
      smile: f > T.stamp + 6 ? 1 : 0.2,
      open: f > T.stamp + 4 && f < T.stamp + 24 ? 0.6 : 0,
    };
  }
  return cheer(f, [DISPLAY.x - 0.55, 0, DISPLAY.z + 1.3], 0.25, 1);
}

/** Joie finale devant le présentoir. */
function cheer(f: number, at: V3, yaw: number, seed: number): Pose {
  const t = f - T.reveal[0] - seed * 4;
  const hop = t > 0 ? Math.abs(Math.sin(t * 0.32)) * 0.07 * Math.exp(-t / 50) : 0;
  const up = sm(t / 6);
  return {
    x: at[0],
    z: at[2],
    y: at[1] + hop,
    yaw,
    lean: -0.05 * up,
    crouch: hop > 0.01 ? 0 : 0.1,
    look: [DISPLAY.x, 1.0, DISPLAY.z],
    lookAmt: 0.5,
    armL: [2.6 * up, 0.5 + Math.sin(t * 0.3) * 0.1, 0, 0.3],
    armR: [2.6 * up, 0.5 + Math.cos(t * 0.3) * 0.1, 0, 0.3],
    smile: 1,
    open: 0.4 + 0.3 * Math.sin(t * 0.2),
    brow: 0.8,
  };
}

/* ----------------------------------------------------------------- Bolt */
const boltRun1 = walkPath([
  [T.boltRun[0], [2.6, 2.5]],
  [T.boltRun[1], [-1.3, 1.1], "lin"],
]);
const boltRun2 = walkPath([
  [T.boltRun[1], [-1.75, 0.45]],
  [T.leverGrab - 2, [-2.2, -0.12], "o"],
]);
const boltPush = walkPath([
  [T.push - 14, [13.3, WALK_Z + 0.08]],
  [T.slide[0] + 4, [13.95, WALK_Z + 0.08]],
]);
function boltPose(f: number): Pose {
  const id = idle(f, 2);
  if (f < T.leverGrab) {
    const boltRun = f < T.boltRun[1] ? boltRun1 : boltRun2;
    const p = boltRun.pos(f);
    const ph = boltRun.dist(f) / 0.13 * Math.PI;
    const moving = f < T.leverGrab - 3;
    return {
      x: p[0],
      z: p[1],
      yaw: moving ? (boltRun.heading(f) ?? -1.57) : -1.4,
      walk: ph,
      walkAmt: moving ? 1.25 : 0,
      lean: moving ? 0.3 : 0.05,
      look: leverKnob(f),
      lookAmt: 0.6,
      brow: 0.7,
      open: 0.3,
      armL: [0.6, 0.3, 0, 1.2],
      armR: [0.6, 0.3, 0, 1.2],
    };
  }
  if (f < 300) {
    // Saut, suspension au levier, chute contrôlée, fierté
    const k = leverKnob(f);
    const hang = f < T.leverPull + 9;
    const reachH = 0.78; // mains levées au-dessus des épaules (échelle de Bolt)
    const takeoff = sm((f - T.leverGrab) / 6);
    const yHang = Math.max(0, k[1] - reachH);
    const y = hang ? yHang * takeoff : 0;
    const land = bump(f, T.leverPull + 7, T.leverPull + 20);
    const kick = hang && f > T.leverGrab + 4 ? Math.sin(f * 0.55) * 0.35 : 0;
    const proud = sm((f - T.leverPull + -22) / 8);
    const x = hang ? k[0] + 0.14 : -2.12;
    return {
      x: hang ? x * takeoff + -2.2 * (1 - takeoff) : x,
      z: -0.18,
      y,
      yaw: -1.45 + proud * 0.9,
      crouch: (1 - takeoff) * 0.5 * bump(f, T.leverGrab - 6, T.leverGrab + 4) + land * 0.7,
      lean: hang ? -0.1 : 0.05 + land * 0.2,
      walk: kick * 2,
      walkAmt: hang && f > T.leverGrab + 4 ? 0.35 : 0,
      look: hang ? k : FACE_CAM,
      lookAmt: hang ? 0.5 : 0.4,
      brow: hang ? -0.6 : 0.7,
      squint: hang ? 0.4 : 0,
      smile: hang ? -0.2 : 0.9,
      open: hang && f > T.leverPull - 3 ? 0.5 : 0,
      reachL: hang ? add3(k, [0, 0, -0.05]) : undefined,
      reachR: hang ? add3(k, [0, 0, 0.05]) : undefined,
      reachLAmt: hang ? sm((f - T.leverGrab + 4) / 6) : 0,
      reachRAmt: hang ? sm((f - T.leverGrab + 4) / 6) : 0,
      // se frotte les mains, satisfait
      armL: [0.9 + Math.sin(f * 0.8) * 0.15 * proud, 0.1, 0.6, 1.4],
      armR: [0.9 - Math.sin(f * 0.8) * 0.15 * proud, 0.1, 0.6, 1.4],
    };
  }
  if (f < 640) {
    // Manivelle du nappage
    const h = crankHandle(f);
    const effort = f > T.crank[0] && f < T.crank[1] ? 1 : 0;
    const ph = (f - T.crank[0]) * 0.26;
    return {
      x: CRANK.x + 0.12,
      z: CRANK.z - 0.22,
      y: WALK_Y,
      yaw: -0.25,
      lean: 0.12 + effort * Math.sin(ph) * 0.06,
      crouch: 0.1 + effort * (0.5 + 0.5 * Math.sin(ph)) * 0.15,
      roll: effort * Math.cos(ph) * 0.04,
      look: f < T.crank[1] - 30 ? h : [ST[2], LOG_TOP, 0],
      lookAmt: 0.4,
      reachR: effort || f < T.crank[0] + 1 ? h : undefined,
      reachRAmt: sm((f - T.crank[0] + 8) / 8) * (1 - sm((f - T.crank[1]) / 8)),
      armL: f > T.crank[1] + 6 ? [2.4 * bump(f, T.crank[1] + 6, T.crank[1] + 40), 0.3, 0.8, 1.6] : [0.4, 0.3, 0, 1.0],
      brow: effort ? -0.5 : 0.6,
      squint: effort ? 0.3 : 0,
      smile: effort ? 0.0 : 0.9,
      open: effort ? 0.15 : 0,
      head: id.head,
    };
  }
  if (f < 1060) {
    // Pousse le dernier paquet dans le toboggan
    const p = boltPush.pos(f);
    const ph = boltPush.dist(f) / 0.11 * Math.PI;
    const boxEnd = logX(3, f) - 0.98 + sm((f - T.push) / (T.slide[0] - T.push)) * 0.6;
    const hands: V3 = [boxEnd - 0.02, BELT_Y + 0.42, -0.32];
    const pushing = f > T.push - 6 && f < T.slide[0] + 2;
    return {
      x: p[0],
      z: p[1],
      y: WALK_Y,
      yaw: 1.2,
      walk: ph,
      walkAmt: pushing ? 0.8 : 0,
      lean: pushing ? 0.3 : 0.05,
      reachL: add3(hands, [0, 0.05, -0.08]),
      reachR: add3(hands, [0, -0.05, 0.06]),
      reachLAmt: pushing ? 1 : 0,
      reachRAmt: pushing ? 1 : 0,
      brow: pushing ? -0.4 : 0.6,
      smile: pushing ? 0 : 0.8,
      look: pushing ? hands : [17.5, 0.3, 0.2],
    };
  }
  return cheer(f, [DISPLAY.x + 0.55, 0, DISPLAY.z + 1.3], -0.25, 2);
}

/* ----------------------------------------------------------------- Lili */
const LILI_HAT_SPOT: V3 = [-1.18, WALK_Y + 0.92, WALK_Z];
/** Trajet du bonnet envolé : jaillit, culbute, est rattrapé puis remis. */
function liliHat(f: number): { pos: V3; rot: V3 } | null {
  if (f < T.hatPuff + 1 || f >= T.hatBack) return null;
  const t = f - T.hatPuff - 1;
  const catchT = T.hatCatch - T.hatPuff - 1;
  if (f < T.hatCatch) {
    const u = t / catchT;
    const x = LILI_HAT_SPOT[0] + u * 0.38;
    const y = LILI_HAT_SPOT[1] + 0.85 * u - 0.62 * u * u;
    return { pos: [x, y, LILI_HAT_SPOT[2] + u * 0.08], rot: [u * 3.6, 0, -u * 2.4] };
  }
  const caught: V3 = [LILI_HAT_SPOT[0] + 0.38, LILI_HAT_SPOT[1] + 0.23, LILI_HAT_SPOT[2] + 0.08];
  const u = sm((f - T.hatCatch) / (T.hatBack - T.hatCatch));
  const pos = mix3(caught, LILI_HAT_SPOT, u);
  return { pos, rot: [3.6 * (1 - u) + Math.PI * 2 * u * 0, 0, -2.4 * (1 - u)] };
}
const PEARL_SPOT: V3 = [ST[0], LOG_TOP + 0.05, 0];
export const liliTip = (f: number): V3 => {
  const rest: V3 = [ST[0] + 0.22, LOG_TOP + 0.34, -0.28];
  const t0 = T.pearl[0];
  const t1 = T.pearl[1];
  if (f < t0) return rest;
  if (f < t0 + 16) return mix3(rest, PEARL_SPOT, sm((f - t0) / 16));
  if (f < t0 + 22) return PEARL_SPOT;
  return mix3(PEARL_SPOT, rest, sm((f - t0 - 22) / (t1 - t0 - 18)));
};
function liliPose(f: number): Pose {
  const id = idle(f, 3);
  if (f < T.nozzle[0] - 4) {
    const hat = liliHat(f);
    const reachUp = f > T.hatPuff + 6 && f < T.hatBack;
    const hp = hat?.pos;
    return {
      x: LILI_HAT_SPOT[0],
      z: WALK_Z,
      y: WALK_Y + bump(f, T.hatCatch - 4, T.hatCatch + 4) * 0.08,
      yaw: 0.25 + bump(f, T.hatPuff, T.hatCatch) * 0.3,
      lean: id.lean - bump(f, T.hatPuff, T.hatPuff + 8) * 0.15,
      head: f < T.hatPuff ? id.head : [0, 0, 0],
      look: f < T.hatPuff ? [-2, 0.9, 0] : hp ? hp : f < T.hatBack + 10 ? FACE_CAM : [ST[0], LOG_TOP, 0],
      lookAmt: 0.6,
      brow: f > T.hatPuff && f < T.hatBack ? 1 : 0.2,
      open: f > T.hatPuff && f < T.hatCatch ? 0.8 : 0,
      smile: f > T.hatBack ? 0.9 : 0.3,
      hatOff: hat,
      reachR: reachUp && hp ? add3(hp, [0.0, -0.02, 0.03]) : undefined,
      reachRAmt: reachUp ? sm((f - T.hatPuff - 6) / 5) : 0,
      reachL: f > T.hatCatch && f < T.hatBack && hp ? add3(hp, [-0.1, -0.02, 0.03]) : undefined,
      reachLAmt: f > T.hatCatch ? sm((f - T.hatCatch) / 4) * (1 - sm((f - T.hatBack + 2) / 4)) : 0,
      armL: f > T.hatBack + 2 ? [0.7, 0.3, 0.4, 1.4] : [0.3, 0.25, 0, 0.5],
      armR: [0.3, 0.25, 0, 0.5],
    };
  }
  if (f < 640) {
    // Perle posée à la pince, debout sur son tabouret
    const tip = liliTip(f);
    const leaning = sm((f - T.pearl[0] + 4) / 10) * (1 - sm((f - T.pearl[1] + 4) / 10));
    const nozzleX = ST[0] - 0.7 + clamp01((f - T.nozzle[0]) / (T.nozzle[1] - T.nozzle[0])) * 1.4;
    return {
      x: ST[0] + 0.06,
      z: WALK_Z + 0.1,
      y: WALK_Y,
      yaw: -0.05,
      lean: 0.08 + leaning * 0.3 + id.lean,
      look: f < T.pearl[0] - 6 ? [nozzleX, LOG_TOP + 0.3, 0] : f < T.pearl[1] + 4 ? PEARL_SPOT : FACE_CAM,
      lookAmt: 0.55,
      reachR: add3(tip, [0.05, 0.2, -0.42]),
      reachRAmt: 1,
      armL: [0.5 + leaning * 0.6, 0.6, 0, 0.6],
      brow: leaning > 0.5 ? 0.3 : 0.5,
      squint: leaning * 0.35,
      smile: f > T.pearl[1] ? 1 : 0.3 + leaning * 0.2,
      open: leaning > 0.6 ? 0.12 : 0,
    };
  }
  return cheer(f, [DISPLAY.x, 0.26, DISPLAY.z + 0.62], 0, 3);
}

/* ----------------------------------------------------------------- Mira */
const miraWalk = walkPath([
  [T.inspect[0], [ST[0] - 0.75, WALK_Z]],
  [T.inspect[0] + 22, [ST[0] + 0.85, WALK_Z], "lin"],
  [T.inspect[0] + 30, [ST[0] + 1.0, WALK_Z]],
  [T.inspect[1] - 6, [ST[1] + 0.55, WALK_Z + 0.05]],
]);
const FLAKE_SPOT = (f: number): V3 => [ST[1] + 0.05 + (1 - sm((f - T.fix[0] - 8) / 22)) * 0.06, LOG_TOP + 0.05, 0.0];
export const miraTip = (f: number): V3 => {
  const rest: V3 = [ST[1] + 0.3, LOG_TOP + 0.36, -0.25];
  const t0 = T.fix[0];
  const t1 = T.fix[1];
  if (f < t0) return rest;
  if (f < t0 + 8) return mix3(rest, FLAKE_SPOT(f), sm((f - t0) / 8));
  if (f < t1 - 4) return add3(FLAKE_SPOT(f), [Math.sin((f - t0) * 0.5) * 0.004, 0.02 * bump(f, t0 + 8, t1 - 6), 0]);
  return mix3(FLAKE_SPOT(f), rest, sm((f - t1 + 4) / 10));
};
function miraPose(f: number): Pose {
  const id = idle(f, 4);
  if (f < T.lens[0]) {
    const p = miraWalk.pos(f);
    const ph = miraWalk.dist(f) / 0.14 * Math.PI;
    const moving = miraWalk.speed(f) > 0.002;
    // regarde chaque bûche au passage
    const near = p[0] < ST[0] + 1.1 ? 0 : 1;
    return {
      x: p[0],
      z: p[1],
      y: WALK_Y,
      yaw: moving ? (miraWalk.heading(f) ?? 0) * 0.6 : -0.3,
      walk: ph,
      walkAmt: moving ? 0.85 : 0,
      lean: 0.08,
      look: [ST[near], LOG_TOP, 0],
      lookAmt: 0.6,
      armR: [1.5, 0.15, 0.3, 1.3],
      armL: [0.2, 0.2, 0, 0.9],
      brow: -0.1,
      smile: f < T.inspect[0] + 26 ? 0.4 : 0.1,
      squint: 0.15,
      head: [0, 0, 0],
    };
  }
  const base = { x: ST[1] + 0.55, z: WALK_Z + 0.05 };
  if (f < T.fix[0] - 4) {
    // La loupe : œil démesuré, puis le froncement (le flocon est de travers)
    const lens = sm((f - T.lens[0]) / 5);
    const big = 1 + 1.25 * lens;
    const spotted = f > T.lens[1] - 14;
    return {
      ...base,
      y: WALK_Y,
      yaw: -0.15,
      lean: 0.1,
      look: spotted ? FLAKE_SPOT(f) : FACE_CAM,
      lookAmt: 0.25,
      eyeScale: [1, big],
      armR: [1.6, 0.05, 0.55, 1.75],
      blink: bump(f, T.lens[0] + 10, T.lens[0] + 14),
      brow: spotted ? -0.9 : 0.6,
      squint: spotted ? 0.3 : 0,
      smile: spotted ? -0.4 : 0.3,
      open: f > T.lens[0] + 2 && f < T.lens[0] + 10 ? 0.3 : 0,
    };
  }
  if (f < T.proud[0]) {
    // Correction minutieuse à la pince
    const tip = miraTip(f);
    const focus = sm((f - T.fix[0]) / 6) * (1 - sm((f - T.fix[1]) / 8));
    return {
      ...base,
      y: WALK_Y,
      yaw: -0.35,
      lean: 0.1 + focus * 0.3,
      look: FLAKE_SPOT(f),
      lookAmt: 0.6,
      reachR: add3(tip, [0.12, 0.18, -0.4]),
      reachRAmt: 1,
      armL: [0.6, 0.5, 0, 0.8],
      brow: focus > 0.5 ? -0.2 : 0.3,
      squint: focus * 0.4,
      smile: f > T.spark ? 0.9 : 0,
      open: 0,
    };
  }
  if (f < 1060) {
    // Fierté : remonte ses lunettes, petit hochement
    const t = f - T.proud[0];
    return {
      ...base,
      y: WALK_Y,
      yaw: -0.2,
      lean: 0.05,
      look: FACE_CAM,
      lookAmt: 0.45,
      head: [0, Math.sin(clamp01((t - 12) / 14) * Math.PI * 2) * 0.12, 0],
      armR: [2.3 * bump(f, T.proud[0], T.proud[0] + 18), 0.1, 0.9, 2.2],
      armL: [0.2, 0.2, 0, 0.6],
      smile: 1,
      brow: 0.6,
      blink: bump(f, T.proud[0] + 20, T.proud[0] + 24),
    };
  }
  return cheer(f, [DISPLAY.x, 0.84, DISPLAY.z - 0.38], 0, 4);
}

/* -------------------------------------------------------------- distribution */
export const Cast: React.FC<{ f: number; show?: { pip?: boolean; bolt?: boolean; lili?: boolean; mira?: boolean } }> = ({ f, show = {} }) => {
  const within = (w: [number, number][]) => w.some(([a, b]) => f >= a && f < b);
  const { pip = within([[0, 110], [420, 512], [950, 1102], [1102, 1220]]), bolt = within([[116, 300], [500, 606], [940, 1010], [1102, 1220]]), lili = within([[280, 1060], [1102, 1220]]), mira = within([[700, 1060], [1102, 1220]]) } = show;
  const pipHolds = f >= T.grab && f < T.lamps[0] + 10;
  const liliTweezers = f >= T.nozzle[0] - 4 && f < 640;
  const miraLens = f >= T.inspect[0] - 10 && f < T.fix[0] - 4;
  const miraTweezers = f >= T.fix[0] - 4 && f < T.proud[0];
  return (
    <group>
      {pip && <Elf look={PIP} f={f} poseAt={pipPose} propL={pipHolds ? <Ticket flutter={Math.sin(f * 0.9) * 0.3} /> : undefined} />}
      {bolt && <Elf look={BOLT} f={f} poseAt={boltPose} />}
      {lili && (
        <Elf
          look={LILI}
          f={f}
          poseAt={liliPose}
          propR={liliTweezers ? (hand) => <Tool hand={hand} tip={liliTip(f)} pearl={f < T.pearl[0] + 20} /> : undefined}
        />
      )}
      {mira && (
        <Elf
          look={MIRA}
          f={f}
          poseAt={miraPose}
          propR={miraLens ? <Magnifier /> : miraTweezers ? (hand) => <Tool hand={hand} tip={miraTip(f)} /> : undefined}
        />
      )}
      <Stamp f={f} />
      <LastGift f={f} />
      {/* tabourets de Lili et de Mira */}
      {false && <Stool pos={[ST[0] + 0.06, WALK_Y, WALK_Z + 0.1]} h={0.2} />}
      {false && <Stool pos={[ST[1] + 0.55, WALK_Y, WALK_Z + 0.05]} h={0.12} />}
    </group>
  );
};

const Stool: React.FC<{ pos: V3; h: number }> = ({ pos, h }) => (
  <group position={pos}>
    <mesh position={[0, h - 0.015, 0]} material={M.burgundyLacquer()} castShadow receiveShadow>
      <cylinderGeometry args={[0.12, 0.12, 0.03, 20]} />
    </mesh>
    {[0, 1, 2].map((k) => (
      <mesh key={k} position={[Math.cos((k * Math.PI * 2) / 3) * 0.08, (h - 0.03) / 2, Math.sin((k * Math.PI * 2) / 3) * 0.08]} material={M.woodDark()} castShadow>
        <cylinderGeometry args={[0.012, 0.015, h - 0.03, 8]} />
      </mesh>
    ))}
  </group>
);

export const _vt = vtrack;
