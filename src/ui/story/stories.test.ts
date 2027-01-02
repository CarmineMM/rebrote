import { describe, expect, it } from 'vitest';
import { LANGUAGES, text } from '../../i18n';
import { OUTBREAKS } from '../../game/config/balance';
import { betaNoticeDue, betaNoticeShows } from '../beta/betaNotice';
import { NICKNAME } from '../../game/playerName';
import { STORY_MUSIC } from '../../game/config/music';
import { REFUGE_STORY } from '../../game/core/refuge';
import { lastOutbreak } from '../../game/core/route';
import {
  CINEMATIC_STORIES,
  STORIES,
  STORY_AFTER_BOSS,
  STORY_AT_ROUND,
  STORY_CATCH_UP,
  STORY_ORDER,
  STORY_PROMPTS,
  asksName,
  cardOf,
  cardText,
  isCinematic,
  isSpoken,
  loreOutbreak,
  loreStory,
  nameAfterStory,
  replayableStories,
  stepText,
  storiesAt,
  storyScript,
  storyMusicOf,
  storySteps,
  storyTitle,
  type StoryId,
} from './stories';
import { glyphs, revealTimes, typedLength, typingDuration, TYPEWRITER } from './typewriter';

describe('cuando salen las viñetas (T-031)', () => {
  it('la apertura sale al empezar el brote 1, en la preparacion de la ronda 1, si no se vio', () => {
    expect(storiesAt({ kind: 'match', outbreak: 'creeper', round: 0, phase: 'prep' }, [])).toEqual(['opening']);
    expect(storiesAt({ kind: 'match', outbreak: 'creeper', round: 0, phase: 'prep' }, ['opening'])).toEqual([]);
  });

  it('una partida cargada en otra ronda o en pleno ataque no la saca', () => {
    expect(storiesAt({ kind: 'match', outbreak: 'creeper', round: 3, phase: 'prep' }, [])).toEqual([]);
    expect(storiesAt({ kind: 'match', outbreak: 'creeper', round: 0, phase: 'attack' }, [])).toEqual([]);
  });

  it('al vencer a Creeper por primera vez, la cinematica de la rebelion y despues lo que cuenta Boxer; la segunda vez, nada', () => {
    expect(storiesAt({ kind: 'victory', outbreak: 'creeper' }, ['opening'])).toEqual(['rebellion', 'creeperDown']);
    expect(storiesAt({ kind: 'victory', outbreak: 'creeper' }, ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse'])).toEqual([]);
  });

  it('en el Invernadero sale Patty la primera vez', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper'] }, ['rebellion', 'creeperDown'])).toEqual(['pattyGreenhouse']);
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper'] }, ['rebellion', 'creeperDown', 'pattyGreenhouse'])).toEqual([]);
  });

  it('quien vencio a Creeper sin ver lo de Boxer lo ve al entrar al Invernadero, antes de Patty (Y-06)', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper'] }, [])).toEqual(['rebellion', 'creeperDown', 'pattyGreenhouse']);
  });

  it('quien vio las viñetas de Creeper antes de la cinematica la ve una vez al entrar al Invernadero (T-049, MC-11)', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper'] }, ['creeperDown', 'pattyGreenhouse'])).toEqual(['rebellion']);
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper'] }, ['rebellion', 'creeperDown', 'pattyGreenhouse'])).toEqual([]);
  });

  it('sin el Invernadero abierto no sale nada', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [] }, [])).toEqual([]);
  });
});

describe('Boxer cuenta que fue cada jefe antes de su combate (T-032, VT-04)', () => {
  const at = (round: number, phase: 'prep' | 'attack' = 'prep') => ({ kind: 'match' as const, outbreak: 'creeper' as const, round, phase });

  it('sale en la preparacion de la ronda 5 del brote 1, cuando Creeper empieza a prepararse (la 8 hasta T-047 y la 7 hasta T-082)', () => {
    expect(storiesAt(at(4), ['opening'])).toEqual(['lore:creeper']);
    expect(storiesAt(at(4), ['opening', 'lore:creeper'])).toEqual([]);
  });

  it('antes no, en pleno ataque tampoco; si no se vio, en la preparacion de las siguientes hasta la del combate', () => {
    expect([0, 2, 3].flatMap((round) => storiesAt(at(round), ['opening']))).toEqual([]);
    expect(storiesAt(at(4, 'attack'), [])).toEqual([]);
    expect(storiesAt(at(5), [])).toEqual(['lore:creeper']);
  });

  it('es una sola viñeta de Boxer con su texto de cada brote, y se vuelve a ver antes de lo que cuenta al vencerlo', () => {
    expect(loreStory('creeper')).toBe('lore:creeper');
    expect(loreOutbreak('lore:creeper')).toBe('creeper');
    expect(loreOutbreak('creeperDown')).toBeNull();
    expect(loreOutbreak('lore:otro')).toBeNull();
    expect(storyScript('lore:creeper').map((step) => (isSpoken(step) ? step.speaker : null))).toEqual(['boxer']);
    const order = [...STORY_ORDER];
    expect(order.indexOf('lore:creeper')).toBeGreaterThan(order.indexOf('opening'));
    expect(order.indexOf('lore:creeper')).toBeLessThan(order.indexOf('creeperDown'));
    expect(replayableStories(['creeperDown', 'lore:creeper'])).toEqual(['lore:creeper', 'creeperDown']);
  });

  it('su texto y su titulo salen de los textos de cada brote: anadir la de un jefe nuevo es anadir un texto', () => {
    const [step] = storyScript('lore:creeper');
    expect(stepText(text('es'), 'lore:creeper', step, null)).toBe(text('es').story.lore.creeper.line);
    expect(stepText(text('en'), 'lore:creeper', step, 'Ana')).toBe(text('en').story.lore.creeper.line);
    expect(storyTitle(text('es'), 'lore:creeper')).toBe('El Creeper de verdad');
    expect(storyTitle(text('en'), 'lore:creeper')).toBe('The real Creeper');
    expect(storyTitle(text('es'), 'creeperDown')).toBe('Esto no ha terminado');
  });
});

