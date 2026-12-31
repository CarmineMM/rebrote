/** Comprueba las propuestas nuevas de la antiaerea (T-118): sus piezas en cada momento, de donde sale el tiro y lo que hace cada una al tirar. */
import { describe, expect, it } from 'vitest';
import { ANTIAIR } from '../../config/balance';
import { ANTIAIR_DESIGNS, ANTIAIR_LOOKS } from './catalog';
import { shotSide, volleyPoint, type Moment, type ShotSide } from './design';

const EVERY = ANTIAIR.fireIntervalMs;
const SIDES: readonly ShotSide[] = [-1, 0, 1];
const at = (change: Partial<Moment> = {}): Moment => ({ sinceMs: EVERY, everyMs: EVERY, aim: 0, side: 0, t: 0, asleep: false, ...change });

describe('las propuestas nuevas', () => {
  it.each(ANTIAIR_LOOKS)('%s: en todo momento pone piezas que existen, en su casilla', (look) => {
    const { parts, pose } = ANTIAIR_DESIGNS[look];
    for (const asleep of [false, true]) {
      for (const side of SIDES) {
        for (let sinceMs = 0; sinceMs <= EVERY; sinceMs += 40) {
          for (const { part, x, y, angle = 0, sx = 1, sy = 1, alpha = 1 } of pose(at({ sinceMs, side, asleep, aim: side, t: sinceMs / 300 }))) {
            expect(parts).toHaveProperty(part);
            expect([x, y, angle, sx, sy, alpha].every(Number.isFinite)).toBe(true);
            expect(Math.abs(x)).toBeLessThanOrEqual(88);
            expect(y).toBeLessThanOrEqual(0);
            expect(y).toBeGreaterThan(-180);
            expect(alpha).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it.each(ANTIAIR_LOOKS)('%s: despierta mira, recien tirada aprieta los ojos y dormida los cierra', (look) => {
    const face = (now: Moment) => ANTIAIR_DESIGNS[look].pose(now).map(({ part }) => part).filter((part) => ['ready', 'spent', 'asleep'].includes(part));
    expect(face(at())).toEqual(['ready']);
    expect(face(at({ sinceMs: 100 }))).toEqual(['spent']);
    expect(face(at({ asleep: true }))).toEqual(['asleep']);
  });

  it.each(ANTIAIR_LOOKS)('%s: el tiro sale de arriba y se va con su blanco', (look) => {
    const { mouth } = ANTIAIR_DESIGNS[look];
    expect(mouth(at()).y).toBeLessThan(-80);
    expect(mouth(at({ aim: -0.6, side: -1 })).x).toBeLessThan(mouth(at()).x);
    expect(mouth(at({ aim: 0.6, side: 1 })).x).toBeGreaterThan(mouth(at()).x);
  });
});

describe('el tiro', () => {
  it('el cepo tira por donde ve a su blanco; la flor y la jarra, por su carril', () => {
    expect([-1.2, 0.1, 1.2].map((aim) => shotSide(ANTIAIR_DESIGNS.flytrap, aim, 0))).toEqual([-1, 0, 1]);
    expect([-1, 0, 1].map((lanes) => shotSide(ANTIAIR_DESIGNS.radar, 1.2, lanes))).toEqual([-1, 0, 1]);
  });

  it.each(ANTIAIR_LOOKS)('%s: lo que lanza sale de su boca y llega a su blanco, en fila', (look) => {
    const { volley } = ANTIAIR_DESIGNS[look];
    const [from, to] = [{ x: 0, y: 0 }, { x: 300, y: -40 }];
    expect(volleyPoint(volley, 0, 0, from, to, 1)).toBeNull();
    const first = volleyPoint(volley, 0, 0.5, from, to, 1);
    const last = volleyPoint(volley, volley.count - 1, 0.5, from, to, 1);
    expect(first!.x).toBeGreaterThan(last!.x);
    expect(volleyPoint(volley, volley.count - 1, 0.99, from, to, 1)!.x).toBeGreaterThan(280);
  });

  it('con la recarga acortada, el cepo llega abierto al tiro siguiente', () => {
    const back = ANTIAIR_DESIGNS.flytrap.pose(at({ sinceMs: 480, everyMs: 480 })).find(({ part }) => part === 'back');
    expect(back?.sy).toBeCloseTo(1, 2);
  });
});

describe('cada una a lo suyo', () => {
  it('el cepo suelta tres de sus nueve espinas, las del lado de su blanco, y le vuelven a crecer', () => {
    const spines = (now: Moment) => ANTIAIR_DESIGNS.flytrap.pose(now).filter(({ part }) => part === 'spine');
    for (const side of SIDES) {
      expect(spines(at({ side }))).toHaveLength(9);
      const left = spines(at({ side, sinceMs: 200 }));
      expect(left).toHaveLength(6);
      if (side !== 0) expect(left.reduce((sum, { x }) => sum + x, 0) * side).toBeLessThan(0);
    }
  });

  it('la flor radar enciende la antena del carril de su blanco, solo cargada', () => {
    const glow = (now: Moment) => ANTIAIR_DESIGNS.radar.pose(now).find(({ part }) => part === 'glow');
    expect(glow(at({ sinceMs: 100 }))?.alpha).toBe(0);
    const [up, own, down] = SIDES.map((side) => glow(at({ side })));
    expect(own?.alpha).toBeGreaterThan(0.5);
    expect(up!.x < own!.x && own!.x < down!.x).toBe(true);
  });

  it('la jarra se vacia al tirar y nunca crece a lo alto; dormida, la tapa le cierra la boca', () => {
    const { pose } = ANTIAIR_DESIGNS.pitcher;
    const belly = (sinceMs: number) => pose(at({ sinceMs })).find(({ part }) => part === 'ready' || part === 'spent')!;
    const soup = (now: Moment) => pose(now).some(({ part }) => part === 'soup');
    expect(soup(at())).toBe(true);
    expect(soup(at({ sinceMs: 100 }))).toBe(false);
    for (let ms = 0; ms <= EVERY; ms += 20) expect(belly(ms).sy).toBeLessThanOrEqual(1);
    const order = pose(at({ asleep: true })).map(({ part }) => part);
    expect(order.indexOf('lid')).toBeGreaterThan(order.indexOf('lipFront'));
  });
});
