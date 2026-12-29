import { describe, expect, it } from 'vitest';
import { BRICK, FIRE, ICE, MINE, OUTBREAKS } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { bulletDamage, bulletEffect, enemyMaxHp, spawnEnemy, stepCombat, type Bullet, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import { applyEffect, immunitiesOf } from './immunity';
import { createMine, createMatch, type MatchState, type Sown } from './match';
import type { OutbreakId } from './outbreaks';
import { createShooter, type MineElement, type Shooter } from './plants';
import { createIceBlock } from './powers';
import { carriedFeatures } from './unlocks';

/**
 * Inmunidad a efectos (T-088; IE-01 a IE-05 cerradas por Carmine el 23 dic 2026): en el brote 8 el hielo hace su dano y no frena a
 * nadie, ni con semillas ni con minas. La regla vale tambien para la quemadura, aunque ningun brote la use todavia.
 */

const CODE_RED = 'codeRed' as const;
const TROOPS: EnemyKind[] = ['worm', 'armored', 'brick'];
const OTHERS = OUTBREAKS.map((outbreak) => outbreak.id).filter((id) => id !== CODE_RED);

const shooter = (element: MineElement): Shooter => ({ ...createShooter(), element });
const bullet = (id: number, x: number, element: MineElement, lane = 0): Bullet => ({
  id,
  lane,
  x,
  damage: bulletDamage(shooter(element)),
  effect: bulletEffect(shooter(element)),
});
const resisted = (events: readonly CombatEvent[]) => events.filter((e): e is Extract<CombatEvent, { type: 'resisted' }> => e.type === 'resisted');

/** Una partida en el ataque, sin nadie: el guion no saca tropas, porque aqui solo corre `stepCombat`. */
function attack(outbreak: OutbreakId = CODE_RED, defeated: readonly OutbreakId[] = []): MatchState {
  const state = createMatch(0, 0, outbreak, false, undefined, 1, carriedFeatures(outbreak, defeated));
  return { ...state, round: { ...state.round, phase: 'attack' } };
}

function sow(state: MatchState, lane: number, col: number, sown: Sown): MatchState {
  return { ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((cell, c) => (c === col ? sown : cell)) : row)) };
}

