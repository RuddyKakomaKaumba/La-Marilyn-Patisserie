/**
 * Vignette festive de la V2 : le coffret noué et étiqueté sur la table de
 * fête (image réelle du film), avec le titre et le logo.
 */
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Logo } from "../components/Logo";
import { SANS, SERIF } from "../fonts";
import { Scene } from "./Film";

export const COVER_FRAME = 1150;

export const CouvertureNoelV2: React.FC = () => (
  <AbsoluteFill>
    <Freeze frame={COVER_FRAME}>
      <Scene cover />
    </Freeze>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,4,6,0.85) 0%, rgba(20,4,6,0.35) 26%, rgba(20,4,6,0) 40%, rgba(20,4,6,0) 64%, rgba(20,4,6,0.85) 80%, rgba(20,4,6,0.95) 100%)" }} />
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Logo size={230} frame={200} at={0} />
    </div>
    <div style={{ position: "absolute", top: 1390, left: 80, right: 80, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.42em", color: "#e7c47e" }}>NOËL 2026</div>
      <div style={{ marginTop: 14, fontFamily: SERIF, fontStyle: "italic", fontSize: 76, lineHeight: 1.05, color: "#fbf1de" }}>L’atelier des petites attentions</div>
      <div style={{ marginTop: 22, fontFamily: SANS, fontSize: 28, color: "rgba(251,241,222,0.85)" }}>Pour les fêtes, partagez la gourmandise.</div>
    </div>
  </AbsoluteFill>
);
