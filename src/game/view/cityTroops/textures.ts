/**
 * Texturas de las tropas de la ciudad (T-091): las piezas de cada propuesta, sus disparos y el haz de la farola
 * (`CITY_TEX`). El bicho y su objeto van en claves distintas (`cityBugKeys`, `cityGearKeys`): un tinte puede tratarlos por
 * separado. `registerTextures` pinta las del juego (`GAME_CITY_DESIGNS`, T-098) y la galeria `/proposals/bichos.html`, las demas despues.
 */
import type * as Phaser from 'phaser';
import { circle, ellipse, type Ctx } from '../canvasKit';
import { stroke } from '../bugArt';
import { paintArt } from '../textures';
import { CITY_MOODS, type CityDesignId, type CityMood, type CityShot, type CityTroopDesign, type CityWear } from './design';
import { STREET, blob, shine } from './kit';
import { FUEL } from './sprayerArt';

export const CITY_TEX = {
  body: (id: CityDesignId) => `city-${id}-body`,
  head: (id: CityDesignId, mood: CityMood) => `city-${id}-head-${mood}`,
  leg: (id: CityDesignId) => `city-${id}-leg`,
  tool: (id: CityDesignId) => `city-${id}-tool`,
  gear: (id: CityDesignId, wear: CityWear) => `city-${id}-gear-${wear}`,
  shot: (shot: CityShot) => `city-shot-${shot}`,
  beam: 'city-beam',
  focus: 'city-focus',
} as const;

/** Lado del lienzo de un disparo, el haz tumbado (nace a la izquierda y se abre a la derecha) y el recuadro de enfoque. */
export const CITY_SHOT_SIZE = 72;
export const CITY_BEAM_SIZE = { width: 256, height: 128 } as const;
export const CITY_FOCUS_SIZE = 128;

const wearsOf = (design: CityTroopDesign): CityWear[] => ([0, 1, 2] as const).slice(0, design.gear.wears);

/** Las piezas del bicho. */
export function cityBugKeys(design: CityTroopDesign): string[] {
  const { id } = design;
  return [
    CITY_TEX.body(id),
    ...CITY_MOODS.map((mood) => CITY_TEX.head(id, mood)),
    ...(design.leg ? [CITY_TEX.leg(id)] : []),
    ...(design.tool ? [CITY_TEX.tool(id)] : []),
  ];
}

/** Las de su objeto de la calle, una por desgaste. */
export const cityGearKeys = (design: CityTroopDesign): string[] => wearsOf(design).map((wear) => CITY_TEX.gear(design.id, wear));

/** Bola con contorno en medio del lienzo: pintura, espuma y gasolina. */
function paintBall(ctx: Ctx, colors: readonly [string, string, string], outline: string, lumps: ReadonlyArray<readonly [number, number, number]>): void {
  for (const [x, y, r] of lumps) blob(ctx, x, y, r, r, colors, outline, 0, 3);
  for (const [x, y, r] of lumps) circle(ctx, x, y, r - 2, colors[1]);
  const [x, y, r] = lumps[0];
  shine(ctx, x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.24, -0.5, 0.9);
}

const SHOT_PAINTERS: Record<CityShot, (ctx: Ctx) => void> = {
  paint: (ctx) =>
    paintBall(ctx, ['#ffd0ea', '#ff6cb8', '#c23384'], '#6d1647', [
      [0, 0, 17],
      [15, -7, 11],
      [16, 8, 10],
      [-13, 8, 9],
    ]),
  foam: (ctx) =>
    paintBall(ctx, ['#ffffff', '#fbf7ea', '#d3cbb4'], '#5b5546', [
      [0, 0, 17],
      [14, -9, 12],
      [15, 9, 11],
      [-13, -7, 10],
      [-11, 10, 9],
    ]),
  fuel: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.quadraticCurveTo(8, -18, -8, -15);
    ctx.arc(-8, 0, 15, -Math.PI / 2, Math.PI / 2, true);
    ctx.quadraticCurveTo(8, 18, 28, 0);
    ctx.closePath();
    ctx.fillStyle = FUEL[1];
    ctx.fill();
    ctx.lineJoin = 'round';
    stroke(ctx, '#4a570c', 3.2);
    shine(ctx, -12, -6, 6, 3, -0.4, 0.95);
  },
  light: (ctx) => {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#fff2b0');
    g.addColorStop(1, 'rgba(255, 225, 120, 0)');
    circle(ctx, 0, 0, 34, g);
    ellipse(ctx, 0, 0, 17, 9, '#ffffff');
  },
  rod: (ctx) => {
    for (const [color, width] of [
      [STREET.outline, 9],
      [STREET.steel[1], 4.4],
    ] as const) {
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(28, 0);
      stroke(ctx, color, width);
    }
    circle(ctx, -27, 0, 7, STREET.outline);
    circle(ctx, -27, 0, 4.6, STREET.yellow[1]);
  },
  photo: (ctx) => {
    ctx.rotate(-0.12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-20, -16, 40, 32);
    ctx.strokeStyle = STREET.outline;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeRect(-20, -16, 40, 32);
    // En la foto sale una planta: es a quien ha pillado.
    ctx.fillStyle = '#bfe3f2';
    ctx.fillRect(-15, -11, 30, 19);
    circle(ctx, 0, 2, 6.5, '#57b84a');
    ellipse(ctx, -4, -6, 5, 2.6, '#7bd45f', 0.6);
    ellipse(ctx, 5, -6, 5, 2.6, '#7bd45f', -0.6);
  },
};

