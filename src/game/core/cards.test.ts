import { describe, expect, it } from 'vitest';
import { LIMITS, OUTBREAKS } from '../config/balance';
import type { Cell } from './board';
import {
  CARDS,
  cardsFull,
  chosenCards,
  choosesCards,
  freshCards,
  isMatchCards,
  leftBehind,
  matchCards,
  ownedCards,
  toggleCard,
  usualCards,
} from './cards';
import { cardPlay, createMatch, createPlant, type CardId, type MatchState } from './match';
import type { OutbreakId } from './outbreaks';
import { availableCards, carriedFeatures, infusableElements, isUnlocked, matchUnlocks } from './unlocks';
import { ownedSoFar } from './route';

/** Las cartas antes de un brote (T-112, EC-01 a EC-06). */
const FIVE: CardId[] = ['shooter', 'fire', 'ice', 'shield', 'crossbow'];
const SIX: CardId[] = [...FIVE, 'slingshot'];
const all = OUTBREAKS.map((outbreak) => outbreak.id);
/** Los brotes 1 a 11, sin las piezas del aire. */
const beforeAir = all.filter((id) => id !== 'slammer');
const cell: Cell = { lane: 2, col: 1 };

/** Partida del brote con todo vencido y solo estas cartas. */
const replay = (outbreak: OutbreakId, cards: readonly CardId[], round = 0): MatchState =>
  createMatch(5000, round, outbreak, true, [], 1, [...carriedFeatures(outbreak, all), 'slingshot'], undefined, undefined, undefined, false, cards);

const withShooter = (state: MatchState): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => (l === cell.lane ? lane.map((sown, c) => (c === cell.col ? createPlant() : sown)) : lane)),
});

describe('que cartas tiene y cuando elige (T-112, EC-02)', () => {
  it('las de lo que desbloquearon sus brotes vencidos, y el Tirachinas solo si lo tiene', () => {
    expect(ownedCards(ownedSoFar([]).features)).toEqual([]);
    expect(ownedCards(ownedSoFar(['creeper']).features)).toEqual(['shooter', 'fire', 'ice']);
    expect(ownedCards(ownedSoFar(beforeAir).features)).toEqual(FIVE);
    expect(ownedCards(ownedSoFar(beforeAir).features, true)).toEqual(SIX);
    // Con Slammer vencido (T-121), tambien las dos piezas del aire.
    expect(ownedCards(ownedSoFar(all).features)).toEqual(expect.arrayContaining([...FIVE, 'antiair', 'umbrella']));
  });

  it('elige desde que tiene mas de las que caben; con 5, no', () => {
    expect(LIMITS.maxCards).toBe(5);
    expect(choosesCards(FIVE)).toBe(false);
    expect(choosesCards(SIX)).toBe(true);
  });
});

