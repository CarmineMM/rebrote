import { describe, expect, it } from 'vitest';
import { BOARD, ENEMIES, ENEMY_LEVELS, MICHELANGELO, OUTBREAKS } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import type { Cell } from './board';
import {
  chewPace,
  enemyFullHp,
  enemyMaxHp,
  hasTarget,
  isAsleep,
  isBoss,
  spawnEnemy,
  statueSleepHp,
  stepCombat,
  type Enemy,
} from './combat';
import { cardPlay, createMatch, createMine, createPlant, createWall, earn, type MatchState, type Sown } from './match';
import { isOutbreakOpen, isOutbreakReady, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { createIceBlock, iceWallBlocker, iceWallPushes, relocateBlocker, throwGrenade } from './powers';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import {
  bossFirstSeenRound,
  bossRoundIndex,
  createRound,
  isBossPreparing,
  roundScript,
  stepRound,
  type RoundEvent,
} from './rounds';
import { carriedFeatures, levelCapAt, newFeaturesAt, roundUnlocks, unlockedAt } from './unlocks';
import { landingLanes, SLEEPERS } from './sleepers';
import { chooseLanding, findStatue, landStatue, statueBlocks, statueCell, statueColumnAt, wakeStatue } from './statue';
import { refilledMaxHp } from './statueTopple';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 5, el de Michelangelo (T-053 lo dejo en preparacion; T-056 trae a su jefe y sus 5 rondas). Sus tropas son las de los
 * virus de arranque con el color de Michelangelo, el tope de nivel de las plantas sigue en 5 y el jefe es una estatua que duerme
 * en el tablero desde la ronda 1 (MI-01 a MI-14, decididas por Carmine el 10 dic 2026).
 */

const MICHELANGELO_ID = 'michelangelo' as const;
/** Las tropas de los virus de arranque: las de Elk Cloner y Brain (B5-01). */
const BOOT_TROOPS = ['copycat', 'copycatArmored', 'copycatSpitter', 'minstrel', 'lurker', 'lurkerSpitter', 'lurkerArmored', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
/** Los brotes de antes del 5 (desde T-065 hay uno despues, el de Melissa). */
const BEFORE = EVERY_OUTBREAK.slice(0, EVERY_OUTBREAK.indexOf(MICHELANGELO_ID));
const HOLE_X = BOARD.columns + 0.75;
const BOSS_ROUND = roundCount(MICHELANGELO_ID) - 1;
/** Azar fijo: con 0 sale siempre lo primero (el carril de arriba, el 0, y al saltar, el de arriba si lo hay). */
const FIRST = () => 0;
const LAST = () => 0.999;

const match = (index = 0, balance = 5000): MatchState => createMatch(balance, index, MICHELANGELO_ID);

/** Pone `sown` en la casilla. */
function sow(state: MatchState, cell: Cell, sown: Sown): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === cell.lane ? lane.map((s, c) => (c === cell.col ? sown : s)) : lane)) };
}

/** Acaba la preparacion de la ronda en curso: la estatua cae en su casilla. */
function attack(state: MatchState, random = FIRST): { state: MatchState; events: readonly RoundEvent[]; spawned: readonly Enemy[] } {
  return stepRound(state, state.round.prepMs, HOLE_X, random);
}

/** La partida con la estatua dormida en `cell`, en la preparacion de la ronda `index`. */
function withStatue(cell: Cell, index = 1): MatchState {
  const landed = landStatue(match(index), cell).state;
  return landed;
}

const statueOf = (state: MatchState): Enemy => findStatue(state) as Enemy;