describe('el giro: la historia del brote 4 (T-043)', () => {
  const at = (round: number, phase: 'prep' | 'attack' = 'prep') => ({ kind: 'match' as const, outbreak: 'morris' as const, round, phase });

  it('la apertura sale al empezar el brote 4 y la de mitad en la preparacion de la ronda 5, si no se vieron', () => {
    expect(storiesAt(at(0), [])).toEqual(['morrisOpening']);
    expect(storiesAt(at(4), [])).toEqual(['morrisDebate']);
    expect(storiesAt(at(0), ['morrisOpening'])).toEqual([]);
    expect(storiesAt(at(4), ['morrisDebate'])).toEqual([]);
  });

  it('en el ataque o en otras rondas no salen: una partida cargada despues no las saca', () => {
    expect(storiesAt(at(0, 'attack'), [])).toEqual([]);
    expect(storiesAt(at(4, 'attack'), [])).toEqual([]);
    expect([1, 2, 3, 5].flatMap((round) => storiesAt(at(round), []))).toEqual([]);
  });

  it('lo que cuenta Boxer del Morris real sigue saliendo en la ronda 7, cuando se prepara, sin pisarse con las demas', () => {
    expect(storiesAt(at(6), ['morrisOpening', 'morrisDebate'])).toEqual(['lore:morris']);
  });

  it('al vencer a Morris por primera vez sale el final; la segunda vez, nada; si quedo sin ver, en el Invernadero', () => {
    expect(storiesAt({ kind: 'victory', outbreak: 'morris' }, [])).toEqual(['morrisDown']);
    expect(storiesAt({ kind: 'victory', outbreak: 'morris' }, ['morrisDown'])).toEqual([]);
    const seen = ['rebellion', 'creeperDown', 'pattyGreenhouse'];
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper', 'elkCloner', 'brain', 'morris'] }, seen)).toEqual(['morrisDown']);
    expect(storiesAt({ kind: 'greenhouse', defeated: ['creeper', 'elkCloner', 'brain'] }, seen)).toEqual([]);
  });

  it('Boxer cuenta quien fue Code Red en la ronda 4, la primera con el jefe asomado, aunque su combate no este todavia (T-087)', () => {
    const at = (round: number, seen: string[] = []) => storiesAt({ kind: 'match', outbreak: 'codeRed', round, phase: 'prep' }, seen);
    expect([0, 1, 2].flatMap((round) => at(round))).toEqual([]);
    expect(at(3)).toEqual(['lore:codeRed']);
    expect(at(7)).toEqual(['lore:codeRed']);
    expect(at(4, ['lore:codeRed'])).toEqual([]);
  });

  it('Boxer cuenta quien fue Nimda en la ronda 7 (T-092), sin decir que su nombre es "admin" al reves (NI-01)', () => {
    const at = (round: number, seen: string[] = []) => storiesAt({ kind: 'match', outbreak: 'nimda', round, phase: 'prep' }, seen);
    expect([1, 2, 3, 4, 5].flatMap((round) => at(round))).toEqual([]);
    expect(at(6)).toEqual(['lore:nimda']);
    expect(at(6, ['lore:nimda'])).toEqual([]);
    for (const language of LANGUAGES) {
      const { line, card } = text(language).story.lore.nimda;
      expect(`${line} ${card}`.toLowerCase(), language).not.toMatch(/admin|al rev[eé]s|backwards|septiembre|september/);
    }
  });

  it('Boxer cuenta quien fue Sasser en la ronda 5 (T-099), sin decir quien lo hizo, su pais ni a quien afecto (SS-01)', () => {
    const at = (round: number, seen: string[] = []) => storiesAt({ kind: 'match', outbreak: 'sasser', round, phase: 'prep' }, seen);
    expect([1, 2, 3].flatMap((round) => at(round))).toEqual([]);
    expect(at(4)).toEqual(['lore:sasser']);
    expect(at(5, ['lore:sasser'])).toEqual([]);
    for (const language of LANGUAGES) {
      const { line, card } = text(language).story.lore.sasser;
      expect(`${line} ${card}`.toLowerCase(), language).not.toMatch(/alem[aá]n|german|estudiante|student|jaschan|microsoft|windows|hospital|banco|bank|avi[oó]n|airline|flight/);
    }
  });

  it('Boxer cuenta quien fue Blaster en la ronda 5 (T-109), sin decir quien lo hizo, su pais, a que empresa apuntaba ni a quien afecto (BL-01)', () => {
    const at = (round: number, seen: string[] = []) => storiesAt({ kind: 'match', outbreak: 'blaster', round, phase: 'prep' }, seen);
    expect([0, 1, 2, 3].flatMap((round) => at(round))).toEqual([]);
    expect(at(4)).toEqual(['lore:blaster']);
    expect(at(5, ['lore:blaster'])).toEqual([]);
    for (const language of LANGUAGES) {
      const { line, card } = text(language).story.lore.blaster;
      expect(`${line} ${card}`.toLowerCase(), language).not.toMatch(/microsoft|windows|gates|parson|estudiante|student|ee\. ?uu|estados unidos|united states|american|minnesota|china|chino|chinese|ruman|romania|banco|bank|avi[oó]n|airline|hospital/);
    }
  });

  it('se vuelven a ver en el orden de la historia, despues de las del brote 3', () => {
    const order = [...STORY_ORDER];
    // Despues, lo del brote 5: la salida del refugio (T-057), en la ronda 1, lo que cuenta Boxer de Michelangelo (T-056), en
    // la 4, y la llegada de Ada al vencerlo (T-062). Y lo que cuenta de Melissa en la ronda 7 del brote 6 (T-065).
    // Al final, lo que sale al vencer a Melissa (T-075) y lo que cuenta Boxer de Chernobyl en la ronda 7 del brote 7 (T-080).
    // Y lo de Code Red, en la ronda 4 del brote 8 (T-087). En el 9, la llegada a la torre (T-096), lo que cuenta de Nimda en la
    // ronda 7 (T-092) y, al vencerlo, la torre vacia (T-096).
    expect(order.slice(order.indexOf('morrisOpening'))).toEqual([
      ...['morrisOpening', 'morrisDebate', 'lore:morris', 'morrisDown'],
      ...['leaving', 'lore:michelangelo', 'michelangeloDown', 'lore:melissa', 'adaTrusts', 'moreSurvivors', 'lore:chernobyl', 'lore:codeRed'],
      ...['towerArrival', 'lore:nimda', 'emptyTower'],
      // En el 10, la llegada a la ciudad (T-102), lo que cuenta de Sasser en la ronda 5 (T-099) y la calle que se enciende.
      ...['cityArrival', 'lore:sasser', 'cityLights'],
      // Y lo que cuenta de Blaster, en la ronda 5 del 11 (T-109), y lo que sale al vencerlo (T-114, T-115).
      'lore:blaster', 'rooftopPhotos', 'errand',
      // Lo que cuenta de Slammer, en la ronda 4 del 12 (T-121).
      'lore:slammer',
    ]);
    expect(order.indexOf('morrisOpening')).toBeGreaterThan(order.indexOf('lore:brain'));
    expect(order.slice(0, 5)).toEqual(['opening', 'lore:creeper', 'rebellion', 'creeperDown', 'pattyGreenhouse']);
  });

  it('Boxer y Patty hablan en las tres; en la de mitad Patty duda', () => {
    expect(STORIES.morrisOpening.map((step) => step.speaker)).toEqual(['boxer', 'patty']);
    expect(STORIES.morrisDebate.map((step) => step.speaker)).toEqual(['boxer', 'patty', 'boxer']);
    expect(STORIES.morrisDebate.find((step) => step.speaker === 'patty')?.expression).toBe('doubtful');
    expect(STORIES.morrisDown.map((step) => step.speaker)).toEqual(['boxer', 'patty', 'patty']);
  });

  it('el final acaba con Patty: "Nos espera un largo viaje."', () => {
    const last = STORIES.morrisDown[STORIES.morrisDown.length - 1];
    expect(last.speaker).toBe('patty');
    expect(stepText(text('es'), 'morrisDown', last, 'Ana')).toBe('Nos espera un largo viaje.');
    expect(stepText(text('en'), 'morrisDown', last, 'Ana')).toBe('We have a long journey ahead.');
  });

  it('Boxer llama al jugador por su nombre al proponer salir; sin nombre, la frase se lee igual', () => {
    const [pots] = STORIES.morrisDown;
    expect(stepText(text('es'), 'morrisDown', pots, 'Carmine')).toContain('¡Agarra las macetas, Carmine, que nos vamos de excursión!');
    expect(stepText(text('es'), 'morrisDown', pots, null)).toContain('¡Agarra las macetas, que nos vamos de excursión!');
    expect(stepText(text('en'), 'morrisDown', pots, 'Carmine')).toContain('Grab the flowerpots, Carmine, ');
    expect(stepText(text('en'), 'morrisDown', pots, null)).toContain('Grab the flowerpots, we');
  });

  it('no preguntan nada', () => {
    expect((['morrisOpening', 'morrisDebate', 'morrisDown'] as const).some(asksName)).toBe(false);
  });
});

