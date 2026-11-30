import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../fonts";
import { NOEL } from "./palette";
import { S1Decembre, S2Partage, S3Creations, S4Signature, S5Final } from "./scenes";
import { Captions } from "./components/Captions";
import { Soundtrack, VoiceOnly } from "./Soundtrack";

/**
 * « La magie des fêtes se partage » : film publicitaire de Noël 2026.
 * Les scènes se recouvrent de quelques images : ce sont les transitions
 * (lumière, ruban, glissement). Les sous-titres et le son passent par-dessus.
 */
export const Noel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: NOEL.ink }}>
      <S1Decembre f={f} />
      <S2Partage f={f} />
      <S3Creations f={f} />
      <S4Signature f={f} />
      <S5Final f={f} />
      <Captions />
      <Soundtrack />
    </AbsoluteFill>
  );
};

export const NoelVoix: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NOEL.ink }}>
    <VoiceOnly />
  </AbsoluteFill>
);
