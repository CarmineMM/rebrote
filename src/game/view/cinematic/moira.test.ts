import { describe, expect, it } from 'vitest';
import { AI_DESIGN, AI_EYES, AI_HEIGHT, HEAD, type AiView } from './aiArt';
import type { Ctx, Pt } from './geometry';
import { MOIRA, MOIRA_AWAKE, MOIRA_DESIGNS, paintMoira, type MoiraParts } from './moiraArt';
import { FACE_SIDE, HEAD_WITH_JAW, MOIRA_EYE, type MoiraFace } from './moiraFace';
import { HAND_LENGTH, HAND_SPOTS, POINTED_HANDS, SLIM_LENGTH, armShapes, graspSpot, paintGrasp, type MoiraHands } from './moiraHands';
import { braidLobes, locksLit, moiraLocks, type MoiraHair } from './moiraHair';
import { sampleCurve } from './moiraKit';
import { paintMoiraSketch } from './moiraSketch';

const HAIRS: readonly MoiraHair[] = ['loose', 'braids', 'today'];
const FACES: readonly MoiraFace[] = ['light', 'full', 'minimal'];
const HANDS: readonly MoiraHands[] = ['thread', 'still', 'sleeves', 'command', 'reach'];
const VIEWS: readonly AiView[] = ['back', 'front'];
const MIXES: readonly MoiraParts[] = HAIRS.flatMap((hair) => FACES.flatMap((face) => HANDS.map((hands) => ({ hair, face, hands }))));

/** Un lienzo de mentira que apunta los brillos, las llamadas y los numeros que recibe. */
function fakeCtx() {
  const blurs: number[] = [];
  const broken: string[] = [];
  const scales: number[][] = [];
  let calls = 0;
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({} as Record<string | symbol, unknown>, {
    get: (target, key) => {
      if (key in target) return target[key];
      return (...args: unknown[]) => {
        calls++;
        if (key === 'scale') scales.push(args as number[]);
        if (args.some((arg) => typeof arg === 'number' && !Number.isFinite(arg))) broken.push(String(key));
        return key === 'createLinearGradient' || key === 'createRadialGradient' ? gradient : undefined;
      };
    },
    set: (target, key, value) => {
      if (key === 'shadowBlur' && (value as number) > 0) blurs.push(value as number);
      target[key] = value;
      return true;
    },
  }) as unknown as Ctx;
  return { ctx, blurs, broken, scales, count: () => calls };
}

/** Lo ancho que es un contorno (lado derecho, de arriba abajo) a una altura. */
function halfWidth(side: readonly Pt[], y: number): number {
  const line = sampleCurve(side, 12);
  const i = line.findIndex((p) => p.y >= y);
  return i < 0 ? 0 : line[i].x;
}

describe('Moira (T-095): las propuestas', () => {
  it('tres, a, b y c, cada una con su pelo y su cara (MO-01, MO-02)', () => {
    expect(MOIRA_DESIGNS.map((design) => design.id)).toEqual(['a', 'b', 'c']);
    expect(new Set(MOIRA_DESIGNS.map((design) => design.hair))).toEqual(new Set(HAIRS));
    expect(new Set(MOIRA_DESIGNS.map((design) => design.face))).toEqual(new Set(FACES));
  });

  it('con mangas, las manos miden lo que pide su cara; las del hilo solo se quedan cortas (MO-04)', () => {
    const ys = FACE_SIDE.map((p) => p.y);
    const face = Math.max(...ys) - Math.min(...ys);
    for (const spot of Object.values(HAND_SPOTS.sleeves)) expect((SLIM_LENGTH * spot.size) / face).toBeGreaterThan(0.6);
    for (const spot of Object.values(HAND_SPOTS.thread)) expect((HAND_LENGTH * spot.size) / face).toBeLessThan(0.5);
  });

  it('sigue siendo ella: la cara cabe en la cabeza de la silueta y los ojos estan donde estaban', () => {
    for (const side of [FACE_SIDE, HEAD_WITH_JAW]) {
      for (const p of side) expect(p.x, `a la altura ${p.y}`).toBeLessThanOrEqual(halfWidth(HEAD, p.y) + 0.6);
    }
    expect(Math.abs(MOIRA_EYE.x - AI_EYES.dx)).toBeLessThan(1);
    expect(Math.abs(MOIRA_EYE.y - AI_EYES.y)).toBeLessThan(1);
  });
});

