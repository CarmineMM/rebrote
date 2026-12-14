/**
 * Claves de los tres injertos (T-071, IJ-01): a) regadera, b) tuberia y c) carcasa. Son las mismas que las `id` de sus
 * disparadoras (`shooters/wateringCan.ts`, `pipes.ts` y `casing.ts`), para pintar sus minas y sus muros.
 */
export type GraftId = 'can' | 'pipes' | 'casing';

export const GRAFT_IDS: readonly GraftId[] = ['can', 'pipes', 'casing'];
