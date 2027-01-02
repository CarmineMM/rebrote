import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from './config/balance';
import { createMatch } from './core/match';
import { kitRules } from './core/outbreakKit';
import { outbreakScript, type OutbreakId } from './core/outbreaks';
import {
  PROGRESS_KEY,
  PROGRESS_VERSION,
  ProgressKeeper,
  decodeProgress,
  emptyProgress,
  encodeProgress,
  giftsReceived,
  hasProgress,
  hasSeenStory,
  isOutbreakDefeated,
  recordDefeat,
  recordMatchEnd,
  recordStory,
} from './progress';
import { BASE_LEVEL, GEAR_WHEEL, REFUGE, SEEDS } from './config/balance';
import { carriedLoadout } from './core/shop';
import { REFUGE_STORY, openRefuge } from './core/refuge';
import { clearSave, readSave, writeSave } from './save';
import { SessionStore, type SaveStore } from './storage';

/** El brote 1 (T-018). */
const CREEPER: OutbreakId = 'creeper';

/** Almacenamiento de mentira, como el `localStorage` del navegador; cuenta las escrituras. */
function memoryStore(entries: Record<string, string> = {}): SaveStore & { data: Map<string, string>; writes: number } {
  const data = new Map(Object.entries(entries));
  const store = {
    data,
    writes: 0,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.writes++;
      data.set(key, value);
    },
    removeItem: (key: string) => void data.delete(key),
  };
  return store;
}

/** Un almacenamiento que lee pero no deja escribir: almacenamiento lleno. */
function fullStore(entries: Record<string, string> = {}): SaveStore & { data: Map<string, string> } {
  const store = memoryStore(entries);
  return {
    ...store,
    setItem: () => {
      throw new DOMException('lleno', 'QuotaExceededError');
    },
  };
}

