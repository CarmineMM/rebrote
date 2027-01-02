import { describe, expect, it } from 'vitest';
import { COSTS, LIVES } from './config/balance';
import { springAmbush } from './core/ambush';
import { CARDS } from './core/cards';
import { spawnEnemy, stepCombat } from './core/combat';
import { createMatch, createPlant, earn, playCard, type MatchState } from './core/match';
import { FIRST_OUTBREAK, roundCount } from './core/outbreaks';
import { createRound, startAttack } from './core/rounds';
import type { UnlockInfo } from './EventBus';
import {
  SAVE_KEY,
  SAVE_VERSION,
  clearSave,
  decodeSave,
  encodeSave,
  readSave,
  summarizeSave,
  writeSave,
  type SaveStore,
} from './save';

/** Almacenamiento de mentira, como el `localStorage` del navegador. */
function memoryStore(): SaveStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

/** Partida a mitad de un ataque: plantas, una mina, enemigos, balas en vuelo y un gusano quemado. */
function midAttack(): MatchState {
  let match = earn(createMatch(), 1000);
  match = { ...match, round: createRound(OUTBREAK, 4) };
  match = playCard(match, 'shooter', { lane: 2, col: 1 });
  match = playCard(match, 'fire', { lane: 2, col: 1 });
  match = playCard(match, 'ice', { lane: 0, col: 3 });
  match = startAttack(match);
  match = spawnEnemy(match, 'worm', 2, 6);
  match = spawnEnemy(match, 'armored', 0, 7, undefined, 1.25, 4);
  for (let i = 0; i < 40; i++) match = stepCombat(match, 50, () => 0.5).state;
  return match;
}

const unlock: UnlockInfo = { round: 5, items: [{ id: 'infuse' }] };
const OUTBREAK = FIRST_OUTBREAK;
const ROUND_COUNT = roundCount(OUTBREAK);

describe('partida guardada (T-011)', () => {
  it('guarda y recupera la partida entera, tambien a mitad de un ataque', () => {
    const match = midAttack();
    expect(match.bullets.length + match.enemies.length).toBeGreaterThan(0);
    expect(match.enemies.some((enemy) => enemy.burn !== null)).toBe(true);
    const save = decodeSave(encodeSave(match, null, 1234));
    expect(save).toEqual({ version: SAVE_VERSION, savedAt: 1234, match, pendingUnlock: null });
  });

  it('recuerda el aviso de lo desbloqueado que no se acepto', () => {
    const save = decodeSave(encodeSave(createMatch(), unlock, 0));
    expect(save?.pendingUnlock).toEqual(unlock);
  });

  it('la partida es de su brote y lo conserva al guardarse y cargarse (T-018)', () => {
    const save = decodeSave(encodeSave(midAttack(), null, 0));
    expect(save?.match.outbreak).toBe(OUTBREAK);
  });

  it('dice en que ronda va, con cuantas vidas y monedas, y cuando se guardo', () => {
    const match = { ...earn(createMatch(), 40), round: createRound(OUTBREAK, 3), lives: 2 };
    const save = decodeSave(encodeSave(match, null, 99));
    expect(save && summarizeSave(save)).toEqual({ outbreak: OUTBREAK, round: 4, total: ROUND_COUNT, lives: 2, balance: match.balance, savedAt: 99 });
  });

  it('se escribe en su clave y se borra', () => {
    const store = memoryStore();
    expect(readSave(store)).toBeNull();
    expect(writeSave(createMatch(), null, store, 5)).toBe(true);
    expect(store.data.has(SAVE_KEY)).toBe(true);
    expect(readSave(store)?.savedAt).toBe(5);
    clearSave(store);
    expect(readSave(store)).toBeNull();
  });

  it('una partida acabada no se guarda y borra la guardada: perder obliga a empezar de cero (I-04)', () => {
    const store = memoryStore();
    writeSave(createMatch(), null, store);
    const lost = { ...createMatch(), lives: 0 };
    expect(writeSave(lost, null, store)).toBe(false);
    expect(readSave(store)).toBeNull();

    writeSave(createMatch(), null, store);
    const won = { ...createMatch(), round: { ...createRound(OUTBREAK, ROUND_COUNT - 1), phase: 'won' as const } };
    expect(writeSave(won, null, store)).toBe(false);
    expect(readSave(store)).toBeNull();
  });

  it('ignora lo que no entiende: nada, texto roto, otra version u otra forma', () => {
    const good = JSON.parse(encodeSave(createMatch(), null, 0));
    expect(decodeSave(null)).toBeNull();
    expect(decodeSave('{roto')).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, version: SAVE_VERSION + 1 }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, plants: [[]] } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, lives: LIVES.start + 1 } }))).toBeNull();
    // Una ronda que ya no existe (el guion cambio).
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, round: { ...good.match.round, index: ROUND_COUNT } } }))).toBeNull();
    // Un brote que este juego no tiene (T-018), o sin brote en la version 2.
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, outbreak: 'ghost' } }))).toBeNull();
    const { outbreak: _outbreak, ...noOutbreak } = good.match;
    expect(decodeSave(JSON.stringify({ ...good, match: noOutbreak }))).toBeNull();
    // Un enemigo de un tipo que no existe.
    const ghost = { id: 1, kind: 'ghost', lane: 0, x: 3, hp: 10, attackMs: null, burn: null, slow: null, haste: 1, level: 1, jump: null, jumpsUsed: 0 };
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, enemies: [ghost] } }))).toBeNull();
    // Un aviso que no se entiende se pierde, pero la partida se carga.
    expect(decodeSave(JSON.stringify({ ...good, pendingUnlock: { round: 'x' } }))?.pendingUnlock).toBeNull();
  });

  it('con la mochila, los cuatro que se llevan (T-107) vuelven con sus cargas', () => {
    const loadout = (['relocate', 'grenade', 'gearWheel', 'fullThrottle'] as const).map((id) => ({ id, level: 1 }));
    const match = createMatch(undefined, 0, OUTBREAK, false, loadout, 1, [], undefined, undefined, ['fullThrottle1', 'backpack1', 'backpack2']);
    expect(match.powers).toHaveLength(4);
    expect(decodeSave(encodeSave(match, null, 0))?.match).toEqual(match);
  });

  it('guarda las semillas que llevan las rondas, sin cobrar, y si el brote ya estaba vencido (T-020)', () => {
    const match: MatchState = { ...createMatch(undefined, 3, OUTBREAK, true), seeds: { replay: true, replayed: true, rounds: 3, earned: 31, payout: null } };
    expect(decodeSave(encodeSave(match, null, 0))?.match.seeds).toEqual({ replay: true, replayed: true, rounds: 3, earned: 31, payout: null });
  });

  it('una partida guardada sin semillas, con semillas rotas o ya cobradas no se carga (T-020)', () => {
    const good = JSON.parse(encodeSave(createMatch(), null, 0));
    const { seeds, ...noSeeds } = good.match;
    expect(decodeSave(JSON.stringify({ ...good, match: noSeeds }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, earned: -4 } } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, earned: 2.5 } } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, rounds: ROUND_COUNT + 1 } } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, replay: 'no' } } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, replayed: 1 } } }))).toBeNull();
    expect(decodeSave(JSON.stringify({ ...good, match: { ...good.match, seeds: { ...seeds, payout: { total: 10 } } } }))).toBeNull();
    // La version 2 (antes de las semillas) se ignora.
    expect(decodeSave(JSON.stringify({ ...good, version: 2, match: noSeeds }))).toBeNull();
  });

  it('sin almacenamiento o si falla, el juego sigue sin partida guardada', () => {
    const broken: SaveStore = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('sin espacio');
      },
      removeItem: () => {
        throw new Error('bloqueado');
      },
    };
    expect(readSave(broken)).toBeNull();
    expect(writeSave(createMatch(), null, broken)).toBe(false);
    expect(() => clearSave(broken)).not.toThrow();
    expect(readSave(null)).toBeNull();
    expect(writeSave(createMatch(), null, null)).toBe(false);
  });
});

