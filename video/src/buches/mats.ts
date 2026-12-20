/**
 * Matériaux physiques (PBR) du film : laiton et cuivre patinés, bois ciré,
 * velours, satin, verre lumineux, céramique, chocolat brillant, crèmes.
 */
import * as THREE from "three";
import { cocoNormal, creamNormal, glazeNormal, metalBump, patina, vanillaSpeck, velvetNormal, woodColor, woodRough } from "./tex";

const cache = new Map<string, THREE.Material>();
function memo<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined;
  if (!m) {
    m = make();
    cache.set(key, m);
  }
  return m;
}
/** Matériau dont les reflets d'environnement sont renforcés (métaux, glaçage). */
function boost<T extends THREE.Material>(m: T, k: number): T {
  m.userData.envBoost = k;
  return m;
}

export const M = {
  brass: () =>
    memo("brass", () => boost(new THREE.MeshStandardMaterial({ color: "#d9ab5f", metalness: 1, roughness: 0.32, roughnessMap: patina(), normalMap: metalBump(), normalScale: new THREE.Vector2(0.15, 0.15) }), 1.8)),
  brassPolished: () => memo("brassP", () => boost(new THREE.MeshStandardMaterial({ color: "#f0c879", metalness: 1, roughness: 0.16 }), 2)),
  copper: () => memo("copper", () => boost(new THREE.MeshStandardMaterial({ color: "#c97b4a", metalness: 1, roughness: 0.3, roughnessMap: patina() }), 1.8)),
  goldSatin: () => memo("goldS", () => boost(new THREE.MeshStandardMaterial({ color: "#d9b060", metalness: 1, roughness: 0.42, roughnessMap: patina() }), 1.2)),
  gold: () => memo("gold", () => boost(new THREE.MeshPhysicalMaterial({ color: "#f3c76a", metalness: 1, roughness: 0.2, clearcoat: 0.5 }), 2.2)),
  iron: () => memo("iron", () => new THREE.MeshStandardMaterial({ color: "#2b2725", metalness: 0.8, roughness: 0.55, roughnessMap: patina() })),
  wood: () => memo("wood", () => new THREE.MeshStandardMaterial({ map: woodColor(), roughnessMap: woodRough(), roughness: 1, metalness: 0 })),
  woodDark: () => memo("woodD", () => new THREE.MeshStandardMaterial({ map: woodColor(), color: "#6b4a3a", roughness: 0.75 })),
  burgundy: () => memo("burg", () => new THREE.MeshPhysicalMaterial({ color: "#5e0f1c", roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#c2414f"), sheenRoughness: 0.5 })),
  burgundyLacquer: () => memo("burgL", () => new THREE.MeshPhysicalMaterial({ color: "#6b111f", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 })),
  fir: () => memo("fir", () => new THREE.MeshStandardMaterial({ color: "#1f4a33", roughness: 0.8 })),
  cream: () => memo("creamCloth", () => new THREE.MeshPhysicalMaterial({ color: "#f3eadb", roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") })),
  ceramic: () => memo("ceramic", () => new THREE.MeshPhysicalMaterial({ color: "#f7f3ec", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 })),
  glass: () => memo("glass", () => boost(new THREE.MeshPhysicalMaterial({ color: "#fff6ea", roughness: 0.04, transparent: true, opacity: 0.12, metalness: 0, clearcoat: 1, depthWrite: false }), 2.5)),
  belt: () => memo("beltM", () => new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.75 })),

  /* --------------------------------------------------------- bûches */
  ecrin: () =>
    memo("ecrin", () => new THREE.MeshPhysicalMaterial({ map: vanillaSpeck(), color: "#fff6e6", roughness: 0.42, sheen: 0.4, sheenColor: new THREE.Color("#fff1d6"), normalMap: creamNormal(), normalScale: new THREE.Vector2(0.22, 0.22) })),
  flocon: () => memo("flocon", () => new THREE.MeshPhysicalMaterial({ color: "#fbfaf7", roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color("#ffffff"), normalMap: creamNormal(), normalScale: new THREE.Vector2(0.2, 0.2) })),
  coco: () =>
    memo("coco", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.92, normalMap: cocoNormal(), normalScale: new THREE.Vector2(0.8, 0.8), transparent: true, opacity: 0, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") })),
  chocoMatte: () => memo("chocoM", () => new THREE.MeshStandardMaterial({ color: "#5a3020", roughness: 0.7, normalMap: creamNormal(), normalScale: new THREE.Vector2(0.25, 0.25) })),
  chocoGlaze: () =>
    memo("chocoG", () => boost(new THREE.MeshPhysicalMaterial({ color: "#3a170c", roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.12, normalMap: glazeNormal(), normalScale: new THREE.Vector2(0.25, 0.25), specularIntensity: 0.6 }), 0.75)),
  /** Moignon de branche : même teinte que l'enrobage, sans stries. */
  stub: (color: string, rough = 0.5) => memo(`stub${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: rough, sheen: 0.3, sheenColor: new THREE.Color("#ffffff") })),
  flake: () => memo("flake", () => new THREE.MeshPhysicalMaterial({ color: "#fdfcf8", roughness: 0.75, sheen: 0.8, sheenColor: new THREE.Color("#ffffff"), side: THREE.DoubleSide })),
  praline: () => memo("praline", () => new THREE.MeshStandardMaterial({ color: "#b1733a", roughness: 0.55, metalness: 0.05 })),
  velvetBase: () => memo("velB", () => new THREE.MeshStandardMaterial({ color: "#ead2c4", roughness: 0.55, normalMap: creamNormal(), normalScale: new THREE.Vector2(0.2, 0.2) })),
  velvet: () =>
    memo("velvet", () => new THREE.MeshPhysicalMaterial({ color: "#7a0a18", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#e2405a"), sheenRoughness: 0.35, normalMap: velvetNormal(), normalScale: new THREE.Vector2(0.3, 0.3) })),
  piping: () => memo("piping", () => new THREE.MeshPhysicalMaterial({ color: "#fff8ee", roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color("#ffffff") })),
  strawberry: () => memo("straw", () => new THREE.MeshPhysicalMaterial({ color: "#c0142a", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 })),
  leaf: () => memo("leaf", () => new THREE.MeshStandardMaterial({ color: "#2f6b2e", roughness: 0.6, side: THREE.DoubleSide })),
  sugar: () => memo("sugar", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.3, clearcoat: 0.6, sheen: 1, sheenColor: new THREE.Color("#dfefff") })),
};

/** Matériau lumineux (ampoules, flammes) : au-delà de 1, il nourrit le halo. */
export function glow(color: string, k: number) {
  const c = new THREE.Color(color).multiplyScalar(k);
  return c;
}
