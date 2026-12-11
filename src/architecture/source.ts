/**
 * El codigo del repo como texto, para los tests de `src/architecture/` (T-059): cada archivo de `src/` y `scripts/` por su
 * ruta desde la raiz (sin `/` delante). Lo lee Vite al pasar los tests (`import.meta.glob`), sin Node.
 *
 * Tambien las utilidades que comparten esos tests: quitar los comentarios y sacar los imports de un archivo.
 */

import ownText from './source.ts?raw';

const raw = import.meta.glob<string>(['/src/**/*.{ts,tsx,css}', '/scripts/**/*.ts'], { query: '?raw', import: 'default', eager: true });

/** Todos los archivos de codigo y estilos, por ruta (`src/game/core/combat.ts`). El glob no se ve a si mismo: este va aparte. */
export const SOURCES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(raw).map(([path, text]) => [path.replace(/^\//, ''), text])),
  'src/architecture/source.ts': ownText,
};

/** ¿Es un test? */
export const isTest = (path: string): boolean => /\.test\.tsx?$/.test(path);

/**
 * El texto sin comentarios (`/* *\/` y `//` al principio de linea o tras un espacio), para que una palabra en un comentario
 * no cuente como uso. No entiende de cadenas: basta para buscar nombres de API.
 */
export function stripComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}()])\/\/.*$/gm, '$1');
}

/** Lo que importa un archivo: el texto entre comillas de cada `import ... from '...'`, `import '...'` y `import('...')`. */
export function importsOf(text: string): string[] {
  const found: string[] = [];
  const code = stripComments(text);
  for (const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)) found.push(match[1]);
  return found;
}

/** La ruta de un import relativo resuelta desde el archivo `from` (sin extension); los paquetes, tal cual. */
export function resolveImport(from: string, specifier: string): string {
  if (!specifier.startsWith('.')) return specifier;
  const parts = from.split('/').slice(0, -1);
  for (const piece of specifier.split('/')) {
    if (piece === '..') parts.pop();
    else if (piece !== '.') parts.push(piece);
  }
  return parts.join('/').replace(/\.(tsx?|css)$/, '');
}

/** Lineas de un archivo, como las cuenta `wc -l`. */
export const lineCount = (text: string): number => text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
