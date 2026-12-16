import { describe, expect, it } from 'vitest';
import { BRICK, CROSSBOW, ENEMIES, FIRE, ICE, MINE } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { enemyDamage, enemyMaxHp, mineBlast, refreshBurn, refreshSlow, spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import { coverGap, coveredIds, seedDamage, shieldsSeeds, takesCover } from './cover';
import { createMatch, createMine, createPlant, type MatchState, type Sown } from './match';
import { createShooter } from './plants';

/**
 * El Brick (T-079; BK-01 a BK-06 cerradas por Carmine el 16 dic 2026 con la recomendacion): su escudo para la mitad del golpe de
 * cada semilla y nada mas (BK-05), y las tropas que caminan y lo alcanzan se ponen a cubierto detras, en fila, a su paso
 * (BK-03); con el Brick parado, las de detras se paran y el escupidor escupe por encima (BK-04).
 */
const LANE = 2;

/** Partida del brote 7 en el ataque de su ronda 1, sin nada sembrado. */
const chernobyl = (): MatchState => {
  const state = createMatch(5000, 0, 'chernobyl');
  return { ...state, round: { ...state.round, phase: 'attack' } };
};

/** El estado con `sown` en `at`. */
function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

/** Pone tropas de `kind` en `xs` del carril, con la vida llena o con `hp`. */
function troops(state: MatchState, kind: EnemyKind, xs: readonly number[], hp?: number, lane = LANE): MatchState {
  return xs.reduce((s, x) => spawnEnemy(s, kind, lane, x, hp), state);
}

/** Avanza el combate en pasos de 50 ms durante `ms`, juntando los eventos. */
function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, () => 0.5);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

const byKind = (state: MatchState, kind: EnemyKind): Enemy[] => state.enemies.filter((e) => e.kind === kind);
const only = (state: MatchState, kind: EnemyKind): Enemy => byKind(state, kind)[0];
const hits = (events: readonly CombatEvent[]) => events.filter((e): e is Extract<CombatEvent, { type: 'hit' }> => e.type === 'hit');

describe('el Brick (T-079)', () => {
  it('tiene los numeros de la spec 11: 1000 de vida, 0,08 casillas/s, 20 de mordisco y 40 monedas', () => {
    expect(ENEMIES.brick).toMatchObject({ hp: 1000, speed: 0.08, biteDamage: 20, reward: 40, attack: 'bite' });
    expect(ENEMIES.brick.speed).toBe(ENEMIES.armored.speed / 2);
    expect(Math.round(enemyMaxHp('brick', 4))).toBe(1830);
    expect(Math.round(enemyMaxHp('brick', 6))).toBe(2755);
  });

  it('solo el Brick lleva escudo; se ponen a cubierto las tropas que caminan, no el Skipper ni los jefes (BK-03)', () => {
    expect(shieldsSeeds('brick')).toBe(true);
    for (const kind of ['copycat', 'copycatSpitter', 'copycatArmored', 'worm', 'lurker', 'minstrel'] as const) {
      expect(shieldsSeeds(kind), kind).toBe(false);
      expect(takesCover(kind), kind).toBe(true);
    }
    expect(takesCover('brick')).toBe(true);
    expect(takesCover('skipper')).toBe(false);
    for (const kind of ['creeper', 'morris', 'brain', 'elkCloner'] as const) expect(takesCover(kind), kind).toBe(false);
  });

  it('se guarda como cualquier otra tropa: la partida no cambia de forma', () => {
    const state = troops(chernobyl(), 'brick', [8]);
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
  });
});

