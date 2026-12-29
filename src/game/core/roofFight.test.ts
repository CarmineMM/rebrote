import { describe, expect, it } from 'vitest';
import { BLASTER, BOARD, CROWD, ENEMIES, OUTBREAKS } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import type { Cell } from './board';
import { enemyFront, enemyMaxHp, hasTarget, isBoss, isEnraged, isOutOfReach, onLawn, spawnEnemy, stepCombat, type Enemy } from './combat';
import { launchWheel } from './devices';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, sownAt, type MatchState, type Sown } from './match';
import { fusePlants } from './sownActions';
import { isNapping, napLeft, napped } from './nap';
import { createShooter, type ElementType } from './plants';
import { placeIceWall, relocatePlant, throwGrenade } from './powers';
import { enterRoof, isPerch, isRoofFight, pickTargets, roofAimProgress, roofStroll, type RoofEvent, type RoofFight } from './roofFight';
import { createRound, isBossPreparing, stepRound, type RoundStep } from './rounds';

/** La pelea de Blaster (T-110; BL-05 a BL-11, cerradas por Carmine el 26 dic 2026), en la ronda 8 del brote 11. */
const HOLE_X = BOARD.columns + 0.75;
const MIDDLE = () => 0.5;
const ROUND = 7;
const ROUNDS = OUTBREAKS.find((outbreak) => outbreak.id === 'blaster')!.rounds;
const GROUPS = ROUNDS[ROUND].groups;
const ENTERS = GROUPS.find((group) => group.kind === 'blaster')!.atMs;
const FULL = enemyMaxHp('blaster');
const TURN_MS = BLASTER.hiddenMs + BLASTER.aimMs + BLASTER.spentMs;

type Sowing = readonly [lane: number, col: number, sown: Sown];
const at = (lane: number, col: number): Cell => ({ lane, col });
const shooter = (level = 1, element: ElementType | null = null): Sown => createPlant({ ...createShooter(level), element });
const sow = (state: MatchState, ...sowings: readonly Sowing[]): MatchState => ({
  ...state,
  plants: state.plants.map((row, lane) => row.map((sown, col) => sowings.find(([l, c]) => l === lane && c === col)?.[2] ?? sown)),
});

/** La ronda 8 con Blaster recien salido y todo el guion ya fuera. */
function fighting(...sowings: readonly Sowing[]): MatchState {
  const match = createMatch(20_000, ROUND, 'blaster', false, [{ id: 'grenade', level: 10 }, { id: 'iceWall', level: 1 }, { id: 'relocate', level: 1 }, { id: 'gearWheel', level: 1 }]);
  const round = { ...createRound('blaster', ROUND), phase: 'attack' as const, prepMs: 0, elapsedMs: 90_000, released: GROUPS.length };
  return enterRoof(sow({ ...match, round }, ...sowings));
}
const round = (state: MatchState, ms: number): RoundStep => stepRound(state, ms, HOLE_X, MIDDLE);
const blaster = (state: MatchState): Enemy => state.enemies.find((enemy) => enemy.kind === 'blaster')!;
const roof = (state: MatchState): RoofFight => blaster(state).roof!;
const change = (state: MatchState, patch: Partial<Enemy>): MatchState => ({ ...state, enemies: state.enemies.map((enemy) => (enemy.kind === 'blaster' ? { ...enemy, ...patch } : enemy)) });
const roofEvents = (step: RoundStep) => step.events.filter((event): event is RoofEvent => event.type.startsWith('roof'));
const fired = (step: RoundStep) => step.events.find((event): event is Extract<RoofEvent, { type: 'roofFired' }> => event.type === 'roofFired');
/** Recien asomado, apuntando. */
const aiming = (...sowings: readonly Sowing[]): MatchState => round(fighting(...sowings), BLASTER.hiddenMs).state;
/** Hasta que dispara, el ultimo milisegundo aparte. */
const shoot = (state: MatchState): RoundStep => round(state, BLASTER.aimMs);

