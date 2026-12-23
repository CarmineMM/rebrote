/**
 * Fabrica las voces de las cinematicas (T-104) dentro de `npm run audio` (`build.ts` llama a `buildNarration`).
 *
 * Por cada plano de `NARRATION_MANIFEST` lee su original de `audio-lab/voces/` (que no se toca), recorta las pausas
 * largas, le da su velocidad sin cambiar el tono, iguala el volumen y escribe OGG y MP3 mono en
 * `public/audio/voz/<idioma>/`. No usa la red. Lo que el juego necesita saber de cada archivo (cuanto dura, donde calla y
 * su huella) lo escribe en `src/game/config/narrationLines.ts`.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { NARRATION, narrationPace, type NarrationPace } from '../../src/game/config/narration.ts';
import { NARRATION_LANGUAGES, NARRATION_MANIFEST, recordingFile } from './narrationManifest.ts';

const RECORDINGS = 'audio-lab/voces';
export const LINES_FILE = 'src/game/config/narrationLines.ts';
/** Muestras por segundo: las de los originales. */
const RATE = 24000;
/** Por debajo de esto, en el original, es silencio (VZ-01: el umbral de la muestra que eligio Carmine), en dBFS. */
const SILENCE_DB = -40;
/** La pausa mas corta que se apunta, en s: en las de menos no da tiempo a cerrar la boca. */
const MIN_PAUSE_S = 0.15;
/** Volumen al que se igualan, en LUFS, y pico maximo, en dBFS. */
const TARGET_LUFS = -18;
const PEAK_DB = -2;

const run = (args: string[]): Buffer => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

/** Volumen integrado (EBU R128) de un archivo, en LUFS. */
function loudness(file: string): number {
  const { stderr } = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const match = stderr.match(/I:\s+(-?[\d.]+) LUFS/);
  if (!match) throw new Error(`${file}: no se pudo medir su volumen`);
  return Number(match[1]);
}

/** Donde calla, en s: ventanas de 20 ms por debajo del umbral, seguidas durante `MIN_PAUSE_S` como poco. */
function findPauses(file: string): { seconds: number; pauses: [number, number][] } {
  const raw = run(['-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(RATE), '-']);
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const hop = Math.round(RATE * 0.02);
  const quiet = 10 ** (SILENCE_DB / 10);
  const seconds = x.length / RATE;
  const pauses: [number, number][] = [];
  let from: number | null = null;
  const close = (to: number) => {
    if (from !== null && to - from >= MIN_PAUSE_S) pauses.push([round(from), round(to)]);
    from = null;
  };
  for (let start = 0; start < x.length; start += hop) {
    let sum = 0;
    const end = Math.min(x.length, start + hop);
    for (let i = start; i < end; i++) sum += x[i] * x[i];
    if (sum / (end - start) < quiet) from ??= start / RATE;
    else close(start / RATE);
  }
  close(seconds);
  return { seconds: round(seconds), pauses };
}

const round = (value: number) => Number(value.toFixed(3));

/** Huella del archivo: sale del original y de como se fabrica, no de los bytes que escriba el codificador de cada equipo. */
const fileKey = (original: string, pace: NarrationPace): string =>
  createHash('sha256').update(readFileSync(original)).update(JSON.stringify([pace.tempo, pace.maxPauseMs, NARRATION.fileVersion])).digest('hex').slice(0, 8);

/** Que falta para fabricar las voces: el original de cada plano. */
export function missingRecordings(root: string): string[] {
  return Object.entries(NARRATION_MANIFEST)
    .flatMap(([story, lines]) => NARRATION_LANGUAGES.flatMap((language) => lines.map((_, i) => `${RECORDINGS}/${recordingFile(language, story, i)}`)))
    .filter((file) => !existsSync(join(root, file)));
}

/** Fabrica las voces en `out` y devuelve el texto de `narrationLines.ts`. */
export function buildNarration(root: string, out: string, work: string): string {
  const rows: string[] = [];
  for (const language of NARRATION_LANGUAGES) {
    mkdirSync(join(out, language), { recursive: true });
    rows.push(`  ${language}: {`);
    for (const [story, lines] of Object.entries(NARRATION_MANIFEST)) {
      rows.push(`    ${story}: {`);
      lines.forEach(({ step, speaker }, i) => {
        const original = join(root, RECORDINGS, recordingFile(language, story, i));
        const pace = narrationPace(language, speaker, `${story}.${step}`);
        const paced = join(work, `voz-${language}-${story}-${step}.wav`);
        const filters = [`silenceremove=stop_periods=-1:stop_duration=${pace.maxPauseMs / 1000}:stop_threshold=${SILENCE_DB}dB`];
        // `atempo` estira o encoge el tiempo y deja el tono como estaba.
        if (pace.tempo !== 1) filters.push(`atempo=${pace.tempo}`);
        run(['-i', original, '-af', filters.join(','), '-ac', '1', '-ar', String(RATE), '-c:a', 'pcm_f32le', paced]);
        const { seconds, pauses } = findPauses(paced);
        // El limitador solo toca los picos sueltos que se pasarian al subirla.
        const af = `volume=${(TARGET_LUFS - loudness(paced)).toFixed(2)}dB,alimiter=limit=${(10 ** (PEAK_DB / 20)).toFixed(4)}:level=false:attack=3:release=60`;
        const base = join(out, language, `${story}-${step}`);
        const exact = ['-ac', '1', '-ar', String(RATE), '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact'];
        run(['-i', paced, '-af', af, '-c:a', 'libvorbis', '-q:a', '5', ...exact, `${base}.ogg`]);
        run(['-i', paced, '-af', af, '-c:a', 'libmp3lame', '-b:a', '64k', ...exact, `${base}.mp3`]);
        const silences = pauses.map(([from, to]) => `[${from}, ${to}]`).join(', ');
        rows.push(`      ${step}: { key: '${fileKey(original, pace)}', seconds: ${seconds}, tempo: ${pace.tempo}, maxPauseMs: ${pace.maxPauseMs}, pauses: [${silences}] },`);
      });
      rows.push('    },');
      process.stdout.write(`voz:${language}:${story} `);
    }
    rows.push('  },');
  }
  return [
    '/**',
    ' * Lo que dura y donde calla cada voz grabada (T-104). Generado por `npm run audio` (`scripts/audio/narration.ts`): no se',
    ' * edita a mano. El ritmo se cambia en `narration.ts`, y el guion, en `scripts/audio/narrationManifest.ts`.',
    ' */',
    "import type { NarrationLanguage } from './narration';",
    '',
    '/** Una frase ya fabricada. */',
    'export interface NarrationLine {',
    '  /** Huella de su archivo: cambia con la grabacion y con como se fabrica. */',
    '  readonly key: string;',
    '  /** Lo que dura, en s. */',
    '  readonly seconds: number;',
    '  /** El ritmo con que se fabrico: un test lo compara con `NARRATION_VOICES`. */',
    '  readonly tempo: number;',
    '  readonly maxPauseMs: number;',
    '  /** Donde calla, en s desde el principio: de cuando a cuando. */',
    '  readonly pauses: readonly (readonly [number, number])[];',
    '}',
    '',
    '/** Cada frase, por idioma, secuencia y paso (`STORIES`). */',
    'export const NARRATION_LINES: Readonly<Record<NarrationLanguage, Readonly<Record<string, Readonly<Record<string, NarrationLine>>>>>> = {',
    ...rows,
    '};',
    '',
  ].join('\n');
}
