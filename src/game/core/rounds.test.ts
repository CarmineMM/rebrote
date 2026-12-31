import { describe, expect, it } from 'vitest';
import { BOARD, COSTS, CREEPER, ENEMIES, ENEMY_LEVELS, LIVES, MELISSA, OUTBREAKS, ROUND_PREP, SEEDS } from '../config/balance';
import type { Cell } from './board';
import { enemyMaxHp, spawnEnemy, stepCombat } from './combat';
import { cardPlay, createMatch, createPlant, playCard, type MatchState } from './match';
import { fusionBlocker, fusionTargets, levelUpOffer } from './sownActions';
import { outbreakScript, roundCount, type OutbreakId } from './outbreaks';
import {
  bossFirstSeenRound,
  bossRoundIndex,
  createRound,
  isBossPreparing,
  isBossRound,
  isWon,
  roundHaste,
  roundScript,
  startAttack,
  stepRound,
  type Feature,
  type RoundEvent,
} from './rounds';
import {
  availableCards,
  carriedFeatures,
  infusableElements,
  isUnlocked,
  levelCapAt,
  levelCapRaisedAfter,
  roundUnlocks,
  unlockPresenter,
  unlockRound,
  unlockedAt,
} from './unlocks';

/** El brote 1, el de Creeper (T-018): estas reglas son las suyas. Los demas brotes se prueban en `outbreaks.test.ts`. */
const OUTBREAK_1: OutbreakId = 'creeper';
const ROUNDS = outbreakScript(OUTBREAK_1).rounds;
const ROUND_COUNT = roundCount(OUTBREAK_1);

/** Donde salen los enemigos en el juego (el agujero de su carril). */
const HOLE_X = BOARD.columns + 0.75;
const PREP = ROUND_PREP.durationMs;

/** Partida en la ronda `index` (desde 0), en su preparacion. */
const atRound = (index: number, balance = 1000) => createMatch(balance, index);

/** Ronda `index` ya en su ataque, a `elapsedMs` del principio. */
const attacking = (index: number, elapsedMs = 0, released = 0): MatchState => ({
  ...atRound(index),
  round: { index, phase: 'attack', prepMs: 0, elapsedMs, released, waiting: [], brood: null, tide: null, landing: null, doors: [], reboot: null, rebootFight: null, roof: null },
});

const withPlantAt = (state: MatchState, cell: Cell): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => lane.map((p, c) => (l === cell.lane && c === cell.col ? createPlant() : p))),
});

const types = (events: readonly RoundEvent[]) => events.map((e) => e.type);

describe('brotes (datos, T-018)', () => {
  it('cada brote tiene nombre propio, su jefe en la ultima ronda (y en ninguna otra), saldo inicial y rondas', () => {
    const ids = OUTBREAKS.map((outbreak) => outbreak.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const outbreak of OUTBREAKS) {
      expect(outbreak.rounds.length, outbreak.id).toBeGreaterThan(0);
      expect(Number.isInteger(outbreak.startingBalance) && outbreak.startingBalance > 0, outbreak.id).toBe(true);
      // T-024: un brote en preparacion (sin jefe aun) no saca jefe en ninguna ronda.
      const bossRounds = outbreak.boss === null ? 0 : 1;
      expect(bossRoundIndex(outbreak.id), outbreak.id).toBe(outbreak.boss === null ? null : outbreak.rounds.length - 1);
      expect(outbreak.rounds.filter((_, i) => isBossRound(outbreak.id, i)), outbreak.id).toHaveLength(bossRounds);
    }
  });

  it('los brotes en preparacion (T-024) van despues de todos los terminados', () => {
    const firstDraft = OUTBREAKS.findIndex((outbreak) => outbreak.boss === null);
    if (firstDraft < 0) return;
    expect(OUTBREAKS.slice(firstDraft).every((outbreak) => outbreak.boss === null)).toBe(true);
  });

  it('el primero es el de Creeper, con el saldo inicial de siempre (250)', () => {
    expect(OUTBREAKS[0]).toMatchObject({ id: 'creeper', boss: 'creeper', startingBalance: 250 });
    expect(createMatch().balance).toBe(250);
  });
});