describe('Blaster (BL-05, BL-11)', () => {
  it('es un jefe con 36 000 de vida que ni anda, ni muerde, ni cruza', () => {
    expect(isBoss('blaster')).toBe(true);
    expect(ENEMIES.blaster).toMatchObject({ hp: 36_000, speed: 0, biteDamage: 0, reward: 0 });
    expect(FULL).toBeCloseTo(39_600);
    let state = aiming([2, 8, shooter()]);
    const { x } = blaster(state);
    for (let ms = 0; ms < 3_000; ms += 50) state = stepCombat(state, 50).state;
    expect(blaster(state).x).toBe(x);
    expect(sownAt(state, at(2, 8))!.hp).toBe(shooter().hp);
    expect(state.lives).toBe(3);
  });

  it('sale a los 12 s, tras su escolta, escondido y a 3 s de asomarse', () => {
    const prep = createMatch(5_000, ROUND, 'blaster');
    const before = round(prep, prep.round.prepMs + ENTERS - 1).state;
    expect(ENTERS).toBe(12_000);
    expect(before.enemies.length).toBeGreaterThan(0);
    expect(blaster(before)).toBeUndefined();
    const step = round(before, 401);
    expect(step.spawned.map((enemy) => enemy.kind)).toContain('blaster');
    expect(roof(step.state)).toMatchObject({ stage: 'hidden', ms: BLASTER.hiddenMs - 400, targets: [], peeks: 0, turns: 0 });
  });

  it('su turno dura 8 s: 3 escondido, 4 apuntando y 1 a la vista, y se le puede dar en 5', () => {
    expect(TURN_MS).toBe(8_000);
    const glint = round(fighting([1, 0, shooter()]), BLASTER.hiddenMs - BLASTER.glintMs);
    expect(roofEvents(glint)).toEqual([{ type: 'roofGlinted', lane: 1 }]);
    expect(isOutOfReach(blaster(glint.state))).toBe(true);
    const aim = round(glint.state, BLASTER.glintMs);
    expect(roofEvents(aim)).toEqual([{ type: 'roofAimed', lane: 1, targets: [at(1, 0)], aimMs: BLASTER.aimMs }]);
    expect(isOutOfReach(blaster(aim.state))).toBe(false);
    expect(roofAimProgress(roof(round(aim.state, 1_000).state))).toBeCloseTo(0.25);
    const shot = shoot(aim.state);
    expect(roofEvents(shot).map((event) => event.type)).toEqual(['roofFired']);
    expect([roof(shot.state).stage, isOutOfReach(blaster(shot.state))]).toEqual(['spent', false]);
    const hid = round(shot.state, BLASTER.spentMs);
    expect(roofEvents(hid)).toEqual([{ type: 'roofHid', lane: 1 }]);
    expect(isOutOfReach(blaster(hid.state))).toBe(true);
  });

  it('da lo mismo a pasos cortos que de una vez, y elige azotea una sola vez por turno', () => {
    const start = fighting([1, 0, shooter(5)], [3, 0, shooter()]);
    let state = start;
    const seen: RoofEvent[] = [];
    for (let ms = 0; ms < 2 * TURN_MS - 1; ms += 16.7) {
      const step = round(state, 16.7);
      state = step.state;
      seen.push(...roofEvents(step));
    }
    expect(seen.filter((event) => event.type === 'roofGlinted').map((event) => event.lane)).toEqual([1, 3]);
    expect(seen).toEqual(roofEvents(round(start, 2 * TURN_MS)));
  });
});

