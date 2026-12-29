import { describe, expect, it } from 'vitest';
import { COSTS, ENEMIES, FIRE, OUTBREAKS, SHIELD, SLINGSHOT, UPROOT, WORKSHOP } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { spawnEnemy, stepCombat, type Enemy } from './combat';
import { isFiringPiece, isGadget, isGadgetKind } from './gadgets';
import {
  cardPlay,
  cardTap,
  createMatch,
  createMine,
  createPlant,
  createWall,
  playCard,
  slingshotAt,
  type MatchState,
  type Sown,
} from './match';
import { sownMaxHp } from './sownHp';
import {
  elementInfusion,
  fusionBlocker,
  infuseWithElement,
  levelUpOffer,
  uprootRefund,
  uprootSown,
} from './sownActions';
import { napped } from './nap';
import { roundCount } from './outbreaks';
import { damageMultiplier } from './plants';
import { relocatePlant, relocateSourceBlocker } from './powers';
import { availableCards, isUnlocked, roundUnlocks } from './unlocks';
import { createSlingshot, infusedSlingshot, podEffect, slingshotMaxHp, slingshotSpent, slingshotStats, type Slingshot } from './slingshot';
import { firePower, snipeTarget } from './snipe';
import { findStatue, landStatue } from './statue';
import { emptyStatue } from './statueTopple';
import { hasUpgrades, NO_UPGRADES, upgradesFromParam, upgradesOf, WORKSHOP_UPGRADE_IDS } from './workshop';

/**
 * El Tirachinas (T-111): la horquilla de Ada con la liana de Patty. Se monta como la ballesta, pero nace en el nivel base y se infunde
 * (TI-01, TI-02). Lo que lanza y la zona que alcanza se prueban en `pods.test.ts`.
 */
const cell: Cell = { lane: 2, col: 1 };
const from: Cell = { lane: 0, col: 0 };

/** Partida del brote 10 que lleva el Tirachinas, como en desarrollo (`?tirachinas=`). */
const match = (balance = 5000, baseLevel = 1, powers: Parameters<typeof createMatch>[4] = []): MatchState =>
  createMatch(balance, 0, 'sasser', false, powers, baseLevel, ['slingshot']);

function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

const attacking = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, phase: 'attack' } });

const mounted = (over: Partial<Slingshot> = {}, state = match()): MatchState => put(state, cell, { ...createSlingshot(), ...over });

describe('montarlo (T-111, TI-01)', () => {
  it('es la sexta carta y ninguna ronda lo desbloquea: solo esta si la partida lo trae', () => {
    expect(isUnlocked(match(), 'slingshot')).toBe(true);
    expect(availableCards(match())).toEqual(['shooter', 'fire', 'ice', 'shield', 'crossbow', 'slingshot']);
    const without = createMatch(5000, 0, 'sasser');
    expect(isUnlocked(without, 'slingshot')).toBe(false);
    expect(availableCards(without)).not.toContain('slingshot');
    expect(cardPlay(without, 'slingshot', cell).blocker).toBe('locked');
    for (const { id } of OUTBREAKS) for (let i = 0; i < roundCount(id); i++) expect(roundUnlocks(id, i)).not.toContainEqual({ kind: 'feature', feature: 'slingshot' });
  });

  it('se monta en una casilla vacia, cuesta 250 y nace en el nivel base de la partida', () => {
    expect(cardPlay(match(), 'slingshot', cell)).toEqual({ action: 'sow', cost: 250, multiplier: 1, blocker: null });
    expect(COSTS.slingshot).toBe(250);
    const state = playCard(match(5000, 6), 'slingshot', cell);
    expect(state.balance).toBe(4750);
    expect(slingshotAt(state, cell)).toEqual({ kind: 'slingshot', level: 6, element: null, hp: SLINGSHOT.hp, reloadMs: 0 });
  });

  it('no se monta en una casilla ocupada, fuera del cesped ni sin moneda', () => {
    expect(cardPlay(put(match(), cell, createPlant()), 'slingshot', cell).blocker).toBe('occupied');
    expect(cardPlay(match(), 'slingshot', { lane: 2, col: 9 }).blocker).toBe('off-board');
    expect(cardPlay(match(249), 'slingshot', cell).blocker).toBe('insufficient-funds');
  });

  it('no sube de nivel ni se fusiona: soltarle otro encima no hace nada ni cobra', () => {
    let state = mounted();
    state = put(state, from, createPlant());
    state = put(state, { lane: 3, col: 1 }, createSlingshot());
    expect(levelUpOffer(state, cell)).toBeNull();
    expect(cardPlay(state, 'slingshot', cell).blocker).toBe('occupied');
    expect(cardTap(state, 'slingshot', cell)).toBe('release');
    expect(() => playCard(state, 'slingshot', cell)).toThrow();
    expect(fusionBlocker(state, from, cell)).toBe('no-plant');
    expect(fusionBlocker(state, cell, { lane: 3, col: 1 })).toBe('no-plant');
  });

  it('es un artilugio y una pieza que dispara', () => {
    expect(isGadget(createSlingshot())).toBe(true);
    expect(isFiringPiece(createSlingshot())).toBe(true);
    expect(isGadgetKind('slingshot')).toBe(true);
  });
});

