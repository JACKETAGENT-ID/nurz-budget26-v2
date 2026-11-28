// Paycheck Planner — a household budget site that turns one paycheck into a plan.
// Built for the best-household-budget-site bounty: the entry's own app/ holds the
// planner (monthly income, fixed bills, flexible spending and savings goals, all
// stored locally in the browser), screenshots/ holds its running views, and this
// entrypoint hands both in plus a dossier.json summary for the judge.
// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { readdirSync } from 'node:fs';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// Paycheck Planner build check: the hand-in is only worth copying when the
// site entry point and at least one screenshot are actually on disk first.
const plannerEntry = join(here, 'app', 'index.html');
if (!existsSync(plannerEntry)) throw new Error('Paycheck Planner: app/index.html is missing, refusing to build an empty hand-in.');
const plannerShots = existsSync(join(here, 'screenshots')) ? readdirSync(join(here, 'screenshots')).length : 0;
if (plannerShots === 0) throw new Error('Paycheck Planner: screenshots/ holds no shots, refusing to build an unproven hand-in.');
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Paycheck Planner build summary: what the judge will find in the hand-in.
console.log(`Paycheck Planner hand-in ready: ${readdirSync(join(out, 'app')).length} app entries, ${plannerShots} screenshots, dossier.json written to ${out}`);
