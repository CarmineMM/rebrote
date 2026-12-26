/**
 * Arte de los primeros planos del encargo (T-115): la mano con el manojo de llaves que cuelga (plano 4), el puño que se
 * cierra sobre ellas (plano 5) y media cara de Moira con el ojo que se le enciende (plano 6). La mano y las llaves salen de
 * `errandHand.ts`; Moira, de sus piezas (`moiraArt.ts`). Canvas 2D sin Phaser, en coordenadas del diseno.
 */
import { type ArtEnv, type CinematicArt, sec } from './art';
import { LOCKS_NOW } from './errandArt';
import { KEYS, RING, paintGlove, paintKey, paintRing } from './errandHand';
import { type Ctx, clamp, seeded, vertical } from './geometry';
import { live, painted } from './herArt';
import { MOIRA, paintMoira } from './moiraArt';
import { MOIRA_EYE, paintHalfShade } from './moiraFace';
import { softSpot } from './moiraKit';
import { FULL_BOX, ease } from './shots';

// --- Planos 4 y 5: la sala, desenfocada -------------------------------------------------------------------------------

function paintCloseDark(ctx: Ctx): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, y, y + h, ['#0b0813', '#1a1122', '#24141f', '#0c0812']);
  ctx.fillRect(x, y, w, h);
}

