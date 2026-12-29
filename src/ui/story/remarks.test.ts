import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../../game/config/balance';
import { bossFirstSeenRound } from '../../game/core/rounds';
import type { OutbreakId } from '../../game/core/outbreaks';
import { LANGUAGES, text } from '../../i18n';
import { REMARK, REMARKS, attackFate, remarkAt, remarkFate, remarkHoldMs, remarkKey, remarkText, type Remark } from './remarks';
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

describe('Boxer y Patty, en el brote 2 (T-127)', () => {
  const ROUNDS = [1, 2, 3, 4, 6, 7];

  it('hablan por turno en todas las rondas menos la 5, que es la de la viñeta de Elk Cloner', () => {
    expect((REMARKS.elkCloner ?? []).map((remark) => remark.round + 1)).toEqual(ROUNDS);
    expect((REMARKS.elkCloner ?? []).map((remark) => remark.speaker)).toEqual(['boxer', 'patty', 'boxer', 'patty', 'boxer', 'patty']);
    expect(bossFirstSeenRound('elkCloner')).toBe(4);
    expect(remarkAt(at(4, 'prep', 'elkCloner'), [])).toBeNull();
  });

  it('dicen lo del guion en los dos idiomas', () => {
    const say = (language: 'es' | 'en') => (REMARKS.elkCloner ?? []).map((remark) => remarkText(text(language), 'elkCloner', remark, null));
    expect(say('es')).toEqual([
      'Lo de Creeper no fue suerte. Esto se te da muy bien.',
      '¡Mis plantas nunca habían apuntado tan bien! Eso es cosa tuya.',
      '¿Ves, Patty? Te dije que tenía talento.',
      'Talento y buena mano con las plantas. ¡Casi como yo!',
      'Yo tardé años en aprender esto. Tú, un rato.',
      'Que venga con sus poemas. ¡El jardín está en buenas manos!',
    ]);
    expect(say('en')).toEqual([
      'Creeper wasn’t luck. You’re really good at this.',
      'My plants have never aimed this well! That’s all you.',
      'See, Patty? I told you this one had talent.',
      'Talent and a green thumb. Almost as green as mine!',
      'It took me years to learn this. It took you no time.',
      'Let him bring his poems. The garden’s in good hands!',
    ]);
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
    expect(remarkAt(at(1, 'prep', 'melissa'), [])).toEqual({ id: 'bolts', round: 1, speaker: 'ada', expression: 'happy', cards: ['crossbow'] });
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
    expect(remarkAt(at(2, 'prep', 'chernobyl'), [])).toEqual({ id: 'plate', round: 2, speaker: 'ada', expression: 'happy', cards: ['crossbow'] });
    expect(remarkAt(at(1, 'prep', 'chernobyl'), [])).toBeNull();
  });

  it('dicen lo de la spec 11 en español', () => {
    const say = (id: string) => remarkText(text('es'), 'chernobyl', (REMARKS.chernobyl ?? []).find((remark) => remark.id === id) as Remark, null);
    expect(say('door')).toBe('Eso no es un gusano. Es una puerta con patas.');
    expect(say('plate')).toBe('Las semillas rebotan en la plancha. Un virote, no.');
  });
});

describe('se acerca la torre (T-090)', () => {
  it('Boxer y Ada en las rondas 4 y 6 del brote 7, detras de los del Brick', () => {
    expect(remarkAt(at(3, 'prep', 'chernobyl'), [])).toEqual({ id: 'thumb', round: 3, speaker: 'boxer', expression: 'normal' });
    expect(remarkAt(at(5, 'prep', 'chernobyl'), [])).toEqual({ id: 'cables', round: 5, speaker: 'ada', expression: 'doubtful' });
  });

  it('en el brote 8, en las rondas 1, 2, 5 y 7; en la 4, la primera con Code Red a la vista, solo la viñeta', () => {
    expect((REMARKS.codeRed ?? []).map(({ round, speaker, expression }) => [round + 1, speaker, expression])).toEqual([
      [1, 'ada', 'doubtful'],
      [2, 'boxer', 'normal'],
      [5, 'ada', 'normal'],
      [7, 'boxer', 'happy'],
    ]);
    expect(bossFirstSeenRound('codeRed')).toBe(3);
    expect(remarkAt(at(3, 'prep', 'codeRed'), [])).toBeNull();
  });

  it.each(LANGUAGES)('%s: a la IA no se la llama por su nombre hasta el brote 10: se descubre al vencer al 9 (MC-12)', (language) => {
    for (const { outbreak, remark } of all.filter((entry) => entry.outbreak !== 'sasser')) expect(remarkText(text(language), outbreak, remark, null)).not.toMatch(/moira/i);
  });

  it('dicen lo del guion en los dos idiomas', () => {
    const say = (language: 'es' | 'en', outbreak: OutbreakId) =>
      (REMARKS[outbreak] ?? []).filter((remark) => outbreak !== 'chernobyl' || remark.round > 2).map((remark) => remarkText(text(language), outbreak, remark, null));
    expect(say('es', 'chernobyl')).toEqual(['¿Ven la torre? Hace poco la tapaba con el pulgar. Hoy ya no.', 'Cada vez hay más cables por el suelo. Y todos van hacia allí.']);
    expect(say('es', 'codeRed')).toEqual([
      'A estos el hielo ni les hace tiritar. Yo probaría con fuego.',
      'Ya se oye la torre. Zumba como un motor viejo.',
      'Si ella está ahí arriba, ya sabe que venimos.',
      'Que lo sepa. Después de este, llamamos a su puerta.',
    ]);
    expect(say('en', 'chernobyl')).toEqual(['See the tower? Not long ago I could hide it behind my thumb. Not today.', 'More and more cables on the ground. And they all lead there.']);
    expect(say('en', 'codeRed')).toEqual([
      'Ice won’t even make these shiver. I’d try fire.',
      'You can hear the tower now. It hums like an old fridge.',
      'If she’s up there, she already knows we’re coming.',
      'Let her. After this one, we knock on her door.',
    ]);
  });
});