describe('brote 5 con su jefe (T-056)', () => {
  it('es el quinto de la lista, con Michelangelo de jefe, y se abre al vencer a Morris', () => {
    expect(outbreakNumber(MICHELANGELO_ID)).toBe(5);
    expect(outbreakScript(MICHELANGELO_ID).boss).toBe('michelangelo');
    expect(isBoss('michelangelo')).toBe(true);
    expect(isOutbreakReady(MICHELANGELO_ID)).toBe(true);
    expect(isOutbreakOpen(MICHELANGELO_ID, ['creeper', 'elkCloner', 'brain'])).toBe(false);
    expect(isOutbreakOpen(MICHELANGELO_ID, BEFORE)).toBe(true);
    expect(readyOutbreaks()).toContain(MICHELANGELO_ID);
    expect(routeStops(BEFORE)).toContainEqual({ kind: 'outbreak', id: MICHELANGELO_ID, standing: 'open', current: true });
    // Tras el, el brote 6 en sombra (T-065).
    expect(routeStops(BEFORE)).toContainEqual({ kind: 'outbreak', id: 'melissa', standing: 'locked', current: false });
  });

  it('el aviso de beta ya no sale al vencerlo: desde T-123 el ultimo brote es el de Slammer', () => {
    expect(lastOutbreak()).toBe('slammer');
  });

  it('empieza con 600 monedas (B5-03), como el brote 4, y el tablero vacio', () => {
    const fresh = createMatch(undefined, 0, MICHELANGELO_ID);
    expect(fresh.balance).toBe(600);
    expect(fresh.plants.flat().every((cell) => cell === null)).toBe(true);
    expect(fresh.enemies).toEqual([]);
  });

  it('tiene 5 rondas (MI-02) y la ultima es la de su combate', () => {
    expect(roundCount(MICHELANGELO_ID)).toBe(5);
    expect(bossRoundIndex(MICHELANGELO_ID)).toBe(BOSS_ROUND);
  });

  it('trae desde la ronda 1 todo lo de los brotes 1 a 4 y no desbloquea nada nuevo (MI-12)', () => {
    expect(unlockedAt(MICHELANGELO_ID, 0)).toEqual(unlockedAt('morris', roundCount('morris') - 1));
    for (let i = 0; i < roundCount(MICHELANGELO_ID); i++) expect(newFeaturesAt(MICHELANGELO_ID, i)).toEqual([]);
  });

  it('Boxer cuenta quien fue en la ronda 4, la de antes de despertar; nadie se prepara a la derecha', () => {
    expect(bossFirstSeenRound(MICHELANGELO_ID)).toBe(3);
    for (let i = 0; i < roundCount(MICHELANGELO_ID); i++) expect(isBossPreparing(match(i)), `ronda ${i + 1}`).toBe(false);
  });
});

describe('sus tropas (B5-01) y su nivel (MI-11, Carmine, 10 dic 2026)', () => {
  const rounds = outbreakScript(MICHELANGELO_ID).rounds;
  const troops = rounds.flatMap((round) => round.groups.filter((group) => group.kind !== 'michelangelo'));
  const kinds = new Set(troops.map((group) => group.kind));

  it('saca las de los virus de arranque, todas, y ningun gusano', () => {
    expect([...kinds].sort()).toEqual([...BOOT_TROOPS].sort());
    for (const kind of kinds) expect(['elkCloner', 'brain'], kind).toContain(troopHome(kind));
  });

  it('todas salen con el color de Michelangelo; en sus brotes de origen y en el de Morris, como siempre', () => {
    for (const kind of kinds) expect(troopVariant(kind, MICHELANGELO_ID), kind).toBe(MICHELANGELO_ID);
    expect(troopVariant('copycat', 'elkCloner')).toBeNull();
    expect(troopVariant('lurker', 'brain')).toBeNull();
    expect(troopVariant('copycat', 'morris')).toBe('morris');
  });

  it('ninguna tropa al azar baja del nivel 2 ni pasa del 5', () => {
    for (const [i, round] of rounds.entries()) {
      const levels = Object.keys(round.levels ?? {}).map(Number);
      expect(Math.min(...levels), `ronda ${i + 1}`).toBe(2);
      expect(Math.max(...levels), `ronda ${i + 1}`).toBeLessThanOrEqual(5);
    }
  });

  it('suben ronda a ronda: del 2 al 3, del 2 al 4 (en la 3, mas altos) y del 2 al 5 en las dos ultimas', () => {
    expect(rounds.map((round) => round.levels)).toEqual([
      ENEMY_LEVELS.tables.from2to3,
      ENEMY_LEVELS.tables.from2to4,
      ENEMY_LEVELS.tables.from2to4Strong,
      ENEMY_LEVELS.tables.high,
      ENEMY_LEVELS.tables.high,
    ]);
    expect(Object.keys(ENEMY_LEVELS.tables.from2to3).map(Number)).toEqual([2, 3]);
    expect(Object.keys(ENEMY_LEVELS.tables.from2to4).map(Number)).toEqual([2, 3, 4]);
    expect(Object.keys(ENEMY_LEVELS.tables.from2to4Strong).map(Number)).toEqual([2, 3, 4]);
    // En la primera, mas probable cuanto mas bajo.
    const first = Object.values(ENEMY_LEVELS.tables.from2to3);
    expect([...first].sort((a, b) => b - a)).toEqual(first);
  });

  it('solo la escolta del final lleva nivel fijo, el 5, y sale con su grito antes de que despierte', () => {
    const fixed = troops.filter((group) => group.level !== undefined);
    expect(fixed.length).toBeGreaterThan(0);
    for (const group of fixed) expect(group.level).toBe(5);
    const boss = roundScript(MICHELANGELO_ID, BOSS_ROUND).groups;
    const wake = boss.findIndex((group) => group.kind === 'michelangelo');
    expect(boss.slice(0, wake).some((group) => group.shout === 'escort' && group.level === 5)).toBe(true);
    for (const round of rounds.slice(0, BOSS_ROUND)) expect(round.groups.every((group) => group.level === undefined)).toBe(true);
  });
});

