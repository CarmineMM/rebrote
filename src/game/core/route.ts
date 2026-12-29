/**
 * Ruta de brotes e Invernadero (T-019, ADR-0016): que brotes ve el jugador fuera de la partida y cual le toca. Reglas
 * puras sobre los brotes vencidos del progreso permanente (`Progress.defeated`, ADR-0014); React las pinta.
 *
 * Decidido el 21 nov 2026 (R-01 a R-04, con la recomendacion):
 * - El Invernadero aparece al vencer a Creeper, el jefe del primer brote (R-01): un jugador nuevo va directo a jugar.
 * - La ruta ensena los brotes vencidos, los que se pueden jugar, el siguiente en sombra y el destino final a lo lejos
 *   (R-03): no compromete un numero de brotes.
 *
 * El destino es la torre del acto (T-097): hasta vencerla, la ruta acaba en ella y no dice que detras haya algo mas.
 * Vencida, se queda apagada junto a su ultimo brote y el final pasa a ser las torres que quedan.
 */
import { OUTBREAKS } from '../config/balance';
import { ACTS, AI_TOWERS, actOf, reachedAct, type Act, type ActId } from './acts';
import { FIRST_OUTBREAK, isOutbreakOpen, isOutbreakReady, roundCount, type OutbreakId } from './outbreaks';
import type { Feature } from './rounds';
import { levelCapAt, unlockedAt } from './unlocks';

/** Como esta un brote para el jugador: vencido, abierto (se puede jugar y aun no se vencio) o cerrado. */
export type OutbreakStanding = 'defeated' | 'open' | 'locked';

/** Un lugar de la ruta, en orden. */
export type RouteStop =
  | {
      readonly kind: 'outbreak';
      readonly id: OutbreakId;
      readonly standing: OutbreakStanding;
      /** Es el brote que toca jugar (`currentOutbreak`): el lugar que destaca. */
      readonly current: boolean;
    }
  /**
   * El siguiente brote aun no esta en el juego: un lugar en sombra, "Proximamente". `number` es el que tendra. Al tocarlo
   * ensena el aviso de beta y los botones para apoyar el proyecto (T-044).
   */
  | { readonly kind: 'soon'; readonly number: number }
  /** La torre de un acto ya pasado, apagada: un lugar del camino, junto al ultimo brote de `act` (T-097). */
  | { readonly kind: 'tower'; readonly act: ActId }
  /**
   * El destino final, a lo lejos, en el tramo de `act`. `towers` son las torres que se ven: una sola mientras no se venza la
   * primera (la ruta no dice que haya mas) y, despues, las que le quedan a la IA (TA-04).
   */
  | { readonly kind: 'final'; readonly act: ActId; readonly towers: number };

/** El Invernadero se abre al vencer al jefe del primer brote (R-01). `defeated` son los brotes vencidos del progreso. */
export function isGreenhouseOpen(defeated: readonly string[]): boolean {
  return defeated.includes(FIRST_OUTBREAK);
}

export function outbreakStanding(id: OutbreakId, defeated: readonly string[]): OutbreakStanding {
  if (defeated.includes(id)) return 'defeated';
  return isOutbreakOpen(id, defeated) ? 'open' : 'locked';
}

/** Lo que el jugador ya tiene fuera de la partida: lo que se pinta en el jardin del Invernadero. */
export interface Owned {
  /** Lo desbloqueado en todas las rondas hasta el ultimo brote vencido (con los de antes, B-01). */
  readonly features: ReadonlySet<Feature>;
  /** Tope de nivel de las disparadoras al acabar ese brote: hasta donde puede llegar una. */
  readonly levelCap: number;
}

/**
 * Lo que ya es del jugador para siempre: lo que desbloquea el brote vencido mas avanzado de la lista, contando los de
 * antes (B-01). Lo que una partida a medias desbloqueo aun no cuenta. Sin brotes vencidos, nada.
 */
export function ownedSoFar(defeated: readonly string[]): Owned {
  const furthest = OUTBREAKS.filter((outbreak) => defeated.includes(outbreak.id)).at(-1);
  if (!furthest) return { features: new Set(), levelCap: 1 };
  const last = roundCount(furthest.id) - 1;
  return { features: unlockedAt(furthest.id, last), levelCap: levelCapAt(furthest.id, last) };
}

/** Se puede elegir en la ruta: vencido (se vuelve a jugar) o abierto. */
export function isPlayable(standing: OutbreakStanding): boolean {
  return standing !== 'locked';
}

/**
 * Brote que toca jugar ("Siguiente brote" en el Invernadero): el primero, en el orden de `OUTBREAKS`, que se puede jugar
 * y aun no se vencio. Null si ya se vencieron todos los que hay en el juego.
 */
export function currentOutbreak(defeated: readonly string[]): OutbreakId | null {
  return OUTBREAKS.find((outbreak) => outbreakStanding(outbreak.id, defeated) === 'open')?.id ?? null;
}

/**
 * Brotes que ya estan en el juego, en orden: los de la lista hasta el primero en preparacion (T-024, sin jefe aun), que
 * corta la ruta aunque detras haya otros. El primero siempre esta.
 */