describe('elegir (T-112, EC-01, EC-05)', () => {
  it('la primera vez salen las 5 de siempre, y el Tirachinas como nuevo', () => {
    expect(chosenCards(null, SIX)).toEqual(FIVE);
    expect(usualCards(SIX)).toEqual(FIVE);
    expect(freshCards([], SIX)).toEqual(['slingshot']);
    expect(freshCards(SIX, SIX)).toEqual([]);
  });

  it('todas se pueden quitar, tambien la disparadora; con el tope puesto no entra otra', () => {
    expect(cardsFull(FIVE)).toBe(true);
    expect(toggleCard(FIVE, 'slingshot')).toBe(FIVE);
    const without = toggleCard(FIVE, 'shooter');
    expect(without).toEqual(['fire', 'ice', 'shield', 'crossbow']);
    // La que entra ocupa su sitio de la bandeja, no el ultimo.
    expect(toggleCard(toggleCard(without, 'slingshot'), 'fire')).toEqual(['ice', 'shield', 'crossbow', 'slingshot']);
    expect(toggleCard(without, 'shooter')).toEqual(FIVE);
    expect(toggleCard(['shooter'], 'shooter')).toEqual([]);
  });

  it('se recuerda lo elegido; lo que ya no existe se ignora y, sin ninguna, van las de siempre', () => {
    expect(chosenCards(['slingshot'], SIX)).toEqual(['slingshot']);
    expect(chosenCards(['slingshot', 'parasol', 'shooter'], SIX)).toEqual(['shooter', 'slingshot']);
    expect(chosenCards(['parasol'], SIX)).toEqual(FIVE);
    expect(chosenCards([], SIX)).toEqual(FIVE);
  });

  it('quien no elige las lleva todas, aunque tuviera otra cosa guardada', () => {
    expect(chosenCards(['fire'], FIVE)).toEqual(FIVE);
    expect(chosenCards(null, ['shooter'])).toEqual(['shooter']);
  });

  it('una carta que aun no tiene no se queda fuera: si el brote la ensena, llega en su ronda', () => {
    expect(matchCards(['shooter'], CARDS)).toEqual(['shooter']);
    // La antiaerea (T-118) y el paraguas (T-119) los ensena el brote 12: hasta entonces nadie los tiene.
    expect(matchCards(['shooter'], SIX)).toEqual(['shooter', 'antiair', 'umbrella']);
    expect(matchCards(['shooter', 'fire', 'ice'], ['shooter', 'fire', 'ice'])).toEqual(CARDS);
    expect(leftBehind(matchCards(FIVE, SIX))).toEqual(['slingshot']);
  });
});

describe('la partida solo tiene las elegidas (T-112)', () => {
  it('la bandeja sale en el orden de siempre, tambien con una sola carta', () => {
    expect(availableCards(replay('sasser', SIX.filter((card) => card !== 'crossbow')))).toEqual(['shooter', 'fire', 'ice', 'shield', 'slingshot']);
    expect(availableCards(replay('sasser', ['slingshot']))).toEqual(['slingshot']);
    expect(availableCards(replay('sasser', ['shooter']))).toEqual(['shooter']);
  });

  it('sin la carta de hielo no hay mina de hielo ni se infunde hielo', () => {
    const state = withShooter(replay('sasser', ['shooter', 'fire']));
    expect(infusableElements(state)).toEqual(['fire']);
    expect(cardPlay(state, 'ice', { lane: 0, col: 0 }).blocker).toBe('locked');
    expect(cardPlay(state, 'ice', cell).blocker).toBe('locked');
    expect(cardPlay(state, 'fire', cell).blocker).toBeNull();
  });

  it('fusionar, subir de nivel y arrancar no son de ninguna carta', () => {
    for (const feature of ['fuse', 'levelUp', 'uproot'] as const) expect(isUnlocked(replay('sasser', ['fire']), feature), feature).toBe(true);
  });

  it('sin decir cartas, todas: nada cambia para quien no elige', () => {
    expect(createMatch().cards).toEqual(CARDS);
  });
});

describe('con el jefe vencido no se vuelve a ganar nada (T-112, EC-06)', () => {
  it('lo que ensena el brote esta desde la ronda 1: ninguna carta deja la bandeja vacia', () => {
    for (const { id } of OUTBREAKS) for (const card of SIX) expect(availableCards(replay(id, [card])), `${id} ${card}`).toEqual([card]);
    expect(matchUnlocks(replay('creeper', SIX), 1)).toEqual([]);
  });

  it('sin vencerlo, llega en su ronda, con su aviso, tambien al volver a intentarlo', () => {
    expect(availableCards(createMatch())).toEqual(['shooter']);
    expect(availableCards(createMatch(undefined, 1))).toEqual(['shooter', 'fire', 'ice']);
    expect(matchUnlocks(createMatch(undefined, 1), 1).length).toBeGreaterThan(0);
  });
});

describe('las cartas de una partida guardada', () => {
  it('al menos una, sin repetir y en orden', () => {
    expect(isMatchCards(CARDS)).toBe(true);
    expect(isMatchCards(['fire', 'slingshot'])).toBe(true);
    for (const bad of [[], ['fire', 'fire'], ['fire', 'shooter'], ['parasol'], 'fire', null]) expect(isMatchCards(bad), JSON.stringify(bad)).toBe(false);
  });
});
