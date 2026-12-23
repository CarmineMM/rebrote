import { describe, expect, it } from 'vitest';
import { CROSSBOW, ENEMIES } from '../config/balance';
import { decodeSave, encodeSave, isMatchState } from '../save';
import { enemyDamage, enemyLevelFactor, enemyMaxHp, enemyReward, isHidden, leavesClone, spawnEnemy, stepCombat, type CombatEvent, type EnemyKind } from './combat';
import { coveredIds, seedDamage, shieldsSeeds, takesCover } from './cover';
import { launchWheel, scatterCaltrops } from './devices';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Sown } from './match';
import { createShooter } from './plants';
import { placeIceWall, throwGrenade } from './powers';

/**
 * Las tropas de la ciudad (T-098; CT-01, Carmine, 23 dic 2026): Capper, Lid y Sprayer se juegan como el gusano, el acorazado y
 * el escupidor, y su nivel 1 vale lo que el 5 de ellos, con numeros redondos. Para lo que les hace efecto, partidas gemelas: el
 * mismo combate con la vieja y con la nueva, a la misma vida, tiene que ir igual paso a paso.
 */
const PAIRS = [
  ['capper', 'worm'],
  ['lid', 'armored'],
  ['sprayer', 'spitter'],
] as const satisfies ReadonlyArray<readonly [EnemyKind, EnemyKind]>;
const CITY_KINDS = PAIRS.map(([kind]) => kind);
const LANE = 2;
/** Vida de sobra, igual para las dos: lo que se compara es lo que les pasa, no cuando caen. */
const HP = 100_000;

const attacking = (): MatchState => {
  const state = createMatch(0, 0, 'melissa', false, [
    { id: 'grenade', level: 1 },
    { id: 'iceWall', level: 1 },
    { id: 'gearWheel', level: 1 },
    { id: 'caltrops', level: 1 },
  ]);
  return { ...state, round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
};

const sow = (state: MatchState, col: number, sown: Sown): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => (l === LANE ? lane.map((old, c) => (c === col ? sown : old)) : lane)),
});

/** Aguanta lo que le echen: el dano de las nuevas es mayor y no debe cambiar cuando se rompe. */
const sturdy = <S extends Sown>(sown: S): S => ({ ...sown, hp: 1e9 });

function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[]; track: unknown[] } {
  const events: CombatEvent[] = [];
  const track: unknown[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, () => 0.5);
    current = step.state;
    events.push(...step.events);
    track.push([
      current.enemies.map(({ id, x, hp, slow, burn, attackMs }) => ({ id, x, hp, slow, burn, attackMs })),
      current.spits.map(({ id, x }) => ({ id, x })),
      step.events.map((event) => event.type),
    ]);
  }
  return { state: current, events, track };
}

const lost = (state: MatchState): number => HP - (state.enemies[0]?.hp ?? 0);
const has = (events: readonly CombatEvent[], type: CombatEvent['type']): boolean => events.some((event) => event.type === type);

describe('sus numeros (CT-01)', () => {
  it('son los que eligio Carmine: redondos', () => {
    expect(ENEMIES.capper).toMatchObject({ hp: 530, biteDamage: 265 });
    expect(ENEMIES.lid).toMatchObject({ hp: 2120, biteDamage: 265 });
    expect(ENEMIES.sprayer).toMatchObject({ hp: 740, spitDamage: 130, range: 2.6 });
  });

  it.each(PAIRS)('%s de nivel 1 tiene la vida y el dano de %s de nivel 5, con un 2 %% de margen por el redondeo', (kind, old) => {
    expect(Math.abs(enemyMaxHp(kind, 1) / enemyMaxHp(old, 5) - 1)).toBeLessThan(0.02);
    expect(Math.abs(enemyDamage({ kind, level: 1 }) / enemyDamage({ kind: old, level: 5 }) - 1)).toBeLessThan(0.02);
  });

  it.each(PAIRS)('%s conserva lo demas de %s: velocidad, ritmo, alcance, tamano y monedas', (kind, old) => {
    const rest = (k: EnemyKind) => ({ ...ENEMIES[k], hp: 0, biteDamage: 0, spitDamage: 0 });
    expect(rest(kind)).toEqual(rest(old));
    expect(enemyReward({ kind, clone: false })).toBe(enemyReward({ kind: old, clone: false }));
  });

  it.each(CITY_KINDS)('%s sube de nivel con la curva de todas', (kind) => {
    for (const level of [2, 3, 4, 5, 10]) {
      expect(enemyMaxHp(kind, level) / enemyMaxHp(kind, 1)).toBeCloseTo(enemyLevelFactor(level));
      expect(enemyDamage({ kind, level }) / enemyDamage({ kind, level: 1 })).toBeCloseTo(enemyLevelFactor(level));
    }
  });
});

