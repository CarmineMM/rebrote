import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../../game/config/balance';
import { bossFirstSeenRound } from '../../game/core/rounds';
import type { OutbreakId } from '../../game/core/outbreaks';
import { LANGUAGES, text } from '../../i18n';
import { REMARK, REMARKS, boxerHelpFate, remarkAt, remarkFate, remarkHoldMs, remarkKey, remarkText, type Remark } from './remarks';
import { STORY_AT_ROUND, STORY_ORDER, replayableStories } from './stories';
import { typingDuration } from './typewriter';

const at = (round: number, phase: 'prep' | 'attack' = 'prep', outbreak: OutbreakId = 'morris') => ({ outbreak, round, phase });
const all = Object.entries(REMARKS).flatMap(([outbreak, list]) => (list ?? []).map((remark) => ({ outbreak: outbreak as OutbreakId, remark })));

describe('comentarios de la historia (T-043)', () => {
  it('el brote 4 tiene los del guion: en la preparacion de las rondas 2, 3, 4, 6, 8 y 9', () => {
    expect((REMARKS.morris ?? []).map((remark) => remark.round + 1)).toEqual([2, 3, 4, 6, 8, 9]);
    expect((REMARKS.morris ?? []).map((remark) => remark.speaker)).toEqual(['boxer', 'boxer', 'patty', 'patty', 'patty', 'boxer']);
  });

  it('sale en la preparacion de su ronda, no en el ataque ni en otra ronda', () => {
    expect(remarkAt(at(2), [])?.id).toBe('tooGood');
    expect(remarkAt(at(2, 'attack'), [])).toBeNull();
    expect(remarkAt(at(0), [])).toBeNull();
    expect(remarkAt(at(4), [])).toBeNull();
    expect(remarkAt(at(2, 'prep', 'creeper'), [])).toBeNull();
  });

  it('solo la primera vez (HG-02): visto, no vuelve; una partida cargada en otra ronda no saca los de antes', () => {
    const first = remarkAt(at(1), []);
    if (!first) throw new Error('falta el comentario de la ronda 2');
    expect(remarkAt(at(1), [remarkKey('morris', first)])).toBeNull();
    // Cargada en la ronda 6: solo el suyo, aunque no viera ninguno.
    expect(remarkAt(at(5), [])?.id).toBe('maybe');
  });

  it('se apunta con las viñetas vistas, pero no se puede volver a ver desde el Invernadero (HG-06)', () => {
    const keys = all.map(({ outbreak, remark }) => remarkKey(outbreak, remark));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.every((key) => key.startsWith('remark:'))).toBe(true);
    expect(keys.some((key) => (STORY_ORDER as readonly string[]).includes(key))).toBe(false);
    expect(replayableStories([...keys, 'morrisOpening'])).toEqual(['morrisOpening']);
  });

  it('cada uno en una ronda de su brote, uno por ronda y nunca en la de una viñeta', () => {
    for (const { id, rounds } of OUTBREAKS) {
      const list = REMARKS[id] ?? [];
      expect(new Set(list.map((remark) => remark.round)).size, id).toBe(list.length);
      expect(new Set(list.map((remark) => remark.id)).size, id).toBe(list.length);
      const stories = [...Object.keys(STORY_AT_ROUND[id] ?? {}).map(Number), bossFirstSeenRound(id)];
      for (const remark of list) {
        expect(remark.round, `${id}.${remark.id}`).toBeGreaterThanOrEqual(0);
        expect(remark.round, `${id}.${remark.id}`).toBeLessThan(rounds.length);
        expect(stories, `${id}.${remark.id}`).not.toContain(remark.round);
      }
    }
  });

  it('Patty duda poco y se va convenciendo: primero dudosa y, al final, contenta', () => {
    const patty = (REMARKS.morris ?? []).filter((remark) => remark.speaker === 'patty').map((remark) => remark.expression);
    expect(patty[0]).toBe('doubtful');
    expect(patty.at(-1)).toBe('happy');
  });
});

describe('el primer comentario del viaje (T-057)', () => {
  it('Patty, preocupada, en la preparacion de la ronda 2 del brote 5: en la 1 esta la cinematica de la salida', () => {
    expect(REMARKS.michelangelo).toEqual([{ id: 'noWalls', round: 1, speaker: 'patty', expression: 'hurried' }]);
    expect(remarkAt(at(1, 'prep', 'michelangelo'), [])?.id).toBe('noWalls');
    expect(remarkAt(at(0, 'prep', 'michelangelo'), [])).toBeNull();
    expect(STORY_AT_ROUND.michelangelo?.[0]).toBe('leaving');
  });

  it('solo la primera vez y sin parar el juego, como los del brote 4', () => {
    const remark = remarkAt(at(1, 'prep', 'michelangelo'), []);
    if (!remark) throw new Error('falta el comentario de Patty');
    expect(remarkAt(at(1, 'prep', 'michelangelo'), [remarkKey('michelangelo', remark)])).toBeNull();
    expect(remarkAt(at(1, 'attack', 'michelangelo'), [])).toBeNull();
  });

  it('dice lo del guion en los dos idiomas', () => {
    const remark = (REMARKS.michelangelo ?? [])[0];
    expect(remarkText(text('es'), 'michelangelo', remark, null)).toBe('No te confíes. Aquí fuera ya no hay muros que nos protejan.');
    expect(remarkText(text('en'), 'michelangelo', remark, null)).toBe('Stay sharp. Out here, there are no walls to protect us.');
  });
});

