/**
 * Cuentas de la prueba de rendimiento (T-060). De una lista de duraciones de fotograma saca la mediana, los percentiles,
 * los fps del 1 % mas lento y los fotogramas largos (`frameStats`); junta varias pasadas por su mediana (`medianOf`) y
 * compara dos configuraciones con la regla de RD-03 (`compareRuns`). Funciones puras, sin navegador.
 */

/** Lo que da una escena en una pasada (`/tests/rendimiento.html`). */
export interface SceneStats {
  /** Fotogramas medidos. */
  frames: number;
  /** Mediana de los fps de cada segundo. */
  fps: number;
  /** Duracion del fotograma: mediana, percentil 95 y percentil 99, en ms. */
  frameMs: number;
  p95Ms: number;
  p99Ms: number;
  /** Fps del 1 % de fotogramas mas lentos: 1000 entre la media de sus duraciones. */
  low1Fps: number;
  /** Fotogramas de mas de 33 ms. */
  longFrames: number;
  /** Mediana de las llamadas de dibujo por fotograma. */
  drawCalls: number;
  /** JavaScript del juego por fotograma (de empezar el paso a acabar de mandar el dibujo), mediana y percentil 95, en ms. */
  jsMs: number;
  jsP95Ms: number;
  /** Objetos en la escena (con los de dentro de los contenedores) y tweens vivos, al acabar. */
  objects: number;
  tweens: number;
  /** Texturas subidas a la GPU y shaders compilados durante la medida (deberian ser 0 en mitad de un ataque). */
  uploads: number;
  shaders: number;
  /** Relleno estimado al acabar: area pintada entre area de la pantalla (`fillEstimate`). */
  fill: number;
}

/** Fotograma largo: por encima de esto ya no llega a 30 fps. */
export const LONG_FRAME_MS = 33;

/** Valor en el percentil `p` (0 a 100) de una lista ya ordenada de menor a mayor, interpolando entre vecinos. */
export function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return 0;
  const at = (Math.min(100, Math.max(0, p)) / 100) * (sorted.length - 1);
  const low = Math.floor(at);
  const high = Math.ceil(at);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}

export const median = (values: readonly number[]): number => percentile([...values].sort((a, b) => a - b), 50);

/** Fps del 1 % mas lento: la media del 1 % de fotogramas mas largos (al menos uno), pasada a fps. */
export function lowFps(sorted: readonly number[], share = 0.01): number {
  if (sorted.length === 0) return 0;
  const count = Math.max(1, Math.round(sorted.length * share));
  const slow = sorted.slice(sorted.length - count);
  const mean = slow.reduce((sum, ms) => sum + ms, 0) / slow.length;
  return mean > 0 ? 1000 / mean : 0;
}

/**
 * Fps de cada segundo entero de la medida: cuantos fotogramas acaban dentro de cada ventana de 1000 ms, contando desde el
 * empiece del primero. La ultima ventana, si no llega al segundo, no cuenta.
 */
export function fpsPerSecond(frameMs: readonly number[]): number[] {
  const counts: number[] = [];
  let elapsed = 0;
  for (const ms of frameMs) {
    elapsed += ms;
    const window = Math.max(0, Math.ceil(elapsed / 1000) - 1);
    counts[window] = (counts[window] ?? 0) + 1;
  }
  const whole = Math.floor(elapsed / 1000);
  return Array.from({ length: whole }, (_, i) => counts[i] ?? 0);
}

const round = (value: number, digits = 1): number => Math.round(value * 10 ** digits) / 10 ** digits;