describe('el tope de nivel (Carmine, 9 dic 2026)', () => {
  it('sigue en 5 en todo el brote 5, sin aviso, hasta que se diga el nuevo maximo', () => {
    for (let i = 0; i < roundCount(MICHELANGELO_ID); i++) {
      expect(levelCapAt(MICHELANGELO_ID, i), `ronda ${i + 1}`).toBe(5);
      expect(roundUnlocks(MICHELANGELO_ID, i)).toEqual([]);
    }
  });

  it('los brotes 1 a 4 siguen con su tope de 5 aunque el 5 este vencido', () => {
    for (const id of BEFORE) {
      expect(carriedFeatures(id, [...BEFORE, MICHELANGELO_ID])).toEqual(carriedFeatures(id, BEFORE));
      for (let i = 1; i < roundCount(id); i++) expect(levelCapAt(id, i), `${id} ${i + 1}`).toBe(5);
    }
  });

  it('el Invernadero tampoco cambia: hasta el 5', () => {
    expect(ownedSoFar(BEFORE).levelCap).toBe(5);
    expect(ownedSoFar(EVERY_OUTBREAK).levelCap).toBe(5);
  });
});

describe('la estatua aparece (MI-01)', () => {
  it('en la preparacion de la ronda 1 se marca su casilla: la columna 8, la mas alejada (T-061, MT-04), en un carril al azar', () => {
    expect(MICHELANGELO.startColumn).toBe(8);
    const marked = stepRound(match(), 100, HOLE_X, LAST);
    const prep = marked.state;
    expect(prep.round.landing).toEqual({ lane: BOARD.lanes - 1, col: 8 });
    expect(marked.events).toEqual([{ type: 'landingMarked', cell: { lane: BOARD.lanes - 1, col: 8 } }]);
    expect(prep.enemies).toEqual([]);
    // La marca no cambia mientras dura la preparacion, y no vuelve a avisar.
    const later = stepRound(prep, 5000, HOLE_X, FIRST);
    expect(later.state.round.landing).toEqual(prep.round.landing);
    expect(later.events).toEqual([]);
  });

  it('al empezar el ataque aparece ahi, dormida y con su vida de estatua', () => {
    const { state, events, spawned } = attack(match(), LAST);
    const statue = statueOf(state);
    expect(spawned).toEqual([statue]);
    expect(statue).toMatchObject({ kind: 'michelangelo', lane: 4, x: 8.5, statue: { awake: false, refills: 0 } });
    expect(isAsleep(statue)).toBe(true);
    expect(statue.hp).toBeCloseTo(4400, 6);
    expect(statueSleepHp()).toBeCloseTo(4400, 6);
    expect(enemyFullHp(statue)).toBeCloseTo(4400, 6);
    expect(events).toContainEqual({ type: 'statueLanded', enemyId: statue.id, from: null, to: { lane: 4, col: 8 }, crushed: null });
    expect(state.round.landing).toBeNull();
  });

  it('tambien aplasta lo que se sembrara en su casilla', () => {
    const planted = sow(stepRound(match(), 100, HOLE_X, FIRST).state, { lane: 0, col: 8 }, createPlant());
    const { state, events } = attack(planted);
    expect(state.plants[0][8]).toBeNull();
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueLanded', crushed: { lane: 0, col: 8 } }));
  });

  it('una partida que empieza mas tarde la pone donde estaria tras sus saltos', () => {
    expect([0, 1, 2, 3, 4].map((index) => statueColumnAt('michelangelo', index))).toEqual([8, 7, 6, 5, 4]);
    expect(chooseLanding(match(2), 2, FIRST)).toEqual({ lane: 0, col: 6 });
  });
});

