// Exporte la chronologie du film (src/lutins/layout.ts) pour le script audio.
import { writeFileSync } from "node:fs";
import { CUES_FOR_AUDIO } from "../../src/lutins/layout.ts";
writeFileSync(process.argv[2], JSON.stringify(CUES_FOR_AUDIO, null, 1));
console.log("cues.json écrit");
