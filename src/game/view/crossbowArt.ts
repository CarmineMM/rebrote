/**
 * Arte de la ballesta (T-064), el primer artilugio de Ada: su pintor (`paintCrossbow`) con la cuerda suelta o tensa, el
 * virote que vuela (`paintBolt`) y el destello que deja en cada enemigo que atraviesa (`paintPierceFlash`).
 *
 * Sin Phaser: lo usan la galeria (`/proposals/artilugios.html`), los tests y, cuando Carmine elija propuesta (BA-09), las
 * texturas del juego. Madera, cuerda y latón, sin luces ni pantallas: un cacharro de taller, no una planta. Mira a la
 * derecha, por donde llegan los enemigos, y ocupa una casilla (1,05 de ancho, como el muro).
 *
 * El juego pinta unos pocos fotogramas de la cuerda (`CROSSBOW_DRAW_FRAMES`) como texturas y los va cambiando: durante la
 * recarga la cuerda se tensa a saltos (con la manivela, el resorte o la palanca de cada propuesta) y al disparar vuelve
 * de golpe a suelta. El virote cargado (`loaded`) se pone al acabar de tensar; el que vuela sale con la punta en
 * `CROSSBOW_SIZE.muzzleX`, `muzzleY`, justo donde estaba la del cargado (`BOLT_SIZE.tipX` es su punta en su textura).
 *
 * Las mejoras del Taller de Ada (T-073, EN-07) se ven en ella (`CrossbowLook`): la cuerda, mas gruesa y de otro color, y
 * el virote, con otra punta, cada vez mas en cada paso (`CORD_STYLES` y `BOLT_TIPS`, en `crossbowKit.ts`). Con las dos en
 * el ultimo, cambia tambien de montura (`crossbowDesign`).
 */
import {
  BOLT,
  BOLT_TIPS,
  CROSSBOW_COLORS,
  CROSSBOW_SIZE,
  LATCH,
  RAIL,
  type Ctx,
  circle,
  crossbowRig,
  paintBoltBody,
  paintProd,
  paintSlider,
  paintString,
  paintTiller,
  stepStyle,
} from './crossbowKit';
import { CROSSBOW_DESIGNS, CROSSBOW_MOUNTS, type CrossbowDesign } from './crossbowDesigns';
import { WORKSHOP_UPGRADE_IDS, upgradeStep, upgradeSteps, type Upgrades } from '../core/workshop';

export { CROSSBOW_DESIGNS, CROSSBOW_SIZE, type CrossbowDesign };

/** La propuesta que usa el juego (BA-09): la a), el tripode, elegida por Carmine el 14 dic 2026. La galeria pinta las tres. */
export const CROSSBOW_DESIGN: CrossbowDesign = 'tripod';

/** La de la ballesta con todo el Taller comprado: la c), la caja de herramientas (0.45.1, Carmine, 30 dic 2026). */
export const CROSSBOW_MAX_DESIGN: CrossbowDesign = 'toolbox';

/** Como esta la ballesta: cuanto se ha tensado la cuerda (0 suelta, 1 tensa del todo) y si tiene el virote en la canal. */
export interface CrossbowPose {
  draw: number;
  loaded: boolean;
}

/** Lo que se ve de las mejoras del Taller (T-073): los pasos de la cuerda y del virote, de 0 (sin mejorar) a 5. */
export interface CrossbowLook {
  readonly cord: number;
  readonly bolt: number;
}

/** La ballesta sin mejorar: la de la portada, los tours y quien aun no tiene el Taller. */
export const PLAIN_LOOK: CrossbowLook = { cord: 0, bolt: 0 };

/** Lo que se ve de las mejoras del Taller `upgrades` en la ballesta (EN-07): los pasos de la cuerda y del virote. */
export function crossbowLook(upgrades: Upgrades): CrossbowLook {
  return { cord: upgradeStep(upgrades, 'cord'), bolt: upgradeStep(upgrades, 'bolt') };
}

/** La montura con las mejoras `look`: la de siempre hasta tener la cuerda y el virote en su ultimo paso; con uno solo no cambia. */
export function crossbowDesign(look: CrossbowLook): CrossbowDesign {
  return WORKSHOP_UPGRADE_IDS.every((id) => look[id] >= upgradeSteps(id)) ? CROSSBOW_MAX_DESIGN : CROSSBOW_DESIGN;
}

