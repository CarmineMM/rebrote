/**
 * Escribe `docs/mapa.md`, el mapa del codigo (T-059, ADR-0029): `npm run mapa`. Con `--check` no escribe nada: lista los
 * archivos sin cabecera o con la primera frase demasiado larga y sale con error si el mapa no coincide.
 *
 * Las reglas (que es una cabecera, que frase sale en el mapa) estan en `src/architecture/codeMap.ts`, que tambien usa el
 * test que vigila el mapa.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { MAP_PATH, MAP_ROOTS, buildCodeMap, headerProblems, inMap } from '../../src/architecture/codeMap.ts';

const root = join(import.meta.dirname, '..', '..');

function walk(dir: string, files: Record<string, string>): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else {
      const path = relative(root, full).split(sep).join('/');
      if (inMap(path)) files[path] = readFileSync(full, 'utf8');
    }
  }
}

const files: Record<string, string> = {};
for (const folder of MAP_ROOTS) walk(join(root, folder), files);

const { missing, tooLong } = headerProblems(files);
const map = buildCodeMap(files);
const target = join(root, MAP_PATH);
let current = '';
try {
  current = readFileSync(target, 'utf8');
} catch {
  // Aun no existe.
}

if (process.argv.includes('--check')) {
  for (const path of missing) console.log(`sin cabecera: ${path}`);
  for (const path of tooLong) console.log(`primera frase demasiado larga: ${path}`);
  const stale = current !== map;
  if (stale) console.log(`${MAP_PATH} no coincide: npm run mapa`);
  process.exit(missing.length || tooLong.length || stale ? 1 : 0);
}

writeFileSync(target, map);
console.log(`${MAP_PATH}: ${Object.keys(files).length} archivos${missing.length ? `, ${missing.length} sin cabecera` : ''}${tooLong.length ? `, ${tooLong.length} con la frase larga` : ''}`);
