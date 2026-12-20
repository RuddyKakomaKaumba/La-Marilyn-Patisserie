/**
 * Textures procédurales, dessinées à la volée dans un canvas (aucune photo) :
 * bois, laiton patiné, crèmes, velours, chocolat, tapis, plaques gravées.
 * Chaque texture est créée une fois puis réutilisée.
 */
import * as THREE from "three";
import { rng } from "./lib";

const cache = new Map<string, THREE.Texture>();
function memo(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Bruit de valeur lissé, périodique (raccord parfait en mosaïque). */
function valueNoise(w: number, h: number, cells: number, seed: number, octaves = 4) {
  const out = new Float32Array(w * h);
  let amp = 1;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = cells << o;
    const r = rng(seed + o * 101);
    const grid = new Float32Array(n * n).map(() => r());
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const gx = (x / w) * n;
        const gy = (y / h) * n;
        const x0 = Math.floor(gx);
        const y0 = Math.floor(gy);
        const fx = gx - x0;
        const fy = gy - y0;
        const sx = fx * fx * (3 - 2 * fx);
        const sy = fy * fy * (3 - 2 * fy);
        const g = (i: number, j: number) => grid[((j % n) + n) % n * n + (((i % n) + n) % n)];
        const v = g(x0, y0) * (1 - sx) * (1 - sy) + g(x0 + 1, y0) * sx * (1 - sy) + g(x0, y0 + 1) * (1 - sx) * sy + g(x0 + 1, y0 + 1) * sx * sy;
        out[y * w + x] += v * amp;
      }
    total += amp;
    amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function toTexture(c: HTMLCanvasElement, srgb: boolean, repeat: [number, number] = [1, 1]) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Carte de normales à partir d'un champ de hauteur (filtre de Sobel). */
function normalFromHeight(hgt: Float32Array, w: number, h: number, strength: number) {
  const [c, g] = canvas(w, h);
  const img = g.createImageData(w, h);
  const H = (x: number, y: number) => hgt[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x - 1, y) - H(x - 1, y + 1)) * strength;
      const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1) - H(x - 1, y - 1) - 2 * H(x, y - 1) - H(x + 1, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / len) * 0.5 * 255 + 127;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return c;
}

function grayCanvas(v: Float32Array, w: number, h: number, lo = 0, hi = 1) {
  const [c, g] = canvas(w, h);
  const img = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const x = Math.round((lo + (hi - lo) * v[i]) * 255);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = x;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/* ------------------------------------------------------------------ bois */

export const woodColor = () =>
  memo("woodC", () => {
    const w = 512;
    const h = 512;
    const [c, g] = canvas(w, h);
    const n = valueNoise(w, h, 4, 7, 3);
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const plank = Math.floor(y / 64);
        const ring = Math.sin((x / w) * 40 + n[y * w + x] * 9 + plank * 2.3) * 0.5 + 0.5;
        const k = 0.55 + 0.25 * ring + 0.2 * n[((y * 3) % h) * w + x] - (y % 64 < 2 ? 0.35 : 0);
        const i = (y * w + x) * 4;
        img.data[i] = 92 * k + 20;
        img.data[i + 1] = 52 * k + 12;
        img.data[i + 2] = 28 * k + 8;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    return toTexture(c, true, [3, 3]);
  });

export const woodRough = () => memo("woodR", () => toTexture(grayCanvas(valueNoise(256, 256, 6, 11, 4), 256, 256, 0.45, 0.85), false, [3, 3]));

/* ------------------------------------------------------- métal patiné */

export const patina = () => memo("patina", () => toTexture(grayCanvas(valueNoise(256, 256, 5, 21, 5), 256, 256, 0.18, 0.55), false, [2, 2]));
export const metalBump = () => memo("metalN", () => toTexture(normalFromHeight(valueNoise(256, 256, 16, 33, 3), 256, 256, 0.6), false, [2, 2]));

/* ------------------------------------------------------------- crèmes */

/** Crème lissée à la spatule : ondulations douces dans la longueur de la bûche. */
export const creamNormal = () =>
  memo("creamN", () => {
    const w = 512;
    const h = 256;
    const n = valueNoise(w, h, 3, 41, 3);
    const hgt = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) hgt[y * w + x] = Math.sin((y / h) * Math.PI * 2 * 9 + n[y * w + x] * 5) * 0.5 + n[y * w + x] * 0.6;
    return toTexture(normalFromHeight(hgt, w, h, 1.4), false);
  });