describe('guion de las rondas (datos)', () => {
  it('el brote 1 tiene 6 rondas (10 hasta T-047 y 9 hasta T-082): la ultima es el combate contra Creeper (T-008)', () => {
    expect(ROUND_COUNT).toBe(6);
    expect(bossRoundIndex(OUTBREAK_1)).toBe(5);
    expect(ROUNDS.map((_, i) => isBossRound(OUTBREAK_1, i))).toEqual([false, false, false, false, false, true]);
  });

  it('en la ronda 6 sale Creeper por el carril del centro, detras de su escolta (T-009)', () => {
    const [escort, boss] = ROUNDS[5].groups;
    expect(ROUNDS[5].groups).toHaveLength(2);
    expect(boss).toEqual({ atMs: expect.any(Number), kind: 'creeper', lanes: [2] });
    // Un acorazado de nivel 5 (el 10 de T-010, en la escala de 0.31.5) por carril, antes que el y a su paso, con su grito.
    expect(escort).toMatchObject({ kind: 'armored', lanes: [0, 1, 2, 3, 4], level: 5, shout: 'escort' });
    expect(escort.atMs).toBeLessThan(boss.atMs);
    expect(ENEMIES.armored.speed * (escort.haste ?? 1)).toBeCloseTo(ENEMIES.creeper.speed, 9);
    const others = ROUNDS.slice(0, 5).flatMap((round) => round.groups.map((group) => group.kind));
    expect(others).not.toContain('creeper');
  });

  it('en la ronda 5 Creeper se prepara y acelera a sus tropas un 25 %; las demas van a su velocidad (T-082)', () => {
    expect(ROUNDS.map((_, i) => roundHaste(OUTBREAK_1, i))).toEqual([1, 1, 1, 1, 1.25, 1]);
    expect(ROUNDS.map((round) => round.bossPreparing ?? false)).toEqual([false, false, false, false, true, false]);
  });

  it('la ronda 5 saca mas enemigos que la 4', () => {
    const count = (index: number) => ROUNDS[index].groups.reduce((sum, group) => sum + group.lanes.length, 0);
    expect(count(4)).toBeGreaterThan(count(3));
  });

  /** Enemigos de cada tipo que saca la ronda `index`. */
  const tally = (index: number) =>
    ROUNDS[index].groups.reduce<Record<string, number>>((sum, g) => ({ ...sum, [g.kind]: (sum[g.kind] ?? 0) + g.lanes.length }), {});

  it('las oleadas de antes en su ronda nueva (T-082): la 1 con las parejas de la antigua 2; la 2, la 3, la 4 y la 5, las de la 3, la 4, la 6 y la 7', () => {
    expect(tally(0)).toEqual({ worm: 12 });
    expect(tally(1)).toEqual({ worm: 19, armored: 1 });
    expect(tally(2)).toEqual({ worm: 12, armored: 5, spitter: 2 });
    expect(tally(3)).toEqual({ worm: 13, armored: 5, spitter: 5 });
    // T-009: un 50 % mas de cada tipo que antes de T-009 (33 gusanos, 8 acorazados y 8 escupidores), hacia arriba.
    expect(tally(4)).toEqual({ worm: 50, armored: 12, spitter: 12 });
  });

  it('niveles de los enemigos (T-009, T-082): la ronda 1 de nivel 1; las 2 y 3, del 1 al 2; de la 4 a la 6, del 1 al 3', () => {
    const { early, firstMid, firstLate } = ENEMY_LEVELS.tables;
    expect(ROUNDS.map((round) => round.levels ?? null)).toEqual([null, early, early, firstMid, firstLate, firstLate]);
    const levels = (table: Record<number, number>) => Object.keys(table).map(Number);
    const weight = (table: Record<number, number>, level: number) => table[level];
    // Del 1 al 4, mas probable cuanto mas bajo.
    expect(levels(early)).toEqual([1, 2]);
    expect(weight(early, 1)).toBeGreaterThan(weight(early, 2));
    expect(levels(firstMid)).toEqual([1, 2, 3]);
    expect(levels(firstLate)).toEqual([1, 2, 3]);
    expect(Math.max(...Object.values(firstLate))).toBe(weight(firstLate, 2));
  });

  it('las tablas de los demas brotes: del 1 al 4 con el pico en el 2 y del 1 al 5 con el pico en el 3 (0.31.5)', () => {
    const { mid, late } = ENEMY_LEVELS.tables;
    const levels = (table: Record<number, number>) => Object.keys(table).map(Number);
    expect(levels(mid)).toEqual([1, 2, 3, 4]);
    expect(Math.max(...Object.values(mid))).toBe(mid[2]);
    expect(levels(late)).toEqual([1, 2, 3, 4, 5]);
    expect(Math.max(...Object.values(late))).toBe(late[3]);
  });

  it('T-082 (B6-03): el brote 1 tiene tope de nivel 3 para sus tropas al azar y las copias de Creeper; su escolta, 5; los demas brotes, sin tope', () => {
    expect(outbreakScript(OUTBREAK_1).troopLevelCap).toBe(3);
    for (const round of ROUNDS) if (round.levels) expect(Math.max(...Object.keys(round.levels).map(Number))).toBeLessThanOrEqual(3);
    expect(ROUNDS.flatMap((round) => round.groups.filter((group) => group.level !== undefined).map((group) => group.level))).toEqual([5]);
    expect(Math.max(...Object.keys(CREEPER.copyLevels).map(Number))).toBe(3);
    for (const outbreak of OUTBREAKS.slice(1)) expect(outbreak.troopLevelCap, outbreak.id).toBeUndefined();
  });

  it('0.31.5: en los brotes 1 a 8 ninguna tropa pasa del nivel 5; con nivel fijo, el 5 solo lo llevan los aliados de los jefes, salvo en el 8 (T-087), donde lo llevan todas', () => {
    // El 9 va del 5 al 9 (T-092, NI-03), los Bricks del 10 y el 11, hasta el 8 (T-099, SS-03; T-109, BL-02), y el 12, del 10 al 14 (T-121, SM-07): sus niveles, en sus tests.
    for (const outbreak of OUTBREAKS.filter(({ id }) => !['nimda', 'sasser', 'blaster', 'slammer'].includes(id))) {
      outbreak.rounds.forEach((round, index) => {
        if (round.levels) expect(Math.max(...Object.keys(round.levels).map(Number)), outbreak.id).toBeLessThanOrEqual(5);
        for (const group of round.groups) {
          expect(group.level ?? 1, outbreak.id).toBeLessThanOrEqual(5);
          if (outbreak.id === 'codeRed') continue;
          if (group.level === 5 && group.shout !== 'mail' && group.haste !== MELISSA.send.haste) expect(index, outbreak.id).toBe(outbreak.rounds.length - 1);
        }
      });
    }
  });

  it('cada grupo saca enemigos validos por carriles del tablero, sin repetir carril, y los grupos van en orden', () => {
    for (const round of ROUNDS) {
      expect(round.groups.length).toBeGreaterThan(0);
      round.groups.forEach((group, i) => {
        expect(Object.keys(ENEMIES)).toContain(group.kind);
        expect(group.lanes.length).toBeGreaterThan(0);
        expect(new Set(group.lanes).size).toBe(group.lanes.length);
        group.lanes.forEach((lane) => {
          expect(Number.isInteger(lane)).toBe(true);
          expect(lane).toBeGreaterThanOrEqual(0);
          expect(lane).toBeLessThan(BOARD.lanes);
        });
        expect(group.atMs).toBeGreaterThanOrEqual(i === 0 ? 0 : round.groups[i - 1].atMs);
      });
    }
  });

  it('un concepto por ronda, en el orden de la spec (T-009)', () => {
    // T-067: subir de nivel ya no llega aqui, sino en la ronda 1 del brote 2.
    // T-082 (B6-01): las dos minas, juntas en la ronda 2.
    const unlocks: Feature[][] = [['shooter'], ['fireMine', 'iceMine'], ['fireInfuse', 'iceInfuse'], ['fuse'], [], []];
    expect(ROUNDS.map((round) => [...round.unlocks])).toEqual(unlocks);
  });

  it('el acorazado llega en la ronda 2 y el escupidor en la 3 (T-009, T-082)', () => {
    const firstRound = (kind: string) => ROUNDS.findIndex((round) => round.groups.some((g) => g.kind === kind)) + 1;
    expect(firstRound('worm')).toBe(1);
    expect(firstRound('armored')).toBe(2);
    expect(firstRound('spitter')).toBe(3);
  });
});

