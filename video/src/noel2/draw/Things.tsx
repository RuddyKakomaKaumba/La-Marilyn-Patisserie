/**
 * Objets de l'atelier vus de dessus : plateaux (photos réelles des
 * créations, jamais retouchées), assiettes, enveloppe, coffret, rubans,
 * étiquette. Tout objet soulevé grossit légèrement et son ombre s'éloigne :
 * c'est ce qui donne la sensation de hauteur.
 */
import React from "react";
import { Img, staticFile } from "remotion";
import { SANS, SERIF } from "../../fonts";
import { BRASS } from "./Mech";

export const photo = (name: string) => staticFile(`noel/photos/${name}.webp`);

const shadowFor = (lift: number, k = 1) =>
  `${(8 + 26 * lift) * k}px ${(12 + 34 * lift) * k}px ${(18 + 30 * lift) * k}px rgba(12,5,2,${0.55 - 0.18 * lift})`;

/** Plateau de pâtisserie : cadre en laiton, la photo réelle au fond. */
export const Tray: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  img: string;
  rot?: number;
  s?: number;
  lift?: number;
  children?: React.ReactNode;
  pos?: string;
}> = ({ x, y, w, h, img, rot = 0, s = 1, lift = 0, children, pos = "center" }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      transform: `rotate(${rot}deg) scale(${s * (1 + 0.1 * lift)})`,
      borderRadius: 16,
      padding: 9,
      background: BRASS,
      boxShadow: `${shadowFor(lift)}, inset 0 0 0 2px rgba(255,240,200,0.5)`,
    }}
  >
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 9, overflow: "hidden", boxShadow: "inset 0 0 14px rgba(0,0,0,0.6)" }}>
      <Img src={photo(img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      {children}
      {/* Lumière zénithale : léger dégradé, identique sur tous les plateaux */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,235,200,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.18) 100%)" }} />
    </div>
  </div>
);

