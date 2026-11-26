// Hearth Budget — hand-in program for the make.fun household budget site bounty.
//
// This program takes the static site in app/ and the screenshots in
// screenshots/ from this repository and hands them in as one entry: it copies
// both folders into the output directory and writes dossier.json there using
// buildDossier from the kit's vendored library. It runs on Node 22 with only
// the standard library, and it produces identical bytes on every run over
// the same repository contents.

import { buildDossier } from "./vendor/makefun-frontend.ts";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The repository root is the folder holding this file. The grader mounts it
// read-only as /bot and gives this program a writable /output; outside the
// grader, MAKEFUN_OUTPUT_DIR takes the place of /output.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The grader mounts the output directory, so create it only when it is not
// there yet, and never remove anything inside it.
if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

// Hand in the site and its screenshots exactly as they sit in the repo.
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

// Build the dossier the judge reads: the site's source text (capped at
// 160 KiB), the screenshots, and this bounty's app limits (at most 993
// entries and 16 MiB under app/, at most 4 screenshots of 256 KiB each).
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(outDir, "dossier.json"), dossier);

// A hand-in is three things — site, screenshots, dossier — so confirm each
// one landed before calling the run a success.
const handedIn = [
  join(outDir, "app", "index.html"),
  join(outDir, "screenshots", "1-dashboard.jpg"),
  join(outDir, "dossier.json"),
];
for (const file of handedIn) {
  if (!existsSync(file)) {
    throw new Error(`hand-in incomplete: ${file} is missing`);
  }
  if (statSync(file).size === 0) {
    throw new Error(`hand-in incomplete: ${file} is empty`);
  }
}

function countFiles(dir) {
  // Count every file handed in under a directory, for the run summary.
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

console.log(`Hearth Budget handed in to ${outDir}`);
console.log(`dossier.json: ${dossier.length} bytes`);
console.log(
  `${countFiles(join(outDir, "app"))} app files and ` +
  `${countFiles(join(outDir, "screenshots"))} screenshots handed in`
);