describe('Moira (T-095): sus gestos (MO-04)', () => {
  it('la elegida es la de los mechones sueltos, los rasgos de luz y las mangas', () => {
    expect(MOIRA).toEqual({ hair: 'loose', face: 'light', hands: 'sleeves' });
  });

  it.each(Object.entries(POINTED_HANDS))('la mano %s tiene cinco dedos largos y finos que acaban en punta', (_, hand) => {
    const fingers = hand.filter(({ widths }) => widths[widths.length - 1] < 1);
    expect(hand.length - fingers.length).toBe(1);
    expect(fingers).toHaveLength(5);
    for (const { line, widths } of fingers) {
      const length = line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - line[i].x, p.y - line[i].y), 0);
      expect(length / Math.max(...widths)).toBeGreaterThan(4.5);
      // Solo se afila: ningun tramo es mas ancho que el anterior.
      for (let i = 1; i < widths.length; i++) expect(widths[i]).toBeLessThan(widths[i - 1]);
    }
  });

  it('la mano que se acerca nunca le tapa los dos ojos', () => {
    for (const near of [0, 0.5, 1]) {
      const { x, y, angle, size } = graspSpot(near);
      const left = POINTED_HANDS.grasp.flatMap(({ line, widths }) => line.map((p, i) => x + (p.x * Math.cos(angle) - p.y * Math.sin(angle)) * size - (widths[i] * size) / 2));
      expect(y).toBeGreaterThan(MOIRA_EYE.y);
      expect(Math.min(...left)).toBeGreaterThan(-MOIRA_EYE.x / 2);
    }
  });

  it('la mano que intenta coger a quien mira crece sin parar al acercarse, y no se sale de su recorrido', () => {
    const sizes = [0, 0.25, 0.5, 0.75, 1].map((near) => graspSpot(near).size);
    for (let i = 1; i < sizes.length; i++) expect(sizes[i]).toBeGreaterThan(sizes[i - 1]);
    expect(graspSpot(-1)).toEqual(graspSpot(0));
    expect(graspSpot(2)).toEqual(graspSpot(1));
  });

  it('con `near` a null no se pinta esa mano: la mueve una capa viva', () => {
    const calls = (near: number | null) => {
      const { ctx, count } = fakeCtx();
      paintMoira(ctx, { hair: 'loose', face: 'light', hands: 'reach' }, 'front', { rim: true, glows: false }, { ...MOIRA_AWAKE, near });
      return count();
    };
    const { ctx, count } = fakeCtx();
    paintGrasp(ctx, 0.5, { rim: true, glows: false });
    expect(calls(0.5) - calls(null)).toBe(count());
  });

  it('de espaldas, el brazo que da la orden sale por el otro lado de la imagen', () => {
    const flips = (view: AiView) => {
      const { ctx, scales } = fakeCtx();
      for (const shape of armShapes('command', view)) shape(ctx);
      return scales.filter(([x]) => x === -1).length;
    };
    expect(flips('front')).toBe(0);
    expect(flips('back')).toBe(armShapes('command', 'back').length);
  });
});

describe('Moira (T-095): un mechon por torre', () => {
  it('se apagan en orden, de uno en uno', () => {
    expect(locksLit(3)).toEqual([1, 1, 1]);
    expect(locksLit(2)).toEqual([0, 1, 1]);
    expect(locksLit(1)).toEqual([0, 0, 1]);
    expect(locksLit(0)).toEqual([0, 0, 0]);
  });

  it.each(HAIRS)('%s: tres mechones en las dos vistas, de la cabeza al suelo, que echan raices', (hair) => {
    for (const view of VIEWS) {
      const locks = moiraLocks(hair, view);
      expect(locks).toHaveLength(3);
      for (const lock of locks) {
        const foot = lock.center[lock.center.length - 1];
        expect(Math.min(...lock.cables.map((line) => line[0].y))).toBeLessThan(-AI_HEIGHT * 0.9);
        expect(foot.y).toBeGreaterThanOrEqual(0);
        expect(lock.roots.length).toBeGreaterThan(3);
      }
    }
  });

  it('el mismo mechon cae al mismo lado de ella: a la izquierda de espaldas y a la derecha de frente', () => {
    for (const hair of HAIRS) {
      const foot = (view: AiView, i: number) => moiraLocks(hair, view)[i].center.slice(-1)[0].x;
      expect(foot('back', 0)).toBeLessThan(foot('back', 2));
      expect(foot('front', 0)).toBeGreaterThan(foot('front', 2));
    }
  });

  it('de frente, el de en medio cae por delante del hombro: por detras no se veria', () => {
    for (const hair of ['loose', 'braids'] as const) expect(moiraLocks(hair, 'front').map((lock) => lock.inFront)).toEqual([false, true, false]);
  });

  it('el haz de hoy reparte los mismos cables de la silueta del juego, sin perder ninguno', () => {
    for (const view of VIEWS) {
      const mine = moiraLocks('today', view).flatMap((lock) => lock.cables);
      expect(new Set(mine)).toEqual(new Set(AI_DESIGN.strands(view).map((strand) => strand.hair)));
      expect(mine).toHaveLength(AI_DESIGN.strands(view).length);
    }
  });

  it('las trenzas alternan gajos a un lado y a otro hasta cerca del suelo', () => {
    const [lock] = moiraLocks('braids', 'back');
    const lobes = braidLobes(lock.center);
    expect(lobes.length).toBeGreaterThan(40);
    expect(Math.max(...lobes.flatMap((lobe) => lobe.outline.map((p) => p.y)))).toBeLessThan(0);
  });
});

describe('Moira (T-095): como se pinta', () => {
  it('cualquier mezcla se pinta en las dos vistas y en boceto, sin numeros rotos', () => {
    for (const parts of MIXES) {
      const { ctx, broken } = fakeCtx();
      for (const view of VIEWS) paintMoira(ctx, parts, view, { rim: true, glows: true }, { locks: locksLit(2), eyes: [0, 1] });
      paintMoiraSketch(ctx, parts, 300, 400);
      expect(broken, JSON.stringify(parts)).toEqual([]);
    }
  });

  it('sin brillos (calidad baja, ADR-0006) no usa ni una sombra difuminada', () => {
    for (const parts of MIXES) {
      const { ctx, blurs } = fakeCtx();
      for (const view of VIEWS) paintMoira(ctx, parts, view, { rim: true, glows: false }, MOIRA_AWAKE);
      expect(blurs).toEqual([]);
    }
  });
});