describe('las viñetas de cada secuencia (T-031)', () => {
  it('el guion del arranque: Boxer abre y cuenta, y Patty se presenta en el Invernadero', () => {
    expect(STORIES.opening.map((step) => step.speaker)).toEqual(['boxer']);
    expect(STORIES.rebellion.map((step) => step.speaker)).toEqual(['boxer', 'boxer', 'boxer', 'boxer', 'boxer', 'boxer']);
    expect(STORIES.creeperDown.map((step) => step.speaker)).toEqual(['boxer', 'boxer']);
    expect(STORIES.pattyGreenhouse.map((step) => step.speaker)).toEqual(['patty']);
  });

  it('sin nadie que pida el nombre (T-033), la viñeta que lo pregunta se salta y la secuencia sigue', () => {
    expect(storySteps('creeperDown', []).map((step) => step.id)).toEqual(['onward']);
    expect(storySteps('creeperDown', ['name']).map((step) => step.id)).toEqual(['name', 'onward']);
  });

  it('en el Invernadero se pueden volver a ver las ya vistas, en el orden de la historia (Y-05)', () => {
    expect(replayableStories([])).toEqual([]);
    expect(replayableStories(['pattyGreenhouse', 'opening', 'otra'])).toEqual(['opening', 'pattyGreenhouse']);
    const all: StoryId[] = [...STORY_ORDER];
    expect(replayableStories(all)).toEqual(all);
  });
});