describe('a quien apunta', () => {
  const pick = (state: MatchState, last: number | null = null, count = 1) => pickTargets(state, last, count, MIDDLE);

  it('a lo que mas dano hace por segundo de todo el jardin, sin contar los impulsos de un rato', () => {
    const boosted = { ...(shooter(1) as object), boost: { ms: 9_000, fireRate: 0.4, damage: 9 } } as Sown;
    expect(pick(fighting([0, 1, shooter(2)], [3, 2, shooter(4)], [4, 0, boosted]))).toEqual({ lane: 3, targets: [at(3, 2)] });
    expect(pick(fighting([0, 1, shooter(1)], [3, 2, shooter(1)]))).toEqual({ lane: 3, targets: [at(3, 2)] });
    expect(pick({ ...fighting([0, 1, shooter(3)], [3, 2, createCrossbow()]), upgrades: { bolt: 5 } }).lane).toBe(3);
  });

  it('no repite carril mientras haya otro con algo despierto que dispare', () => {
    const state = fighting([1, 0, shooter(9)], [1, 1, shooter(8)], [4, 0, shooter()], [2, 0, createWall()]);
    expect(pick(state, 1).targets).toEqual([at(4, 0)]);
    expect(pick(state, 4).targets).toEqual([at(1, 0)]);
    expect(pick(fighting([1, 0, shooter(9)], [2, 0, createWall()], [3, 1, createMine('fire')]), 1).targets).toEqual([at(1, 0)]);
  });

  it('no apunta a lo que duerme si queda algo despierto; si duermen todas, a la que mas vale', () => {
    const asleep = napped(createPlant(createShooter(9)));
    expect(pick(fighting([1, 0, asleep], [4, 0, shooter()])).targets).toEqual([at(4, 0)]);
    expect(pick(fighting([1, 0, asleep], [4, 0, shooter()]), 4).targets).toEqual([at(4, 0)]);
    const state = fighting([1, 0, { ...asleep, napMs: 100 }], [4, 0, napped(createPlant())]);
    expect(pick(state).targets).toEqual([at(1, 0)]);
    expect(sownAt(shoot(round(state, BLASTER.hiddenMs).state).state, at(1, 0))).toMatchObject({ napMs: BLASTER.finalNapMs });
  });

  it('sin nada que dispare, se asoma por un carril al azar y dispara al aire', () => {
    const step = shoot(aiming([2, 4, createWall()]));
    expect(fired(step)).toMatchObject({ shots: [], squads: [] });
    expect(sownAt(step.state, at(2, 4))).not.toBeNull();
    const lanes = new Set([0, 0.3, 0.5, 0.7, 0.99].map((roll) => pickTargets(fighting(), 2, 1, () => roll).lane));
    expect([...lanes].sort()).toEqual([0, 1, 3, 4]);
  });
});

describe('el disparo', () => {
  it('duerme a la planta de la casilla, por encima de las demas', () => {
    const step = shoot(aiming([1, 0, shooter(5)], [1, 3, shooter()], [1, 5, createMine('ice')]));
    expect(fired(step)).toEqual({ type: 'roofFired', lane: 1, shots: [{ target: at(1, 0), cell: at(1, 0), hit: 'napped' }], squads: [1] });
    expect(step.state.plants[1].map(isNapping).slice(0, 4)).toEqual([true, false, false, false]);
    expect(sownAt(step.state, at(1, 0))!.hp).toBe(shooter(5).hp);
  });

  it('un muro o un bloque de hielo delante lo para y se rompe: no duerme a nadie ni entra nadie (BL-06)', () => {
    const walled = shoot(sow(aiming([1, 0, shooter(5)]), [1, 4, createWall()], [1, 6, createWall()]));
    expect(fired(walled)).toMatchObject({ shots: [{ target: at(1, 0), cell: at(1, 6), hit: 'broken' }], squads: [] });
    expect([sownAt(walled.state, at(1, 6)), sownAt(walled.state, at(1, 4))?.kind, isNapping(sownAt(walled.state, at(1, 0)))]).toEqual([null, 'wall', false]);
    const iced = shoot(placeIceWall(aiming([1, 0, shooter(5)]), at(1, 6)).state);
    expect(fired(iced)).toMatchObject({ shots: [{ cell: at(1, 6), hit: 'broken' }], squads: [] });
    expect([0, 1, 2].map((lane) => sownAt(iced.state, at(lane, 6))?.kind)).toEqual(['ice', undefined, 'ice']);
  });

  it('una disparadora con escudo delante lo para y se duerme ella', () => {
    const step = shoot(aiming([1, 0, shooter(5)], [1, 2, shooter(1, 'shield')]));
    expect(fired(step)).toMatchObject({ shots: [{ target: at(1, 0), cell: at(1, 2), hit: 'napped' }], squads: [1] });
    expect([isNapping(sownAt(step.state, at(1, 0))), isNapping(sownAt(step.state, at(1, 2)))]).toEqual([false, true]);
  });

  it('va a la casilla: recolocar la planta lo esquiva, y lo que llegue ahi se lo lleva', () => {
    const dodged = shoot(relocatePlant(aiming([1, 0, shooter(5)]), at(1, 0), at(3, 0)));
    expect(fired(dodged)).toMatchObject({ shots: [{ cell: at(1, 0), hit: 'missed' }], squads: [] });
    expect(isNapping(sownAt(dodged.state, at(3, 0)))).toBe(false);
    const swapped = relocatePlant(relocatePlant({ ...aiming([1, 0, shooter(5)], [4, 0, shooter()]), powers: [{ id: 'relocate', level: 2, charges: 2 }] }, at(1, 0), at(3, 0)), at(4, 0), at(1, 0));
    expect(isNapping(sownAt(shoot(swapped).state, at(1, 0)))).toBe(true);
    const fused = shoot(fusePlants(aiming([1, 0, shooter(5)], [4, 0, shooter()]), at(4, 0), at(1, 0)));
    expect(sownAt(fused.state, at(1, 0))).toMatchObject({ shooter: { cannons: 2 }, napMs: BLASTER.finalNapMs });
  });

  it('si duerme a alguien entra por ese carril una escuadra, un Lid y dos Capper, con los niveles de la ronda (BL-08)', () => {
    const step = shoot({ ...aiming([1, 0, shooter(5)]) });
    const squad = step.spawned.filter((enemy) => enemy.lane === 1);
    expect(squad.map((enemy) => enemy.kind)).toEqual(['lid', 'capper', 'capper']);
    for (const enemy of squad) expect([3, 4]).toContain(enemy.level);
    expect(squad.every((enemy) => enemy.x === HOLE_X)).toBe(true);
  });
});

