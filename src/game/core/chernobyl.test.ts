import { describe, expect, it } from 'vitest';
import type { EnemyKind } from './combat';
import { BOARD, ENEMY_LEVELS, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import { actOf } from './acts';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import { carriedFeatures, isBossPreparing, levelCapAt, newFeaturesAt, roundUnlocks, stepRound, unlockedAt } from './rounds';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 7, el de Chernobyl, en preparacion (T-078; B7-01, B7-02, B7-03 y B7-06 cerradas por Carmine el 16 dic 2026 con la
 * recomendacion, y B7-04 y B7-05 el 15 dic 2026): existe y se juega en desarrollo, pero el jugador no lo ve. Sus tropas son los
 * tres Copycat y el Skipper con el color de Chernobyl, todas del nivel 5 al 9, y el tope de nivel de las disparadoras sigue en 5.
 * El Brick, su tropa nueva, llega con T-079 (en las rondas 1 a 7, con nivel fijo) y el jefe, con T-080.
 */

const CHERNOBYL = 'chernobyl' as const;
/** Las tropas que vuelven (B7-01): los tres Copycat y el Skipper. */
const RECRUITED: EnemyKind[] = ['copycat', 'copycatArmored', 'copycatSpitter', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
const BEFORE = EVERY_OUTBREAK.filter((id) => id !== CHERNOBYL);
const HOLE_X = BOARD.columns + 0.75;

describe('brote 7 en preparacion (T-078)', () => {
  it('es el septimo de la lista, sin jefe todavia, y se pide en desarrollo con ?brote=7', () => {
    expect(outbreakNumber(CHERNOBYL)).toBe(7);
    expect(outbreakScript(CHERNOBYL).boss).toBeNull();
    expect(isOutbreakReady(CHERNOBYL)).toBe(false);
    expect(outbreakFromParam('7')).toBe(CHERNOBYL);
    expect(outbreakFromParam(CHERNOBYL)).toBe(CHERNOBYL);
    expect(outbreakFromParam('8')).toBeNull();
  });

  it('el jugador no lo puede jugar, aunque haya vencido a Melissa: en la ruta sigue por llegar', () => {
    expect(isOutbreakOpen(CHERNOBYL, BEFORE)).toBe(false);
    expect(readyOutbreaks()).not.toContain(CHERNOBYL);
    const stops = routeStops(BEFORE);
    expect(stops.some((stop) => stop.kind === 'outbreak' && stop.id === CHERNOBYL)).toBe(false);
    expect(stops).toContainEqual({ kind: 'soon', number: 7 });
  });

  it('no cambia el aviso de beta: el ultimo brote sigue siendo el de Melissa', () => {
    expect(lastOutbreak()).toBe('melissa');
  });

  it('se juega afuera, en el viaje: su escenario y su musica', () => {
    expect(actOf(CHERNOBYL)).toBe('journey');
  });

  it('empieza con 700 monedas (B7-03), nunca por debajo del minimo, y el tablero vacio', () => {
    const match = createMatch(undefined, 0, CHERNOBYL);
    expect(match.balance).toBe(700);
    expect(match.balance).toBeGreaterThanOrEqual(STARTING_BALANCE_FLOOR.coins);
    expect(belowStartingFloor()).toEqual([]);
    expect(match.plants.flat().every((cell) => cell === null)).toBe(true);
    expect(match.enemies).toEqual([]);
  });

  it('tiene 8 rondas (B7-03) y trae desde la ronda 1 todo lo de los brotes 1 a 6, tambien la ballesta, sin nada nuevo', () => {
    expect(roundCount(CHERNOBYL)).toBe(8);
    expect(unlockedAt(CHERNOBYL, 0)).toEqual(unlockedAt('melissa', roundCount('melissa') - 1));
    expect(unlockedAt(CHERNOBYL, 0).has('crossbow')).toBe(true);
    for (let i = 0; i < roundCount(CHERNOBYL); i++) expect(newFeaturesAt(CHERNOBYL, i), `ronda ${i + 1}`).toEqual([]);
  });

  it('lo presenta Ada (B7-06): su tropa nueva, el Brick, pide la ballesta', () => {
    expect(outbreakScript(CHERNOBYL).presenter).toBe('ada');
  });

  it('nadie se prepara a la derecha: no tiene jefe hasta T-080', () => {
    for (let i = 0; i < roundCount(CHERNOBYL); i++) expect(isBossPreparing(createMatch(5000, i, CHERNOBYL)), `ronda ${i + 1}`).toBe(false);
  });

  it('al acabar su ultima ronda se gana, como un brote en preparacion', () => {
    const last = roundCount(CHERNOBYL) - 1;
    const prep = createMatch(5000, last, CHERNOBYL);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const groups = outbreakScript(CHERNOBYL).rounds[last].groups.length;
    const empty = { ...attacking, enemies: [], round: { ...attacking.round, released: groups, waiting: [] } };
    const events = stepRound(empty, 16, HOLE_X, () => 0).events;
    expect(events).toContainEqual(expect.objectContaining({ type: 'roundCleared', index: last }));
    expect(events).toContainEqual({ type: 'won' });
  });
});

describe('sus tropas (B7-01) y su nivel (B7-04)', () => {
  const rounds = outbreakScript(CHERNOBYL).rounds;
  const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)));

  it('saca los tres Copycat y el Skipper, sin el Minstrel, los Lurker ni ningun gusano, y el Brick, que es suyo (T-079)', () => {
    expect([...kinds].sort()).toEqual([...RECRUITED, 'brick'].sort());
    for (const kind of RECRUITED) expect(['elkCloner', 'brain'], kind).toContain(troopHome(kind));
    expect(troopHome('brick')).toBe(CHERNOBYL);
  });

  it('las que vuelven salen con el color de Chernobyl; el Brick, con el suyo; en sus brotes de origen, como siempre', () => {
    for (const kind of RECRUITED) expect(troopVariant(kind, CHERNOBYL), kind).toBe(CHERNOBYL);
    expect(troopVariant('brick', CHERNOBYL)).toBeNull();
    expect(troopVariant('copycat', 'elkCloner')).toBeNull();
    expect(troopVariant('skipper', 'brain')).toBeNull();
    expect(troopVariant('copycat', 'melissa')).toBe('melissa');
    expect(troopVariant('skipper', 'michelangelo')).toBe('michelangelo');
  });

  it('llegan como dice la spec: el escupidor en la 3, el Skipper en la 4 y el acorazado en la 5', () => {
    const firstRound = (kind: string) => rounds.findIndex((round) => round.groups.some((group) => group.kind === kind)) + 1;
    expect(firstRound('copycat')).toBe(1);
    expect(firstRound('copycatSpitter')).toBe(3);
    expect(firstRound('skipper')).toBe(4);
    expect(firstRound('copycatArmored')).toBe(5);
  });

  it('del 8 al 10 (`from8to10`, Carmine, 16 dic 2026) en todas las rondas; con nivel fijo, solo el Brick (la escolta, en T-080)', () => {
    const { from8to10 } = ENEMY_LEVELS.tables;
    expect(rounds.map((round) => round.levels)).toEqual(Array(8).fill(from8to10));
    expect(Object.keys(from8to10).map(Number)).toEqual([8, 9, 10]);
    for (const round of rounds) expect(round.groups.every((group) => (group.level === undefined) === (group.kind !== 'brick') && group.haste === undefined)).toBe(true);
  });
});

