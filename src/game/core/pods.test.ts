import { describe, expect, it } from 'vitest';
import { CLONE, FIRE, ICE, OUTBREAKS, SLINGSHOT } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { coverGap } from './cover';
import { enemyMaxHp, spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import type { Dive } from './diveFight';
import { hasFlyers } from './flyers';
import { createMatch, createPlant, createWall, createMine, slingshotAt, type MatchState, type Sown } from './match';
import { infuseWithElement } from './sownActions';
import { napped } from './nap';
import { flyPods, isCrowded, podTarget, type Pod } from './pods';
import { createSlingshot, slingshotStats, type Slingshot } from './slingshot';
import { landStatue } from './statue';
import { goFullThrottle } from './throttle';

/**
 * Las vainas del Tirachinas (T-111): a quien apunta, su vuelo y la zona que alcanzan. Todos los casos, con el en el carril 2, columna 1:
 * su centro esta en 1,5, asi que apunta de la casilla 3,5 en adelante.
 */
const cell: Cell = { lane: 2, col: 1 };
const DAMAGE = SLINGSHOT.damage;
const HALF = DAMAGE * SLINGSHOT.splashShare;
const HP = 5000;

function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

const attack = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, phase: 'attack' } });

/** El brote 10 en ataque, con un Tirachinas listo en `cell`. */
const ready = (over: Partial<Slingshot> = {}, level = 1): MatchState =>
  put(attack(createMatch(5000, 0, 'sasser', false, [], level, ['slingshot'])), cell, { ...createSlingshot(level), ...over });

const troop = (state: MatchState, xs: readonly number[], { kind = 'worm', hp = HP, lane = cell.lane }: { kind?: EnemyKind; hp?: number; lane?: number } = {}): MatchState =>
  xs.reduce((s, x) => spawnEnemy(s, kind, lane, x, hp), state);

/** Sin que anden: solo cuentan las vainas. */
const still = (state: MatchState): MatchState => ({ ...state, enemies: state.enemies.map((e) => ({ ...e, haste: 1e-9 })) });

const change = (state: MatchState, index: number, over: Partial<Enemy>): MatchState => ({ ...state, enemies: state.enemies.map((e, i) => (i === index ? { ...e, ...over } : e)) });

function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

type EventOf<T extends CombatEvent['type']> = Extract<CombatEvent, { type: T }>;
const of = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) => events.filter((e): e is EventOf<T> => e.type === type);

const ids = (state: MatchState) => state.enemies.map((e) => e.id);
/** Lo que quita la primera vaina a cada enemigo, en el orden en que estaban. */
function firstBurst(state: MatchState): number[] {
  const [burst] = of(run(state, SLINGSHOT.flightMs + 100).events, 'podBurst');
  return ids(state).map((id) => burst?.hits.find((hit) => hit.enemyId === id)?.damage ?? 0);
}

/** Una vaina a punto de caer sobre `target`, en el carril 2. */
const falling = (state: MatchState, x: number, target: number | null = null, over: Partial<Pod> = {}): MatchState => ({
  ...state,
  pods: [{ id: 900, lane: cell.lane, from: 1.5, x, target, ms: 50, damage: DAMAGE, effect: null, ...over }],
});

/** Sin Tirachinas: solo la vaina que se ponga con `falling`. */
const field = (): MatchState => attack(createMatch(5000, 0, 'sasser', false, [], 1, ['slingshot']));