/** Lo de una pasada a partir de lo medido en cada fotograma. */
export function frameStats(sample: {
  frameMs: readonly number[];
  jsMs: readonly number[];
  drawCalls: readonly number[];
  objects: number;
  tweens: number;
  uploads: number;
  shaders: number;
  fill?: number;
}): SceneStats {
  const frames = [...sample.frameMs].sort((a, b) => a - b);
  const js = [...sample.jsMs].sort((a, b) => a - b);
  const perSecond = fpsPerSecond(sample.frameMs);
  return {
    frames: frames.length,
    fps: round(perSecond.length ? median(perSecond) : frames.length ? 1000 / percentile(frames, 50) : 0),
    frameMs: round(percentile(frames, 50), 2),
    p95Ms: round(percentile(frames, 95), 2),
    p99Ms: round(percentile(frames, 99), 2),
    low1Fps: round(lowFps(frames)),
    longFrames: frames.filter((ms) => ms > LONG_FRAME_MS).length,
    drawCalls: Math.round(median(sample.drawCalls)),
    jsMs: round(percentile(js, 50), 2),
    jsP95Ms: round(percentile(js, 95), 2),
    objects: sample.objects,
    tweens: sample.tweens,
    uploads: sample.uploads,
    shaders: sample.shaders,
    fill: sample.fill ?? 0,
  };
}

/** Las pasadas de una escena juntas: la mediana de cada cifra (RD-03), y el ruido del p95 (lo que va de la menor a la mayor). */
export function medianOf(runs: readonly SceneStats[]): SceneStats & { p95Spread: number; low1Spread: number } {
  const pick = (key: keyof SceneStats) => median(runs.map((run) => run[key]));
  const spread = (key: keyof SceneStats) => (runs.length ? Math.max(...runs.map((run) => run[key])) - Math.min(...runs.map((run) => run[key])) : 0);
  const keys = Object.keys(runs[0] ?? {}) as Array<keyof SceneStats>;
  const out = Object.fromEntries(keys.map((key) => [key, round(pick(key), 2)])) as unknown as SceneStats;
  return { ...out, p95Spread: round(spread('p95Ms'), 2), low1Spread: round(spread('low1Fps'), 1) };
}

/** Lo que cambia un candidato en una escena: en %, positivo si mejora. */
export interface Change {
  /** Mejora del fotograma del percentil 95 (baja la duracion). */
  p95: number;
  /** Mejora de los fps del 1 % mas lento (suben). */
  low1: number;
  /** Mejora del JavaScript por fotograma (baja). */
  js: number;
  /** El cambio del p95 o del 1 % mas lento es mayor que la diferencia entre pasadas: no es ruido. */
  beyondNoise: boolean;
}

/** Minimo que tiene que mejorar un candidato (RD-03): un 5 %. */
export const MIN_GAIN = 5;

const gain = (before: number, after: number, lowerIsBetter: boolean): number =>
  before === 0 ? 0 : round(((lowerIsBetter ? before - after : after - before) / before) * 100);

export function change(before: ReturnType<typeof medianOf>, after: ReturnType<typeof medianOf>): Change {
  const p95 = gain(before.p95Ms, after.p95Ms, true);
  const low1 = gain(before.low1Fps, after.low1Fps, false);
  const noiseP95 = Math.max(before.p95Spread, after.p95Spread);
  const noiseLow = Math.max(before.low1Spread, after.low1Spread);
  const beyondNoise = Math.abs(before.p95Ms - after.p95Ms) > noiseP95 || Math.abs(before.low1Fps - after.low1Fps) > noiseLow;
  return { p95, low1, js: gain(before.jsMs, after.jsMs, true), beyondNoise };
}

/**
 * Regla de RD-03: un candidato se queda si mejora un 5 % o mas el p95 o el 1 % mas lento en al menos una escena, por encima
 * del ruido, y no empeora ninguna en mas de un 5 %.
 */
export function meetsRd03(changes: readonly Change[]): boolean {
  const better = changes.some((c) => c.beyondNoise && (c.p95 >= MIN_GAIN || c.low1 >= MIN_GAIN));
  const worse = changes.some((c) => c.beyondNoise && (c.p95 <= -MIN_GAIN || c.low1 <= -MIN_GAIN));
  return better && !worse;
}
