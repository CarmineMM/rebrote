/**
 * Mapa del codigo (T-059, ADR-0029): una linea por archivo de `src/` y `scripts/`, sacada del comentario de cabecera de
 * cada uno. Funciones puras sin Node ni navegador: las usan el comando que escribe `docs/mapa.md` (`npm run mapa`,
 * `scripts/map/build.ts`) y el test que avisa si el mapa no coincide o si falta una cabecera.
 *
 * La cabecera es el comentario con el que empieza el archivo (`/** ... *\/`, `/* ... *\/` o lineas `//`), antes de los
 * imports. Su primera frase es la linea del mapa: que diga que hace el archivo, en menos de `SUMMARY_MAX` caracteres. El
 * resto de la cabecera es para quien abre el archivo.
 */

/** Largo maximo de la primera frase de una cabecera, la que sale en el mapa. */
export const SUMMARY_MAX = 240;

/** Carpetas que recorre el mapa. */
export const MAP_ROOTS = ['src', 'scripts'] as const;

/** Donde se escribe el mapa. */
export const MAP_PATH = 'docs/mapa.md';

/** ¿Sale este archivo en el mapa? Codigo y estilos; los tests van junto a su archivo y las declaraciones no cuentan. */
export function inMap(path: string): boolean {
  return /\.(ts|tsx|css)$/.test(path) && !/\.test\.tsx?$/.test(path) && !path.endsWith('.d.ts');
}

/** El comentario con el que empieza el archivo, sin sus marcas y con los saltos de linea de dentro; null si no empieza por uno. */
export function fileHeader(source: string): string | null {
  const text = source.replace(/^﻿/, '').replace(/^\s+/, '');
  if (text.startsWith('/*')) {
    const end = text.indexOf('*/');
    if (end < 0) return null;
    const body = text
      .slice(2, end)
      .replace(/^\*/, '')
      .split('\n')
      .map((line) => line.replace(/^\s*\*? ?/, '').trimEnd())
      .join('\n')
      .trim();
    return body || null;
  }
  if (text.startsWith('//')) {
    const lines: string[] = [];
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('//')) break;
      lines.push(trimmed.replace(/^\/\/\s?/, ''));
    }
    const body = lines.join('\n').trim();
    return body || null;
  }
  return null;
}

/**
 * Primera frase de una cabecera, en una linea: hasta el primer punto seguido de espacio o del final que no este dentro de
 * comillas invertidas ni de un parentesis. Sin punto, el primer parrafo entero.
 */
export function headerSummary(header: string): string {
  const paragraph = header.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim();
  let depth = 0;
  let code = false;
  for (let i = 0; i < paragraph.length; i++) {
    const c = paragraph[i];
    if (c === '`') code = !code;
    if (code) continue;
    if (c === '(') depth++;
    if (c === ')') depth = Math.max(0, depth - 1);
    if (c === '.' && depth === 0 && (i === paragraph.length - 1 || paragraph[i + 1] === ' ')) return paragraph.slice(0, i + 1);
  }
  return paragraph;
}

/** Lo que falla en las cabeceras: archivos sin ella y archivos con la primera frase demasiado larga. */
export function headerProblems(files: Readonly<Record<string, string>>): { missing: string[]; tooLong: string[] } {
  const missing: string[] = [];
  const tooLong: string[] = [];
  for (const path of Object.keys(files).filter(inMap).sort()) {
    const header = fileHeader(files[path]);
    if (header === null) missing.push(path);
    else if (headerSummary(header).length > SUMMARY_MAX) tooLong.push(path);
  }
  return { missing, tooLong };
}

/** El texto de `docs/mapa.md` a partir de los archivos (ruta desde la raiz del repo, sin `/` delante, y su contenido). */
export function buildCodeMap(files: Readonly<Record<string, string>>): string {
  const byFolder = new Map<string, string[]>();
  for (const path of Object.keys(files).filter(inMap).sort()) {
    const slash = path.lastIndexOf('/');
    const folder = path.slice(0, slash + 1);
    const header = fileHeader(files[path]);
    const summary = header === null ? '(sin cabecera)' : headerSummary(header);
    const lines = byFolder.get(folder) ?? [];
    lines.push(`- \`${path.slice(slash + 1)}\`: ${summary}`);
    byFolder.set(folder, lines);
  }
  const sections = [...byFolder.entries()].map(([folder, lines]) => `## ${folder}\n\n${lines.join('\n')}\n`);
  return [
    '# Mapa del código',
    '',
    'Una línea por archivo de `src/` y `scripts/`: la primera frase de su comentario de cabecera. Lo escribe `npm run mapa` (T-059, ADR-0029) y no se edita a mano: si un archivo cambia de función, se cambia su cabecera y se vuelve a generar. Un test avisa si no coincide.',
    '',
    'Para buscar, mejor con grep: `grep -n "medalla" docs/mapa.md`. Lo que no es código (páginas de desarrollo, `public/`) está en `docs/guias/desarrollo.md`.',
    '',
    ...sections,
  ].join('\n');
}