describe('Boxer pregunta el nombre (T-033)', () => {
  it('lo pregunta tras la caida de Creeper, despues de explicar el mundo en la cinematica (NJ-01, T-049)', () => {
    expect(storySteps('creeperDown', STORY_PROMPTS).map((step) => step.id)).toEqual(['name', 'onward']);
    expect(STORY_ORDER.indexOf('rebellion')).toBe(STORY_ORDER.indexOf('creeperDown') - 1);
    expect(storySteps('creeperDown', STORY_PROMPTS).find((step) => isSpoken(step) && step.prompt === 'name')?.id).toBe('name');
    expect(STORY_ORDER.filter(asksName)).toEqual(['creeperDown']);
  });

  it('al acabar o saltar esa secuencia sin nombre, Boxer le pone el apodo: nunca queda sin nombre (NJ-02)', () => {
    expect(nameAfterStory('creeperDown', null)).toBe(NICKNAME);
  });

  it('con nombre (escrito en la viñeta o en Opciones) no se cambia; las demas secuencias no tocan el nombre', () => {
    expect(nameAfterStory('creeperDown', 'Ana')).toBeNull();
    expect(nameAfterStory('opening', null)).toBeNull();
    expect(nameAfterStory('pattyGreenhouse', null)).toBeNull();
  });

  it('las viñetas siguientes le llaman por su nombre, tambien por el apodo', () => {
    const onward = STORIES.creeperDown.find((step) => step.id === 'onward');
    const hello = STORIES.pattyGreenhouse[0];
    if (!onward) throw new Error('falta la viñeta 5');
    expect(stepText(text('es'), 'creeperDown', onward, 'Carmine')).toMatch(/^Pues esto no ha terminado, Carmine\. /);
    expect(stepText(text('es'), 'creeperDown', onward, NICKNAME)).toMatch(/^Pues esto no ha terminado, Rookie\. /);
    expect(stepText(text('en'), 'creeperDown', onward, NICKNAME)).toMatch(/^Well, this isn't over, Rookie\. /);
    expect(stepText(text('es'), 'pattyGreenhouse', hello, 'Carmine')).toMatch(/^¿Así que tú eres quien ha parado a Creeper, Carmine\? Soy Patty\./);
    expect(stepText(text('en'), 'pattyGreenhouse', hello, 'Carmine')).toMatch(/^So you're the one who stopped Creeper, Carmine\? I'm Patty\./);
    expect(stepText(text('es'), 'pattyGreenhouse', hello, null)).toMatch(/^¿Así que tú eres quien ha parado a Creeper\? Soy Patty\./);
  });

  it('el nombre va como dato dentro de la frase: nada se interpreta', () => {
    const onward = STORIES.creeperDown.find((step) => step.id === 'onward');
    if (!onward) throw new Error('falta la viñeta 5');
    expect(stepText(text('es'), 'creeperDown', onward, '<b>$&</b>')).toContain(', <b>$&</b>. ');
  });
});

describe('los textos de las viñetas (T-031)', () => {
  it.each(LANGUAGES)('%s: cada viñeta tiene su texto, y cada secuencia su titulo', (language) => {
    const t = text(language);
    for (const id of STORY_ORDER) {
      expect(storyTitle(t, id)).toBeTruthy();
      // Un plano mudo no lleva nada que leer (T-115).
      for (const step of storyScript(id)) if (!('silent' in step)) expect(stepText(t, id, step, null).length, `${id}.${step.id}`).toBeGreaterThan(10);
    }
  });

  it('sin nombre, Boxer sigue sin llamarle de ninguna forma; con nombre, lo usa', () => {
    const onward = STORIES.creeperDown.find((step) => step.id === 'onward');
    if (!onward) throw new Error('falta la viñeta 5');
    expect(stepText(text('es'), 'creeperDown', onward, null)).toMatch(/^Pues esto no ha terminado\. /);
    expect(stepText(text('es'), 'creeperDown', onward, 'Carmine')).toMatch(/^Pues esto no ha terminado, Carmine\. /);
    expect(stepText(text('en'), 'creeperDown', onward, null)).toMatch(/^Well, this isn't over\. /);
  });
});

describe('el texto sale letra a letra (T-031, Y-07)', () => {
  it('la primera letra sale enseguida y cada una tarda lo mismo', () => {
    expect(revealTimes('abc')).toEqual([0, TYPEWRITER.msPerChar, 2 * TYPEWRITER.msPerChar]);
    expect(typedLength('abc', 0)).toBe(1);
    expect(typedLength('abc', TYPEWRITER.msPerChar)).toBe(2);
    expect(typedLength('abc', 10_000)).toBe(3);
  });

  it('tras un punto o una coma seguidos de espacio hay una pausa; dentro de un numero no', () => {
    const times = revealTimes('Hola. Ya');
    expect(times[6] - times[5]).toBe(TYPEWRITER.msPerChar);
    expect(times[5] - times[4]).toBe(TYPEWRITER.msPerChar + TYPEWRITER.pauseMs['.']);
    const decimal = revealTimes('1.5');
    expect(decimal[2] - decimal[1]).toBe(TYPEWRITER.msPerChar);
  });

  it('las letras con tilde y los emojis cuentan como una', () => {
    expect(glyphs('ñandú 🌱')).toHaveLength(7);
    expect(typingDuration('🌱🌱')).toBe(TYPEWRITER.msPerChar);
    expect(typingDuration('')).toBe(0);
  });
});

describe('la cinematica de la rebelion (T-049)', () => {
  it('es una secuencia propia, una de las cuatro cinematicas, y va justo antes de las viñetas del nombre', () => {
    expect(CINEMATIC_STORIES).toEqual(['rebellion', 'leaving', 'emptyTower', 'errand']);
    expect(isCinematic('rebellion')).toBe(true);
    expect(isCinematic('creeperDown')).toBe(false);
    expect(STORY_AFTER_BOSS.creeper).toEqual(['rebellion', 'creeperDown']);
  });

  it('la narra Boxer entera, plano a plano, y no pregunta nada', () => {
    expect(new Set(STORIES.rebellion.map((step) => step.speaker))).toEqual(new Set(['boxer']));
    expect(asksName('rebellion')).toBe(false);
  });

  it('cada plano tiene su texto en los dos idiomas, y las frases de siempre siguen igual', () => {
    for (const language of LANGUAGES) {
      for (const step of STORIES.rebellion) expect(stepText(text(language), 'rebellion', step, null).length).toBeGreaterThan(20);
      expect(storyTitle(text(language), 'rebellion').length).toBeGreaterThan(0);
    }
    const [creeper, ai] = STORIES.rebellion;
    expect(stepText(text('es'), 'rebellion', creeper, null)).toMatch(/hasta que ella lo sacó de la pantalla\.$/);
    expect(stepText(text('es'), 'rebellion', ai, null)).toMatch(/^Ella es una IA\./);
  });
});

describe('la cinematica de la salida del refugio (T-057)', () => {
  const defense = ['creeper', 'elkCloner', 'brain', 'morris'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisOpening', 'morrisDebate', 'morrisDown'];

  it('sale al empezar el brote 5 por primera vez, en la preparacion de la ronda 1, antes que nada de la ronda', () => {
    expect(isCinematic('leaving')).toBe(true);
    expect(STORY_AT_ROUND.michelangelo).toEqual({ 0: 'leaving' });
    expect(storiesAt({ kind: 'match', outbreak: 'michelangelo', round: 0, phase: 'prep' }, before)).toEqual(['leaving']);
  });

  it('vista una vez, no vuelve a salir sola; en el ataque o en otra ronda no sale', () => {
    expect(storiesAt({ kind: 'match', outbreak: 'michelangelo', round: 0, phase: 'prep' }, [...before, 'leaving'])).toEqual([]);
    expect(storiesAt({ kind: 'match', outbreak: 'michelangelo', round: 0, phase: 'attack' }, before)).toEqual([]);
    expect(storiesAt({ kind: 'match', outbreak: 'michelangelo', round: 2, phase: 'prep' }, before)).toEqual([]);
  });

  it('quien ya empezo el brote 5 sin verla la ve al entrar al Invernadero (SA-04): con una partida suya guardada o con Michelangelo vencido', () => {
    expect(STORY_CATCH_UP).toEqual(['leaving']);
    expect(storiesAt({ kind: 'greenhouse', defeated: defense, playing: 'michelangelo' }, before)).toEqual(['leaving']);
    // Con Michelangelo vencido, despues sale la llegada de Ada (T-062), que tambien quedo sin ver.
    expect(storiesAt({ kind: 'greenhouse', defeated: [...defense, 'michelangelo'], playing: null }, before)).toEqual(['leaving', 'michelangeloDown']);
    expect(storiesAt({ kind: 'greenhouse', defeated: [...defense, 'michelangelo'] }, [...before, 'leaving', 'michelangeloDown'])).toEqual([]);
  });

  it('quien acaba de vencer a Morris no la ve en el Invernadero: sale al empezar el brote 5', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: defense }, before)).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: defense, playing: 'morris' }, before)).toEqual([]);
  });

  it('en el Invernadero va despues de lo que quedo sin ver de los jefes y antes de Patty', () => {
    const due = storiesAt({ kind: 'greenhouse', defeated: defense, playing: 'michelangelo' }, ['opening']);
    expect(due).toEqual(['rebellion', 'creeperDown', 'morrisDown', 'leaving', 'pattyGreenhouse']);
  });

  it('se vuelve a ver desde el Invernadero, tras el final del brote 4 y antes de lo que cuenta Boxer de Michelangelo', () => {
    const order = [...STORY_ORDER];
    expect(order.indexOf('leaving')).toBe(order.indexOf('morrisDown') + 1);
    expect(order.indexOf('lore:michelangelo')).toBeGreaterThan(order.indexOf('leaving'));
    expect(replayableStories([...before, 'leaving'])).toContain('leaving');
  });

  it('un rotulo solo puede ir en una cinematica: las viñetas siempre las dice alguien', () => {
    for (const id of STORY_ORDER) if (!isCinematic(id)) expect(storyScript(id).every(isSpoken), id).toBe(true);
  });

  it('Patty y Boxer se turnan plano a plano y el ultimo es el rotulo, que no dice nadie; no pregunta nada', () => {
    expect(STORIES.leaving.map((step) => (isSpoken(step) ? step.speaker : 'rotulo'))).toEqual(['patty', 'boxer', 'patty', 'boxer', 'rotulo']);
    expect(storySteps('leaving', STORY_PROMPTS)).toHaveLength(5);
    expect(asksName('leaving')).toBe(false);
  });

  it('cada plano tiene su texto en los dos idiomas, cortos, y el rotulo es el de la segunda parte', () => {
    for (const language of LANGUAGES) {
      for (const step of STORIES.leaving) {
        const line = stepText(text(language), 'leaving', step, null);
        expect(line.length, `${language}.${step.id}`).toBeGreaterThan(10);
        expect(line.length, `${language}.${step.id}`).toBeLessThanOrEqual(90);
      }
      expect(storyTitle(text(language), 'leaving').length).toBeGreaterThan(0);
    }
    const title = STORIES.leaving[4];
    expect(stepText(text('es'), 'leaving', title, null)).toBe('Segunda parte: el viaje');
    expect(stepText(text('en'), 'leaving', title, null)).toBe('Part two: the journey');
    expect(stepText(text('es'), 'leaving', STORIES.leaving[2], null)).toBe('Hacía años que no veía el cielo.');
  });
});

