/**
 * Las tres propuestas de Dropper (T-117, DR-03) en el orden de sus letras y cual usa el juego (`DROPPER_DESIGN`). Las ensena la
 * galeria `/proposals/bichos.html`; el juego solo pinta la elegida (`GAME_FLYERS`).
 */
import { ENEMIES } from '../../config/balance';
import type { EnemyKind } from '../../core/combat';
import { BUMBLEBEE } from './bumblebeeArt';
import type { FlyerDesign, FlyerDesignId } from './design';
import { DRAGONFLY } from './dragonflyArt';
import { MOTH_DESIGN } from './mothArt';

export const FLYER_DESIGNS: readonly FlyerDesign[] = [MOTH_DESIGN, DRAGONFLY, BUMBLEBEE];

/** La que eligio Carmine el 29 dic 2026: la B, la libelula con su saco de tuercas (antes, ese dia, la C). */
export const DROPPER_DESIGN: FlyerDesignId = 'dragonfly';

export function flyerDesign(id: FlyerDesignId): FlyerDesign {
  const design = FLYER_DESIGNS.find((d) => d.id === id);
  if (!design) throw new Error(`No hay una propuesta de las que vuelan con el id ${id}`);
  return design;
}

/** Las tropas que se pintan con `FlyerView`: las que vuelan y sueltan cosas. */
export type FlyerKind = { [K in EnemyKind]: (typeof ENEMIES)[K] extends { readonly attack: 'drop' } ? K : never }[EnemyKind];

export const FLYER_KIND_DESIGN: Readonly<Record<FlyerKind, FlyerDesign>> = { dropper: flyerDesign(DROPPER_DESIGN) };

export const isFlyerKind = (kind: EnemyKind): kind is FlyerKind => kind in FLYER_KIND_DESIGN;

export const GAME_FLYERS: readonly FlyerDesign[] = Object.values(FLYER_KIND_DESIGN);