describe('dormida, lo resiste todo (MI-03, MI-04 y MI-13)', () => {
  it('no anda ni ataca, y la planta de al lado sigue entera', () => {
    let state = sow(withStatue({ lane: 2, col: 4 }), { lane: 2, col: 3 }, createPlant());
    state = { ...state, round: { ...state.round, phase: 'attack' } };
    for (let i = 0; i < 40; i++) state = stepCombat(state, 500).state;
    expect(statueOf(state).x).toBe(4.5);
    expect(state.plants[2][3]?.hp).toBe(300);
  });

  it('las plantas solo le disparan durante el ataque', () => {
    const state = withStatue({ lane: 2, col: 4 });
    expect(hasTarget(state.enemies, { lane: 2, col: 1 }, false)).toBe(false);
    expect(hasTarget(state.enemies, { lane: 2, col: 1 }, true)).toBe(true);
    expect(hasTarget(state.enemies, { lane: 2, col: 5 }, true)).toBe(false);
  });

  it('al vaciarse vuelve llena, con un 8 % mas por cada disparadora sembrada, y suelta su moneda (en la preparacion no la tumba)', () => {
    let state = withStatue({ lane: 2, col: 4 });
    for (const lane of [0, 1, 3]) state = sow(state, { lane, col: 0 }, createPlant());
    const statue = statueOf(state);
    state = { ...state, enemies: [{ ...statue, hp: 1 }], bullets: [{ id: 99, lane: 2, x: 3.9, damage: 50, effect: null }] };
    const { state: after, events } = stepCombat(state, 50);
    const refilled = statueOf(after);
    const maxHp = 4400 * (1 + 0.08 * 3);
    expect(refilled.hp).toBeCloseTo(maxHp, 6);
    expect(refilled.statue).toEqual({ awake: false, maxHp: expect.closeTo(maxHp, 6), refills: 1, flight: null });
    expect(refilledMaxHp(MICHELANGELO, 4400, 4400, 3)).toBeCloseTo(maxHp, 6);
    expect(events).toContainEqual({ type: 'statueRefilled', enemyId: statue.id, maxHp: expect.closeTo(maxHp, 6), reward: MICHELANGELO.sleep.reward, toppled: false, at: { x: 4.5, y: 2.5 } });
    expect(events.some((event) => event.type === 'enemyKilled')).toBe(false);
  });

  it('sin disparadoras vuelve llena sin crecer; la quemadura y la granada tambien la vacian', () => {
    const base = withStatue({ lane: 2, col: 4 });
    const statue = statueOf(base);
    const burning = { ...base, enemies: [{ ...statue, hp: 1, burn: { dps: 100, ms: 1000 } }] };
    const burnt = stepCombat(burning, 50).state;
    expect(statueOf(burnt).hp).toBeCloseTo(4400, 6);
    expect(statueOf(burnt).statue?.refills).toBe(1);
    const armed = { ...createMatch(0, 1, MICHELANGELO_ID, false, [{ id: 'grenade', level: 1 }]), enemies: [{ ...statue, hp: 1 }] };
    let thrown = throwGrenade({ ...armed, round: { ...armed.round, phase: 'attack' } }, { lane: 2, col: 4 });
    for (let i = 0; i < 80; i++) thrown = stepCombat(thrown, 50).state;
    expect(statueOf(thrown).statue?.refills).toBe(1);
  });

  it('las balas chocan con ella: tapa su carril para lo que viene detras (MI-04)', () => {
    const base = withStatue({ lane: 2, col: 4 });
    const behind = spawnEnemy(base, 'copycat', 2, 7.5, undefined, 1, 4);
    const troop = behind.enemies[1];
    const shot = { ...behind, bullets: [{ id: 99, lane: 2, x: 3.9, damage: 50, effect: null }] };
    const { events } = stepCombat(shot, 50);
    expect(events).toContainEqual(expect.objectContaining({ type: 'hit', enemyId: statueOf(base).id }));
    expect(events.some((event) => event.type === 'hit' && event.enemyId === troop.id)).toBe(false);
  });

  it('las tropas pasan por su casilla sin pararse', () => {
    const base = withStatue({ lane: 2, col: 4 });
    let state = spawnEnemy(base, 'copycat', 2, 5.2, undefined, 1, 4);
    for (let i = 0; i < 40; i++) state = stepCombat(state, 100).state;
    expect(state.enemies.find((e) => e.kind === 'copycat')?.x).toBeLessThan(4.5);
  });

  it('las minas no la detectan mientras duerme (MI-13); despierta, si', () => {
    const base = sow(withStatue({ lane: 2, col: 4 }), { lane: 2, col: 3 }, createMine('fire'));
    const asleep = stepCombat(base, 50).state;
    expect(asleep.plants[2][3]).toMatchObject({ kind: 'mine', fuseMs: null });
    const awake = stepCombat(wakeStatue(base).state, 50).state;
    expect(awake.plants[2][3]).toMatchObject({ kind: 'mine', fuseMs: expect.any(Number) });
  });

  it('ocupa su casilla: ahi no se siembra, no se recoloca y no cabe el muro de hielo, que no la mueve', () => {
    const base = withStatue({ lane: 2, col: 4 });
    expect(statueCell(base)).toEqual({ lane: 2, col: 4 });
    expect(statueBlocks(base, { lane: 2, col: 4 })).toBe(true);
    expect(cardPlay(base, 'shooter', { lane: 2, col: 4 }).blocker).toBe('occupied');
    expect(cardPlay(base, 'shooter', { lane: 2, col: 3 }).blocker).toBeNull();
    const powered = { ...createMatch(5000, 1, MICHELANGELO_ID, false, [{ id: 'relocate', level: 1 }, { id: 'iceWall', level: 1 }]), enemies: base.enemies };
    const planted = sow(powered, { lane: 0, col: 0 }, createPlant());
    expect(relocateBlocker(planted, { lane: 0, col: 0 }, { lane: 2, col: 4 })).toBe('occupied');
    const attacking = { ...planted, round: { ...planted.round, phase: 'attack' as const } };
    expect(iceWallBlocker(attacking, { lane: 1, col: 4 })).toBe('occupied');
    expect(iceWallPushes(attacking, { lane: 1, col: 3 })).toEqual([]);
    // Despierta ya no ocupa casilla.
    expect(statueBlocks(wakeStatue(base).state, { lane: 2, col: 4 })).toBe(false);
  });
});

