/**
 * Todos los numeros de balance (regla 2): este archivo y su carpeta `balance/`, un archivo por tema (T-059). Nada de
 * numeros magicos en escenas. Los valores marcados como PROVISIONAL estan pendientes de probar jugando.
 *
 * Aqui solo se reexporta, para que todo el juego siga importando de `config/balance`:
 * - `match.ts`: tablero, nivel y premios, costes, arrancar, moneda, velocidad, vidas y semillas.
 * - `plants.ts`: disparadora, escudo, fusionar, subir de nivel, minas, fuego y hielo.
 * - `enemies.ts`: cada tropa y jefe en `ENEMIES`, salto, oculto, sobrecarga, tope, versos, copias, nivel y fuerza.
 * - `bosses.ts`: lo propio de cada jefe (Brain, Michelangelo, Melissa, Morris, Elk Cloner y Creeper).
 * - `outbreaks.ts`: preparacion de las rondas y guion de cada brote; las rondas, en `<jefe>Rounds.ts`.
 * - `powers.ts`: los inventos. `shop.ts`: el Laboratorio de Patty y el nivel base.
 * - `gadgets.ts`: los artilugios de Ada (T-064): la ballesta y el Tirachinas (T-111).
 * - `antiair.ts`: la antiaerea (T-118) y sus niveles.
 * - `umbrella.ts`: el paraguas (T-119), la primera montura, y sus niveles.
 * - `workshop.ts`: los engranajes y el Taller de Ada (T-073).
 * - `refuge.ts`: el Refugio (T-075): supervivientes, sitio, puestos, oficios y semillero; desde T-076, encontrar gente,
 *   los exploradores y el regalo de quien se va a otro refugio.
 * - `devices.ts`: los ingenios de Ada (T-081): la rueda dentada, los abrojos y la traca (T-120).
 */
export * from './balance/match';
export * from './balance/plants';
export * from './balance/enemies';
export * from './balance/bosses';
export * from './balance/outbreaks';
export * from './balance/powers';
export * from './balance/shop';
export * from './balance/gadgets';
export * from './balance/antiair';
export * from './balance/umbrella';
export * from './balance/workshop';
export * from './balance/refuge';
export * from './balance/devices';
