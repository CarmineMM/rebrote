/**
 * La tabla de resultados de la prueba de rendimiento (T-060). Junta las pasadas de cada escena, calidad y configuracion
 * por su mediana (`summarize`) y escribe en Markdown, para copiarla en la task, el equipo, las cifras y, si se comparo un
 * experimento, lo que cambia en cada escena y si cumple RD-03 (`reportMarkdown`). Sin navegador.
 */
import { change, medianOf, meetsRd03, median, type Change, type SceneStats } from './stats';

/** Una pasada de una escena. */
export interface PerfRun {
  scene: string;
  quality: string;
  /** Configuracion: `base` o `+exp` (la base con el experimento que se compara). */
  config: string;
  stats: SceneStats;
  bootMs: number;
  createMs: number;
  notes: string[];
  textures?: Record<string, string>;
  /** La captura al acabar la medida (modo captura), en PNG. */
  image?: string;
}

/**
 * Lo que cambia la captura de una escena con el experimento: pixeles distintos y la mayor diferencia de un canal. Son de
 * pasadas distintas: los tweens de Phaser van con `Date.now()` y nunca caen en el mismo instante.
 */
export interface CaptureDiff {
  scene: string;
  quality: string;
  diff: { changed: number; share: number; maxDelta: number } | null;
}

export interface PerfSetup {
  version: string;
  date: string;
  renderer: string;
  browser: string;
  cores: number | null;
  memoryGb: number | null;
  screen: string;
  window: string;
  hz: number;
  passes: number;
  seconds: number;
  compare: string | null;
}

export interface PerfRow {
  scene: string;
  quality: string;
  config: string;
  stats: ReturnType<typeof medianOf>;
  createMs: number;
  bootMs: number;
  notes: string;
}

/** Las pasadas juntas, en el orden en que salieron por primera vez. */
export function summarize(runs: readonly PerfRun[]): PerfRow[] {
  const groups = new Map<string, PerfRun[]>();
  for (const run of runs) {
    const key = `${run.scene}|${run.quality}|${run.config}`;
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }
  return [...groups.values()].map((list) => ({
    scene: list[0].scene,
    quality: list[0].quality,
    config: list[0].config,
    stats: medianOf(list.map((run) => run.stats)),
    createMs: Math.round(median(list.map((run) => run.createMs))),
    bootMs: Math.round(median(list.map((run) => run.bootMs))),
    notes: [...new Set(list.flatMap((run) => run.notes))].join('; '),
  }));
}

/** Lo que cambia lo comparado (un candidato o un experimento) en cada escena y calidad: la base frente a la otra. */
export function comparisons(rows: readonly PerfRow[]): Array<{ scene: string; quality: string; change: Change }> {
  const out: Array<{ scene: string; quality: string; change: Change }> = [];
  for (const before of rows.filter((row) => row.config === 'base')) {
    const after = rows.find((row) => row.scene === before.scene && row.quality === before.quality && row.config !== 'base');
    if (after) out.push({ scene: before.scene, quality: before.quality, change: change(before.stats, after.stats) });
  }
  return out;
}

const QUALITY_NAMES: Record<string, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
const sign = (value: number) => `${value > 0 ? '+' : ''}${value}`;

export function reportMarkdown(setup: PerfSetup, rows: readonly PerfRow[], captures: readonly CaptureDiff[] = []): string {
  const lines = [
    `### Rendimiento (T-060) · ${setup.version} · ${setup.date}`,
    '',
    `- Equipo: ${setup.renderer} · ${setup.cores ?? '?'} núcleos · ${setup.memoryGb ?? '?'} GB`,
    `- Navegador: ${setup.browser} · pantalla ${setup.screen} a ${setup.hz} Hz · ventana ${setup.window}`,
    `- ${setup.passes} pasadas de ${setup.seconds} s (mediana) ${setup.compare ? ` · comparado: ${setup.compare}` : ''}`,
    '',
    '| Escena | Calidad | Config | fps | ms | p95 | p99 | 1 % fps | >33 ms | Dibujos | JS ms | JS p95 | Objetos | Tweens | Subidas | Shaders | Relleno | Arranque ms | Tablero ms | Notas |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((row) => {
      const s = row.stats;
      return `| ${row.scene} | ${QUALITY_NAMES[row.quality] ?? row.quality} | ${row.config} | ${s.fps} | ${s.frameMs} | ${s.p95Ms} | ${s.p99Ms} | ${s.low1Fps} | ${s.longFrames} | ${s.drawCalls} | ${s.jsMs} | ${s.jsP95Ms} | ${s.objects} | ${s.tweens} | ${s.uploads} | ${s.shaders} | ${s.fill} | ${row.bootMs} | ${row.createMs} | ${row.notes} |`;
    }),
  ];
  if (setup.compare) {
    const list = comparisons(rows);
    lines.push(
      '',
      `Con ${setup.compare} (mejora en %, positivo es mejor):`,
      '',
      '| Escena | Calidad | p95 | 1 % fps | JS | Más que el ruido |',
      '|---|---|---|---|---|---|',
      ...list.map(({ scene, quality, change: c }) => `| ${scene} | ${QUALITY_NAMES[quality] ?? quality} | ${sign(c.p95)} | ${sign(c.low1)} | ${sign(c.js)} | ${c.beyondNoise ? 'sí' : 'no'} |`),
      '',
      `RD-03: ${meetsRd03(list.map((item) => item.change)) ? 'cumple' : 'no cumple'}.`,
    );
  }
  if (captures.length) {
    lines.push(
      '',
      `Capturas sin y con ${setup.compare}:`,
      '',
      '| Escena | Calidad | Píxeles distintos | % | Diferencia máxima (0 a 255) |',
      '|---|---|---|---|---|',
      ...captures.map(({ scene, quality, diff }) => {
        const name = QUALITY_NAMES[quality] ?? quality;
        return diff ? `| ${scene} | ${name} | ${diff.changed} | ${diff.share} | ${diff.maxDelta} |` : `| ${scene} | ${name} | otro tamaño | | |`;
      }),
    );
  }
  return lines.join('\n');
}