describe('llega Ada al caer Michelangelo (T-062)', () => {
  const defense = ['creeper', 'elkCloner', 'brain', 'morris'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisOpening', 'morrisDebate', 'morrisDown', 'leaving', 'lore:michelangelo'];

  it('al vencer a Michelangelo por primera vez salen sus viñetas; la segunda vez, nada', () => {
    expect(STORY_AFTER_BOSS.michelangelo).toEqual(['michelangeloDown']);
    expect(storiesAt({ kind: 'victory', outbreak: 'michelangelo' }, before)).toEqual(['michelangeloDown']);
    expect(storiesAt({ kind: 'victory', outbreak: 'michelangelo' }, [...before, 'michelangeloDown'])).toEqual([]);
  });

  it('no salen tras ningun otro jefe', () => {
    for (const { id } of OUTBREAKS) if (id !== 'michelangelo') expect(storiesAt({ kind: 'victory', outbreak: id }, []), id).not.toContain('michelangeloDown');
  });

  it('el aviso de beta, si el brote 5 es el ultimo, toca a la vez pero espera a que acaben', () => {
    const won = [...defense, 'michelangelo'];
    expect(betaNoticeDue({ kind: 'victory', outbreak: 'michelangelo' }, won, null, 'michelangelo')).toBe(true);
    expect(storiesAt({ kind: 'victory', outbreak: 'michelangelo' }, before)).toHaveLength(1);
    // Con las viñetas delante no se ve; al acabarlas, si.
    expect(betaNoticeShows(true, true, true)).toBe(false);
    expect(betaNoticeShows(true, false, true)).toBe(true);
    expect(betaNoticeShows(false, false, true)).toBe(false);
  });

  it('quien ya habia vencido a Michelangelo las ve una vez al entrar al Invernadero, antes de Patty', () => {
    const won = [...defense, 'michelangelo'];
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual(['michelangeloDown']);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, [...before, 'michelangeloDown'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: defense, playing: 'michelangelo' }, before)).toEqual([]);
  });

  it('en el Invernadero, lo pendiente va en el orden de la historia: la salida del refugio antes que Ada', () => {
    const won = [...defense, 'michelangelo'];
    const seen = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisDown'];
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, seen)).toEqual(['leaving', 'michelangeloDown']);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, [])).toEqual(['rebellion', 'creeperDown', 'morrisDown', 'leaving', 'michelangeloDown', 'pattyGreenhouse']);
  });

  it('se vuelven a ver desde el Invernadero, al final del brote 5, con su titulo', () => {
    // Tras ellas, solo lo del brote 6, lo que cuenta Boxer de Melissa (T-065) y "Ada confia" (T-075), y lo que cuenta de
    // Chernobyl (T-080), de Code Red (T-087) lo del brote 9 (T-092, T-096) y lo del 10 (T-099, T-102), y lo de Blaster (T-109).
    const after = STORY_ORDER.slice(STORY_ORDER.indexOf('michelangeloDown'));
    expect(after).toEqual(['michelangeloDown', 'lore:melissa', 'adaTrusts', 'moreSurvivors', 'lore:chernobyl', 'lore:codeRed', 'towerArrival', 'lore:nimda', 'emptyTower', 'cityArrival', 'lore:sasser', 'cityLights', 'lore:blaster', 'rooftopPhotos', 'errand', 'lore:slammer']);
    expect(STORY_ORDER.indexOf('michelangeloDown')).toBeGreaterThan(STORY_ORDER.indexOf('lore:michelangelo'));
    expect(replayableStories([...before, 'michelangeloDown'])).toContain('michelangeloDown');
    expect(storyTitle(text('es'), 'michelangeloDown')).toBe('Ada');
    expect(storyTitle(text('en'), 'michelangeloDown')).toBe('Ada');
  });

  it('seis viñetas: Ada con prisa abre, Patty duda, Boxer pregunta y Ada cierra contenta; no pregunta nada', () => {
    const steps = STORIES.michelangeloDown;
    expect(steps.map((step) => step.speaker)).toEqual(['ada', 'patty', 'boxer', 'ada', 'ada', 'ada']);
    expect(steps.map((step) => step.expression)).toEqual(['hurried', 'doubtful', 'normal', 'happy', 'normal', 'happy']);
    expect(isCinematic('michelangeloDown')).toBe(false);
    expect(asksName('michelangeloDown')).toBe(false);
  });

  it('las frases del guion: la bronca de Ada y la de Patty, en los dos idiomas', () => {
    const [dangerous, flattened] = STORIES.michelangeloDown;
    expect(stepText(text('es'), 'michelangeloDown', dangerous, null)).toBe('¡Eh, vosotros! Eso fue muy peligroso. No deberíais estar aquí fuera.');
    expect(stepText(text('es'), 'michelangeloDown', flattened, null)).toMatch(/^Fue muy peligroso, sí…/);
    expect(stepText(text('en'), 'michelangeloDown', dangerous, null)).toBe("Hey, you lot! That was really dangerous. You shouldn't be out here.");
    expect(stepText(text('en'), 'michelangeloDown', flattened, null)).toMatch(/^It was really dangerous, yes…/);
  });

  it('la ultima promete la ballesta y llama al jugador por su nombre; sin nombre, va sin el', () => {
    const joining = STORIES.michelangeloDown[5];
    expect(stepText(text('es'), 'michelangeloDown', joining, 'Carmine')).toMatch(/Y mañana os enseño mi ballesta, Carmine\.$/);
    expect(stepText(text('es'), 'michelangeloDown', joining, null)).toMatch(/Y mañana os enseño mi ballesta\.$/);
    expect(stepText(text('en'), 'michelangeloDown', joining, 'Carmine')).toMatch(/I'll show you my crossbow, Carmine\.$/);
    expect(stepText(text('en'), 'michelangeloDown', joining, null)).toMatch(/I'll show you my crossbow\.$/);
  });

  it('caben en el bocadillo: dos o tres frases cortas', () => {
    for (const language of LANGUAGES) {
      for (const step of STORIES.michelangeloDown) expect(stepText(text(language), 'michelangeloDown', step, 'Rookie').length, `${language}.${step.id}`).toBeLessThanOrEqual(150);
    }
  });
});