describe('a quien apunta', () => {
  it('al primero de su carril a 2 casillas o mas; lo que esta mas cerca no cuenta y salta al siguiente', () => {
    const state = troop(ready(), [2.5, 3.4, 5, 7]);
    expect(podTarget(state.enemies, cell)?.id).toBe(ids(state)[2]);
    expect(podTarget(troop(ready(), [3.5]).enemies, cell)).not.toBeNull();
    expect(podTarget(troop(ready(), [3.49]).enemies, cell)).toBeNull();
    expect(podTarget(troop(ready(), [5], { lane: 1 }).enemies, cell)).toBeNull();
    expect(podTarget(troop(ready(), [0.5]).enemies, cell)).toBeNull();
  });

  it('con uno pegado y nadie mas no lanza, tampoco infundido', () => {
    for (const element of [null, 'fire', 'ice'] as const) {
      const { events } = run(still(troop(ready({ element }), [2.5])), 6000);
      expect(of(events, 'podLaunched')).toEqual([]);
    }
  });

  it('no apunta a los de fuera del cesped, ocultos, en el aire ni bajo tierra', () => {
    expect(podTarget(troop(ready(), [9.6]).enemies, cell)).toBeNull();
    expect(podTarget(troop(ready(), [7], { kind: 'lurker' }).enemies, cell)).toBeNull();
    const airborne = change(troop(ready(), [6], { kind: 'skipper' }), 0, { hop: { stage: 'air', ms: 100, from: 6, to: 4 } });
    expect(podTarget(airborne.enemies, cell)).toBeNull();
    const buried = change(troop(ready(), [6]), 0, { retreat: { stage: 'burrow', ms: 100, from: 7, to: 5, fromLane: 2, toLane: 2 } });
    expect(podTarget(buried.enemies, cell)).toBeNull();
  });

  it('a la estatua dormida solo le apunta en el ataque y si no hay nadie mas (TI-03)', () => {
    const prep = put(landStatue(createMatch(5000, 1, 'michelangelo', true, [], 1, ['slingshot']), { lane: 2, col: 4 }).state, cell, createSlingshot());
    expect(podTarget(prep.enemies, cell, false)).toBeNull();
    expect(of(run(prep, 200).events, 'podLaunched')).toEqual([]);
    const alone = attack(prep);
    expect(podTarget(alone.enemies, cell)?.id).toBe(ids(alone)[0]);
    const guarded = troop(alone, [7]);
    expect(podTarget(guarded.enemies, cell)?.id).toBe(ids(guarded)[1]);
    expect(podTarget(troop(alone, [4]).enemies, cell)?.x).toBe(4);
  });

  it('sabe que no puede: con alguien pegado y nadie a quien lanzar espera con la liana floja', () => {
    expect(isCrowded(troop(ready(), [2.5]).enemies, cell)).toBe(true);
    expect(isCrowded(troop(ready(), [2.5, 6]).enemies, cell)).toBe(false);
    expect(isCrowded(ready().enemies, cell)).toBe(false);
    expect(isCrowded(troop(ready(), [2.5], { lane: 1 }).enemies, cell)).toBe(false);
  });
});

describe('lanzar', () => {
  it('una vaina cada 3,2 s, que vuela 0,9 s', () => {
    const state = still(troop(ready(), [6]));
    const first = stepCombat(state, 50);
    expect(of(first.events, 'podLaunched')).toEqual([{ type: 'podLaunched', cell, pod: expect.objectContaining({ lane: 2, from: 1.5, target: ids(state)[0], ms: SLINGSHOT.flightMs, damage: DAMAGE, effect: null }) }]);
    expect(first.state.pods).toHaveLength(1);
    expect(slingshotAt(first.state, cell)?.reloadMs).toBe(SLINGSHOT.fireIntervalMs);
    expect(of(run(first.state, 850).events, 'podBurst')).toHaveLength(0);
    const after = run(first.state, 900);
    expect(of(after.events, 'podBurst')).toHaveLength(1);
    expect(after.state.pods).toEqual([]);
    expect(of(run(state, 3200 * 3).events, 'podLaunched')).toHaveLength(3);
  });

  it('lanza por encima de lo sembrado delante', () => {
    const state = put(put(troop(ready(), [6]), { lane: 2, col: 2 }, createWall()), { lane: 2, col: 3 }, createPlant());
    expect(of(run(state, 100).events, 'podLaunched')).toHaveLength(1);
  });

  it('A toda marcha y el impulso de recolocar le dan dano y cadencia, y duermen con el', () => {
    const base = still(troop(ready(), [6]));
    const throttled = goFullThrottle({ ...base, powers: [{ id: 'fullThrottle', level: 10, charges: 1 }] });
    const [launched] = of(run(throttled, 50).events, 'podLaunched');
    expect(launched.pod.damage).toBeGreaterThan(DAMAGE);
    expect(slingshotAt(run(throttled, 50).state, cell)?.reloadMs).toBeLessThan(SLINGSHOT.fireIntervalMs);
    const boosted = put(base, cell, { ...createSlingshot(), boost: { ms: 5000, fireRate: 0.4, damage: 0.4 } });
    const step = stepCombat(boosted, 50);
    expect(of(step.events, 'podLaunched')[0].pod.damage).toBeCloseTo(DAMAGE * 1.4, 9);
    expect(slingshotAt(step.state, cell)?.reloadMs).toBeCloseTo(SLINGSHOT.fireIntervalMs / 1.4, 9);
    expect(slingshotAt(step.state, cell)?.boost?.ms).toBe(4950);
  });

  it('dormido por Blaster ni lanza ni recarga', () => {
    const state = put(still(troop(ready(), [6])), cell, { ...napped(createSlingshot()), reloadMs: 100 });
    const { state: after, events } = run(state, 500);
    expect(of(events, 'podLaunched')).toEqual([]);
    expect(slingshotAt(after, cell)?.reloadMs).toBe(100);
  });
});

