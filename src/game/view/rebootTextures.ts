/**
 * Texturas del reinicio (T-100): la sombra de Sasser, sus farolillos, el simbolo de "en espera", el aro de quien ya se levanto y la silueta
 * tumbada de cada tropa. Las pinta la escena al crearse, solo en un brote con reinicios (`RebootStage`).
 *
 * La silueta (`fallenTexture`) sale de las piezas de la foto de la tropa (`piecesFor`), aplastadas y rellenas de un solo color, con su
 * borde: sirve para cualquiera del juego sin dibujarla, y se reconoce quien es.
 */
import type * as Phaser from 'phaser';
import type { EnemyKind } from '../core/combat';
import { drawPiece, piecesFor } from './portrait';
import { FALLEN, REBOOT_INK, REBOOT_SIZE, paintLantern, paintRisenRing, paintSasserShade, paintStandby } from './rebootArt';
import { REBOOT_TEX } from './rebootPortrait';
import { paintArt } from './textures';

/** Llamar despues de registrar las de las tropas, de las que salen las siluetas. */
export function registerRebootTextures(scene: Phaser.Scene, kinds: readonly EnemyKind[]): void {
  const { shade, lantern, standby, ring, fallen } = REBOOT_SIZE;
  paintArt(scene, REBOOT_TEX.shade, shade.width, shade.height, paintSasserShade);
  for (const lit of [true, false]) paintArt(scene, REBOOT_TEX.lantern(lit), lantern.width, lantern.height, (ctx) => paintLantern(ctx, lit));
  for (const spent of [true, false]) paintArt(scene, REBOOT_TEX.standby(spent), standby.width, standby.height, (ctx) => paintStandby(ctx, spent));
  paintArt(scene, REBOOT_TEX.ring, ring.width, ring.height, paintRisenRing);
  for (const kind of new Set(kinds)) paintArt(scene, REBOOT_TEX.fallen(kind), fallen.width, fallen.height, (ctx) => paintFallen(scene, ctx, kind));
}

/** La tropa en un solo color, tumbada: primero su borde (la misma forma, corrida alrededor) y encima el relleno. */
function paintFallen(scene: Phaser.Scene, ctx: CanvasRenderingContext2D, kind: EnemyKind): void {
  const { width, height, cx, cy } = REBOOT_SIZE.fallen;
  const shape = (color: string): HTMLCanvasElement => {
    const canvas = document.createElement('canvas');
    // Al doble, para que el borde no se vea dentado en Ultra.
    canvas.width = width * 2;
    canvas.height = height * 2;
    const on = canvas.getContext('2d') as CanvasRenderingContext2D;
    on.scale(2, 2);
    const pieces = piecesFor({ kind: 'enemy', enemy: kind, level: 1, enraged: false, hasted: false });
    on.save();
    on.translate(cx, cy);
    on.scale(1, FALLEN.squash);
    // Tumbada y centrada: la mitad de su alto, por delante del centro.
    on.translate(0, 62);
    for (const piece of pieces) drawPiece(on, scene, piece);
    on.restore();
    on.globalAlpha = 1;
    on.globalCompositeOperation = 'source-in';
    on.fillStyle = color;
    on.fillRect(0, 0, width, height);
    return canvas;
  };
  const steps = 20;
  const ring = (image: HTMLCanvasElement, radius: number) => {
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      ctx.drawImage(image, Math.cos(angle) * radius, Math.sin(angle) * radius, width, height);
    }
  };
  ring(shape('#1a1230'), FALLEN.edge + 3);
  ring(shape(REBOOT_INK.edge), FALLEN.edge);
  ctx.drawImage(shape(REBOOT_INK.fill), 0, 0, width, height);
}
