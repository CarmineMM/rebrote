/**
 * Resume una traza de Chrome de la prueba de rendimiento (T-060, `rendimiento.ts --traza`). Cuenta el tiempo de cada
 * trabajo (estilos, pintar, rasterizar, componer, la GPU...) y en que hilo, solo entre las marcas de cada medida
 * (`t060-inicio` y `t060-fin`, que pone `src/dev/perf/perfGame.ts`), en milisegundos por segundo de medida.
 */

export interface TraceEvent {
  name: string;
  ph: string;
  ts: number;
  dur?: number;
  pid: number;
  tid: number;
  args?: { name?: string };
}

/** Las categorias que se trazan: la linea de tiempo de DevTools, las marcas, la composicion y la GPU. */
export const TRACE_CATEGORIES = ['devtools.timeline', 'blink.user_timing', 'cc', 'viz', 'gpu'].join(',');

/** Lo que hace falta guardar de la traza (el resto pesa mucho y no se usa). */
export const keepEvent = (event: TraceEvent): boolean => event.ph === 'M' || event.name.startsWith('t060-') || (event.ph === 'X' && (event.dur ?? 0) > 0);

/** Por cada medida (`labels`, en orden), los trabajos que mas tiempo se llevan, por hilo, en ms por segundo. */
export function summarizeTrace(events: readonly TraceEvent[], labels: readonly string[], top = 25): string {
  const threads = new Map<string, string>();
  for (const event of events) if (event.ph === 'M' && event.name === 'thread_name') threads.set(`${event.pid}:${event.tid}`, event.args?.name ?? '?');
  const marks = events.filter((event) => event.name.startsWith('t060-')).sort((a, b) => a.ts - b.ts);
  const windows: Array<[number, number]> = [];
  let start: number | null = null;
  for (const mark of marks) {
    if (mark.name === 't060-inicio') start = mark.ts;
    else if (mark.name === 't060-fin' && start !== null) {
      windows.push([start, mark.ts]);
      start = null;
    }
  }
  const work = events.filter((event) => event.ph === 'X');
  return windows
    .map(([from, to], i) => {
      const seconds = (to - from) / 1e6;
      const byKey = new Map<string, number>();
      for (const event of work) {
        if (event.ts < from || event.ts > to) continue;
        const key = `${threads.get(`${event.pid}:${event.tid}`) ?? event.tid} · ${event.name}`;
        byKey.set(key, (byKey.get(key) ?? 0) + (event.dur ?? 0) / 1000);
      }
      const rows = [...byKey.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, top)
        .map(([key, ms]) => `  ${(ms / seconds).toFixed(1).padStart(7)} ms/s  ${key}`);
      return `## ${labels[i] ?? `medida ${i + 1}`} (${seconds.toFixed(1)} s)\n\n${rows.join('\n')}\n`;
    })
    .join('\n');
}