describe('solo se le puede dar asomado', () => {
  it('para las reglas esta en la ultima casilla del carril: todas las plantas de ese carril le disparan, tambien la de la ultima', () => {
    const state = aiming([1, 0, shooter(5)], [1, 8, shooter()], [2, 0, shooter()]);
    expect([onLawn(blaster(state)), Math.floor(blaster(state).x), blaster(state).lane]).toEqual([true, BOARD.columns - 1, 1]);
    expect(enemyFront(blaster(state))).toBeLessThan(BOARD.columns);
    expect([at(1, 0), at(1, 8), at(2, 0)].map((cell) => hasTarget(state.enemies, cell))).toEqual([true, true, false]);
    let hit = state;
    for (let ms = 0; ms < 3_000; ms += 50) hit = stepCombat(hit, 50).state;
    expect(blaster(hit).hp).toBeLessThan(FULL);
  });

  it('le dan la quemadura, la granada, la rueda y las minas; escondido, nada, y su quemadura se para', () => {
    const burning = { burn: { dps: 100, ms: 5_000 } };
    const both = (act: (state: MatchState) => MatchState, ms: number) =>
      [aiming([1, 0, shooter(5)]), round(fighting([1, 0, shooter(5)]), BLASTER.hiddenMs - 1).state].map((start) => {
        let state = act({ ...start, plants: start.plants.map((row) => row.map((sown) => (sown?.kind === 'shooter' ? { ...sown, napMs: BLASTER.napMs } : sown))) });
        for (let t = 0; t < ms; t += 50) state = stepCombat(state, 50).state;
        return Math.round(FULL - blaster(state).hp) > 0;
      });
    expect(both((state) => change(state, burning), 1_000)).toEqual([true, false]);
    expect(both((state) => throwGrenade(state, at(1, 8)), 4_000)).toEqual([true, false]);
    expect(both((state) => launchWheel(state, 1), 8_000)).toEqual([true, false]);
    expect(both((state) => sow(state, [1, 8, createMine('fire')]), 4_000)).toEqual([true, false]);
    const hidden = stepCombat(change(fighting(), burning), 1_000).state;
    expect(blaster(hidden).burn).toEqual(burning.burn);
  });

  it('lo que tenga delante lo tapa', () => {
    let state = spawnEnemy(aiming([1, 0, shooter(5)]), 'lid', 1, 6, 1e6);
    for (let ms = 0; ms < 2_000; ms += 50) state = stepCombat(state, 50).state;
    expect(blaster(state).hp).toBe(FULL);
  });

  it('el hielo no cambia sus tiempos y el muro de hielo no lo mueve', () => {
    const slowed = change(aiming([1, 0, shooter(5)]), { slow: { amount: 0.8, ms: 60_000 } });
    expect(fired(shoot(slowed))).toBeDefined();
    const iced = placeIceWall(aiming([1, 0, shooter(5)]), at(1, 8));
    expect(iced.pushed).toEqual([]);
    expect(blaster(iced.state).x).toBe(BLASTER.x);
  });
});