describe('en la torre (T-096)', () => {
  it('Patty, Ada y Boxer en las rondas 3, 5 y 6 del brote 9, antes de lo que cuenta Boxer de Nimda en la 7', () => {
    expect((REMARKS.nimda ?? []).map(({ round, speaker, expression }) => [round + 1, speaker, expression])).toEqual([
      [3, 'patty', 'happy'],
      [5, 'ada', 'doubtful'],
      [6, 'boxer', 'normal'],
    ]);
    expect(bossFirstSeenRound('nimda')).toBe(6);
    expect(remarkAt(at(6, 'prep', 'nimda'), [])).toBeNull();
  });

  it('dicen lo del guion en los dos idiomas', () => {
    const say = (language: 'es' | 'en') => (REMARKS.nimda ?? []).map((remark) => remarkText(text(language), 'nimda', remark, null));
    expect(say('es')).toEqual([
      'Si siembras delante, la puerta se abre más lejos. ¡Haz sitio!',
      'Demasiadas puertas para alguien que no quiere visitas.',
      'Está todo demasiado tranquilo ahí arriba.',
    ]);
    expect(say('en')).toEqual([
      'Plant in front and the door opens further away. Make some room!',
      'That’s a lot of doors for someone who doesn’t want visitors.',
      'It’s far too quiet up there.',
    ]);
  });
});

describe('en la ciudad (T-102)', () => {
  it('Ada, Patty y Boxer en las rondas 2, 6 y 7 del brote 10; en la 5, la primera con Sasser a la vista, solo la viñeta', () => {
    expect((REMARKS.sasser ?? []).map(({ round, speaker, expression }) => [round + 1, speaker, expression])).toEqual([
      [2, 'ada', 'happy'],
      [6, 'patty', 'happy'],
      [7, 'boxer', 'normal'],
    ]);
    expect(bossFirstSeenRound('sasser')).toBe(4);
    expect(remarkAt(at(4, 'prep', 'sasser'), [])).toBeNull();
  });

  it('dicen lo del guion en los dos idiomas', () => {
    const say = (language: 'es' | 'en') => (REMARKS.sasser ?? []).map((remark) => remarkText(text(language), 'sasser', remark, null));
    expect(say('es')).toEqual([
      'Llevan la calle puesta. Tienen mejor gusto que ella.',
      'Cuando uno deje su silueta, siémbrale una mina debajo.',
      'Que cuente lo que quiera. Moira ni sabe que estamos aquí.',
    ]);
    expect(say('en')).toEqual([
      'They’re wearing the street. They’ve got better taste than she does.',
      'When one leaves its outline, plant a mine under it.',
      'Let him count all he likes. Moira doesn’t even know we’re here.',
    ]);
  });
});

describe('alguien nos vigila (T-114)', () => {
  it('Boxer, Ada y Patty en las rondas 1, 2, 4 y 7 del brote 11; en la 5, la primera con Blaster a la vista, solo la viñeta', () => {
    expect((REMARKS.blaster ?? []).map(({ round, speaker, expression }) => [round + 1, speaker, expression])).toEqual([
      [1, 'boxer', 'normal'],
      [2, 'ada', 'doubtful'],
      [4, 'patty', 'doubtful'],
      [7, 'patty', 'happy'],
    ]);
    expect(bossFirstSeenRound('blaster')).toBe(4);
    expect(remarkAt(at(4, 'prep', 'blaster'), [])).toBeNull();
  });

  it('T-112: sin la carta del escudo, Ada no pide un muro', () => {
    expect(remarkAt(at(1, 'prep', 'blaster'), [], ['shooter', 'fire'])).toBeNull();
    expect(remarkAt(at(1, 'prep', 'blaster'), [], ['shooter', 'shield'])?.id).toBe('lightLine');
  });

  it('dicen lo del guion en los dos idiomas', () => {
    const say = (language: 'es' | 'en') => (REMARKS.blaster ?? []).map((remark) => remarkText(text(language), 'blaster', remark, null));
    expect(say('es')).toEqual([
      'Hay alguien en las azoteas. No se queden mucho rato quietos.',
      'Si veis una línea de luz, está apuntando. ¡Poned un muro delante!',
      '¿Detrás del Brick? Qué valiente.',
      'Siempre va a por la mejor. ¡Entonces sabemos por dónde va a salir!',
    ]);
    expect(say('en')).toEqual([
      'There’s someone on the rooftops. Don’t stay still for too long.',
      'If you see a line of light, it’s aiming. Put a wall in front!',
      'Behind the Brick? How brave.',
      'He always goes for the best one. Then we know where he’ll show up!',
    ]);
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

describe('lo que se dice en pleno ataque: la ayuda de Boxer contra Brain y los animos', () => {
  it('sale en pleno ataque, espera tapada y solo la corta el final de la partida', () => {
    expect(attackFate({ over: false, covered: false })).toBe('show');
    expect(attackFate({ over: false, covered: true })).toBe('wait');
    expect(attackFate({ over: true, covered: false })).toBe('cut');
  });
});
