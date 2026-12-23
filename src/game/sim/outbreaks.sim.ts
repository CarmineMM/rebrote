/**
 * Simulacion de los brotes con bots (T-026): no va con `npm test`, sino con `npm run sim`, porque tarda. Juega cada brote
 * varias veces con cada bot (con azar fijo, asi que repetirla da lo mismo) y saca una tabla. Lo que dio esta en
 * `docs/specs/05-brote-2-elk-cloner.md`. Lo que comprueba es lo que pide la task: sin escudos se pierde el brote 2 casi
 * siempre; usandolos bien, se gana unas 4 de 10 (0.30.10). Desde T-035 (curva compuesta y tope 5), usarlos bien es con disparadoras de
 * 3 canones, o con 2 y algo de nivel base comprado.
 */
import { describe, expect, it } from 'vitest';
import { spawnEnemy, stepCombat } from '../core/combat';
import { createCrossbow } from '../core/gadgets';
import { createMatch, createPlant, type Plant } from '../core/match';
import { FIRST_OUTBREAK, outbreakScript, roundCount, type OutbreakId, type OutbreakScript } from '../core/outbreaks';
import { createShooter } from '../core/plants';
import { findStatue, landStatue, statueColumnAt, wakeStatue } from '../core/statue';
import { NO_UPGRADES, UPGRADE_IDS, upgradeSteps, type Upgrades } from '../core/workshop';
import type { ResearchId } from '../core/research';
import { replayBossFight, seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 10;

const SHIELDLESS: BotStyle = { name: 'sin escudos', shields: 'never', columns: 3, cannons: 2 };
const SHIELDED: BotStyle = { name: 'con escudos', shields: 'always', columns: 3, cannons: 2 };
/** Con escudos y disparadoras de 3 canones: lo que pide el brote 2 sin mejoras compradas (T-035). */
const SHIELDED_STRONG: BotStyle = { name: 'con escudos y 3 canones', shields: 'always', columns: 3, cannons: 3 };
/** Sin escudos, pero con disparadoras de 3 canones: mas fuego en el carril del jefe para tumbarlo antes. */
const SHIELDLESS_STRONG: BotStyle = { name: 'sin escudos y con 3 canones', shields: 'never', columns: 3, cannons: 3 };
/** Llega al jefe sin escudos y solo siembra muros cuando anuncia el poema entero (caso limite de la task). */
const LATE: BotStyle = { name: 'escudos solo al oir el poema', shields: 'poem', columns: 3, cannons: 2 };

const minutes = (ms: number) => Math.round((ms / 60_000) * 10) / 10;
const percent = (part: number | null) => (part === null ? '-' : `${Math.round(part * 100)} %`);

function play(outbreak: OutbreakId, style: BotStyle, baseLevel = 1, upgrades: Upgrades = NO_UPGRADES, research: readonly ResearchId[] = []): SimResult[] {
  return Array.from({ length: RUNS }, (_, i) => simulate(outbreak, style, 1000 + i, baseLevel, upgrades, research));
}

function report(outbreak: OutbreakId, style: BotStyle, results: readonly SimResult[], baseLevel = 1): void {
  const wins = results.filter((r) => r.outcome === 'won').length;
  const fights = results.flatMap((r) => (r.bossFightMs === null ? [] : [r.bossFightMs]));
  const average = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const rounds = Math.max(...results.map((r) => r.attackMs.length));
  const perRound = Array.from({ length: rounds }, (_, i) => Math.round(average(results.flatMap((r) => (r.attackMs[i] === undefined ? [] : [r.attackMs[i]]))) / 1000));
  console.log(
    `\n${outbreak} · bot ${style.name}${baseLevel > 1 ? ` · nivel base ${baseLevel}` : ''}: ${wins} de ${results.length} ganadas · ` +
      `${minutes(average(results.map((r) => r.timeMs)))} min de media · combate final ${Math.round(average(fights) / 1000)} s de media · ` +
      `ataque de cada ronda superada (s): ${perRound.join(', ')}`,
  );
  console.table(
    results.map((r) => ({
      resultado: r.outcome,
      ronda: r.round,
      vidas: r.lives,
      minutos: minutes(r.timeMs),
      jefe_s: r.bossFightMs === null ? '-' : Math.round(r.bossFightMs / 1000),
      // T-056: si cruzo el jefe y lo que aplasto la estatua de Michelangelo; T-061: las rondas que acabo tumbandola y lo que pago.
      ...(outbreak === 'michelangelo' || outbreak === 'melissa' ? { cruzo_el_jefe: r.bossEscaped, aplastadas: r.crushed, tumbadas: r.toppled, premio: r.toppleCoins } : {}),
      // T-065: la vida que le quedaba a Melissa al acabar su pelea.
      ...(outbreak === 'melissa' ? { vida_jefe: percent(r.bossHpLeft) } : {}),
    })),
  );
}

/** El objetivo de Carmine para el brote 2 (0.30.10): una media de 4 de cada 10, con margen porque son pocas partidas. */
function expectAboutFour(results: readonly SimResult[]): void {
  const wins = results.filter((r) => r.outcome === 'won').length;
  expect(wins).toBeGreaterThanOrEqual(RUNS * 0.2);
  expect(wins).toBeLessThanOrEqual(RUNS * 0.7);
}

describe('brote 2: Elk Cloner (T-026)', () => {
  it('sin escudos se pierde casi siempre', () => {
    const results = play('elkCloner', SHIELDLESS);
    report('elkCloner', SHIELDLESS, results);
    expect(results.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
  });

  it('sin escudos, ni con mas canones se gana: el poema acaba con el tablero antes', () => {
    const results = play('elkCloner', SHIELDLESS_STRONG);
    report('elkCloner', SHIELDLESS_STRONG, results);
    expect(results.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
  });

  it('con escudos bien puestos y disparadoras de 3 canones se gana unas 4 de 10 (0.30.10)', () => {
    const results = play('elkCloner', SHIELDED_STRONG);
    report('elkCloner', SHIELDED_STRONG, results);
    expectAboutFour(results);
  });

  it('con escudos y 2 canones hace falta nivel base (T-035): sin el se pierde, con el 3 se gana unas 4 de 10 (0.30.10)', () => {
    const bare = play('elkCloner', SHIELDED);
    report('elkCloner', SHIELDED, bare);
    expect(bare.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    const bought = play('elkCloner', SHIELDED, 3);
    report('elkCloner', SHIELDED, bought, 3);
    expectAboutFour(bought);
  });

  it('llegando sin escudos, el aviso del poema da tiempo a reaccionar (se anota, no se exige)', () => {
    const results = play('elkCloner', LATE);
    report('elkCloner', LATE, results);
    // T-035: con 2 canones y sin mejoras, a veces ni llega al jefe (cae en la ronda 7).
    expect(results.every((r) => r.round >= 7)).toBe(true);
  });
});

describe('brote 1: Creeper (referencia)', () => {
  it('el mismo bot lo gana', () => {
    const results = play(FIRST_OUTBREAK, SHIELDLESS);
    report(FIRST_OUTBREAK, SHIELDLESS, results);
    expect(results.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
  });
});

/**
 * Nivel base (T-023): el brote 1 con las disparadoras naciendo en el nivel 1 (sin comprar nada) y en el 5 (todo comprado,
 * al tope del brote). Con el 1 se tiene que seguir ganando: ningun jefe cuenta con la mejora. Lo que da esta en
 * `docs/specs/01-mecanicas.md` ("Nivel base").
 */
describe('brote 1 con nivel base (T-023)', () => {
  for (const baseLevel of [1, 3, 5]) {
    it(`con nivel base ${baseLevel} se gana`, () => {
      const results = play(FIRST_OUTBREAK, SHIELDLESS, baseLevel);
      report(FIRST_OUTBREAK, SHIELDLESS, results, baseLevel);
      expect(results.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
    });
  }
});

/**
 * Brote 3: Brain (T-039). Lo que pide la task: sin escudos ni minas se pierde casi siempre; con escudos se gana la mayoria;
 * solo con minas y hielo contra Brain (sin escudo en su carril), se puede, pero cuesta (BR-05). Desde T-039 el bot sabe
 * jugar contra lo que salta y lo que llega oculto (`door`, `mines` y los muros de `bot.ts`). Lo que da esta en
 * `docs/specs/06-brote-3-brain.md`.
 */
const DOORS_STRONG: BotStyle = { name: 'con disparadoras con escudo y 3 canones', shields: 'always', columns: 3, cannons: 3, door: 'shooter' };
const MINES_STRONG: BotStyle = { name: 'solo minas contra Brain y 3 canones', shields: 'always', columns: 3, cannons: 3, mines: true };

describe('brote 3: Brain (T-039; vida +50 % en 0.15.1)', () => {
  it('sin escudos ni minas se pierde casi siempre, tambien con 3 canones', () => {
    for (const style of [SHIELDLESS, SHIELDLESS_STRONG]) {
      const results = play('brain', style);
      report('brain', style, results);
      expect(results.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    }
  });

  it('sin mejoras casi no se le gana; con muros, 3 canones y nivel base 3, la mayoria', () => {
    const bare = play('brain', SHIELDED_STRONG);
    report('brain', SHIELDED_STRONG, bare);
    expect(bare.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    const bought = play('brain', SHIELDED_STRONG, 3);
    report('brain', SHIELDED_STRONG, bought, 3);
    expect(bought.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
  });

  it('con disparadoras con escudo como puerta y nivel base 3, tambien la mayoria', () => {
    const results = play('brain', DOORS_STRONG, 3);
    report('brain', DOORS_STRONG, results, 3);
    expect(results.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
  });

  it('con escudos y 2 canones hace falta el nivel base 5', () => {
    const three = play('brain', SHIELDED, 3);
    report('brain', SHIELDED, three, 3);
    expect(three.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    const five = play('brain', SHIELDED, 5);
    report('brain', SHIELDED, five, 5);
    expect(five.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
  });

  it('sin escudo en su carril, solo con minas (BR-05): hace falta el nivel base 5', () => {
    const three = play('brain', MINES_STRONG, 3);
    report('brain', MINES_STRONG, three, 3);
    const five = play('brain', MINES_STRONG, 5);
    report('brain', MINES_STRONG, five, 5);
    expect(five.filter((r) => r.outcome === 'won').length).toBeGreaterThan(0);
  });
});

/**
 * Brote 4: Morris (T-042). Lo que pide la task: un bot que solo pone muros pierde; uno que usa dano en area gana segun MR-11
 * (Carmine, 23 nov 2026: unas 5 de 10 sin mejoras del Vivero). Desde T-051 (RT-07, Carmine, 28 nov 2026), con la curacion de
 * Morris al salir de la tierra, sin mejoras no le gana y con nivel base 3 si. El de area es el de muros con 3 canones
 * que, ademas, siembra minas de fuego donde pillan a 5 enemigos o mas (`area` en `bot.ts`), tambien antes de montar sus
 * columnas. Ninguno usa inventos (las rondas se equilibran sin ellos). Lo que da esta en `docs/specs/07-brote-4-morris.md`.
 */
const AREA_STRONG: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };
const AREA: BotStyle = { name: 'con area y 2 canones', shields: 'always', columns: 3, cannons: 2, area: 5, areaEarly: true };

describe('brote 4: Morris (T-042)', () => {
  it('un bot que solo pone muros pierde, tambien con 3 canones', () => {
    for (const style of [SHIELDED, SHIELDED_STRONG]) {
      const results = play('morris', style);
      report('morris', style, results);
      expect(results.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    }
  });

  it('uno que usa area no le gana sin mejoras y con nivel base 3 si (MR-11, T-051: RT-07)', () => {
    const results = play('morris', AREA_STRONG);
    report('morris', AREA_STRONG, results);
    expect(results.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    const upgraded = play('morris', AREA_STRONG, 3);
    expect(upgraded.filter((r) => r.outcome === 'won').length).toBeGreaterThanOrEqual(RUNS * 0.5);
  });

  it('con nivel base 3 y 5 (se anota): el de area gana mas; el de muros, algo', () => {
    for (const baseLevel of [3, 5]) {
      for (const style of [SHIELDED_STRONG, AREA_STRONG, AREA]) {
        const results = play('morris', style, baseLevel);
        report('morris', style, results, baseLevel);
      }
    }
  });
});

/**
 * Brote 5: Michelangelo (T-056). Lo que pide la task: un bot que no mira donde salta la estatua pierde mas plantas; uno que
 * arranca lo que hay en la casilla marcada, menos. Se mide con nivel base 1, 3 y 5 y se anota (no se exige ganar: con las
 * tropas desde el nivel 4, MI-11, los bots no ganan ninguna; lo que da esta en `docs/specs/08-brote-5-michelangelo.md`). Y el
 * combate final por separado: con la estatua despierta donde despierta (la columna 4 desde T-061), dos disparadoras de 3 canones
 * y nivel 5 pegadas a la salida, de fuego y de hielo, la tumban; con dos normales se anota lo que pasa.
 */
const STATUE_BLIND: BotStyle = { ...AREA_STRONG, name: 'con area y 3 canones, sin mirar la estatua' };
const STATUE_DODGE: BotStyle = { ...AREA_STRONG, name: 'con area y 3 canones, arrancando lo de la casilla marcada', statue: 'dodge' };
const STATUE_DOORS: BotStyle = { ...DOORS_STRONG, name: 'con disparadoras con escudo, arrancando lo de la casilla marcada', statue: 'dodge' };

describe('brote 5: Michelangelo (T-056)', () => {
  it('el que mira donde salta la estatua pierde menos plantas aplastadas que el que no', () => {
    let blind = 0;
    let dodge = 0;
    for (const baseLevel of [1, 3, 5]) {
      const blindRuns = play('michelangelo', STATUE_BLIND, baseLevel);
      const dodgeRuns = play('michelangelo', STATUE_DODGE, baseLevel);
      report('michelangelo', STATUE_BLIND, blindRuns, baseLevel);
      report('michelangelo', STATUE_DODGE, dodgeRuns, baseLevel);
      blind += blindRuns.reduce((sum, r) => sum + r.crushed, 0);
      dodge += dodgeRuns.reduce((sum, r) => sum + r.crushed, 0);
    }
    console.log(`\nmichelangelo · plantas aplastadas por la estatua: ${blind} sin mirar, ${dodge} mirando`);
    expect(dodge).toBeLessThan(blind);
  });

  it('con disparadoras con escudo como puerta (se anota)', () => {
    for (const baseLevel of [3, 5]) report('michelangelo', STATUE_DOORS, play('michelangelo', STATUE_DOORS, baseLevel), baseLevel);
  });

  it('el combate final: con cuatro columnas delante (T-061) la tumban dos de nivel 5, y con hielo y fuego, antes', () => {
    const level5 = (element: 'fire' | 'ice' | null) => createPlant({ ...createShooter(5), cannons: 3, element });
    const duel = (front: Plant, back: Plant) => {
      let state = wakeStatue(landStatue(createMatch(0, 4, 'michelangelo'), { lane: 2, col: statueColumnAt('michelangelo', roundCount('michelangelo') - 1) }).state).state;
      state = { ...state, round: { ...state.round, phase: 'attack' }, plants: state.plants.map((row, lane) => (lane === 2 ? row.map((sown, col) => (col === 0 ? front : col === 1 ? back : sown)) : row)) };
      let ms = 0;
      while (ms < 300_000 && findStatue(state) && state.lives > 0) {
        state = stepCombat(state, 50).state;
        ms += 50;
      }
      return { fell: state.lives > 0 && !findStatue(state), seconds: Math.round(ms / 1000) };
    };
    const plain = duel(level5(null), level5(null));
    const prepared = duel(level5('ice'), level5('fire'));
    console.log(`\nmichelangelo · combate final: dos normales, ${plain.fell ? 'cae' : 'cruza'} en ${plain.seconds} s; hielo y fuego, ${prepared.fell ? 'cae' : 'cruza'} en ${prepared.seconds} s`);
    expect(plain.fell).toBe(true);
    expect(prepared.fell).toBe(true);
    expect(prepared.seconds).toBeLessThan(plain.seconds);
  });
});

/**
 * La ballesta (T-064): los brotes 1 a 5 con y sin ella, cada uno con su bot de referencia, como al rejugarlos con el brote 6
 * vencido (regla 15). Se anota, no se exige: lo que mira la task es que no sea "tocha" (si los brotes 2 y 4 se acortan mucho,
 * se baja el tercio o el tope, BA-01) y que la estatua del brote 5 pierda parte de su fuerza. Lo que da esta en
 * `docs/specs/09-brote-6-melissa.md` ("La ballesta").
 */
describe('la ballesta en los brotes 1 a 5 (T-064)', () => {
  const REFERENCE: ReadonlyArray<readonly [OutbreakId, BotStyle, number]> = [
    [FIRST_OUTBREAK, SHIELDLESS, 1],
    ['elkCloner', SHIELDED_STRONG, 1],
    ['brain', SHIELDED_STRONG, 3],
    ['morris', AREA_STRONG, 3],
    ['michelangelo', STATUE_DODGE, 3],
  ];
  for (const [outbreak, style, baseLevel] of REFERENCE) {
    it(`${outbreak}: con y sin ballestas (se anota)`, () => {
      const armed: BotStyle = { ...style, name: `${style.name}, con ballestas`, crossbows: true };
      const without = play(outbreak, style, baseLevel);
      const withCrossbows = play(outbreak, armed, baseLevel);
      report(outbreak, style, without, baseLevel);
      report(outbreak, armed, withCrossbows, baseLevel);
      const wins = (results: readonly SimResult[]) => results.filter((r) => r.outcome === 'won').length;
      const time = (results: readonly SimResult[]) => minutes(results.reduce((sum, r) => sum + r.timeMs, 0) / results.length);
      console.log(
        `\n${outbreak} · ballesta: sin ella ${wins(without)} de ${RUNS} en ${time(without)} min; con ella ${wins(withCrossbows)} de ${RUNS} en ${time(withCrossbows)} min`,
      );
      expect(withCrossbows).toHaveLength(RUNS);
    });
  }
});

/**
 * Brote 6: Melissa (T-065). El bot del brote 5 que esquiva la casilla marcada (y, en la pelea, la sombra de Melissa) juega el
 * brote con y sin ballestas, con nivel base 1, 3 y 5, y se anota en `docs/specs/09-brote-6-melissa.md` ("Simulación (T-065)").
 * Las partidas perdidas por mala suerte con los vuelos al azar: cada combate final perdido se repite `LUCK_RUNS` veces desde que
 * empezo, con el mismo tablero, las mismas tropas y otros dados del combate (`replayBossFight`); si gana la mitad o mas, se perdio
 * por mala suerte. Y la pelea a saltos sola, sin tropas, contra tableros llenos, desiguales y cortos de nivel 1, 3 y 5 (el tope de
 * ahora): cuanto decide el azar de los vuelos. Con todo eso, Carmine decide B6-05 (el tope de nivel de las plantas).
 */
const LUCK_RUNS = 10;
const MELISSA_BOT: BotStyle = { ...STATUE_DODGE, name: 'con area y 3 canones, esquivando su casilla y su sombra' };

/** Cuantos combates finales perdidos de `results` se perdieron por mala suerte con los vuelos, y la tabla de cada uno. */
function luck(style: BotStyle, results: readonly SimResult[], baseLevel: number): void {
  const reached = results.filter((r) => r.bossState !== null);
  const lost = reached.filter((r) => r.outcome !== 'won');
  let unlucky = 0;
  const rows = lost.map((r) => {
    const replays = Array.from({ length: LUCK_RUNS }, (_, k) => replayBossFight(r, style, 5000 + k)).filter((x): x is SimResult => x !== null);
    const wins = replays.filter((x) => x.outcome === 'won').length;
    if (wins * 2 >= replays.length) unlucky++;
    return { cruzo_el_jefe: r.bossEscaped, vidas: r.lives, vida_jefe: percent(r.bossHpLeft), repeticiones_ganadas: `${wins} de ${replays.length}` };
  });
  console.log(
    `\nmelissa · ${style.name} · nivel base ${baseLevel}: llegan al combate final ${reached.length} de ${results.length}; lo pierden ${lost.length}, ` +
      `por mala suerte con los vuelos ${unlucky} (ganan la mitad o mas de ${LUCK_RUNS} repeticiones con otros dados)`,
  );
  if (rows.length) console.table(rows);
}

/**
 * La pelea a saltos sola (ML-10): Melissa despierta donde despierta (`statueColumnAt`), sin escolta ni envio, contra disparadoras
 * de 3 canones de nivel `level`: en cada carril, las columnas que diga `columns` (fuego en la primera y hielo en la segunda, como
 * el bot). Lo unico al azar son sus vuelos, asi que con un tablero desigual se ve cuanto decide en que carriles cae.
 */
function hopDuel(level: number, columns: readonly number[], seed: number): { fell: boolean; seconds: number } {
  const shooter = (col: number) => createPlant({ ...createShooter(level), cannons: 3, element: col === 0 ? 'fire' : col === 1 ? 'ice' : null });
  const last = roundCount('melissa') - 1;
  let state = wakeStatue(landStatue(createMatch(0, last, 'melissa'), { lane: 2, col: statueColumnAt('melissa', last) }).state).state;
  state = { ...state, round: { ...state.round, phase: 'attack' }, plants: state.plants.map((row, lane) => row.map((sown, col) => (col < columns[lane] ? shooter(col) : sown))) };
  const random = seeded(seed);
  let ms = 0;
  let escaped = false;
  while (ms < 300_000 && findStatue(state) && !escaped) {
    const step = stepCombat(state, 50, random);
    state = step.state;
    escaped = step.events.some((event) => event.type === 'enemyEscaped' && event.kind === 'melissa');
    ms += 50;
  }
  return { fell: !escaped && !findStatue(state), seconds: Math.round(ms / 1000) };
}

/** Tableros de la pelea sola: columnas de disparadoras de cada carril. */
const DUEL_BOARDS: ReadonlyArray<readonly [string, readonly number[]]> = [
  ['lleno (tres columnas en cada carril)', [3, 3, 3, 3, 3]],
  ['desigual (tres columnas en los carriles 1, 3 y 5 y una en el 2 y el 4)', [3, 1, 3, 1, 3]],
  ['corto (una columna en cada carril)', [1, 1, 1, 1, 1]],
];

describe('brote 6: Melissa (T-065)', () => {
  for (const crossbows of [false, true]) {
    it(`${crossbows ? 'con' : 'sin'} ballestas, con nivel base 1, 3 y 5 (se anota), y las perdidas por mala suerte con los vuelos`, () => {
      const style: BotStyle = crossbows ? { ...MELISSA_BOT, name: `${MELISSA_BOT.name}, con ballestas`, crossbows: true } : MELISSA_BOT;
      for (const baseLevel of [1, 3, 5]) {
        const results = play('melissa', style, baseLevel);
        report('melissa', style, results, baseLevel);
        luck(style, results, baseLevel);
        expect(results).toHaveLength(RUNS);
      }
    });
  }

  it('la pelea a saltos sola, con tableros de nivel 1, 3 y 5 (se anota): cuanto decide el azar de los vuelos', () => {
    const DUELS = 30;
    for (const [name, columns] of DUEL_BOARDS) {
      const wins: number[] = [];
      for (const level of [1, 3, 5]) {
        const duels = Array.from({ length: DUELS }, (_, i) => hopDuel(level, columns, 9000 + i));
        const fell = duels.filter((duel) => duel.fell);
        wins.push(fell.length);
        const seconds = fell.length ? Math.round(fell.reduce((sum, duel) => sum + duel.seconds, 0) / fell.length) : 0;
        console.log(`\nmelissa · pelea a saltos sola, tablero ${name} de nivel ${level}: cae en ${fell.length} de ${DUELS} (en ${seconds} s de media), se escapa en ${DUELS - fell.length}`);
      }
      expect(wins[wins.length - 1], name).toBeGreaterThanOrEqual(wins[0]);
    }
  });
});

/**
 * El Taller de Ada (T-073): cada brote con ballestas y su bot de referencia (los del brote 6 vencido, regla 15, y el de
 * Melissa con nivel base 3), sin mejoras, con la cuerda y el virote en el paso 3 y con las dos al maximo. Se anota, no se
 * exige: lo que mira la task es cuanto acorta cada brote. Lo que da esta en `docs/specs/10-taller-y-refugio.md`
 * ("Simulación (T-073)").
 */
describe('el Taller de Ada en los brotes 1 a 6 (T-073)', () => {
  const ARMED: ReadonlyArray<readonly [OutbreakId, BotStyle, number]> = [
    [FIRST_OUTBREAK, SHIELDLESS, 1],
    ['elkCloner', SHIELDED_STRONG, 1],
    ['brain', SHIELDED_STRONG, 3],
    ['morris', AREA_STRONG, 3],
    ['michelangelo', STATUE_DODGE, 3],
    ['melissa', MELISSA_BOT, 3],
  ];
  const STEPS: ReadonlyArray<readonly [string, Upgrades]> = [
    ['sin mejoras', NO_UPGRADES],
    ['cuerda y virote en el paso 3', { cord: 3, bolt: 3 }],
    ['las dos al maximo', { cord: 5, bolt: 5 }],
  ];
  for (const [outbreak, style, baseLevel] of ARMED) {
    it(`${outbreak}: con ballestas, sin mejoras, en el paso 3 y al maximo (se anota)`, () => {
      const armed: BotStyle = { ...style, name: `${style.name}, con ballestas`, crossbows: true };
      const lines = STEPS.map(([name, upgrades]) => {
        const results = play(outbreak, armed, baseLevel, upgrades);
        const wins = results.filter((r) => r.outcome === 'won').length;
        const time = minutes(results.reduce((sum, r) => sum + r.timeMs, 0) / results.length);
        const fights = results.flatMap((r) => (r.bossFightMs === null ? [] : [r.bossFightMs]));
        const fight = fights.length ? Math.round(fights.reduce((a, b) => a + b, 0) / fights.length / 1000) : 0;
        const lives = Math.round((results.reduce((sum, r) => sum + r.lives, 0) / results.length) * 10) / 10;
        return `${name}: ${wins} de ${RUNS} en ${time} min (combate final ${fight} s, ${lives} vidas de media)`;
      });
      console.log(`\n${outbreak} · Taller · bot ${armed.name} · nivel base ${baseLevel}: ${lines.join('; ')}`);
      expect(lines).toHaveLength(STEPS.length);
    });
  }
});

/**
 * Brote 7: Chernobyl, el Brick (T-079). Se midio sin jefe; desde T-080 la ronda 8 trae a Chernobyl y su guardia, y lo de abajo
 * la cuenta con el. Lo que pide la task: con y sin ballestas, con nivel base 1, 3 y 5, la duracion de
 * cada ronda y las victorias, y que ninguna ronda pase de 4 minutos. El bot es el del brote 4 (area, muros y 3 canones) y, como
 * todos, responde a cada columna con la ballesta o con fuego (`columnAnswer`). Lo que da esta en
 * `docs/specs/11-brote-7-chernobyl.md` ("Simulación (T-079)").
 */
const CHERNOBYL_BOT: BotStyle = { ...AREA_STRONG, name: 'con area y 3 canones' };
/** Lo mas que puede durar el ataque de una ronda del brote 7 (T-079): 4 minutos. */
const LONGEST_ROUND_MS = 4 * 60_000;

/**
 * Un Brick de nivel `level` contra un carril armado (T-079, "Objetivo final" de la task): sale del agujero y camina hacia lo
 * sembrado. Devuelve los segundos desde que pisa el cesped hasta que cae, o null si llega a morder la primera columna en 5
 * minutos sin caer.
 */
function brickDuel(level: number, plants: ReadonlyArray<readonly [number, Plant | 'crossbow']>): number | null {
  let state = createMatch(0, 0, 'chernobyl');
  state = { ...state, round: { ...state.round, phase: 'attack' }, enemies: [] };
  state = spawnEnemy(state, 'brick', 2, 9.75, undefined, 1, level);
  const row = state.plants[2].map((sown, col) => {
    const piece = plants.find(([c]) => c === col)?.[1];
    return piece === undefined ? sown : piece === 'crossbow' ? createCrossbow() : piece;
  });
  state = { ...state, plants: state.plants.map((old, lane) => (lane === 2 ? row : old)) };
  let ms = 0;
  let lawnAt: number | null = null;
  while (ms < 300_000 && state.enemies.length > 0) {
    state = stepCombat(state, 50, () => 0.5).state;
    ms += 50;
    if (lawnAt === null && state.enemies.some((e) => e.x - 0.5 <= 9)) lawnAt = ms;
  }
  return state.enemies.length === 0 && lawnAt !== null ? Math.round((ms - lawnAt) / 1000) : null;
}

describe('brote 7: Chernobyl, el Brick (T-079)', () => {
  for (const crossbows of [false, true]) {
    it(`${crossbows ? 'con' : 'sin'} ballestas, con nivel base 1, 3 y 5 (se anota): ninguna ronda pasa de 4 minutos`, () => {
      const style: BotStyle = crossbows ? { ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, con ballestas`, crossbows: true } : CHERNOBYL_BOT;
      for (const baseLevel of [1, 3, 5]) {
        const results = play('chernobyl', style, baseLevel);
        report('chernobyl', style, results, baseLevel);
        const longest = Math.max(...results.flatMap((r) => r.attackMs));
        console.log(`chernobyl · ${style.name} · nivel base ${baseLevel}: la ronda mas larga, ${Math.round(longest / 1000)} s`);
        expect(longest).toBeLessThanOrEqual(LONGEST_ROUND_MS);
      }
    });
  }

  it('un Brick de nivel 4 contra una disparadora de nivel 5 y 3 canones, con fuego, con una ballesta y con las dos (se anota)', () => {
    const shooter = (element: 'fire' | null) => createPlant({ ...createShooter(5), cannons: 3, element });
    const boards: ReadonlyArray<readonly [string, ReadonlyArray<readonly [number, Plant | 'crossbow']>]> = [
      ['una disparadora', [[0, shooter(null)]]],
      ['una disparadora de fuego', [[0, shooter('fire')]]],
      ['una disparadora y una ballesta detras', [[1, shooter(null)], [0, 'crossbow']]],
      ['una disparadora de fuego y una ballesta detras', [[1, shooter('fire')], [0, 'crossbow']]],
    ];
    const seconds = boards.map(([name, plants]) => {
      const time = brickDuel(4, plants);
      console.log(`\nchernobyl · un Brick de nivel 4 contra ${name}: ${time === null ? 'llega a morder sin caer' : `cae en ${time} s`}`);
      return time ?? Infinity;
    });
    expect(seconds[2]).toBeLessThan(seconds[0]);
    expect(seconds[1]).toBeLessThan(seconds[0]);
  });

  it('con la investigacion `level10` (T-083): las disparadoras suben hasta el 10; nivel base 5 a 8 y 10 (se anota)', () => {
    for (const crossbows of [false, true]) {
      const style: BotStyle = crossbows ? { ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, con ballestas, tope 10`, crossbows: true } : { ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, tope 10` };
      for (const baseLevel of [5, 6, 7, 8, 10]) {
        const results = play('chernobyl', style, baseLevel, NO_UPGRADES, ['level10']);
        report('chernobyl', style, results, baseLevel);
        const longest = Math.max(...results.flatMap((r) => r.attackMs));
        console.log(`chernobyl · ${style.name} · nivel base ${baseLevel}: la ronda mas larga, ${Math.round(longest / 1000)} s`);
        expect(longest).toBeLessThanOrEqual(LONGEST_ROUND_MS);
      }
    }
  });
});

/**
 * Brote 7 con su jefe, Chernobyl, el Fundidor (T-080). Lo que pide la task: el bot del brote 7 con y sin ballestas, con nivel
 * base 6, 8 y 10 y la investigacion `level10` (T-083), y con la ballesta sin mejorar y mejorada del todo (T-073). De cada caso,
 * las ganadas, lo que dura la partida y la pelea con el (desde que sale hasta que cae o se pierde), las casillas que funde de
 * media, en cuantas partidas su rastro cruza toda la defensa y si las perdidas caen en la pelea final o antes. Se anota, no se
 * exige: si con nivel base 6 casi nunca se gana, se le avisa a Carmine antes de tocar nada; si el rastro cruza toda la defensa
 * en mas de 1 de cada 10 partidas, cambia de carril menos veces; si la pelea pasa de 3 minutos y aburre, menos vida. El bot
 * arranca o deja fundir lo de la casilla que brilla segun le convenga (`smelterBot.ts`). Sin ballestas, las mejoras del Taller
 * no cambian nada: se juega una vez. Lo que da esta en `docs/specs/11-brote-7-chernobyl.md` ("Simulación (T-080)").
 */
const ALL_UPGRADES: Upgrades = Object.fromEntries(UPGRADE_IDS.map((id) => [id, upgradeSteps(id)]));
/** Lo que puede durar la pelea con Chernobyl antes de aburrir (riesgo "pelea eterna" de T-080): 3 minutos. */
const LONG_FIGHT_MS = 3 * 60_000;

/**
 * ¿Cruza su rastro toda la defensa? Si su fila llega al final del jardin: su escoria llega a la columna 0, o sale de el el
 * jefe o un Brick de su guardia (que va hasta casilla y media por delante). Entonces ha pasado por todas las columnas en las que
 * el bot tiene algo: sus disparadoras, la de fusionar, la de los muros y la de la ballesta.
 */
function crossesDefense(r: SimResult): boolean {
  return r.bossEscaped || r.guardEscaped || r.slag.some((cell) => cell.col === 0);
}

/** La linea y la tabla de la pelea con Chernobyl de `results` (T-080). */
function smelterReport(style: BotStyle, results: readonly SimResult[], baseLevel: number): void {
  const average = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const tenth = (n: number) => Math.round(n * 10) / 10;
  const reached = results.filter((r) => r.bossOnBoardMs !== null);
  const fights = reached.map((r) => r.bossOnBoardMs as number);
  const wins = results.filter((r) => r.outcome === 'won').length;
  const lostFinal = results.filter((r) => r.outcome !== 'won' && r.round === roundCount('chernobyl')).length;
  const lostBefore = results.filter((r) => r.outcome !== 'won' && r.round < roundCount('chernobyl')).length;
  console.log(
    `\nchernobyl · T-080 · ${style.name} · nivel base ${baseLevel}: ${wins} de ${results.length} ganadas · ` +
      `${minutes(average(results.map((r) => r.timeMs)))} min de media · llegan al jefe ${reached.length} · ` +
      `pelea con el ${Math.round(average(fights) / 1000)} s de media (la mas larga ${Math.round(Math.max(0, ...fights) / 1000)} s; ` +
      `${fights.filter((ms) => ms > LONG_FIGHT_MS).length} pasan de 3 min) · ${tenth(average(reached.map((r) => r.slag.length)))} casillas fundidas de media · ` +
      `cruza toda la defensa en ${reached.filter(crossesDefense).length} · perdidas en la pelea final ${lostFinal}, antes ${lostBefore} · ` +
      `de media, arranca ${tenth(average(reached.map((r) => r.glowCleared)))}, la fila se para ${tenth(average(reached.map((r) => r.melted)))} veces ` +
      `y se pierden sin pararse ${tenth(average(reached.map((r) => r.lostInSlag)))}`,
  );
  console.table(
    results.map((r) => ({
      resultado: r.outcome,
      ronda: r.round,
      vidas: r.lives,
      minutos: minutes(r.timeMs),
      jefe_s: r.bossOnBoardMs === null ? '-' : Math.round(r.bossOnBoardMs / 1000),
      vida_jefe: percent(r.bossHpLeft),
      fundidas: r.slag.length,
      hasta_columna: r.slag.length ? Math.min(...r.slag.map((cell) => cell.col)) : '-',
      carriles: new Set(r.slag.map((cell) => cell.lane)).size,
      cruza: crossesDefense(r),
      arrancadas: r.glowCleared,
      se_para: r.melted,
      sin_pararse: r.lostInSlag,
    })),
  );
}

describe('brote 7: Chernobyl, el Fundidor (T-080)', () => {
  const CASES: ReadonlyArray<readonly [BotStyle, Upgrades]> = [
    [{ ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, tope 10` }, NO_UPGRADES],
    [{ ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, con ballestas sin mejorar, tope 10`, crossbows: true }, NO_UPGRADES],
    [{ ...CHERNOBYL_BOT, name: `${CHERNOBYL_BOT.name}, con ballestas al maximo, tope 10`, crossbows: true }, ALL_UPGRADES],
  ];
  for (const [style, upgrades] of CASES) {
    it(`${style.name}: con nivel base 6, 8 y 10 (se anota)`, () => {
      for (const baseLevel of [6, 8, 10]) {
        const results = play('chernobyl', style, baseLevel, upgrades, ['level10']);
        smelterReport(style, results, baseLevel);
        expect(results).toHaveLength(RUNS);
      }
    });
  }
});

/**
 * Los ingenios de Ada en los brotes 1 a 7 (T-081): el bot de referencia de cada brote, sin y con la rueda dentada y los
 * abrojos (`deviceBot.ts`). Sin ellos, todo da lo mismo que antes: la partida no los trae. Lo que da esta en
 * `docs/specs/10-taller-y-refugio.md` ("Simulación (T-081)").
 */
describe('los ingenios de Ada en los brotes 1 a 7 (T-081)', () => {
  const REFERENCE: ReadonlyArray<readonly [OutbreakId, BotStyle, number]> = [
    [FIRST_OUTBREAK, SHIELDLESS, 1],
    ['elkCloner', SHIELDED_STRONG, 1],
    ['brain', SHIELDED_STRONG, 3],
    ['morris', AREA_STRONG, 3],
    ['michelangelo', STATUE_DODGE, 3],
    ['melissa', MELISSA_BOT, 3],
    ['chernobyl', CHERNOBYL_BOT, 5],
  ];
  for (const [outbreak, style, baseLevel] of REFERENCE) {
    it(`${outbreak}: sin y con ingenios (se anota)`, () => {
      const withDevices: BotStyle = { ...style, name: `${style.name}, con ingenios`, devices: true };
      const summary = (results: readonly SimResult[]) => {
        const wins = results.filter((r) => r.outcome === 'won').length;
        const time = minutes(results.reduce((sum, r) => sum + r.timeMs, 0) / results.length);
        const fights = results.flatMap((r) => (r.bossFightMs === null ? [] : [r.bossFightMs]));
        const fight = fights.length ? Math.round(fights.reduce((a, b) => a + b, 0) / fights.length / 1000) : 0;
        const lives = Math.round((results.reduce((sum, r) => sum + r.lives, 0) / results.length) * 10) / 10;
        return `${wins} de ${RUNS} en ${time} min (combate final ${fight} s, ${lives} vidas de media)`;
      };
      const without = play(outbreak, style, baseLevel);
      const devices = play(outbreak, withDevices, baseLevel);
      console.log(`\n${outbreak} · ingenios · bot ${style.name} · nivel base ${baseLevel}: sin ellos ${summary(without)}; con ellos ${summary(devices)}`);
      expect(devices).toHaveLength(RUNS);
    });
  }
});

/**
 * Brote 8: Code Red, la marea, todavia sin jefe (T-087). Lo que pide la task: el bot del brote 7 con nivel base 4, 5, 6 y 8 (los
 * dos ultimos, con la investigacion `level10`), y de cada ronda, cuanto tiempo esta encendida la sobrecarga y lo mas llena que se
 * ve la barra. Su guion no tiene nada al azar, asi que cada partida lo mueve un poco (`shuffledTide`), como en la simulacion del
 * borrador. Se anota, no se exige ganar. Lo que da esta en `docs/specs/12-brote-8-code-red.md` ("Simulación (T-087)").
 */
const TIDE_RUNS = 20;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const TIDE_JITTER_MS = 1_000;

/** Juega con el guion del brote 8 movido: los carriles en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffledTide<T>(seed: number, run: () => T): T {
  const script = outbreakScript('codeRed') as { rounds: OutbreakScript['rounds'] };
  const { rounds } = script;
  const random = seeded(seed);
  const mirror = random() < 0.5;
  script.rounds = rounds.map((round) => ({
    ...round,
    groups: round.groups
      .map((group) => ({ ...group, atMs: Math.max(0, group.atMs + (random() * 2 - 1) * TIDE_JITTER_MS), lanes: mirror ? group.lanes.map((lane) => 4 - lane) : group.lanes }))
      .sort((a, b) => a.atMs - b.atMs),
  }));
  try {
    return run();
  } finally {
    script.rounds = rounds;
  }
}

describe('brote 8: Code Red, la marea (T-087)', () => {
  const TIDE_BOT: BotStyle = { ...AREA_STRONG, name: 'con area y 3 canones' };
  for (const baseLevel of [4, 5, 6, 8]) {
    it(`con nivel base ${baseLevel} (se anota)`, () => {
      const research: readonly ResearchId[] = baseLevel > 5 ? ['level10'] : [];
      const results = Array.from({ length: TIDE_RUNS }, (_, i) => shuffledTide(4000 + i, () => simulate('codeRed', TIDE_BOT, 1000 + i, baseLevel, NO_UPGRADES, research)));
      const wins = results.filter((r) => r.outcome === 'won').length;
      const average = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
      const fell = results.filter((r) => r.outcome !== 'won').map((r) => r.round);
      // Solo las rondas superadas: de la que se pierde no se sabe lo que habria durado.
      const rows = Array.from({ length: roundCount('codeRed') }, (_, i) => {
        const passed = results.filter((r) => r.attackMs[i] !== undefined);
        return {
          ronda: i + 1,
          superada: passed.length,
          cae_ahi: fell.filter((round) => round === i + 1).length,
          ataque_s: Math.round(average(passed.map((r) => r.attackMs[i])) / 1000),
          sobrecarga: percent(average(passed.map((r) => r.overloadMs[i] / r.attackMs[i]))),
          barra_mas_llena: percent(average(results.flatMap((r) => (r.fullest[i] === undefined ? [] : [r.fullest[i]])))),
        };
      });
      console.log(
        `\ncodeRed · bot ${TIDE_BOT.name} · nivel base ${baseLevel}: ${wins} de ${results.length} ganadas · ` +
          `${minutes(average(results.map((r) => r.timeMs)))} min de media · ${Math.round(average(results.map((r) => r.lives)) * 10) / 10} vidas de media`,
      );
      console.table(rows);
      expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
    });
  }
});

/**
 * Hielo contra fuego en el brote 8 (T-088): el mismo bot con las dos columnas de fuego o las dos de hielo, con la inmunidad del
 * brote y sin ella (como si el hielo frenara). Se anota, no se exige ganar. Lo que da esta en `docs/specs/12-brote-8-code-red.md`.
 */
describe('brote 8: hielo contra fuego (T-088)', () => {
  /** Juega con la inmunidad del brote 8 quitada. */
  function withoutImmunity<T>(run: () => T): T {
    const script = outbreakScript('codeRed') as { immuneTo?: OutbreakScript['immuneTo'] };
    const { immuneTo } = script;
    script.immuneTo = [];
    try {
      return run();
    } finally {
      script.immuneTo = immuneTo;
    }
  }
  for (const element of ['fire', 'ice'] as const) {
    for (const immune of [true, false]) {
      for (const baseLevel of [4, 5, 6]) {
        it(`${element}, ${immune ? 'inmunes' : 'sin inmunidad'}, nivel base ${baseLevel} (se anota)`, () => {
          const style: BotStyle = { ...AREA_STRONG, name: `todo ${element}`, elements: [element, element] };
          const research: readonly ResearchId[] = baseLevel > 5 ? ['level10'] : [];
          const all = () =>
            Array.from({ length: TIDE_RUNS }, (_, i) => shuffledTide(4000 + i, () => simulate('codeRed', style, 1000 + i, baseLevel, NO_UPGRADES, research)));
          const results = immune ? all() : withoutImmunity(all);
          const wins = results.filter((r) => r.outcome === 'won').length;
          const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length;
          console.log(
            `codeRed · ${style.name} · ${immune ? 'inmunes' : 'sin inmunidad'} · nivel base ${baseLevel}: ${wins} de ${results.length} ganadas · ` +
              `${Math.round(mean(results.map((r) => r.lives)) * 10) / 10} vidas de media · ronda ${Math.round(mean(results.map((r) => r.round)) * 10) / 10} de media · ${minutes(mean(results.map((r) => r.timeMs)))} min`,
          );
          expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
        });
      }
    }
  }
});