describe('salta en cada cambio de ronda (MI-06, MI-07 y MI-08)', () => {
  it('se marca al empezar la preparacion: una columna mas cerca de la salida, en el carril de arriba o de abajo', () => {
    const base = withStatue({ lane: 2, col: 5 });
    expect(stepRound(base, 100, HOLE_X, FIRST).state.round.landing).toEqual({ lane: 1, col: 4 });
    expect(stepRound(base, 100, HOLE_X, LAST).state.round.landing).toEqual({ lane: 3, col: 4 });
    const jumpLanes = (lane: number) => landingLanes(SLEEPERS.michelangelo, lane);
    expect(jumpLanes(0)).toEqual([1]);
    expect(jumpLanes(4)).toEqual([3]);
    expect(jumpLanes(2)).toEqual([1, 3]);
  });

  it('al empezar el ataque salta ahi, aplasta lo que haya sin devolver nada y se vuelve a dormir', () => {
    const marked = stepRound(withStatue({ lane: 2, col: 5 }), 100, HOLE_X, FIRST).state;
    const planted = sow(marked, { lane: 1, col: 4 }, createPlant());
    const { state, events } = attack(planted);
    const statue = statueOf(state);
    expect(statue).toMatchObject({ lane: 1, x: 4.5, statue: { awake: false } });
    expect(state.plants[1][4]).toBeNull();
    expect(state.balance).toBe(planted.balance);
    expect(events).toContainEqual({ type: 'statueLanded', enemyId: statue.id, from: { lane: 2, col: 5 }, to: { lane: 1, col: 4 }, crushed: { lane: 1, col: 4 } });
  });

  it('ni un muro ni un escudo la paran: los aplasta igual, y tambien una mina o un bloque de hielo', () => {
    for (const sown of [createWall(), createMine('ice'), createIceBlock()] as Sown[]) {
      const marked = sow(stepRound(withStatue({ lane: 2, col: 5 }), 100, HOLE_X, FIRST).state, { lane: 1, col: 4 }, sown);
      const { state } = attack(marked);
      expect(state.plants[1][4], sown.kind).toBeNull();
      expect(statueOf(state).x).toBe(4.5);
    }
  });

  it('conserva la vida que tenia y lo que crecio', () => {
    const base = withStatue({ lane: 2, col: 5 });
    const hurt = { ...base, enemies: [{ ...statueOf(base), hp: 1234, statue: { awake: false, maxHp: 6000, refills: 2, flight: null } }] };
    const statue = statueOf(attack(stepRound(hurt, 100, HOLE_X, FIRST).state).state);
    expect(statue.hp).toBe(1234);
    expect(statue.statue).toEqual({ awake: false, maxHp: 6000, refills: 2, flight: null });
  });

  it('una tropa en la casilla de destino sigue a lo suyo', () => {
    const marked = stepRound(withStatue({ lane: 2, col: 5 }), 100, HOLE_X, FIRST).state;
    const crowded = spawnEnemy(marked, 'copycat', 1, 4.5, undefined, 1, 4);
    const { state } = attack(crowded);
    const troop = crowded.enemies.find((e) => e.kind === 'copycat') as Enemy;
    expect(state.enemies.find((e) => e.kind === 'copycat')).toEqual(troop);
  });

  it('nunca sale del jardin dormida: en la columna 0 se queda en ella', () => {
    expect(chooseLanding(withStatue({ lane: 2, col: 0 }), 1, FIRST)).toEqual({ lane: 1, col: 0 });
  });

  it('la ronda acaba con ella dormida en el tablero, y sigue ahi en la siguiente', () => {
    const { state } = attack(match(), FIRST);
    const empty = { ...state, round: { ...state.round, released: roundScript(MICHELANGELO_ID, 0).groups.length } };
    const next = stepRound(empty, 50, HOLE_X, FIRST);
    expect(next.events.map((event) => event.type)).toEqual(['roundCleared', 'roundStarted']);
    expect(next.state.round.index).toBe(1);
    expect(findStatue(next.state)).toEqual(statueOf(state));
  });

  it('con 5 rondas empieza la ultima en la columna 4, con las cuatro primeras libres (T-061)', () => {
    let state = match();
    for (let index = 0; index < roundCount(MICHELANGELO_ID); index++) {
      state = attack({ ...state, round: createRound(MICHELANGELO_ID, index) }, () => 0.5).state;
    }
    expect(Math.floor(statueOf(state).x)).toBe(4);
  });
});

