/**
 * Lo sembrado en el camino de un carril (T-024): escudos, ondas, saltos, escupitajos y mordiscos. Sacado de combat.ts en T-064:
 * que es escudo (`isShield`), a que alcanza una onda que cruza por encima de las plantas (`waveReach`), donde cae lo que salta
 * (`hopLanding`), que recibe un escupitajo (`firstSownInPath`) y que tiene delante quien muerde (`bittenColumn`) o ataca de
 * lejos (`rangedColumn`).
 */
import type { Sown } from './match';

/**
 * ¿Para lo sembrado lo que va por su carril hacia lo de detras (T-024)? El muro, la disparadora con escudo (E-02) y el Tirachinas con escudo (T-111): ningun
 * disparo enemigo ni salto pasa por encima de ellos, y lo que paran les quita vida (E-01). Las demas plantas y las minas,
 * no: el escupitajo da a lo primero que encuentra, pero los ataques que cruzan el carril por encima de las plantas (los
 * versos del juglar, T-025, y de Elk Cloner, T-026) atraviesan todo lo que no es escudo.
 */
export function isShield(sown: Sown | null | undefined): boolean {
  if (!sown) return false;
  // El muro de hielo del poder (T-021, O-11) es un muro: para lo de detras como el escudo.
  if (sown.kind === 'shooter') return sown.shooter.element === 'shield';
  return sown.kind === 'wall' || sown.kind === 'ice' || (sown.kind === 'slingshot' && sown.element === 'shield');
}

/**
 * Lo que alcanza un ataque que cruza el carril por encima de las plantas al ir de `from` a `to` (hacia la izquierda), como
 * una onda (T-024; la usan los versos del juglar, T-025, y los de Elk Cloner, T-026): las columnas de todo lo sembrado cuyo
 * centro cruza, de derecha a izquierda, hasta el primer escudo, que lo recibe y lo para. Lo que hay detras de un escudo no
 * recibe nada. `blockedAt` es la columna del escudo que lo paro, o null si sigue. Cruza el centro que queda en (`to`,
 * `from`]: paso a paso, una onda nunca da dos veces a lo mismo.
 */
export function waveReach(lane: ReadonlyArray<Sown | null>, from: number, to: number): { readonly cols: number[]; readonly blockedAt: number | null } {
  const cols: number[] = [];
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (!lane[col] || center > from || center <= to) continue;
    cols.push(col);
    if (isShield(lane[col])) return { cols, blockedAt: col };
  }
  return { cols, blockedAt: null };
}

/**
 * Donde cae una unidad que salta por su carril por encima de lo sembrado, de `from` hacia `to` (hacia la izquierda; T-024,
 * para las que salten en el futuro): no puede pasar por encima de un escudo. Si hay uno entre medias (o justo donde iba a
 * caer), se queda delante de el, a `reach` de su centro, para morderlo; si ya estaba ahi, no se mueve. Las demas plantas
 * y las minas no la paran.
 */
export function hopLanding(lane: ReadonlyArray<Sown | null>, from: number, to: number, reach: number): number {
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (center >= from) continue;
    if (center < to) break;
    if (isShield(lane[col])) return Math.min(from, center + reach);
  }
  return to;
}

/** Columna de lo primero sembrado cuyo centro alcanza un escupitajo al ir de `from` a `to` (hacia la izquierda). */
export function firstSownInPath(lane: ReadonlyArray<Sown | null>, from: number, to: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (lane[col] && center <= from && center >= to) return col;
  }
  return null;
}

/**
 * Columna de lo sembrado (planta, mina o muro) ante la que se para quien ataca de lejos (el escupidor, T-007, el juglar, T-025, y
 * Spotter, T-108): lo primero que tiene delante, a `range` casillas o menos de su centro. Null si no hay nada a su distancia.
 */
export function rangedColumn(lane: ReadonlyArray<Sown | null>, x: number, range: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const gap = x - (col + 0.5);
    if (!lane[col] || gap < 0) continue;
    return gap <= range ? col : null;
  }
  return null;
}

/** Columna de lo sembrado (planta o mina) que el enemigo en `x` tiene justo delante, a su alcance; null si no toca nada. */
export function bittenColumn(lane: ReadonlyArray<Sown | null>, x: number, reach: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const gap = x - (col + 0.5);
    if (lane[col] && gap >= 0 && gap <= reach) return col;
  }
  return null;
}