describe('el jefe asomado y el jefe en su pelea (T-089)', () => {
  it('en ningun brote sigue asomado a la derecha cuando ya ha salido al tablero', () => {
    for (const { id, boss } of OUTBREAKS) {
      const index = bossRoundIndex(id);
      if (!boss || index === null) continue;
      expect(roundScript(id, index).bossPreparing ?? false, id).toBe(false);
      const start = createMatch(0, index, id);
      const released = roundScript(id, index).groups.length;
      expect(isBossPreparing({ ...start, round: { ...start.round, phase: 'attack', released } }), id).toBe(false);
    }
  });
});

describe('desbloqueo', () => {
  it('lo de cada ronda se suma a lo de las anteriores', () => {
    expect([...unlockedAt(OUTBREAK_1, 0)]).toEqual(['shooter']);
    expect([...unlockedAt(OUTBREAK_1, 1)]).toEqual(['shooter', 'fireMine', 'iceMine']);
    expect(unlockedAt(OUTBREAK_1, ROUND_COUNT - 1).size).toBe(6);
    expect(unlockRound(OUTBREAK_1, 'levelUp')).toBeNull();
    expect(unlockRound(OUTBREAK_1, 'iceMine')).toBe(1);
    expect(unlockRound(OUTBREAK_1, 'fireInfuse')).toBe(2);
    expect(unlockRound(OUTBREAK_1, 'fuse')).toBe(3);
  });

  it('en la bandeja solo aparecen las cartas que ya se pueden jugar', () => {
    expect(availableCards(atRound(0))).toEqual(['shooter']);
    expect(availableCards(atRound(1))).toEqual(['shooter', 'fire', 'ice']);
    expect(availableCards(atRound(2))).toEqual(['shooter', 'fire', 'ice']);
  });

  it('las dos minas llegan en la ronda 2 e infundir los dos en la 3 (T-009, T-082)', () => {
    const empty = { lane: 2, col: 4 };
    const plant = { lane: 1, col: 1 };
    const sow = (round: number, card: 'fire' | 'ice') => cardPlay(atRound(round), card, empty).blocker;
    const infuse = (round: number, card: 'fire' | 'ice') => cardPlay(withPlantAt(atRound(round), plant), card, plant);
    expect(sow(0, 'fire')).toBe('locked');
    expect(sow(0, 'ice')).toBe('locked');
    expect(sow(1, 'fire')).toBeNull();
    expect(sow(1, 'ice')).toBeNull();
    expect(infuse(1, 'fire')).toMatchObject({ action: 'infuse', blocker: 'locked' });
    expect(infuse(1, 'ice').blocker).toBe('locked');
    expect(infuse(2, 'fire')).toMatchObject({ action: 'infuse', blocker: null, cost: COSTS.fire });
    expect(infuse(2, 'ice').blocker).toBeNull();
    expect(infusableElements(atRound(1))).toEqual([]);
    expect(infusableElements(atRound(2))).toEqual(['fire', 'ice']);
    expect(() => playCard(atRound(0), 'fire', empty)).toThrow();
  });

  it('subir de nivel no llega en el brote 1, sino en la ronda 1 del brote 2 (T-067)', () => {
    const cell = { lane: 0, col: 0 };
    for (let i = 0; i < ROUND_COUNT; i++) expect(levelUpOffer(withPlantAt(atRound(i), cell), cell)?.blocker, `ronda ${i + 1}`).toBe('locked');
    expect(unlockRound('elkCloner', 'levelUp')).toBe(0);
    expect(levelUpOffer(withPlantAt(createMatch(1000, 0, 'elkCloner'), cell), cell)?.blocker).toBeNull();
    // Rejugar el brote 1 con el 2 vencido lo trae desde la ronda 1 (regla 15), con el tope del brote 1.
    expect(carriedFeatures(OUTBREAK_1, ['elkCloner'])).toContain('levelUp');
    expect(carriedFeatures(OUTBREAK_1, [])).not.toContain('levelUp');
  });

  it('el tope de nivel es 5 en todo el brote 1 (T-010), aunque alli aun no se suba (T-067)', () => {
    expect(ROUNDS.map((_, i) => levelCapAt(OUTBREAK_1, i))).toEqual([5, 5, 5, 5, 5, 5]);
    expect(levelCapRaisedAfter(OUTBREAK_1, 0, 5)).toBeNull();
    expect(levelCapRaisedAfter(OUTBREAK_1, 4, 5)).toBeNull();
  });

  it('lo nuevo de cada ronda para el aviso que hay que aceptar (T-009); la ronda 1 y las de despues de fusionar no avisan (T-010)', () => {
    expect(ROUNDS[0].quiet).toBe(true);
    expect(ROUNDS.map((_, i) => roundUnlocks(OUTBREAK_1, i))).toEqual([
      [],
      [
        { kind: 'feature', feature: 'fireMine' },
        { kind: 'feature', feature: 'iceMine' },
      ],
      [
        { kind: 'feature', feature: 'fireInfuse' },
        { kind: 'feature', feature: 'iceInfuse' },
      ],
      [{ kind: 'feature', feature: 'fuse' }],
      [],
      [],
    ]);
  });

  it('fusionar llega en la ronda 4 (T-082)', () => {
    const a = { lane: 0, col: 0 };
    const b = { lane: 4, col: 8 };
    const pair = (round: number) => withPlantAt(withPlantAt(atRound(round), a), b);
    expect(fusionBlocker(pair(2), a, b)).toBe('locked');
    expect(fusionTargets(pair(2), a)).toEqual([]);
    expect(fusionBlocker(pair(3), a, b)).toBeNull();
    expect(isUnlocked(pair(3), 'fuse')).toBe(true);
  });
});

