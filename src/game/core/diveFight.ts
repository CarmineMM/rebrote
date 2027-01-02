/**
 * La pelea de Slammer, el Relampago, jefe del brote 12, y de las copias que deja (T-123): el picado. SM-08, SM-12 y SM-13, cerradas por
 * Carmine el 28 dic 2026 y el 1 ene 2027; sus numeros, en `SLAMMER`, `ENEMIES.slammer` y `ENEMIES.slammerCopy`.
 *
 * Ni anda, ni muerde, ni cruza. Su turno (`Dive`, en `Enemy.dive`) va por etapas:
 * - **Da vueltas** (`circling`): arriba, por encima de los cinco carriles (`orbit`). Solo le dan la antiaerea, el Tirachinas y la traca (`isAloft`).
 * - **Cae en picado** (`diving`): elige casilla (`pickDive`), sale su sombra y cae sobre ella. Va a la casilla, no a la planta.
 * - **En el suelo** (`down`): ahi le da todo. Mucho si reboto en un paraguas, delante de lo que iba a aplastar (`groundX`); poco si aplasto o fallo.
 *
 * **Al caer:** si hay un paraguas, lo para y el rebota (`shelterIn`). Si no, aplasta lo que haya, tenga la vida que tenga, y deja una copia, hasta
 * `SLAMMER.copies.max` a la vez. **Las copias** son otro tipo (`slammerCopy`), que vive arriba: se lanzan igual, quitan parte de la vida llena de lo
 * que golpean, suben al momento y se rompen contra un paraguas. Con un tercio de la vida o menos (`isDiveEnraged`) se lanza antes y a cualquiera.
 *
 * **El dia de la derrota obligada** (T-124, `Dive.ambush`; lo lleva `ambush.ts`): se lanza cada poco sobre cualquier cosa que dispare, la aplasta, no deja
 * copia y sube al momento. Nunca pisa el suelo, asi que nada le llega; las plantas le disparan igual, para que se vea (`taunts`).
 *
 * Lo avanza `stepDive` desde `stepCombat`, a tiempo fijo: el hielo no cambia sus tiempos. Donde esta sale siempre de su turno (`divePoint`), asi que la
 * vista lo pinta desde el estado. Sus refuerzos son los de su ronda (`RoundScript.reinforcements`).
 */
import { BOARD, SLAMMER, UMBRELLA } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { damageSown, hpFraction, newEnemy, type Enemy, type EnemyKind } from './combat';
import type { CombatEvent } from './combatEvents';
import { enemyMaxHp } from './enemyStats';
import type { MatchState, Sown } from './match';
import { shelterIn } from './mounts';
import { outbreakScript } from './outbreaks';
import { firePower } from './snipe';
import { sownMaxHp } from './sownHp';
import type { Upgrades } from './workshop';

export type DiveStage = 'circling' | 'diving' | 'down';

/** Un sitio del jardin, en casillas: `x` a lo largo y `lane` a lo ancho, tambien entre dos carriles. */
export interface DiveSpot {
  readonly x: number;
  readonly lane: number;
}

/** El turno de Slammer o de una copia. */
export interface Dive {
  readonly stage: DiveStage;
  /** Lo que le queda a la etapa. Dando vueltas, 0 si ya le toca y no hay nada que dispare: espera. */
  readonly ms: number;
  /** Lo que dura la etapa entera. */
  readonly stageMs: number;
  /** Donde estaba al empezar la etapa. */
  readonly from: DiveSpot;
  /** Lo que lleva dando vueltas en toda la pelea: por donde va (`orbit`). */
  readonly flownMs: number;
  /** La casilla a la que se lanza; despues, la ultima a la que se lanzo. Null hasta la primera. */
  readonly target: Cell | null;
  /** En el suelo: donde se quedo. Null en las demas etapas. */
  readonly ground: DiveSpot | null;
  /** En el suelo: ¿lo tumbaron (un paraguas o la traca)? Esta mareado. */
  readonly dazed: boolean;
  /** El dia de la derrota obligada (T-124): cae cada `SLAMMER.everyMs.ambush` y sube al momento. */
  readonly ambush: boolean;
}

/** En que acaba un picado: rebota, se rompe (una copia contra un paraguas), aplasta, golpea (una copia) o no habia nada. */
export type DiveHit = 'bounced' | 'broken' | 'crushed' | 'hurt' | 'missed';

