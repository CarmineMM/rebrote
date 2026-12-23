/**
 * Que propuesta de T-091 es cada tropa de la ciudad que ya esta en el juego (`CITY_KIND_DESIGN`, T-098): Capper, Lid y Sprayer,
 * las que eligio Carmine el 23 dic 2026. Las pinta `CityTroopView`. La que dispara de lejos entra con el brote 11.
 */
import type { EnemyKind } from '../../core/combat';
import { ARMORED_DESIGNS } from './armoredArt';
import { COMMON_DESIGNS } from './commonArt';
import type { CityDesignId, CityTroopDesign } from './design';
import { SPRAYER_DESIGNS } from './sprayerArt';

export const CITY_KINDS = ['capper', 'lid', 'sprayer'] as const satisfies readonly EnemyKind[];
export type CityKind = (typeof CITY_KINDS)[number];

export function isCityKind(kind: EnemyKind): kind is CityKind {
  return (CITY_KINDS as readonly EnemyKind[]).includes(kind);
}

function pick(designs: readonly CityTroopDesign[], id: CityDesignId): CityTroopDesign {
  const design = designs.find((d) => d.id === id);
  if (!design) throw new Error(`No hay tropa de la ciudad ${id}`);
  return design;
}

export const CITY_KIND_DESIGN: Readonly<Record<CityKind, CityTroopDesign>> = {
  capper: pick(COMMON_DESIGNS, 'capAnt'),
  lid: pick(ARMORED_DESIGNS, 'lidShell'),
  sprayer: pick(SPRAYER_DESIGNS, 'pumpSpider'),
};

/** Las que pinta el juego, para registrar solo sus texturas. */
export const GAME_CITY_DESIGNS: readonly CityTroopDesign[] = CITY_KINDS.map((kind) => CITY_KIND_DESIGN[kind]);
