/**
 * Si la ronda cabe en la primera fila del HUD, entre la bandeja y los marcadores (vidas, saldo, velocidad y pausa). Si no
 * cabe (un movil estrecho, cinco cartas en un portatil, el jefe, el ingles...), baja a la segunda fila. Reglas sin React ni
 * DOM; mide `useHudFit`. La fila lleva como mucho cuatro columnas (en el movil: bandeja, hueco que se estira, ronda y
 * marcadores), asi que entre ellas van tres separaciones aunque el hueco se quede en nada.
 */
export function roundFitsBesideLives(trayRight: number, roundWidth: number, markersLeft: number, gap: number): boolean {
  return trayRight + roundWidth + 3 * gap <= markersLeft;
}

/** Cifras del saldo para las que se guarda sitio: es dibujo, no balance. */
const BALANCE_DIGITS = 5;
/** Lo que mide como poco el saldo, en cifras (`min-width: 3ch` de `.hud-balance-value`). */
const MIN_DIGITS = 3;

/**
 * Lo que le falta al saldo para medir como uno de cinco cifras (todas miden lo mismo, `tabular-nums`). Se cuenta al decidir
 * si la ronda cabe, para que no suba y baje de fila cada vez que el saldo gana o pierde una cifra.
 */
export function balanceRoom(width: number, digits: number): number {
  return Math.max(0, (width / Math.max(digits, MIN_DIGITS)) * (BALANCE_DIGITS - Math.max(digits, MIN_DIGITS)));
}
