/**
 * Arte de la inmunidad (T-088, IE-04): el copo que se parte contra una tropa a la que el hielo no frena, en dos mitades con el
 * borde roto en zigzag. Pintado con Canvas 2D, sin Phaser, en medidas de diseño; lo anima `resistView.ts`.
 */
import { paintSnowflake } from './plantArt';

type Ctx = CanvasRenderingContext2D;
type Paint = (key: string, width: number, height: number, painter: (ctx: Ctx, w: number, h: number) => void) => void;

export type FlakeHalf = 'left' | 'right';
export const FLAKE_HALVES: readonly FlakeHalf[] = ['left', 'right'];

/** El copo entero: cada mitad ocupa el mismo lienzo, y juntas y sin girar lo dibujan completo. */
export const BROKEN_FLAKE_SIZE = 64;

export const flakeHalfTexture = (half: FlakeHalf): string => `fx-flake-${half}`;

/** La grieta, de arriba abajo, en partes del lienzo. */
const CRACK: ReadonlyArray<readonly [number, number]> = [
  [0.56, 0],
  [0.44, 0.2],
  [0.58, 0.36],
  [0.42, 0.54],
  [0.57, 0.7],
  [0.45, 0.86],
  [0.54, 1],
];

/** Una mitad del copo: lo que queda a su lado de la grieta. */
export function paintFlakeHalf(ctx: Ctx, w: number, h: number, half: FlakeHalf): void {
  const edge = half === 'left' ? 0 : w;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(edge, 0);
  for (const [x, y] of CRACK) ctx.lineTo(x * w, y * h);
  ctx.lineTo(edge, h);
  ctx.closePath();
  ctx.clip();
  paintSnowflake(ctx, w, h);
  ctx.restore();
}

/** Las dos mitades, con la escala de arte de `registerTextures`. */
export function registerResistTextures(paint: Paint): void {
  for (const half of FLAKE_HALVES) paint(flakeHalfTexture(half), BROKEN_FLAKE_SIZE, BROKEN_FLAKE_SIZE, (ctx, w, h) => paintFlakeHalf(ctx, w, h, half));
}
