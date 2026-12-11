import { describe, expect, it } from 'vitest';
import { MAP_PATH, SUMMARY_MAX, buildCodeMap, fileHeader, headerProblems, headerSummary } from './codeMap';
import { SOURCES } from './source';

const map = Object.values(import.meta.glob<string>('/docs/mapa.md', { query: '?raw', import: 'default', eager: true }))[0] ?? '';

describe('cabecera de un archivo', () => {
  it('lee un bloque /** */ al principio, sin sus asteriscos', () => {
    expect(fileHeader('\n/**\n * Hola. Que tal.\n * Segunda linea.\n */\nimport x;')).toBe('Hola. Que tal.\nSegunda linea.');
  });
  it('lee lineas // seguidas', () => {
    expect(fileHeader('// Uno.\n// Dos.\nconst a = 1;')).toBe('Uno.\nDos.');
  });
  it('no cuenta un comentario que va despues del codigo', () => {
    expect(fileHeader("import x from 'y';\n/** Tarde. */")).toBeNull();
  });
  it('la primera frase no se corta en un punto dentro de parentesis o de codigo', () => {
    expect(headerSummary('Pinta (con `a.b`, p. ej. 1.5) la mina. Y mas.')).toBe('Pinta (con `a.b`, p. ej. 1.5) la mina.');
  });
});

describe('mapa del codigo (regla 18 de CLAUDE.md)', () => {
  it('todo archivo de src/ y scripts/ tiene cabecera, con la primera frase corta', () => {
    const { missing, tooLong } = headerProblems(SOURCES);
    expect(missing, `Sin comentario de cabecera (su primera frase dice que hace el archivo):\n  ${missing.join('\n  ')}`).toEqual([]);
    expect(tooLong, `La primera frase de la cabecera pasa de ${SUMMARY_MAX} caracteres:\n  ${tooLong.join('\n  ')}`).toEqual([]);
  });

  it(`${MAP_PATH} coincide con las cabeceras`, () => {
    expect(map === buildCodeMap(SOURCES), `${MAP_PATH} no coincide con las cabeceras: npm run mapa`).toBe(true);
  });
});