/** Velours pulvérisé : grain très fin, mat. */
export const velvetNormal = () => memo("velvetN", () => toTexture(normalFromHeight(valueNoise(512, 512, 64, 51, 2), 512, 512, 1.8), false, [2, 1]));

/** Texture de coco : copeaux fins, relief irrégulier. */
export const cocoNormal = () =>
  memo("cocoN", () => {
    const w = 512;
    const h = 512;
    const r = rng(61);
    const hgt = valueNoise(w, h, 32, 62, 3);
    for (let k = 0; k < 2600; k++) {
      const x0 = Math.floor(r() * w);
      const y0 = Math.floor(r() * h);
      const len = 3 + r() * 9;
      const a = r() * Math.PI;
      for (let t = 0; t < len; t++) {
        const x = Math.floor(x0 + Math.cos(a) * t);
        const y = Math.floor(y0 + Math.sin(a) * t);
        hgt[((y + h) % h) * w + ((x + w) % w)] += 0.9;
      }
    }
    return toTexture(normalFromHeight(hgt, w, h, 0.9), false, [2, 1]);
  });

/** Glaçage : très léger voile (le brillant vient du vernis du matériau). */
export const glazeNormal = () => memo("glazeN", () => toTexture(normalFromHeight(valueNoise(256, 256, 4, 71, 3), 256, 256, 0.5), false));

/** Points de vanille (décor visuel stylisé). */
export const vanillaSpeck = () =>
  memo("vanilla", () => {
    const [c, g] = canvas(1024, 1024);
    g.fillStyle = "#f3e7cf";
    g.fillRect(0, 0, 1024, 1024);
    const r = rng(81);
    for (let k = 0; k < 1500; k++) {
      g.fillStyle = `rgba(80,52,28,${0.1 + r() * 0.22})`;
      g.beginPath();
      g.arc(r() * 1024, r() * 1024, 0.4 + r() * 0.8, 0, Math.PI * 2);
      g.fill();
    }
    return toTexture(c, true);
  });

/* -------------------------------------------------------------- tapis */

export const beltTex = () =>
  memo("belt", () => {
    const [c, g] = canvas(256, 256);
    g.fillStyle = "#2a2522";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = "#1a1614";
      g.fillRect(0, y, 256, 6);
      g.fillStyle = "rgba(255,240,220,0.05)";
      g.fillRect(0, y + 6, 256, 2);
    }
    return toTexture(c, true, [1, 12]);
  });

/* ----------------------------------------------------- plaques gravées */

/** Plaque de laiton gravée (nom de la création). */
export function engraved(text: string, sub?: string) {
  return memo(`plaque:${text}:${sub ?? ""}`, () => {
    const [c, g] = canvas(1024, 256);
    const grd = g.createLinearGradient(0, 0, 1024, 256);
    grd.addColorStop(0, "#f2d79c");
    grd.addColorStop(0.45, "#c99a52");
    grd.addColorStop(1, "#8a6228");
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = "rgba(70,45,15,0.8)";
    g.lineWidth = 6;
    g.strokeRect(14, 14, 996, 228);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `italic 600 ${sub ? 78 : 92}px "Newsreader", serif`;
    // Gravure : ombre claire décalée, puis lettre sombre
    g.fillStyle = "rgba(255,240,205,0.65)";
    g.fillText(text, 514, sub ? 106 : 132);
    g.fillStyle = "#3d2408";
    g.fillText(text, 512, sub ? 104 : 130);
    if (sub) {
      g.font = `700 34px "DM Sans", sans-serif`;
      g.fillStyle = "#4a2d0c";
      g.fillText(sub.split("").join(String.fromCharCode(8202)), 512, 186);
    }
    return toTexture(c, true);
  });
}

/** Halo radial doux (rayons de lumière, bokeh, étincelles). */
export const radial = () =>
  memo("radial", () => {
    const [c, g] = canvas(128, 128);
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return toTexture(c, true);
  });

/** Dégradé vertical pour les cônes de lumière volumétrique. */
export const beam = () =>
  memo("beam", () => {
    const [c, g] = canvas(64, 256);
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "rgba(255,255,255,0.9)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 256);
    const s = g.createLinearGradient(0, 0, 64, 0);
    s.addColorStop(0, "rgba(0,0,0,1)");
    s.addColorStop(0.5, "rgba(0,0,0,0)");
    s.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = s;
    g.fillRect(0, 0, 64, 256);
    return toTexture(c, true);
  });