/** Muy desenfocado: el ventanal a la derecha, los dos mechones que siguen encendidos y el que no, y motas de luz. */
function paintCloseBlur(ctx: Ctx, env: ArtEnv): void {
  softSpot(ctx, 1290, 330, 620, 330, '255, 142, 84', 0.34);
  softSpot(ctx, 1340, 300, 280, 170, '255, 190, 134', 0.3);
  for (const [x, alive] of [
    [118, 0],
    [214, 1],
    [310, 1],
  ] as const) {
    softSpot(ctx, x, 380, 58, 620, alive ? '104, 236, 176' : '92, 96, 110', alive ? 0.3 : 0.2);
    if (alive) softSpot(ctx, x, 380, 22, 560, '190, 255, 226', 0.26);
  }
  if (!env.look.glows) return;
  const random = seeded(417);
  for (let i = 0; i < 15; i++) {
    const r = 12 + random() * 26;
    ctx.globalAlpha = 0.05 + random() * 0.1;
    ctx.fillStyle = i % 3 === 0 ? '#8dffcb' : '#ffb07a';
    ctx.beginPath();
    ctx.arc(420 + random() * 1080, 60 + random() * 560, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** La mano que cuelga: donde tiene los nudillos y lo que se ladea. */
const HANGING = { x: 812, y: 234, scale: 0.86, tilt: 0.05 } as const;

const paintHangingHand = (ctx: Ctx): void => {
  ctx.save();
  ctx.translate(HANGING.x, HANGING.y);
  ctx.rotate(Math.PI + HANGING.tilt);
  ctx.scale(HANGING.scale, HANGING.scale);
  paintGlove(ctx, { curl: 0.36, back: true, flip: true, reach: 760 });
  ctx.restore();
};

/** Lo que se mece cada llave: entran moviendose y se van parando, sin quedarse nunca quietas del todo. */
export function keySwing(index: number, t: number, still = false): number {
  if (still) return 0;
  const s = sec(t);
  const phase = index * 1.7;
  return 0.2 * Math.exp(-s / 1.5) * Math.sin(s * 7.4 + phase) + 0.018 * Math.sin(s * 1.9 + phase);
}

function drawHangingKeys(ctx: Ctx, t: number, env: ArtEnv): void {
  const { still } = env.look;
  ctx.save();
  ctx.translate(HANGING.x - 3, HANGING.y + 106);
  ctx.scale(HANGING.scale, HANGING.scale);
  ctx.rotate(still ? 0 : 0.05 * Math.exp(-sec(t) / 1.8) * Math.sin(sec(t) * 5) + 0.008 * Math.sin(sec(t) * 1.5));
  paintRing(ctx);
  // De fuera hacia dentro: la de en medio, delante.
  const order = KEYS.map((_, i) => i).sort((a, b) => Math.abs(b - 3) - Math.abs(a - 3));
  for (const i of order) {
    const along = ((i - 3) / 3) * 0.92;
    ctx.save();
    ctx.translate(Math.sin(along) * RING.r, Math.cos(along) * RING.r - 4);
    ctx.rotate(-along * 0.34 + keySwing(i, t, still));
    paintKey(ctx, KEYS[i]);
    ctx.restore();
  }
  ctx.restore();
}

/** Cuando se cierra el puño, en ms, y lo que tarda. */
export const FIST_CLOSES = { at: 850, ms: 520 } as const;

/** Lo cerrada que esta la mano a los `t` ms: medio abierta, y de golpe cerrada. */
export function fistCurl(t: number, still = false): number {
  if (still) return 1;
  const p = clamp((t - FIST_CLOSES.at) / FIST_CLOSES.ms);
  // Antes de cerrarse se abre un poco: coge impulso.
  const ready = 0.16 - 0.08 * Math.sin(clamp((t - FIST_CLOSES.at + 260) / 260) * Math.PI);
  return ready + (1 - ready) * ease('in', p);
}

const FIST = { x: 806, y: 292, scale: 1.12 } as const;

function drawClosingFist(ctx: Ctx, t: number, env: ArtEnv): void {
  const { still } = env.look;
  const curl = fistCurl(t, still);
  const since = still ? 9 : sec(t - FIST_CLOSES.at - FIST_CLOSES.ms);
  // Al cerrarse, aprieta: un temblor corto. Antes, apenas respira.
  const shake = since > 0 ? Math.exp(-since * 5) * Math.sin(since * 62) * 5 : 0;
  const rise = still ? 0 : curl * -14 + Math.sin(sec(t) * 1.6) * 2;
  ctx.save();
  ctx.translate(FIST.x + shake, FIST.y + rise);
  ctx.rotate(0.05 - curl * 0.07);
  ctx.scale(FIST.scale, FIST.scale);
  paintGlove(ctx, { curl, back: false, flip: false, reach: 820 }, () => {
    // Las llaves, atravesadas en la palma: el aro asoma por un lado y los paletones por el otro.
    ctx.save();
    ctx.translate(-136, 22);
    ctx.rotate(0.14);
    paintRing(ctx);
    KEYS.forEach((key, i) => {
      ctx.save();
      const along = -Math.PI / 2 + ((i - 3) / 3) * 0.24;
      ctx.translate(Math.cos(along + Math.PI / 2) * RING.r - 4, Math.sin(along + Math.PI / 2) * RING.r);
      ctx.rotate(along + ((i % 3) - 1) * 0.07 + (still ? 0 : keySwing(i, t + 400) * 0.5 * (1 - curl)));
      paintKey(ctx, key);
      ctx.restore();
    });
    ctx.restore();
  });
  ctx.restore();
}

// --- Plano 6: media cara ----------------------------------------------------------------------------------------------

/** El negro del que sale su cara. */
const DARK = '6, 6, 11';
/** Donde cae su ojo en el plano y lo grande que es la cara: la boca queda por encima de la franja. */
const FACE = { x: 868, y: 262, scale: 7.2 } as const;
/** Cuando se le enciende el ojo, en ms, y lo que tarda: despacio, sin destello. */
export const EYE_LIGHTS = { at: 1250, ms: 900 } as const;

function paintFaceDark(ctx: Ctx): void {
  ctx.fillStyle = `rgb(${DARK})`;
  ctx.fillRect(FULL_BOX.x, FULL_BOX.y, FULL_BOX.w, FULL_BOX.h);
}

/** Su cara de frente con la mitad a oscuras. Con el ojo apagado, casi todo es sombra. */
const paintHalfFace = (awake: boolean) =>
  painted(FULL_BOX, (ctx, env) => {
    paintFaceDark(ctx);
    ctx.save();
    ctx.translate(FACE.x, FACE.y);
    ctx.scale(FACE.scale, FACE.scale);
    ctx.translate(-MOIRA_EYE.x, -MOIRA_EYE.y);
    paintMoira(ctx, MOIRA, 'front', { rim: true, glows: env.look.glows }, { locks: LOCKS_NOW, eyes: [0, awake ? 1 : 0] });
    paintHalfShade(ctx, DARK);
    ctx.restore();
    if (awake) return;
    ctx.fillStyle = `rgba(${DARK}, 0.7)`;
    ctx.fillRect(FULL_BOX.x, FULL_BOX.y, FULL_BOX.w, FULL_BOX.h);
  });

export const ERRAND_CLOSE_ART: Readonly<Record<string, CinematicArt>> = {
  closeDark: painted(FULL_BOX, paintCloseDark),
  closeBlur: painted(FULL_BOX, paintCloseBlur),
  hangingHand: painted(FULL_BOX, paintHangingHand),
  hangingKeys: live(drawHangingKeys),
  closingFist: live(drawClosingFist),
  faceDark: painted(FULL_BOX, paintFaceDark),
  halfFaceAsleep: paintHalfFace(false),
  halfFaceAwake: paintHalfFace(true),
};