describe('su escudo (BK-05)', () => {
  it('una semilla de 34 le quita 17; a un Copycat, 34', () => {
    expect(seedDamage({ kind: 'brick' }, 34)).toBe(17);
    expect(seedDamage({ kind: 'copycat' }, 34)).toBe(34);
    expect(BRICK.seedShare).toBe(0.5);
  });

  it('la semilla rebota en el escudo: le quita la mitad y el evento lo dice', () => {
    let state = troops(chernobyl(), 'brick', [4], 1000);
    state = { ...state, bullets: [{ id: 900, lane: LANE, x: 3.4, damage: 40, effect: null }] };
    const { state: after, events } = run(state, 100);
    expect(only(after, 'brick').hp).toBeCloseTo(980);
    expect(hits(events)).toEqual([expect.objectContaining({ damage: 20, shielded: true })]);
  });

  it('a un Copycat la semilla le da entera y no rebota', () => {
    let state = troops(chernobyl(), 'copycat', [4], 1000);
    state = { ...state, bullets: [{ id: 900, lane: LANE, x: 3.5, damage: 40, effect: null }] };
    const { events } = run(state, 100);
    expect(hits(events)).toEqual([expect.objectContaining({ damage: 40, shielded: false })]);
  });

  it('lo que deja la semilla le llega como a cualquiera: la de fuego lo quema y la de hielo lo frena (su tercio, T-084)', () => {
    const burn = { dps: 30, ms: 2000 };
    const slow = { amount: 0.5, ms: 2000 };
    let state = troops(chernobyl(), 'brick', [4], 1000);
    state = { ...state, bullets: [{ id: 900, lane: LANE, x: 3.4, damage: 0, effect: { element: 'fire', burn } }, { id: 901, lane: LANE, x: 3.4, damage: 0, effect: { element: 'ice', slow } }] };
    const after = only(run(state, 50).state, 'brick');
    expect(after.burn?.dps).toBe(refreshBurn(null, burn).dps);
    expect(after.slow?.amount).toBe(refreshSlow(null, slow, ICE.bulletSlowStacks).amount);
  });

  it('la quemadura no mira el escudo: arde lo mismo que un Copycat', () => {
    const burning = (kind: EnemyKind) => {
      const state = troops(chernobyl(), kind, [8], 1000);
      const enemy = { ...state.enemies[0], burn: { dps: FIRE.burnDps, ms: 5000 } };
      return 1000 - only(run({ ...state, enemies: [enemy] }, 1000).state, kind).hp;
    };
    expect(burning('brick')).toBeCloseTo(FIRE.burnDps);
    expect(burning('brick')).toBeCloseTo(burning('copycat'));
  });

  it('la mina y la granada le quitan todo su dano', () => {
    const mined = put(troops(chernobyl(), 'brick', [3.5], 1000), { lane: LANE, col: 3 }, { ...createMine('fire'), fuseMs: 50 });
    expect(1000 - only(run(mined, 100).state, 'brick').hp).toBeCloseTo(mineBlast('fire').damage);
    expect(MINE.blastRadius).toBeGreaterThan(0);
    const grenade = { id: 900, cell: { lane: LANE, col: 3 }, flightMs: 0, fuseMs: 50, damage: 120, radius: 1.5 };
    const thrown = { ...troops(chernobyl(), 'brick', [3.5], 1000), grenades: [grenade] };
    expect(1000 - only(run(thrown, 100).state, 'brick').hp).toBeCloseTo(120);
  });

  it('el virote lo atraviesa: 50 al Brick y un tercio a cada uno de los dos Copycat de detras', () => {
    let state = troops(chernobyl(), 'brick', [5], 5000);
    state = troops(state, 'copycat', [5 + coverGap({ kind: 'brick', clone: false }, { kind: 'copycat', clone: false })], 5000);
    state = troops(state, 'copycat', [6.4], 5000);
    state = { ...state, bolts: [{ id: 900, lane: LANE, x: 4.2, hits: [] }] };
    const { events } = run(state, 300);
    const pierced = events.filter((e): e is Extract<CombatEvent, { type: 'boltHit' }> => e.type === 'boltHit');
    expect(pierced.map((e) => Math.round(e.damage))).toEqual([CROSSBOW.damage, Math.round(CROSSBOW.damage / 3), Math.round(CROSSBOW.damage / 3)]);
    expect(pierced[0].enemyId).toBe(only(state, 'brick').id);
  });

  it('muerde lo sembrado como las demas, despacio: 20 por segundo con su fuerza', () => {
    const state = put(troops(chernobyl(), 'brick', [2.1]), { lane: LANE, col: 1 }, createPlant(createShooter()));
    const { events } = run(state, 3000);
    const bites = events.filter((e) => e.type === 'bite');
    expect(bites.length).toBeGreaterThanOrEqual(2);
    expect(enemyDamage({ kind: 'brick', level: 1 })).toBeCloseTo(22);
  });
});

