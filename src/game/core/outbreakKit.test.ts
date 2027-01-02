import { describe, expect, it } from 'vitest';
import { LIMITS, OUTBREAKS } from '../config/balance';
import { matchCards } from './cards';
import { createMatch, type CardId } from './match';
import {
  FREE_KIT,
  barredIn,
  cardHold,
  isFairKit,
  kitRules,
  lockIn,
  lockedFrom,
  panelCards,
  picksCards,
  returnedCards,
  startingCards,
  trialMatchCards,
  trialStageFromParam,
  withLent,
} from './outbreakKit';
import { roundCount } from './outbreaks';
import { chargesAt } from './powers';
import { availableCards, carriedFeatures, isUnlocked, matchUnlocks } from './unlocks';

/** Lo que manda el brote de Slammer hasta vencerlo (T-122; SM-09, PZ-01 a PZ-06). */
const FIVE: CardId[] = ['shooter', 'fire', 'ice', 'shield', 'crossbow'];
const SIX: CardId[] = [...FIVE, 'slingshot'];
const EIGHT: CardId[] = [...SIX, 'antiair', 'umbrella'];
const ALL = OUTBREAKS.map((outbreak) => outbreak.id);
const BEFORE = ALL.filter((id) => id !== 'slammer');
const RETREAT = ['slammerRetreat'];

const first = kitRules('slammer', BEFORE, []);
const rematch = kitRules('slammer', BEFORE, RETREAT);
const beaten = kitRules('slammer', ALL, RETREAT);

/** La partida del 12 con estas cartas, en su ultima ronda: todo lo que ensena ya llego. */
const lastRound = (cards: readonly CardId[], replay = false) =>
  createMatch(5000, roundCount('slammer') - 1, 'slammer', replay, [], 1, [...carriedFeatures('slammer', BEFORE), 'slingshot'], undefined, undefined, undefined, false, cards);

describe('los tres tiempos del brote 12', () => {
  it('primer intento: sin piezas nuevas ni Tirachinas', () => {
    expect(first).toEqual({ stage: 'first', locked: [], barred: ['slingshot'], withheld: ['antiair', 'umbrella'], lent: [], absent: ['firecracker'] });
  });

  it('revancha: la dionea y el paraguas con candado, la traca prestada y el Tirachinas fuera', () => {
    expect(rematch).toEqual({ stage: 'rematch', locked: ['antiair', 'umbrella'], barred: ['slingshot'], withheld: [], lent: ['firecracker'], absent: [] });
  });

  it('vencido, y en los demas brotes siempre, todo es libre', () => {
    expect(beaten).toEqual(FREE_KIT);
    for (const id of BEFORE) for (const story of [[], RETREAT]) expect(kitRules(id, BEFORE, story), id).toEqual(FREE_KIT);
  });
});

describe('el panel', () => {
  it('sale siempre en la revancha, tambien sin Tirachinas; en los demas casos, con mas cartas de las que caben', () => {
    expect(picksCards(FIVE, rematch)).toBe(true);
    expect(picksCards(FIVE, first)).toBe(false);
    expect([picksCards(FIVE, FREE_KIT), picksCards(SIX, FREE_KIT)]).toEqual([false, true]);
  });

  it('las del candado, las primeras, puestas; y las 3 primeras de las de siempre', () => {
    expect(panelCards(SIX, rematch)).toEqual(['antiair', 'umbrella', ...SIX]);
    expect(startingCards(null, SIX, rematch)).toEqual(['shooter', 'fire', 'ice', 'antiair', 'umbrella']);
    expect(startingCards(['ice', 'shield', 'crossbow'], SIX, rematch)).toEqual(['ice', 'shield', 'crossbow', 'antiair', 'umbrella']);
    expect(startingCards(['shield'], SIX, rematch)).toEqual(['shield', 'antiair', 'umbrella']);
  });

  it('el Tirachinas de sus 5 de siempre no sale marcado y su hueco queda libre', () => {
    const usual: CardId[] = ['shooter', 'fire', 'ice', 'shield', 'slingshot'];
    expect(startingCards(usual, SIX, first)).toEqual(['shooter', 'fire', 'ice', 'shield']);
    expect(startingCards(usual, SIX, rematch)).toEqual(['shooter', 'fire', 'ice', 'antiair', 'umbrella']);
    // Quien solo llevaba el Tirachinas no se queda sin nada: las de siempre.
    expect(startingCards(['slingshot'], SIX, first)).toEqual(FIVE);
  });

  it('lo del candado no se toca y lo que no se puede llevar tampoco; lo demas, si', () => {
    expect(SIX.map((card) => cardHold(card, rematch))).toEqual([null, null, null, null, null, 'barred']);
    expect([cardHold('antiair', rematch), cardHold('umbrella', rematch)]).toEqual(['locked', 'locked']);
    expect(EIGHT.map((card) => cardHold(card, beaten)).every((hold) => hold === null)).toBe(true);
  });

  it('el paraguas dice que llega en la ronda 3; la dionea esta desde la primera', () => {
    expect([lockedFrom('slammer', 'antiair'), lockedFrom('slammer', 'umbrella')]).toEqual([null, 3]);
  });
});

