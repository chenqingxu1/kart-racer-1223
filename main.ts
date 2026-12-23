// Paper Lantern Grand Prix — entry point (Node 22+).
// Playable game: game/index.html (offline, zero network requests).
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts   (or: node main.ts out)
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

export const RACE = {
  title: 'Paper Lantern Grand Prix',
  laps: 3,
  rivals: 7,
  features: ['drift boost', 'item boxes', 'shield', 'cones', 'rubber-band rivals',
    'lap timing', 'progress bar', 'pause', 'persistent best total'],
} as const;

export function validateRace(): string[] {
  const problems: string[] = [];
  if (RACE.laps !== 3) problems.push(`expected 3 laps, found ${RACE.laps}`);
  if (RACE.rivals !== 7) problems.push(`expected 7 rivals, found ${RACE.rivals}`);
  if (!existsSync('game/index.html')) problems.push('game/index.html missing');
  return problems;
}

function main(argv: string[]): number {
  const problems = validateRace();
  if (problems.length) { problems.forEach((p) => console.error(p)); return 1; }
  console.log(`${RACE.title}: ${RACE.laps} laps, ${RACE.rivals} rivals, self-check passed`);
  const outDir = argv[2] || process.env.MAKEFUN_OUTPUT_DIR;
  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    if (!existsSync(join(outDir, 'game'))) cpSync('game', join(outDir, 'game'), { recursive: true });
    if (!existsSync(join(outDir, 'screenshots')) && existsSync('screenshots'))
      cpSync('screenshots', join(outDir, 'screenshots'), { recursive: true });
    const dossier = buildDossier(outDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
    });
    writeFileSync(join(outDir, 'dossier.json'), dossier);
    console.log(`dossier written to ${join(outDir, 'dossier.json')}`);
  }
  return 0;
}

if (/main\.ts$/.test(process.argv[1] ?? '')) process.exitCode = main(process.argv);
