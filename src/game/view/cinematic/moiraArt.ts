/**
 * Moira de cuerpo entero (T-095): la silueta de la IA (`aiArt.ts`, el mismo cuerpo y las mismas medidas) con la cara, el pelo
 * en tres mechones y un hilo entre las manos. Cada propuesta (`MOIRA_DESIGNS`, a, b y c) es una mezcla de tres piezas que se
 * pueden cambiar por separado: pelo (MO-01), cara (MO-02) y manos (MO-04). Se eligen en `/proposals/cinematica.html`; el
 * juego sigue usando la silueta de `AI_DESIGN`. Sin Phaser: Canvas 2D.
 */
import { AI_COLORS, HEAD, TORSO, type AiLook, type AiView } from './aiArt';
import { type Ctx, type Pt, mirror, smoothPath } from './geometry';
import { HEAD_WITH_JAW, paintMoiraFace, type MoiraEyes, type MoiraFace } from './moiraFace';
import { locksLit, moiraLocks, paintHairMass, paintHeadHair, paintLock, paintRoots, type MoiraHair, type MoiraLocks } from './moiraHair';
import { armShapes, paintArmsBehind, paintArmsInFront, type MoiraHands } from './moiraHands';

/** Las tres piezas de una propuesta: con otra mezcla sale otra Moira. */
export interface MoiraParts {
  readonly hair: MoiraHair;
  readonly face: MoiraFace;
  readonly hands: MoiraHands;
}

export interface MoiraDesign extends MoiraParts {
  readonly id: 'a' | 'b' | 'c';
  readonly label: string;
  readonly about: string;
}

/** La elegida por Carmine (23 dic 2026): tres mechones sueltos, rasgos de luz y mangas. `command` y `reach` son sus gestos. */
export const MOIRA: MoiraParts = { hair: 'loose', face: 'light', hands: 'sleeves' };

/** Como esta en un momento: que mechones siguen encendidos y lo abierto que tiene cada ojo. */
export interface MoiraState {
  readonly locks: MoiraLocks;
  readonly eyes: MoiraEyes;
  /** Con la mano que intenta coger a quien mira: lo cerca que esta, de 0 a 1, o `null` si la pinta otro. */
  readonly near?: number | null;
}

export const MOIRA_AWAKE: MoiraState = { locks: locksLit(3), eyes: [1, 1] };

export const MOIRA_DESIGNS: readonly MoiraDesign[] = [
  {
    id: 'a',
    label: 'Dibujada con luz',
    about: 'Tres mechones sueltos hasta el suelo, la cara hecha solo con líneas de luz sobre la silueta oscura y un hilo tenso entre las manos. La recomendada: concreta la cara sin separarla de lo que ya se vio.',
    hair: 'loose',
    face: 'light',
    hands: 'thread',
  },
  {
    id: 'b',
    label: 'Cara entera',
    about: 'Tres trenzas de cable y la cara con piel, labios y cejas, alumbrada por sus propios ojos. También con el hilo entre las manos. La más concreta y la que más se aleja de la silueta.',
    hair: 'braids',
    face: 'full',
    hands: 'thread',
  },
  {
    id: 'c',
    label: 'Solo ojos y boca',
    about: 'El pelo en un solo haz, como hoy, que se apaga por tercios; de la cara, los ojos y la boca; las manos quietas. La más parecida a la de las dos cinemáticas.',
    hair: 'today',
    face: 'minimal',
    hands: 'still',
  },
];

/** El cuerpo con su borde de contraluz: primero todos los bordes y luego los rellenos (como `aiArt.ts`). */
function paintBody(ctx: Ctx, parts: readonly ((ctx: Ctx) => void)[], look: AiLook): void {
  if (look.rim) {
    ctx.save();
    if (look.glows) {
      ctx.shadowColor = AI_COLORS.light;
      ctx.shadowBlur = 14;
    }
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = AI_COLORS.rim;
    for (const part of parts) {
      ctx.beginPath();
      part(ctx);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = AI_COLORS.body;
  for (const part of parts) {
    ctx.beginPath();
    part(ctx);
    ctx.fill();
  }
}

const torso = (ctx: Ctx) => smoothPath(ctx, [...mirror(TORSO), ...TORSO], true, 0.85);
const headPath = (side: readonly Pt[]) => (ctx: Ctx) => smoothPath(ctx, [...side, ...mirror(side).slice(1, -1)], true);

/** Pinta a Moira con los pies en (0, 0), como `AiDesign.paint`: `AI_HEIGHT` unidades de alto, hacia arriba. */
export function paintMoira(ctx: Ctx, parts: MoiraParts, view: AiView, look: AiLook, state: MoiraState = MOIRA_AWAKE): void {
  const { hair } = parts;
  const locks = moiraLocks(hair, view);
  const head = headPath(parts.face === 'minimal' || view === 'back' ? HEAD : HEAD_WITH_JAW);
  const body = [torso, head, ...armShapes(parts.hands, view)];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  locks.forEach((lock, i) => paintRoots(ctx, lock, state.locks[i]));
  if (view === 'back') {
    paintBody(ctx, body, look);
    paintArmsBehind(ctx, parts.hands, view, look);
    paintHairMass(ctx, hair, view);
    locks.forEach((lock, i) => paintLock(ctx, hair, lock, state.locks[i], look));
    ctx.restore();
    return;
  }
  paintHairMass(ctx, hair, view);
  locks.forEach((lock, i) => {
    if (!lock.inFront) paintLock(ctx, hair, lock, state.locks[i], look);
  });
  paintBody(ctx, body, look);
  paintMoiraFace(ctx, parts.face, state.eyes, look);
  paintHeadHair(ctx, hair, locks, state.locks);
  paintArmsBehind(ctx, parts.hands, view, look);
  locks.forEach((lock, i) => {
    if (lock.inFront) paintLock(ctx, hair, lock, state.locks[i], look);
  });
  paintArmsInFront(ctx, parts.hands, look, state.near);
  ctx.restore();
}