describe('la musica de la historia (T-049, MC-09)', () => {
  it('cada secuencia con musica propia existe', () => {
    for (const id of Object.keys(STORY_MUSIC)) expect(STORY_ORDER).toContain(id);
  });

  it('suena la heroica en la cinematica y en las viñetas del nombre y del Invernadero, no en las demas', () => {
    expect(storyMusicOf(['rebellion'])).toBe('heroic');
    expect(storyMusicOf(['creeperDown'])).toBe('heroic');
    expect(storyMusicOf(['pattyGreenhouse', 'morrisDown', 'opening'])).toBeNull();
  });

  it('la salida del refugio estrena la del viaje (T-057, MV-03): se prepara si toca verla al entrar al Invernadero', () => {
    expect(storyMusicOf(['leaving'])).toBe('journey');
    const defense = ['creeper', 'elkCloner', 'brain', 'morris'];
    const seen = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisDown'];
    expect(storyMusicOf(storiesAt({ kind: 'greenhouse', defeated: defense, playing: 'michelangelo' }, seen))).toBe('journey');
    expect(storyMusicOf(storiesAt({ kind: 'greenhouse', defeated: defense }, seen))).toBeNull();
  });

  it('lo que saldria al vencer a Creeper por primera vez dice que se prepare la heroica; ya visto, nada', () => {
    expect(storyMusicOf(storiesAt({ kind: 'victory', outbreak: 'creeper' }, ['opening']))).toBe('heroic');
    expect(storyMusicOf(storiesAt({ kind: 'victory', outbreak: 'creeper' }, ['rebellion', 'creeperDown']))).toBeNull();
    expect(storyMusicOf(storiesAt({ kind: 'victory', outbreak: 'morris' }, []))).toBeNull();
  });
});

describe('Ada confia al caer Melissa (T-075)', () => {
  const outside = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisOpening', 'morrisDebate', 'morrisDown', 'leaving', 'michelangeloDown', 'lore:melissa'];

  it('al vencer a Melissa por primera vez salen sus seis viñetas; la segunda vez, nada', () => {
    expect(STORY_AFTER_BOSS.melissa).toEqual(['adaTrusts']);
    expect(storyScript('adaTrusts')).toHaveLength(6);
    expect(storiesAt({ kind: 'victory', outbreak: 'melissa' }, before)).toEqual(['adaTrusts']);
    expect(storiesAt({ kind: 'victory', outbreak: 'melissa' }, [...before, 'adaTrusts'])).toEqual([]);
  });

  it('son las que abren el Refugio (REFUGE_STORY)', () => {
    expect(REFUGE_STORY).toBe('adaTrusts');
    expect(STORY_AFTER_BOSS.melissa).toContain(REFUGE_STORY);
  });

  it('quien ya habia vencido a Melissa las ve una vez al entrar al Invernadero', () => {
    const won = [...outside, 'melissa'];
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual(['adaTrusts']);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, [...before, 'adaTrusts'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: outside }, before)).toEqual([]);
  });

  it('el aviso de beta, si el brote 6 es el ultimo, espera a que acaben', () => {
    expect(betaNoticeDue({ kind: 'victory', outbreak: 'melissa' }, [...outside, 'melissa'], null, 'melissa')).toBe(true);
    expect(betaNoticeShows(true, true, true)).toBe(false);
  });

  it('se vuelven a ver desde el Invernadero, al final, con su titulo', () => {
    expect(replayableStories([...before, 'adaTrusts']).at(-1)).toBe('adaTrusts');
  });
});

describe('Boxer da la pista de los supervivientes que quedan (T-127)', () => {
  const won = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisDown', 'leaving', 'michelangeloDown', 'adaTrusts'];

  it('sale una vez en el Invernadero si queda gente por encontrar; si no, no', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: won, someoneLeft: true }, before)).toEqual(['moreSurvivors']);
    expect(storiesAt({ kind: 'greenhouse', defeated: won, someoneLeft: true }, [...before, 'moreSurvivors'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won, someoneLeft: false }, before)).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual([]);
  });

  it('va detras de lo que quedo por ver y no sale en una partida ni al vencer', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'nimda'], someoneLeft: true }, before)).toEqual(['emptyTower', 'moreSurvivors']);
    for (const { id } of OUTBREAKS) expect(storiesAt({ kind: 'victory', outbreak: id }, []), id).not.toContain('moreSurvivors');
  });

  it('la dice Boxer, con el nombre si lo hay, y manda a los brotes de afuera: en los del refugio no hay nadie', () => {
    expect(STORIES.moreSurvivors.map((step) => step.speaker)).toEqual(['boxer', 'boxer']);
    const [notAlone, goBack] = STORIES.moreSurvivors;
    expect(stepText(text('es'), 'moreSurvivors', notAlone, 'Ana')).toBe('Estuve pensando, Ana. Ada no puede ser la única que escondía gente.');
    expect(stepText(text('es'), 'moreSurvivors', notAlone, null)).toBe('Estuve pensando. Ada no puede ser la única que escondía gente.');
    expect(stepText(text('es'), 'moreSurvivors', goBack, null)).toMatch(/desde que salimos del refugio/);
    expect(stepText(text('en'), 'moreSurvivors', goBack, null)).toMatch(/since we left the shelter/);
    for (const language of LANGUAGES) for (const step of STORIES.moreSurvivors) expect(stepText(text(language), 'moreSurvivors', step, 'Rookie').length).toBeLessThanOrEqual(150);
  });

  it('se vuelve a ver desde "Historia", tras "Ada confia"', () => {
    expect(STORY_ORDER.indexOf('moreSurvivors')).toBe(STORY_ORDER.indexOf('adaTrusts') + 1);
    for (const language of LANGUAGES) expect(storyTitle(text(language), 'moreSurvivors').length).toBeGreaterThan(5);
  });
});

