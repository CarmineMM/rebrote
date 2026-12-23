import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Act } from './acts';
import { currentOutbreak, isGreenhouseOpen, isPlayable, lastOutbreak, outbreakStanding, ownedSoFar, reachedEnd, readyOutbreaks, routeStops, routeStretches, stopAct, type RouteStop } from './route';
import type { OutbreakId } from './outbreaks';

/**
 * Brotes de prueba (T-019): tres inventados, en orden ("alpha", "beta", "gamma"), para probar la ruta con varios. La
 * lista se puede recortar en un test (con un solo brote, como el juego de hoy) y vuelve a estar entera despues.
 */
const outbreaks = vi.hoisted(() => [] as unknown[]);
vi.mock('../config/balance', async (importOriginal) => {
  const real = await importOriginal<typeof import('../config/balance')>();
  const groups = [{ atMs: 1_000, kind: 'worm', lanes: [2] }];
  // alpha ensena la disparadora y subir de nivel (tope 5); beta, la mina de fuego y sube el tope a 10; gamma, fusionar.
  outbreaks.push(
    { id: 'alpha', boss: 'worm', startingBalance: 250, rounds: [{ unlocks: ['shooter'], quiet: true, groups }, { unlocks: ['levelUp'], levelCap: 5, groups }] },
    { id: 'beta', boss: 'armored', startingBalance: 250, rounds: [{ unlocks: ['fireMine'], groups }, { unlocks: [], levelCap: 10, groups }] },
    { id: 'gamma', boss: 'spitter', startingBalance: 250, rounds: [{ unlocks: ['fuse'], groups }] },
  );
  return { ...real, OUTBREAKS: outbreaks };
});

const ALPHA = 'alpha' as OutbreakId;
const BETA = 'beta' as OutbreakId;
const GAMMA = 'gamma' as OutbreakId;
const ALL = [...outbreaks];

afterEach(() => outbreaks.splice(0, outbreaks.length, ...ALL));

/** Un solo acto sin torre: los del juego (`ACTS`) empiezan en brotes que aqui no existen. Los tramos van en su `describe`. */
const ONE_ACT: readonly Act[] = [{ id: 'defense', from: ALPHA }];
const stopsOf = (defeated: readonly string[], acts: readonly Act[] = ONE_ACT) => routeStops(defeated, acts);

/** La ruta en corto: "alpha:defeated", "beta:open*" (el que toca), "soon:4", "tower:journey" (apagada), "final" (con sus torres si son varias). */
function sketch(stops: readonly RouteStop[]): string[] {
  return stops.map((stop) => {
    if (stop.kind === 'outbreak') return `${stop.id}:${stop.standing}${stop.current ? '*' : ''}`;
    if (stop.kind === 'tower') return `tower:${stop.act}`;
    if (stop.kind === 'final') return stop.towers > 1 ? `final x${stop.towers}` : 'final';
    return `soon:${stop.number}`;
  });
}

describe('Invernadero (T-019, R-01)', () => {
  it('se abre al vencer al jefe del primer brote, y no antes', () => {
    expect(isGreenhouseOpen([])).toBe(false);
    expect(isGreenhouseOpen(['beta'])).toBe(false);
    expect(isGreenhouseOpen(['otro-de-una-version-nueva'])).toBe(false);
    expect(isGreenhouseOpen(['alpha'])).toBe(true);
    expect(isGreenhouseOpen(['beta', 'alpha'])).toBe(true);
  });
});