/** Donde esta, para la vista: `height`, de 0 (en el suelo) a 1 (arriba). */
export interface DivePoint extends DiveSpot {
  readonly height: number;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Diver = { readonly dive?: Dive | null };

/** ¿Se lanza en picado? Slammer y sus copias. */
export function dives(kind: EnemyKind | null): boolean {
  return kind === 'slammer' || kind === 'slammerCopy';
}

/** ¿Esta en el suelo? Ahi le da todo lo que da a los demas. */
export function isDown(enemy: Diver): boolean {
  return enemy.dive?.stage === 'down';
}

/** ¿Le disparan aunque no le lleguen? Slammer, el dia de la derrota obligada (T-124): las semillas pasan por debajo y se ve. */
export function taunts(enemy: Diver): boolean {
  return enemy.dive?.ambush === true;
}

/** ¿Se lanza antes y a cualquiera? Slammer, con `SLAMMER.enragedBelow` de su vida o menos. Sus copias, nunca. */
export function isDiveEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return enemy.kind === 'slammer' && hpFraction(enemy) <= SLAMMER.enragedBelow;
}

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));
const between = (from: number, to: number, t: number): number => from + (to - from) * t;
const laneOf = (lane: number): number => Math.max(0, Math.min(BOARD.lanes - 1, Math.round(lane)));
const centerOf = ({ lane, col }: Cell): DiveSpot => ({ x: col + 0.5, lane });

/** Por donde van las vueltas a los `flownMs`: un ocho tumbado que pasa por los cinco carriles. */
export function orbit(flownMs: number): DiveSpot {
  const { periodMs, x, xReach, laneReach } = SLAMMER.orbit;
  const turn = (flownMs / periodMs) * Math.PI * 2;
  return { x: x + xReach * Math.cos(turn), lane: (BOARD.lanes - 1) / 2 + laneReach * Math.sin(turn * 2) };
}

/** Lo que lleva de la etapa, de 0 a 1. */
export function diveProgress(dive: Dive): number {
  return dive.stageMs > 0 ? clamp01(1 - dive.ms / dive.stageMs) : 1;
}

/**
 * Donde esta ahora mismo. Arriba se incorpora a sus vueltas desde donde subio; en picado cae cada vez mas deprisa; en el suelo, rebota o se queda.
 * `loops`: otras vueltas que las suyas, para verlo quieto en la galeria.
 */
export function divePoint(dive: Dive, loops: (flownMs: number) => DiveSpot = orbit): DivePoint {
  const spent = dive.stageMs - dive.ms;
  if (dive.stage === 'circling') {
    const t = clamp01(spent / SLAMMER.riseMs);
    const rise = t * (2 - t);
    const on = loops(dive.flownMs);
    return { x: between(dive.from.x, on.x, rise), lane: between(dive.from.lane, on.lane, rise), height: rise };
  }
  if (dive.stage === 'diving' && dive.target) {
    const to = centerOf(dive.target);
    const fall = diveProgress(dive) ** 2;
    return { x: between(dive.from.x, to.x, fall), lane: between(dive.from.lane, to.lane, fall), height: 1 - fall };
  }
  const to = dive.ground ?? dive.from;
  const t = clamp01(spent / SLAMMER.bounceMs);
  return { x: between(dive.from.x, to.x, t), lane: between(dive.from.lane, to.lane, t), height: dive.dazed ? SLAMMER.bounceHeight * Math.sin(Math.PI * t) : 0 };
}

/** El turno de un enemigo recien salido: el suyo si se lanza en picado, o null. */
export function diveOf(kind: EnemyKind, id: number, lane: number, x: number): Dive | null {
  return dives(kind) ? newDive({ x, lane }, kind === 'slammerCopy' ? id : 0) : null;
}

/** El turno con que sale, desde `from`: dando vueltas, a un turno entero de su primer picado. `id` reparte a las copias por el ocho. */
function newDive(from: DiveSpot, id: number, ambush = false): Dive {
  const ms = (ambush ? SLAMMER.everyMs.ambush : SLAMMER.everyMs.calm) - SLAMMER.warnMs;
  return { stage: 'circling', ms, stageMs: ms, from, flownMs: (id * SLAMMER.orbit.spreadMs) % SLAMMER.orbit.periodMs, target: null, ground: null, dazed: false, ambush };
}

/** El turno con que llega el dia de la derrota obligada (T-124). */
export const ambushDive = ({ x, lane }: DiveSpot): Dive => newDive({ x, lane }, 0, true);

/**
 * A que casilla se lanza: una antiaerea mientras haya alguna; si no, o enfurecido (`any`), cualquier cosa que dispare, al azar. No repite la ultima
 * (`last`) si hay otra. Null si en el jardin no dispara nada.
 */