describe('la llegada a la torre y la torre vacia (T-096)', () => {
  const won = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisDown', 'leaving', 'michelangeloDown', 'adaTrusts'];
  const match = (round: number, phase: 'prep' | 'attack') => ({ kind: 'match', outbreak: 'nimda', round, phase }) as const;

  it('la llegada sale al empezar el brote 9 por primera vez: tres viñetas, Boxer, Ada y Patty', () => {
    expect(storiesAt(match(0, 'prep'), before)).toEqual(['towerArrival']);
    expect(storiesAt(match(0, 'prep'), [...before, 'towerArrival'])).toEqual([]);
    expect(storiesAt(match(0, 'attack'), before)).toEqual([]);
    expect(isCinematic('towerArrival')).toBe(false);
    expect(STORIES.towerArrival.map((step) => step.speaker)).toEqual(['boxer', 'ada', 'patty']);
  });

  it('la cinematica sale antes de la victoria la primera vez que cae Nimda; repetir el brote, nada', () => {
    expect(isCinematic('emptyTower')).toBe(true);
    expect(storiesAt({ kind: 'victory', outbreak: 'nimda' }, [...before, 'towerArrival', 'lore:nimda'])).toEqual(['emptyTower']);
    expect(storiesAt({ kind: 'victory', outbreak: 'nimda' }, [...before, 'emptyTower'])).toEqual([]);
  });

  it('quien vencio a Nimda antes de que existiera la ve una vez al entrar al Invernadero', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'nimda'] }, before)).toEqual(['emptyTower']);
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'nimda'] }, [...before, 'emptyTower'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual([]);
  });

  it('el aviso de beta ya no sale con ella: el ultimo brote terminado es el 12 (T-123), y tras vencer a Slammer sale, cuando no haya nada delante', () => {
    expect(lastOutbreak()).toBe('slammer');
    expect(betaNoticeDue({ kind: 'victory', outbreak: 'nimda' }, [...won, 'nimda'], null)).toBe(false);
    expect(betaNoticeDue({ kind: 'victory', outbreak: 'slammer' }, [...won, 'nimda', 'sasser', 'blaster', 'slammer'], null)).toBe(true);
    expect(betaNoticeShows(true, true, true)).toBe(false);
    expect(betaNoticeShows(true, false, true)).toBe(true);
  });

  it('las dos se vuelven a ver desde "Historia", en su sitio, con su titulo', () => {
    const seen = replayableStories([...before, 'emptyTower', 'lore:nimda', 'towerArrival']);
    expect(seen.slice(-3)).toEqual(['towerArrival', 'lore:nimda', 'emptyTower']);
    for (const language of LANGUAGES) for (const id of ['towerArrival', 'emptyTower'] as const) expect(storyTitle(text(language), id).length).toBeGreaterThan(5);
  });

  it('seis planos con quien los dice; el ultimo lleva ademas el rotulo de la tercera parte, y los demas ninguno', () => {
    expect(STORIES.emptyTower.map((step) => step.speaker)).toEqual(['boxer', 'ada', 'ada', 'boxer', 'patty', 'patty']);
    expect(STORIES.emptyTower.map(cardOf)).toEqual([null, null, null, null, null, 'title']);
    const last = STORIES.emptyTower[5];
    expect(cardText(text('es'), 'emptyTower', last)).toBe('Tercera parte: la ciudad');
    expect(cardText(text('en'), 'emptyTower', last)).toBe('Part three: the city');
    expect(stepText(text('es'), 'emptyTower', last, null)).toBe('La siguiente está ahí. En la ciudad.');
    // El de la salida, que no lo dice nadie, sigue siendo su paso entero.
    expect(cardText(text('es'), 'leaving', STORIES.leaving[4])).toBe('Segunda parte: el viaje');
  });

  it('es la musica del viaje la que lo cierra', () => {
    expect(storyMusicOf(['emptyTower'])).toBe('journey');
    expect(storyMusicOf(['towerArrival'])).toBeNull();
  });
});