describe('lo que el jugador ya tiene, para el jardin del Invernadero (T-019)', () => {
  const sorted = (features: ReadonlySet<string>) => [...features].sort();

  it('sin brotes vencidos no tiene nada', () => {
    expect(sorted(ownedSoFar([]).features)).toEqual([]);
    expect(ownedSoFar(['de-otra-version']).features.size).toBe(0);
  });

  it('tiene lo de todas las rondas hasta el brote vencido mas avanzado, con los de antes (B-01), y su tope de nivel', () => {
    expect(sorted(ownedSoFar(['alpha']).features)).toEqual(['levelUp', 'shooter']);
    expect(ownedSoFar(['alpha']).levelCap).toBe(5);
    expect(sorted(ownedSoFar(['alpha', 'beta']).features)).toEqual(['fireMine', 'levelUp', 'shooter']);
    expect(ownedSoFar(['beta', 'alpha']).levelCap).toBe(10);
    expect(sorted(ownedSoFar(['alpha', 'beta', 'gamma']).features)).toEqual(['fireMine', 'fuse', 'levelUp', 'shooter']);
  });

  it('lo que solo desbloqueo una partida a medias no cuenta: solo los brotes vencidos', () => {
    expect(ownedSoFar(['alpha']).features.has('fireMine')).toBe(false);
  });
});

describe('estado de cada brote (T-019)', () => {
  it('vencido, abierto o cerrado, con la regla de B-04', () => {
    expect(outbreakStanding(ALPHA, [])).toBe('open');
    expect(outbreakStanding(BETA, [])).toBe('locked');
    expect(outbreakStanding(ALPHA, ['alpha'])).toBe('defeated');
    expect(outbreakStanding(BETA, ['alpha'])).toBe('open');
    expect(outbreakStanding(GAMMA, ['alpha'])).toBe('locked');
  });

  it('se elige en la ruta lo vencido (para volver a jugarlo) y lo abierto, nunca lo cerrado', () => {
    expect(isPlayable('defeated')).toBe(true);
    expect(isPlayable('open')).toBe(true);
    expect(isPlayable('locked')).toBe(false);
  });

  it('toca jugar el primer brote abierto sin vencer; ninguno si ya se vencieron todos', () => {
    expect(currentOutbreak([])).toBe(ALPHA);
    expect(currentOutbreak(['alpha'])).toBe(BETA);
    expect(currentOutbreak(['alpha', 'beta'])).toBe(GAMMA);
    expect(currentOutbreak(['alpha', 'beta', 'gamma'])).toBeNull();
  });
});

describe('ruta de brotes (T-019, R-03)', () => {
  it('sin nada vencido: el primero destaca, el segundo en sombra, el tercero no se ensena, y el final a lo lejos', () => {
    expect(sketch(stopsOf([]))).toEqual(['alpha:open*', 'beta:locked', 'final']);
  });

  it('con el primero vencido: superado, el segundo destaca y el tercero en sombra', () => {
    expect(sketch(stopsOf(['alpha']))).toEqual(['alpha:defeated', 'beta:open*', 'gamma:locked', 'final']);
  });

  it('con todos vencidos, el siguiente aun no existe: un lugar "Proximamente" con su numero', () => {
    expect(sketch(stopsOf(['alpha', 'beta', 'gamma']))).toEqual(['alpha:defeated', 'beta:defeated', 'gamma:defeated', 'soon:4', 'final']);
  });

  it('va en el orden de la lista, no en el orden en que se vencieron', () => {
    expect(sketch(stopsOf(['beta', 'alpha']))).toEqual(['alpha:defeated', 'beta:defeated', 'gamma:open*', 'soon:4', 'final']);
  });

  it('un brote vencido de una version mas nueva no ensena nada raro', () => {
    expect(sketch(stopsOf(['delta', 'alpha']))).toEqual(['alpha:defeated', 'beta:open*', 'gamma:locked', 'final']);
  });

  it('solo destaca un lugar, aunque haya otro abierto mas adelante (progreso con huecos)', () => {
    const stops = sketch(stopsOf(['beta']));
    expect(stops).toEqual(['alpha:open*', 'beta:defeated', 'gamma:open', 'soon:4', 'final']);
  });

  it('con un solo brote en el juego (como hoy) la ruta tiene sus tres lugares y no parece rota', () => {
    outbreaks.splice(1);
    expect(sketch(stopsOf([]))).toEqual(['alpha:open*', 'soon:2', 'final']);
    expect(sketch(stopsOf(['alpha']))).toEqual(['alpha:defeated', 'soon:2', 'final']);
    expect(currentOutbreak(['alpha'])).toBeNull();
  });

  it('nunca esta vacia y siempre acaba en el destino final', () => {
    for (const defeated of [[], ['alpha'], ['alpha', 'beta'], ['alpha', 'beta', 'gamma'], ['x']]) {
      const stops = stopsOf(defeated);
      expect(stops[0]).toMatchObject({ kind: 'outbreak', id: ALPHA });
      expect(stops.at(-1)).toMatchObject({ kind: 'final', towers: 1 });
      expect(stops.filter((stop) => stop.kind === 'outbreak' && stop.current).length).toBeLessThanOrEqual(1);
    }
  });
});

