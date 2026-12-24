/**
 * Las fotos de las hojas pasivas de la mesa de investigacion (T-105, `researchPortraits`): la planta que queda al fusionar (dos
 * canones) y al infundir (de fuego), recortadas sobre transparente con las texturas del juego. React solo las ensena (regla 3).
 */
import type * as Phaser from 'phaser';
import type { CannonCount, ElementType } from '../core/plants';
import type { ResearchArt } from '../EventBus';
import { portraitUrl } from './portrait';

export function researchPortraits(scene: Phaser.Scene): ResearchArt {
  const shooter = (cannons: CannonCount, element: ElementType | null) => portraitUrl(scene, { kind: 'shooter', cannons, element, level: 1 }, { backdrop: false });
  return { fuse: shooter(2, null), infuse: shooter(1, 'fire') };
}