/** Un almacenamiento que no deja ni mirar (algunos navegadores con las cookies bloqueadas). */
const blockedStore: SaveStore = {
  getItem: () => {
    throw new DOMException('bloqueado', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('bloqueado', 'SecurityError');
  },
  removeItem: () => {
    throw new DOMException('bloqueado', 'SecurityError');
  },
};

const keeperOn = (store: SaveStore) => new ProgressKeeper(() => store);
/** Como en el juego: el almacen del perfil, que nunca falla (`SessionStore`). */
const sessionKeeperOn = (store: SaveStore | null) => keeperOn(new SessionStore(() => store));

describe('progreso permanente: reglas (T-017)', () => {
  it('empieza sin nada vencido', () => {
    expect(emptyProgress()).toEqual({ defeated: [], replayed: [], story: [], seeds: 0, powers: {}, devices: {}, carried: [], baseLevel: 1, research: [], gifts: {}, losses: {}, helped: [], gears: 0, upgrades: {}, refuge: null });
    expect(hasProgress(emptyProgress())).toBe(false);
  });

  it('apunta un jefe vencido una sola vez, en el orden en que se vencen', () => {
    const once = recordDefeat(emptyProgress(), 'creeper');
    expect(isOutbreakDefeated(once, 'creeper')).toBe(true);
    expect(hasProgress(once)).toBe(true);
    expect(recordDefeat(once, 'creeper')).toBe(once);
    expect(recordDefeat(once, 'elk-cloner').defeated).toEqual(['creeper', 'elk-cloner']);
  });

  it('el progreso apunta cada brote por su nombre, el de su jefe (T-018)', () => {
    expect(OUTBREAKS[0].id).toBe('creeper');
  });
});

describe('progreso permanente: guardar y recargar (T-017)', () => {
  it('vencer a un jefe queda escrito y sigue ahi al recargar la pagina', () => {
    const store = memoryStore();
    keeperOn(store).recordDefeat(CREEPER);
    // Otra pagina: otro guardian con el mismo almacen.
    expect(isOutbreakDefeated(keeperOn(store).read(), CREEPER)).toBe(true);
    expect(JSON.parse(store.data.get(PROGRESS_KEY) ?? '')).toEqual({ version: PROGRESS_VERSION, defeated: ['creeper'], replayed: [], story: [], seeds: 0, powers: {}, devices: {}, carried: [], baseLevel: 1, research: [], gifts: {}, losses: {}, helped: [], gears: 0, upgrades: {}, refuge: null });
  });

  it('volver a vencer al mismo jefe no vuelve a escribir', () => {
    const store = memoryStore();
    const keeper = keeperOn(store);
    keeper.recordDefeat(CREEPER);
    keeper.recordDefeat(CREEPER);
    expect(store.writes).toBe(1);
    expect(keeper.read().defeated).toEqual(['creeper']);
  });

  it('ganar, perder o empezar otra partida no lo toca: solo se borra la partida guardada', () => {
    const store = memoryStore();
    const keeper = keeperOn(store);
    keeper.recordDefeat(CREEPER);
    expect(writeSave(createMatch(), null, store, 1)).toBe(true);
    // Perder o ganar borra la partida guardada (I-04).
    clearSave(store);
    expect(readSave(store)).toBeNull();
    // Una partida acabada tampoco se guarda.
    writeSave({ ...createMatch(), lives: 0 }, null, store, 2);
    // Una partida nueva pisa la guardada.
    writeSave(createMatch(), null, store, 3);
    expect(isOutbreakDefeated(keeperOn(store).read(), CREEPER)).toBe(true);
  });

  it('lo que escribe esta version se lee igual', () => {
    const progress = recordDefeat(recordDefeat(emptyProgress(), 'creeper'), 'elk-cloner');
    expect(decodeProgress(encodeProgress(progress))).toEqual(progress);
  });
});

describe('progreso permanente: la historia vista (T-031)', () => {
  it('una secuencia vista queda apuntada una vez, en el orden en que se vio', () => {
    const seen = recordStory(recordStory(emptyProgress(), 'opening'), 'creeperDown');
    expect(hasSeenStory(seen, 'opening')).toBe(true);
    expect(hasSeenStory(seen, 'pattyGreenhouse')).toBe(false);
    expect(recordStory(seen, 'opening')).toBe(seen);
    expect(seen.story).toEqual(['opening', 'creeperDown']);
  });

  it('haber visto la historia cuenta como algo que se pierde al borrar el jugador', () => {
    expect(hasProgress(emptyProgress())).toBe(false);
    expect(hasProgress(recordStory(emptyProgress(), 'opening'))).toBe(true);
  });

  it('se guarda junto a los jefes vencidos, sin tocarlos, y se lee igual tras recargar', () => {
    const store = memoryStore();
    keeperOn(store).recordDefeat(CREEPER);
    keeperOn(store).recordStory('creeperDown');
    expect(keeperOn(store).read()).toEqual({ ...emptyProgress(), defeated: ['creeper'], story: ['creeperDown'] });
  });

  it('la retirada ante Slammer (T-124) solo apunta que ya paso: ni semillas, ni engranajes, ni derrotas, ni jefe vencido', () => {
    const before = { ...emptyProgress(), defeated: ['blaster'], seeds: 300, gears: 40, losses: { slammer: 2 } };
    const store = memoryStore({ [PROGRESS_KEY]: encodeProgress(before) });
    const { after } = outbreakScript('slammer').trial!;
    keeperOn(store).recordStory(after);
    expect(keeperOn(store).read()).toEqual({ ...before, story: [after] });
    expect(store.writes).toBe(1);
    // Otro jugador del mismo navegador sigue con la suya pendiente: cada uno tiene su almacen.
    const stage = (read: ReturnType<typeof keeperOn>) => kitRules('slammer', read.read().defeated, read.read().story).stage;
    expect([stage(keeperOn(store)), stage(keeperOn(memoryStore()))]).toEqual(['rematch', 'first']);
  });
});

describe('progreso permanente: los regalos de consuelo (T-066)', () => {
  const MICHELANGELO = 'michelangelo';

  it('cada regalo recibido se cuenta en su brote, en la misma escritura que las semillas', () => {
    const store = memoryStore();
    const keeper = keeperOn(store);
    expect(giftsReceived(keeper.read(), MICHELANGELO)).toBe(0);
    keeper.recordMatchEnd(null, 565, MICHELANGELO);
    expect(store.writes).toBe(1);
    keeper.recordMatchEnd(null, 865, MICHELANGELO);
    expect(keeperOn(store).read()).toEqual({ ...emptyProgress(), seeds: 1430, gifts: { michelangelo: 2 } });
    // Sin regalo no cuenta nada.
    expect(recordMatchEnd(emptyProgress(), null, 65).gifts).toEqual({});
  });

  it('cuenta como algo que se pierde al borrar el jugador', () => {
    expect(hasProgress({ ...emptyProgress(), gifts: { michelangelo: 1 } })).toBe(true);
    // Cualquier mejora cuenta: la de la ballesta, la del Tirachinas y el nivel de la dionea (T-118).
    for (const upgrades of [{ cord: 1 }, { vine: 1 }, { antiair: 1 }]) expect(hasProgress({ ...emptyProgress(), upgrades })).toBe(true);
  });

  it('un progreso de la version 5 (antes de los regalos) se descarta (ADR-0014)', () => {
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 5, gifts: undefined, defeated: ['creeper'] }))).toBeNull();
  });

  it('lo roto se pierde: solo nombres con un entero positivo', () => {
    const decode = (gifts: unknown) => decodeProgress(JSON.stringify({ ...emptyProgress(), version: PROGRESS_VERSION, gifts }))?.gifts;
    expect(decode({ michelangelo: 2, morris: 0, brain: -1, creeper: 'x', '': 3 })).toEqual({ michelangelo: 2 });
    expect(decode([1, 2])).toEqual({});
    expect(decode(undefined)).toEqual({});
  });
});

describe('progreso permanente: las semillas (T-020)', () => {
  it('al acabar una partida se suman las semillas cobradas y, si gano, su jefe, en una sola escritura', () => {
    const store = memoryStore();
    const keeper = keeperOn(store);
    expect(keeper.recordMatchEnd(CREEPER, 1080)).toEqual({ ...emptyProgress(), defeated: ['creeper'], seeds: 1080 });
    expect(store.writes).toBe(1);
    // Perder no apunta jefe, pero suma lo poco que se cobro.
    expect(keeper.recordMatchEnd(null, 55)).toEqual({ ...emptyProgress(), defeated: ['creeper'], seeds: 1135 });
    expect(store.writes).toBe(2);
    // Al recargar la pagina sigue ahi.
    expect(keeperOn(store).read().seeds).toBe(1135);
  });

  it('una partida que no deja nada no escribe', () => {
    const store = memoryStore();
    const keeper = keeperOn(store);
    keeper.recordMatchEnd(CREEPER, 100);
    keeper.recordMatchEnd(CREEPER, 0);
    keeper.recordMatchEnd(null, 0);
    expect(store.writes).toBe(1);
    expect(recordMatchEnd(emptyProgress(), null, 0)).toEqual(emptyProgress());
  });

  it('el saldo no pasa de 6 cifras', () => {
    const rich = recordMatchEnd(emptyProgress(), null, SEEDS.maxBalance - 1);
    expect(recordMatchEnd(rich, null, 5000).seeds).toBe(SEEDS.maxBalance);
  });

  it('tener semillas cuenta como algo que se pierde al borrar el jugador', () => {
    expect(hasProgress(recordMatchEnd(emptyProgress(), null, 1))).toBe(true);
  });

  it('un saldo roto cuenta como 0, y uno demasiado grande, como el maximo', () => {
    const decode = (seeds: unknown) => decodeProgress(JSON.stringify({ version: PROGRESS_VERSION, defeated: [], replayed: [], story: [], seeds }))?.seeds;
    expect(decode(1234)).toBe(1234);
    expect(decode(-5)).toBe(0);
    expect(decode(12.5)).toBe(0);
    expect(decode('900')).toBe(0);
    expect(decode(undefined)).toBe(0);
    expect(decode(5_000_000)).toBe(SEEDS.maxBalance);
  });

  it('un progreso de la version 2 (antes de las semillas) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(3);
    expect(decodeProgress(JSON.stringify({ version: 2, defeated: ['creeper'], replayed: [], story: [] }))).toBeNull();
  });
});

