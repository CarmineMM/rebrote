import { describe, expect, it } from 'vitest';
import { BRAIN, OUTBREAKS } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { boxerHelpCoins, brainBit, claimBoxerHelp, isBoxerHelp, stepBoxerHelp } from './boxerHelp';
import { spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { CARDS } from './cards';
import { createMatch, createPlant, createWall, type MatchState } from './match';

/**
 * La ayuda de Boxer contra Brain (Carmine, 17 dic 2026): la primera vez que Brain se para a morder, Boxer regala monedas en
 * su bocadillo. Una vez por partida. En el brote 12 (T-121), al empezar.
 */

/** Una partida del brote 3, donde Boxer ayuda cuando Brain muerde. */
const brainMatch = () => createMatch(undefined, 0, 'brain');

/** Brain a punto de saltar en `x` del carril 2, que no cae en la prueba. */
function withBrain(state: MatchState, x: number): MatchState {
  const spawned = spawnEnemy(state, 'brain', 2, x, 1e9);
  const brain: Enemy = { ...spawned.enemies[spawned.enemies.length - 1], hop: { stage: 'rest', ms: 1, from: 0, to: 0 } };
  return { ...spawned, enemies: [...spawned.enemies.slice(0, -1), brain] };
}

function put(state: MatchState, lane: number, col: number, sown: ReturnType<typeof createWall> | ReturnType<typeof createPlant>): MatchState {
  return { ...state, plants: state.plants.map((row, l) => row.map((p, c) => (l === lane && c === col ? sown : p))) };
}

/** Avanza el combate con la ayuda de Boxer hasta `totalMs`. */
function run(state: MatchState, totalMs: number): MatchState {
  let current = state;
  for (let t = 0; t < totalMs; t += 16) current = stepBoxerHelp(stepCombat(current, 16)).state;
  return current;
}

describe('la ayuda de Boxer contra Brain', () => {
  it('una partida nueva empieza sin ella', () => {
    expect(createMatch().boxerHelp).toBe('none');
  });

  it('no sale mientras Brain salta por encima de las plantas que no son escudo', () => {
    const state = put(withBrain(brainMatch(), 7), 2, 4, createPlant());
    expect(run(state, 6000).boxerHelp).toBe('none');
  });

  it('queda esperando en cuanto un escudo para a Brain y no cambia el saldo hasta cobrarla', () => {
    const state = put(withBrain(brainMatch(), 7), 2, 4, createWall());
    let current = state;
    let steps = 0;
    while (current.boxerHelp === 'none' && steps++ < 400) current = stepBoxerHelp(stepCombat(current, 16)).state;
    expect(current.boxerHelp).toBe('pending');
    expect(current.balance).toBe(state.balance);
  });

  it(`al cobrarla suma ${BRAIN.boxerHelp.coins} monedas, una sola vez`, () => {
    const pending: MatchState = { ...brainMatch(), boxerHelp: 'pending' };
    const claimed = claimBoxerHelp(pending);
    expect(claimed.balance).toBe(pending.balance + BRAIN.boxerHelp.coins);
    expect(claimed.boxerHelp).toBe('claimed');
    expect(claimBoxerHelp(claimed)).toBe(claimed);
    expect(claimBoxerHelp(createMatch())).toEqual(createMatch());
  });

  it('cobrada, no vuelve aunque Brain muerda otra vez', () => {
    const state: MatchState = { ...put(withBrain(brainMatch(), 7), 2, 4, createWall()), boxerHelp: 'claimed' };
    expect(run(state, 6000).boxerHelp).toBe('claimed');
  });

  it('solo cuenta el mordisco de Brain, no el de otra tropa', () => {
    const state = spawnEnemy(createMatch(), 'worm', 2, 5);
    const bite: CombatEvent = { type: 'bite', enemyId: state.enemies[0].id, cell: { lane: 2, col: 4 } };
    expect(brainBit(state, [bite])).toBe(false);
    const brain = withBrain(createMatch(), 5);
    expect(brainBit(brain, [{ ...bite, enemyId: brain.enemies[0].id }])).toBe(true);
    expect(brainBit(brain, [{ type: 'revealed', enemyId: brain.enemies[0].id, cause: 'blast' }])).toBe(false);
  });

  it('se guarda con la partida', () => {
    const match: MatchState = { ...createMatch(), boxerHelp: 'pending' };
    expect(decodeSave(encodeSave(match, null, 1))?.match.boxerHelp).toBe('pending');
    expect(isBoxerHelp('given')).toBe(false);
  });
});

describe('la ayuda de Boxer al empezar el brote 12 (T-121, SM-15)', () => {
  // Sin el Tirachinas, que a su brote no se puede llevar hasta vencerlo (T-122): con el, la guardada no vale.
  const start = (): MatchState => ({ ...createMatch(undefined, 0, 'slammer'), cards: CARDS.filter((card) => card !== 'slingshot') });

  it('es un dato del brote: solo ayuda en el 3, al morder Brain, y en el 12, al empezar', () => {
    expect(OUTBREAKS.filter((outbreak) => outbreak.boxerHelp).map(({ id, boxerHelp }) => [id, boxerHelp])).toEqual([
      ['brain', { when: 'brainBite', coins: 300 }],
      ['slammer', { when: 'start', coins: 200 }],
    ]);
    expect(boxerHelpCoins('creeper')).toBe(0);
  });

  it('espera desde la ronda 1: 2000 en el marcador y, al verla, 2200, una sola vez', () => {
    expect([start().boxerHelp, start().balance]).toEqual(['pending', 2000]);
    const claimed = claimBoxerHelp(start());
    expect([claimed.boxerHelp, claimed.balance]).toEqual(['claimed', 2200]);
    expect(claimBoxerHelp(claimed)).toBe(claimed);
  });

  it('sale en todas las partidas de este brote, tambien con el ya vencido (SM-15)', () => {
    expect(createMatch(undefined, 0, 'slammer', true).boxerHelp).toBe('pending');
  });

  it('recargar no la repite, y si no se vio, sigue esperando aunque empiece el ataque', () => {
    const reload = (match: MatchState) => decodeSave(encodeSave(match, null, 1))?.match;
    expect(reload(claimBoxerHelp(start()))).toMatchObject({ boxerHelp: 'claimed', balance: 2200 });
    expect(reload(start())).toMatchObject({ boxerHelp: 'pending', balance: 2000 });
    expect(run(start(), 2000).boxerHelp).toBe('pending');
  });

  it('una partida de desarrollo que empieza en otra ronda no la trae', () => {
    expect(createMatch(undefined, 2, 'slammer').boxerHelp).toBe('none');
  });
});
