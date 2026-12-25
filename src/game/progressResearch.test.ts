/** El progreso permanente y la mesa de investigacion (T-083, T-106): lo que cobra, lo que guarda y lo que pasa a lo que se lleva. */
import { describe, expect, it } from 'vitest';
import { RESEARCH } from './config/balance';
import type { PowerId } from './core/powers';
import { PROGRESS_KEY, PROGRESS_VERSION, ProgressKeeper, decodeProgress, emptyProgress, encodeProgress, hasProgress } from './progress';
import type { SaveStore } from './storage';

/** Almacenamiento de mentira, como el `localStorage` del navegador. */
function memoryStore(entries: Record<string, string>): SaveStore {
  const data = new Map(Object.entries(entries));
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value), removeItem: (key) => void data.delete(key) };
}

const keeperOn = (store: SaveStore) => new ProgressKeeper(() => store);

describe('progreso permanente: la mesa de investigacion (T-083)', () => {
  const store = (seeds: number, defeated: readonly string[]) => memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), defeated, seeds }) });

  it('un progreso de la version 10 (antes de las investigaciones) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(11);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 10 }))).toBeNull();
  });

  it('investigar descuenta su precio, queda guardado y dos clics seguidos cobran una vez', () => {
    const saved = store(RESEARCH.level10.price + 40, ['melissa']);
    const keeper = keeperOn(saved);
    expect(keeper.doResearch('level10').changed).toBe(true);
    expect(keeper.doResearch('level10').changed).toBe(false);
    expect(keeperOn(saved).read()).toMatchObject({ seeds: 40, research: ['level10'] });
    expect(hasProgress({ ...emptyProgress(), research: ['level10'] })).toBe(true);
  });

  it('sin vencer a Melissa no se investiga, aunque sobren semillas', () => {
    const keeper = keeperOn(store(99_999, ['creeper']));
    expect(keeper.doResearch('level10').changed).toBe(false);
    expect(keeper.read().research).toEqual([]);
  });

  it('con `level10`, el vivero pasa del 5', () => {
    const saved = memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), defeated: ['melissa'], seeds: 999_999, baseLevel: 5 }) });
    const keeper = keeperOn(saved);
    expect(keeper.buyBaseLevel().changed).toBe(false);
    keeper.doResearch('level10');
    expect(keeper.buyBaseLevel().changed).toBe(true);
    expect(keeper.read().baseLevel).toBe(6);
  });

  it('A toda marcha cobra semillas y engranajes, va directo a lo que se lleva si cabe, y se guarda (T-106)', () => {
    const start = (carried: readonly PowerId[]) =>
      memoryStore({
        [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), defeated: ['creeper', 'melissa'], seeds: 30_000, gears: 900, powers: { relocate: 1, grenade: 1 }, carried }),
      });
    const saved = start(['grenade']);
    expect(keeperOn(saved).doResearch('fullThrottle1').changed).toBe(true);
    expect(keeperOn(saved).read()).toMatchObject({ seeds: 20_000, gears: 600, research: ['fullThrottle1'], carried: ['grenade', 'fullThrottle'] });
    // El nivel 2 no lo vuelve a meter si el jugador lo quito.
    const keeper = keeperOn(saved);
    keeper.toggleCarried('fullThrottle');
    expect(keeper.doResearch('fullThrottle2').changed).toBe(true);
    expect(keeper.read()).toMatchObject({ seeds: 0, gears: 0, carried: ['grenade'] });
    const full = keeperOn(start(['relocate', 'grenade']));
    full.doResearch('fullThrottle1');
    expect(full.read().carried).toEqual(['relocate', 'grenade']);
  });

  it('un guardado que lleva A toda marcha sin tenerlo investigado lo pierde de lo que se lleva', () => {
    const raw = JSON.stringify({ version: PROGRESS_VERSION, defeated: ['melissa'], seeds: 0, carried: ['fullThrottle'] });
    expect(decodeProgress(raw)).toMatchObject({ carried: [] });
  });
});