describe('progreso permanente: sin migraciones mientras el juego esta en desarrollo (ADR-0014)', () => {
  it.each([
    ['una version anterior', PROGRESS_VERSION - 1],
    ['una version mas nueva', PROGRESS_VERSION + 1],
  ])('un progreso de %s se descarta: se empieza de cero', (_, version) => {
    const raw = JSON.stringify({ version, defeated: ['creeper'] });
    expect(decodeProgress(raw)).toBeNull();
    expect(keeperOn(memoryStore({ [PROGRESS_KEY]: raw })).read()).toEqual(emptyProgress());
  });

  it('lo descartado se pisa con el progreso de esta version al vencer a un jefe', () => {
    const store = memoryStore({ [PROGRESS_KEY]: JSON.stringify({ version: PROGRESS_VERSION + 1, defeated: ['creeper'], seeds: 300 }) });
    keeperOn(store).recordDefeat(CREEPER);
    expect(JSON.parse(store.data.get(PROGRESS_KEY) ?? '')).toEqual({ version: PROGRESS_VERSION, defeated: ['creeper'], replayed: [], story: [], seeds: 0, powers: {}, devices: {}, carried: [], baseLevel: 1, research: [], gifts: {}, losses: {}, helped: [], gears: 0, upgrades: {}, refuge: null });
  });
});

describe('progreso permanente: datos rotos (T-017)', () => {
  it.each([
    ['vacio', null],
    ['texto corrupto', '{"version":1,"defeated":['],
    ['otra cosa', '"creeper"'],
    ['una lista', '[1, 2]'],
    ['nulo', 'null'],
    ['sin version', '{"defeated":["creeper"]}'],
    ['version 0', '{"version":0,"defeated":["creeper"]}'],
    ['version en texto', '{"version":"1","defeated":["creeper"]}'],
    ['version con decimales', '{"version":1.5,"defeated":["creeper"]}'],
  ])('%s: se parte de cero sin error', (_, raw) => {
    expect(decodeProgress(raw)).toBeNull();
    const store = memoryStore(raw === null ? {} : { [PROGRESS_KEY]: raw });
    expect(keeperOn(store).read()).toEqual(emptyProgress());
  });

  it('de lo que se entiende a medias, se queda con lo que vale', () => {
    expect(decodeProgress(`{"version":${PROGRESS_VERSION},"defeated":"creeper"}`)).toEqual(emptyProgress());
    expect(decodeProgress(`{"version":${PROGRESS_VERSION},"defeated":["creeper"],"story":["opening", 3, "opening", ""]}`)).toEqual({
      ...emptyProgress(),
      defeated: ['creeper'],
      story: ['opening'],
    });
    expect(decodeProgress(`{"version":${PROGRESS_VERSION},"defeated":["creeper", 7, "", null, "creeper", "elk-cloner"]}`)).toEqual({
      ...emptyProgress(),
      defeated: ['creeper', 'elk-cloner'],
    });
  });

  it('un progreso ilegible no toca la partida en curso, y al vencer otro jefe se escribe de nuevo', () => {
    const store = memoryStore({ [PROGRESS_KEY]: 'no es JSON' });
    writeSave(createMatch(), null, store, 1);
    const keeper = keeperOn(store);
    expect(keeper.read()).toEqual(emptyProgress());
    expect(readSave(store)).not.toBeNull();
    keeper.recordDefeat(CREEPER);
    expect(decodeProgress(store.data.get(PROGRESS_KEY) ?? null)?.defeated).toEqual(['creeper']);
  });
});