describe('Ada y Patty, sobre Melissa (T-065, ML-14)', () => {
  it('Ada en la preparacion de la ronda 2 del brote 6 y Patty en la de la 3', () => {
    expect(remarkAt(at(1, 'prep', 'melissa'), [])).toEqual({ id: 'bolts', round: 1, speaker: 'ada', expression: 'happy' });
    expect(remarkAt(at(2, 'prep', 'melissa'), [])).toEqual({ id: 'bossy', round: 2, speaker: 'patty', expression: 'happy' });
    expect(remarkAt(at(0, 'prep', 'melissa'), [])).toBeNull();
  });

  it('dicen lo del guion en español', () => {
    const say = (id: string) => remarkText(text('es'), 'melissa', (REMARKS.melissa ?? []).find((remark) => remark.id === id) as Remark, null);
    expect(say('bolts')).toBe('Las balas chocan con su escudo. Mis virotes, no.');
    expect(say('bossy')).toBe('Me gusta tenerla cerca. Aunque sea un poco mandona.');
  });
});

describe('Patty y Ada, sobre el Brick (T-079)', () => {
  it('Patty en la preparacion de la ronda 1 del brote 7 y Ada en la de la 3', () => {
    expect(remarkAt(at(0, 'prep', 'chernobyl'), [])).toEqual({ id: 'door', round: 0, speaker: 'patty', expression: 'doubtful' });
    expect(remarkAt(at(2, 'prep', 'chernobyl'), [])).toEqual({ id: 'plate', round: 2, speaker: 'ada', expression: 'happy' });
    expect(remarkAt(at(1, 'prep', 'chernobyl'), [])).toBeNull();
  });

  it('dicen lo de la spec 11 en español', () => {
    const say = (id: string) => remarkText(text('es'), 'chernobyl', (REMARKS.chernobyl ?? []).find((remark) => remark.id === id) as Remark, null);
    expect(say('door')).toBe('Eso no es un gusano. Es una puerta con patas.');
    expect(say('plate')).toBe('Las semillas rebotan en la plancha. Un virote, no.');
  });
});

describe('los textos de los comentarios (T-043)', () => {
  it.each(LANGUAGES)('%s: cada uno tiene su texto, corto', (language) => {
    const t = text(language);
    for (const { outbreak, remark } of all) {
      const line = remarkText(t, outbreak, remark, null);
      expect(line.length, `${outbreak}.${remark.id}`).toBeGreaterThan(10);
      expect(line.length, `${outbreak}.${remark.id}`).toBeLessThanOrEqual(80);
    }
  });

  it('los del guion, en español', () => {
    const t = text('es');
    const say = (id: string) => remarkText(t, 'morris', (REMARKS.morris ?? []).find((remark) => remark.id === id) as Remark, 'Ana');
    expect(say('tooGood')).toBe('Oye, esto se te da bien. Demasiado bien para seguir escondidos.');
    expect(say('noIdeas')).toBe('No le des ideas, Boxer. El refugio es todo lo que tenemos.');
  });

  it.each(LANGUAGES)('%s: cada uno dura en pantalla unos 5 s (HG-03)', (language) => {
    const t = text(language);
    for (const { outbreak, remark } of all) {
      const line = remarkText(t, outbreak, remark, null);
      const onScreen = typingDuration(line) + remarkHoldMs(line);
      expect(onScreen, `${outbreak}.${remark.id}`).toBeGreaterThanOrEqual(REMARK.onScreenMs);
      expect(onScreen, `${outbreak}.${remark.id}`).toBeLessThanOrEqual(6500);
    }
  });
});

describe('lo que se queda en pantalla (T-043, HG-03)', () => {
  it('una frase corta se queda hasta los 5 s; una larga, al menos lo justo para leerla', () => {
    expect(typingDuration('Hola.') + remarkHoldMs('Hola.')).toBe(REMARK.onScreenMs);
    const long = 'Una frase muy larga, '.repeat(10);
    expect(remarkHoldMs(long)).toBe(REMARK.minHoldMs);
  });
});

describe('que hace un comentario segun el momento (T-043)', () => {
  it('sale en la preparacion sin nada encima', () => {
    expect(remarkFate({ phase: 'prep', over: false, covered: false })).toBe('show');
  });

  it('espera debajo de una viñeta, un tour, un aviso, una ficha o la pausa: nunca coinciden en pantalla', () => {
    expect(remarkFate({ phase: 'prep', over: false, covered: true })).toBe('wait');
  });

  it('se corta al empezar el ataque (HG-04) o al acabar la partida', () => {
    expect(remarkFate({ phase: 'attack', over: false, covered: false })).toBe('cut');
    expect(remarkFate({ phase: 'attack', over: false, covered: true })).toBe('cut');
    expect(remarkFate({ phase: 'prep', over: true, covered: false })).toBe('cut');
    expect(remarkFate({ phase: null, over: false, covered: false })).toBe('cut');
  });
});

describe('la ayuda de Boxer contra Brain en pantalla', () => {
  it('sale en pleno ataque, espera tapada y solo la corta el final de la partida', () => {
    expect(boxerHelpFate({ over: false, covered: false })).toBe('show');
    expect(boxerHelpFate({ over: false, covered: true })).toBe('wait');
    expect(boxerHelpFate({ over: true, covered: false })).toBe('cut');
  });
});