describe('partida guardada: la derrota obligada (T-124)', () => {
  // Sin el Tirachinas, que en este brote no se lleva (T-122).
  const attempt = createMatch(0, 2, 'slammer', false, [], 1, undefined, undefined, undefined, undefined, false, CARDS.filter((card) => card !== 'slingshot'), true);
  const arrived: MatchState = { ...springAmbush(attempt, 2, 15_000, 9)!, ambush: { sinceMs: 7_000, crushed: 2, over: false } };
  const saved = (match: MatchState) => decodeSave(encodeSave(match, null, 0))?.match;

  it('sigue siendo el primer intento al continuar, antes de que llegue y con el en el jardin', () => {
    expect(saved(attempt)).toEqual(attempt);
    expect(saved(arrived)).toEqual(arrived);
    expect(arrived.enemies[0]).toMatchObject({ kind: 'slammer', dive: { ambush: true } });
  });

  it('sin el campo, rota o ya cortada, no vale', () => {
    const { ambush: _, ...without } = attempt;
    for (const match of [without, { ...attempt, ambush: {} }, { ...attempt, ambush: { ...arrived.ambush, over: true } }]) {
      expect(saved(match as MatchState), JSON.stringify((match as MatchState).ambush)).toBeUndefined();
    }
  });
});

describe('partida guardada: el nivel base (T-023)', () => {
  it('guarda el nivel base de la partida y lo recupera igual', () => {
    const match = createMatch(undefined, 0, OUTBREAK, false, undefined, 4);
    expect(decodeSave(encodeSave(match, null, 0))?.match.baseLevel).toBe(4);
  });

  it('una guardada sin nivel base, o con uno que no existe, no se carga', () => {
    const { baseLevel: _, ...without } = createMatch();
    expect(decodeSave(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match: without, pendingUnlock: null }))).toBeNull();
    const broken = { ...createMatch(), baseLevel: 21 };
    expect(decodeSave(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match: broken, pendingUnlock: null }))).toBeNull();
  });
});

