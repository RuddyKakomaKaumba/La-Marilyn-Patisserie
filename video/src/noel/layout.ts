/**
 * Mise en page du film de Noël. Les scènes ne lisent que ces valeurs :
 * pour la déclinaison 16:9, ajouter le jeu `horizontal` et le sélectionner
 * selon la composition (useLayout).
 */
import { useVideoConfig } from "remotion";

const vertical = {
  W: 1080,
  H: 1920,
  /** Zone sûre Reels / TikTok : texte entre ces bornes. */
  safeTop: 250,
  safeBottom: 1500,
  /** Bande des sous-titres (centre), sous les produits. */
  captionY: 1430,
  captionWidth: 940,
  /** Centre des compositions produits. */
  stageY: 860,
};

const horizontal = {
  W: 1920,
  H: 1080,
  safeTop: 80,
  safeBottom: 1000,
  captionY: 930,
  captionWidth: 1400,
  stageY: 480,
};

export type Layout = typeof vertical & { vertical: boolean };

export function useLayout(): Layout {
  const { width, height } = useVideoConfig();
  return height > width ? { ...vertical, vertical: true } : { ...horizontal, vertical: false };
}
