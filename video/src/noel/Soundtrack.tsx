import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { BEAT, DURATION, FINAL_HIT, FPS, SEQ, VOICE } from "./timeline";

const audio = (name: string) => staticFile(`noel/audio/${name}.wav`);

/** Niveaux (gains ≤ 1, aucune saturation) : la voix reste au premier plan. */
export const MIX = {
  voice: 1.0,
  music: 0.55,
  /** Musique sous la voix (atténuation automatique). */
  musicUnderVoice: 0.17,
  sfx: 0.35,
};

const musicVolume = (frame: number) => {
  let duck = 0;
  for (const v of VOICE) {
    const end = v.from + v.seconds * FPS;
    duck = Math.max(
      duck,
      interpolate(frame, [v.from - 8, v.from + 2, end - 2, end + 16], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
  }
  // L'accord final ressort pleinement, une fois la dernière phrase dite.
  const base = frame >= FINAL_HIT - 4 ? 0.7 : MIX.music;
  return base + (MIX.musicUnderVoice - base) * duck;
};

type Cue = { at: number; file: string; volume?: number };
const S = SEQ;

/** Effets sonores : révélations, transitions et détails festifs. */
const CUES: Cue[] = [
  { at: 6, file: "sfx-reveal", volume: 0.8 },
  ...[0, 2, 5, 8, 11].map((k): Cue => ({ at: 16 + k * 3, file: "sfx-bulb", volume: 0.7 })),
  { at: 40, file: "sfx-sparkle", volume: 0.7 },
  { at: S.decembre.to - 14, file: "sfx-whoosh", volume: 0.6 },
  { at: S.partage.from + 60 - 10, file: "sfx-whoosh", volume: 0.4 },
  { at: S.partage.from + 120 - 10, file: "sfx-whoosh", volume: 0.4 },
  { at: S.partage.from + 180 - 14, file: "sfx-ribbon", volume: 0.8 },
  { at: S.partage.to - 14, file: "sfx-ribbon", volume: 0.8 },
  { at: S.creations.from + 26, file: "sfx-sparkle", volume: 0.6 },
  ...[1, 2, 3, 4].map((k): Cue => ({ at: S.creations.from + k * 60 - 8, file: "sfx-whoosh", volume: 0.5 })),
  { at: S.creations.from + 4 * 60 + 2 * BEAT, file: "sfx-sparkle", volume: 0.9 },
  { at: S.creations.to - 14, file: "sfx-ribbon", volume: 0.8 },
  ...[0, 1, 2, 3, 4].map((k): Cue => ({ at: S.signature.from + 2 + k * 6 + 16, file: "sfx-bulb", volume: 0.8 })),
  { at: S.signature.from + 4 * BEAT - 20, file: "sfx-reveal", volume: 0.9 },
  { at: S.signature.from + 4 * BEAT + 30, file: "sfx-sparkle", volume: 0.6 },
  { at: S.signature.to - 14, file: "sfx-ribbon", volume: 0.8 },
  { at: S.final.from + 8, file: "sfx-sparkle", volume: 0.6 },
  { at: FINAL_HIT, file: "sfx-sparkle", volume: 0.8 },
];

export const Soundtrack: React.FC = () => (
  <>
    <Sequence name="Musique" durationInFrames={DURATION}>
      <Audio src={audio("musique")} volume={musicVolume} />
    </Sequence>
    {VOICE.map((v) => (
      <Sequence key={v.id} name={`Voix : ${v.text.slice(0, 30)}…`} from={v.from} durationInFrames={Math.ceil(v.seconds * FPS) + 6}>
        <Audio src={audio(v.id)} volume={MIX.voice} />
      </Sequence>
    ))}
    {CUES.map((c, i) => (
      <Sequence key={i} name={`Effet : ${c.file}`} from={Math.max(0, c.at)} durationInFrames={80}>
        <Audio src={audio(c.file)} volume={MIX.sfx * (c.volume ?? 1)} />
      </Sequence>
    ))}
  </>
);

/** Voix seule : piste séparée, calée sur le film. */
export const VoiceOnly: React.FC = () => (
  <>
    {VOICE.map((v) => (
      <Sequence key={v.id} from={v.from} durationInFrames={Math.ceil(v.seconds * FPS) + 6}>
        <Audio src={audio(v.id)} volume={1} />
      </Sequence>
    ))}
  </>
);