describe('el Brick en el guion (T-079)', () => {
  const rounds = outbreakScript(CHERNOBYL).rounds;
  const bricks = (index: number) => rounds[index].groups.filter((group) => group.kind === 'brick');

  it('sale en las rondas 1 a 7 en el nivel 8: desde el brote 7 ninguna tropa baja del 8, tampoco el Brick (16 dic 2026)', () => {
    const levels = rounds.map((_, i) => [...new Set(bricks(i).map((group) => group.level))]);
    expect(levels).toEqual([[8], [8], [8], [8], [8], [8], [8], []]);
  });

  it('en la ronda 1 va solo: nadie sale despues por su carril', () => {
    const [brick] = bricks(0);
    expect(brick.lanes).toHaveLength(1);
    const after = rounds[0].groups.filter((group) => group.atMs > brick.atMs && group.lanes.includes(brick.lanes[0]));
    expect(after).toEqual([]);
  });

  it('desde la 2, en cada carril con Brick sale poco despues una tropa que se pone a cubierto, sin salir pegada a el', () => {
    for (let i = 1; i < 7; i++) {
      for (const brick of bricks(i)) {
        for (const lane of brick.lanes) {
          const next = rounds[i].groups.find((group) => group.atMs > brick.atMs && group.lanes.includes(lane) && group.kind !== 'skipper' && group.kind !== 'brick');
          expect(next, `ronda ${i + 1}, carril ${lane + 1}`).toBeDefined();
          const wait = (next?.atMs ?? 0) - brick.atMs;
          expect(wait, `ronda ${i + 1}, carril ${lane + 1}`).toBeGreaterThanOrEqual(8_000);
          expect(wait, `ronda ${i + 1}, carril ${lane + 1}`).toBeLessThanOrEqual(20_000);
        }
      }
    }
  });
});

describe('el tope de nivel (B7-05)', () => {
  it('sigue en 5 en todo el brote 7, sin aviso', () => {
    for (let i = 0; i < roundCount(CHERNOBYL); i++) {
      expect(levelCapAt(CHERNOBYL, i), `ronda ${i + 1}`).toBe(5);
      expect(roundUnlocks(CHERNOBYL, i)).toEqual([]);
    }
  });

  it('los brotes 1 a 6 no cambian aunque el 7 este vencido, y el Invernadero sigue hasta el 5', () => {
    for (const id of BEFORE) expect(carriedFeatures(id, EVERY_OUTBREAK)).toEqual(carriedFeatures(id, BEFORE));
    expect(ownedSoFar(EVERY_OUTBREAK).levelCap).toBe(5);
  });
});