describe('partida guardada: lo investigado (T-083)', () => {
  it('se guarda y vuelve igual; sin ello o con algo que no existe, no se carga', () => {
    const match = createMatch(undefined, 0, 'melissa', true, undefined, 8, [], undefined, undefined, ['level10']);
    const ok = decodeSave(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match, pendingUnlock: null }));
    expect(ok?.match.research).toEqual(['level10']);
    const { research: _, ...without } = createMatch();
    expect(decodeSave(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match: without, pendingUnlock: null }))).toBeNull();
    const broken = { ...createMatch(), research: ['nada'] };
    expect(decodeSave(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match: broken, pendingUnlock: null }))).toBeNull();
  });
});

describe('partida guardada: las mejoras del Taller de Ada (T-073)', () => {
  const save = (match: unknown) => JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match, pendingUnlock: null });

  it('guarda las mejoras copiadas al empezar y las recupera igual: lo que se mejore despues no le toca (EN-09)', () => {
    const match = createMatch(undefined, 0, OUTBREAK, false, undefined, 1, [], { cord: 3, bolt: 1 });
    expect(decodeSave(encodeSave(match, null, 0))?.match.upgrades).toEqual({ cord: 3, bolt: 1 });
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(20);
  });

  it('una guardada sin mejoras, o con unas que no existen, no se carga', () => {
    const { upgrades: _, ...without } = createMatch();
    expect(decodeSave(save(without))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), upgrades: { cord: 7 } }))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), upgrades: { arrow: 1 } }))).toBeNull();
  });
});

describe('partida guardada: el reparto del Refugio (T-075)', () => {
  const save = (match: unknown) => JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match, pendingUnlock: null });

  it('guarda el reparto con que empezo y lo recupera igual: cambiarlo despues no le toca (RF-05)', () => {
    const match = createMatch(undefined, 0, OUTBREAK, false, undefined, 1, [], {}, { seedbed: 3 });
    expect(decodeSave(encodeSave(match, null, 0))?.match.jobs).toEqual({ seedbed: 3 });
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(21);
  });

  it('una guardada sin reparto, o con uno que no existe, no se carga', () => {
    const { jobs: _, ...without } = createMatch();
    expect(decodeSave(save(without))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), jobs: { seedbed: 9 } }))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), jobs: { farm: 1 } }))).toBeNull();
  });
});

describe('partida guardada: los recaderos del Refugio (T-077)', () => {
  const save = (match: unknown) => JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match, pendingUnlock: null });
  const waiting = { given: 1, rolled: 2, pending: { amount: 50, round: 2, speaker: 'patty' } } as const;

  it('guarda lo tirado y el regalo que espera: al cargar no se vuelve a tirar ni se pierde', () => {
    const match = { ...createMatch(undefined, 2, OUTBREAK, false, undefined, 1, [], {}, { runners: 2 }), runners: waiting };
    const loaded = decodeSave(encodeSave(match, null, 0))?.match;
    expect(loaded?.runners).toEqual(waiting);
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(23);
  });

  it('una guardada sin recaderos, o con unos que no cuadran, no se carga', () => {
    const { runners: _, ...without } = createMatch();
    expect(decodeSave(save(without))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), runners: { given: 5, rolled: 0, pending: null } }))).toBeNull();
    expect(decodeSave(save({ ...createMatch(), runners: { ...waiting, pending: { ...waiting.pending, speaker: 'boxer' } } }))).toBeNull();
  });
});

describe('partida guardada: lo gastado en cada disparadora (T-046)', () => {
  const cell = { lane: 1, col: 2 };
  const withPlant = (spent: unknown) => {
    const match = createMatch(5000);
    const plants = match.plants.map((lane, laneIndex) =>
      laneIndex === cell.lane ? lane.map((sown, col) => (col === cell.col ? { ...createPlant(), spent } : sown)) : lane,
    );
    return { ...match, plants };
  };

  it('guarda lo gastado y lo recupera igual', () => {
    // En la ronda 6 del brote 1 ya se infunde.
    const match = playCard(playCard(createMatch(5000, 5), 'shooter', cell), 'fire', cell);
    const loaded = decodeSave(encodeSave(match, null, 0))?.match;
    expect(loaded?.plants[cell.lane][cell.col]).toMatchObject({ kind: 'shooter', spent: COSTS.shooter + COSTS.fire });
  });

  it('una disparadora sin lo gastado, o con algo que no es una cantidad entera, no se carga', () => {
    const { spent: _, ...plant } = createPlant();
    const without = withPlant(0);
    const plants = without.plants.map((lane, laneIndex) =>
      laneIndex === cell.lane ? lane.map((sown, col) => (col === cell.col ? plant : sown)) : lane,
    );
    const save = (match: unknown) => JSON.stringify({ version: SAVE_VERSION, savedAt: 0, match, pendingUnlock: null });
    expect(decodeSave(save({ ...without, plants }))).toBeNull();
    expect(decodeSave(save(withPlant(-1)))).toBeNull();
    expect(decodeSave(save(withPlant(12.5)))).toBeNull();
    expect(decodeSave(save(withPlant(150)))?.match.plants[cell.lane][cell.col]).toMatchObject({ spent: 150 });
  });
});