describe('despierta al final de la ultima ronda (MI-05, MI-09 y MI-10)', () => {
  /** La ronda del combate, con la estatua dormida en la columna 2 y los grupos de antes de despertar ya fuera. */
  function beforeWaking(): MatchState {
    const base = withStatue({ lane: 2, col: 2 }, BOSS_ROUND);
    const groups = roundScript(MICHELANGELO_ID, BOSS_ROUND).groups;
    const wake = groups.findIndex((group) => group.kind === 'michelangelo');
    return { ...base, round: { ...base.round, phase: 'attack', elapsedMs: groups[wake].atMs - 10, released: wake } };
  }

  it('cuando su guion lo dice, con el 60 % de la vida entera de Morris, y su vida ya no se recupera', () => {
    const { state, events } = stepRound(beforeWaking(), 50, HOLE_X, FIRST);
    const statue = statueOf(state);
    expect(statue.statue).toEqual({ awake: true, maxHp: enemyMaxHp('michelangelo'), refills: 0, flight: null });
    expect(ENEMIES.michelangelo.hp).toBe(ENEMIES.morris.hp * 0.6);
    expect(statue.hp).toBeCloseTo(11_880, 6);
    expect(events).toContainEqual({ type: 'statueWoke', enemyId: statue.id });
    expect(state.enemies.filter((e) => e.kind === 'michelangelo')).toHaveLength(1);
  });

  it('camina recto hacia la salida y muerde al paso lo que toca, sin pararse', () => {
    let state = sow(stepRound(beforeWaking(), 50, HOLE_X, FIRST).state, { lane: 2, col: 1 }, createPlant());
    const start = statueOf(state);
    let bites = 0;
    for (let i = 0; i < 60; i++) {
      const step = stepCombat(state, 100);
      state = step.state;
      bites += step.events.filter((event) => event.type === 'bite').length;
    }
    const statue = statueOf(state);
    expect(statue.lane).toBe(start.lane);
    expect(statue.x).toBeLessThan(start.x);
    expect(bites).toBeGreaterThan(0);
    expect(chewPace('michelangelo')).toBe(MICHELANGELO.chewPace);
  });

  it('despierta ya no vuelve llena: cae como un jefe y se gana el brote', () => {
    const awake = stepRound(beforeWaking(), 50, HOLE_X, FIRST).state;
    const statue = statueOf(awake);
    const troop = spawnEnemy(awake, 'lurker', 0, 8, undefined, 1, 5);
    const hit = { ...troop, enemies: troop.enemies.map((e) => (e.id === statue.id ? { ...e, hp: 1 } : e)), bullets: [{ id: 99, lane: 2, x: 1.9, damage: 50, effect: null }] };
    const fallen = stepCombat(hit, 50);
    expect(fallen.events).toContainEqual(expect.objectContaining({ type: 'enemyKilled', enemyId: statue.id, kind: 'michelangelo' }));
    expect(fallen.state.enemies).toEqual([]);
    const done = stepRound(fallen.state, 50, HOLE_X, FIRST);
    expect(done.events.map((event) => event.type)).toEqual(['roundCleared', 'won']);
  });

  it('si cruza el jardin, se pierde la partida', () => {
    const awake = stepRound(beforeWaking(), 50, HOLE_X, FIRST).state;
    const near = { ...awake, enemies: awake.enemies.map((e) => ({ ...e, x: 0.01 })) };
    const after = stepCombat(near, 200);
    expect(after.state.lives).toBe(0);
    expect(after.events).toContainEqual(expect.objectContaining({ type: 'enemyEscaped', kind: 'michelangelo' }));
  });

  it('si su ronda llega sin estatua (en pruebas), aparece ya despierta donde le tocaria', () => {
    const base = match(BOSS_ROUND);
    const groups = roundScript(MICHELANGELO_ID, BOSS_ROUND).groups;
    const wake = groups.findIndex((group) => group.kind === 'michelangelo');
    const ready = { ...base, round: { ...base.round, phase: 'attack' as const, elapsedMs: groups[wake].atMs - 10, released: wake } };
    const { state, spawned } = stepRound(ready, 50, HOLE_X, FIRST);
    expect(spawned).toHaveLength(1);
    expect(statueOf(state)).toMatchObject({ x: 4.5, statue: { awake: true } });
  });
});

describe('partida guardada (T-056)', () => {
  it('conserva donde esta la estatua, su vida, su estado y la casilla marcada', () => {
    const base = stepRound(withStatue({ lane: 2, col: 5 }), 100, HOLE_X, FIRST).state;
    const hurt = { ...base, enemies: [{ ...statueOf(base), hp: 999, statue: { awake: false, maxHp: 5000, refills: 1, flight: null } }] };
    const saved = decodeSave(encodeSave(hurt, null, 1));
    expect(saved?.match.enemies).toEqual(hurt.enemies);
    expect(saved?.match.round.landing).toEqual({ lane: 1, col: 4 });
    const awake = decodeSave(encodeSave(earn(wakeStatue(hurt).state, 0), null, 1));
    expect(awake?.match.enemies[0].statue?.awake).toBe(true);
  });
});