export function pickDive(
  { plants, upgrades }: { readonly plants: ReadonlyArray<ReadonlyArray<Sown | null>>; readonly upgrades: Upgrades },
  last: Cell | null,
  any: boolean,
  random: () => number = Math.random,
): Cell | null {
  const cells = (wanted: (sown: Sown) => boolean): Cell[] => plants.flatMap((row, lane) => row.flatMap((sown, col) => (sown && wanted(sown) ? [{ lane, col }] : [])));
  const antiairs = cells((sown) => sown.kind === 'antiair');
  const list = !any && antiairs.length > 0 ? antiairs : [...antiairs, ...cells((sown) => firePower(sown, upgrades) > 0)];
  const others = list.filter((cell) => cell.lane !== last?.lane || cell.col !== last.col);
  const from = others.length > 0 ? others : list;
  return from.length > 0 ? from[Math.min(from.length - 1, Math.floor(random() * from.length))] : null;
}

/**
 * Donde se queda el que sale rebotado de la columna `col`: en la primera casilla sin sembrar por delante, para que le de todo lo que va en fila
 * detras. Una mina no estorba: cae encima y la arma. Con el carril lleno, en el borde del cesped.
 */
export function groundX(plants: ReadonlyArray<ReadonlyArray<Sown | null>>, lane: number, col: number): number {
  const free = plants[lane].findIndex((sown, i) => i > col && (sown === null || sown.kind === 'mine'));
  return free < 0 ? SLAMMER.edgeX : free + 0.5;
}

/** Lo que necesita un paso de picado: lo sembrado, que cambia; cuantas copias hay; y donde apunta las nuevas y lo que pasa. */
export interface DiveStep {
  readonly plants: Array<Array<Sown | null>>;
  readonly upgrades: Upgrades;
  /** Copias que hay en el jardin al empezar el paso. */
  readonly copies: number;
  /** Las copias que nacen en el paso. */
  readonly born: Enemy[];
  readonly dtMs: number;
  readonly events: CombatEvent[];
  readonly newId: () => number;
  readonly random: () => number;
}

/** Lo pone donde dice su turno. En el suelo ya cuenta donde acaba, aunque la vista aun lo pinte rebotando. */
function place(e: Mutable<Enemy>, dive: Dive): void {
  const at = dive.ground ?? divePoint(dive);
  [e.dive, e.x, e.lane, e.attackMs] = [dive, at.x, laneOf(at.lane), null];
}

const circling = (dive: Dive, from: DiveSpot, everyMs: number): Dive => {
  const ms = everyMs - SLAMMER.warnMs;
  return { ...dive, stage: 'circling', ms, stageMs: ms, from, ground: null, dazed: false };
};

const grounded = (dive: Dive, from: DiveSpot, ground: DiveSpot, dazed: boolean): Dive => {
  const ms = dazed ? SLAMMER.downMs.bounced : SLAMMER.downMs.crushed;
  return { ...dive, stage: 'down', ms, stageMs: ms, from, ground, dazed };
};

/** Avanza `dtMs` a Slammer o a una copia. False si se rompio (una copia contra un paraguas): se quedo sin vida y lo cuenta el combate. */
export function stepDive(e: Mutable<Enemy>, step: DiveStep): boolean {
  const { dtMs, events } = step;
  let dive = e.dive as Dive;
  const ms = Math.max(0, dive.ms - dtMs);
  dive = { ...dive, ms, flownMs: dive.stage === 'circling' ? dive.flownMs + dtMs : dive.flownMs };
  if (ms > 0) {
    place(e, dive);
    return true;
  }
  if (dive.stage === 'circling') {
    const target = pickDive(step, dive.target, dive.ambush || isDiveEnraged(e), step.random);
    if (target) {
      const { x, lane } = divePoint(dive);
      dive = { ...dive, stage: 'diving', ms: SLAMMER.warnMs, stageMs: SLAMMER.warnMs, from: { x, lane }, target };
      events.push({ type: 'diveWarned', enemyId: e.id, kind: e.kind, target, warnMs: SLAMMER.warnMs });
    }
    place(e, dive);
    return true;
  }
  if (dive.stage === 'down') {
    events.push({ type: 'diveRose', enemyId: e.id, at: { x: e.x, y: e.lane + 0.5 } });
    place(e, circling(dive, dive.ground ?? dive.from, isDiveEnraged(e) ? SLAMMER.everyMs.enraged : SLAMMER.everyMs.calm));
    return true;
  }
  return strike(e, dive, step);
}