describe('el ultimo brote del juego: el final de la beta (T-044)', () => {
  it('es el ultimo de la lista', () => {
    expect(readyOutbreaks()).toEqual([ALPHA, BETA, GAMMA]);
    expect(lastOutbreak()).toBe(GAMMA);
  });

  it('al anadir un brote terminado, el final pasa solo a el', () => {
    outbreaks.push({ id: 'delta', boss: 'worm', startingBalance: 250, rounds: [{ unlocks: [], groups: [] }] });
    expect(lastOutbreak()).toBe('delta');
    expect(reachedEnd(['alpha', 'beta', 'gamma'])).toBe(false);
    expect(reachedEnd(['alpha', 'beta', 'gamma', 'delta'])).toBe(true);
  });

  it('uno en preparacion (sin jefe) no cuenta: el final es el de antes, y lo que va detras tampoco', () => {
    outbreaks.splice(2, 0, { id: 'prep', boss: null, startingBalance: 250, rounds: [{ unlocks: [], groups: [] }] });
    expect(readyOutbreaks()).toEqual([ALPHA, BETA]);
    expect(lastOutbreak()).toBe(BETA);
    expect(reachedEnd(['alpha', 'beta'])).toBe(true);
    expect(sketch(stopsOf(['alpha', 'beta']))).toEqual(['alpha:defeated', 'beta:defeated', 'soon:3', 'final']);
  });

  it('con un solo brote, el final es el primero', () => {
    outbreaks.splice(1);
    expect(lastOutbreak()).toBe(ALPHA);
  });

  it('se llega al final al vencer al ultimo, no a otro, en cualquier orden', () => {
    expect(reachedEnd([])).toBe(false);
    expect(reachedEnd(['alpha', 'beta'])).toBe(false);
    expect(reachedEnd(['gamma'])).toBe(true);
    expect(reachedEnd(['beta', 'gamma', 'alpha'])).toBe(true);
  });
});


describe('tramos de la ruta: el refugio, la puerta y el viaje (T-058)', () => {
  // Como el juego, en corto: alpha y beta son la defensa del refugio; desde gamma, el viaje.
  const ACTS_OF_TEST: readonly Act[] = [
    { id: 'defense', from: ALPHA },
    { id: 'journey', from: GAMMA },
  ];
  const stretches = (defeated: string[]) =>
    routeStretches(stopsOf(defeated, ACTS_OF_TEST), defeated, ACTS_OF_TEST).map(({ act, first, last, reached }) => `${act}:${first}-${last}${reached ? '' : ' cerrado'}`);

  it('los brotes de dentro quedan en el tramo del refugio y el destino final, fuera', () => {
    expect(stretches([])).toEqual(['defense:0-1', 'journey:2-2 cerrado']);
    expect(stretches(['alpha'])).toEqual(['defense:0-1', 'journey:2-3 cerrado']);
  });

  it('la puerta se abre al vencer al ultimo jefe de dentro, aunque el siguiente aun no se haya jugado (RS-03)', () => {
    expect(stretches(['alpha', 'beta'])).toEqual(['defense:0-1', 'journey:2-4']);
    expect(stretches(['alpha', 'beta', 'gamma'])).toEqual(['defense:0-1', 'journey:2-4']);
    // Vencer solo al de dentro tambien abre la puerta (se puede rejugar en desarrollo, ES5-03).
    expect(stretches(['beta'])[1]).toBe('journey:2-4');
  });

  it('mientras el primer brote de afuera esta en preparacion, el lugar por llegar queda fuera de la valla', () => {
    outbreaks.splice(2, 1, { id: 'gamma', boss: null, startingBalance: 250, rounds: [{ unlocks: [], groups: [] }] });
    const stops = stopsOf(['alpha', 'beta'], ACTS_OF_TEST);
    expect(sketch(stops)).toEqual(['alpha:defeated', 'beta:defeated', 'soon:3', 'final']);
    expect(stopAct(stops[2], ACTS_OF_TEST)).toBe('journey');
    expect(stretches(['alpha', 'beta'])).toEqual(['defense:0-1', 'journey:2-3']);
  });

  it('el lugar por llegar de un brote que aun no existe y el destino final son del ultimo acto', () => {
    expect(stopAct({ kind: 'soon', number: 9 }, ACTS_OF_TEST)).toBe('journey');
    expect(stopAct(stopsOf([], ACTS_OF_TEST).at(-1)!, ACTS_OF_TEST)).toBe('journey');
    // Con un solo acto, todo es un tramo y no hay puerta.
    expect(routeStretches(stopsOf(['alpha']), ['alpha'], ONE_ACT)).toHaveLength(1);
  });
});