describe('enfurecido', () => {
  const angry = (...sowings: readonly Sowing[]) => round(change(fighting(...sowings), { hp: FULL / 3 }), BLASTER.hiddenMs);

  it('con un tercio de la vida o menos apunta a dos de dos carriles, y se le ve en el de la que mas vale', () => {
    expect([isEnraged(change(fighting(), { hp: FULL / 3 + 1 }).enemies[0]), isEnraged(change(fighting(), { hp: FULL / 3 }).enemies[0])]).toEqual([false, true]);
    const step = angry([1, 0, shooter(9)], [1, 1, shooter(8)], [4, 0, shooter(3)], [0, 0, shooter()]);
    expect(roof(step.state)).toMatchObject({ lane: 1, targets: [at(1, 0), at(4, 0)] });
    const shot = shoot(sow(step.state, [4, 5, createWall()]));
    expect(fired(shot)).toMatchObject({ shots: [{ hit: 'napped' }, { cell: at(4, 5), hit: 'broken' }], squads: [1] });
  });

  it('con un solo carril con plantas, o con las de los demas dormidas, apunta a una', () => {
    expect(roof(angry([1, 0, shooter(9)], [1, 1, shooter(8)]).state).targets).toEqual([at(1, 0)]);
    expect(roof(angry([1, 0, shooter(9)], [2, 0, napped(createPlant())]).state).targets).toEqual([at(1, 0)]);
  });
});

describe('sus refuerzos', () => {
  it('uno cada 8 s, por turnos entre los cinco carriles y con los niveles de la ronda, hasta el tope de 60', () => {
    let state = fighting();
    const sent: Enemy[] = [];
    for (let ms = 0; ms < 10 * BLASTER.troopEveryMs; ms += 500) {
      const step = round(state, 500);
      state = step.state;
      sent.push(...step.spawned);
    }
    expect(sent.map((enemy) => enemy.lane)).toEqual([...BLASTER.troopLanes, ...BLASTER.troopLanes]);
    expect(sent.slice(0, 4).map((enemy) => enemy.kind)).toEqual([...BLASTER.troops]);
    for (const enemy of sent) expect([3, 4]).toContain(enemy.level);
    expect(BLASTER.troops.length % BOARD.lanes).not.toBe(0);
    let full = fighting();
    while (full.enemies.length < CROWD.max) full = spawnEnemy(full, 'capper', 0, 5);
    const crowded = round(full, BLASTER.troopEveryMs);
    expect([crowded.spawned, crowded.state.round.waiting]).toEqual([[], []]);
  });

  it('al vencerlo caen todos, se despiertan las plantas y se gana', () => {
    const slept = spawnEnemy(shoot(aiming([1, 0, shooter(5)])).state, 'lid', 3, 5);
    expect(isNapping(sownAt(slept, at(1, 0)))).toBe(true);
    const beaten = stepCombat(change(slept, { hp: 0.01, burn: { dps: 1_000, ms: 1_000 } }), 16).state;
    expect(beaten.enemies).toEqual([]);
    const step = round(beaten, 16);
    expect(step.events).toContainEqual({ type: 'won' });
    expect(isNapping(sownAt(step.state, at(1, 0)))).toBe(false);
  });
});

