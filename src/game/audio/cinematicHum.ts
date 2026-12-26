/**
 * El zumbido grave de fondo de una cinematica sin musica (T-115): cada cuanto toca otra vuelta y cuanto tarda en irse. Cada
 * vuelta (`cineHum`) entra y sale fundida y empieza antes de que acabe la anterior, asi que se oye seguido sin necesitar un
 * bucle. Sin Web Audio: la pide `CinematicOverlay` y la reproduce `sfx.ts`.
 */

/** Tiempos del zumbido, en ms. */
export const HUM = {
  /** Cada cuanto empieza otra vuelta: menos de lo que dura el archivo (unos 6,5 s), para que se crucen. */
  everyMs: 4600,
  /** Lo que tarda en irse cuando entra un plano que no lo lleva: se nota que se ha callado. */
  leaveMs: 900,
  /** Lo que tarda en irse al saltar la cinematica o al taparla la pausa. */
  cutMs: 260,
} as const;

/**
 * Que hacer con el zumbido en un fotograma. `wants`: el plano lo lleva; `sinceMs`: lo que hace que empezo la ultima vuelta, o
 * null si no suena. `start`: otra vuelta; `stop`: se va; `keep`: nada que hacer.
 */
export function humStep(wants: boolean, sinceMs: number | null): 'start' | 'stop' | 'keep' {
  if (!wants) return sinceMs === null ? 'keep' : 'stop';
  return sinceMs === null || sinceMs >= HUM.everyMs ? 'start' : 'keep';
}
