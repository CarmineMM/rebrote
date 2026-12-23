/**
 * El cielo de un escenario (T-097): el del dia de siempre (`TEX.sky`) o el de la luz que traiga su paisaje (`LandscapeSky`),
 * como el amanecer de la ciudad. Lo pide `createAmbience` al montar el decorado, igual que el terreno (`registerLand`).
 *
 * Va en su propia textura, con los colores ya dentro: cambiar de luz no pinta nada de mas en cada fotograma. Como mucho hay
 * uno aparte del de siempre: al pedir uno se suelta el de otra luz.
 */
import type * as Phaser from 'phaser';
import type { Ctx } from './canvasKit';
import type { LandscapeDesign } from './landscapes/design';
import { SKY_HEIGHT } from './landscapes/landKit';
import { WORLD } from './layout';
import { paintSky } from './sceneryArt';
import { TEX, paintArt } from './textures';

/** Resolucion maxima de estos cielos: son un degradado y no se nota, y subir a la GPU otra textura del tamano del mundo si (35 ms en Ultra). */
const SKY_MAX_SCALE = 1;

/** Clave de la textura del cielo de un paisaje: la de siempre si no trae luz propia. */
export const skyTexture = (landscape: LandscapeDesign): string => (landscape.sky ? `${TEX.sky}~${landscape.sky.id}` : TEX.sky);

/** Pinta el cielo del paisaje la primera vez que se pide y suelta el de otra luz. Devuelve su clave. */
export function registerSky(scene: Phaser.Scene, landscape: LandscapeDesign): string {
  const key = skyTexture(landscape);
  for (const other of scene.textures.getTextureKeys()) if (other.startsWith(`${TEX.sky}~`) && other !== key) scene.textures.remove(other);
  const { sky } = landscape;
  if (sky) {
    const paint = (ctx: Ctx) => {
      ctx.translate(-WORLD.left, -WORLD.top);
      paintSky(ctx, sky.stops);
    };
    paintArt(scene, key, WORLD.width, SKY_HEIGHT - WORLD.top, paint, SKY_MAX_SCALE);
  }
  return key;
}