describe('la partida', () => {
  it('nunca tiene mas de 5 cartas en la bandeja: con 5, 6 y 8 en propiedad, en los tres tiempos', () => {
    for (const rules of [first, rematch, beaten]) {
      for (const owned of [FIVE, SIX, EIGHT]) {
        // Vencido Slammer ya tiene las piezas: con 5 o 6 en propiedad solo se llega sin vencerlo.
        if (rules.stage === null && owned !== EIGHT) continue;
        for (const picked of [startingCards(null, owned, rules), owned, EIGHT, []]) {
          const cards = trialMatchCards(picked, owned, rules);
          const tray = availableCards(lastRound(cards, rules.stage === null));
          expect(tray.length, `${rules.stage} ${owned.length} ${picked}`).toBeLessThanOrEqual(LIMITS.maxCards);
          if (rules.stage !== null) expect(tray).not.toContain('slingshot');
        }
      }
    }
  });

  it('en la revancha lleva las del candado, aunque no elija ninguna mas; en el primer intento no llegan en su ronda', () => {
    expect(availableCards(lastRound(trialMatchCards([], SIX, rematch)))).toEqual(['antiair', 'umbrella']);
    const attempt = lastRound(trialMatchCards(FIVE, SIX, first));
    expect(availableCards(attempt)).toEqual(FIVE);
    expect([isUnlocked(attempt, 'antiair'), isUnlocked(attempt, 'umbrella')]).toEqual([false, false]);
  });

  it('ningun camino cuela el Tirachinas: ni el panel, ni lo que ya tenia elegido', () => {
    expect(trialMatchCards(['slingshot'], SIX, first)).not.toContain('slingshot');
    expect(lockIn(['slingshot', 'fire'], rematch)).toEqual(['fire', 'antiair', 'umbrella']);
    expect(trialMatchCards(['slingshot', 'umbrella'], EIGHT, beaten)).toEqual(['slingshot', 'umbrella']);
  });

  it('en el primer intento no se presenta lo que no se lleva; en la revancha, en su ronda', () => {
    const at = (cards: readonly CardId[], index: number) => matchUnlocks({ ...lastRound(cards), round: { ...lastRound(cards).round, index } }, index).map((unlock) => (unlock.kind === 'feature' ? unlock.feature : unlock.kind));
    const attempt = trialMatchCards(FIVE, SIX, first);
    const again = trialMatchCards(FIVE, SIX, rematch);
    expect([at(attempt, 0), at(attempt, 2)]).toEqual([[], []]);
    expect([at(again, 0), at(again, 2)]).toEqual([['antiair'], ['umbrella']]);
  });

  it('en los demas brotes es lo de siempre', () => {
    expect(trialMatchCards(['shooter'], SIX, FREE_KIT)).toEqual(matchCards(['shooter'], SIX));
    expect(startingCards(null, SIX, FREE_KIT)).toEqual(FIVE);
  });

  it('la traca prestada va en el nivel 1, con una carga, aparte de lo elegido y en el orden del panel', () => {
    expect(withLent([{ id: 'grenade', level: 4 }], rematch.lent)).toEqual([{ id: 'grenade', level: 4 }, { id: 'firecracker', level: 1 }]);
    expect(chargesAt('firecracker', 1)).toBe(1);
    expect(withLent([{ id: 'firecracker', level: 3 }], rematch.lent)).toEqual([{ id: 'firecracker', level: 3 }]);
    expect(withLent([], beaten.lent)).toEqual([]);
  });

  it('en el primer intento la traca aun no existe: no se lleva ni con el atajo de desarrollo (T-124)', () => {
    expect(withLent([{ id: 'grenade', level: 4 }, { id: 'firecracker', level: 3 }], first.lent, first.absent)).toEqual([{ id: 'grenade', level: 4 }]);
  });

  it('una partida guardada con el Tirachinas solo vale con el jefe ya vencido', () => {
    expect([isFairKit('slammer', false, SIX), isFairKit('slammer', false, FIVE), isFairKit('slammer', true, SIX), isFairKit('blaster', false, SIX)]).toEqual([false, true, true, true]);
  });
});

describe('antes y despues', () => {
  it('la hoja del Tirachinas lo avisa solo con el brote abierto: hasta que traiga a su jefe (T-123), nunca', () => {
    expect(barredIn('slingshot', ALL, RETREAT)).toBeNull();
    expect(barredIn('slingshot', [], [])).toBeNull();
    expect(barredIn('shooter', BEFORE, RETREAT)).toBeNull();
  });

  it('al vencerlo vuelve el Tirachinas, si lo tiene', () => {
    expect(returnedCards(ALL, EIGHT)).toEqual(['slingshot']);
    expect(returnedCards(ALL, FIVE)).toEqual([]);
    expect(returnedCards(BEFORE, SIX)).toEqual([]);
  });

  it('?intento= en desarrollo', () => {
    expect(['primero', 'revancha', 'otro', null].map(trialStageFromParam)).toEqual(['first', 'rematch', null, null]);
  });
});