describe('preparacion', () => {
  it('la partida empieza en la preparacion de la ronda 1', () => {
    const match = createMatch();
    expect(match.round).toEqual({ index: 0, phase: 'prep', prepMs: PREP, elapsedMs: 0, released: 0, waiting: [], brood: null, tide: null, landing: null, doors: [], reboot: null, rebootFight: null, roof: null });
    expect(match.spits).toEqual([]);
  });

  it('cuenta atras sin sacar enemigos y luego empieza el ataque; lo que sobra del paso cuenta para el', () => {
    const waiting = stepRound(createMatch(), PREP - 1, HOLE_X);
    expect(waiting.events).toEqual([]);
    expect(waiting.state.round).toMatchObject({ phase: 'prep', prepMs: 1 });
    const started = stepRound(waiting.state, 101, HOLE_X);
    expect(started.events).toEqual([{ type: 'attackStarted', index: 0 }]);
    expect(started.state.round).toMatchObject({ phase: 'attack', elapsedMs: 100 });
  });

  it('el jugador puede adelantar el ataque; fuera de la preparacion no cambia nada', () => {
    const now = stepRound(startAttack(createMatch()), 0, HOLE_X);
    expect(types(now.events)).toEqual(['attackStarted']);
    expect(now.state.round.phase).toBe('attack');
    const running = attacking(0, 5000);
    expect(startAttack(running)).toBe(running);
  });

  it('tiene preparacion antes de cada ronda: entre rondas se puede sembrar', () => {
    const cleared = stepRound(attacking(0, 999_999, ROUNDS[0].groups.length), 16, HOLE_X).state;
    expect(cleared.round).toEqual(createRound(OUTBREAK_1, 1));
    expect(cardPlay(cleared, 'shooter', { lane: 2, col: 2 }).blocker).toBeNull();
  });
});

