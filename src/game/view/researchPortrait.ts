/**
 * Las fotos de las hojas pasivas de la mesa de investigacion (T-105, `researchPortraits`) y la del Tirachinas. Son la planta que queda
 * al fusionar (dos canones) y al infundir (de fuego), y el Tirachinas con las mejoras del jugador (T-113), recortados sobre transparente con
 * las texturas del juego. React solo las ensena (regla 3).
 */
import type * as Phaser from 'phaser';
import type { CannonCount, ElementType } from '../core/plants';
import type { Upgrades } from '../core/workshop';
import type { ResearchArt } from '../EventBus';
import { portraitUrl } from './portrait';
import { slingshotLook } from './slingshotArt';
import { registerSlingshotPhoto } from './slingshotTextures';

export function researchPortraits(scene: Phaser.Scene, upgrades: Upgrades): ResearchArt {
  const shooter = (cannons: CannonCount, element: ElementType | null) => portraitUrl(scene, { kind: 'shooter', cannons, element, level: 1 }, { backdrop: false });
  const look = slingshotLook(upgrades);
  registerSlingshotPhoto(scene, look);
  return { fuse: shooter(2, null), infuse: shooter(1, 'fire'), slingshot: portraitUrl(scene, { kind: 'slingshot', element: null, look }, { backdrop: false }) };
}
