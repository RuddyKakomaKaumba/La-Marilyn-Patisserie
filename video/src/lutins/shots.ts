/**
 * Découpage : un plan = une intention. Chaque plan a sa caméra (départ →
 * arrivée, ou trajectoire calculée), sa focale, sa mise au point et la zone
 * de décor utile. Les numéros suivent le storyboard (S1 → S6).
 */
import { clamp01, ease } from "./anim";
import { DISPLAY, LOG_TOP, PACK, ST, STAMP_DESK, T, WALK_Y } from "./layout";

type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };
export type Shot = {
  id: string;
  a: number;
  b: number;
  from: Cam;
  to?: Cam;
  ease?: "io" | "o" | "i" | "lin";
  /** caméra calculée (suivi d'un personnage) */
  cam?: (f: number) => Cam;
  key: V3; // point visé par la lumière principale
  intent: string;
  zone?: "start" | "line" | "end";
  aperture?: number;
  shake?: number;
  /** recul de la caméra (multiplie la distance au point visé) */
  pull?: number;
  /** décalage vertical (passerelle surélevée) */
  dy?: number;
};

const c = (pos: V3, look: V3, fov: number): Cam => ({ pos, look, fov });

export const SHOTS: Shot[] = [
  // S1 — l'alerte
  { id: "1A", a: 0, b: 30, from: c([-3.3, 1.05, 2.45], [-3.58, 0.9, 0.92], 30), to: c([-3.38, 0.95, 2.1], [-3.6, 0.78, 0.92], 30), key: [-3.5, 0.7, 0.9], zone: "start", intent: "Une commande de Noël tombe dans la machine : le voyant s'allume." },
  { id: "1B", a: 30, b: 64, from: c([-2.9, 0.82, 2.75], [-3.3, 0.55, 0.7], 40), to: c([-2.95, 0.78, 2.5], [-3.3, 0.55, 0.7], 40), key: [-3.1, 0.5, 0.6], zone: "start", shake: 0.6, intent: "Pip somnolait : il sursaute, attrape le bon et découvre la commande." },
  { id: "1C", a: 64, b: 96, from: c([-1.35, 0.85, 3.2], [-2.75, 0.6, 0.75], 44), to: c([-1.5, 1.0, 3.1], [-2.35, 0.95, 1.1], 44), key: [-2.5, 0.6, 1.0], zone: "start", intent: "Il court tirer la corde : la cloche réveille l'atelier." },
  { id: "1D", pull: 1, zone: "all" as never, a: 96, b: 150, from: c([-4.4, 1.55, 3.4], [7.5, 1.0, -0.5], 50), to: c([-4.2, 1.45, 3.0], [8.5, 1.05, -0.5], 48), key: [1, 0.8, 0], intent: "Les lumières s'allument en cascade jusqu'au sapin ; Bolt accourt." },
  // S2 — mise en route
  { id: "2A", a: 150, b: 196, from: c([-3.15, 0.8, 1.15], [-2.4, 0.62, -0.2], 42), to: c([-3.05, 0.74, 1.0], [-2.4, 0.6, -0.2], 42), key: [-2.4, 0.6, -0.3], zone: "start", intent: "Bolt saute, se suspend au levier et le ramène de tout son poids." },
  { id: "2B", a: 196, b: 238, from: c([-2.55, 1.62, -0.85], [-3.0, 1.55, -2.25], 40), to: c([-2.7, 1.6, -1.05], [-3.0, 1.55, -2.25], 40), key: [-3.0, 1.6, -2.0], zone: "start", intent: "Les engrenages s'emboîtent cran par cran : « La magie se prépare »." },
  { id: "2C", a: 238, b: 286, from: c([1.9, 0.78, 1.3], [-1.2, 0.68, 0], 42), to: c([1.7, 0.74, 1.15], [-0.6, 0.68, 0], 42), key: [0, 0.8, 0], intent: "Le tapis démarre : les plateaux franchissent le rideau." },
  { id: "2D", a: 286, b: 330, from: c([-1.45, 2.05, 0.75], [-1.05, 1.52, -0.7], 42), to: c([-1.5, 2.05, 0.68], [-1.05, 1.58, -0.7], 42), key: [-1.1, 1.0, -0.7], intent: "Un jet de vapeur emporte le bonnet de Lili : elle le rattrape." },
  // S3 — fabrication
  { id: "3A", a: 330, b: 382, from: c([-0.5, 1.85, 1.15], [-0.25, 1.22, 0], 40), to: c([0.6, 1.85, 1.15], [0.3, 1.22, 0], 40), ease: "io", key: [0, 1.1, 0], intent: "La buse dépose les perles d'or le long de l'Écrin." },
  { id: "3B", dy: 0.1, a: 382, b: 428, from: c([0.42, 1.32, 0.8], [0.02, 1.22, -0.25], 34), to: c([0.36, 1.30, 0.72], [0.02, 1.22, -0.25], 34), key: [0, 1.1, -0.2], aperture: 0.6, intent: "Lili pose à la pince la perle qui manquait au centre." },
  { id: "3C", dy: 0.15, a: 428, b: 466, from: c([ST[1] + 1.0, 1.35, 2.0], [ST[1] + 0.35, 1.08, -0.35], 42), to: c([ST[1] + 0.95, 1.33, 1.85], [ST[1] + 0.4, 1.08, -0.35], 42), key: [ST[1], 1.1, 0], intent: "Le tamis s'emballe : un nuage de coco avale Pip." },
  { id: "3D", dy: 0.27, a: 466, b: 512, from: c([ST[1] + 0.78, 1.18, 1.05], [ST[1] + 0.58, 1.13, -0.62], 36), to: c([ST[1] + 0.76, 1.17, 0.95], [ST[1] + 0.58, 1.12, -0.62], 36), key: [ST[1] + 0.5, 1.1, -0.6], intent: "Pip ressort tout blanc… et éternue." },
  { id: "3E", dy: 0.25, a: 512, b: 556, from: c([ST[2] - 1.75, 1.0, 1.0], [ST[2] - 1.05, 1.05, -0.8], 42), to: c([ST[2] - 1.65, 1.0, 0.95], [ST[2] - 1.0, 1.05, -0.8], 42), key: [ST[2] - 0.5, 1.0, -0.3], intent: "Bolt tourne la manivelle : le rideau de chocolat avance." },
  { id: "3F", a: 556, b: 602, from: c([ST[2] + 1.05, 1.2, 0.95], [ST[2] + 0.1, 0.98, 0], 34), to: c([ST[2] + 0.85, 1.25, 1.0], [ST[2] - 0.1, 0.98, 0], 34), key: [ST[2], 1.0, 0], intent: "Le glaçage miroir recouvre le Praliné, les éclats tombent." },
  { id: "3G", a: 602, b: 640, from: c([ST[3] + 0.3, 1.2, 1.5], [ST[3], 1.0, 0], 40), to: c([ST[3] + 0.15, 1.12, 0.95], [ST[3], 1.0, 0], 38), ease: "i", key: [ST[3], 1.0, 0], intent: "Une brume de velours rouge envahit le poste (transition)." },
  { id: "3H", a: 640, b: 700, from: c([ST[3] - 0.75, 1.35, 1.3], [ST[3], 0.98, 0], 38), to: c([ST[3] - 0.45, 1.3, 1.45], [ST[3] + 0.05, 0.98, 0], 38), key: [ST[3], 1.0, 0], intent: "La Fraise Velours apparaît : rosaces, puis fraises." },
  // S4 — contrôle qualité
  { id: "4A", a: 700, b: 760, from: c([0, 0, 0], [0, 0, 0], 44), cam: (f) => {
      const t = clamp01((f - 700) / 60);
      const x = -0.4 + ease(t, "io") * 2.6;
      return { pos: [x + 0.35, 1.6, 1.75], look: [x + 0.15, 1.2, -0.4], fov: 44 };
    }, key: [1.1, 1.0, 0], intent: "Mira passe la ligne en revue, loupe à la main." },
  { id: "4B", dy: 0.27, pull: 2.4, a: 760, b: 794, from: c([ST[1] + 0.66, 1.16, -0.18], [ST[1] + 0.58, 1.1, -0.66], 30), to: c([ST[1] + 0.66, 1.15, -0.24], [ST[1] + 0.58, 1.1, -0.66], 30), key: [ST[1] + 0.5, 1.1, -0.5], aperture: 0.5, intent: "Gag de la loupe : l'œil grossi, puis le froncement." },
  { id: "4C", dy: 0.12, a: 794, b: 850, from: c([ST[1] + 0.42, 1.5, 0.78], [ST[1] + 0.12, 1.08, -0.12], 34), to: c([ST[1] + 0.3, 1.46, 0.7], [ST[1] + 0.06, 1.08, -0.08], 32), key: [ST[1], 1.1, 0], aperture: 0.5, intent: "Elle redresse le flocon de sucre ; étincelle." },
  { id: "4D", dy: 0.27, a: 850, b: 880, from: c([ST[1] + 0.82, 1.15, 0.55], [ST[1] + 0.56, 1.12, -0.68], 36), to: c([ST[1] + 0.8, 1.14, 0.48], [ST[1] + 0.56, 1.12, -0.68], 36), key: [ST[1] + 0.5, 1.1, -0.6], intent: "Satisfaite, elle remonte ses lunettes." },
  // S5 — emballage
  { id: "5A", pull: 1, a: 880, b: 926, from: c([9.0, 1.7, 3.3], [10.3, 0.75, 0], 46), to: c([9.4, 1.6, 3.0], [10.4, 0.8, 0], 46), key: [10, 0.8, 0], intent: "Le tapis emmène les créations : les boîtes se forment autour d'elles." },
  { id: "5B", pull: 2.0, a: 926, b: 972, from: c([PACK[1] + 0.85, 1.55, 1.75], [PACK[1] + 0.1, 1.05, 0], 38), to: c([PACK[1] + 0.7, 1.5, 1.6], [PACK[1] + 0.1, 1.1, 0], 38), key: [PACK[1], 1.0, 0], intent: "Couvercle, ruban, nœud, étiquette." },
  { id: "5C", pull: 1, a: 972, b: 1060, from: c([19.9, 1.15, 3.4], [18.0, 0.55, 0.1], 46), to: c([20.1, 2.4, 4.8], [18.4, 1.4, -0.6], 50), ease: "io", key: [17.6, 0.6, 0], zone: "end", intent: "Le paquet glisse vers le sapin ; Pip pose le dernier cadeau ; la caméra s'élève." },
  // S6 — validation
  { id: "6A", a: 1060, b: 1102, from: c([STAMP_DESK.x - 0.55, 0.72, STAMP_DESK.z + 1.25], [STAMP_DESK.x - 0.02, 0.5, STAMP_DESK.z + 0.1], 38), to: c([STAMP_DESK.x - 0.48, 0.66, STAMP_DESK.z + 1.1], [STAMP_DESK.x - 0.02, 0.48, STAMP_DESK.z + 0.1], 38), key: [STAMP_DESK.x, 0.4, STAMP_DESK.z], zone: "end", shake: 0, intent: "Pip abat le tampon : « VALIDÉ »." },
  { id: "6B", pull: 1, a: 1102, b: 1220, from: c([DISPLAY.x, 1.6, DISPLAY.z + 6.0], [DISPLAY.x, 1.22, DISPLAY.z], 50), to: c([DISPLAY.x, 1.5, DISPLAY.z + 5.3], [DISPLAY.x, 1.2, DISPLAY.z], 50), key: [DISPLAY.x, 0.9, DISPLAY.z], zone: "end", intent: "La lumière révèle les quatre créations ; les lutins exultent." },
];

export function shotAt(f: number): Shot {
  for (const s of SHOTS) if (f >= s.a && f < s.b) return s;
  return SHOTS[SHOTS.length - 1];
}

export function camAt(f: number): Cam & { shot: Shot } {
  const s = shotAt(f);
  const k = s.pull ?? 1.6;
  const dy = s.dy ?? 0;
  const back = (cm: Cam): Cam => ({ ...cm, look: [cm.look[0], cm.look[1] + dy, cm.look[2]], pos: [cm.look[0] + (cm.pos[0] - cm.look[0]) * k, cm.look[1] + dy + (cm.pos[1] - cm.look[1]) * k, cm.look[2] + (cm.pos[2] - cm.look[2]) * k] });
  if (s.cam) return { ...back(s.cam(f)), shot: s };
  const to = s.to ?? s.from;
  const t = ease(clamp01((f - s.a) / (s.b - s.a)), s.ease ?? "io");
  const lerp = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return { ...back({ pos: lerp(s.from.pos, to.pos), look: lerp(s.from.look, to.look), fov: s.from.fov + (to.fov - s.from.fov) * t }), shot: s };
}

export const _u = [LOG_TOP, WALK_Y, T];
