/**
 * La pelea de Blaster, el Francotirador, jefe del brote 11 (T-110): el duelo de azoteas. BL-05 a BL-11, cerradas por Carmine el 26 dic
 * 2026; sus numeros, en `BLASTER` y `ENEMIES.blaster`.
 *
 * No baja nunca al jardin: ni anda, ni muerde, ni cruza. Su turno (`Perch`) va por etapas:
 * - **Escondido** (`hidden`): fuera de alcance (`isBehindRoof`), y la quemadura se le para. `BLASTER.glintMs` antes de asomarse elige
 *   blanco (`pickTargets`) y brilla su catalejo en la azotea de ese carril.
 * - **Apunta** (`aiming`): asomado, con la linea de luz en su blanco. Ya se le puede dar, desde el carril en el que esta: para las reglas
 *   ocupa la ultima casilla.
 * - **A la vista** (`spent`): dispara y sigue ahi un momento.
 *
 * **El disparo** va a la casilla, no a la planta, por encima de todo menos de un escudo (`snipeEnd`). Un muro o un bloque de hielo que lo
 * para se rompe (BL-06); lo que dispara, tambien una disparadora con escudo, se duerme (`nap.ts`). Si no hay nadie, falla.
 *
 * **En su combate** (`Enemy.roof`): cada pieza que duerme deja pasar una escuadra por ese carril (BL-08), y mientras vive sale un refuerzo
 * cada poco. Con un tercio de la vida o menos (`isRoofEnraged`) apunta a dos piezas de dos carriles. **En las rondas 6 y 7** (BL-10,
 * `RoundScript.roofShots`, `RoundState.roof`) dispara igual, pero sin escuadra y sin que se le pueda dar: ahi no es un enemigo.
 *
 * Lo avanza `stepRoof` desde `stepRound`, a tiempo fijo: el hielo no cambia sus tiempos.
 */
import { BLASTER, BOARD, ROUND_PREP } from '../config/balance';
import type { Cell } from './board';
import { hpFraction, spawnEnemy, type Enemy, type EnemyKind } from './combat';
import type { MatchState, Sown } from './match';
import { canNap, isNapping, napLength, napped } from './nap';
import { outbreakScript } from './outbreaks';
import { firePower, snipeEnd } from './snipe';

export type PerchStage = 'hidden' | 'aiming' | 'spent';

/** Un turno de Blaster en las azoteas. */
export interface Perch {
  readonly stage: PerchStage;
  /** Lo que le queda a la etapa. */
  readonly ms: number;
  /** Lo que dura la etapa entera: con `ms`, la vista y la barra saben por donde va. */
  readonly stageMs: number;
  /** El carril de su azotea. Escondido, la de la ultima vez, hasta que elige la siguiente. */
  readonly lane: number;
  /** Las casillas a las que apunta, la que mas vale primero. Vacio si aun no eligio o si no hay nada que dispare. */
  readonly targets: readonly Cell[];
  /** Veces que ya eligio azotea. */
  readonly peeks: number;
}

/** El turno de Blaster en su combate, con el reloj de sus refuerzos. */
export interface RoofFight extends Perch {
  /** Lo que falta para el siguiente refuerzo. */
  readonly troopMs: number;
  /** Refuerzos que ya mando: dicen que carril toca y que tropa. */
  readonly turns: number;
}

/** En que acaba un disparo: duerme lo que dispara, rompe el muro que lo para o no da a nadie. */
export type RoofHit = 'napped' | 'broken' | 'missed';

export interface RoofShot {
  /** La casilla a la que apuntaba. */
  readonly target: Cell;
  /** Donde acabo: la misma, o la del escudo que lo paro. */
  readonly cell: Cell;
  readonly hit: RoofHit;
}

/** Lo que paso en las azoteas durante un paso, en orden. */
export type RoofEvent =
  /** Falta `BLASTER.glintMs` para que se asome por la azotea del carril `lane`: brilla el catalejo. */
  | { readonly type: 'roofGlinted'; readonly lane: number }
  /** Se asoma y apunta a `targets`. En su combate, desde ahora se le puede dar. */
  | { readonly type: 'roofAimed'; readonly lane: number; readonly targets: readonly Cell[]; readonly aimMs: number }
  /** Dispara. Por los carriles de `squads` entra una escuadra. */
  | { readonly type: 'roofFired'; readonly lane: number; readonly shots: readonly RoofShot[]; readonly squads: readonly number[] }
  /** Se esconde detras de la cornisa del carril `lane`. */
  | { readonly type: 'roofHid'; readonly lane: number };