describe('la llegada a la ciudad y la calle que se enciende (T-102)', () => {
  const won = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed', 'nimda'];
  const before = ['opening', 'rebellion', 'creeperDown', 'pattyGreenhouse', 'morrisDown', 'leaving', 'michelangeloDown', 'adaTrusts', 'towerArrival', 'emptyTower'];
  const match = (round: number, phase: 'prep' | 'attack') => ({ kind: 'match', outbreak: 'sasser', round, phase }) as const;
  const say = (language: 'es' | 'en', id: 'cityArrival' | 'cityLights', name: string | null) => STORIES[id].map((step) => stepText(text(language), id, step, name));

  it('la llegada sale una vez, al empezar el brote 10: Patty, Boxer y Ada', () => {
    expect(storiesAt(match(0, 'prep'), before)).toEqual(['cityArrival']);
    expect(storiesAt(match(0, 'prep'), [...before, 'cityArrival'])).toEqual([]);
    expect(storiesAt(match(0, 'attack'), before)).toEqual([]);
    expect(storiesAt(match(1, 'prep'), before)).toEqual([]);
    expect(STORIES.cityArrival.map((step) => step.speaker)).toEqual(['patty', 'boxer', 'ada']);
  });

  it('las del final salen al vencer a Sasser por primera vez; el aviso de beta ya no va detras (T-110)', () => {
    const victory = { kind: 'victory', outbreak: 'sasser' } as const;
    expect(storiesAt(victory, before)).toEqual(['cityLights']);
    expect(storiesAt(victory, [...before, 'cityLights'])).toEqual([]);
    expect(STORIES.cityLights.map((step) => step.speaker)).toEqual(['patty', 'boxer', 'ada']);
    expect(betaNoticeDue(victory, [...won, 'sasser'], null)).toBe(false);
  });

  it('quien vencio a Sasser antes de que existieran las ve una vez al entrar al Invernadero; la llegada, no', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'sasser'] }, before)).toEqual(['cityLights']);
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'sasser'] }, [...before, 'cityLights'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual([]);
  });

  it('las dos se vuelven a ver desde "Historia", alrededor de lo que cuenta Boxer de Sasser, con su titulo', () => {
    expect(replayableStories([...before, 'cityLights', 'lore:sasser', 'cityArrival']).slice(-3)).toEqual(['cityArrival', 'lore:sasser', 'cityLights']);
    expect(['cityArrival', 'cityLights'].map((id) => storyTitle(text('es'), id as 'cityArrival'))).toEqual(['Luz en las ventanas', 'Una calle entera']);
    expect(['cityArrival', 'cityLights'].map((id) => storyTitle(text('en'), id as 'cityArrival'))).toEqual(['Light in the windows', 'A whole street']);
  });

  it('dicen lo del guion; Ada llama al jugador por su nombre y, sin el, la frase se lee bien', () => {
    expect(say('es', 'cityArrival', 'Ana')).toEqual([
      'Mirad esas ventanas. La luz es amarilla.',
      'Esa luz no es de ella. Ahí vive gente.',
      'Y llevan años con las cortinas cerradas. ¿De qué se esconden, Ana?',
    ]);
    expect(say('es', 'cityArrival', null)[2]).toBe('Y llevan años con las cortinas cerradas. ¿De qué se esconden?');
    expect(say('en', 'cityArrival', 'Ana')[2]).toBe("And they've kept the curtains shut for years. What are they hiding from, Ana?");
    expect(say('en', 'cityArrival', null)[2]).toBe("And they've kept the curtains shut for years. What are they hiding from?");
    expect(say('es', 'cityLights', null)).toEqual([
      '¡Se encienden! ¡Una calle entera!',
      'Ya saben que alguien vino por ellos.',
      'No son los únicos. Ahí arriba, en la azotea. Algo ha brillado.',
    ]);
  });

  it.each(LANGUAGES)('%s: no se dice quien brilla en la azotea: a Blaster no se le nombra', (language) => {
    for (const id of ['cityArrival', 'cityLights'] as const) for (const line of [storyTitle(text(language), id), ...say(language, id, null)]) expect(line).not.toMatch(/blaster/i);
  });
});

describe('las fotos de la azotea (T-114)', () => {
  const won = [...OUTBREAKS].map(({ id }) => id).filter((id) => id !== 'blaster');
  // Lo que sale detras, el encargo, en `errand.test.ts`.
  const before = STORY_ORDER.filter((id) => id !== 'rooftopPhotos');
  const say = (language: 'es' | 'en') => STORIES.rooftopPhotos.map((step) => stepText(text(language), 'rooftopPhotos', step, null));

  it('salen al vencer a Blaster por primera vez: Ada, Patty y Boxer', () => {
    const victory = { kind: 'victory', outbreak: 'blaster' } as const;
    expect(storiesAt(victory, before)).toEqual(['rooftopPhotos']);
    expect(storiesAt(victory, [...before, 'rooftopPhotos'])).toEqual([]);
    expect(STORIES.rooftopPhotos.map((step) => [step.speaker, step.expression])).toEqual([
      ['ada', 'doubtful'],
      ['patty', 'doubtful'],
      ['boxer', 'normal'],
    ]);
  });

  it('quien lo vencio antes de que existieran las ve una vez al entrar al Invernadero', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'blaster'] }, before)).toEqual(['rooftopPhotos']);
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'blaster'] }, [...before, 'rooftopPhotos'])).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual([]);
  });

  it('se vuelven a ver desde "Historia", detras de lo que cuenta Boxer de Blaster', () => {
    expect(replayableStories([...before, 'rooftopPhotos']).slice(-4)).toEqual(['lore:blaster', 'rooftopPhotos', 'errand', 'lore:slammer']);
    expect(storyTitle(text('es'), 'rooftopPhotos')).toBe('Fotos en la azotea');
    expect(storyTitle(text('en'), 'rooftopPhotos')).toBe('Photos on the roof');
  });

  it('dicen lo del guion, y las fotos se enseñan solo con la primera', () => {
    expect(say('es')).toEqual(['Mirad lo que tenía aquí arriba. Son fotos. De nosotros.', '¿Y a quién se las mandaba?', 'A nadie, todavía. Llegamos a tiempo.']);
    expect(say('en')).toEqual(["Look what he had up here. They're photos. Of us.", 'And who was he sending them to?', 'No one, not yet. We got here in time.']);
    expect(STORIES.rooftopPhotos.map((step) => ('prop' in step ? step.prop : null))).toEqual(['rooftopPhotos', null, null]);
  });

  it.each(LANGUAGES)('%s: ni ellas ni los comentarios del brote nombran a CryptoLocker ni el Tirachinas', (language) => {
    const lines = [...say(language), storyTitle(text(language), 'rooftopPhotos'), ...Object.values(text(language).story.remarks.blaster)];
    for (const line of lines) expect(line).not.toMatch(/crypto|tirachinas|slingshot/i);
  });
});

describe('como se llama la IA (T-096, NI-01)', () => {
  /** Todos los textos de un idioma, con su clave: los fijos y los que devuelven las funciones que no piden nada raro. */
  function lines(node: unknown, path: string): [string, string][] {
    if (typeof node === 'string') return [[path, node]];
    if (Array.isArray(node)) return node.flatMap((item, i) => lines(item, `${path}[${i}]`));
    if (typeof node === 'function') return [[path, node.toString()]];
    if (node && typeof node === 'object') return Object.entries(node).flatMap(([key, value]) => lines(value, path ? `${path}.${key}` : key));
    return [];
  }

  it.each(LANGUAGES)('%s: "Moira" y "admin" no se leen antes de la hoja del nombre, en la torre vacia; despues, Boxer la llama asi (T-102) y ella habla con su nombre (T-115)', (language) => {
    const all = lines(text(language), '');
    expect(all.length).toBeGreaterThan(500);
    const named = all.filter(([, line]) => /moira|admin/i.test(line)).map(([path]) => path);
    expect(named.sort()).toEqual(['story.faceless.moira', 'story.lines.emptyTower.name', 'story.remarks.sasser.count']);
    expect(all.find(([path]) => path === 'story.lines.emptyTower.name')?.[1]).toContain('Moira');
  });

  it.each(LANGUAGES)('%s: ningun texto cuenta el truco: que Nimda es "admin" al reves', (language) => {
    for (const [path, line] of lines(text(language), '')) if (/nimda/i.test(line)) expect(line, path).not.toMatch(/al rev[eé]s|backwards|reversed|espejo|mirror/i);
  });
});
