/**
 * Simulacion de los brotes con bots (T-026): no va con `npm test`, sino con `npm run sim`, porque tarda. Juega cada brote
 * varias veces con cada bot (con azar fijo, asi que repetirla da lo mismo) y saca una tabla. Lo que dio esta en
 * `docs/specs/05-brote-2-elk-cloner.md`. Lo que comprueba es lo que pide la task: sin escudos se pierde el brote 2 casi
 * siempre; usandolos bien, se gana la mayoria. Desde T-035 (curva compuesta y tope 5), usarlos bien es con disparadoras de
 * 3 canones, o con 2 y algo de nivel base comprado.
 */
import { describe, expect, it } from 'vitest';
import { stepCombat } from '../core/combat';
import { createMatch, createPlant, type Plant } from '../core/match';
import { FIRST_OUTBREAK, roundCount, type OutbreakId } from '../core/outbreaks';
import { createShooter } from '../core/plants';
import { findStatue, landStatue, statueColumnAt, wakeStatue } from '../core/statue';
import { simulate, type BotStyle, type SimResult } from './bot';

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

function play(outbreak: OutbreakId, style: BotStyle, baseLevel = 1): SimResult[] {
  return Array.from({ length: RUNS }, (_, i) => simulate(outbreak, style, 1000 + i, baseLevel));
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
      ...(outbreak === 'michelangelo' ? { cruzo_el_jefe: r.bossEscaped, aplastadas: r.crushed, tumbadas: r.toppled, premio: r.toppleCoins } : {}),
    })),
  );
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

  it('con escudos bien puestos y disparadoras de 3 canones se gana la mayoria', () => {
    const results = play('elkCloner', SHIELDED_STRONG);
    report('elkCloner', SHIELDED_STRONG, results);
    expect(results.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
  });

  it('con escudos y 2 canones hace falta nivel base (T-035): sin el se pierde, con el 3 se gana la mayoria', () => {
    const bare = play('elkCloner', SHIELDED);
    report('elkCloner', SHIELDED, bare);
    expect(bare.filter((r) => r.outcome === 'won').length).toBeLessThanOrEqual(RUNS * 0.2);
    const bought = play('elkCloner', SHIELDED, 3);
    report('elkCloner', SHIELDED, bought, 3);
    expect(bought.filter((r) => r.outcome === 'won').length).toBeGreaterThan(RUNS / 2);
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
      let state = wakeStatue(landStatue(createMatch(0, 4, 'michelangelo'), { lane: 2, col: statueColumnAt(roundCount('michelangelo') - 1) }).state).state;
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