describe('antes de su pelea (BL-10)', () => {
  const attacking = (index: number, elapsedMs = 0): MatchState => {
    const match = createMatch(5_000, index, 'blaster');
    return sow({ ...match, round: { ...match.round, phase: 'attack', prepMs: 0, elapsedMs, released: ROUNDS[index].groups.length } }, [1, 0, shooter(5)], [3, 0, shooter()]);
  };
  /** Los disparos de la ronda y cuando salieron, con alguien siempre en pie para que no acabe. */
  const shots = (index: number) => {
    let state = spawnEnemy(attacking(index), 'lid', 4, 8, 1e9);
    const seen: Array<{ readonly at: number; readonly event: RoofEvent }> = [];
    const spawned: Enemy[] = [];
    for (let ms = 0; ms < 80_000; ms += 100) {
      const step = round(state, 100);
      state = step.state;
      spawned.push(...step.spawned);
      seen.push(...roofEvents(step).map((event) => ({ at: ms + 100, event })));
    }
    return { state, spawned, aimed: seen.filter(({ event }) => event.type === 'roofAimed'), fired: seen.filter(({ event }) => event.type === 'roofFired') };
  };

  it('una vez en la ronda 6, a los 30 s, y dos en la 7, a los 25 y a los 50; en las demas, ninguna', () => {
    expect(ROUNDS.map((script) => script.roofShots ?? [])).toEqual([[], [], [], [], [], [30_000], [25_000, 50_000], []]);
    const sixth = shots(5);
    expect([sixth.aimed.map(({ at: ms }) => ms), sixth.fired.map(({ at: ms }) => ms)]).toEqual([[30_000], [34_000]]);
    const seventh = shots(6);
    expect(seventh.aimed.map(({ at: ms }) => ms)).toEqual([25_000, 50_000]);
    expect(seventh.aimed.map(({ event }) => event.type === 'roofAimed' && event.lane)).toEqual([1, 3]);
  });

  it('duerme de verdad, pero no entra escuadra ni hay a quien darle', () => {
    const { state, spawned, fired: hits } = shots(5);
    expect(hits[0].event).toMatchObject({ shots: [{ hit: 'napped' }], squads: [] });
    // Antes de su combate duerme menos que en el.
    const left = Math.max(...state.plants.flat().map(napLeft));
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(BLASTER.napMs);
    expect(spawned).toEqual([]);
    expect(state.enemies.map((enemy) => enemy.kind)).toEqual(['lid']);
    expect(state.round.roof).toBeNull();
  });

  it('al empezar la ronda siguiente todo esta despierto y no queda disparo a medias', () => {
    const slept = sow(attacking(5, 33_000), [1, 0, napped(createPlant())]);
    const next = round({ ...slept, round: { ...slept.round, roof: { stage: 'aiming', ms: 1_000, stageMs: BLASTER.aimMs, lane: 3, targets: [at(3, 0)], peeks: 1 } } }, 16);
    expect(next.events.map((event) => event.type)).toContain('roundStarted');
    expect([next.state.round.index, next.state.round.roof]).toEqual([6, null]);
    expect(next.state.plants.flat().some(isNapping)).toBe(false);
  });

  it('se le ve pasar de una azotea a otra desde la 5 hasta que sale, menos cuando va a disparar', () => {
    expect(roofStroll(attacking(3))).toBeNull();
    const lanes = Array.from({ length: 5 }, (_, i) => roofStroll(attacking(4, i * BLASTER.stroll.stayMs))?.lane);
    expect(new Set(lanes).size).toBe(BOARD.lanes);
    expect(roofStroll(createMatch(0, ROUND, 'blaster'))).not.toBeNull();
    expect(roofStroll(fighting())).toBeNull();
    const about = round(spawnEnemy(attacking(5, 29_000), 'lid', 4, 8), 100).state;
    expect([about.round.roof?.stage, roofStroll(about)]).toEqual(['hidden', null]);
    for (let index = 0; index <= ROUND; index++) expect(isBossPreparing(createMatch(0, index, 'blaster')), `ronda ${index + 1}`).toBe(false);
  });
});

describe('guardada', () => {
  it('a mitad de la pelea, con una dormida y otra apuntada, sigue igual', () => {
    const state = round(shoot(aiming([1, 0, shooter(5)], [3, 0, shooter(4)])).state, BLASTER.spentMs + BLASTER.hiddenMs + 500).state;
    expect(roof(state)).toMatchObject({ stage: 'aiming', targets: [at(3, 0)] });
    const loaded = decodeSave(encodeSave(state, null, 1))?.match;
    expect(loaded).toEqual(state);
    expect(round(loaded!, 4_000)).toEqual(round(state, 4_000));
  });

  it('con un disparo de la ronda 6 en marcha, tambien', () => {
    const match = createMatch(0, 5, 'blaster');
    const state = round(spawnEnemy(sow({ ...match, round: { ...match.round, phase: 'attack', prepMs: 0, elapsedMs: 29_000, released: ROUNDS[5].groups.length } }, [1, 0, shooter()]), 'lid', 4, 8), 1_100).state;
    expect(state.round.roof).toMatchObject({ stage: 'aiming', targets: [at(1, 0)] });
    expect(decodeSave(encodeSave(state, null, 1))?.match).toEqual(state);
  });

  it('lo que no puede ser no se carga', () => {
    const good = roof(aiming([1, 0, shooter()]));
    expect([isRoofFight(good), isPerch(good)]).toEqual([true, true]);
    for (const bad of [{ stage: 'away' }, { ms: -1 }, { ms: good.stageMs + 1 }, { lane: 5 }, { targets: [at(1, 9)] }, { targets: [null] }, { peeks: 0.5 }, { troopMs: -1 }, { turns: -1 }]) {
      expect(isRoofFight({ ...good, ...bad }), JSON.stringify(bad)).toBe(false);
    }
    expect(decodeSave(encodeSave(change(fighting(), { roof: null }), null, 1))).toBeNull();
  });
});