describe('se juegan como su equivalente', () => {
  it.each(CITY_KINDS)('%s no se oculta, no deja copia y no lleva escudo: la semilla le hace todo su dano', (kind) => {
    const [enemy] = spawnEnemy(attacking(), kind, LANE, 6).enemies;
    expect([isHidden(enemy), leavesClone(enemy), shieldsSeeds(kind)]).toEqual([false, false, false]);
    expect(seedDamage({ kind }, 34)).toBe(34);
    expect(takesCover(kind)).toBe(true);
  });

  /** Cada escena, con la prueba de que en ella pasa lo que dice: si no, dos partidas en las que no pasa nada serian gemelas. */
  const shooter = (element: 'fire' | 'ice' | null) => sturdy(createPlant({ ...createShooter(3), element }));
  const iceWalled = (state: MatchState): MatchState => {
    const { state: walled } = placeIceWall(state, { lane: LANE, col: 4 });
    return { ...walled, plants: walled.plants.map((lane) => lane.map((sown) => sown && sturdy(sown))) };
  };
  const SCENES: ReadonlyArray<readonly [string, (kind: EnemyKind) => MatchState, (end: ReturnType<typeof run>, kind: EnemyKind) => boolean]> = [
    ['anda y ataca un muro', (kind) => spawnEnemy(sow(attacking(), 3, sturdy(createWall())), kind, LANE, 5, HP), ({ events }, kind) => has(events, kind === 'sprayer' || kind === 'spitter' ? 'spitHit' : 'bite')],
    ['las semillas', (kind) => spawnEnemy(sow(attacking(), 1, shooter(null)), kind, LANE, 7, HP), ({ events, state }) => has(events, 'hit') && lost(state) > 0],
    ['el fuego', (kind) => spawnEnemy(sow(attacking(), 1, shooter('fire')), kind, LANE, 7, HP), ({ state }) => state.enemies[0].burn !== null],
    ['el hielo', (kind) => spawnEnemy(sow(attacking(), 1, shooter('ice')), kind, LANE, 7, HP), ({ state }) => state.enemies[0].slow !== null],
    ['la mina de fuego', (kind) => spawnEnemy(sow(attacking(), 4, { ...sturdy(createMine('fire')), fuseMs: 400 }), kind, LANE, 5, HP), ({ events, state }) => has(events, 'mineExploded') && lost(state) > 0],
    ['la mina de hielo', (kind) => spawnEnemy(sow(attacking(), 4, { ...sturdy(createMine('ice')), fuseMs: 400 }), kind, LANE, 5, HP), ({ events }) => has(events, 'mineExploded')],
    ['la granada', (kind) => throwGrenade(spawnEnemy(attacking(), kind, LANE, 5.5, HP), { lane: LANE, col: 4 }), ({ events, state }) => has(events, 'grenadeExploded') && lost(state) > 0],
    ['el muro de hielo', (kind) => iceWalled(spawnEnemy(attacking(), kind, LANE, 5.5, HP)), ({ events }) => has(events, 'bite') || has(events, 'spitHit')],
    ['la rueda dentada', (kind) => launchWheel(spawnEnemy(attacking(), kind, LANE, 6, HP), LANE), ({ events, state }) => has(events, 'wheelHit') && lost(state) > 0],
    ['los abrojos', (kind) => scatterCaltrops(spawnEnemy(attacking(), kind, LANE, 6.4, HP), { lane: LANE, col: 5 }).state, ({ events, state }) => has(events, 'caltropsStepped') && lost(state) > 0],
    ['la ballesta', (kind) => spawnEnemy(sow(attacking(), 1, sturdy(createCrossbow())), kind, LANE, 7, HP), ({ events, state }) => has(events, 'boltHit') && lost(state) >= CROSSBOW.damage],
  ];

  describe.each(PAIRS)('%s y %s', (kind, old) => {
    it.each(SCENES)('%s: la partida va igual', (_name, scene, happens) => {
      const [mine, twin] = [run(scene(kind), 8000), run(scene(old), 8000)];
      expect(happens(mine, kind)).toBe(true);
      expect(mine.track).toEqual(twin.track);
    });

    it('se pone a cubierto detras de un Brick, a la misma distancia', () => {
      const line = (k: EnemyKind) => run(spawnEnemy(spawnEnemy(attacking(), 'brick', LANE, 7, HP), k, LANE, 8.4, HP), 9000).state;
      const [mine, twin] = [line(kind), line(old)];
      expect(coveredIds(mine.enemies).has(mine.enemies[1].id)).toBe(true);
      expect(mine.enemies.map((e) => e.x)).toEqual(twin.enemies.map((e) => e.x));
    });
  });
});

describe('el disparo del Sprayer', () => {
  /** Un Sprayer que ya disparo, con la gota en el aire. */
  const flying = (): MatchState => {
    let state = spawnEnemy(sow(attacking(), 3, sturdy(createWall())), 'sprayer', LANE, 6.5);
    for (let t = 0; t < 10_000 && state.spits.length === 0; t += 50) state = stepCombat(state, 50, () => 0.5).state;
    return state;
  };

  it('dice quien lo dispara, para pintarlo y sonar como suyo, y se guarda con la partida', () => {
    const state = flying();
    expect(state.spits).toEqual([expect.objectContaining({ by: 'sprayer', damage: enemyDamage({ kind: 'sprayer', level: 1 }) })]);
    expect(decodeSave(encodeSave(state, null, 0))?.match.spits).toEqual(state.spits);
  });

  it('una guardada sin quien, o con uno que no existe, no se carga', () => {
    const state = flying();
    const [{ by: _by, ...anonymous }] = state.spits;
    expect(isMatchState(state)).toBe(true);
    expect(isMatchState({ ...state, spits: [anonymous] })).toBe(false);
    expect(isMatchState({ ...state, spits: [{ ...anonymous, by: 'nadie' }] })).toBe(false);
  });
});
