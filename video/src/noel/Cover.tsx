import React from "react";
import { AbsoluteFill } from "remotion";
import "../fonts";
import { SANS, SERIF } from "../fonts";
import { Logo } from "../components/Logo";
import { NOEL } from "./palette";
import { Bauble, Bokeh, Snow, StringLights, Twinkles } from "./components/Festive";

/**
 * Couverture Instagram Reels du film de Noël (1080 × 1920). Logo, titre et
 * boules photo tiennent dans la zone centrale visible dans la grille.
 */
export const CouvertureNoel: React.FC = () => {
  const f = 400; // instant figé : guirlande allumée, boules posées
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, #2f6a52 0%, ${NOEL.green} 40%, ${NOEL.greenDeep} 78%, #06150f 100%)` }}>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.6 }}>
        <Bokeh f={f} seed="cover" count={24} />
      </AbsoluteFill>
      <StringLights f={f} y={250} sag={90} count={15} onAt={0} stagger={0} seed="cover-gl" bulb={14} />
      <Bauble f={f} photo="velvet" x={250} top={290} length={150} r={120} at={0} focus="50% 55%" ribbon={NOEL.gold} swing={0} />
      <Bauble f={f} photo="noir-or" x={540} top={290} length={70} r={135} at={0} focus="50% 40%" ribbon={NOEL.red} swing={0} />
      <Bauble f={f} photo="mini-cupcakes" x={830} top={290} length={150} r={120} at={0} focus="55% 50%" ribbon={NOEL.gold} swing={0} />
      <Twinkles f={f} count={12} seed="cover-tw" area={{ x: 60, y: 300, w: 960, h: 1300 }} />
      <div style={{ position: "absolute", left: 0, top: 930, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ borderRadius: "50%", backgroundColor: "rgba(13,42,32,0.85)", padding: 10, boxShadow: "0 18px 50px rgba(0,0,0,0.5)" }}>
          <Logo size={150} frame={100} at={0} />
        </div>
        <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: "0.32em", marginRight: "-0.32em", color: NOEL.champagne }}>
          ✦ NOËL & NOUVEL AN ✦
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: SERIF,
            fontWeight: 300,
            fontSize: 108,
            lineHeight: 1.02,
            textAlign: "center",
            color: "transparent",
            backgroundImage: `linear-gradient(110deg, ${NOEL.gold} 0%, ${NOEL.champagne} 35%, ${NOEL.gold} 60%, #a8803f 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.55))",
            padding: "0.2em 0.05em 0.12em",
          }}
        >
          La magie des fêtes
          <br />
          <span style={{ fontStyle: "italic" }}>se partage</span>
        </div>
        <div style={{ marginTop: 30, fontFamily: SANS, fontWeight: 500, fontSize: 34, letterSpacing: "0.24em", marginRight: "-0.24em", color: NOEL.cream }}>
          LA MARILYN
        </div>
      </div>
      <Snow f={f} count={40} seed="cover" opacity={0.7} />
    </AbsoluteFill>
  );
};