/** Una tropa que manda. */
export interface RoofTroop {
  readonly kind: EnemyKind;
  readonly lane: number;
}

type Shooter = { readonly roof?: RoofFight | null };

/** ¿Pelea desde las azoteas? Blaster. */
export function fightsFromRoofs(kind: EnemyKind | null): boolean {
  return kind === 'blaster';
}

/** ¿Esta escondido detras de la cornisa? Fuera de alcance. */
export function isBehindRoof(enemy: Shooter): boolean {
  return enemy.roof?.stage === 'hidden';
}

/** ¿Apunta a dos (BL-05)? Con `BLASTER.enragedBelow` de su vida o menos. */
export function isRoofEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return fightsFromRoofs(enemy.kind) && hpFraction(enemy) <= BLASTER.enragedBelow;
}

/** Lo que lleva apuntado, de 0 (se asoma) a 1 (dispara). 0 si no apunta. */
export function roofAimProgress(perch: Perch): number {
  return perch.stage === 'aiming' ? Math.max(0, Math.min(1, 1 - perch.ms / perch.stageMs)) : 0;
}

const pick = <T>(list: readonly T[], random: () => number): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))];

/**
 * A que apunta y desde que azotea: la pieza que mas dano hace por segundo de todo el jardin (`firePower`; a igual fuerza, la mas adelantada
 * y, si empatan, al azar). No repite el carril `last` mientras quede en otro algo despierto que dispare, ni apunta a lo que duerme si queda
 * algo despierto. Con `count` 2, ademas, la mejor despierta de otro carril. Sin nada que dispare, un carril al azar y ningun blanco.
 */
export function pickTargets(
  { plants, upgrades }: Pick<MatchState, 'plants' | 'upgrades'>,
  last: number | null,
  count: number,
  random: () => number = Math.random,
): { readonly lane: number; readonly targets: readonly Cell[] } {
  const pieces = plants.flatMap((row, lane) =>
    row.flatMap((sown, col) => {
      const power = firePower(sown, upgrades);
      return power > 0 ? [{ cell: { lane, col }, power, napping: isNapping(sown) }] : [];
    }),
  );
  type Piece = (typeof pieces)[number];
  const best = (list: readonly Piece[]): Cell | null => {
    if (list.length === 0) return null;
    const power = Math.max(...list.map((piece) => piece.power));
    const strongest = list.filter((piece) => piece.power >= power - 1e-9);
    const col = Math.max(...strongest.map((piece) => piece.cell.col));
    return pick(strongest.filter((piece) => piece.cell.col === col), random).cell;
  };
  const up = pieces.filter((piece) => !piece.napping);
  const elsewhere = (list: readonly Piece[], lane: number | null) => list.filter((piece) => piece.cell.lane !== lane);
  const first = best(elsewhere(up, last)) ?? best(up) ?? best(elsewhere(pieces, last)) ?? best(pieces);
  if (!first) {
    const lanes = Array.from({ length: BOARD.lanes }, (_, lane) => lane).filter((lane) => lane !== last);
    return { lane: pick(lanes, random), targets: [] };
  }
  const second = count > 1 ? best(elsewhere(up, first.lane)) : null;
  return { lane: first.lane, targets: second ? [first, second] : [first] };
}

/** Dispara a `targets` y duerme `napMs`: que queda en el tablero y en que acabo cada disparo. */
function fire(plants: MatchState['plants'], targets: readonly Cell[], napMs: number): { readonly plants: MatchState['plants']; readonly shots: readonly RoofShot[] } {
  const next = plants.map((lane) => [...lane]);
  const shots = targets.map((target): RoofShot => {
    const lane = next[target.lane];
    const col = snipeEnd(lane, BOARD.columns, target.col);
    const cell = { lane: target.lane, col };
    const sown: Sown | null = lane[col];
    if (canNap(sown)) {
      lane[col] = napped(sown, napMs);
      return { target, cell, hit: 'napped' };
    }
    if (sown?.kind !== 'wall' && sown?.kind !== 'ice') return { target, cell, hit: 'missed' };
    lane[col] = null;
    return { target, cell, hit: 'broken' };
  });
  return { plants: next, shots };
}

const staged = <P extends Perch>(perch: P, stage: PerchStage, ms: number): P => ({ ...perch, stage, ms, stageMs: ms });

