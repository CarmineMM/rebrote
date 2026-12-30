/**
 * Las fotos de las hojas pasivas de la mesa de investigacion (T-105, `researchPortraits`) y la del Tirachinas. Son la planta que queda
 * al fusionar (dos canones) y al infundir (de fuego), la disparadora y la ballesta de las de vida (T-128), y el Tirachinas con las mejoras del jugador (T-113), recortados sobre transparente con
 * las texturas del juego. React solo las ensena (regla 3).
 */
import type * as Phaser from 'phaser';
import type { CannonCount, ElementType } from '../core/plants';
import { hasUpgrades, type Upgrades } from '../core/workshop';
import type { ResearchArt } from '../EventBus';
import { crossbowLook } from './crossbowArt';
import { portraitUrl } from './portrait';
import { slingshotLook } from './slingshotArt';
import { registerCucumberPhoto } from './cucumber/textures';
import { registerSlingshotPhoto } from './slingshotTextures';
import { registerUmbrellaPhoto } from './umbrella/textures';
import { registerCrossbowTextures } from './textures';

export function researchPortraits(scene: Phaser.Scene, upgrades: Upgrades): ResearchArt {
  const shooter = (cannons: CannonCount, element: ElementType | null) => portraitUrl(scene, { kind: 'shooter', cannons, element, level: 1 }, { backdrop: false });
  const look = slingshotLook(upgrades);
  registerSlingshotPhoto(scene, look);
  const crossbow = crossbowLook(upgrades);
  registerCrossbowTextures(scene, crossbow);
  registerCucumberPhoto(scene);
  registerUmbrellaPhoto(scene);
  return {
    fuse: shooter(2, null),
    infuse: shooter(1, 'fire'),
    plantHp: shooter(1, null),
    gadgetHp: portraitUrl(scene, hasUpgrades(upgrades) ? { kind: 'crossbow', look: crossbow } : { kind: 'crossbow' }, { backdrop: false }),
    antiair: portraitUrl(scene, { kind: 'antiair' }, { backdrop: false }),
    umbrella: portraitUrl(scene, { kind: 'umbrella' }, { backdrop: false }),
    slingshot: portraitUrl(scene, { kind: 'slingshot', element: null, look }, { backdrop: false }),
  };
}
