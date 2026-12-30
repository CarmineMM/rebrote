/** Test del paraguas de Ada (T-119): cubrir, lo que para y lo que no, el rebote de los jefes y que pasa con la pieza de debajo. */
import { describe, expect, it } from 'vitest';
import { BOARD, CHERNOBYL, COSTS, CREEPER, UMBRELLA } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { createAntiair } from './antiair';
import type { Cell } from './board';
import { enemyDamage, spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { createCrossbow } from './gadgets';
import { cardPlay, cardTap, createMatch, createMine, createPlant, createWall, playCard, sownAt, type MatchState, type Sown } from './match';
import { bounceCell, isMount, mountMaxHp, mountOf, ribsLeft, shelter, umbrellaHp, withUmbrella, type Mount } from './mounts';
import { createShooter, type ElementType } from './plants';
import { createIceBlock, relocatePlant } from './powers';
import { RESEARCH_IDS } from './research';
import { stepRound } from './rounds';
import { createSlingshot } from './slingshot';
import { fusePlants, infuseWithElement, levelUpPlant, sownSpent, uprootRefund, uprootSown } from './sownActions';
import { findStatue, landStatue, wakeStatue } from './statue';
import { availableCards } from './unlocks';

const LEVELS = Array.from({ length: UMBRELLA.maxLevel }, (_, i) => i + 1);
const AT: Cell = { lane: 2, col: 4 };
const FULL = umbrellaHp(1);
const CARRIED = ['uproot', 'fuse', 'levelUp', 'fireInfuse', 'iceInfuse', 'shield', 'shieldInfuse', 'umbrella'] as const;

const match = (extra: Partial<MatchState> = {}): MatchState => ({ ...createMatch(5000, 0, 'creeper', false, [{ id: 'relocate', level: 5 }], 1, CARRIED), ...extra });
const put = (state: MatchState, sown: Sown | null, at: Cell = AT): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)),
});
const mount = (hp: number = FULL): Mount => ({ kind: 'umbrella', hp });
const covered = (hp: number = FULL, level = 1, element: ElementType | null = null): Sown => ({ ...createPlant({ ...createShooter(level), element }), mount: mount(hp) });
const mountHp = (state: MatchState, at: Cell = AT): number => mountOf(sownAt(state, at))?.hp ?? 0;
const attacking = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } });
const of = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) => events.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === type);