describe('progreso permanente: sin almacenamiento (T-017)', () => {
  it('sin almacenamiento (ventana privada) el juego sigue y el progreso dura la sesion', () => {
    const keeper = sessionKeeperOn(null);
    expect(keeper.read()).toEqual(emptyProgress());
    keeper.recordDefeat(CREEPER);
    expect(isOutbreakDefeated(keeper.read(), CREEPER)).toBe(true);
  });

  it('con el almacenamiento bloqueado no falla nada', () => {
    const keeper = sessionKeeperOn(blockedStore);
    expect(keeper.read()).toEqual(emptyProgress());
    expect(() => keeper.recordDefeat(CREEPER)).not.toThrow();
    expect(isOutbreakDefeated(keeper.read(), CREEPER)).toBe(true);
    // Sobre un almacen que falla y no guarda en memoria, tampoco.
    expect(() => keeperOn(blockedStore).recordDefeat(CREEPER)).not.toThrow();
    expect(keeperOn(blockedStore).read()).toEqual(emptyProgress());
  });

  it('con el almacenamiento lleno, lo que no cupo manda sobre lo guardado mientras dure la sesion', () => {
    const store = fullStore({ [PROGRESS_KEY]: encodeProgress(emptyProgress()) });
    const keeper = sessionKeeperOn(store);
    keeper.recordDefeat(CREEPER);
    expect(isOutbreakDefeated(keeper.read(), CREEPER)).toBe(true);
    expect(decodeProgress(store.data.get(PROGRESS_KEY) ?? null)).toEqual(emptyProgress());
  });

  it('cuando vuelve a haber sitio, lo que estaba en memoria se escribe', () => {
    let full = true;
    const store = memoryStore();
    const flaky: SaveStore = {
      ...store,
      setItem: (key, value) => {
        if (full) throw new DOMException('lleno', 'QuotaExceededError');
        store.setItem(key, value);
      },
    };
    const keeper = sessionKeeperOn(flaky);
    keeper.recordDefeat(CREEPER);
    expect(store.data.has(PROGRESS_KEY)).toBe(false);
    full = false;
    keeper.recordDefeat('elk-cloner');
    expect(decodeProgress(store.data.get(PROGRESS_KEY) ?? null)?.defeated).toEqual(['creeper', 'elk-cloner']);
  });
});

describe('progreso permanente: la tienda (T-022)', () => {
  const rich = (seeds: number) => memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...recordDefeat(emptyProgress(), CREEPER), seeds }) });

  it('un progreso de la version 3 (antes de la tienda) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(4);
    expect(decodeProgress(JSON.stringify({ version: 3, defeated: ['creeper'], replayed: [], story: [], seeds: 500 }))).toBeNull();
  });

  it('lo comprado, su nivel y lo que se lleva siguen ahi al recargar la pagina', () => {
    const store = rich(5000);
    const keeper = keeperOn(store);
    expect(keeper.buyPower('grenade').changed).toBe(true);
    expect(keeper.upgradePower('grenade').changed).toBe(true);
    expect(keeper.buyPower('iceWall').changed).toBe(true);
    const reloaded = keeperOn(store).read();
    expect(reloaded.powers).toEqual({ grenade: 2, iceWall: 1 });
    expect(reloaded.carried).toEqual(['grenade', 'iceWall']);
    // 1000 la primera, 400 el nivel 2 y 1500 la segunda.
    expect(reloaded.seeds).toBe(5000 - 1000 - 400 - 1500);
    expect(hasProgress({ ...emptyProgress(), powers: { relocate: 1 } })).toBe(true);
  });

  it('dos clics seguidos no cobran dos veces ni dejan el saldo en negativo', () => {
    const store = rich(1200);
    const keeper = keeperOn(store);
    expect(keeper.buyPower('relocate')).toMatchObject({ changed: true, progress: { seeds: 200 } });
    expect(keeper.buyPower('relocate')).toMatchObject({ changed: false, progress: { seeds: 200 } });
    expect(keeper.buyPower('grenade')).toMatchObject({ changed: false, progress: { seeds: 200 } });
    expect(keeperOn(store).read().seeds).toBe(200);
  });

  it('de lo comprado guardado se queda con lo que vale: niveles que existen y solo se lleva lo comprado', () => {
    const raw = (powers: unknown, carried: unknown) => JSON.stringify({ version: PROGRESS_VERSION, defeated: [], replayed: [], story: [], seeds: 0, powers, carried });
    expect(decodeProgress(raw({ grenade: 3, iceWall: 11, relocate: 0, meteor: 2 }, ['iceWall', 'grenade', 'meteor']))).toMatchObject({
      powers: { grenade: 3 },
      carried: ['grenade'],
    });
    expect(decodeProgress(raw({ grenade: 1, iceWall: 1, relocate: 1 }, ['iceWall', 'relocate', 'grenade', 'grenade']))?.carried).toEqual(['relocate', 'grenade']);
    expect(decodeProgress(raw('todo', 'nada'))).toMatchObject({ powers: {}, devices: {}, carried: [], baseLevel: 1, research: [], gifts: {}, losses: {}, helped: [], gears: 0, upgrades: {}, refuge: null });
  });
});

describe('progreso permanente: el nivel base de la disparadora (T-023)', () => {
  const rich = (seeds: number) => memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...recordDefeat(emptyProgress(), CREEPER), seeds }) });

  it('un progreso de la version 4 (antes del nivel base) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThan(4);
    expect(decodeProgress(JSON.stringify({ version: 4, defeated: ['creeper'], replayed: [], story: [], seeds: 500, powers: {}, carried: [] }))).toBeNull();
  });

  it('comprar un paso descuenta las semillas y queda guardado al recargar', () => {
    const store = rich(BASE_LEVEL.first + 100);
    expect(keeperOn(store).buyBaseLevel().changed).toBe(true);
    const reloaded = keeperOn(store).read();
    expect(reloaded).toMatchObject({ baseLevel: 2, seeds: 100 });
  });

  it('dos clics seguidos con semillas para uno solo cobran una vez', () => {
    const store = rich(BASE_LEVEL.first);
    const keeper = keeperOn(store);
    expect(keeper.buyBaseLevel().changed).toBe(true);
    expect(keeper.buyBaseLevel().changed).toBe(false);
    expect(keeper.read()).toMatchObject({ baseLevel: 2, seeds: 0 });
  });

  it('tener nivel base cuenta como algo que se pierde al borrar el jugador', () => {
    expect(hasProgress({ ...emptyProgress(), baseLevel: 2 })).toBe(true);
  });

  it('un nivel base roto cuenta como el 1, sin perder lo demas', () => {
    const raw = JSON.stringify({ version: PROGRESS_VERSION, defeated: ['creeper'], replayed: [], story: [], seeds: 50, powers: {}, carried: [], baseLevel: 21 });
    expect(decodeProgress(raw)).toMatchObject({ defeated: ['creeper'], seeds: 50, baseLevel: 1 });
  });

  it('sin la investigacion `level10` no pasa del 5; con ella, hasta el 10 (T-083)', () => {
    const raw = (research: unknown) => JSON.stringify({ version: PROGRESS_VERSION, defeated: ['melissa'], seeds: 0, baseLevel: 9, research });
    expect(decodeProgress(raw([]))).toMatchObject({ baseLevel: 5, research: [] });
    expect(decodeProgress(raw(['level10']))).toMatchObject({ baseLevel: 9, research: ['level10'] });
    expect(decodeProgress(raw(['nada', 'level10', 'level10']))).toMatchObject({ research: ['level10'] });
    expect(decodeProgress(raw('level10'))).toMatchObject({ baseLevel: 5, research: [] });
  });

  it('una partida guardada antes de comprar la mejora no cambia al cargarla', () => {
    const store = rich(BASE_LEVEL.first);
    writeSave(createMatch(), null, store);
    keeperOn(store).buyBaseLevel();
    expect(readSave(store)?.match.baseLevel).toBe(1);
  });
});

