import { describe, expect, it } from 'vitest';
import { ENEMY_LEVELS, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import { actOf } from './acts';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakNumber, outbreakScript, roundCount, type OutbreakScript } from './outbreaks';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import { bossFirstSeenRound, bossRoundIndex, isBossPreparing } from './rounds';
import { carriedFeatures, levelCapAt, newFeaturesAt, roundUnlocks, unlockedAt, unlockPresenter } from './unlocks';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 6, el de Melissa (T-063; B6-01 a B6-06 cerradas por Carmine el 13 dic 2026, y el saldo, 700, ese mismo dia), con su
 * jefa desde T-065: se abre al vencer a Michelangelo y es el ultimo de la beta. Sus tropas son la familia del correo con el color
 * de Melissa, el tope de nivel sigue en 5 y, desde aqui, ningun brote empieza con menos de 700 monedas. Las reglas de Melissa,
 * en `melissaBoss.test.ts`.
 */

const MELISSA = 'melissa' as const;
/** La familia del correo (B6-01): los tres Copycat, el Minstrel y el Skipper. */
const MAIL_TROOPS = ['copycat', 'copycatArmored', 'copycatSpitter', 'minstrel', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
/** Los brotes 1 a 5 (desde T-078 hay otro despues del 6). */
const BEFORE = EVERY_OUTBREAK.slice(0, EVERY_OUTBREAK.indexOf(MELISSA));

describe('brote 6 con su jefa (T-063 y T-065)', () => {
  it('es el sexto de la lista, con Melissa de jefa', () => {
    expect(outbreakNumber(MELISSA)).toBe(6);
    expect(outbreakScript(MELISSA).boss).toBe(MELISSA);
    expect(isOutbreakReady(MELISSA)).toBe(true);
  });

  it('se abre en la ruta al vencer a Michelangelo, y no antes', () => {
    expect(isOutbreakOpen(MELISSA, BEFORE.filter((id) => id !== 'michelangelo'))).toBe(false);
    expect(isOutbreakOpen(MELISSA, BEFORE)).toBe(true);
    expect(readyOutbreaks()).toContain(MELISSA);
    expect(routeStops(BEFORE).slice(-4)).toEqual([
      { kind: 'outbreak', id: 'michelangelo', standing: 'defeated', current: false },
      { kind: 'outbreak', id: MELISSA, standing: 'open', current: true },
      { kind: 'outbreak', id: 'chernobyl', standing: 'locked', current: false },
      { kind: 'final', act: 'journey', towers: 1 },
    ]);
  });

  it('el aviso de beta ya no sale al vencerla: desde T-110 el ultimo brote es el de Blaster', () => {
    expect(lastOutbreak()).toBe('blaster');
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

  it('nadie se prepara a la derecha: Melissa ya esta en el tablero, tras su escudo', () => {
    for (let i = 0; i < roundCount(MELISSA); i++) expect(isBossPreparing(createMatch(5000, i, MELISSA)), `ronda ${i + 1}`).toBe(false);
  });

  it('se prepara en la ronda 7 (Boxer cuenta quien fue) y pelea en la 8 (ML-15)', () => {
    expect(bossFirstSeenRound(MELISSA)).toBe(6);
    expect(bossRoundIndex(MELISSA)).toBe(7);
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
  const troops = [...kinds].filter((kind) => kind !== MELISSA);

  it('saca la familia del correo, toda, sin los Lurker ni ningun gusano, y a Melissa', () => {
    expect([...kinds].sort()).toEqual([...MAIL_TROOPS, MELISSA].sort());
    for (const kind of troops) expect(['elkCloner', 'brain'], kind).toContain(troopHome(kind));
  });

  it('todas salen con el color de Melissa; en sus brotes de origen y en los de Morris y Michelangelo, como siempre', () => {
    for (const kind of troops) expect(troopVariant(kind, MELISSA), kind).toBe(MELISSA);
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

  it('de la 1 a la 4, del 2 al 4 (mas altos en la 3 y la 4); de la 5 a la 8, del 2 al 5; con nivel fijo, solo el envio y la escolta', () => {
    const { from2to4, from2to4Strong, high } = ENEMY_LEVELS.tables;
    expect(rounds.map((round) => round.levels)).toEqual([from2to4, from2to4, from2to4Strong, from2to4Strong, high, high, high, high]);
    expect(Object.keys(high).map(Number)).toEqual([2, 3, 4, 5]);
    for (const round of rounds) {
      const fixed = round.groups.filter((group) => group.level !== undefined || group.haste !== undefined);
      expect(fixed.every((group) => group.haste === 0.5 || (group.kind === 'minstrel' && group.level === 5))).toBe(true);
    }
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
    // Lo del aire es del 12 (T-121): se mira en su test.
    const known = EVERY_OUTBREAK.filter((id) => id !== 'slammer');
    for (const id of BEFORE) expect(carriedFeatures(id, known)).toEqual([...carriedFeatures(id, BEFORE), 'crossbow']);
    expect(ownedSoFar(EVERY_OUTBREAK).levelCap).toBe(5);
  });
});