describe('ataque', () => {
  it('saca cada grupo a su hora, un enemigo por carril, en el agujero y con la vida llena', () => {
    const [first] = ROUNDS[0].groups;
    const before = stepRound(attacking(0), first.atMs - 1, HOLE_X);
    expect(before.spawned).toEqual([]);
    const out = stepRound(before.state, 1, HOLE_X);
    expect(out.spawned.map((e) => [e.kind, e.lane, e.x, e.hp])).toEqual(first.lanes.map((lane) => [first.kind, lane, HOLE_X, enemyMaxHp(first.kind)]));
    expect(out.spawned.every((e) => e.haste === 1)).toBe(true);
    expect(out.state.enemies).toEqual(out.spawned);
    expect(out.state.round.released).toBe(1);
  });

  it('salen con el nivel de la tabla de la ronda; en la 1, de nivel 1 y con la vida de su nivel (T-009)', () => {
    const [first] = ROUNDS[2].groups;
    // 0,95 cae en el nivel mas alto de la tabla de las rondas 3 y 4.
    const { spawned } = stepRound(attacking(2), first.atMs, HOLE_X, () => 0.95);
    expect(spawned.map((e) => [e.level, e.hp])).toEqual(first.lanes.map(() => [2, enemyMaxHp(first.kind, 2)]));
    const low = stepRound(attacking(0), ROUNDS[0].groups[0].atMs, HOLE_X, () => 0.95).spawned;
    expect(low.every((e) => e.level === 1)).toBe(true);
  });

  it('la escolta de Creeper sale de nivel 5 (tambien con el tope de T-082) y a su paso, con su grito, y despues sale el (T-009)', () => {
    const [escort, boss] = ROUNDS[5].groups;
    const out = stepRound(attacking(5), escort.atMs, HOLE_X, () => 0.01);
    expect(out.events).toEqual([{ type: 'shout', shout: 'escort' }]);
    expect(out.spawned.map((e) => [e.kind, e.lane, e.level, e.haste, e.hp])).toEqual(
      escort.lanes.map((lane) => ['armored', lane, 5, escort.haste, enemyMaxHp('armored', 5)]),
    );
    const later = stepRound(out.state, boss.atMs - escort.atMs, HOLE_X);
    expect(later.spawned.map((e) => e.kind)).toEqual(['creeper']);
  });

  it('en la ronda 5 los enemigos salen acelerados (T-008, T-082) y sin pasar del nivel 3', () => {
    for (const index of [4]) {
      const [first] = ROUNDS[index].groups;
      const { spawned } = stepRound(attacking(index), first.atMs, HOLE_X);
      expect(spawned.length).toBeGreaterThan(0);
      expect(spawned.every((e) => e.haste === roundHaste(OUTBREAK_1, index))).toBe(true);
      const high = stepRound(attacking(index), first.atMs, HOLE_X, () => 0.999).spawned;
      expect(high.every((e) => e.level === 3)).toBe(true);
    }
  });

  it('el Creeper sale con la vida llena, sin nivel y sin saltos gastados', () => {
    const group = ROUNDS[5].groups[1];
    const { spawned } = stepRound(attacking(5, group.atMs - 1, 1), 1, HOLE_X);
    expect(spawned).toEqual([expect.objectContaining({ kind: 'creeper', lane: 2, x: HOLE_X, hp: enemyMaxHp('creeper'), haste: 1, level: 1, jump: null, jumpsUsed: 0 })]);
  });

  it('un paso largo saca todos los grupos que tocan', () => {
    const groups = ROUNDS[4].groups;
    const out = stepRound(attacking(4), groups[2].atMs, HOLE_X);
    expect(out.state.round.released).toBe(3);
    expect(out.spawned).toHaveLength(groups[0].lanes.length + groups[1].lanes.length + groups[2].lanes.length);
    expect(out.spawned.map((e) => e.kind)).toEqual(groups.slice(0, 3).flatMap((g) => g.lanes.map(() => g.kind)));
  });

  it('no termina mientras queden enemigos por salir o vivos', () => {
    const groups = ROUNDS[0].groups;
    const pending = stepRound(attacking(0, 0, 0), 1, HOLE_X);
    expect(types(pending.events)).not.toContain('roundCleared');
    const allOut = attacking(0, groups[groups.length - 1].atMs, groups.length);
    const alive = spawnEnemy(allOut, 'worm', 0, 5);
    const step = stepRound(alive, 16, HOLE_X);
    expect(step.events).toEqual([]);
    expect(step.state.round.phase).toBe('attack');
  });
});