describe('la zona', () => {
  it('nivel base 6 y tres Capper en fila: 725 al primero y 362 a cada uno de los otros dos', () => {
    const state = still(troop(ready({}, 6), [5, 5.4, 5.8], { kind: 'armored' }));
    expect(firstBurst(state).map((d) => Math.round(d))).toEqual([725, 362, 362]);
  });

  it('alcanza a 0,9 casillas a cada lado en su carril, tambien a los que no apunta; a los otros carriles, no', () => {
    let state = still(troop(ready(), [5, 5.9, 5.95, 4.2]));
    state = { ...state, enemies: state.enemies.map((e, i) => (i === 3 ? { ...e, x: 4.2 } : e)) };
    // El primero a mas de 2 casillas es el de 4,2: la zona llega hasta 5,1.
    expect(firstBurst(state)).toEqual([HALF, 0, 0, DAMAGE]);
    const others = still(troop(troop(ready(), [5]), [5], { lane: 1 }));
    expect(firstBurst(others)).toEqual([DAMAGE, 0]);
  });

  it('sigue a su blanco mientras anda y no le importa que cruce la distancia minima en el aire', () => {
    const state = troop(ready(), [3.55]);
    const [burst] = of(run(state, 1000).events, 'podBurst');
    expect(burst.at.x).toBeLessThan(3.5);
    expect(burst.hits).toEqual([{ enemyId: ids(state)[0], damage: DAMAGE, main: true, aloft: false }]);
  });

  it('si el blanco cae antes, revienta donde estaba y el mas adelantado de la zona se lo lleva entero', () => {
    const state = still(troop(ready(), [5, 5.5, 5.8]));
    const launched = stepCombat(state, 50).state;
    const orphan = { ...launched, enemies: launched.enemies.slice(1) };
    const [burst] = of(run(orphan, 1000).events, 'podBurst');
    expect(burst.at.x).toBeCloseTo(5, 6);
    expect(burst.hits.map((hit) => [hit.enemyId, hit.damage])).toEqual([[ids(state)[1], DAMAGE], [ids(state)[2], HALF]]);
    const empty = { ...launched, enemies: [] };
    expect(of(run(empty, 1000).events, 'podBurst')[0].hits).toEqual([]);
  });

  it('si salta mientras vuela, revienta donde estaba y no lo vuelve a seguir', () => {
    const state = still(troop(ready(), [6], { kind: 'skipper' }));
    const launched = stepCombat(state, 50).state;
    const up = stepCombat(change(launched, 0, { hop: { stage: 'air', ms: 200, from: 6, to: 4 } }), 50).state;
    expect(up.pods[0].target).toBeNull();
    const [burst] = of(run(up, 1000).events, 'podBurst');
    expect(burst.at.x).toBeCloseTo(6, 6);
    expect(burst.hits).toEqual([]);
  });

  it('por encima del Brick: a el, entero, sin lo que para su escudo, y la mitad al Copycat a cubierto detras', () => {
    const gap = coverGap({ kind: 'brick', clone: false }, { kind: 'copycat', clone: false });
    let state = troop(ready(), [6], { kind: 'brick' });
    state = still(troop(state, [6 + gap], { kind: 'copycat' }));
    expect(gap).toBeLessThanOrEqual(SLINGSHOT.blastRadius);
    expect(firstBurst(state)).toEqual([DAMAGE, HALF]);
  });

  it('un Brick delante y nadie a menos de 0,9: le da y punto', () => {
    expect(firstBurst(still(troop(ready(), [6], { kind: 'brick' })))).toEqual([DAMAGE]);
  });

  it('a los ocultos les da la zona, aunque no les apunte; a los que van por el aire o bajo tierra, no', () => {
    let state = troop(troop(field(), [5]), [5.3], { kind: 'lurker' });
    state = troop(state, [5.2, 5.4]);
    state = change(state, 2, { retreat: { stage: 'burrow', ms: 5000, from: 7, to: 5, fromLane: 2, toLane: 2 } });
    const [burst] = of(stepCombat(falling(state, 5, ids(state)[0]), 50).events, 'podBurst');
    expect(burst.hits.map((hit) => hit.enemyId)).toEqual([ids(state)[0], ids(state)[1], ids(state)[3]]);
  });

  it('los que mata caen con su premio; de los Copycat, solo los primeros dejan copia y las copias no reciben nada', () => {
    const state = still(troop(field(), [5, 5.1, 5.2, 5.3], { kind: 'copycat', hp: 10 }));
    const { state: after, events } = stepCombat(falling(state, 5, ids(state)[0]), 50);
    expect(of(events, 'enemyKilled')).toHaveLength(4);
    expect(after.enemies).toHaveLength(CLONE.maxPerBlast);
    for (const copy of after.enemies) expect(copy).toMatchObject({ clone: true, burn: null });
    expect(of(events, 'podBurst')[0].hits).toHaveLength(4);
  });
});