function paintBeam(ctx: Ctx, width: number, height: number): void {
  const along = ctx.createLinearGradient(0, 0, width, 0);
  along.addColorStop(0, 'rgba(255, 244, 190, 0.95)');
  along.addColorStop(0.5, 'rgba(255, 238, 160, 0.6)');
  along.addColorStop(1, 'rgba(255, 232, 140, 0.35)');
  const mid = height / 2;
  // Tres conos, uno dentro de otro: el borde se deshace sin desenfoque.
  for (const spread of [1, 0.72, 0.42]) {
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(0, mid - 7 * spread);
    ctx.lineTo(width, mid - mid * spread);
    ctx.lineTo(width, mid + mid * spread);
    ctx.lineTo(0, mid + 7 * spread);
    ctx.closePath();
    ctx.fillStyle = along;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Las cuatro esquinas de un encuadre, con su contorno para verse sobre cualquier fondo. */
function paintFocus(ctx: Ctx, size: number): void {
  const [m, arm] = [12, 28];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [color, width] of [
    [STREET.outline, 13],
    ['#ffffff', 6.5],
  ] as const) {
    for (const [x, y, dx, dy] of [
      [m, m, 1, 1],
      [size - m, m, -1, 1],
      [m, size - m, 1, -1],
      [size - m, size - m, -1, -1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(x + dx * arm, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * arm);
      stroke(ctx, color, width);
    }
  }
}

/** Pinta las propuestas `designs`, lo que disparan y, si apuntan de lejos, sus avisos. */
export function registerCityTextures(scene: Phaser.Scene, designs: readonly CityTroopDesign[]): void {
  const piece = (key: string, size: { width: number; height: number; cx: number; cy: number }, paint: (ctx: Ctx) => void) =>
    paintArt(scene, key, size.width, size.height, (ctx) => {
      ctx.translate(size.cx, size.cy);
      paint(ctx);
    });
  for (const design of designs) {
    const { id, body, head, gear, tool, leg } = design;
    piece(CITY_TEX.body(id), body, body.paint);
    for (const mood of CITY_MOODS) piece(CITY_TEX.head(id, mood), head, (ctx) => head.paint(ctx, mood));
    for (const wear of wearsOf(design)) piece(CITY_TEX.gear(id, wear), gear, (ctx) => gear.paint(ctx, wear));
    if (tool) piece(CITY_TEX.tool(id), tool, tool.paint);
    if (leg) piece(CITY_TEX.leg(id), leg, leg.paint);
  }
  for (const shot of new Set(designs.flatMap((design) => design.shot ?? []))) {
    const half = CITY_SHOT_SIZE / 2;
    piece(CITY_TEX.shot(shot), { width: CITY_SHOT_SIZE, height: CITY_SHOT_SIZE, cx: half, cy: half }, SHOT_PAINTERS[shot]);
  }
  if (!designs.some((design) => design.aim)) return;
  paintArt(scene, CITY_TEX.beam, CITY_BEAM_SIZE.width, CITY_BEAM_SIZE.height, paintBeam);
  paintArt(scene, CITY_TEX.focus, CITY_FOCUS_SIZE, CITY_FOCUS_SIZE, paintFocus);
}
