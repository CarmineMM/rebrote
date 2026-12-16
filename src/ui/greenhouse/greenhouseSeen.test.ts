import { describe, expect, it } from 'vitest';
import {
  GREENHOUSE_SLOT,
  NOTHING_SEEN,
  encodeGreenhouseSeen,
  freshSites,
  growthNoticeDue,
  parseGreenhouseSeen,
  readGreenhouseSeen,
  withVisit,
  writeGreenhouseSeen,
} from './greenhouseSeen';

/** Un almacen de mentira, como el hueco de un perfil. */
function memoryStore() {
  const items = new Map<string, string>();
  return { items, getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value) };
}

describe('el aviso de que el Invernadero ha crecido (T-074)', () => {
  it('sale con Melissa vencida mientras no se haya visto', () => {
    expect(growthNoticeDue(true, NOTHING_SEEN)).toBe(true);
    expect(growthNoticeDue(true, { grew: true, visited: [] })).toBe(false);
  });

  it('no sale antes de vencer a Melissa (IV-02: no hay sitios nuevos)', () => {
    expect(growthNoticeDue(false, NOTHING_SEEN)).toBe(false);
  });
});

describe('los sitios nuevos del Invernadero (T-074)', () => {
  it('con Melissa vencida, el Taller, el Refugio y la mesa de investigacion (T-083) son nuevos hasta que se entra', () => {
    expect(freshSites(true, NOTHING_SEEN)).toEqual(['workshop', 'refuge', 'research']);
    const once = withVisit(NOTHING_SEEN, 'workshop');
    expect(freshSites(true, once)).toEqual(['refuge', 'research']);
    expect(freshSites(true, withVisit(once, 'refuge'))).toEqual(['research']);
    expect(freshSites(true, withVisit(withVisit(once, 'refuge'), 'research'))).toEqual([]);
  });

  it('quien ya entro en el Taller y el Refugio antes de T-083 ve la mesa como nueva', () => {
    const before = parseGreenhouseSeen(JSON.stringify({ grew: true, visited: ['workshop', 'refuge'] }));
    expect(freshSites(true, before)).toEqual(['research']);
  });

  it('antes de Melissa no hay nada nuevo, y el Laboratorio nunca lo es', () => {
    expect(freshSites(false, NOTHING_SEEN)).toEqual([]);
    expect(withVisit(NOTHING_SEEN, 'lab')).toBe(NOTHING_SEEN);
  });

  it('entrar otra vez en un sitio ya visto no cambia nada', () => {
    const once = withVisit(NOTHING_SEEN, 'refuge');
    expect(withVisit(once, 'refuge')).toBe(once);
  });
});

describe('lo visto del Invernadero, en el perfil (ADR-0018)', () => {
  it('se guarda en su hueco y se lee igual', () => {
    const store = memoryStore();
    const seen = { grew: true, visited: ['workshop'] as const };
    writeGreenhouseSeen(seen, store);
    expect(store.items.has(GREENHOUSE_SLOT)).toBe(true);
    expect(readGreenhouseSeen(store)).toEqual(seen);
  });

  it('sin nada guardado, o con algo que no se entiende, cuenta como no visto', () => {
    expect(readGreenhouseSeen(memoryStore())).toEqual(NOTHING_SEEN);
    expect(parseGreenhouseSeen('no es json')).toEqual(NOTHING_SEEN);
    expect(parseGreenhouseSeen('{"grew":"si","visited":["lab","nada",3,"refuge"]}')).toEqual({ grew: false, visited: ['refuge'] });
  });

  it('lo que escribe se vuelve a leer igual', () => {
    const seen = { grew: true, visited: ['refuge', 'workshop'] as const };
    expect(parseGreenhouseSeen(encodeGreenhouseSeen(seen))).toEqual({ grew: true, visited: ['workshop', 'refuge'] });
  });
});
