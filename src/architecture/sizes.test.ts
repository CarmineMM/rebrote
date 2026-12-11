import { describe, expect, it } from 'vitest';
import { MAX_LINES, SIZE_EXEMPT, SIZE_LIMITS } from './sizes';
import { SOURCES, lineCount } from './source';

/** El tope de tamano de los archivos (regla 18 de `CLAUDE.md`, T-059, OC-06). */
describe('tope de tamano de los archivos', () => {
  const sizes = Object.entries(SOURCES).map(([path, text]) => ({ path, lines: lineCount(text) }));

  it(`ningun archivo nuevo pasa de ${MAX_LINES} lineas`, () => {
    const offenders = sizes
      .filter(({ path, lines }) => lines > MAX_LINES && !(path in SIZE_LIMITS) && !(path in SIZE_EXEMPT))
      .map(({ path, lines }) => `${path}: ${lines} lineas`);
    expect(offenders, `Regla 18 de CLAUDE.md: un archivo no pasa de ${MAX_LINES} lineas; se parte por responsabilidad (src/architecture/sizes.ts).\n  ${offenders.join('\n  ')}`).toEqual([]);
  });

  it('los que ya pasaban no crecen', () => {
    const offenders = sizes
      .filter(({ path, lines }) => path in SIZE_LIMITS && lines > SIZE_LIMITS[path])
      .map(({ path, lines }) => `${path}: ${lines} lineas, su tope es ${SIZE_LIMITS[path]}`);
    expect(offenders, `Regla 18 de CLAUDE.md: lo nuevo va en un archivo nuevo, no se sube el tope (src/architecture/sizes.ts).\n  ${offenders.join('\n  ')}`).toEqual([]);
  });

  it('la lista de topes no tiene archivos que ya no existen o que ya caben', () => {
    const known = new Map(sizes.map(({ path, lines }) => [path, lines]));
    const stale = Object.keys(SIZE_LIMITS)
      .filter((path) => !known.has(path) || (known.get(path) ?? 0) <= MAX_LINES)
      .map((path) => (known.has(path) ? `${path} ya cabe: quitalo de SIZE_LIMITS` : `${path} ya no existe: quitalo de SIZE_LIMITS`));
    const gone = Object.keys(SIZE_EXEMPT).filter((path) => !known.has(path));
    expect([...stale, ...gone]).toEqual([]);
  });
});