/** Assiette ronde (table de fête) : porcelaine, filet d'or, photo réelle. */
export const Plate: React.FC<{ x: number; y: number; d: number; img: string; pos?: string; on?: number }> = ({ x, y, d, img, pos = "center", on = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - d / 2,
      top: y - d / 2,
      width: d,
      height: d,
      borderRadius: "50%",
      padding: d * 0.07,
      background: "radial-gradient(circle at 38% 32%, #ffffff 0%, #f2ece4 60%, #d8cfc3 100%)",
      boxShadow: `10px 16px 24px rgba(30,8,6,0.5), inset 0 0 0 ${d * 0.055}px rgba(255,255,255,0.0), inset 0 0 0 ${d * 0.058}px rgba(201,160,90,0.9)`,
      opacity: on,
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", boxShadow: "inset 0 0 12px rgba(0,0,0,0.45)" }}>
      <Img src={photo(img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
    </div>
  </div>
);

/** Enveloppe crème scellée de cire rouge, adressée « Pour vous ». */
export const Envelope: React.FC<{ x: number; y: number; rot: number; lift: number }> = ({ x, y, rot, lift }) => (
  <div
    style={{
      position: "absolute",
      left: x - 120,
      top: y - 78,
      width: 240,
      height: 156,
      transform: `rotate(${rot}deg) scale(${1 + 0.08 * lift})`,
      borderRadius: 6,
      background: "linear-gradient(160deg, #fbf3e4 0%, #f1e2c7 70%, #e6d2b0 100%)",
      boxShadow: shadowFor(lift, 0.8),
      overflow: "hidden",
    }}
  >
    <svg width={240} height={156} style={{ position: "absolute", inset: 0 }}>
      <path d="M0,0 L120,86 L240,0" fill="none" stroke="rgba(150,110,60,0.45)" strokeWidth={2} />
      <path d="M0,156 L96,70 M240,156 L144,70" stroke="rgba(150,110,60,0.25)" strokeWidth={2} />
    </svg>
    <div style={{ position: "absolute", left: 92, top: 58, width: 56, height: 56, borderRadius: "50%", background: "radial-gradient(circle at 38% 35%, #d8424a 0%, #9c1622 60%, #6e0d16 100%)", boxShadow: "2px 3px 5px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: "#f3d79a" }}>
      L
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 22, color: "#7a4b23" }}>Pour vous</div>
  </div>
);

export const BOX = { w: 400, h: 340 };
const PURPLE = "linear-gradient(90deg, #3d1763 0%, #6a35a0 45%, #8d5cc4 55%, #4b1f78 100%)";
const PURPLE_V = "linear-gradient(180deg, #3d1763 0%, #6a35a0 45%, #8d5cc4 55%, #4b1f78 100%)";

/** Fond du coffret ouvert (blanc, papier de soie lilas). */
export const BoxBase: React.FC<{ lift: number }> = ({ lift }) => (
  <div
    style={{
      position: "absolute",
      left: -BOX.w / 2,
      top: -BOX.h / 2,
      width: BOX.w,
      height: BOX.h,
      borderRadius: 8,
      background: "#f7f4f1",
      boxShadow: `${shadowFor(lift)}, inset 0 0 0 14px #fbfaf8, inset 0 0 0 16px rgba(0,0,0,0.12)`,
    }}
  >
    <div style={{ position: "absolute", inset: 16, borderRadius: 4, background: "radial-gradient(ellipse at 50% 40%, #e9def4 0%, #cdbbe2 70%, #b7a1d2 100%)", boxShadow: "inset 6px 8px 18px rgba(60,30,90,0.35)" }} />
  </div>
);

/**
 * Couvercle articulé sur le bord bas du coffret : `open` = 1 ouvert à plat
 * devant le coffret, 0 fermé. Rotation 3D réelle (face intérieure, puis le
 * dessus marqué du logo).
 */
export const BoxLid: React.FC<{ open: number }> = ({ open }) => {
  const angle = -178 * open;
  const face: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 8, backfaceVisibility: "hidden" };
  return (
    <div style={{ position: "absolute", left: -BOX.w / 2 - 4, top: -BOX.h / 2 - 4, width: BOX.w + 8, height: BOX.h + 8, perspective: 1400, perspectiveOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: `rotateX(${angle}deg)`, transformStyle: "preserve-3d" }}>
        {/* Dessus */}
        <div style={{ ...face, background: "linear-gradient(150deg, #ffffff 0%, #f4f1ed 70%, #e7e2dc 100%)", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("brand/logo-la-marilyn.png")} style={{ width: 150, opacity: 0.95 }} />
        </div>
        {/* Face intérieure */}
        <div style={{ ...face, transform: "rotateX(180deg)", background: "linear-gradient(330deg, #ffffff 0%, #f1ece6 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: "#5b3a86" }}>Une attention gourmande</div>
        </div>
      </div>
    </div>
  );
};

/** Rubans violets : vertical, horizontal, puis le nœud (ressort). */
export const Ribbons: React.FC<{ v: number; h: number; bow: number }> = ({ v, h, bow }) => (
  <>
    <div style={{ position: "absolute", left: -24, top: -BOX.h / 2 - 6, width: 48, height: BOX.h + 12, background: PURPLE, transformOrigin: "50% 0%", transform: `scaleY(${v})`, boxShadow: "3px 4px 6px rgba(30,10,40,0.35)" }} />
    <div style={{ position: "absolute", left: -BOX.w / 2 - 6, top: -24, width: BOX.w + 12, height: 48, background: PURPLE_V, transformOrigin: "0% 50%", transform: `scaleX(${h})`, boxShadow: "3px 4px 6px rgba(30,10,40,0.35)" }} />
    {bow > 0.001 && (
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${bow})` }}>
        {[-1, 1].map((sgn) => (
          <div key={sgn} style={{ position: "absolute", left: sgn < 0 ? -112 : 8, top: -46, width: 104, height: 92, borderRadius: sgn < 0 ? "60% 20% 20% 60% / 50% 30% 30% 50%" : "20% 60% 60% 20% / 30% 50% 50% 30%", background: "radial-gradient(ellipse at 50% 40%, #9a6ad0 0%, #6a35a0 55%, #3d1763 100%)", boxShadow: "6px 9px 12px rgba(30,10,40,0.45), inset 0 0 0 3px rgba(255,255,255,0.08)" }} />
        ))}
        <div style={{ position: "absolute", left: -26, top: -26, width: 52, height: 52, borderRadius: 14, background: "radial-gradient(circle at 40% 35%, #a57ad8 0%, #5b2a8a 100%)", boxShadow: "3px 5px 8px rgba(30,10,40,0.5)" }} />
      </div>
    )}
  </>
);

/** Étiquette « Joyeuses fêtes », accrochée au nœud par un fil doré. */
export const Tag: React.FC<{ swing: number; on: number }> = ({ swing, on }) =>
  on <= 0.001 ? null : (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `rotate(${swing}deg)`, opacity: Math.min(1, on * 2) }}>
      <div style={{ position: "absolute", left: 0, top: -1, width: 120, height: 2, background: "#d9b56d" }} />
      <div
        style={{
          position: "absolute",
          left: 112,
          top: -36,
          width: 210,
          height: 72,
          background: "linear-gradient(135deg, #fffaf0 0%, #f3e6cc 100%)",
          clipPath: "polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)",
          boxShadow: "6px 10px 14px rgba(20,8,4,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 22,
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 27,
          color: "#8a1c24",
        }}
      >
        Joyeuses fêtes
      </div>
      <div style={{ position: "absolute", left: 124, top: -6, width: 12, height: 12, borderRadius: 6, background: "#d9b56d" }} />
    </div>
  );

/** Petite plaque de laiton gravée. */
export const Plaque: React.FC<{ x: number; y: number; text: string; w?: number }> = ({ x, y, text, w = 300 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 22, width: w, height: 44, borderRadius: 8, background: BRASS, boxShadow: "3px 5px 8px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(90,60,20,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 17, letterSpacing: "0.32em", fontWeight: 700, color: "#4a3110" }}>
    {text}
  </div>
);