describe('infundirlo (TI-02)', () => {
  it('con la carta cuesta 150 sea cual sea el elemento, una sola vez', () => {
    for (const element of ['fire', 'ice', 'shield'] as const) {
      const play = cardPlay(mounted(), element, cell);
      expect(play).toMatchObject({ action: 'infuse', cost: 150, blocker: null });
      expect(play.multiplier * COSTS[element]).toBeCloseTo(150, 9);
      const state = playCard(mounted(), element, cell);
      expect(state.balance).toBe(5000 - 150);
      expect(slingshotAt(state, cell)?.element).toBe(element);
      for (const other of ['fire', 'ice', 'shield'] as const) expect(cardPlay(state, other, cell).blocker).toBe('has-element');
    }
    expect(cardPlay(mounted({}, match(149)), 'fire', cell).blocker).toBe('insufficient-funds');
  });

  it('arrastrando un elemento sembrado se gasta y se paga lo que falta hasta 150', () => {
    for (const [sown, element] of [[createMine('fire'), 'fire'], [createMine('ice'), 'ice'], [createWall(), 'shield']] as const) {
      const state = put(mounted(), from, sown);
      const plan = elementInfusion(state, from, cell);
      expect(plan).toMatchObject({ cost: 150 - COSTS[element], blocker: null });
      const after = infuseWithElement(state, from, cell);
      expect(after.plants[from.lane][from.col]).toBeNull();
      expect(slingshotAt(after, cell)?.element).toBe(element);
      expect(after.balance).toBe(state.balance - (150 - COSTS[element]));
    }
    expect(elementInfusion(put(mounted({ element: 'ice' }), from, createMine('fire')), from, cell).blocker).toBe('has-element');
  });

  it('el escudo le dobla la vida y conserva la proporcion que tenia; fuego y hielo, la suya', () => {
    expect(slingshotMaxHp({ element: 'shield' })).toBe(SLINGSHOT.hp * SHIELD.hpMultiplier);
    expect(infusedSlingshot({ ...createSlingshot(), hp: 150 }, 'shield').hp).toBe(300);
    expect(infusedSlingshot({ ...createSlingshot(), hp: 150 }, 'fire').hp).toBe(150);
    expect(sownMaxHp({ ...createSlingshot(), element: 'shield' })).toBe(600);
  });

  it('la pasiva de infundir (T-105) lo cura como a una disparadora, sin pasar de su vida entera', () => {
    expect(infusedSlingshot({ ...createSlingshot(), hp: 60 }, 'fire', 0.5).hp).toBe(210);
    expect(infusedSlingshot(createSlingshot(), 'fire', 0.5).hp).toBe(SLINGSHOT.hp);
  });

  it('si dormia por Blaster, infundirlo lo despierta; conserva su nivel y su recarga', () => {
    const sling = infusedSlingshot({ ...napped(createSlingshot(4)), reloadMs: 700 }, 'ice');
    expect(sling.napMs).toBeUndefined();
    expect(sling).toMatchObject({ level: 4, reloadMs: 700, element: 'ice' });
  });

  it('cada semilla quema como la de una disparadora de su nivel; sin elemento o con escudo, nada', () => {
    expect(podEffect({ element: 'fire', level: 1 })).toEqual({ element: 'fire', burn: { dps: FIRE.burnDps, ms: FIRE.burnMs } });
    const strong = podEffect({ element: 'fire', level: 10 });
    expect(strong?.element === 'fire' && strong.burn.dps).toBeGreaterThan(FIRE.burnDps);
    expect(podEffect({ element: null, level: 1 })).toBeNull();
    expect(podEffect({ element: 'shield', level: 1 })).toBeNull();
  });
});

describe('desmontarlo y recolocarlo', () => {
  it('desmontarlo devuelve la mitad de lo gastado, infusion incluida', () => {
    expect(UPROOT.refund).toBe(0.5);
    expect(uprootRefund(mounted(), cell)).toBe(125);
    expect(slingshotSpent({ element: 'fire' })).toBe(400);
    const state = mounted({ element: 'fire', hp: 10 });
    expect(uprootRefund(state, cell)).toBe(200);
    const after = uprootSown(state, cell);
    expect(after.balance).toBe(state.balance + 200);
    expect(slingshotAt(after, cell)).toBeNull();
  });

  it('se recoloca con el invento: llega con la vida llena, su nivel, su elemento y su recarga', () => {
    const state = mounted({ level: 3, element: 'shield', hp: 40, reloadMs: 900 }, match(5000, 3, [{ id: 'relocate', level: 1 }]));
    expect(relocateSourceBlocker(state, cell)).toBeNull();
    const moved = relocatePlant(state, cell, { lane: 4, col: 6 });
    expect(slingshotAt(moved, { lane: 4, col: 6 })).toEqual({ kind: 'slingshot', level: 3, element: 'shield', hp: 600, reloadMs: 900 });
  });

  it('desde el nivel 5 del invento llega impulsado, como todo lo que dispara (T-105)', () => {
    const state = mounted({}, match(5000, 1, [{ id: 'relocate', level: 5 }]));
    expect(slingshotAt(relocatePlant(state, cell, { lane: 4, col: 6 }), { lane: 4, col: 6 })?.boost?.fireRate).toBeGreaterThan(0);
  });
});

