import { describe, expect, it } from 'vitest';
import { GEARS, OUTBREAKS, REPLAY_REWARD } from '../config/balance';
import { addGears, gearCap, gearPayout, gearsFor, isWorkshopOpen, opensWorkshop, sanitizeGears, WORKSHOP_OUTBREAK } from './gears';
import { createMatch, type MatchState } from './match';
import { outbreakIndex, outbreakNumber, type OutbreakId } from './outbreaks';
import { settleSeeds } from './seeds';

/**
 * Engranajes (T-073, EN-02 y EN-06): la moneda del Taller de Ada. Cada brote tiene su tope, la primera victoria lo da
 * entero y repetir un 20 % (desde el brote 5, el 75 % la primera vez y el 45 % despues, 0.30.16); solo al ganar, sin azar, y desde la primera victoria contra Melissa, que abre el Taller.
 */
const LOW = () => 0;
const HIGH = () => 0.999_999;

/** Una partida de `outbreak` recien ganada, aun sin cobrar. */
const won = (outbreak: OutbreakId, replay = false): MatchState => {
  const state = createMatch(undefined, 0, outbreak, replay);
  return { ...state, round: { ...state.round, phase: 'won' } };
};

/** Una partida de `outbreak` perdida, aun sin cobrar. */
const lost = (outbreak: OutbreakId, replay = false): MatchState => ({ ...createMatch(undefined, 0, outbreak, replay), lives: 0 });

describe('engranajes: lo que da cada brote (EN-02)', () => {
  it('el tope crece 3 por brote: 10 el brote 1 y 25 el 6', () => {
    expect(GEARS).toMatchObject({ first: 10, perOutbreak: 3, replayPercent: 20, replayMin: 1 });
    expect(gearCap('creeper')).toBe(10);
    expect(gearCap('melissa')).toBe(25);
    for (const { id } of OUTBREAKS) expect(gearCap(id)).toBe(GEARS.first + GEARS.perOutbreak * outbreakIndex(id));
  });

  it('la primera victoria da el tope entero; repetir uno del 1 al 4, un 20 % hacia abajo y al menos 1', () => {
    expect(gearsFor('melissa', false)).toBe(25);
    expect(gearsFor('creeper', true)).toBe(2);
    for (const { id } of OUTBREAKS.filter((o) => outbreakNumber(o.id) < REPLAY_REWARD.from)) {
      for (const replayed of [false, true]) expect(gearsFor(id, true, replayed)).toBe(Math.max(1, Math.floor(gearCap(id) / 5)));
    }
  });

  it('desde el brote 5, repetir da el 75 % la primera vez y el 45 % despues, hacia abajo (0.30.16)', () => {
    expect([gearsFor('michelangelo', true), gearsFor('michelangelo', true, true)]).toEqual([16, 9]);
    expect([gearsFor('melissa', true), gearsFor('melissa', true, true)]).toEqual([18, 11]);
    expect([gearsFor('chernobyl', true), gearsFor('chernobyl', true, true)]).toEqual([21, 12]);
  });
});

describe('engranajes: cuando se cobran (EN-06)', () => {
  it('el Taller se abre con la primera victoria contra Melissa, y solo con esa', () => {
    expect(WORKSHOP_OUTBREAK).toBe('melissa');
    expect(isWorkshopOpen(['creeper', 'morris'])).toBe(false);
    expect(isWorkshopOpen(['creeper', 'melissa'])).toBe(true);
    expect(opensWorkshop('melissa', false)).toBe(true);
    expect(opensWorkshop('melissa', true)).toBe(false);
    for (const { id } of OUTBREAKS.filter((o) => o.id !== 'melissa')) expect(opensWorkshop(id, false)).toBe(false);
  });

  it('antes de abrir el Taller, ninguna victoria da engranajes', () => {
    for (const { id } of OUTBREAKS.filter((o) => o.id !== 'melissa')) {
      expect(gearPayout(id, true, false, false)).toBe(0);
      expect(gearPayout(id, true, true, false)).toBe(0);
    }
  });

  it('la victoria que abre el Taller ya cobra: el tope de Melissa entero', () => {
    expect(gearPayout('melissa', true, false, false)).toBe(25);
  });

  it('con el Taller abierto, cada victoria da lo suyo: el tope la primera vez y su parte al repetir', () => {
    expect(gearPayout('melissa', true, true, true)).toBe(18);
    expect(gearPayout('melissa', true, true, true, true)).toBe(11);
    expect(gearPayout('creeper', true, true, true)).toBe(2);
    expect(gearPayout('morris', true, false, true)).toBe(gearCap('morris'));
  });

  it('perder nunca da engranajes', () => {
    for (const { id } of OUTBREAKS) {
      for (const replay of [false, true]) {
        expect(gearPayout(id, false, replay, true)).toBe(0);
        expect(settleSeeds(lost(id, replay), HIGH, { workshopOpen: true }).seeds.payout?.gears).toBe(0);
      }
    }
  });
});

describe('engranajes: van en el cobro de la partida (T-073)', () => {
  it('sin azar: con cualquier tirada se cobra lo mismo', () => {
    for (const { id } of OUTBREAKS) {
      for (const replay of [false, true]) {
        const low = settleSeeds(won(id, replay), LOW, { workshopOpen: true }).seeds.payout?.gears;
        expect(settleSeeds(won(id, replay), HIGH, { workshopOpen: true }).seeds.payout?.gears).toBe(low);
        expect(low).toBe(gearsFor(id, replay));
      }
    }
  });

  it('una partida ya cobrada no paga otra vez, aunque el Taller se haya abierto despues', () => {
    const paid = settleSeeds(won('creeper'), HIGH);
    expect(paid.seeds.payout?.gears).toBe(0);
    expect(settleSeeds(paid, HIGH, { workshopOpen: true })).toBe(paid);
  });
});

describe('engranajes: el saldo', () => {
  it('se suma sin pasar del maximo y sin restar con cantidades negativas', () => {
    expect(addGears(10, 25)).toBe(35);
    expect(addGears(GEARS.maxBalance - 3, 25)).toBe(GEARS.maxBalance);
    expect(addGears(10, -5)).toBe(10);
  });

  it('lo guardado roto cuenta como 0; lo que pasa del maximo, como el maximo', () => {
    expect(sanitizeGears(140)).toBe(140);
    expect(sanitizeGears(GEARS.maxBalance + 1)).toBe(GEARS.maxBalance);
    for (const bad of [-3, 2.5, '40', null, undefined, Number.NaN]) expect(sanitizeGears(bad)).toBe(0);
  });
});
