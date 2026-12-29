/**
 * El escudo del Brick y la columna (T-079; BK-03 a BK-06 cerradas por Carmine el 16 dic 2026 con la recomendacion). Su escudo
 * va delante y deja pasar la mitad del dano de cada semilla (`seedDamage`); lo demas no lo mira. Las tropas que caminan y lo
 * alcanzan en su carril se ponen a cubierto detras, en fila y a su paso (`takeCover`): asi lo primero que encuentran las
 * semillas es siempre el escudo. El Skipper le salta por encima y los jefes no se paran. Nada de esto se guarda: quien va a
 * cubierto se sabe por donde esta (`coveredIds`), asi que la partida guardada no cambia y, sin Bricks, todo va como antes.
 */
import { BRICK, COVER } from '../config/balance';
import { enemyHalfLength, hops, isBoss, isOutOfReach, type Enemy, type EnemyKind } from './combat';
import { flies } from './flyers';

/** ¿Lleva el escudo delante (`BRICK.kinds`)? El Brick. */
export function shieldsSeeds(kind: EnemyKind): boolean {
  return (BRICK.kinds as readonly EnemyKind[]).includes(kind);
}

/**
 * Lo que le quita una semilla de `damage` (BK-05): a quien lleva escudo, `BRICK.seedShare`; a los demas, todo. Las semillas van
 * siempre hacia la derecha y le dan de frente, asi que siempre dan en el escudo. Lo que deja la semilla (quemar o frenar) no
 * pasa por aqui: le llega entero.
 */
export function seedDamage(enemy: Pick<Enemy, 'kind'>, damage: number): number {
  return shieldsSeeds(enemy.kind) ? damage * BRICK.seedShare : damage;
}

/**
 * ¿Se pone a cubierto (BK-03)? Toda tropa que camina, tambien las copias de los Copycat y otro Brick, que se queda detras del
 * primero. No lo que salta por encima (el Skipper), lo que vuela (Dropper, T-117) ni los jefes.
 */
export function takesCover(kind: EnemyKind): boolean {
  return !isBoss(kind) && !hops(kind) && !flies(kind);
}

/** De centro a centro, lo que se separan dos tropas seguidas de la fila: la de delante y la que se arrima detras. */
export function coverGap(front: Pick<Enemy, 'kind' | 'clone'>, back: Pick<Enemy, 'kind' | 'clone'>): number {
  return enemyHalfLength(front) + enemyHalfLength(back) - COVER.overlap;
}

/** Holgura al comparar posiciones que salen de sumas: la que se quedo justo en su sitio sigue a cubierto. */
const NEAR = 1e-6;

/**
 * ¿Va en la fila de Chernobyl (T-080)? El o un Brick de su guardia: van a su paso y nadie los mueve a cubierto, pero quien llega
 * por detras se queda detras de el, como detras de un Brick.
 */
function marches(e: Pick<Enemy, 'guard' | 'smelter'>): boolean {
  return e.guard !== null || e.smelter !== null;
}

/**
 * Recorre las filas, carril a carril y de delante atras: cada Brick abre la suya y quien se pone a cubierto y llega a la ultima
 * de la fila (a `coverGap` o menos de ella) se queda detras, a cubierto, y pasa a ser la ultima. Quien aun no la alcanzo va a lo
 * suyo. `place` dice donde se queda la que se arrima, con `limit`, el sitio pegado a la de delante. Devuelve quien va a cubierto.
 * La fila de Chernobyl (T-080) tambien abre o sigue una, sin moverse (`marches`).
 */
function lineUp<E extends Enemy>(enemies: readonly E[], place: (e: E, limit: number) => void): Set<number> {
  const covered = new Set<number>();
  const lanes = new Map<number, E[]>();
  for (const e of enemies) {
    if (e.hp <= 0 || isOutOfReach(e) || !(takesCover(e.kind) || marches(e))) continue;
    const lane = lanes.get(e.lane);
    if (lane) lane.push(e);
    else lanes.set(e.lane, [e]);
  }
  for (const lane of lanes.values()) {
    if (!lane.some((e) => shieldsSeeds(e.kind) || marches(e))) continue;
    // De delante atras; empatados, el Brick primero: es el que abre la fila.
    lane.sort((a, b) => a.x - b.x || Number(shieldsSeeds(b.kind)) - Number(shieldsSeeds(a.kind)));
    let last: E | null = null;
    for (const e of lane) {
      if (marches(e)) {
        last = e;
        continue;
      }
      const limit = last ? last.x + coverGap(last, e) : null;
      if (limit !== null && e.x <= limit + NEAR) {
        place(e, limit);
        covered.add(e.id);
        last = e;
      } else if (shieldsSeeds(e.kind)) {
        last = e;
      }
    }
  }
  return covered;
}

/**
 * Pone a cubierto a quien alcanzo una columna en este paso (BK-03, BK-04): se queda detras de la ultima de la fila, a su paso, y
 * no la adelanta aunque se pare a morder. Si ya estaba mas cerca que eso al empezar el paso (`before`: salio del agujero pegada
 * a ella o la empujo el muro de hielo), se queda donde estaba hasta que la fila se aleje: nunca la echa hacia atras. Cambia `x`
 * en `enemies`, que son los del paso en curso; las que caen o salen de la fila siguen a su paso de siempre.
 */
export function takeCover(enemies: ReadonlyArray<{ -readonly [K in keyof Enemy]: Enemy[K] }>, before: readonly Enemy[]): void {
  const start = new Map(before.map((e) => [e.id, e.x]));
  lineUp(enemies, (e, limit) => {
    e.x = Math.max(e.x, Math.min(start.get(e.id) ?? e.x, limit));
  });
}

/** Quien va a cubierto detras de un Brick (T-079): la vista lo pinta agachado y la ficha lo cuenta. */
export function coveredIds(enemies: readonly Enemy[]): ReadonlySet<number> {
  return lineUp(enemies, () => {});
}
