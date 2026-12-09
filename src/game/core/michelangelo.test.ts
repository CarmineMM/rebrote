import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../config/balance';
import { createMatch } from './match';
import { isOutbreakOpen, isOutbreakReady, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import { carriedFeatures, levelCapAt, newFeaturesAt, roundUnlocks, unlockedAt } from './rounds';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 5, el de Michelangelo, en preparacion (T-053; B5-01 a B5-03 cerradas el 9 dic 2026 con la recomendacion): existe
 * y se juega en desarrollo, pero el jugador no lo ve. Sus tropas son las de los virus de arranque con el color de
 * Michelangelo. El tope de nivel de las plantas sigue en 5 hasta que Carmine diga el nuevo maximo.
 */

const MICHELANGELO = 'michelangelo' as const;
/** Las tropas de los virus de arranque: las de Elk Cloner y Brain (B5-01). */
const BOOT_TROOPS = ['copycat', 'copycatArmored', 'copycatSpitter', 'minstrel', 'lurker', 'lurkerSpitter', 'lurkerArmored', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
const BEFORE = EVERY_OUTBREAK.filter((id) => id !== MICHELANGELO);

describe('brote 5 en preparacion (T-053)', () => {
  it('es el quinto de la lista, sin jefe todavia', () => {
    expect(outbreakNumber(MICHELANGELO)).toBe(5);
    expect(outbreakScript(MICHELANGELO).boss).toBeNull();
    expect(isOutbreakReady(MICHELANGELO)).toBe(false);
  });

  it('el jugador no lo puede jugar, aunque haya vencido a Morris', () => {
    expect(isOutbreakOpen(MICHELANGELO, BEFORE)).toBe(false);
    expect(readyOutbreaks()).not.toContain(MICHELANGELO);
    // En la ruta sale como el que viene ("Proximamente"), no como un brote que se pueda elegir.
    const stops = routeStops(BEFORE);
    expect(stops.some((stop) => stop.kind === 'outbreak' && stop.id === MICHELANGELO)).toBe(false);
    expect(stops).toContainEqual({ kind: 'soon', number: 5 });
  });

  it('no cambia el aviso de beta: el ultimo brote sigue siendo el de Morris', () => {
    expect(lastOutbreak()).toBe('morris');
  });

  it('empieza con 600 monedas (B5-03), como el brote 4, y el tablero vacio', () => {
    const match = createMatch(undefined, 0, MICHELANGELO);
    expect(match.balance).toBe(600);
    expect(match.balance).toBe(outbreakScript('morris').startingBalance);
    expect(match.plants.flat().every((cell) => cell === null)).toBe(true);
  });

  it('trae desde la ronda 1 todo lo de los brotes 1 a 4 y no desbloquea nada nuevo', () => {
    expect(unlockedAt(MICHELANGELO, 0)).toEqual(unlockedAt('morris', roundCount('morris') - 1));
    for (let i = 0; i < roundCount(MICHELANGELO); i++) expect(newFeaturesAt(MICHELANGELO, i)).toEqual([]);
  });
});

describe('sus tropas (B5-01)', () => {
  const kinds = new Set(outbreakScript(MICHELANGELO).rounds.flatMap((round) => round.groups.map((group) => group.kind)));

  it('saca las de los virus de arranque, todas, y ningun gusano', () => {
    expect([...kinds].sort()).toEqual([...BOOT_TROOPS].sort());
    for (const kind of kinds) expect(['elkCloner', 'brain'], kind).toContain(troopHome(kind));
  });

  it('todas salen con el color de Michelangelo', () => {
    for (const kind of kinds) expect(troopVariant(kind, MICHELANGELO), kind).toBe(MICHELANGELO);
  });

  it('en sus brotes de origen y en el de Morris siguen saliendo como siempre', () => {
    expect(troopVariant('copycat', 'elkCloner')).toBeNull();
    expect(troopVariant('lurker', 'brain')).toBeNull();
    expect(troopVariant('copycat', 'morris')).toBe('morris');
  });
});

describe('el tope de nivel (Carmine, 9 dic 2026)', () => {
  it('sigue en 5 en todo el brote 5, sin aviso, hasta que se diga el nuevo maximo', () => {
    for (let i = 0; i < roundCount(MICHELANGELO); i++) {
      expect(levelCapAt(MICHELANGELO, i), `ronda ${i + 1}`).toBe(5);
      expect(roundUnlocks(MICHELANGELO, i)).toEqual([]);
    }
  });

  it('los brotes 1 a 4 siguen con su tope de 5 aunque el 5 este vencido', () => {
    for (const id of BEFORE) {
      // Lo que se trae de los brotes vencidos son mecanicas, nunca el tope (`carriedFeatures`): el brote 5 no trae ninguna.
      expect(carriedFeatures(id, EVERY_OUTBREAK)).toEqual(carriedFeatures(id, BEFORE));
      for (let i = 1; i < roundCount(id); i++) expect(levelCapAt(id, i), `${id} ${i + 1}`).toBe(5);
    }
  });

  it('el Invernadero tampoco cambia: hasta el 5', () => {
    expect(ownedSoFar(BEFORE).levelCap).toBe(5);
  });
});