describe('fin de ronda', () => {
  const lastGroupOut = (index: number) => attacking(index, 999_999, ROUNDS[index].groups.length);

  it('sin enemigos por salir ni vivos, pasa a la preparacion de la siguiente con su aviso', () => {
    // El azar mas bajo: la ronda da el minimo de sus semillas (T-020).
    const { state, events } = stepRound(lastGroupOut(2), 16, HOLE_X, () => 0);
    const seeds = Math.floor((SEEDS.round * SEEDS.firstPercent.min) / 100);
    expect(events).toEqual([
      { type: 'roundCleared', index: 2, seeds, bonus: 0 },
      { type: 'roundStarted', index: 3 },
    ]);
    expect(state.round).toEqual(createRound(OUTBREAK_1, 3));
    expect(state.seeds).toEqual({ replay: false, replayed: false, rounds: 1, earned: seeds, payout: null });
  });

  it('al empezar la preparacion siguiente, quiza vuelven los recaderos (T-077); sin ellos no se gasta azar', () => {
    const withRunners = { ...lastGroupOut(2), jobs: { runners: 3 } };
    const gift = stepRound(withRunners, 16, HOLE_X, () => 0).state.runners;
    expect(gift).toEqual({ given: 1, rolled: 3, pending: { amount: 75, round: 3, speaker: 'patty' } });
    let draws = 0;
    const counting = () => {
      draws++;
      return 0;
    };
    stepRound(lastGroupOut(2), 16, HOLE_X, counting);
    const without = draws;
    draws = 0;
    stepRound(withRunners, 16, HOLE_X, counting);
    expect(draws).toBe(without + 1);
  });

  it('cada ronda superada suma sus semillas a la partida, sin cobrarlas (T-020); la 1, con el premio de estreno (T-047)', () => {
    const cleared = stepRound(lastGroupOut(0), 16, HOLE_X, () => 0.999);
    // T-047 (R9-05): la ronda 1 del brote 1 da ademas otra tirada del tope de una ronda.
    expect(cleared.events[0]).toEqual({ type: 'roundCleared', index: 0, seeds: SEEDS.round, bonus: SEEDS.round });
    expect(cleared.state.seeds).toEqual({ replay: false, replayed: false, rounds: 1, earned: 2 * SEEDS.round, payout: null });
    const next = stepRound({ ...lastGroupOut(1), seeds: cleared.state.seeds }, 16, HOLE_X, () => 0.999);
    expect(next.events[0]).toEqual({ type: 'roundCleared', index: 1, seeds: SEEDS.round, bonus: 0 });
    expect(next.state.seeds).toEqual({ replay: false, replayed: false, rounds: 2, earned: 3 * SEEDS.round, payout: null });
  });

  it('plantas, saldo y vidas se conservan de una ronda a la siguiente', () => {
    const cell = { lane: 3, col: 2 };
    const before: MatchState = { ...withPlantAt(lastGroupOut(1), cell), balance: 345, lives: LIVES.start - 1 };
    const { state } = stepRound(before, 16, HOLE_X);
    expect(state.round.index).toBe(2);
    expect(state.plants).toBe(before.plants);
    expect(state.balance).toBe(345);
    expect(state.lives).toBe(LIVES.start - 1);
  });

  it('tras la ultima ronda la partida esta ganada y ya no pasa nada mas', () => {
    const { state, events } = stepRound(lastGroupOut(ROUND_COUNT - 1), 16, HOLE_X);
    // La ultima ronda no suma semillas de ronda: da las del jefe al cobrar (T-020).
    expect(events).toEqual([{ type: 'roundCleared', index: ROUND_COUNT - 1, seeds: 0, bonus: 0 }, { type: 'won' }]);
    expect(state.seeds).toEqual(lastGroupOut(ROUND_COUNT - 1).seeds);
    expect(isWon(state)).toBe(true);
    const later = stepRound(state, 60_000, HOLE_X);
    expect(later.state).toBe(state);
    expect(later.events).toEqual([]);
  });

  it('sin vidas las rondas se detienen', () => {
    const lost: MatchState = { ...createMatch(), lives: 0 };
    const step = stepRound(lost, PREP * 10, HOLE_X);
    expect(step.state).toBe(lost);
    expect(step.spawned).toEqual([]);
  });

  it('no modifica el estado recibido', () => {
    const before = attacking(3, 0);
    const copy = structuredClone(before);
    stepRound(before, 30_000, HOLE_X);
    expect(before).toEqual(copy);
  });
});

