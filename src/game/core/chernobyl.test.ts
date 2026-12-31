import { describe, expect, it } from 'vitest';
import type { EnemyKind } from './combat';
import { BOARD, ENEMY_LEVELS, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import { actOf } from './acts';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, ownedSoFar, readyOutbreaks, routeStops } from './route';
import { isBossPreparing, stepRound } from './rounds';
import { carriedFeatures, levelCapAt, newFeaturesAt, roundUnlocks, unlockedAt } from './unlocks';
import { troopHome, troopVariant } from './variants';

/**
 * El brote 7, el de Chernobyl (T-078; B7-01, B7-02, B7-03 y B7-06 cerradas por Carmine el 16 dic 2026 con la recomendacion, y
 * B7-04 y B7-05 el 15 dic 2026). Sus tropas son los tres Copycat y el Skipper con el color de Chernobyl, de nivel 4 y 5, y el
 * tope de nivel de las disparadoras sigue en 5. El Brick, su tropa nueva, llega con T-079 (en las rondas 1 a 7, con nivel fijo)
 * y el jefe con T-080: desde entonces el brote se juega. Las reglas del jefe, en `smelter.test.ts`.
 */

const CHERNOBYL = 'chernobyl' as const;
/** Las tropas que vuelven (B7-01): los tres Copycat y el Skipper. */
const RECRUITED: EnemyKind[] = ['copycat', 'copycatArmored', 'copycatSpitter', 'skipper'];
const EVERY_OUTBREAK = OUTBREAKS.map((outbreak) => outbreak.id);
/** Los brotes 1 a 6 (desde T-087 hay otro despues del 7). */
const BEFORE = EVERY_OUTBREAK.slice(0, EVERY_OUTBREAK.indexOf(CHERNOBYL));
const HOLE_X = BOARD.columns + 0.75;

describe('brote 7 con su jefe (T-078 y T-080)', () => {
  it('es el septimo de la lista, con Chernobyl de jefe (T-080), y se pide en desarrollo con ?brote=7', () => {
    expect(outbreakNumber(CHERNOBYL)).toBe(7);
    expect(outbreakScript(CHERNOBYL).boss).toBe('chernobyl');
    expect(isOutbreakReady(CHERNOBYL)).toBe(true);
    expect(outbreakFromParam('7')).toBe(CHERNOBYL);
    expect(outbreakFromParam(CHERNOBYL)).toBe(CHERNOBYL);
    expect(outbreakFromParam('8')).toBe('codeRed');
  });

  it('se abre en la ruta al vencer a Melissa, y no antes', () => {
    expect(isOutbreakOpen(CHERNOBYL, BEFORE.filter((id) => id !== 'melissa'))).toBe(false);
    expect(isOutbreakOpen(CHERNOBYL, BEFORE)).toBe(true);
    expect(readyOutbreaks()).toContain(CHERNOBYL);
    expect(routeStops(BEFORE).slice(-4)).toEqual([
      { kind: 'outbreak', id: 'melissa', standing: 'defeated', current: false },
      { kind: 'outbreak', id: CHERNOBYL, standing: 'open', current: true },
      // Tras el, el brote 8 en sombra (T-089).
      { kind: 'outbreak', id: 'codeRed', standing: 'locked', current: false },
      { kind: 'final', act: 'journey', towers: 1 },
    ]);
  });

  it('el aviso de beta ya no sale al vencerlo: desde T-110 el ultimo brote es el de Blaster', () => {
    expect(lastOutbreak()).toBe('blaster');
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

  it('se prepara a la derecha en la ronda 7, mientras Boxer cuenta quien fue, y no antes', () => {
    for (let i = 0; i < 6; i++) expect(isBossPreparing(createMatch(5000, i, CHERNOBYL)), `ronda ${i + 1}`).toBe(false);
    expect(isBossPreparing(createMatch(5000, 6, CHERNOBYL))).toBe(true);
  });

  it('en la ronda 8 llega su escolta de nivel 5 con su grito (CH-08) y despues el, por el carril del centro, con su guardia', () => {
    const last = roundCount(CHERNOBYL) - 1;
    const { groups } = outbreakScript(CHERNOBYL).rounds[last];
    const boss = groups.findIndex((group) => group.kind === 'chernobyl');
    expect(groups[boss].lanes).toEqual([2]);
    expect(boss).toBe(groups.length - 1);
    const escort = groups.slice(0, boss);
    expect(escort.map((group) => group.kind)).toEqual(['copycatArmored', 'copycatSpitter', 'copycatSpitter']);
    expect(escort.every((group) => group.level === 5 && group.lanes.join() === '0,2,4')).toBe(true);
    expect(escort[0].shout).toBe('escort');

    const prep = createMatch(5000, last, CHERNOBYL);
    let state = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    state = stepRound(state, groups[boss].atMs, HOLE_X, () => 0).state;
    const out = state.enemies.filter((e) => e.kind === 'chernobyl' || e.guard !== null);
    expect(out.map((e) => e.kind)).toEqual(['chernobyl', 'brick', 'brick']);
    expect(out.every((e) => e.lane === 2)).toBe(true);
    expect(Math.min(...out.map((e) => e.x))).toBeCloseTo(HOLE_X);
  });
});

describe('sus tropas (B7-01) y su nivel (B7-04)', () => {
  const rounds = outbreakScript(CHERNOBYL).rounds;
  const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)));

  it('saca los tres Copycat y el Skipper, sin el Minstrel, los Lurker ni ningun gusano, y el Brick, que es suyo (T-079)', () => {
    expect([...kinds].sort()).toEqual([...RECRUITED, 'brick', 'chernobyl'].sort());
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

  it('del 4 y el 5 (`from4to5`, Carmine, 21 dic 2026) en todas las rondas; con nivel fijo, solo el Brick y la escolta del jefe', () => {
    const { from4to5 } = ENEMY_LEVELS.tables;
    expect(rounds.map((round) => round.levels)).toEqual(Array(8).fill(from4to5));
    expect(Object.keys(from4to5).map(Number)).toEqual([4, 5]);
    for (const round of rounds.slice(0, 7)) expect(round.groups.every((group) => (group.level === undefined) === (group.kind !== 'brick') && group.haste === undefined)).toBe(true);
  });
});

describe('el Brick en el guion (T-079)', () => {
  const rounds = outbreakScript(CHERNOBYL).rounds;
  const bricks = (index: number) => rounds[index].groups.filter((group) => group.kind === 'brick');

  it('sale en las rondas 1 a 7 en el nivel 4, el mas bajo de las tropas del brote (21 dic 2026)', () => {
    const levels = rounds.map((_, i) => [...new Set(bricks(i).map((group) => group.level))]);
    expect(levels).toEqual([[4], [4], [4], [4], [4], [4], [4], []]);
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
    // Lo del aire es del 12 (T-121): se mira en su test.
    const known = EVERY_OUTBREAK.filter((id) => id !== 'slammer');
    for (const id of BEFORE) expect(carriedFeatures(id, known)).toEqual(carriedFeatures(id, BEFORE));
    expect(ownedSoFar(EVERY_OUTBREAK).levelCap).toBe(5);
  });
});
