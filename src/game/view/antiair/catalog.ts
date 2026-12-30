/**
 * Las propuestas nuevas de la antiaerea (T-118, 30 dic 2026), en su orden: d) el cepo, e) la flor radar y f) la jarra. Sin Phaser.
 *
 * A Carmine no le gusto ninguna de las tres del pepinillo (a, b y c, en `cucumber/designs.ts`). El juego sigue con la a) hasta que elija.
 */
import type { AntiairDesign } from './design';
import { FLYTRAP } from './flytrap';
import { PITCHER } from './pitcher';
import { RADAR_FLOWER } from './radarFlower';

export type AntiairLook = 'flytrap' | 'radar' | 'pitcher';
export const ANTIAIR_LOOKS: readonly AntiairLook[] = ['flytrap', 'radar', 'pitcher'];

export const ANTIAIR_DESIGNS: Record<AntiairLook, AntiairDesign> = { flytrap: FLYTRAP, radar: RADAR_FLOWER, pitcher: PITCHER };
