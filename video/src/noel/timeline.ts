/**
 * Film de Noël 2026 « La magie des fêtes se partage » : découpage.
 *
 * Calé sur la musique (120 BPM à 30 i/s) : un temps = 15 images, une
 * mesure = 60 images ; 20 mesures = 40 s. Voir scripts/noel/build_music.py.
 */
import voix from "./data/voix.json";

export const FPS = 30;
export const BEAT = 15;
export const BAR = 60;
export const DURATION = 20 * BAR; // 1200 images = 40 s

export const bar = (n: number, beat = 0) => (n - 1) * BAR + beat * BEAT;

export const SEQ = {
  decembre: { from: bar(1), to: bar(4) }, //   0 →  6 s : Décembre est là
  partage: { from: bar(4), to: bar(8) }, //    6 → 14 s : le plaisir de partager
  creations: { from: bar(8), to: bar(13) }, // 14 → 24 s : les créations La Marilyn
  signature: { from: bar(13), to: bar(17) }, // 24 → 32 s : la signature de Noël
  final: { from: bar(17), to: DURATION }, //    32 → 40 s : appel final
} as const;

/** Accord final de la musique (mesure 19) : dernier éclat de l'image. */
export const FINAL_HIT = bar(19);

type VoiceKey = keyof typeof voix;
type Word = [string, number, number];

/** Voix off : départ de chaque réplique (images) et texte du script. */
const LINES: { id: VoiceKey; from: number; text: string }[] = [
  { id: "vo-1", from: 24, text: "Décembre est là, et avec lui, le plaisir de se retrouver." },
  { id: "vo-2", from: 192, text: "Les fêtes, ce sont ces moments que l’on partage, les sourires autour de la table et les petites attentions qui font plaisir." },
  { id: "vo-3", from: 436, text: "Pour Noël et le Nouvel An, La Marilyn accompagne vos plus beaux moments." },
  { id: "vo-4", from: 576, text: "Des gâteaux, des douceurs à partager, et de jolies idées pour faire plaisir." },
  { id: "vo-5", from: 748, text: "Cette année, partagez la joie des fêtes avec La Marilyn." },
  { id: "vo-6", from: 1000, text: "La Marilyn, l’art du gâteau." },
];

export const VOICE = LINES.map((l) => {
  const v = voix[l.id] as unknown as { seconds: number; words?: Word[] };
  return { ...l, seconds: v.seconds, words: (v.words ?? []) as Word[] };
});