describe('progreso permanente: engranajes y Taller de Ada (T-073)', () => {
  /** Una partida de `outbreak` recien ganada, aun sin cobrar. */
  const won = (outbreak: OutbreakId, replay = false) => {
    const match = createMatch(undefined, 0, outbreak, replay);
    return { ...match, round: { ...match.round, phase: 'won' as const } };
  };
  const beaten = (upto: OutbreakId) => OUTBREAKS.slice(0, OUTBREAKS.findIndex((o) => o.id === upto) + 1).map((o) => o.id);
  const storeWith = (progress: Partial<ReturnType<typeof emptyProgress>>) =>
    memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), ...progress }) });

  it('la primera victoria contra Melissa abre el Taller y cobra sus 25 engranajes en la misma escritura', () => {
    const store = storeWith({ defeated: beaten('michelangelo') });
    const { match, progress } = keeperOn(store).settleMatch(won('melissa'));
    expect(match.seeds.payout?.gears).toBe(25);
    expect(progress).toMatchObject({ gears: 25, defeated: beaten('melissa') });
    expect(keeperOn(store).read().gears).toBe(25);
  });

  it('antes de abrir el Taller, ganar otro brote no da engranajes', () => {
    const store = storeWith({ defeated: ['creeper'] });
    expect(keeperOn(store).settleMatch(won('elkCloner')).progress.gears).toBe(0);
  });

  it('con el Taller abierto, repetir un brote da su 20 %', () => {
    const store = storeWith({ defeated: beaten('melissa'), gears: 40 });
    expect(keeperOn(store).settleMatch(won('creeper', true)).progress.gears).toBe(42);
  });

  it('desde el brote 5, la primera repeticion ganada da el 75 % y queda apuntada; las demas, el 45 % (0.30.24)', () => {
    const keeper = keeperOn(storeWith({ defeated: beaten('melissa') }));
    const again = (replayed: boolean) => {
      const match = won('melissa', true);
      return { ...match, seeds: { ...match.seeds, replayed } };
    };
    // Perder la repeticion no la gasta.
    expect(keeper.settleMatch({ ...createMatch(undefined, 0, 'melissa', true), lives: 0 }).progress.replayed).toEqual([]);
    const first = keeper.settleMatch(again(false));
    expect(first.match.seeds.payout).toMatchObject({ replayPercent: 75, gears: 18 });
    expect(first.progress.replayed).toEqual(['melissa']);
    const second = keeper.settleMatch(again(true));
    expect(second.match.seeds.payout).toMatchObject({ replayPercent: 45, gears: 11 });
    expect(keeper.read()).toMatchObject({ replayed: ['melissa'], gears: 29 });
  });

  it('la primera victoria no cuenta como repeticion', () => {
    expect(keeperOn(storeWith({ defeated: beaten('michelangelo') })).settleMatch(won('melissa')).progress.replayed).toEqual([]);
  });

  it('una partida acabada que se recrea no paga otra vez (I-04)', () => {
    const store = storeWith({ defeated: beaten('michelangelo') });
    const keeper = keeperOn(store);
    const first = keeper.settleMatch(won('melissa'));
    const again = keeper.settleMatch(first.match);
    expect(again.match).toBe(first.match);
    expect(again.progress.gears).toBe(25);
    expect(keeper.read().gears).toBe(25);
  });

  it('perder no da engranajes', () => {
    const store = storeWith({ defeated: beaten('melissa') });
    expect(keeperOn(store).settleMatch({ ...createMatch(undefined, 0, 'morris', true), lives: 0 }).progress.gears).toBe(0);
  });

  it('mejorar descuenta los engranajes y queda guardado; dos clics con engranajes para uno cobran una vez', () => {
    const store = storeWith({ gears: 20 });
    const keeper = keeperOn(store);
    expect(keeper.buyUpgrade('cord').changed).toBe(true);
    expect(keeper.buyUpgrade('cord').changed).toBe(false);
    expect(keeperOn(store).read()).toMatchObject({ gears: 5, upgrades: { cord: 1 } });
  });

  it('engranajes o mejoras cuentan como algo que se pierde al borrar el jugador', () => {
    expect(hasProgress({ ...emptyProgress(), gears: 3 })).toBe(true);
    expect(hasProgress({ ...emptyProgress(), upgrades: { bolt: 1 } })).toBe(true);
  });

  it('lo guardado roto se queda con lo que vale, sin perder lo demas', () => {
    const raw = (gears: unknown, upgrades: unknown) => JSON.stringify({ ...emptyProgress(), version: PROGRESS_VERSION, seeds: 70, gears, upgrades });
    expect(decodeProgress(raw(140, { cord: 2, bolt: 9 }))).toMatchObject({ seeds: 70, gears: 140, upgrades: { cord: 2 } });
    expect(decodeProgress(raw('mucho', 'todo'))).toMatchObject({ seeds: 70, gears: 0, upgrades: {} });
  });

  it('la version 6 (antes de los engranajes) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(7);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 6, gears: undefined, upgrades: undefined }))).toBeNull();
  });
});

