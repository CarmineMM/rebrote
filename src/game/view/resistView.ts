/**
 * La inmunidad en pantalla (T-088, IE-04): la primera vez que un enemigo resiste un efecto (evento `resisted`), un copo sale
 * contra el, se parte en dos y las mitades caen, y sube la palabra "Inmune". Una vez por enemigo: lo decide la regla
 * (`core/immunity.ts`). En Bajo queda solo la palabra. Lo que no es hielo solo lleva la palabra, hasta que un brote lo use.
 */
import type * as Phaser from 'phaser';
import type { CombatEvent } from '../core/combatEvents';
import { text } from '../../i18n';
import type { Effects, FloatTextOptions } from './effects';
import { DEPTH, perspective } from './layout';
import { FLAKE_HALVES, flakeHalfTexture } from './resistArt';
import { artInv } from './textures';

export const RESIST_LOOK = {
  /** Donde se parte el copo y de donde sale la palabra, en anchos de casilla desde el centro del cuerpo, en el suelo. */
  flake: { dx: -0.3, up: 0.46 },
  word: { up: 0.95 },
  scale: 1.05,
  popMs: 130,
  /** Lo que aguanta entero antes de partirse. */
  holdMs: 90,
  /** Cada mitad: hacia donde sale y cae (px), cuanto gira (grados) y cuanto tarda en apagarse. */
  half: { dx: 26, fall: 40, angle: 48, ms: 460 },
  shards: 5,
  text: { color: '#eef8ff', stroke: '#1f3d5c', fontSize: 30 } satisfies FloatTextOptions,
} as const;

/** Anima `event` si es de la inmunidad. Devuelve si era suyo. */
export function showResisted(scene: Phaser.Scene, fx: Effects, event: CombatEvent): boolean {
  if (event.type !== 'resisted') return false;
  const foot = perspective.toScreen(event.at);
  const cell = perspective.cellWidthAt(event.at);
  fx.floatText(text().board.immune, foot.x, foot.y - cell * RESIST_LOOK.word.up, RESIST_LOOK.text);
  // `glows` solo falta en Bajo: ahi no hay trozos de copo.
  if (event.effect === 'slow' && fx.quality.glows) breakFlake(scene, fx, foot.x + cell * RESIST_LOOK.flake.dx, foot.y - cell * RESIST_LOOK.flake.up);
  return true;
}

function breakFlake(scene: Phaser.Scene, fx: Effects, x: number, y: number): void {
  const { half, popMs, holdMs } = RESIST_LOOK;
  const scale = RESIST_LOOK.scale * artInv();
  FLAKE_HALVES.forEach((side) => {
    const way = side === 'left' ? -1 : 1;
    const image = scene.add.image(x, y, flakeHalfTexture(side)).setDepth(DEPTH.floatText - 1).setScale(scale * 0.3);
    scene.tweens.add({ targets: image, scale, duration: popMs, ease: 'Back.Out' });
    scene.tweens.add({ targets: image, x: x + way * half.dx, angle: way * half.angle, delay: popMs + holdMs, duration: half.ms, ease: 'Quad.Out' });
    scene.tweens.add({
      targets: image,
      y: y + half.fall,
      alpha: 0,
      delay: popMs + holdMs,
      duration: half.ms,
      ease: 'Quad.In',
      onStart: () => side === 'left' && fx.shards(x, y, RESIST_LOOK.shards),
      onComplete: () => image.destroy(),
    });
  });
}