describe('ponerse a cubierto (BK-03)', () => {
  const gap = coverGap({ kind: 'brick', clone: false }, { kind: 'copycat', clone: false });

  it('el Copycat que alcanza al Brick se queda detras, a su paso, sin adelantarlo', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'copycat', [7.5]);
    state = run(state, 15_000).state;
    const brick = only(state, 'brick');
    const copycat = only(state, 'copycat');
    expect(copycat.x - brick.x).toBeCloseTo(gap);
    expect(coveredIds(state.enemies).has(copycat.id)).toBe(true);
    // A su paso: en 5 s mas, los dos avanzan lo que anda el Brick.
    const later = run(state, 5000).state;
    expect(only(later, 'brick').x).toBeCloseTo(brick.x - ENEMIES.brick.speed * 5);
    expect(only(later, 'copycat').x).toBeCloseTo(copycat.x - ENEMIES.brick.speed * 5);
  });

  it('caben varias en fila, y las semillas le dan siempre al Brick mientras va delante', () => {
    let state = troops(chernobyl(), 'brick', [6], 100_000);
    state = troops(state, 'copycat', [7.2, 8, 8.6]);
    state = run(state, 15_000).state;
    const line = [...state.enemies].sort((a, b) => a.x - b.x);
    expect(line.map((e) => e.kind)).toEqual(['brick', 'copycat', 'copycat', 'copycat']);
    expect(coveredIds(state.enemies).size).toBe(3);
    for (let i = 1; i < line.length; i++) expect(line[i].x - line[i - 1].x).toBeCloseTo(coverGap(line[i - 1], line[i]));
    const shooting = put(state, { lane: LANE, col: 0 }, createPlant(createShooter()));
    const { events } = run(shooting, 4000);
    const brickId = only(state, 'brick').id;
    expect(hits(events).length).toBeGreaterThan(0);
    expect(hits(events).every((hit) => hit.enemyId === brickId && hit.shielded)).toBe(true);
  });

  it('si el Brick cae, las que iban a cubierto siguen a su paso de siempre', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'copycat', [7.2]);
    state = run(state, 10_000).state;
    state = { ...state, enemies: state.enemies.filter((e) => e.kind !== 'brick') };
    const before = only(state, 'copycat').x;
    const after = run(state, 2000).state;
    expect(only(after, 'copycat').x).toBeCloseTo(before - ENEMIES.copycat.speed * 2);
    expect(coveredIds(after.enemies).size).toBe(0);
  });

  it('con el Brick parado mordiendo, las de detras se paran; el escupidor escupe por encima (BK-04)', () => {
    let state = put(chernobyl(), { lane: LANE, col: 1 }, { ...createPlant(createShooter()), hp: 1_000_000 });
    state = troops(state, 'brick', [2.6], 1_000_000);
    state = troops(state, 'copycat', [3.6]);
    state = troops(state, 'copycatSpitter', [4.6]);
    const { state: after, events } = run(state, 20_000);
    const brick = only(after, 'brick');
    const copycat = only(after, 'copycat');
    expect(brick.attackMs).not.toBeNull();
    expect(copycat.x).toBeGreaterThan(brick.x);
    expect(copycat.x - brick.x).toBeCloseTo(gap);
    expect(copycat.attackMs).toBeNull();
    expect(events.some((e) => e.type === 'spat')).toBe(true);
    expect(events.filter((e) => e.type === 'bite').every((e) => e.type === 'bite' && e.enemyId === brick.id)).toBe(true);
  });

  it('el Skipper no se pone a cubierto: le salta por encima', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'skipper', [7]);
    state = run(state, 4000).state;
    expect(only(state, 'skipper').x).toBeLessThan(only(state, 'brick').x);
    expect(coveredIds(state.enemies).size).toBe(0);
  });

  it('dos Bricks en el mismo carril: el de detras se pone a cubierto del primero', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'brick', [6.5]);
    const [front, back] = byKind(state, 'brick');
    state = run(state, 1000).state;
    const after = new Map(state.enemies.map((e) => [e.id, e]));
    expect((after.get(back.id) as Enemy).x - (after.get(front.id) as Enemy).x).toBeGreaterThanOrEqual(0.5 - 1e-6);
    expect(coveredIds(state.enemies)).toEqual(new Set([back.id]));
  });

  it('el que sale pegado al Brick no salta hacia atras: espera a que se aleje', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'copycat', [6.3]);
    const after = run(state, 1000).state;
    expect(only(after, 'copycat').x).toBeCloseTo(6.3);
    expect(coveredIds(after.enemies).has(only(after, 'copycat').id)).toBe(true);
  });

  it('la tropa frenada por el hielo se queda atras y lo alcanza luego', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'copycat', [6 + gap]);
    state = { ...state, enemies: state.enemies.map((e) => (e.kind === 'copycat' ? { ...e, slow: { amount: 0.9, ms: 3000 } } : e)) };
    const slowed = run(state, 3000).state;
    expect(coveredIds(slowed.enemies).size).toBe(0);
    const caught = run(slowed, 10_000).state;
    expect(coveredIds(caught.enemies).size).toBe(1);
  });

  it('la copia de un Copycat que cae a cubierto nace detras, a cubierto', () => {
    let state = troops(chernobyl(), 'brick', [6], 100_000);
    state = troops(state, 'copycat', [6 + gap], 1);
    state = { ...state, bullets: [] };
    // Arde hasta caer: deja su copia donde estaba.
    const parent = only(state, 'copycat');
    state = { ...state, enemies: state.enemies.map((e) => (e.id === parent.id ? { ...e, burn: { dps: 100, ms: 100 } } : e)) };
    const born = run(state, 200).state;
    const clone = born.enemies.find((e) => e.clone) as Enemy;
    expect(clone).toBeDefined();
    expect(clone.x).toBeGreaterThan(only(born, 'brick').x);
    // Es mas pequena: se arrima lo que le sobra y queda a cubierto, sin adelantarlo.
    const after = run(born, 1000).state;
    const settled = after.enemies.find((e) => e.id === clone.id) as Enemy;
    expect(settled.x - only(after, 'brick').x).toBeCloseTo(coverGap({ kind: 'brick', clone: false }, settled));
    expect(coveredIds(after.enemies).has(clone.id)).toBe(true);
  });

  it('los jefes no se ponen a cubierto: Morris pasa por encima de la fila', () => {
    let state = troops(chernobyl(), 'brick', [6]);
    state = troops(state, 'morris', [6.8]);
    state = run(state, 25_000).state;
    expect(only(state, 'morris').x).toBeLessThan(only(state, 'brick').x);
  });

  it('sin Bricks no cambia nada: dos Copycat pegados caminan cada uno a lo suyo', () => {
    let state = troops(chernobyl(), 'copycat', [6, 6.2]);
    state = { ...state, enemies: state.enemies.map((e, i) => (i === 1 ? { ...e, haste: 2 } : e)) };
    const after = run(state, 2000).state;
    const [slow, fast] = after.enemies;
    expect(slow.x).toBeCloseTo(6 - ENEMIES.copycat.speed * 2);
    expect(fast.x).toBeCloseTo(6.2 - ENEMIES.copycat.speed * 4);
    expect(coveredIds(after.enemies).size).toBe(0);
  });
});