describe('progreso permanente: el Refugio (T-075)', () => {
  const storeWith = (progress: Partial<ReturnType<typeof emptyProgress>>) =>
    memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), ...progress }) });
  /** Una partida de Melissa recien ganada con `seedbed` en el semillero, aun sin cobrar: 7 rondas superadas. */
  const wonWith = (seedbed: number) => {
    const match = createMatch(undefined, 0, 'melissa', true, undefined, 1, [], {}, { seedbed });
    return { ...match, seeds: { ...match.seeds, rounds: 7 }, round: { ...match.round, phase: 'won' as const } };
  };

  it('sin ver "Ada confia" no hay Refugio', () => {
    expect(emptyProgress().refuge).toBeNull();
    expect(recordStory(emptyProgress(), 'michelangeloDown').refuge).toBeNull();
  });

  it('ver "Ada confia" lo abre con los 3 de Ada en la misma escritura; volver a verla no trae a mas', () => {
    const store = storeWith({});
    const keeper = keeperOn(store);
    const opened = keeper.recordStory(REFUGE_STORY);
    expect(opened.refuge).toEqual(openRefuge());
    expect(store.writes).toBe(1);
    expect(keeperOn(store).read().refuge?.survivors).toBe(3);
    expect(keeper.recordStory(REFUGE_STORY)).toEqual(opened);
    expect(store.writes).toBe(1);
  });

  it('al acabar una partida, lo del semillero va al cesto, aparte de lo cobrado; recreada, no suma otra vez', () => {
    const store = storeWith({ defeated: ['melissa'], refuge: openRefuge() });
    const keeper = keeperOn(store);
    const first = keeper.settleMatch(wonWith(2));
    expect(first.match.seeds.payout?.seedbed).toBe(1330);
    expect(first.progress.refuge?.basket).toBe(1330);
    expect(first.progress.seeds).toBe(first.match.seeds.payout?.total);
    const again = keeper.settleMatch(first.match);
    expect(again.progress.refuge?.basket).toBe(1330);
    expect(keeper.read().refuge?.basket).toBe(1330);
  });

  it('con el cesto en 7990, una partida que daria 1330 lo deja en 8000', () => {
    const store = storeWith({ defeated: ['melissa'], refuge: { ...openRefuge(), basket: 7990 } });
    const { match, progress } = keeperOn(store).settleMatch(wonWith(2));
    expect(match.seeds.payout).toMatchObject({ seedbed: 10, seedbedFull: true });
    expect(progress.refuge?.basket).toBe(REFUGE.seedbed.basket);
  });

  it('la partida produce con su reparto, no con el de ahora', () => {
    const store = storeWith({ defeated: ['melissa'], refuge: { ...openRefuge(), jobs: {} } });
    expect(keeperOn(store).settleMatch(wonWith(2)).progress.refuge?.basket).toBe(1330);
  });

  it('ampliar, montar, mover y recoger leen lo guardado justo antes: dos clics no cobran dos veces', () => {
    const store = storeWith({ seeds: 1000, gears: 25, refuge: { ...openRefuge(), basket: 63 } });
    const keeper = keeperOn(store);
    expect(keeper.growRoom().changed).toBe(true);
    expect(keeper.growRoom().changed).toBe(false);
    expect(keeper.addPost('seedbed').changed).toBe(true);
    expect(keeper.addPost('seedbed').changed).toBe(false);
    expect(keeper.moveSurvivor('rest', 'seedbed').changed).toBe(true);
    expect(keeper.collectBasket().changed).toBe(true);
    expect(keeper.collectBasket().changed).toBe(false);
    expect(keeperOn(store).read()).toMatchObject({ seeds: 183, gears: 5, refuge: { room: 5, posts: { seedbed: 3 }, jobs: { seedbed: 3 }, basket: 0 } });
  });

  it('sin Refugio nada de eso cambia nada', () => {
    const keeper = keeperOn(storeWith({ seeds: 5000, gears: 100 }));
    expect([keeper.growRoom(), keeper.addPost('seedbed'), keeper.moveSurvivor('rest', 'seedbed'), keeper.collectBasket()].map((r) => r.changed)).toEqual([false, false, false, false]);
  });

  it('el Refugio se guarda y vuelve igual, y cuenta como algo que se pierde al borrar el jugador', () => {
    const progress = { ...emptyProgress(), refuge: { ...openRefuge(), basket: 84 } };
    expect(decodeProgress(encodeProgress(progress))).toEqual(progress);
    expect(hasProgress(progress)).toBe(true);
  });

  it('la version 7 (antes del Refugio) se descarta (ADR-0014)', () => {
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 7 }))).toBeNull();
  });
});