/**
 * Avanza un turno `dtMs`. `count`, a cuantas piezas apunta; `restMs`, lo que se esconde despues, o null si ya no sale mas (entonces
 * devuelve null). `squad`, si lo que duerme deja pasar una escuadra.
 */
function stepPerch<P extends Perch>(
  state: MatchState,
  perch: P,
  dtMs: number,
  { count, restMs, squad }: { readonly count: number; readonly restMs: (left: number) => number | null; readonly squad: boolean },
  random: () => number,
): { readonly state: MatchState; readonly perch: P | null; readonly events: readonly RoofEvent[] } {
  const events: RoofEvent[] = [];
  let current = state;
  let now = perch;
  let left = dtMs;
  while (left > 0) {
    const untilGlint = now.stage === 'hidden' && now.ms > BLASTER.glintMs ? now.ms - BLASTER.glintMs : Infinity;
    const step = Math.min(left, now.ms, untilGlint);
    left -= step;
    // Justo en `glintMs`, sin restos de la resta: si no, volveria a elegir.
    now = { ...now, ms: step === untilGlint ? BLASTER.glintMs : now.ms - step };
    if (step === untilGlint) {
      const next = pickTargets(current, now.peeks > 0 ? now.lane : null, count, random);
      now = { ...now, ...next, peeks: now.peeks + 1 };
      events.push({ type: 'roofGlinted', lane: now.lane });
    }
    if (now.ms > 0) continue;
    if (now.stage === 'hidden') {
      now = staged(now, 'aiming', BLASTER.aimMs);
      events.push({ type: 'roofAimed', lane: now.lane, targets: now.targets, aimMs: BLASTER.aimMs });
    } else if (now.stage === 'aiming') {
      const { plants, shots } = fire(current.plants, now.targets, napLength(current));
      current = { ...current, plants };
      events.push({ type: 'roofFired', lane: now.lane, shots, squads: squad ? shots.filter(({ hit }) => hit === 'napped').map(({ cell }) => cell.lane) : [] });
      now = staged(now, 'spent', BLASTER.spentMs);
    } else {
      events.push({ type: 'roofHid', lane: now.lane });
      const rest = restMs(left);
      if (rest === null) return { state: current, perch: null, events };
      now = staged({ ...now, targets: [] }, 'hidden', rest);
    }
  }
  return { state: current, perch: now, events };
}

const hiddenPerch = (ms: number, lane: number): Perch => ({ stage: 'hidden', ms, stageMs: ms, lane, targets: [], peeks: 0 });

/** Sale Blaster: escondido, a un turno de asomarse por primera vez. Queda el ultimo de `enemies`. */
export function enterRoof(state: MatchState): MatchState {
  const lane = Math.floor(BOARD.lanes / 2);
  const spawned = spawnEnemy(state, 'blaster', lane, BLASTER.x);
  const roof: RoofFight = { ...hiddenPerch(BLASTER.hiddenMs, lane), troopMs: BLASTER.troopEveryMs, turns: 0 };
  return { ...spawned, enemies: spawned.enemies.map((e, i) => (i === spawned.enemies.length - 1 ? { ...e, roof } : e)) };
}

/**
 * Avanza `dtMs` las azoteas: la pelea de Blaster si esta en el tablero o, si no, sus disparos de la ronda (`shots`, cuando se asoma en cada
 * uno desde que empezo el ataque; `elapsedMs`, lo que lleva al acabar el paso). Dice que tropas entran: las de sus escuadras (`squad`) y
 * sus refuerzos (`troops`); las pone `stepRound`.
 */