/** Llega a su casilla. */
function strike(e: Mutable<Enemy>, dive: Dive, { plants, copies, born, events, newId }: DiveStep): boolean {
  const cell = dive.target as Cell;
  const at = centerOf(cell);
  const copy = e.kind === 'slammerCopy';
  const dived = (hit: DiveHit, born: Enemy | null = null): void => void events.push({ type: 'dived', enemyId: e.id, kind: e.kind, cell, hit, copy: born });
  if (shelterIn(plants, cell, UMBRELLA.weight.slammer, events)) {
    dived(copy ? 'broken' : 'bounced');
    if (copy) {
      place(e, { ...dive, ms: 0 });
      e.hp = 0;
      return false;
    }
    place(e, grounded(dive, at, { x: groundX(plants, cell.lane, cell.col), lane: cell.lane }, true));
    return true;
  }
  const sown = plants[cell.lane][cell.col];
  if (copy) {
    dived(sown ? 'hurt' : 'missed');
    if (sown) damageSown(plants, cell, sownMaxHp(sown) * SLAMMER.copies.damage, events);
    place(e, circling(dive, at, SLAMMER.everyMs.calm));
    return true;
  }
  if (dive.ambush) {
    dived(sown ? 'crushed' : 'missed');
    if (sown) damageSown(plants, cell, Infinity, events);
    place(e, circling(dive, at, SLAMMER.everyMs.ambush));
    return true;
  }
  let left: Enemy | null = null;
  if (sown && copies + born.length < SLAMMER.copies.max) {
    const id = newId();
    left = newEnemy(id, 'slammerCopy', cell.lane, at.x, enemyMaxHp('slammerCopy'), 1, 1, null);
    born.push(left);
  }
  dived(sown ? 'crushed' : 'missed', left);
  if (sown) damageSown(plants, cell, Infinity, events);
  place(e, grounded(dive, at, at, false));
  return true;
}

/**
 * La traca (T-120, TK-02) alcanza a quien se lanza en picado: Slammer cae a plomo y se queda tumbado como si hubiera rebotado; una copia se rompe
 * (se queda sin vida: la cuenta el combate).
 */
export function knockDown(e: Mutable<Enemy>, plants: ReadonlyArray<ReadonlyArray<Sown | null>>, events: CombatEvent[]): void {
  if (!e.dive) return;
  if (e.kind === 'slammerCopy') {
    e.hp = 0;
    return;
  }
  const ground = { x: groundX(plants, e.lane, Math.floor(e.x) - 1), lane: e.lane };
  const { x, lane } = divePoint(e.dive);
  events.push({ type: 'diveDowned', enemyId: e.id, at: { x: ground.x, y: ground.lane + 0.5 } });
  place(e, grounded(e.dive, { x, lane }, ground, true));
}

/** Lo que se ve de Slammer antes de su ronda (SM-13): cruza el cielo de derecha a izquierda por `lane`, `t` de 0 (sale) a 1 (se va). */
export interface SlammerPass {
  readonly lane: number;
  readonly t: number;
  /** Que pasada es, desde 0. */
  readonly index: number;
}

/** Si ahora mismo cruza el cielo en la ronda en que se prepara, por donde va. No es un enemigo: ni ataca ni se le puede dar. */
export function slammerPass({ outbreak, round }: Pick<MatchState, 'outbreak' | 'round'>): SlammerPass | null {
  const { boss, rounds } = outbreakScript(outbreak);
  if (!dives(boss) || !rounds[round.index]?.bossPreparing || round.phase !== 'attack') return null;
  const { atMs, crossMs, lanes } = SLAMMER.passes;
  const index = atMs.findIndex((at) => round.elapsedMs >= at && round.elapsedMs < at + crossMs);
  return index < 0 ? null : { lane: lanes[index % lanes.length], t: (round.elapsedMs - atMs[index]) / crossMs, index };
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isMs = (value: unknown): value is number => isNumber(value) && value >= 0;
const isSpot = (value: unknown): value is DiveSpot => typeof value === 'object' && value !== null && isNumber((value as DiveSpot).x) && isNumber((value as DiveSpot).lane);

/** ¿Es un turno de Slammer o de una copia de una partida guardada (`Enemy.dive`)? */
export function isDive(value: unknown): value is Dive {
  if (typeof value !== 'object' || value === null) return false;
  const { stage, ms, stageMs, from, flownMs, target, ground, dazed, ambush } = value as Dive;
  if (!isMs(ms) || !isMs(stageMs) || ms > stageMs || !isSpot(from) || !isMs(flownMs) || typeof dazed !== 'boolean' || typeof ambush !== 'boolean') return false;
  if (target !== null && !(typeof target === 'object' && Number.isInteger(target.lane) && Number.isInteger(target.col) && isOnBoard(target))) return false;
  if (stage === 'down') return isSpot(ground);
  return ground === null && (stage === 'circling' || (stage === 'diving' && target !== null));
}