describe('progreso permanente: lo encontrado fuera y enviar a otro refugio (T-076)', () => {
  const storeWith = (progress: Partial<ReturnType<typeof emptyProgress>>) =>
    memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), ...progress }) });
  /** Una partida del brote `outbreak` recien ganada, ya vencido, con `jobs`, aun sin cobrar: 7 rondas superadas. */
  const wonIn = (outbreak: OutbreakId, jobs = {}) => {
    const match = createMatch(undefined, 0, outbreak, true, undefined, 1, [], {}, jobs);
    return { ...match, seeds: { ...match.seeds, rounds: 7, earned: 700 }, round: { ...match.round, phase: 'won' as const } };
  };
  const lucky = () => 0;
  const unlucky = () => 0.999;

  it('quien se encuentra entra (o espera de camino), sale como nuevo y cuenta en su brote, en la misma escritura', () => {
    const store = storeWith({ defeated: ['michelangelo', 'melissa'], refuge: openRefuge() });
    const { match, progress } = keeperOn(store).settleMatch(wonIn('michelangelo'), lucky);
    expect(match.seeds.payout?.survivors).toMatchObject({ found: 1, waiting: 1 });
    expect(progress.refuge).toMatchObject({ survivors: 3, waiting: 1, found: { michelangelo: 1 }, fresh: { waiting: 1 } });
    expect(store.writes).toBe(1);
  });

  it('una partida acabada que se recrea no vuelve a tirar ni trae a nadie mas', () => {
    const store = storeWith({ defeated: ['michelangelo', 'melissa'], refuge: openRefuge() });
    const keeper = keeperOn(store);
    const first = keeper.settleMatch(wonIn('michelangelo'), lucky);
    const again = keeper.settleMatch(first.match, lucky);
    expect(again.progress.refuge).toMatchObject({ waiting: 1, found: { michelangelo: 1 } });
    expect(store.writes).toBe(1);
  });

  it('sin suerte no llega nadie, y con el tope del brote ya no se encuentra a nadie mas', () => {
    expect(keeperOn(storeWith({ refuge: openRefuge() })).settleMatch(wonIn('melissa'), unlucky).progress.refuge).toMatchObject({ waiting: 0, found: {} });
    const capped = storeWith({ refuge: { ...openRefuge(), found: { melissa: 2 } } });
    expect(keeperOn(capped).settleMatch(wonIn('melissa'), lucky).progress.refuge).toMatchObject({ waiting: 0, found: { melissa: 2 } });
  });

  it('enviar a alguien despues no deja volver a encontrarlo: el tope cuenta los de alguna vez', () => {
    const store = storeWith({ refuge: { ...openRefuge(), waiting: 1, found: { melissa: 2 } } });
    const keeper = keeperOn(store);
    expect(keeper.sendAway('waiting', 'seeds', 4).changed).toBe(true);
    expect(keeper.settleMatch(wonIn('melissa'), lucky).progress.refuge).toMatchObject({ waiting: 0, found: { melissa: 2 } });
  });

  it('los exploradores suman a lo cobrado y al saldo', () => {
    const store = storeWith({ refuge: { ...openRefuge(), found: { melissa: 2 } } });
    const { match, progress } = keeperOn(store).settleMatch(wonIn('melissa', { scouts: 2 }), lucky);
    const payout = match.seeds.payout;
    expect(payout?.scouts).toMatchObject({ found: true, percent: 10 });
    expect(progress.seeds).toBe(payout?.total);
  });

  it('entrar al Refugio borra las marcas de nuevo; sin nada nuevo no escribe', () => {
    const store = storeWith({ refuge: { ...openRefuge(), waiting: 1, fresh: { waiting: 1 } } });
    const keeper = keeperOn(store);
    expect(keeper.seeRefuge().changed).toBe(true);
    expect(keeper.read().refuge?.fresh).toEqual({});
    expect(keeper.seeRefuge().changed).toBe(false);
    expect(keeperOn(storeWith({})).seeRefuge().changed).toBe(false);
  });

  it('enviar a otro refugio cobra el regalo una sola vez aunque lleguen dos clics', () => {
    const store = storeWith({ seeds: 100, gears: 2, refuge: openRefuge() });
    const keeper = keeperOn(store);
    const seen = 3;
    expect(keeper.sendAway('rest', 'gears', seen).changed).toBe(true);
    expect(keeper.sendAway('rest', 'gears', seen).changed).toBe(false);
    expect(keeper.read()).toMatchObject({ seeds: 100, gears: 10, refuge: { survivors: 2, opened: ['seedbed'] } });
  });

  it('lo nuevo del Refugio se guarda y vuelve igual', () => {
    const progress = { ...emptyProgress(), refuge: { ...openRefuge(), waiting: 1, found: { melissa: 1 }, fresh: { waiting: 1 } } };
    expect(decodeProgress(encodeProgress(progress))).toEqual(progress);
  });

  it('la version 8 (sin lo encontrado) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThan(8);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 8 }))).toBeNull();
  });
});