function run(state: MatchState, ms: number, until: (events: readonly CombatEvent[]) => boolean = () => false): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms && !until(events); t += 50) {
    const step = stepCombat(current, 50, () => 0.5);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

describe('su vida (PG-08, PG-09)', () => {
  it('3000 en el nivel 1, un 40 % mas por nivel y el doble en el 5', () => {
    expect(LEVELS.map(umbrellaHp)).toEqual([3000, 4200, 5880, 8232, 16_464]);
  });

  it('suma la pasiva de los artilugios: 200 por nivel, tal cual', () => {
    const steps = RESEARCH_IDS.filter((id) => id.startsWith('gadgetHp'));
    expect(steps).toHaveLength(5);
    expect(steps.map((_, i) => mountMaxHp({ upgrades: {}, research: steps.slice(0, i + 1) }))).toEqual([3200, 3400, 3600, 3800, 4000]);
    expect(mountMaxHp({ upgrades: { umbrella: 4 }, research: steps })).toBe(17_464);
    expect(mountMaxHp({ upgrades: {}, research: RESEARCH_IDS.filter((id) => id.startsWith('plantHp')) })).toBe(3000);
  });

  it('cuantas veces para cada cosa en cada nivel, contando la que lo rompe', () => {
    const times = (damage: number) => LEVELS.map((level) => Math.ceil(umbrellaHp(level) / damage));
    const load = (level: number) => enemyDamage({ kind: 'dropper', level });
    expect(times(load(10))).toEqual([10, 13, 18, 26, 51]);
    expect(times(load(13))).toEqual([4, 5, 7, 9, 17]);
    expect(times(UMBRELLA.weight.michelangelo)).toEqual([2, 2, 2, 3, 6]);
    expect(times(UMBRELLA.weight.melissa)).toEqual([2, 2, 2, 3, 6]);
    expect(times(UMBRELLA.weight.creeper)).toEqual([1, 2, 2, 3, 5]);
    expect(times(UMBRELLA.weight.chernobylSpit)).toEqual([1, 1, 1, 1, 1]);
  });

  it('una varilla rota por cada quinto perdido, y siempre queda una mientras aguanta', () => {
    expect([3000, 2999, 2400, 2399, 1800, 601, 600, 1, 0].map((hp) => ribsLeft(hp, 3000))).toEqual([5, 5, 4, 4, 3, 2, 1, 1, 0]);
  });
});

describe('cubrir', () => {
  it('va sobre lo que dispara, cuesta 75 y no cambia lo de debajo', () => {
    for (const piece of [createPlant({ ...createShooter(3), element: 'fire' }), createAntiair(), createCrossbow(), createSlingshot()]) {
      const before = put(match(), piece);
      expect(cardPlay(before, 'umbrella', AT)).toEqual({ action: 'cover', cost: 75, multiplier: 1, blocker: null });
      const after = playCard(before, 'umbrella', AT);
      expect(after.balance).toBe(before.balance - COSTS.umbrella);
      expect(sownAt(after, AT)).toEqual({ ...piece, mount: mount() });
    }
  });

  it('en una casilla vacia, una mina, un muro o un bloque de hielo no entra y la carta se suelta sin cobrar', () => {
    for (const sown of [null, createMine('fire'), createMine('ice'), createWall(), createIceBlock()]) {
      const state = put(match(), sown);
      expect(cardPlay(state, 'umbrella', AT).blocker).toBe('no-piece');
      expect(cardTap(state, 'umbrella', AT)).toBe('release');
      expect(() => playCard(state, 'umbrella', AT)).toThrow();
    }
    expect(cardPlay(match(), 'umbrella', { lane: -1, col: 0 }).blocker).toBe('off-board');
  });

  it('sobre uno entero, tampoco; sobre uno gastado, queda nuevo (PG-06)', () => {
    expect(cardPlay(put(match(), covered()), 'umbrella', AT).blocker).toBe('covered');
    const after = playCard(put(match(), covered(1)), 'umbrella', AT);
    expect(mountHp(after)).toBe(FULL);
  });

  it('hace falta tenerlo y poder pagarlo', () => {
    const bare = { ...put(match(), createPlant()), carried: [] };
    expect(cardPlay(bare, 'umbrella', AT).blocker).toBe('locked');
    expect(cardPlay(put(match({ balance: 74 }), createPlant()), 'umbrella', AT).blocker).toBe('insufficient-funds');
    expect(availableCards(match())).toContain('umbrella');
    expect(availableCards(bare)).not.toContain('umbrella');
    expect(availableCards(match({ cards: ['shooter'] }))).not.toContain('umbrella');
  });

  it('vale en la preparacion y en el ataque', () => {
    for (const state of [match(), attacking(match())]) expect(cardPlay(put(state, createPlant()), 'umbrella', AT).blocker).toBeNull();
  });

  it('nace con el nivel y lo investigado de la partida', () => {
    const state = put(match({ upgrades: { umbrella: 2 }, research: ['gadgetHp1'] }), createPlant());
    expect(mountHp(playCard(state, 'umbrella', AT))).toBe(6080);
  });
});

describe('las cargas de Dropper', () => {
  const dropping = (piece: Sown, level = 10): MatchState => spawnEnemy(put(attacking(match()), piece), 'dropper', AT.lane, 4.6, undefined, 1, level);

  it('la planta no pierde nada y el, lo que habria perdido ella', () => {
    const piece = covered(FULL, 10);
    const { state, events } = run(dropping(piece), 3000, (seen) => of(seen, 'payloadLanded').length > 0);
    expect(of(events, 'payloadLanded')).toMatchObject([{ cell: AT, hit: false, sheltered: true }]);
    expect(sownAt(state, AT)?.hp).toBe(piece.hp);
    expect(mountHp(state)).toBeCloseTo(FULL - enemyDamage({ kind: 'dropper', level: 10 }));
    expect(of(events, 'mountHit')).toEqual([{ type: 'mountHit', cell: AT, hp: mountHp(state) }]);
  });

  it('la que lo rompe tampoco le llega a la planta; la siguiente, si', () => {
    const board = put(match(), covered(10, 10)).plants.map((lane) => [...lane]);
    const hp = board[AT.lane][AT.col]?.hp;
    expect(shelter(board, AT, 329)).toEqual({ cell: AT, hp: 0 });
    expect(board[AT.lane][AT.col]).toEqual(createPlant(createShooter(10)));
    expect(board[AT.lane][AT.col]?.hp).toBe(hp);
    expect(shelter(board, AT, 329)).toBeNull();
  });

  it('sin paraguas le da a la planta, como siempre', () => {
    const { events } = run(dropping(createPlant(createShooter(10))), 3000, (seen) => of(seen, 'payloadLanded').length > 0);
    expect(of(events, 'payloadLanded')).toMatchObject([{ hit: true }]);
    expect(of(events, 'mountHit')).toEqual([]);
  });
});

describe('lo que no para (PG-07)', () => {
  it('ni mordiscos, ni escupitajos, ni versos, ni disparos de Spotter', () => {
    for (const kind of ['worm', 'spitter', 'minstrel', 'spotter'] as const) {
      const piece = covered(FULL, 1);
      const { state, events } = run(spawnEnemy(put(attacking(match()), { ...piece, reloadMs: 1e9 } as Sown), kind, AT.lane, AT.col + 1.4), 12_000);
      expect(of(events, 'mountHit'), kind).toEqual([]);
      const after = sownAt(state, AT);
      expect(after === null || after.hp < piece.hp, kind).toBe(true);
      if (after) expect(mountOf(after), kind).toEqual(mount());
    }
  });
});

describe('Creeper (PG-04)', () => {
  it('su aterrizaje lo para el paraguas y la planta no pierde vida', () => {
    const lane = 1;
    const at = { lane, col: 4 };
    const piece = covered(8232);
    let state = spawnEnemy(put(attacking(match()), piece, at), 'creeper', 0, 5.2);
    state = { ...state, enemies: state.enemies.map((e): Enemy => ({ ...e, jump: { stage: 'air', from: 0, to: lane, ms: 50, stageMs: CREEPER.airMs }, lane })) };
    const { state: after, events } = run(state, 100, (seen) => of(seen, 'landed').length > 0);
    expect(of(events, 'landed')).toMatchObject([{ lane, cell: at, sheltered: true }]);
    expect(sownAt(after, at)?.hp).toBe(piece.hp);
    expect(mountHp(after, at)).toBe(8232 - UMBRELLA.weight.creeper);
  });
});

describe('Michelangelo y Melissa rebotan (PG-04)', () => {
  const START: Cell = { lane: 2, col: 6 };
  const target: Cell = { lane: 1, col: 5 };

  it('entre rondas: la planta se queda y el jefe vuelve a su casilla', () => {
    for (const kind of ['michelangelo', 'melissa'] as const) {
      const before = landStatue(createMatch(5000, 1, kind), START).state;
      const landed = landStatue(put(before, covered(FULL), target), target);
      expect(landed).toMatchObject({ to: START, from: START, crushed: null, bounced: { cell: target, hp: FULL - UMBRELLA.weight[kind] } });
      expect(findStatue(landed.state)).toMatchObject({ lane: START.lane, x: START.col + 0.5 });
      expect(mountHp(landed.state, target)).toBe(50);
      // El segundo golpe lo rompe, y tampoco le llega a la planta.
      const again = landStatue(landed.state, target);
      expect(again).toMatchObject({ to: START, bounced: { hp: 0 } });
      expect(sownAt(again.state, target)).toEqual(createPlant());
      // El tercero ya la aplasta.
      expect(landStatue(again.state, target)).toMatchObject({ to: target, bounced: null, crushed: createPlant() });
    }
  });

  it('la ronda lo cuenta: a donde fue a parar y el paraguas en el que reboto', () => {
    const standing = landStatue(createMatch(5000, 1, 'michelangelo'), START).state;
    const state = put({ ...standing, round: { ...standing.round, prepMs: 10, landing: target } }, covered(), target);
    const { events } = stepRound(state, 20, BOARD.columns, () => 0.5);
    expect(events).toContainEqual({ type: 'statueLanded', enemyId: findStatue(state)?.id, from: START, to: START, crushed: null, bounced: { cell: target, hp: 50 } });
  });

  it('al aparecer no tiene a donde volver: cae en la casilla libre mas cercana de su columna', () => {
    const spot: Cell = { lane: 0, col: 8 };
    const landed = landStatue(put(createMatch(5000, 0, 'michelangelo'), covered(), spot), spot);
    expect(landed).toMatchObject({ from: null, to: { lane: 1, col: 8 }, crushed: null, bounced: { cell: spot } });
    expect(sownAt(landed.state, spot)?.kind).toBe('shooter');
  });

  it('Melissa, en su pelea: no avanza y descansa donde estaba', () => {
    const from: Cell = { lane: 2, col: 5 };
    const to: Cell = { lane: 0, col: 4 };
    let state = wakeStatue(landStatue(createMatch(5000, 7, 'melissa'), from).state).state;
    state = put(attacking(state), covered(), to);
    const flying = (e: Enemy): Enemy => (e.statue ? { ...e, lane: to.lane, x: to.col + 0.5, statue: { ...e.statue, flight: { stage: 'air', ms: 50, from, to } } } : e);
    const air = { ...state, enemies: state.enemies.map(flying) };
    const { state: after, events } = run(air, 100, (seen) => of(seen, 'flightLanded').length > 0);
    expect(of(events, 'flightLanded')).toEqual([{ type: 'flightLanded', enemyId: findStatue(state)?.id, cell: from, crushed: false, bounced: to }]);
    expect(findStatue(after)).toMatchObject({ lane: from.lane, x: from.col + 0.5, statue: { flight: { stage: 'rest', from, to: null } } });
    expect(sownAt(after, to)?.hp).toBe(createPlant().hp);
    // Si mientras volaba le ocuparon su casilla, va a la libre mas cercana de esa columna.
    const taken = run(put(air, createPlant(), from), 100, (seen) => of(seen, 'flightLanded').length > 0);
    expect(of(taken.events, 'flightLanded')).toMatchObject([{ cell: { lane: 1, col: 5 }, crushed: false }]);
    expect(sownAt(taken.state, from)).not.toBeNull();
  });

  it('con toda la columna cubierta cae en la de la derecha, y nunca aplasta lo que acaba de salvarse', () => {
    const board = (bare: (col: number) => boolean) => Array.from({ length: BOARD.lanes }, () => Array.from({ length: BOARD.columns }, (_, col) => (bare(col) ? null : covered())));
    expect(bounceCell(board((col) => col !== 3), null, { lane: 3, col: 3 })).toEqual({ lane: 3, col: 4 });
    expect(bounceCell(board((col) => col < 8), null, { lane: 3, col: 8 })).toEqual({ lane: 3, col: 7 });
    // Con el tablero entero cubierto no hay otra.
    expect(bounceCell(board(() => false), null, { lane: 3, col: 8 })).toEqual({ lane: 3, col: 8 });
  });
});

describe('la gota de Chernobyl (PG-01)', () => {
  const spitting = (piece: Sown): MatchState => {
    const state = spawnEnemy(put(attacking(createMatch(5000, 7, 'chernobyl')), piece), 'chernobyl', AT.lane, 8.5);
    return { ...state, enemies: state.enemies.map((e): Enemy => (e.smelter ? { ...e, smelter: { ...e.smelter, enraged: true, spitMs: CHERNOBYL.spit.everyMs, spit: { cell: AT, ms: 40 } } } : e)) };
  };

  it('rompe el paraguas de cualquier nivel, y la casilla y la planta se salvan', () => {
    for (const level of LEVELS) {
      const { state, events } = run(spitting(covered(umbrellaHp(level))), 100, (seen) => of(seen, 'spitLanded').length > 0);
      expect(of(events, 'spitLanded')).toMatchObject([{ cell: AT, lost: false, sheltered: true }]);
      expect(of(events, 'mountHit')).toMatchObject([{ cell: AT, hp: 0 }]);
      expect(state.slag).not.toContainEqual(AT);
      expect(sownAt(state, AT)).toMatchObject({ kind: 'shooter' });
    }
  });

  it('sin el, la casilla se funde', () => {
    expect(run(spitting(createPlant()), 100, (seen) => of(seen, 'spitLanded').length > 0).state.slag).toContainEqual(AT);
  });
});

describe('que pasa con la pieza', () => {
  it('recolocarla la lleva con su paraguas, sin arreglarlo', () => {
    const to = { lane: 0, col: 1 };
    expect(mountHp(relocatePlant(put(match(), covered(700)), AT, to), to)).toBe(700);
  });

  it('al fusionar dos queda el que mas vida tiene, sea de quien sea', () => {
    const to = { lane: 0, col: 1 };
    for (const [a, b, left] of [[700, 900, 900], [900, 700, 900], [700, 0, 700], [0, 700, 700], [0, 0, 0]] as const) {
      const half = (hp: number): Sown => (hp > 0 ? covered(hp) : createPlant());
      expect(mountHp(fusePlants(put(put(match(), half(a)), half(b), to), AT, to), to)).toBe(left);
    }
  });

  it('infundirla (con la carta o arrastrando) y subirla de nivel lo conservan', () => {
    const mine = { lane: 0, col: 1 };
    expect(mountHp(playCard(put(match(), covered(700)), 'fire', AT))).toBe(700);
    expect(mountHp(infuseWithElement(put(put(match(), covered(700)), createMine('ice'), mine), mine, AT))).toBe(700);
    expect(mountHp(levelUpPlant(put(match(), covered(700)), AT))).toBe(700);
    const sling = { ...createSlingshot(), mount: mount(700) };
    expect(mountHp(playCard(put(match(), sling), 'shield', AT))).toBe(700);
  });

  it('al arrancarla se pierde y no devuelve nada', () => {
    const state = put(match(), covered());
    expect(sownSpent(covered(), {})).toBe(COSTS.shooter);
    expect(uprootRefund(state, AT)).toBe(COSTS.shooter / 2);
    expect(sownAt(uprootSown(state, AT), AT)).toBeNull();
  });

  it('con escudo y paraguas lleva los dos', () => {
    const sown = playCard(put(match(), covered()), 'shield', AT);
    expect(sownAt(sown, AT)).toMatchObject({ shooter: { element: 'shield' }, mount: mount() });
  });
});

describe('la partida guardada', () => {
  it('lo guarda con su vida, y no admite uno roto ni con mas vida de la que puede tener', () => {
    const state = put(match(), covered(700));
    expect(decodeSave(encodeSave(state, null, 1))?.match).toEqual(state);
    for (const bad of [mount(0), mount(17_465), { kind: 'parasol', hp: 10 }, 'x', null]) {
      expect(isMount(bad)).toBe(false);
      expect(decodeSave(encodeSave(put(match(), { ...createPlant(), mount: bad } as unknown as Sown), null, 1))).toBeNull();
    }
    expect(isMount(mount(17_464))).toBe(true);
    expect(withUmbrella(createPlant(), match()).mount).toEqual(mount());
  });
});
