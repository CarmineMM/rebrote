import { describe, expect, it } from 'vitest';
import { BOARD, ENEMY_LEVELS, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import { actOf } from './acts';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakNumber, outbreakScript, roundCount, type OutbreakScript } from './outbreaks';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import { carriedFeatures, isBossPreparing, levelCapAt, newFeaturesAt, roundUnlocks, stepRound, unlockedAt, unlockPresenter } from './rounds';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 6, el de Melissa, en preparacion (T-063; B6-01 a B6-06 cerradas por Carmine el 13 dic 2026, y el saldo, 700, ese
 * mismo dia): existe y se juega en desarrollo, pero el jugador no lo ve. Sus tropas son la familia del correo con el color de
 * Melissa, el tope de nivel sigue en 5 y, desde aqui, ningun brote empieza con menos de 700 monedas.
 */

const MELISSA = 'melissa' as const;
/** La familia del correo (B6-01): los tres Copycat, el Minstrel y el Skipper. */
const MAIL_TROOPS = ['copycat', 'copycatArmored', 'copycatSpitter', 'minstrel', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
const BEFORE = EVERY_OUTBREAK.filter((id) => id !== MELISSA);
const HOLE_X = BOARD.columns + 0.75;

describe('brote 6 en preparacion (T-063)', () => {
  it('es el sexto de la lista, sin jefe todavia', () => {
    expect(outbreakNumber(MELISSA)).toBe(6);
    expect(outbreakScript(MELISSA).boss).toBeNull();
    expect(isOutbreakReady(MELISSA)).toBe(false);
  });

  it('el jugador no lo puede jugar, aunque haya vencido a Michelangelo: en la ruta sigue por llegar', () => {
    expect(isOutbreakOpen(MELISSA, BEFORE)).toBe(false);
    expect(readyOutbreaks()).not.toContain(MELISSA);
    const stops = routeStops(BEFORE);
    expect(stops.some((stop) => stop.kind === 'outbreak' && stop.id === MELISSA)).toBe(false);
    expect(stops).toContainEqual({ kind: 'soon', number: 6 });
  });

  it('no cambia el aviso de beta: el ultimo brote sigue siendo el de Michelangelo', () => {
    expect(lastOutbreak()).toBe('michelangelo');
  });

  it('se juega afuera, en el viaje: su escenario y su musica', () => {
    expect(actOf(MELISSA)).toBe('journey');
  });

  it('empieza con 700 monedas (B6-03) y el tablero vacio', () => {
    const match = createMatch(undefined, 0, MELISSA);
    expect(match.balance).toBe(700);
    expect(match.balance).toBe(STARTING_BALANCE_FLOOR.coins);
    expect(match.plants.flat().every((cell) => cell === null)).toBe(true);
    expect(match.enemies).toEqual([]);
  });

  it('tiene 8 rondas (B6-06) y trae desde la ronda 1 todo lo de los brotes 1 a 5, mas la ballesta (T-064, BA-10)', () => {
    expect(roundCount(MELISSA)).toBe(8);
    expect(unlockedAt(MELISSA, 0)).toEqual(new Set([...unlockedAt('michelangelo', roundCount('michelangelo') - 1), 'crossbow']));
    expect(newFeaturesAt(MELISSA, 0)).toEqual(['crossbow']);
    for (let i = 1; i < roundCount(MELISSA); i++) expect(newFeaturesAt(MELISSA, i), `ronda ${i + 1}`).toEqual([]);
  });

  it('lo nuevo lo presenta Ada (IN-04 de T-062): la ballesta, en la ronda 1 (T-064)', () => {
    expect(outbreakScript(MELISSA).presenter).toBe('ada');
    expect(unlockPresenter(MELISSA, 0)).toBe('ada');
  });

  it('nadie se prepara a la derecha: no tiene jefe hasta T-065', () => {
    for (let i = 0; i < roundCount(MELISSA); i++) expect(isBossPreparing(createMatch(5000, i, MELISSA)), `ronda ${i + 1}`).toBe(false);
  });

  it('al acabar su ultima ronda se gana, como un brote en preparacion', () => {
    const last = roundCount(MELISSA) - 1;
    const prep = createMatch(5000, last, MELISSA);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const groups = outbreakScript(MELISSA).rounds[last].groups.length;
    const empty = { ...attacking, enemies: [], round: { ...attacking.round, released: groups, waiting: [] } };
    const events = stepRound(empty, 16, HOLE_X, () => 0).events;
    expect(events).toContainEqual(expect.objectContaining({ type: 'roundCleared', index: last }));
    expect(events).toContainEqual({ type: 'won' });
  });
});

describe('saldo minimo desde el brote 6 (B6-03)', () => {
  it('ningun brote desde el 6 empieza con menos de 700', () => {
    expect(STARTING_BALANCE_FLOOR.from).toBe(MELISSA);
    expect(belowStartingFloor()).toEqual([]);
  });

  it('un brote 7 de prueba con 600 monedas no lo cumple; los de antes del 6 no cuentan', () => {
    const fake: OutbreakScript = { ...outbreakScript(MELISSA), id: 'creeper', startingBalance: 600 };
    expect(belowStartingFloor([...OUTBREAKS, fake])).toEqual(['creeper']);
    // Los brotes 1 a 5 empiezan con menos y no fallan: la regla vale desde el 6.
    expect(OUTBREAKS.slice(0, 5).every((outbreak) => outbreak.startingBalance < STARTING_BALANCE_FLOOR.coins)).toBe(true);
  });
});

describe('sus tropas (B6-01) y su nivel (B6-04)', () => {
  const rounds = outbreakScript(MELISSA).rounds;
  const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)));

  it('saca la familia del correo, toda, sin los Lurker ni ningun gusano', () => {
    expect([...kinds].sort()).toEqual([...MAIL_TROOPS].sort());
    for (const kind of kinds) expect(['elkCloner', 'brain'], kind).toContain(troopHome(kind));
  });

  it('todas salen con el color de Melissa; en sus brotes de origen y en los de Morris y Michelangelo, como siempre', () => {
    for (const kind of kinds) expect(troopVariant(kind, MELISSA), kind).toBe(MELISSA);
    expect(troopVariant('copycat', 'elkCloner')).toBeNull();
    expect(troopVariant('skipper', 'brain')).toBeNull();
    expect(troopVariant('copycat', 'morris')).toBe('morris');
    expect(troopVariant('copycat', 'michelangelo')).toBe('michelangelo');
  });

  it('llegan como dice la spec: el Minstrel en la 2, el escupidor en la 3, el Skipper en la 4 y el acorazado en la 5', () => {
    const firstRound = (kind: string) => rounds.findIndex((round) => round.groups.some((group) => group.kind === kind)) + 1;
    expect(firstRound('copycat')).toBe(1);
    expect(firstRound('minstrel')).toBe(2);
    expect(firstRound('copycatSpitter')).toBe(3);
    expect(firstRound('skipper')).toBe(4);
    expect(firstRound('copycatArmored')).toBe(5);
  });

  it('rondas 1 y 2, del 4 al 7; 3 y 4, del 4 al 8; de la 5 a la 8, del 5 al 9; ninguna con nivel fijo todavia', () => {
    const { from4to7, from4to8, high } = ENEMY_LEVELS.tables;
    expect(rounds.map((round) => round.levels)).toEqual([from4to7, from4to7, from4to8, from4to8, high, high, high, high]);
    expect(Object.keys(high).map(Number)).toEqual([5, 6, 7, 8, 9]);
    for (const round of rounds) expect(round.groups.every((group) => group.level === undefined && group.haste === undefined)).toBe(true);
  });
});

describe('el tope de nivel (B6-05)', () => {
  it('sigue en 5 en todo el brote 6, sin aviso; el unico aviso es el de la ballesta, en la ronda 1', () => {
    for (let i = 0; i < roundCount(MELISSA); i++) {
      expect(levelCapAt(MELISSA, i), `ronda ${i + 1}`).toBe(5);
      expect(roundUnlocks(MELISSA, i)).toEqual(i === 0 ? [{ kind: 'feature', feature: 'crossbow' }] : []);
    }
  });

  it('con el 6 vencido, los brotes 1 a 5 solo ganan la ballesta (regla 15), y el Invernadero sigue hasta el 5', () => {
    for (const id of BEFORE) expect(carriedFeatures(id, EVERY_OUTBREAK)).toEqual([...carriedFeatures(id, BEFORE), 'crossbow']);
    expect(ownedSoFar(EVERY_OUTBREAK).levelCap).toBe(5);
  });
});
