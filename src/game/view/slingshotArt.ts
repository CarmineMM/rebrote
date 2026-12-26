/**
 * Arte del Tirachinas (T-111), la horquilla de Ada con la liana de Patty: su pintor (`paintSlingshot`), con la liana mas o menos estirada y la
 * vaina creciendo en la bolsa, la vaina que vuela (`paintPod`) y sus hojas sueltas (`paintSwayLeaf`).
 *
 * Sin Phaser: lo usan la galeria (`/proposals/artilugios.html`), los tests y las texturas del juego (`slingshotTextures.ts`). El juego pinta
 * unos pocos fotogramas (`SLINGSHOT_FRAMES`) y los va cambiando con la recarga: al soltar, la liana queda floja y vacia; mientras recarga le
 * crece otra vaina y se estira. El ultimo es el de quien no puede lanzar: la vaina madura y la liana floja.
 *
 * Con un elemento (TI-02) cambian la liana, sus hojas y la vaina, con los colores de la disparadora de ese elemento; el de escudo lleva ademas
 * una coraza de corteza delante, la del muro. Las hojas de `SLINGSHOT_MOUNTS[...].leaves` van sueltas para que se muevan.
 */
import type { ElementType } from '../core/plants';
import { circle, fillStroke, litFill, type Tone } from './crossbowKit';
import { BARK_SCALES, SHOOTER_COLORS } from './shooters/kit';
import { SLINGSHOT_DESIGNS, SLINGSHOT_MOUNTS, type LeafSpot, type SlingshotDesign } from './slingshotDesigns';
import { POD_RADIUS, POD_SIZE, SLINGSHOT_SIZE, paintLeaf, paintPodBody, paintPouch, paintStrand, podVariant, slingshotRig, vineColors, type Ctx, type PodVariant, type SlingshotPose } from './slingshotKit';
import { PLAIN_SLINGSHOT, vineStep, type SlingshotLook } from './slingshotUpgradeArt';
import { paintBarkScale, type BarkScale } from './wallArt';

export { HUSK_SIZE, POD_SIZE, SLINGSHOT_SIZE, paintHusk, podVariant, type PodVariant, type SlingshotPose } from './slingshotKit';
export { PLAIN_SLINGSHOT, slingshotLook, type SlingshotLook } from './slingshotUpgradeArt';
export { SLINGSHOT_DESIGNS, SLINGSHOT_MOUNTS, type LeafSpot, type SlingshotDesign };

/** La propuesta que usa el juego: la a), la rama en su caja de herramientas, elegida por Carmine (TI-05). La galeria pinta las tres. */
export const SLINGSHOT_DESIGN: SlingshotDesign = 'branch';

/** Fotogramas que el juego pinta como texturas: de floja y vacia a estirada con la vaina madura y, al final, floja con la vaina madura. */
export const SLINGSHOT_FRAMES: readonly SlingshotPose[] = [
  { draw: 0, pod: 0 },
  { draw: 0.18, pod: 0.45 },
  { draw: 0.45, pod: 0.75 },
  { draw: 0.75, pod: 0.95 },
  { draw: 1, pod: 1 },
  { draw: 0, pod: 1 },
];
/** El de lista para lanzar y el de quien tiene a alguien pegado y a nadie a quien lanzar. */
export const DRAWN_FRAME = 4;
export const SLACK_FRAME = 5;

/** Hasta que altura se repinta el brazo de delante sobre la liana de detras. */
const NEAR_CUT = 90;

/** Coraza de corteza del escudo: tres filas de escamas sobre la base, a la derecha, por donde llegan. */
const PLATE = { x: 121, y: 146, rx: 25, ry: 27 } as const;
const PLATE_SCALES: readonly BarkScale[] = [
  { x: 110, y: 160, w: 9, h: 9 },
  { x: 131, y: 160, w: 9, h: 9 },
  { x: 121, y: 152, w: 10, h: 10 },
  { x: 104, y: 147, w: 8, h: 9 },
  { x: 138, y: 147, w: 8, h: 9 },
  { x: 112, y: 139, w: 9, h: 9 },
  { x: 130, y: 139, w: 9, h: 9 },
  { x: 121, y: 130, w: 10, h: 9 },
];

function paintBarkPlate(ctx: Ctx): void {
  const colors = SHOOTER_COLORS.shield;
  const tone: Tone = { fill: colors.body, line: colors.outline };
  const outline = () => {
    ctx.beginPath();
    ctx.ellipse(PLATE.x, PLATE.y, PLATE.rx, PLATE.ry, 0, 0, Math.PI * 2);
  };
  outline();
  fillStroke(ctx, litFill(ctx, PLATE.x, PLATE.y, PLATE.ry, tone), tone.line, 3.4);
  ctx.save();
  outline();
  ctx.clip();
  const fill = litFill(ctx, PLATE.x, PLATE.y, PLATE.ry * 1.1, tone);
  for (const scale of PLATE_SCALES) paintBarkScale(ctx, scale, fill, BARK_SCALES, 0.8);
  ctx.restore();
  outline();
  ctx.strokeStyle = tone.line;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  // Musgo arriba, como el gorro del muro.
  for (const [dx, dy, r] of [[-11, -20, 6], [0, -25, 7.5], [11, -20, 6]] as const) {
    circle(ctx, PLATE.x + dx, PLATE.y + dy, r + 1.4, colors.sproutOutline);
  }
  for (const [dx, dy, r] of [[-11, -20, 6], [0, -25, 7.5], [11, -20, 6]] as const) {
    circle(ctx, PLATE.x + dx, PLATE.y + dy, r, colors.mouth);
  }
  circle(ctx, PLATE.x - 2, PLATE.y - 28, 2, 'rgba(255, 255, 255, 0.6)');
}

