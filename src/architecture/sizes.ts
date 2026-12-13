/**
 * Tope de tamano de los archivos (T-059, OC-06, regla 18): ninguno pasa de `MAX_LINES`, y los que ya pasaban cuando se
 * puso el tope no pueden crecer. Lo vigila `sizes.test.ts`.
 *
 * Al partir uno de la lista, su tope baja a lo que mida (o sale de la lista si ya cabe). Nunca se sube un tope: lo nuevo va
 * en un archivo nuevo, con su responsabilidad.
 */

/** Lineas que puede tener un archivo de `src/` o `scripts/`. */
export const MAX_LINES = 800;

/**
 * Los que pasaban de `MAX_LINES` el 11 dic 2026 (T-059), con lo que median despues de partir `BoardScene.ts`, `styles.css`,
 * `textures.ts` y `balance.ts`: pueden encoger, nunca crecer.
 */
export const SIZE_LIMITS: Readonly<Record<string, number>> = {
  'src/game/scenes/BoardScene.ts': 2519,
  'src/dev/greenhouseLab.css': 1724,
  'src/game/view/bugArt.ts': 1657,
  'src/game/core/combat.ts': 1641,
  'src/game/view/cinematic/leavingArt.ts': 1189,
  'src/game/view/wormView.ts': 1177,
  'src/game/view/morrisView.ts': 1014,
  'src/game/view/cinematic/refugeArt.ts': 963,
  'src/game/view/brainView.ts': 954,
  'src/game/view/brainArt.ts': 949,
  'src/game/view/bugView.ts': 896,
  'src/game/core/combat.test.ts': 898,
  'src/dev/bossLabScenes.ts': 880,
  'src/game/view/cinematic/herArt.ts': 862,
  'src/App.tsx': 801,
};

/**
 * Los que crecen por fuerza con cada task y no tienen tope, con el porque. Son listas de datos que se leen con grep, no
 * de arriba abajo.
 */
export const SIZE_EXEMPT: Readonly<Record<string, string>> = {
  'src/i18n/es.ts': 'Diccionario: cada texto nuevo del juego va aqui (regla 6). Si molesta, se parte por pantallas en src/i18n/es/.',
  'src/i18n/en.ts': 'Diccionario en ingles: las mismas claves que es.ts.',
  'scripts/audio/manifest.ts': 'Fuente de cada sonido y pista: cada sonido nuevo lleva su entrada (regla 10).',
};
