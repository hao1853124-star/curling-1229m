// Hand-in program for Granite & Frost: copy game/ and screenshots/ to the
// output directory and write dossier.json with the kit's buildDossier.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const frostRepoRoot = dirname(fileURLToPath(import.meta.url));
const frostOutputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(frostOutputDir, { recursive: true });
cpSync(join(frostRepoRoot, "game"), join(frostOutputDir, "game"), { recursive: true });
cpSync(join(frostRepoRoot, "screenshots"), join(frostOutputDir, "screenshots"), { recursive: true });

const frostDossier = buildDossier(frostOutputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(frostOutputDir, "dossier.json"), frostDossier);
console.log("Granite & Frost handed in: game, screenshots and dossier.json written");