describe('su dano y sus mejoras', () => {
  it('crece con el nivel base igual que el de la disparadora: 150 con el 1 y 725 con el 6', () => {
    for (const level of [1, 2, 5, 6, 10]) {
      expect(slingshotStats(level, NO_UPGRADES).damage).toBeCloseTo(150 * damageMultiplier({ element: null, cannons: 1, level }), 9);
    }
    expect(slingshotStats(1, NO_UPGRADES)).toEqual({ damage: 150, fireIntervalMs: 3200 });
    expect(Math.round(slingshotStats(6, NO_UPGRADES).damage)).toBe(725);
  });

  it('la horquilla sube el dano y la liana baja la recarga, cada una en 5 pasos', () => {
    expect(upgradesOf('slingshot')).toEqual(['fork', 'vine']);
    expect(WORKSHOP.fork).toHaveLength(5);
    expect(WORKSHOP.vine).toHaveLength(5);
    expect(slingshotStats(1, { fork: 5, vine: 5 })).toEqual({ damage: WORKSHOP.fork[4], fireIntervalMs: WORKSHOP.vine[4] });
    expect(slingshotStats(1, { cord: 5, bolt: 5 })).toEqual(slingshotStats(1, NO_UPGRADES));
  });

  it('el Taller aun no las vende (T-113); en desarrollo se piden con ?tirachinas=H,L', () => {
    expect(WORKSHOP_UPGRADE_IDS).toEqual(['cord', 'bolt']);
    expect(upgradesFromParam('2,3', 'slingshot')).toEqual({ fork: 2, vine: 3 });
    expect(upgradesFromParam('0,0', 'slingshot')).toEqual({});
    expect(upgradesFromParam('6,0', 'slingshot')).toBeNull();
    expect(upgradesFromParam('2', 'slingshot')).toBeNull();
    expect(hasUpgrades({ fork: 1 }, 'slingshot')).toBe(true);
    expect(hasUpgrades({ fork: 1 })).toBe(false);
  });
});

describe('con lo que ya existe', () => {
  it('cuenta como pieza que dispara para lo que crece la estatua al vaciarse (BA-07)', () => {
    const landed = attacking(landStatue(createMatch(5000, 1, 'michelangelo', true, [], 1, ['slingshot']), { lane: 2, col: 4 }).state);
    const statue = findStatue(landed) as Enemy;
    const maxHp = statue.statue?.maxHp ?? 0;
    const asked = (state: MatchState) => emptyStatue(state, { ...statue, kind: 'michelangelo' }, maxHp, state.plants).hp;
    expect(asked(put(landed, from, createSlingshot()))).toBe(asked(put(landed, from, createPlant())));
    expect(asked(put(landed, from, createSlingshot()))).toBeGreaterThan(asked(landed));
  });

  it('Spotter lo cuenta como blanco por su dano por segundo, con su nivel y sus mejoras', () => {
    expect(firePower(createSlingshot(), NO_UPGRADES)).toBeCloseTo((150 * 1000) / 3200, 9);
    const lane: Array<Sown | null> = [createPlant(), createSlingshot(6), createPlant(), null, null, null, null, null, null];
    expect(snipeTarget(lane, 8, NO_UPGRADES)).toBe(1);
  });

  it('lo muerden como a todo lo sembrado', () => {
    const at = { lane: 2, col: 3 };
    const state = spawnEnemy(attacking(put(match(), at, createSlingshot())), 'worm', 2, at.col + 0.5 + ENEMIES.worm.reach, 1000);
    let current = state;
    for (let t = 0; t < 3000; t += 50) current = stepCombat(current, 50).state;
    expect(slingshotAt(current, at)?.hp ?? 0).toBeLessThan(SLINGSHOT.hp);
  });

  it('la partida guardada lo lleva, con su nivel y su elemento; uno imposible no vale', () => {
    const state = mounted({ level: 6, element: 'shield', hp: 600 }, match(5000, 6));
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState(mounted({ hp: SLINGSHOT.hp + 1 }))).toBe(false);
    expect(isMatchState(mounted({ level: 99 }))).toBe(false);
    expect(isMatchState(mounted({ element: 'agua' as never }))).toBe(false);
    expect(isMatchState({ ...state, upgrades: { fork: 6 } })).toBe(false);
  });
});