describe('progreso permanente: el banco del taller (T-077)', () => {
  const storeWith = (progress: Partial<ReturnType<typeof emptyProgress>>) =>
    memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), ...progress }) });
  /** Una partida de Melissa recien ganada con `bench` en el banco, aun sin cobrar: 7 rondas superadas. */
  const wonWith = (bench: number) => {
    const match = createMatch(undefined, 0, 'melissa', true, undefined, 1, [], {}, { bench });
    return { ...match, seeds: { ...match.seeds, rounds: 7 }, round: { ...match.round, phase: 'won' as const } };
  };

  it('4 en el banco, 7 rondas superadas: 84 engranajes a la caja, aparte de los de la victoria; recreada, no suma otra vez', () => {
    const store = storeWith({ defeated: ['melissa'], refuge: openRefuge() });
    const keeper = keeperOn(store);
    const first = keeper.settleMatch(wonWith(4));
    expect(first.match.seeds.payout).toMatchObject({ bench: 84, benchFull: false });
    expect(first.progress.refuge?.box).toBe(84);
    expect(first.progress.gears).toBe(first.match.seeds.payout?.gears);
    expect(keeper.settleMatch(first.match).progress.refuge?.box).toBe(84);
  });

  it('con la caja en 195, una partida que daria 84 la deja en 200', () => {
    const store = storeWith({ defeated: ['melissa'], refuge: { ...openRefuge(), box: 195 } });
    const { match, progress } = keeperOn(store).settleMatch(wonWith(4));
    expect(match.seeds.payout).toMatchObject({ bench: 5, benchFull: true });
    expect(progress.refuge?.box).toBe(REFUGE.bench.box);
  });

  it('"Recoger" pasa la caja al saldo de engranajes; dos clics no cobran dos veces', () => {
    const store = storeWith({ gears: 3, refuge: { ...openRefuge(), box: 12 } });
    const keeper = keeperOn(store);
    expect(keeper.collectBox().changed).toBe(true);
    expect(keeper.collectBox().changed).toBe(false);
    expect(keeperOn(store).read()).toMatchObject({ gears: 15, refuge: { box: 0 } });
  });

  it('la caja se guarda y vuelve igual; la version 9 (sin caja) se descarta (ADR-0014)', () => {
    const progress = { ...emptyProgress(), refuge: { ...openRefuge(), box: 7 } };
    expect(decodeProgress(encodeProgress(progress))).toEqual(progress);
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(10);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 9 }))).toBeNull();
  });

  it('en desarrollo, ?refugio=11 abre el Refugio con 11 supervivientes y no escribe si ya los hay', () => {
    const store = storeWith({});
    const keeper = keeperOn(store);
    const refuge = keeper.devRefuge(11).refuge;
    expect(refuge?.survivors).toBe(11);
    expect(refuge?.opened).toEqual(['seedbed', 'scouts', 'bench', 'runners']);
    expect(refuge?.jobs).toEqual({ seedbed: 2, scouts: 2, bench: 2, runners: 2 });
    const writes = store.writes;
    keeper.devRefuge(8);
    expect(store.writes).toBe(writes);
  });
});

describe('progreso permanente: los ingenios de Ada (T-081)', () => {
  const storeWith = (progress: Partial<ReturnType<typeof emptyProgress>>) =>
    memoryStore({ [PROGRESS_KEY]: encodeProgress({ ...emptyProgress(), ...progress }) });

  it('la traca (T-120) no cambia la forma de lo guardado: un perfil de antes carga igual y `?traca=N` se la da', () => {
    expect(PROGRESS_VERSION).toBe(15);
    const store = storeWith({ defeated: ['creeper', 'melissa'], gears: 7, devices: { gearWheel: 2 }, carried: ['gearWheel'] });
    const keeper = keeperOn(store);
    expect(keeper.read()).toMatchObject({ gears: 7, devices: { gearWheel: 2 }, carried: ['gearWheel'] });
    keeper.devFirecracker(3);
    expect(keeperOn(store).read()).toMatchObject({ gears: 7, devices: { gearWheel: 2, firecracker: 3 }, carried: ['gearWheel', 'firecracker'] });
    const writes = store.writes;
    keeper.devFirecracker(2);
    expect(store.writes).toBe(writes);
  });

  it('fabricar descuenta engranajes, queda guardado, va a lo que se lleva si cabe y dos clics cobran una vez', () => {
    const store = storeWith({ defeated: ['creeper', 'melissa'], gears: GEAR_WHEEL.price + 5 });
    const keeper = keeperOn(store);
    expect(keeper.buildDevice('gearWheel').changed).toBe(true);
    expect(keeper.buildDevice('gearWheel').changed).toBe(false);
    expect(keeperOn(store).read()).toMatchObject({ gears: 5, devices: { gearWheel: 1 }, carried: ['gearWheel'] });
    // Sin engranajes bastantes, nada.
    expect(keeper.buildDevice('caltrops').changed).toBe(false);
  });

  it('lo que se lleva puede ser un invento y un ingenio, y la partida nueva los trae (IG-04)', () => {
    const store = storeWith({ powers: { grenade: 3 }, devices: { caltrops: 4 }, carried: ['grenade', 'caltrops'] });
    const progress = keeperOn(store).read();
    expect(carriedLoadout(progress)).toEqual([
      { id: 'grenade', level: 3 },
      { id: 'caltrops', level: 4 },
    ]);
  });

  it('mejorar un ingenio descuenta engranajes y queda guardado; dos clics con engranajes para uno cobran una vez (0.31.0)', () => {
    const store = storeWith({ gears: 35, devices: { gearWheel: 1 } });
    const keeper = keeperOn(store);
    expect(keeper.upgradeDevice('gearWheel').changed).toBe(true);
    expect(keeper.upgradeDevice('gearWheel').changed).toBe(false);
    expect(keeper.upgradeDevice('caltrops').changed).toBe(false);
    expect(keeperOn(store).read()).toMatchObject({ gears: 5, devices: { gearWheel: 2 } });
  });

  it('lo guardado que no se tiene no se lleva', () => {
    const raw = encodeProgress({ ...emptyProgress(), devices: {}, carried: ['caltrops'] });
    expect(decodeProgress(raw)?.carried).toEqual([]);
  });

  it('un progreso de la version 11 (antes de los ingenios) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(12);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 11 }))).toBeNull();
  });
});
