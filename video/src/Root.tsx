import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
import { Film } from "./Film";
import { DURATION, FPS } from "./timeline";
import { Tutoriel, TutorielVoix } from "./tutoriel/Tutoriel";
import { CouvertureTutoriel } from "./tutoriel/Cover";
import { DURATION as TUTO_DURATION } from "./tutoriel/timeline";
import { Noel, NoelVoix } from "./noel/Noel";
import { CouvertureNoel } from "./noel/Cover";
import { DURATION as NOEL_DURATION } from "./noel/timeline";
import { NoelV2, NoelV2Voix } from "./noel2/Film";
import { CouvertureNoelV2 } from "./noel2/Cover";
import { DURATION as NOEL2_DURATION } from "./noel2/cues";

export const Root: React.FC = () => (
  <>
    <Composition id="LancementVertical" component={Film} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="LancementHorizontal" component={Film} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Still id="CouvertureReels" component={Cover} width={1080} height={1920} />
    {/* Tutoriel « Votre commande, en quelques clics » */}
    <Composition id="TutorielVertical" component={Tutoriel} durationInFrames={TUTO_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="TutorielVoix" component={TutorielVoix} durationInFrames={TUTO_DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="CouvertureTutoriel" component={CouvertureTutoriel} width={1080} height={1920} />
    {/* Film de Noël 2026 « La magie des fêtes se partage » */}
    <Composition id="NoelVertical" component={Noel} durationInFrames={NOEL_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="NoelVoix" component={NoelVoix} durationInFrames={NOEL_DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="CouvertureNoel" component={CouvertureNoel} width={1080} height={1920} />
    {/* Film de Noël 2026, V2 « L'atelier des petites attentions » */}
    <Composition id="NoelV2Vertical" component={NoelV2} durationInFrames={NOEL2_DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="NoelV2Voix" component={NoelV2Voix} durationInFrames={NOEL2_DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="CouvertureNoelV2" component={CouvertureNoelV2} width={1080} height={1920} />
  </>
);
