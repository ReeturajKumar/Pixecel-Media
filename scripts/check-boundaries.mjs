// Enforces the brief's dependency rule without pulling in an ESLint import
// plugin: core imports nothing from this repo, react imports core only,
// ui imports nothing from this repo, app imports react and ui only.
// Run via `npm run check:boundaries` — wired into `npm run build` so a
// violation fails CI, not just a linter warning.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '..', 'src');

const ZONES = ['core', 'react', 'ui', 'app'];

const ALLOWED = {
  core: [],
  react: ['core'],
  ui: [],
  app: ['react', 'ui'],
};

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else if (/\.(ts|tsx)$/.test(entry)) files.push(full);
  }
  return files;
}

function zoneOf(absPath) {
  const rel = path.relative(SRC, absPath);
  const top = rel.split(path.sep)[0];
  return ZONES.includes(top) ? top : null;
}

// Matches `from '...'`, `import '...'`, and dynamic `import('...')`.
const IMPORT_RE = /(?:from\s+|import\s*\(\s*)['"](.+?)['"]/g;

let violations = [];

for (const zone of ZONES) {
  const dir = path.join(SRC, zone);
  let files;
  try {
    files = walk(dir);
  } catch {
    continue; // zone folder doesn't exist yet
  }

  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    let match;
    while ((match = IMPORT_RE.exec(source))) {
      const specifier = match[1];
      if (!specifier.startsWith('.')) continue; // skip package imports (react, etc.)
      const resolved = path.resolve(path.dirname(file), specifier);
      const targetZone = zoneOf(resolved);
      if (!targetZone || targetZone === zone) continue;
      if (!ALLOWED[zone].includes(targetZone)) {
        violations.push(
          `${path.relative(SRC, file)}  (zone: ${zone})  imports "${specifier}"  ->  zone: ${targetZone}`
        );
      }
    }
  }
}

if (violations.length > 0) {
  console.error('\n✗ Dependency boundary violations:\n');
  violations.forEach((v) => console.error('  - ' + v));
  console.error(
    `\n${violations.length} violation(s). Allowed edges: react -> core, app -> react, app -> ui. ` +
      'core and ui must not import from anywhere else in src/.\n'
  );
  process.exit(1);
}

console.log(
  '✓ Dependency boundaries OK — core and ui are independent, react imports core only, app imports react/ui only.'
);