function run(state: MatchState, ms: number, stepMs = 50) {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += stepMs) {
    const step = stepCombat(current, stepMs);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

describe('a que es inmune cada brote (T-088)', () => {
  it('el 8, a la ralentizacion; los demas, a nada', () => {
    expect(immunitiesOf({ outbreak: CODE_RED })).toEqual(['slow']);
    for (const outbreak of OTHERS) expect(immunitiesOf({ outbreak })).toEqual([]);
  });
});

describe('semillas de hielo en el brote 8', () => {
  for (const kind of TROOPS) {
    it(`${kind}: la semilla le quita su vida y no lo frena`, () => {
      const base = spawnEnemy(attack(), kind, 0, 5, undefined, 1, 5);
      const { state, events } = run({ ...base, bullets: [bullet(100, 3.8, 'ice')] }, 500);
      const share = kind === 'brick' ? BRICK.seedShare : 1;
      expect(enemyMaxHp(kind, 5) - state.enemies[0].hp).toBeCloseTo(bulletDamage(shooter('ice')) * share);
      expect(state.enemies[0].slow).toBeNull();
      expect(resisted(events)).toEqual([expect.objectContaining({ enemyId: base.enemies[0].id, effect: 'slow', at: { x: expect.any(Number), y: 0.5 } })]);
      // Anda lo mismo que si no le hubieran dado.
      expect(state.enemies[0].x).toBeCloseTo(run(base, 500).state.enemies[0].x);
    });
  }

  it('se cuenta una vez por enemigo, por muchas semillas que le den', () => {
    let base = spawnEnemy(attack(), 'worm', 0, 5, undefined, 1, 5);
    base = spawnEnemy(base, 'worm', 1, 5, undefined, 1, 5);
    const [first, second] = base.enemies;
    const { state, events } = run({ ...base, bullets: [bullet(100, 4, 'ice'), bullet(101, 4, 'ice'), bullet(102, 3.5, 'ice'), bullet(103, 4, 'ice', 1)] }, 600);
    expect(events.filter((e) => e.type === 'hit')).toHaveLength(4);
    expect(resisted(events).map((e) => e.enemyId).sort()).toEqual([first.id, second.id]);
    expect(state.enemies.map((e) => e.resisted)).toEqual([['slow'], ['slow']]);
  });

  it('al que cae con esa semilla no se le cuenta', () => {
    const base = spawnEnemy(attack(), 'worm', 0, 5, 1, 1, 5);
    const { events } = run({ ...base, bullets: [bullet(100, 4, 'ice')] }, 500);
    expect(events.some((e) => e.type === 'enemyKilled')).toBe(true);
    expect(resisted(events)).toEqual([]);
  });

  it('la quemadura funciona igual, tambien con hielo encima', () => {
    const base = spawnEnemy(attack(), 'worm', 0, 5, undefined, 1, 5);
    const { state } = run({ ...base, bullets: [bullet(100, 4, 'fire'), bullet(101, 3.9, 'ice')] }, 500);
    expect(state.enemies[0].burn?.dps).toBeCloseTo(FIRE.burnDps / FIRE.burnStacks);
    expect(state.enemies[0].slow).toBeNull();
  });
});

describe('minas y muro de hielo en el brote 8', () => {
  const mined = (outbreak: OutbreakId) => {
    let state = sow(attack(outbreak), 2, 4, { ...createMine('ice'), fuseMs: 10 });
    for (const lane of [1, 2, 3]) state = spawnEnemy(state, 'worm', lane, 5, undefined, 1, 5);
    return state;
  };

  it('la mina estalla, deja la casilla libre y no frena a nadie (IE-02)', () => {
    const { state, events } = stepCombat(mined(CODE_RED), 10);
    expect(events).toContainEqual(expect.objectContaining({ type: 'mineExploded', element: 'ice', enemyIds: expect.arrayContaining(state.enemies.map((e) => e.id)) }));
    expect(state.plants[2][4]).toBeNull();
    expect(state.enemies.map((e) => e.slow)).toEqual([null, null, null]);
    expect(resisted(events)).toHaveLength(3);
    expect(MINE.blastRadius).toBeGreaterThan(1);
  });

  it('la misma mina en el brote 7 los frena a todos', () => {
    const { state, events } = stepCombat(mined('chernobyl'), 10);
    expect(state.enemies.every((e) => e.slow?.amount === ICE.blastSlow)).toBe(true);
    expect(resisted(events)).toEqual([]);
  });

  it('el muro de hielo los para igual que en el brote 7 (IE-03)', () => {
    const walled = (outbreak: OutbreakId) => run(spawnEnemy(sow(attack(outbreak), 0, 4, createIceBlock()), 'worm', 0, 5.6, undefined, 1, 5), 4_000);
    const here = walled(CODE_RED);
    const before = walled('chernobyl');
    expect(here.events.some((e) => e.type === 'bite')).toBe(true);
    expect(here.state.enemies[0].x).toBeCloseTo(before.state.enemies[0].x);
    expect(here.state.plants[0][4]).toEqual(before.state.plants[0][4]);
  });
});

describe('en los demas brotes no cambia nada', () => {
  for (const outbreak of OTHERS) {
    it(`${outbreak}: el hielo frena, tambien con el 8 vencido (regla 15)`, () => {
      const base = spawnEnemy(attack(outbreak, [...OTHERS, CODE_RED]), 'worm', 0, 5, undefined, 1, 5);
      const { state, events } = run({ ...base, bullets: [bullet(100, 4, 'ice')] }, 500);
      expect(state.enemies[0].slow?.amount).toBeCloseTo(ICE.bulletSlow / ICE.bulletSlowStacks);
      expect(state.enemies[0].resisted).toEqual([]);
      expect(resisted(events)).toEqual([]);
    });
  }
});

describe('la regla vale para cualquier efecto', () => {
  const worm = (): Enemy => spawnEnemy(attack(), 'worm', 0, 5).enemies[0];

  it('inmune a la quemadura, no arde y se frena', () => {
    const enemy = { ...worm() };
    const events: CombatEvent[] = [];
    applyEffect(enemy, bulletEffect(shooter('fire')), 1, ['burn'], events);
    applyEffect(enemy, bulletEffect(shooter('ice')), 1, ['burn'], events);
    expect(enemy.burn).toBeNull();
    expect(enemy.slow?.amount).toBe(ICE.bulletSlow);
    expect(resisted(events).map((e) => e.effect)).toEqual(['burn']);
  });

  it('inmune a los dos, cada uno se cuenta una vez', () => {
    const enemy = { ...worm() };
    const events: CombatEvent[] = [];
    for (const element of ['fire', 'ice', 'fire', 'ice'] as const) applyEffect(enemy, bulletEffect(shooter(element)), 1, ['burn', 'slow'], events);
    expect([enemy.burn, enemy.slow]).toEqual([null, null]);
    expect(resisted(events).map((e) => e.effect)).toEqual(['burn', 'slow']);
  });
});

describe('partida guardada (version 33)', () => {
  it('guarda lo que ya resistio cada enemigo, y no se carga si no se entiende', () => {
    const base = spawnEnemy(attack(), 'worm', 0, 5, undefined, 1, 5);
    const seen = run({ ...base, bullets: [bullet(100, 4, 'ice')] }, 500).state;
    expect(decodeSave(encodeSave(seen, null, 0))?.match.enemies[0].resisted).toEqual(['slow']);
    const raw = JSON.parse(encodeSave(seen, null, 0));
    raw.match.enemies[0].resisted = ['poison'];
    expect(decodeSave(JSON.stringify(raw))).toBeNull();
    delete raw.match.enemies[0].resisted;
    expect(decodeSave(JSON.stringify(raw))).toBeNull();
  });
});