describe('Creeper se prepara (T-008)', () => {
  it('se le ve desde la ronda 5 hasta que sale en la 6 (T-082; antes, de la 7 a la 9); antes, no', () => {
    expect([0, 2, 3].map((i) => isBossPreparing(atRound(i)))).toEqual([false, false, false]);
    expect(isBossPreparing(atRound(4))).toBe(true);
    expect(isBossPreparing(attacking(4, 40_000, 5))).toBe(true);
    expect(isBossPreparing(atRound(5))).toBe(true);
    expect(isBossPreparing(attacking(5, 0, 0))).toBe(true);
    // Sigue preparandose mientras sale su escolta (T-009); deja de verse al salir el.
    expect(isBossPreparing(attacking(5, 3_000, 1))).toBe(true);
    expect(isBossPreparing(attacking(5, 6_000, 2))).toBe(false);
  });

  it('al ganar ya no se le ve', () => {
    const won: MatchState = { ...atRound(5), round: { index: 5, phase: 'won', prepMs: 0, elapsedMs: 0, released: 1, waiting: [], brood: null, tide: null, landing: null, doors: [], reboot: null, rebootFight: null, roof: null } };
    expect(isBossPreparing(won)).toBe(false);
  });
});

describe('ronda completa', () => {
  it('con una disparadora en cada carril se supera la ronda 1 y empieza la 2', () => {
    let state = createMatch();
    for (let lane = 0; lane < BOARD.lanes; lane++) state = withPlantAt(state, { lane, col: 0 });
    const events: RoundEvent[] = [];
    for (let t = 0; t < 5 * 60_000 && state.round.index === 0; t += 50) {
      const round = stepRound(state, 50, HOLE_X);
      events.push(...round.events);
      state = stepCombat(round.state, 50).state;
    }
    expect(types(events)).toEqual(['attackStarted', 'roundCleared', 'roundStarted']);
    expect(state.lives).toBe(LIVES.start);
    expect(state.round).toEqual(createRound(OUTBREAK_1, 1));
  });

  it('sin plantas, los gusanos de la ronda 1 se cuelan y se pierde', () => {
    let state = createMatch();
    for (let t = 0; t < 5 * 60_000 && state.lives > 0; t += 50) {
      state = stepCombat(stepRound(state, 50, HOLE_X).state, 50).state;
    }
    expect(state.lives).toBe(0);
    expect(state.round.index).toBe(0);
  });
});

describe('Boxer y Patty en el brote 1 (T-032)', () => {
  it('lo nuevo del brote 1 lo presenta Boxer (VT-02)', () => {
    for (let i = 0; i < roundCount(OUTBREAK_1); i++) expect(unlockPresenter(OUTBREAK_1, i), `ronda ${i + 1}`).toBe('boxer');
  });

  it('Creeper se ve por primera vez en la ronda 5, cuando empieza a prepararse (VT-04; la 8 hasta T-047 y la 7 hasta T-082)', () => {
    expect(bossFirstSeenRound(OUTBREAK_1)).toBe(4);
  });
});
