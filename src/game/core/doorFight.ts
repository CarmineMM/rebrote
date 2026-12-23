/**
 * La pelea de Nimda, el de las Mil Puertas, jefe del brote 9 (T-094): cinco puertas, una por carril, que se cierran una a una, y al
 * final sale a pie. NI-07 a NI-09, cerradas por Carmine el 23 dic 2026; sus numeros, en `NIMDA` y `ENEMIES.nimda`.
 *
 * - **Entra** (`enterByDoors`): las puertas, marcadas desde la preparacion como las de cualquier ronda (PU-03), se abren cuando sale.
 *   Son las de `doors.ts`, con dos diferencias: la que no tiene sitio en su carril se abre en el agujero de la derecha, y recolocar
 *   encima no la cierra, la empuja (`pushDoor`).
 * - **Asomado** (`peek`): no anda ni muerde. Es el unico momento en que se le puede dar. Aguanta `NIMDA.peekMs` y se va a otra.
 * - **Entre puerta y puerta** (`away`): fuera de alcance (`isBehindDoor`), y la quemadura se le para. Ya esta en el carril al que va,
 *   como Creeper en el aire; `NIMDA.warnMs` antes de salir, su puerta tiembla.
 * - **Cerrar una puerta:** cada `NIMDA.doorHp` que se le quitan, contando todo lo perdido: lo que sobra de un golpe o lo que se le quito
 *   en una puerta sin cerrarla cuenta para la siguiente. Las que quedan se abren una columna mas cerca (`NIMDA.columns`).
 * - **A pie** (`afoot`): sin puertas, es un jefe que anda y muerde. Lo lleva `stepCombat`, como a los demas.
 * - **Sus tropas:** las demas puertas abiertas sueltan una cada `NIMDA.troopEveryMs`, por turnos. A pie, ya no sale nadie.
 *
 * Lo avanza `stepDoorFight` desde `stepRound`, a tiempo fijo: el hielo no alarga lo que aguanta en una puerta.
 */
import { BOARD, NIMDA } from '../config/balance';
import type { Cell } from './board';
import { enemyFullHp, enemyPower, spawnEnemy, type Enemy, type EnemyKind } from './combat';
import { doorExit, reopenDoors, type Door } from './doors';
import type { MatchState } from './match';
import { outbreakScript } from './outbreaks';

export interface DoorFight {
  readonly stage: 'away' | 'peek' | 'afoot';
  /** Lo que le queda a la etapa: hasta asomarse o hasta irse a otra. A pie, 0. */
  readonly ms: number;
  /** Lo que dura la etapa entera: con `ms`, la vista y la barra saben por donde va. */
  readonly stageMs: number;
  /** Puertas que ya se cerraron para siempre. */
  readonly closed: number;
  /** Lo que falta para el turno del siguiente carril en soltar una tropa. */
  readonly troopMs: number;
  /** Turnos que lleva: dicen que carril toca y que tropa. */
  readonly turns: number;
}

/** Lo que paso en la pelea durante un paso, en orden. */
export type DoorFightEvent =
  /** Falta `NIMDA.warnMs` para que se asome por la puerta de `cell`: tiembla y se le ven los ojos. */
  | { readonly type: 'doorKnocked'; readonly cell: Cell }
  /** Se asoma por la puerta de `cell`: desde ahora se le puede dar. */
  | { readonly type: 'bossPeeked'; readonly cell: Cell }
  /** Aguanto lo suyo en la puerta de `cell` y se va a otra. */
  | { readonly type: 'bossSlipped'; readonly cell: Cell }
  /** La puerta de `cell` se cierra de golpe para siempre. Quedan `left`. */
  | { readonly type: 'doorSlammed'; readonly cell: Cell; readonly left: number }
  /** Las puertas que quedan se abren mas cerca, en `cells`. */
  | { readonly type: 'doorsMoved'; readonly cells: readonly Cell[] }
  /** Sin puertas: sale por la ultima, en `cell`, y va a pie. */
  | { readonly type: 'bossAfoot'; readonly cell: Cell };

/** Una tropa que suelta una de sus puertas. */
export interface DoorTroop {
  readonly kind: EnemyKind;
  readonly lane: number;
}

type Fighter = { readonly doorFight?: DoorFight | null };

/** ¿Pelea desde sus puertas? Nimda. */
export function fightsAtDoors(kind: EnemyKind): boolean {
  return kind === 'nimda';
}

/** ¿Le quedan puertas? Asomado o entre una y otra: ni anda ni muerde. */
export function isAtDoor(enemy: Fighter): boolean {
  return enemy.doorFight != null && enemy.doorFight.stage !== 'afoot';
}

