import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../config/balance';
import { ACTS, AI_TOWERS, actOf, reachedAct, type Act } from './acts';
import { outbreakIndex } from './outbreaks';

describe('actos de la historia (T-054, ES5-02)', () => {
  it('los cuatro primeros brotes son la defensa y el quinto empieza el viaje', () => {
    expect(['creeper', 'elkCloner', 'brain', 'morris'].map((id) => actOf(id as never))).toEqual(['defense', 'defense', 'defense', 'defense']);
    expect(actOf('michelangelo')).toBe('journey');
  });

  it('el viaje llega hasta Nimda y el decimo brote empieza la ciudad (T-097)', () => {
    for (const id of ['michelangelo', 'melissa', 'chernobyl', 'codeRed', 'nimda'] as const) expect(actOf(id)).toBe('journey');
    expect(actOf('sasser')).toBe('city');
  });

  it('el viaje y la ciudad acaban en una torre; la defensa, no (T-097)', () => {
    expect(ACTS.filter((act) => act.tower).map((act) => act.id)).toEqual(['journey', 'city']);
    expect(ACTS.filter((act) => act.tower).length).toBeLessThanOrEqual(AI_TOWERS);
  });

  it('los actos van en el orden de los brotes y empiezan en el primero', () => {
    expect(ACTS[0].from).toBe(OUTBREAKS[0].id);
    for (let i = 1; i < ACTS.length; i++) expect(outbreakIndex(ACTS[i].from)).toBeGreaterThan(outbreakIndex(ACTS[i - 1].from));
    expect(new Set(ACTS.map((act) => act.id)).size).toBe(ACTS.length);
  });

  it('el ultimo acto no tiene fin: un brote que se anade al final es suyo', () => {
    const acts: Act[] = [
      { id: 'defense', from: 'creeper' },
      { id: 'journey', from: 'elkCloner' },
    ];
    expect(actOf('creeper', acts)).toBe('defense');
    for (const id of ['elkCloner', 'brain', 'morris', 'michelangelo'] as const) expect(actOf(id, acts)).toBe('journey');
  });

  it('un jugador llega al viaje al vencer a Morris (ES5-03, a)', () => {
    expect(reachedAct([])).toBe('defense');
    expect(reachedAct(['creeper', 'elkCloner', 'brain'])).toBe('defense');
    expect(reachedAct(['creeper', 'elkCloner', 'brain', 'morris'])).toBe('journey');
    expect(reachedAct(['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo'])).toBe('journey');
  });

  it('un jugador llega a la ciudad al vencer a Nimda, aunque el brote 10 aun no se pueda jugar (T-097)', () => {
    const journey = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed'];
    expect(reachedAct(journey)).toBe('journey');
    expect(reachedAct([...journey, 'nimda'])).toBe('city');
  });

  it('cuenta el brote mas lejano vencido, aunque falten anteriores, y no se pasa del ultimo', () => {
    expect(reachedAct(['morris'])).toBe('journey');
    expect(reachedAct(['michelangelo'])).toBe('journey');
    expect(reachedAct(['otro-que-no-existe'])).toBe('defense');
  });
});