export function stepRoof(
  state: MatchState,
  dtMs: number,
  shots: readonly number[],
  elapsedMs: number,
  random: () => number = Math.random,
): { readonly state: MatchState; readonly events: readonly RoofEvent[]; readonly squad: readonly RoofTroop[]; readonly troops: readonly RoofTroop[] } {
  const none = { state, events: [], squad: [], troops: [] };
  const boss = state.enemies.find((e) => e.roof);
  if (!boss?.roof) {
    // El siguiente disparo de la ronda que aun no llego, contando desde `at`.
    const next = (at: number) => shots.find((shotMs) => shotMs > at) ?? null;
    const startMs = elapsedMs - dtMs;
    const first = next(startMs);
    const perch = state.round.roof ?? (first === null ? null : hiddenPerch(first - startMs, 0));
    if (!perch) return none;
    const restMs = (left: number) => {
      const at = next(elapsedMs - left);
      return at === null ? null : at - (elapsedMs - left);
    };
    const step = stepPerch(state, perch, dtMs, { count: 1, restMs, squad: false }, random);
    return { ...none, state: { ...step.state, round: { ...step.state.round, roof: step.perch } }, events: step.events };
  }
  const step = stepPerch(state, boss.roof, dtMs, { count: isRoofEnraged(boss) ? 2 : 1, restMs: () => BLASTER.hiddenMs, squad: true }, random);
  let roof = step.perch as RoofFight;
  const troops: RoofTroop[] = [];
  let troopMs = roof.troopMs - dtMs;
  for (; troopMs <= 0; troopMs += BLASTER.troopEveryMs) {
    troops.push({ kind: BLASTER.troops[roof.turns % BLASTER.troops.length], lane: BLASTER.troopLanes[roof.turns % BLASTER.troopLanes.length] });
    roof = { ...roof, turns: roof.turns + 1 };
  }
  roof = { ...roof, troopMs };
  const enemies = step.state.enemies.map((e) => (e.id === boss.id ? { ...e, lane: roof.lane, roof } : e));
  const squad = step.events.flatMap((event) => (event.type === 'roofFired' ? event.squads.flatMap((lane) => BLASTER.squad.map((kind) => ({ kind, lane }))) : []));
  return { state: { ...step.state, enemies }, events: step.events, squad, troops };
}

/** Por que azotea anda sin apuntar, antes de su pelea. */
export interface RoofStroll {
  readonly lane: number;
  /** Lo que lleva en ella y lo que se queda, en milisegundos. */
  readonly ms: number;
  readonly totalMs: number;
}

/**
 * Donde se le ve pasando de una azotea a otra, o null: en las rondas en que se prepara (`bossPreparing`) y en la de su combate hasta que
 * sale, mientras no este a punto de asomarse a disparar. No es un enemigo: no recibe dano.
 */
export function roofStroll({ outbreak, round, enemies }: Pick<MatchState, 'outbreak' | 'round' | 'enemies'>): RoofStroll | null {
  const { boss, rounds } = outbreakScript(outbreak);
  const script = rounds[round.index];
  if (!fightsFromRoofs(boss) || !script || round.phase === 'won' || enemies.some((e) => e.roof)) return null;
  const bossGroup = script.groups.findIndex((group) => group.kind === boss);
  if (!script.bossPreparing && (bossGroup < 0 || round.released > bossGroup)) return null;
  const { stayMs, lanes } = BLASTER.stroll;
  if (round.roof && (round.roof.stage !== 'hidden' || round.roof.ms <= BLASTER.stroll.leaveMs)) return null;
  const at = round.phase === 'prep' ? ROUND_PREP.durationMs - round.prepMs : round.elapsedMs;
  return { lane: lanes[Math.floor(at / stayMs) % lanes.length], ms: at % stayMs, totalMs: stayMs };
}

/** ¿Se le ve en una azotea antes de su pelea, de paseo o disparando en las rondas 6 y 7? Entonces se puede abrir su ficha. */
export function isOnRoofs(match: Pick<MatchState, 'outbreak' | 'round' | 'enemies'>): boolean {
  const { roof } = match.round;
  return (roof !== null && roof.stage !== 'hidden') || roofStroll(match) !== null;
}

const isMs = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isUpTo = (value: unknown, max: number): boolean => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;

/** ¿Es un turno de Blaster de una partida guardada (`RoundState.roof`)? */
export function isPerch(value: unknown): value is Perch {
  if (typeof value !== 'object' || value === null) return false;
  const { stage, ms, stageMs, lane, targets, peeks } = value as Perch;
  if (stage !== 'hidden' && stage !== 'aiming' && stage !== 'spent') return false;
  const aimed = Array.isArray(targets) && targets.length <= 2 && targets.every((cell: Cell | null) => cell && isUpTo(cell.lane, BOARD.lanes - 1) && isUpTo(cell.col, BOARD.columns - 1));
  return aimed && isMs(ms) && isMs(stageMs) && ms <= stageMs && isUpTo(lane, BOARD.lanes - 1) && isUpTo(peeks, Infinity);
}

/** ¿Es la pelea de Blaster de una partida guardada (`Enemy.roof`)? */
export function isRoofFight(value: unknown): value is RoofFight {
  if (!isPerch(value)) return false;
  const { troopMs, turns } = value as RoofFight;
  return isMs(troopMs) && isUpTo(turns, Infinity);
}