/** ¿Esta entre puerta y puerta? Fuera de alcance. */
export function isBehindDoor(enemy: Fighter): boolean {
  return enemy.doorFight?.stage === 'away';
}

/** ¿Va ya a pie, sin puertas? */
export function isAfoot(enemy: Fighter): boolean {
  return enemy.doorFight?.stage === 'afoot';
}

/** ¿Son de Nimda las puertas abiertas? Mientras pelea en ellas, recolocar encima las empuja en vez de cerrarlas. */
export function holdsDoors(state: Pick<MatchState, 'enemies'>): boolean {
  return state.enemies.some(isAtDoor);
}

/** La vida que le queda al cerrarse su puerta numero `count` (la primera, 1), con la fuerza de todos. */
export function doorCloseHp(boss: Pick<Enemy, 'kind' | 'level' | 'clone'>, count: number): number {
  return enemyFullHp(boss) - count * NIMDA.doorHp * enemyPower(1);
}

/** Lo que va de la puerta en curso, de 0 (recien llegado) a 1 (se cierra): lo que pinta su barra. A pie, 1. */
export function doorProgress(boss: Enemy): number {
  const closed = boss.doorFight?.closed ?? 0;
  if (closed >= BOARD.lanes) return 1;
  const from = doorCloseHp(boss, closed);
  return Math.max(0, Math.min(1, (from - boss.hp) / (from - doorCloseHp(boss, closed + 1))));
}

const openLanes = (doors: readonly Door[]) => doors.filter((door) => door.stage === 'open').map((door) => door.lane);

