/**
 * Los disenos de la antiaerea (T-118), en su orden, y el que usa el juego (`ANTIAIR_LOOK`): d) el cepo, e) la flor radar y f) la jarra. Sin Phaser.
 *
 * Los tres primeros, los del pepinillo (a, b y c, en `cucumber/designs.ts`), los descarto Carmine el 30 dic 2026; solo salen en la galeria.
 */
import type { AntiairDesign } from './design';
import { FLYTRAP } from './flytrap';
import { PITCHER } from './pitcher';
import { RADAR_FLOWER } from './radarFlower';

export type AntiairLook = 'flytrap' | 'radar' | 'pitcher';
export const ANTIAIR_LOOKS: readonly AntiairLook[] = ['flytrap', 'radar', 'pitcher'];

/** El del juego: el cepo (Carmine, 31 dic 2026). */
export const ANTIAIR_LOOK: AntiairLook = 'flytrap';

export const ANTIAIR_DESIGNS: Record<AntiairLook, AntiairDesign> = { flytrap: FLYTRAP, radar: RADAR_FLOWER, pitcher: PITCHER };