/** Fotogramas de la cuerda que el juego pinta como texturas, de suelta a tensa. */
export const CROSSBOW_DRAW_FRAMES = [0, 0.33, 0.66, 1] as const;

/**
 * Pinta la ballesta en medidas de diseño (`CROSSBOW_SIZE`): la montura de la propuesta, el arco, la cureña, el virote si
 * esta cargado, la cuerda tensada `pose.draw` y el mecanismo que la tensa, con las mejoras `look` (T-073).
 */
export function paintCrossbow(ctx: Ctx, design: CrossbowDesign, pose: CrossbowPose, look: CrossbowLook = PLAIN_LOOK): void {
  const mount = CROSSBOW_MOUNTS[design];
  const rig = crossbowRig(pose.draw);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  mount.back(ctx, rig);
  paintProd(ctx, rig);
  paintTiller(ctx, mount.backX);
  mount.mid(ctx, rig, look.bolt);
  if (pose.loaded) {
    // Sombra del virote en la canal, para que se lea encima de la cureña.
    ctx.beginPath();
    ctx.moveTo(LATCH.x + 4, RAIL.top + 1.2);
    ctx.lineTo(CROSSBOW_SIZE.muzzleX - BOLT.head, RAIL.top + 1.2);
    ctx.strokeStyle = 'rgba(58, 30, 8, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    paintBoltBody(ctx, LATCH.x, RAIL.y, look.bolt);
  }
  paintSlider(ctx, rig);
  paintString(ctx, rig, look.cord);
  mount.front(ctx, rig);
  ctx.restore();
}

/**
 * Virote en vuelo: mide lo mismo que el cargado. `nockX` y `tipX` son su cola y su punta; `cy`, su eje. Detras lleva unas
 * rayas de velocidad claras.
 */
export const BOLT_SIZE = { width: 104, height: 28, nockX: 24, tipX: 24 + BOLT.length, cy: 14 } as const;

/** Pinta el virote en vuelo, mirando a la derecha, con sus rayas de velocidad y la punta del paso `step` de su mejora (T-073). */
export function paintBolt(ctx: Ctx, _w: number, h: number, step = 0): void {
  const cy = h / 2;
  const { nockX } = BOLT_SIZE;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [dy, from, alpha] of [
    [-5, 4, 0.5],
    [0, 0, 0.75],
    [5, 6, 0.5],
  ] as const) {
    const g = ctx.createLinearGradient(from, 0, nockX + 2, 0);
    // Dorado (el ultimo paso, 0.37.8), deja la estela de oro.
    const trail = stepStyle(BOLT_TIPS, step).gilded ? '255, 210, 63' : '255, 246, 220';
    g.addColorStop(0, `rgba(${trail}, 0)`);
    g.addColorStop(1, `rgba(${trail}, ${alpha})`);
    ctx.beginPath();
    ctx.moveTo(from + 2, cy + dy);
    ctx.lineTo(nockX + 2, cy + dy * 0.6);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  paintBoltBody(ctx, nockX, cy, step);
  ctx.restore();
}

/** Destello del virote al atravesar a un enemigo: una estrella de latón y blanco con un halo suave. */
export const PIERCE_FLASH_SIZE = { width: 64, height: 64 } as const;

export function paintPierceFlash(ctx: Ctx, w: number, h: number): void {
  const x = w / 2;
  const y = h / 2;
  const r = (Math.min(w, h) / 2) * 0.96;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, 'rgba(255, 252, 230, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 226, 140, 0.55)');
  glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  circle(ctx, x, y, r, glow);
  // Estrella de ocho puntas: largas en cruz, cortas en diagonal.
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 === 1 ? 0.2 : i % 4 === 0 ? 0.86 : 0.52;
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const star = ctx.createRadialGradient(x, y, 0, x, y, r * 0.8);
  star.addColorStop(0, '#ffffff');
  star.addColorStop(0.5, CROSSBOW_COLORS.brass.fill[0]);
  star.addColorStop(1, CROSSBOW_COLORS.brass.fill[1]);
  ctx.fillStyle = star;
  ctx.fill();
  ctx.strokeStyle = 'rgba(154, 106, 20, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  circle(ctx, x, y, r * 0.14, '#ffffff');
}