/** El carril de la puerta a la que va desde `from`: otra cualquiera, al azar; la misma, solo si no quedan mas. */
function nextLane(doors: readonly Door[], from: number | null, random: () => number): number {
  const lanes = openLanes(doors);
  const others = lanes.filter((lane) => lane !== from);
  const pool = others.length > 0 ? others : lanes;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

const away = (fight: Pick<DoorFight, 'closed' | 'troopMs' | 'turns'>): DoorFight => ({ ...fight, stage: 'away', ms: NIMDA.awayMs, stageMs: NIMDA.awayMs });

const doorX = (doors: readonly Door[], lane: number) => (doorExit(doors, lane)?.col ?? BOARD.columns) + 0.5;

/** Sale Nimda: se abren sus cinco puertas y va a asomarse por una al azar. Queda el ultimo de `enemies`. */
export function enterByDoors(state: MatchState, random: () => number = Math.random): MatchState {
  const doors = reopenDoors(state, state.round.doors, NIMDA.columns[0]);
  const lane = nextLane(doors, null, random);
  const spawned = spawnEnemy({ ...state, round: { ...state.round, doors } }, 'nimda', lane, doorX(doors, lane));
  const doorFight = away({ closed: 0, troopMs: NIMDA.awayMs, turns: 0 });
  return { ...spawned, enemies: spawned.enemies.map((e, i) => (i === spawned.enemies.length - 1 ? { ...e, doorFight } : e)) };
}

/**
 * Avanza `dtMs` su pelea: cierra la puerta si ya se le quito lo suyo, cambia de puerta al acabar su tiempo y dice que tropas sueltan las
 * demas (`troops`; las pone `stepRound`). Sin Nimda, o si ya va a pie, no hace nada.
 */
export function stepDoorFight(
  state: MatchState,
  dtMs: number,
  random: () => number = Math.random,
): { readonly state: MatchState; readonly events: readonly DoorFightEvent[]; readonly troops: readonly DoorTroop[] } {
  const boss = state.enemies.find(isAtDoor);
  const events: DoorFightEvent[] = [];
  const troops: DoorTroop[] = [];
  if (!boss?.doorFight) return { state, events, troops };
  let fight = boss.doorFight;
  let { lane } = boss;
  let { doors } = state.round;
  const cellOf = (at: number): Cell => doorExit(doors, at) ?? { lane: at, col: BOARD.columns };
  let x = doorX(doors, lane);
  const goTo = (next: number) => {
    lane = next;
    x = doorX(doors, lane);
    fight = away(fight);
  };
  /** Se le quito lo de esta puerta. Tras un golpe que vale por dos, la segunda espera a que se le vea asomado (`slamMs`). */
  const isBeaten = () => fight.stage === 'peek' && fight.stageMs - fight.ms >= NIMDA.slamMs && boss.hp <= doorCloseHp(boss, fight.closed + 1);
  const slam = () => {
    const cell = cellOf(lane);
    fight = { ...fight, closed: fight.closed + 1 };
    doors = doors.map((door): Door => (door.lane === lane ? { ...door, stage: 'shut' } : door));
    const left = openLanes(doors).length;
    events.push({ type: 'doorSlammed', cell, left });
    if (left === 0) {
      // Sale por ella, desde donde estaba.
      fight = { ...fight, stage: 'afoot', ms: 0, stageMs: 0 };
      events.push({ type: 'bossAfoot', cell });
      return;
    }
    const before = doors;
    doors = reopenDoors(state, doors, NIMDA.columns[Math.min(fight.closed, NIMDA.columns.length - 1)]);
    if (doors.some((door, i) => door.stage === 'open' && door.col !== before[i].col)) events.push({ type: 'doorsMoved', cells: openLanes(doors).map(cellOf) });
    goTo(nextLane(doors, lane, random));
  };
  let left = dtMs;
  while (left > 0 && fight.stage !== 'afoot') {
    if (isBeaten()) {
      slam();
      continue;
    }
    // Hasta donde llega sin que pase nada: el final de la etapa, el turno de una tropa o el momento en que ya puede cerrarse.
    const shown = fight.stageMs - fight.ms;
    const untilSlam = fight.stage === 'peek' && shown < NIMDA.slamMs ? NIMDA.slamMs - shown : Infinity;
    const step = Math.min(left, fight.ms, fight.troopMs, untilSlam);
    const ms = fight.ms - step;
    left -= step;
    if (fight.stage === 'away' && fight.ms > NIMDA.warnMs && ms <= NIMDA.warnMs) events.push({ type: 'doorKnocked', cell: cellOf(lane) });
    fight = { ...fight, ms, troopMs: fight.troopMs - step };
    if (fight.troopMs <= 0) {
      // El turno de un carril: si su puerta esta abierta y el no anda por ella, suelta una tropa.
      const turn = NIMDA.troopLanes[fight.turns % NIMDA.troopLanes.length];
      if (turn !== lane && doorExit(doors, turn)) troops.push({ kind: NIMDA.troops[fight.turns % NIMDA.troops.length], lane: turn });
      fight = { ...fight, turns: fight.turns + 1, troopMs: NIMDA.troopEveryMs / NIMDA.troopLanes.length };
    }
    if (fight.ms > 0) continue;
    if (fight.stage === 'away') {
      fight = { ...fight, stage: 'peek', ms: NIMDA.peekMs, stageMs: NIMDA.peekMs };
      events.push({ type: 'bossPeeked', cell: cellOf(lane) });
    } else {
      events.push({ type: 'bossSlipped', cell: cellOf(lane) });
      goTo(nextLane(doors, lane, random));
    }
  }
  const enemies = state.enemies.map((e) => (e.id === boss.id ? { ...e, lane, x, doorFight: fight } : e));
  return { state: { ...state, enemies, round: { ...state.round, doors } }, events, troops };
}

/** Se le ve un momento por una puerta en la ronda de antes de su pelea. */
export interface DoorOmen {
  readonly cell: Cell;
  /** Lo que lleva asomado y lo que se queda, en milisegundos. */
  readonly ms: number;
  readonly totalMs: number;
}

/**
 * Donde se asoma ahora en la ronda de antes de su pelea (la 7, `bossPreparing`; cuando, en `NIMDA.omen`), o null: primero por una puerta
 * y luego por otra. No es un enemigo: no recibe dano. Si su puerta se cerro, no sale por ella.
 */
export function doorOmen({ outbreak, round }: Pick<MatchState, 'outbreak' | 'round'>): DoorOmen | null {
  const { boss, rounds } = outbreakScript(outbreak);
  if (!boss || !fightsAtDoors(boss) || !rounds[round.index]?.bossPreparing || round.phase !== 'attack') return null;
  const { peekMs, shows } = NIMDA.omen;
  const show = shows.find(({ atMs }) => round.elapsedMs >= atMs && round.elapsedMs < atMs + peekMs);
  const cell = show ? doorExit(round.doors, show.lane) : null;
  return show && cell ? { cell, ms: round.elapsedMs - show.atMs, totalMs: peekMs } : null;
}

const isCount = (value: unknown, max = Infinity) => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max;
const isMs = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/** ¿Es la pelea de Nimda de una partida guardada? */
export function isDoorFight(value: unknown): value is DoorFight {
  if (typeof value !== 'object' || value === null) return false;
  const { stage, ms, stageMs, closed, troopMs, turns } = value as DoorFight;
  if (stage !== 'away' && stage !== 'peek' && stage !== 'afoot') return false;
  return isMs(ms) && isMs(stageMs) && ms <= stageMs && isMs(troopMs) && isCount(turns) && isCount(closed, BOARD.lanes) && (stage === 'afoot') === (closed === BOARD.lanes);
}