describe('lo que vuela (T-126)', () => {
  const AIR = DAMAGE * SLINGSHOT.airShare;
  const flyer = (state: MatchState, xs: readonly number[], hp = HP) => troop(state, xs, { kind: 'dropper', hp });
  /** Slammer o una copia en `stage`, quieto sobre el carril 2 en `x`. */
  const diver = (kind: 'slammer' | 'slammerCopy', stage: 'circling' | 'diving' | 'down', x = 5): MatchState => {
    const state = troop(field(), [x], { kind });
    const at = { x, lane: cell.lane };
    const dive = { ...(state.enemies[0].dive as Dive), stage, ms: 400, stageMs: 400, from: at, target: { lane: cell.lane, col: Math.floor(x) }, ground: stage === 'down' ? at : null };
    return change(state, 0, { dive, lane: cell.lane, x });
  };

  it('le quita el 40 %, PROVISIONAL (TI-10), y nunca mas que a uno del suelo de la zona', () => {
    expect(SLINGSHOT.airShare).toBe(0.4);
    expect(SLINGSHOT.airShare).toBeLessThanOrEqual(SLINGSHOT.splashShare);
  });

  it('apunta al primero de su carril a 2 casillas o mas, vaya por el suelo o volando', () => {
    const mixed = troop(flyer(ready(), [3.4, 4.5]), [6]);
    expect(podTarget(mixed.enemies, cell)?.id).toBe(ids(mixed)[1]);
    const behind = flyer(troop(ready(), [5]), [6]);
    expect(podTarget(behind.enemies, cell)?.id).toBe(ids(behind)[0]);
    expect(podTarget(troop(ready(), [5], { kind: 'dropper', lane: 1 }).enemies, cell)).toBeNull();
    expect(podTarget(flyer(ready(), [9.6]).enemies, cell)).toBeNull();
  });

  it('con una justo encima y nadie mas espera con la liana floja', () => {
    expect(podTarget(flyer(ready(), [3.4]).enemies, cell)).toBeNull();
    expect(isCrowded(flyer(ready(), [3.4]).enemies, cell)).toBe(true);
  });

  it('la sigue mientras vuela y le da su parte, arriba', () => {
    const state = flyer(ready(), [6]);
    const { state: after, events } = run(state, SLINGSHOT.flightMs + 50);
    const [burst] = of(events, 'podBurst');
    expect(burst.at.x).toBeLessThan(5.5);
    expect(burst.hits).toEqual([{ enemyId: ids(state)[0], damage: AIR, main: true, aloft: true }]);
    expect(after.enemies[0].hp).toBe(HP - AIR);
  });

  it('entero y con nivel base 10, una Dropper de nivel 10 cae a la segunda vaina', () => {
    const { damage } = slingshotStats(10, { fork: 5, vine: 5 });
    const hp = enemyMaxHp('dropper', 10);
    expect(Math.ceil(hp / (damage * SLINGSHOT.airShare))).toBe(2);
  });

  it('la parte es la misma si solo esta en la zona; los del suelo se llevan lo de siempre', () => {
    const state = still(troop(flyer(troop(field(), [5]), [5.2]), [5.4]));
    const [ground] = of(stepCombat(falling(state, 5, ids(state)[0]), 50).events, 'podBurst');
    expect(ground.hits.map((hit) => [hit.enemyId, hit.damage, hit.aloft])).toEqual([[ids(state)[0], DAMAGE, false], [ids(state)[2], HALF, false], [ids(state)[1], AIR, true]]);
    const [air] = of(stepCombat(falling(state, 5, ids(state)[1]), 50).events, 'podBurst');
    expect(air.hits.map((hit) => [hit.enemyId, hit.damage])).toEqual([[ids(state)[1], AIR], [ids(state)[0], HALF], [ids(state)[2], HALF]]);
  });

  it('si perdio a su blanco, el entero es para el primero del suelo, aunque vuele alguien por delante', () => {
    const state = still(troop(flyer(field(), [4.8]), [5.3]));
    const [burst] = of(stepCombat(falling(state, 5), 50).events, 'podBurst');
    expect(burst.hits.map((hit) => [hit.enemyId, hit.damage])).toEqual([[ids(state)[1], DAMAGE], [ids(state)[0], AIR]]);
  });

  it('el fuego y el hielo no prenden en lo que vuela, pero si en los de debajo', () => {
    for (const element of ['fire', 'ice'] as const) {
      const sown = infuseWithElement(put(ready(), { lane: 0, col: 0 }, createMine(element)), { lane: 0, col: 0 }, cell);
      const state = still(troop(flyer(sown, [5]), [5.5]));
      const { state: after, events } = run(state, SLINGSHOT.flightMs + 50);
      expect(of(events, 'podBurst')[0].hits[0]).toMatchObject({ enemyId: ids(state)[0], aloft: true });
      expect(after.enemies[0]).toMatchObject({ burn: null, slow: null });
      expect(element === 'fire' ? after.enemies[1].burn : after.enemies[1].slow).not.toBeNull();
    }
  });

  it('la que cae paga como derribada, no como la que se va', () => {
    const { state, events } = stepCombat(falling(flyer(field(), [5], 10), 5, 1), 50);
    expect(of(events, 'enemyKilled')).toHaveLength(1);
    expect(of(events, 'flewOff')).toHaveLength(0);
    expect(state.enemies).toEqual([]);
  });

  it('a Slammer y a sus copias les da arriba y en picado; a el, en el suelo, entero', () => {
    for (const [kind, stage, damage] of [['slammer', 'circling', AIR], ['slammer', 'diving', AIR], ['slammer', 'down', DAMAGE], ['slammerCopy', 'circling', AIR], ['slammerCopy', 'diving', AIR]] as const) {
      const state = diver(kind, stage);
      const id = ids(state)[0];
      expect(podTarget(state.enemies, cell)?.id, `${kind} ${stage}`).toBe(id);
      const near = { ...state, enemies: state.enemies.map((e) => ({ ...e })) };
      const flown = flyPods(falling(near, 5, id).pods, 50, near.enemies, () => {}, [], []);
      expect(flown).toEqual([]);
      expect(state.enemies[0].hp - near.enemies[0].hp, `${kind} ${stage}`).toBeCloseTo(damage, 6);
    }
  });

  it('apunta solo en su carril, pero sigue a la que vuela si cambia de carril; a quien va por el suelo, no', () => {
    const state = diver('slammer', 'circling');
    const id = ids(state)[0];
    const moved = (lane: number) => state.enemies.map((e) => ({ ...e, lane }));
    expect(podTarget(moved(3), cell)).toBeNull();
    const events: CombatEvent[] = [];
    const [pod] = flyPods(falling(state, 5, id, { ms: 100 }).pods, 50, moved(3), () => {}, [], events);
    expect(pod).toMatchObject({ lane: 3, target: id });
    expect(flyPods([pod], 50, moved(4), () => {}, [], events)).toEqual([]);
    expect(of(events, 'podBurst')[0]).toMatchObject({ at: { y: 4.5 }, hits: [{ enemyId: id, damage: AIR, aloft: true }] });
    const walker = troop(field(), [5]);
    const [lost] = flyPods(falling(walker, 5, ids(walker)[0], { ms: 100 }).pods, 50, walker.enemies.map((e) => ({ ...e, lane: 3 })), () => {}, [], []);
    expect(lost).toMatchObject({ lane: 2, target: null });
  });

  it('a quien esta a mitad de un salto, no (TI-11)', () => {
    const state = change(troop(field(), [5], { kind: 'skipper' }), 0, { hop: { stage: 'air', ms: 300, from: 5.2, to: 3.2 } });
    expect(podTarget(state.enemies, cell)).toBeNull();
    expect(of(stepCombat(falling(state, 5, ids(state)[0]), 50).events, 'podBurst')[0].hits).toEqual([]);
  });

  it('solo los brotes donde vuela algo lo cuentan en la ficha: hoy, el 12', () => {
    expect(OUTBREAKS.filter(({ id }) => hasFlyers(id)).map(({ id }) => id)).toEqual(['slammer']);
  });
});

