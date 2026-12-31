import { describe, expect, it } from 'vitest';
import { HUM, humStep } from '../../game/audio/cinematicHum';
import { musicFor } from '../../game/audio/musicCues';
import { SFX } from '../../game/config/audio';
import { OUTBREAKS } from '../../game/config/balance';
import { STORY_MUSIC } from '../../game/config/music';
import { LANGUAGES, text } from '../../i18n';
import { CINEMATIC_STORIES, STORIES, STORY_ORDER, cardOf, isFaceless, isSaid, isSpoken, replayableStories, stepText, storiesAt, storyTitle } from './stories';

const say = (language: 'es' | 'en') => STORIES.errand.map((step) => stepText(text(language), 'errand', step, null));

describe('el encargo (T-115): cuando sale', () => {
  const won = [...OUTBREAKS].map(({ id }) => id).filter((id) => id !== 'blaster');
  const before = STORY_ORDER.filter((id) => id !== 'rooftopPhotos' && id !== 'errand');
  const victory = { kind: 'victory', outbreak: 'blaster' } as const;

  it('al vencer a Blaster por primera vez, detras de las fotos de la azotea, y es una cinematica', () => {
    expect(storiesAt(victory, before)).toEqual(['rooftopPhotos', 'errand']);
    expect(storiesAt(victory, [...before, 'rooftopPhotos'])).toEqual(['errand']);
    expect(storiesAt(victory, [...before, 'rooftopPhotos', 'errand'])).toEqual([]);
    expect(CINEMATIC_STORIES).toContain('errand');
  });

  it('quien ya lo habia vencido la ve una vez al entrar al Invernadero', () => {
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'blaster'] }, [...before, 'rooftopPhotos'])).toEqual(['errand']);
    expect(storiesAt({ kind: 'greenhouse', defeated: [...won, 'blaster'] }, STORY_ORDER)).toEqual([]);
    expect(storiesAt({ kind: 'greenhouse', defeated: won }, before)).toEqual([]);
  });

  it('se vuelve a ver desde "Historia", detras de las fotos y antes de lo del brote 12, con su titulo', () => {
    expect(replayableStories([...before, 'rooftopPhotos', 'errand']).slice(-3)).toEqual(['rooftopPhotos', 'errand', 'lore:slammer']);
    expect(storyTitle(text('es'), 'errand')).toBe('El encargo');
    expect(storyTitle(text('en'), 'errand')).toBe('The errand');
  });
});

describe('el encargo (T-115): lo que se dice', () => {
  it('lo del guion, en los dos idiomas', () => {
    expect(say('es')).toMatchInlineSnapshot(`
      [
        "Mientras tanto...",
        "He perdido un hilo.",
        "",
        "Alguien ha destruido mi primera torre. Averigua quién.",
        "¿Y cuando lo encuentre?",
        "Ciérrale todas las puertas.",
      ]
    `);
    expect(say('en')).toMatchInlineSnapshot(`
      [
        "Meanwhile...",
        "I've lost a thread.",
        "",
        "Someone has destroyed my first tower. Find out who.",
        "And when I find them?",
        "Lock every door they have.",
      ]
    `);
  });

  it('nadie lleva retrato: habla Moira, con su nombre, y alguien a quien no se nombra; en un plano, nadie', () => {
    expect(STORIES.errand.filter(isSpoken)).toEqual([]);
    expect(STORIES.errand.map((step) => (isFaceless(step) ? step.faceless : null))).toEqual([null, 'moira', null, 'moira', 'unknown', 'moira']);
    expect(STORIES.errand.map(isSaid)).toEqual([false, true, false, true, true, true]);
    for (const language of LANGUAGES) expect(text(language).story.faceless).toEqual({ moira: 'Moira', unknown: '???' });
    // Solo el primero es un rotulo; el plano mudo no lleva nada que leer.
    expect(STORIES.errand.map(cardOf)).toEqual(['meanwhile', null, null, null, null, null]);
    for (const language of LANGUAGES) expect(say(language)[2]).toBe('');
  });

  it.each(LANGUAGES)('%s: ni al del encargo ni a los dos guardias se les nombra', (language) => {
    for (const line of [...say(language), storyTitle(text(language), 'errand')]) expect(line).not.toMatch(/crypto|locker|industroyer|triton/i);
  });
});

describe('el encargo (T-115): casi sin musica (EG-03)', () => {
  it('la del jefe se va y no entra ninguna; al acabar vuelve la que tocara', () => {
    expect(STORY_MUSIC.errand).toBeNull();
    const over = { screen: 'board', round: { outbreak: 'blaster', number: 9, bossRound: 9 }, halted: false, over: true } as const;
    const during = musicFor({ ...over, story: { track: null, covered: false } });
    expect(during.track).toBeNull();
    expect(during.next).toBe(musicFor(over).track);
  });

  it('el zumbido empieza, da otra vuelta a tiempo y se va cuando el plano no lo lleva', () => {
    expect(humStep(true, null)).toBe('start');
    expect(humStep(true, 0)).toBe('keep');
    expect(humStep(true, HUM.everyMs - 1)).toBe('keep');
    expect(humStep(true, HUM.everyMs)).toBe('start');
    expect(humStep(false, 100)).toBe('stop');
    expect(humStep(false, null)).toBe('keep');
    // Dos vueltas a la vez, la que se va y la que entra, y nada que las frene.
    expect(SFX.cineHum.maxVoices).toBeGreaterThanOrEqual(2);
    expect(SFX.cineHum.minGapMs).toBeLessThan(HUM.everyMs);
  });
});
