// EMBERWILD — the hand-in program for make.fun's best survival game bounty
// (Node 22, standard library only). The game itself is the game/ folder
// beside this file: plain static files a desktop browser plays offline.
// This program copies game/ and screenshots/ into the output directory and
// writes dossier.json there with the vendored make.fun library — the exact
// bytes the gate will rebuild and compare against.
//
// Play it locally with `node serve.ts` (http://localhost:8080).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces, handed to the dossier builder so an entry
// the scorer would refuse fails here first, where its maker can read why.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** A short local pre-flight: counts and sizes the dossier cares about. */
function preflight(): string[] {
  const problems: string[] = [];
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} files (needs 3 or 4)`);
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > caps.screenshots.max_bytes) problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
    }
  }
  if (!existsSync(join(here, 'game', 'index.html'))) problems.push('game/index.html is missing');
  return problems;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const problems = preflight();
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
  console.log(`emberwild: handed in game/ (${gameFiles} entries) and screenshots/; dossier.json is ${dossier.length} bytes`);
  if (problems.length > 0) {
    console.error(`emberwild: warnings: ${problems.join('; ')}`);
  }
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`emberwild: the dossier builder refused this entry: ${err.message}`);
    for (const problem of problems) console.error(`emberwild: also: ${problem}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
