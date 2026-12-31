import { describe, expect, it } from 'vitest';
import { POWER_IDS } from '../../game/core/powers';
import { LANGUAGES, text } from '../../i18n';
import { PRAISE_BY, PRAISE_PACE, praiseFor, praiseKey, praiseText } from './praise';
import { remarkHoldMs } from './remarks';
import { typingDuration } from './typewriter';

const t = text('es');

describe('los animos al usar un invento (T-127)', () => {
  it('los celebra quien los hizo: Patty los inventos, Ada los ingenios y las dos A toda marcha', () => {
    expect(PRAISE_BY).toEqual({ relocate: ['patty'], grenade: ['patty'], iceWall: ['patty'], gearWheel: ['ada'], caltrops: ['ada'], firecracker: ['ada'], fullThrottle: ['patty', 'ada'] });
    expect(Object.keys(PRAISE_BY).sort()).toEqual([...POWER_IDS].sort());
  });

  it('la primera vez, siempre; la segunda, solo A toda marcha', () => {
    for (const power of POWER_IDS) {
      expect(praiseFor(t, power, []), power).toEqual({ power, again: null });
      const again = praiseFor(t, power, [praiseKey(power)]);
      if (power === 'fullThrottle') expect(again).not.toBeNull();
      else expect(again, power).toBeNull();
    }
  });

  it('haber celebrado uno no quita la primera vez de otro', () => {
    expect(praiseFor(t, 'iceWall', [praiseKey('grenade')])).toEqual({ power: 'iceWall', again: null });
  });

  it('A toda marcha cambia de frase cada vez: salen todas y nunca la misma dos veces seguidas', () => {
    const count = t.story.praise.again.fullThrottle.length;
    const seen = [praiseKey('fullThrottle')];
    for (let last = 0; last < count; last++) {
      const drawn = Array.from({ length: 100 }, (_, i) => praiseFor(t, 'fullThrottle', seen, last, () => i / 100)?.again);
      expect(drawn).not.toContain(last);
      expect(new Set(drawn).size).toBe(count - 1);
    }
  });

  it('la primera de A toda marcha es la que pidio Carmine', () => {
    expect(praiseText(t, { power: 'fullThrottle', again: null })).toBe('¡Siii, daleee!');
    expect(praiseText(t, { power: 'fullThrottle', again: 0 })).toBe('¡Dale, dale, dale!');
  });

  it.each(LANGUAGES)('%s: cada frase es corta y se va pronto, que suele pillar en pleno ataque', (language) => {
    const { first, again } = text(language).story.praise;
    for (const line of [...Object.values(first), ...again.fullThrottle]) {
      expect(line.length, line).toBeGreaterThan(8);
      expect(line.length, line).toBeLessThanOrEqual(70);
      expect(typingDuration(line) + remarkHoldMs(line, PRAISE_PACE), line).toBeLessThanOrEqual(5000);
    }
    expect(new Set([first.fullThrottle, ...again.fullThrottle]).size).toBe(again.fullThrottle.length + 1);
  });
});