export function readyOutbreaks(): OutbreakId[] {
  const ready: OutbreakId[] = [];
  for (const { id } of OUTBREAKS) {
    if (!isOutbreakReady(id)) break;
    ready.push(id);
  }
  return ready;
}

/**
 * Ultimo brote del juego (T-044): el ultimo de `readyOutbreaks`. Vencerlo es llegar al final de la beta. Sale de la lista
 * de brotes: al anadir uno terminado, el final pasa solo a el; uno en preparacion no cuenta.
 */
export function lastOutbreak(): OutbreakId {
  return readyOutbreaks().at(-1) ?? FIRST_OUTBREAK;
}

/** Ya vencio al ultimo brote del juego: llego al final de lo que hay (T-044). */
export function reachedEnd(defeated: readonly string[]): boolean {
  return defeated.includes(lastOutbreak());
}

/**
 * Lugares de la ruta, en orden (R-03): los brotes vencidos y los abiertos; despues, el primero cerrado en sombra (los
 * siguientes no se ensenan) o, si ya no queda ninguno en el juego, uno por llegar ("Proximamente"); y al final, el
 * destino final. Un brote en preparacion (T-024, sin jefe aun) cuenta como uno que aun no esta en el juego. Nunca esta
 * vacia: el primer brote siempre esta abierto o vencido.
 *
 * Con la torre de un acto sin vencer, nada de los actos de detras sale, ni en sombra ni por llegar: seria contar antes de
 * tiempo que la torre no era el final (T-097).
 */
export function routeStops(defeated: readonly string[], acts: readonly Act[] = ACTS): RouteStop[] {
  const actIndex = (id: ActId) => acts.findIndex((act) => act.id === id);
  const reached = actIndex(reachedAct(defeated, acts));
  const ending = acts.findIndex((act, index) => act.tower && index >= reached);
  const last = ending < 0 ? acts.length - 1 : ending;
  const current = currentOutbreak(defeated);
  const stops: RouteStop[] = [];
  let shadowed = false;
  let number = 1;
  // Un brote en preparacion corta la ruta: es el que viene, aunque ya tenga rondas (y aunque se venciera en desarrollo).
  for (const id of readyOutbreaks()) {
    if (actIndex(actOf(id, acts)) > last) break;
    number++;
    const standing = outbreakStanding(id, defeated);
    stops.push({ kind: 'outbreak', id, standing, current: id === current });
    if (standing === 'locked') {
      shadowed = true;
      break;
    }
  }
  const soon: RouteStop = { kind: 'soon', number };
  if (!shadowed && actIndex(stopAct(soon, acts)) <= last) stops.push(soon);
  const down = acts.slice(0, reached).filter((act) => act.tower);
  stops.push({ kind: 'final', act: acts[last].id, towers: down.length > 0 ? AI_TOWERS - down.length : 1 });
  // Cada torre vencida, justo antes del primer lugar de los actos de detras.
  for (const { id } of down) {
    const next = stops.findIndex((stop) => actIndex(stopAct(stop, acts)) > actIndex(id));
    stops.splice(next < 0 ? stops.length - 1 : next, 0, { kind: 'tower', act: id });
  }
  return stops;
}

/**
 * Tramo de la ruta (T-058): lugares seguidos del mismo acto (`ACTS`, el mismo sitio que dice el escenario y la musica de
 * cada brote, ES5-02). Entre un tramo y el siguiente hay una puerta: la del refugio, entre el brote 4 y el 5.
 */
export interface RouteStretch {
  readonly act: ActId;
  /** Primer y ultimo lugar del tramo: posiciones en `routeStops`. */
  readonly first: number;
  readonly last: number;
  /**
   * El jugador ya llego a este acto (`reachedAct`): la puerta de entrada al tramo esta abierta (RS-03). Con Morris
   * vencido, el viaje, aunque el brote 5 aun no se pueda jugar.
   */
  readonly reached: boolean;
}

/**
 * Acto de un lugar de la ruta: el de su brote. El lugar por llegar, el del brote que tendra su numero (uno en preparacion
 * ya esta en la lista) o, si aun no existe, el ultimo acto. Las torres, el suyo.
 */
export function stopAct(stop: RouteStop, acts: readonly Act[] = ACTS): ActId {
  if (stop.kind === 'outbreak') return actOf(stop.id, acts);
  if (stop.kind !== 'soon') return stop.act;
  const coming = OUTBREAKS[stop.number - 1];
  return coming ? actOf(coming.id, acts) : acts[acts.length - 1].id;
}

/** Tramos de la ruta, en orden (T-058). Nunca vacio: la ruta siempre tiene lugares. */
export function routeStretches(stops: readonly RouteStop[], defeated: readonly string[], acts: readonly Act[] = ACTS): RouteStretch[] {
  const reached = acts.findIndex((act) => act.id === reachedAct(defeated, acts));
  const stretches: RouteStretch[] = [];
  stops.forEach((stop, index) => {
    const act = stopAct(stop, acts);
    const open = stretches.at(-1);
    if (open?.act === act) {
      stretches[stretches.length - 1] = { ...open, last: index };
      return;
    }
    stretches.push({ act, first: index, last: index, reached: acts.findIndex((a) => a.id === act) <= reached });
  });
  return stretches;
}
