// Friday Radar — the hand-in program for black-friday-deal-finder-01.
//
// The site itself is the app/ folder next to this file: plain static files
// (index.html, style.css, three small ES modules, the deals in data.js) with
// no build step, so any static server can host it. Nothing the site runs,
// styles or shows loads over the network; each deal only links out to its
// store. The screenshots in screenshots/ are real renders of that site
// (desktop board, new-lows filter, one deal, phone).
//
// This program's only job is to hand the entry in: copy app/ and
// screenshots/ into the output directory the grader reads (/output, or
// MAKEFUN_OUTPUT_DIR outside the grader), then write /output/dossier.json
// with the vendored make.fun library. vendor/makefun-frontend.ts is the
// kit's copy, unchanged: the scorer rebuilds the dossier with its own copy
// and requires the two to match byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site while building it with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier library refuses an entry past the gate's caps, so check the
// obvious ones up front and fail loudly instead of handing in a broken entry.
const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(join(appDir, 'index.html'))) {
  throw new Error('app/index.html is missing: the site has no entry page');
}
const shotFiles = existsSync(shotsDir) ? readdirSync(shotsDir).filter((f) => !f.startsWith('.')) : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
}
for (const shot of shotFiles) {
  if (statSync(join(shotsDir, shot)).size > 262144) {
    throw new Error(`screenshots/${shot} is over the 256 KiB cap`);
  }
}

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (shotFiles.length > 0) cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// Same caps the sealed scorer enforces (reference/gate.json): the dossier
// text is capped at 160 KiB, at most 4 screenshots of 256 KiB, app/ at most
// 993 files and 16 MiB. Only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Friday Radar handed in: ${shotFiles.length} screenshots, dossier written to ${join(outDir, 'dossier.json')}`);