describe('la torre del acto y lo que hay detras (T-097)', () => {
  // Como el juego, en corto: el refugio (alpha), el viaje con su torre (beta) y la ciudad con la suya (gamma).
  const TOWERS: readonly Act[] = [
    { id: 'defense', from: ALPHA },
    { id: 'journey', from: BETA, tower: true },
    { id: 'city', from: GAMMA, tower: true },
  ];
  const route = (defeated: string[]) => sketch(stopsOf(defeated, TOWERS));
  const stretches = (defeated: string[]) =>
    routeStretches(stopsOf(defeated, TOWERS), defeated, TOWERS).map(({ act, first, last, reached }) => `${act}:${first}-${last}${reached ? '' : ' cerrado'}`);

  it('sin vencer la torre, la ruta acaba en ella: nada dice que detras haya otro acto', () => {
    expect(route([])).toEqual(['alpha:open*', 'beta:locked', 'final']);
    // El jefe de la torre, por vencer: ni el siguiente en sombra, ni "Proximamente", ni otra puerta.
    expect(route(['alpha'])).toEqual(['alpha:defeated', 'beta:open*', 'final']);
    expect(stretches(['alpha'])).toEqual(['defense:0-0', 'journey:1-2']);
  });

  it('tampoco lo dice con el brote de detras en preparacion', () => {
    outbreaks.splice(2, 1, { id: 'gamma', boss: null, startingBalance: 250, rounds: [{ unlocks: [], groups: [] }] });
    expect(route(['alpha'])).toEqual(['alpha:defeated', 'beta:open*', 'final']);
    expect(route(['alpha', 'beta'])).toEqual(['alpha:defeated', 'beta:defeated', 'tower:journey', 'soon:3', 'final x2']);
  });

  it('vencida, se queda junto a su ultimo brote, se abre la puerta del acto siguiente y al final estan las otras dos', () => {
    expect(route(['alpha', 'beta'])).toEqual(['alpha:defeated', 'beta:defeated', 'tower:journey', 'gamma:open*', 'soon:4', 'final x2']);
    expect(stretches(['alpha', 'beta'])).toEqual(['defense:0-0', 'journey:1-2', 'city:3-5']);
  });

  it('con todo vencido, la torre apagada sigue en su sitio', () => {
    expect(route(['alpha', 'beta', 'gamma'])).toEqual(['alpha:defeated', 'beta:defeated', 'tower:journey', 'gamma:defeated', 'soon:4', 'final x2']);
  });

  it('una torre no se puede elegir como lugar para jugar: va aparte de los brotes', () => {
    const tower = stopsOf(['alpha', 'beta'], TOWERS).find((stop) => stop.kind === 'tower');
    expect(tower).toEqual({ kind: 'tower', act: 'journey' });
  });
});