/** Pinta el Tirachinas en medidas de diseño (`SLINGSHOT_SIZE`), sin sus hojas sueltas: la base, la horquilla, la liana estirada `pose.draw` y su vaina, con las mejoras `look` (T-113). */
export function paintSlingshot(ctx: Ctx, design: SlingshotDesign, pose: SlingshotPose, element: ElementType | null = null, look: SlingshotLook = PLAIN_SLINGSHOT): void {
  const mount = SLINGSHOT_MOUNTS[design];
  const { thick } = vineStep(look.vine);
  const braided = mount.braided || vineStep(look.vine).braided;
  const rig = slingshotRig(pose.draw);
  const colors = vineColors(element);
  const middle = { x: (rig.near.x + rig.far.x) / 2, y: (rig.near.y + rig.far.y) / 2 };
  const aim = Math.atan2(middle.y - rig.pouch.y, middle.x - rig.pouch.x) * rig.draw;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Por este orden: la horquilla, la liana de la punta de detras, la de delante encima, la bolsa con su vaina y la liana que falta.
  mount.base(ctx, colors);
  mount.fork(ctx, rig, look);
  const grip = { near: { x: rig.near.x, y: rig.near.y + 13 }, far: { x: rig.far.x, y: rig.far.y + 13 } };
  paintStrand(ctx, grip.far, rig.pouch, rig.draw, colors, braided, thick);
  // Solo de medio brazo para arriba: lo de abajo ya esta en la horquilla, con su tronco.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(SLINGSHOT_SIZE.width, 0);
  ctx.lineTo(SLINGSHOT_SIZE.width, NEAR_CUT);
  ctx.lineTo(0, NEAR_CUT);
  ctx.closePath();
  ctx.clip();
  mount.near(ctx, rig, look);
  ctx.restore();
  paintPouch(ctx, rig.pouch, aim, colors, true);
  if (pose.pod > 0) paintPodBody(ctx, rig.pouch.x + 1, rig.pouch.y, podVariant(element), aim, pose.pod);
  paintPouch(ctx, rig.pouch, aim, colors, false);
  // Por el borde de delante de la bolsa, para no tapar la vaina.
  const seat = { x: rig.pouch.x + Math.cos(aim) * 4 - Math.sin(aim) * POD_RADIUS, y: rig.pouch.y + Math.sin(aim) * 4 + Math.cos(aim) * POD_RADIUS };
  paintStrand(ctx, grip.near, seat, rig.draw, colors, braided, thick);
  mount.grips(ctx, rig, colors, look);
  if (element === 'shield') paintBarkPlate(ctx);
  ctx.restore();
}

/** Textura de una hoja suelta: sale de (`x`, `y`) hacia la derecha. Se gira y se escala al ponerla en su sitio (`LeafSpot`). */
export const SWAY_LEAF = { width: 34, height: 28, x: 3, y: 14, length: 28 } as const;

export function paintSwayLeaf(ctx: Ctx, element: ElementType | null = null): void {
  paintLeaf(ctx, SWAY_LEAF.x, SWAY_LEAF.y, SWAY_LEAF.length, 0, vineColors(element));
}

/** Lo que gira la hoja `spot` a los `t` segundos: un vaiven suave, cada una a su aire. */
export function leafSway(spot: LeafSpot, t: number): number {
  return Math.sin(t * 1.9 + spot.drift) * 0.16 + Math.sin(t * 3.1 + spot.drift * 2) * 0.05;
}

/** Vaina en vuelo, en su textura (`POD_SIZE`): mira a la derecha y se gira con el arco. */
export function paintPod(ctx: Ctx, variant: PodVariant): void {
  paintPodBody(ctx, POD_SIZE.cx, POD_SIZE.cy, variant);
}

/** Lo que sube la vaina en el arco, en anchos de casilla, con `t` de vuelo (0 a 1) y `cells` casillas por delante. Empieza en `from`, la altura de la bolsa. */
export function podHeight(t: number, cells: number, from: number): number {
  const peak = 1.15 + Math.min(1.1, cells * 0.16);
  return from * (1 - t) + 4 * peak * t * (1 - t);
}

/** Desde que parte de la recarga (0 a 1) se ve cada fotograma, del vacio al estirado del todo. */
const FRAME_FROM = [0, 0.14, 0.38, 0.62, 0.84] as const;

/** Fotograma (de `SLINGSHOT_FRAMES`) con `reloadMs` por delante de las `intervalMs` de su recarga. Sin recarga, estirado y listo. */
export function slingshotFrame(reloadMs: number, intervalMs: number): number {
  const done = intervalMs > 0 ? 1 - reloadMs / intervalMs : 1;
  let frame = 0;
  FRAME_FROM.forEach((from, i) => {
    if (done >= from) frame = i;
  });
  return frame;
}
