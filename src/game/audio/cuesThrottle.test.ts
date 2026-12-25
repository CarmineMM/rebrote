/** Lo que suena con A toda marcha (T-106, `throttleCues`): al usarla, seguido mientras dura y al acabarse, con el combate de verdad. */
import { describe, expect, it } from 'vitest';
import { SFX, THROTTLE_HUM } from '../config/audio';
import { stepCombat } from '../core/combat';
import { createMatch, createPlant, type MatchState } from '../core/match';
import { goFullThrottle } from '../core/throttle';
import { actionCue, throttleCues } from './cues';

/** Partida en el ataque, con una disparadora y A toda marcha recien usada en el nivel `level`. */
function running(level = 1): MatchState {
  const state = createMatch(5000, 0, 'melissa', true, [{ id: 'fullThrottle', level }]);
  const plants = state.plants.map((row, lane) => row.map((sown, col) => (lane === 2 && col === 3 ? createPlant() : sown)));
  return goFullThrottle({ ...state, plants, round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } });
}

const ids = (cues: ReturnType<typeof throttleCues>) => cues.map(({ id }) => id);

describe('A toda marcha', () => {
  it('al usarla, el motor arranca', () => {
    expect(actionCue({ type: 'power', power: 'fullThrottle' }, 3)?.id).toBe('throttleStart');
  });

  it('mientras dura ronronea seguido, uno cada `everyMs`, y al acabarse se para una vez', () => {
    let state = running();
    const full = state.throttle?.ms ?? 0;
    const heard: { id: string; ms: number }[] = [];
    for (let ms = 0; ms < full + 3000; ms += 50) {
      const before = state;
      state = { ...stepCombat(state, 50, () => 0.5).state, round: before.round };
      heard.push(...ids(throttleCues(before, state)).map((id) => ({ id, ms })));
    }
    const hums = heard.filter(({ id }) => id === 'throttleHum').map(({ ms }) => ms);
    expect(hums[0]).toBe(0);
    expect(hums).toHaveLength(full / THROTTLE_HUM.everyMs);
    hums.slice(1).forEach((ms, i) => expect(ms - hums[i]).toBe(THROTTLE_HUM.everyMs));
    expect(heard.filter(({ id }) => id === 'throttleEnd')).toHaveLength(1);
    expect(heard.at(-1)?.id).toBe('throttleEnd');
  });

  it('en la preparacion, que no gasta, se calla; y sin ella no suena nada', () => {
    const state = running();
    const prep: MatchState = { ...state, round: { ...state.round, phase: 'prep', prepMs: 60_000 } };
    expect(throttleCues(prep, stepCombat(prep, 5000, () => 0.5).state)).toEqual([]);
    expect(throttleCues(createMatch(), createMatch())).toEqual([]);
  });

  it('caben dos ronroneos a la vez, para que cada uno pise el final del anterior, y va muy por debajo de la pelea', () => {
    expect(SFX.throttleHum.maxVoices).toBeGreaterThanOrEqual(2);
    expect(SFX.throttleHum.volume).toBeLessThan(SFX.shot.volume);
  });
});