describe('infundido (TI-02)', () => {
  it('el fuego quema y el hielo frena a todos los de la zona, de golpe: se abre en semillas', () => {
    expect(SLINGSHOT.seeds).toBe(3);
    for (const element of ['fire', 'ice'] as const) {
      const sown = infuseWithElement(put(ready(), { lane: 0, col: 0 }, createMine(element)), { lane: 0, col: 0 }, cell);
      const state = still(troop(sown, [5, 5.5, 7]));
      const { state: after, events } = run(state, SLINGSHOT.flightMs + 50);
      expect(of(events, 'podBurst')[0].element).toBe(element);
      const [first, second, far] = after.enemies;
      if (element === 'fire') {
        expect(first.burn?.dps).toBeCloseTo(FIRE.burnDps, 9);
        expect(second.burn?.dps).toBeCloseTo(FIRE.burnDps, 9);
        expect(far.burn).toBeNull();
      } else {
        expect(first.slow?.amount).toBeCloseTo(ICE.bulletSlow, 9);
        expect(second.slow?.amount).toBeCloseTo(ICE.bulletSlow, 9);
        expect(far.slow).toBeNull();
      }
    }
  });

  it('con escudo lanza igual, sin dejar nada', () => {
    const state = still(troop(ready({ element: 'shield', hp: 600 }), [5]));
    const { state: after, events } = run(state, SLINGSHOT.flightMs + 50);
    expect(of(events, 'podBurst')[0]).toMatchObject({ element: null });
    expect(after.enemies[0]).toMatchObject({ burn: null, slow: null, hp: HP - DAMAGE });
  });
});

describe('la partida guardada (regla 8)', () => {
  it('lleva las vainas en vuelo; una sin sentido no vale', () => {
    const state = stepCombat(troop(ready({ element: 'fire' }), [6]), 50).state;
    expect(state.pods).toHaveLength(1);
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    const [pod] = state.pods;
    expect(isMatchState({ ...state, pods: [{ ...pod, target: null }] })).toBe(true);
    for (const bad of [{ ms: SLINGSHOT.flightMs + 1 }, { ms: 0 }, { lane: 7 }, { target: 'a' }, { effect: { element: 'shield' } }]) {
      expect(isMatchState({ ...state, pods: [{ ...pod, ...bad }] })).toBe(false);
    }
    expect(isMatchState({ ...state, pods: undefined })).toBe(false);
  });
});
