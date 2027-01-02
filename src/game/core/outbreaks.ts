/**
 * Brotes (T-018, ADR-0015): cada campana que acaba en un jefe ("Brote 1: Creeper"). Cada brote trae su guion de rondas,
 * su jefe y su saldo inicial; la lista, en orden, es `OUTBREAKS` de `balance.ts`. Anadir un brote es anadir sus datos
 * ahi (y su nombre a `OutbreakId`, sus avisos de ronda en `round.notices` de `src/i18n/`): las escenas no cambian.
 *
 * Decidido el 21 nov 2026 (B-01 a B-04):
 * - Lo desbloqueado en los brotes anteriores llega desbloqueado desde la ronda 1 (B-01): cada brote solo ensena lo suyo.
 * - Entre brotes no pasa nada de la partida (B-02): tablero vacio y el saldo inicial del brote.
 * - El nombre del jefe se ve siempre, tambien antes de llegar a el (B-03).
 * - Para entrar en un brote hay que haber vencido al jefe del anterior (B-04).
 */
import { OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import type { BossKind, EnemyKind } from './combat';
import type { StatusEffect } from './immunity';
import type { CardId } from './match';
import type { PowerId } from './powers';
import type { Presenter, RoundScript } from './rounds';

/**
 * Nombre de cada brote: el de su jefe. Al anadir un brote, su nombre va aqui. El brote 2, de Elk Cloner, existio desde
 * T-024 en preparacion (sin jefe) hasta que T-026 trajo a su jefe y su guion de verdad. El 3, de Brain, lo estuvo desde
 * T-037 hasta T-039. El 4, de Morris, lo estuvo desde T-041 hasta T-042, que trajo a su jefe y sus 9 rondas. El 5, de
 * Michelangelo, lo estuvo desde T-053 hasta T-056. El 6, de Melissa, lo estuvo desde T-063 hasta T-065. El 7, de Chernobyl,
 * lo estuvo desde T-078 hasta T-080. El 8, de Code Red, lo estuvo desde T-087 hasta T-089. El 9, de
 * Nimda, lo estuvo desde T-092 hasta T-094. El 10, de Sasser, lo estuvo desde T-099 hasta T-101. El 11, de
 * Blaster, lo estuvo desde T-109 hasta T-110. El 12, de
 * Slammer, lo estuvo desde T-121 hasta T-123.
 */
export type OutbreakId = 'creeper' | 'elkCloner' | 'brain' | 'morris' | 'michelangelo' | 'melissa' | 'chernobyl' | 'codeRed' | 'nimda' | 'sasser' | 'blaster' | 'slammer';

export interface OutbreakScript {
  /**
   * Nombre estable del brote. Con el se guarda la partida (ADR-0010) y se apunta el jefe vencido en el progreso
   * permanente (ADR-0014), asi que no cambia aunque cambie el orden de la lista.
   */
  readonly id: OutbreakId;
  /**
   * Jefe del brote: sale en su ultima ronda y al vencerlo se gana la partida. Null mientras no esta en el juego (T-024: el
   * brote 2 trajo el escudo antes que a Elk Cloner, T-026): el brote esta en preparacion (`isOutbreakReady`).
   */
  readonly boss: BossKind | null;
  /** Saldo con el que empieza la partida (B-02: no se trae nada del brote anterior). */
  readonly startingBalance: number;
  /** Guion de rondas, en orden: cuantas hay, que desbloquea cada una y que enemigos saca. */
  readonly rounds: readonly RoundScript[];
  /**
   * Quien presenta en "¡YA LO TIENES!" lo nuevo que traen sus rondas (T-032): Boxer en el brote 1 (lo da el, VT-02) y
   * Patty en los siguientes, que traen plantas y piezas que crea ella (VT-03). Una ronda puede decir otro
   * (`RoundScript.presenter`). Sin decirlo, la regla de la historia (`unlockPresenter`); un tope de nivel sin nada nuevo
   * lo cuenta siempre Boxer.
   */
  readonly presenter?: Presenter;
  /**
   * Recluta tropas de los brotes anteriores (T-041): las que su guion saca de un brote de antes salen con la variante de
   * color de este brote (`troopVariant` en `variants.ts`), con su nombre, sus reglas y sus valores base. Desde el brote 4.
   */
  readonly recruits?: boolean;
  /**
   * Tiene sobrecarga (T-042, `OVERLOAD`): una barra sube con los enemigos vivos en el cesped y, llena, los acelera a todos menos
   * al jefe. El rasgo del brote 4, desde su ronda 1 (MR-02); vuelve en el 8 (T-087). `fullAt`, su umbral: los enemigos vivos en
   * el cesped con los que la barra se llena.
   */
  readonly overload?: { readonly fullAt: number };
  /**
   * Efectos que no les hacen nada a sus enemigos (T-088, `immunity.ts`): el dano les llega, lo que deja encima no. El 8, a la
   * ralentizacion, todos y desde la ronda 1 (IE-01). Sin decirlo, a ninguno.
   */
  readonly immuneTo?: readonly StatusEffect[];
  /**
   * Premio de estreno (T-047, R9-05): al superar la ronda 1 suma, ademas de lo de la ronda, este % del tope de una ronda,
   * con su azar (`creditRound`). Cuenta como lo de las rondas. Solo el brote 1, que perdio su ronda de repaso: 100, el doble.
   */
  readonly openingBonus?: number;
  /**
   * Premio especial del jefe (T-052, PM-01): al ganar, puntos que se suman al % del tope de cada recompensa (las rondas
   * superadas y el jefe), aparte de su azar. `first` vale la primera vez y `replay` en un brote ya vencido. Al perder no da
   * nada. Morris, el jefe para farmear: la primera vez, del 120 al 145 %; al repetir, del 65 al 75 %. Y Creeper la primera
   * vez (T-082, B6-02), para que el brote 1 en 6 rondas de lo mismo que en 9.
   */
  readonly victoryBonus?: { readonly first: number; readonly replay: number };
  /**
   * Tope de nivel de las tropas que salen con nivel al azar (T-082, B6-03): ninguna pasa de el. Los grupos con su nivel fijo
   * (la escolta de Creeper) y las copias que deja un jefe no cuentan. Solo el brote 1 (5): sin el, sin tope.
   */
  readonly troopLevelCap?: number;
  /**
   * Regalos de consuelo propios (T-066): semillas que se regalan al perder la pelea final, con el jefe ya fuera, una por
   * derrota y en orden; acabada la lista, no se regala nada mas. En un brote ya vencido solo vale el primero (CM-02,
   * cambiada en T-072): si ya se recibio, nada. Sin decirlo,
   * el brote da el regalo de siempre (T-068, `SEEDS.firstDefeatGift`): una vez y solo mientras no se haya vencido al jefe.
   * Michelangelo y Melissa (T-072) tienen los suyos y Creeper una lista vacia (sin Invernadero aun, no regala nada).
   */
  readonly defeatGifts?: readonly number[];
  /**
   * La ayuda de Boxer (`boxerHelp.ts`): monedas que regala una vez por partida. `when`, su momento: al empezar (`start`, en la preparacion
   * de la ronda 1; el 12) o la primera vez que Brain se para a morder (`brainBite`; el 3). Sin decirlo, no ayuda.
   */
  readonly boxerHelp?: { readonly when: 'start' | 'brainBite'; readonly coins: number };
  /**
   * La prueba del jefe (T-122, ADR-0036; reglas en `outbreakKit.ts`): lo que manda el brote sobre lo que se lleva mientras no se le vence. `after`, la
   * secuencia de la historia que acaba el primer intento (DO-02); desde ella, `locked` son cartas puestas y con candado y `lent`, ingenios prestados.
   * `barred`, las cartas que no se pueden llevar, tambien en el primer intento. `ambush`, la derrota obligada de ese dia (T-124). Solo el 12. Sin
   * decirlo, todo es libre.
   */
  readonly trial?: {
    readonly after: string;
    readonly locked: readonly CardId[];
    readonly lent: readonly PowerId[];
    readonly barred: readonly CardId[];
    readonly ambush: AmbushScript;
  };
}

/** La derrota obligada del primer intento (T-124, `ambush.ts`): cuando llega el jefe antes de tiempo y cuando se corta. */
export interface AmbushScript {
  /** La ronda en que llega, desde 0. */
  readonly round: number;
  /** Milisegundos desde que empieza el ataque de esa ronda, y por que carril entra. */
  readonly atMs: number;
  readonly lane: number;
  /** Se corta a los `lastsMs` de llegar o en cuanto aplasta `maxCrushed` cosas: lo que pase antes. */
  readonly lastsMs: number;
  readonly maxCrushed: number;
}

/** Brote con el que empieza el juego: el primero de la lista. */
export const FIRST_OUTBREAK: OutbreakId = OUTBREAKS[0].id;

/** Posicion del brote en la lista, desde 0. */
export function outbreakIndex(id: OutbreakId): number {
  const index = OUTBREAKS.findIndex((outbreak) => outbreak.id === id);
  if (index < 0) throw new Error(`Brote desconocido: ${id}`);
  return index;
}

export function outbreakScript(id: OutbreakId): OutbreakScript {
  return OUTBREAKS[outbreakIndex(id)];
}

/** Numero del brote para el jugador, desde 1 ("Brote 1: Creeper"). */
export function outbreakNumber(id: OutbreakId): number {
  return outbreakIndex(id) + 1;
}

/** Rondas del brote. */
export function roundCount(id: OutbreakId): number {
  return outbreakScript(id).rounds.length;
}

/** Es el nombre de un brote de este juego (una partida guardada o un progreso pueden traer otro). */
export function isOutbreakId(value: unknown): value is OutbreakId {
  return OUTBREAKS.some((outbreak) => outbreak.id === value);
}

/**
 * Brote que pide un parametro de la direccion (`?brote=2` o `?brote=elkCloner`), o null si no es ninguno. Solo para
 * desarrollo (T-024): asi se juega un brote en preparacion, que la ruta aun no deja elegir.
 */
export function outbreakFromParam(value: string | null): OutbreakId | null {
  if (value === null || value === '') return null;
  if (isOutbreakId(value)) return value;
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= OUTBREAKS.length ? OUTBREAKS[number - 1].id : null;
}

/** Brotes que van antes que `id`, en orden (B-01: lo que desbloquearon llega ya desbloqueado). */
export function outbreaksBefore(id: OutbreakId): readonly OutbreakScript[] {
  return OUTBREAKS.slice(0, outbreakIndex(id));
}

/** ¿Tiene sobrecarga el brote (T-042)? El 4, el de Morris, y el 8, el de Code Red (T-087). */
export function hasOverload(id: OutbreakId): boolean {
  return outbreakScript(id).overload !== undefined;
}

/** Enemigos vivos en el cesped con los que se llena la barra de sobrecarga del brote (T-087, CR-03). Sin sobrecarga, nunca. */
export function overloadFullAt(id: OutbreakId): number {
  return outbreakScript(id).overload?.fullAt ?? Infinity;
}

/** Brote cuyo jefe es `kind`, o null si no es jefe de ninguno. */
export function outbreakOfBoss(kind: EnemyKind): OutbreakId | null {
  return OUTBREAKS.find((outbreak) => outbreak.boss === kind)?.id ?? null;
}

/**
 * ¿Esta el brote terminado? Uno sin jefe aun (T-024) esta en preparacion: sus rondas existen para probar lo nuevo, pero el
 * jugador no lo puede jugar y la ruta lo da por "Proximamente" (`routeStops`). Solo se juega en desarrollo.
 */
export function isOutbreakReady(id: OutbreakId): boolean {
  return outbreakScript(id).boss !== null;
}

/**
 * Se puede jugar el brote `id` (B-04): el primero siempre; los demas, si ya se vencio al jefe del anterior. Uno en
 * preparacion (`isOutbreakReady`), nunca. `defeated` son los brotes vencidos del progreso permanente (`Progress.defeated`).
 */
export function isOutbreakOpen(id: OutbreakId, defeated: readonly string[]): boolean {
  if (!isOutbreakReady(id)) return false;
  const index = outbreakIndex(id);
  return index === 0 || defeated.includes(OUTBREAKS[index - 1].id);
}

/**
 * Brotes que empiezan con menos del saldo minimo (T-063, B6-03): desde el brote de `STARTING_BALANCE_FLOOR`, ninguno puede
 * empezar con menos de sus monedas. Lo vigila un test: tiene que dar una lista vacia.
 */
export function belowStartingFloor(
  outbreaks: readonly OutbreakScript[] = OUTBREAKS,
  floor: { readonly from: OutbreakId; readonly coins: number } = STARTING_BALANCE_FLOOR,
): OutbreakId[] {
  const from = outbreaks.findIndex((outbreak) => outbreak.id === floor.from);
  if (from < 0) return [];
  return outbreaks.slice(from).filter((outbreak) => outbreak.startingBalance < floor.coins).map((outbreak) => outbreak.id);
}
