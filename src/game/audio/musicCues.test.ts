import { describe, expect, it } from 'vitest';
import { MUSIC, MUSIC_STAGES, MUSIC_TRACKS, MUSIC_TRACK_IDS, STORY_MUSIC } from '../config/music';
import { musicFor, musicStage, type MusicRound, type MusicSituation } from './musicCues';

const board = (round: MusicRound | null, extra: Partial<MusicSituation> = {}): MusicSituation => ({
  screen: 'board',
  round,
  halted: false,
  over: false,
  ...extra,
});
const creeper = (number: number): MusicRound => ({ outbreak: 'creeper', number, bossRound: 10 });

describe('musica de fondo (T-015)', () => {
  it('en la portada y los menus suena la del menu, y se prepara la de ronda', () => {
    expect(musicFor({ screen: 'title', round: null, halted: false, over: false })).toEqual({ track: 'menu', next: 'round', level: 1 });
  });

  it('al empezar una partida suena la de ronda; en la ronda del jefe, la del jefe', () => {
    expect(musicFor(board(creeper(1))).track).toBe('round');
    expect(musicFor(board(creeper(3))).track).toBe('round');
    expect(musicFor(board(creeper(9))).track).toBe('round');
    expect(musicFor(board(creeper(10))).track).toBe('boss');
  });

  it('la del jefe se prepara una ronda antes de la suya, no antes', () => {
    expect(musicFor(board(creeper(8))).next).toBeNull();
    expect(musicFor(board(creeper(10 - MUSIC.prepareBossRounds))).next).toBe('boss');
    expect(musicFor(board(creeper(10))).next).toBeNull();
  });

  it('un brote sin jefe se queda en la de ronda', () => {
    const cue = musicFor(board({ outbreak: 'creeper', number: 10, bossRound: null }));
    expect(cue).toMatchObject({ track: 'round', next: null });
  });

  it('mientras el tablero carga y aun no hay ronda, sigue la que sonaba', () => {
    expect(musicFor(board(null), 'menu').track).toBe('menu');
    expect(musicFor(board(null), null).track).toBeNull();
  });

  it('en pausa baja sin callarse (U-03); al acabar la partida baja mas', () => {
    expect(musicFor(board(creeper(3), { halted: true })).level).toBe(MUSIC.haltedLevel);
    expect(musicFor(board(creeper(10), { over: true })).level).toBe(MUSIC.overLevel);
    expect(musicFor(board(creeper(10), { over: true, halted: true })).level).toBe(Math.min(MUSIC.haltedLevel, MUSIC.overLevel));
    expect(MUSIC.haltedLevel).toBeGreaterThan(0);
    expect(MUSIC.haltedLevel).toBeLessThan(1);
    expect(MUSIC.overLevel).toBeLessThan(1);
  });

  it('una viñeta en la portada baja la del menu', () => {
    expect(musicFor({ screen: 'title', round: null, halted: true, over: false }).level).toBe(MUSIC.haltedLevel);
  });

  it('los cuatro primeros brotes (la defensa del refugio) comparten la de ronda y la del jefe', () => {
    expect(MUSIC_STAGES.defense).toEqual({ round: 'round', boss: 'boss' });
    expect(musicStage('creeper')).toBe(MUSIC_STAGES.defense);
    expect(musicStage('elkCloner')).toBe(MUSIC_STAGES.defense);
    expect(musicFor(board({ outbreak: 'elkCloner', number: 10, bossRound: 10 })).track).toBe('boss');
  });

  it('el quinto brote ya no es de la defensa: suena la musica del viaje (T-054, ES5-02)', () => {
    expect(musicStage('michelangelo')).toBe(MUSIC_STAGES.journey);
  });
  it('cada tramo usa pistas que existen, y cada pista tiene su credito', () => {
    for (const stage of Object.values(MUSIC_STAGES)) {
      expect(MUSIC_TRACK_IDS).toContain(stage.round);
      expect(MUSIC_TRACK_IDS).toContain(stage.boss);
    }
    for (const id of MUSIC_TRACK_IDS) {
      const track = MUSIC_TRACKS[id];
      expect(track.title.length, id).toBeGreaterThan(0);
      expect(track.author.length, id).toBeGreaterThan(0);
      expect(track.url, id).toMatch(/^https:\/\//);
      expect(track.loopSeconds, id).toBeGreaterThan(MUSIC.crossfadeMs / 1000);
      expect(track.volume, id).toBeGreaterThan(0);
      expect(track.volume, id).toBeLessThanOrEqual(1);
    }
  });
});

describe('la musica del viaje (T-055)', () => {
  const michelangelo = (number: number): MusicRound => ({ outbreak: 'michelangelo', number, bossRound: 10 });

  it('desde el brote 5 las rondas suenan con la del viaje; los brotes 1 a 4, con la de siempre', () => {
    expect(MUSIC_STAGES.journey.round).toBe('journey');
    expect(musicFor(board(michelangelo(3))).track).toBe('journey');
    expect(musicFor(board({ outbreak: 'elkCloner', number: 3, bossRound: 10 })).track).toBe('round');
    for (const outbreak of ['creeper', 'elkCloner', 'brain', 'morris'] as const) {
      expect(musicFor(board({ outbreak, number: 1, bossRound: 10 })).track, outbreak).toBe('round');
    }
  });

  it('el jefe del viaje suena con la de siempre (MV-02), y se prepara una ronda antes', () => {
    expect(MUSIC_STAGES.journey.boss).toBe('boss');
    expect(musicFor(board(michelangelo(10))).track).toBe('boss');
    expect(musicFor(board(michelangelo(10 - MUSIC.prepareBossRounds)))).toMatchObject({ track: 'journey', next: 'boss' });
  });

  it('rejugar un brote del refugio suena como antes, aunque el jugador ya este en el viaje', () => {
    expect(musicFor(board(creeper(3), { act: 'journey' })).track).toBe('round');
  });

  it('en la portada se prepara la de ronda del acto al que ha llegado el jugador', () => {
    const title = (act?: 'defense' | 'journey'): MusicSituation => ({ screen: 'title', round: null, halted: false, over: false, act });
    expect(musicFor(title()).next).toBe('round');
    expect(musicFor(title('defense')).next).toBe('round');
    expect(musicFor(title('journey'))).toEqual({ track: 'menu', next: 'journey', level: 1 });
    expect(musicFor({ ...title('journey'), storyAhead: 'heroic' }).next).toBe('heroic');
  });

  it('no es la heroica de la historia, aunque sea de la misma familia, y tiene su credito', () => {
    expect(MUSIC_TRACKS.journey.title).not.toBe(MUSIC_TRACKS.heroic.title);
    expect(MUSIC_TRACKS.journey.license).toMatch(/^CC/);
  });

  it('la estrena la cinematica de la salida del refugio (MV-03, T-057), que abre el acto, y vuelve en la que lo cierra (T-096)', () => {
    expect(STORY_MUSIC.leaving).toBe('journey');
    expect(Object.entries(STORY_MUSIC).filter(([, track]) => track === 'journey').map(([story]) => story)).toEqual(['leaving', 'emptyTower']);
  });

  it('con la cinematica en la ronda 1 del brote 5 suena a volumen normal y, al acabar, sigue la misma como musica de ronda', () => {
    const round1 = board({ outbreak: 'michelangelo', number: 1, bossRound: 5 });
    expect(musicFor({ ...round1, halted: true, story: { track: 'journey', covered: false } })).toEqual({ track: 'journey', next: null, level: 1 });
    expect(musicFor(round1).track).toBe('journey');
  });
});

describe('la musica de la ciudad (T-097)', () => {
  const sasser = (number: number): MusicRound => ({ outbreak: 'sasser', number, bossRound: 8 });

  it('desde el brote 10 las rondas suenan con la de la ciudad; el 9, el ultimo del viaje, con la del viaje', () => {
    expect(musicFor(board(sasser(1))).track).toBe('city');
    expect(musicFor(board(sasser(7))).track).toBe('city');
    expect(musicFor(board({ outbreak: 'nimda', number: 3, bossRound: 10 })).track).toBe('journey');
  });

  it('sus jefes tienen su propia musica, que se prepara una ronda antes; los del viaje siguen con la de siempre', () => {
    expect(musicFor(board(sasser(8)))).toMatchObject({ track: 'cityBoss', next: null });
    expect(musicFor(board(sasser(8 - MUSIC.prepareBossRounds)))).toMatchObject({ track: 'city', next: 'cityBoss' });
    expect(musicFor(board({ outbreak: 'nimda', number: 10, bossRound: 10 })).track).toBe('boss');
  });

  it('en la portada se prepara la de la ciudad si el jugador ya ha llegado; rejugar un brote de antes suena como antes', () => {
    expect(musicFor({ screen: 'title', round: null, halted: false, over: false, act: 'city' })).toEqual({ track: 'menu', next: 'city', level: 1 });
    expect(musicFor(board({ outbreak: 'michelangelo', number: 3, bossRound: 10 }, { act: 'city' })).track).toBe('journey');
  });

  it('es otra pista, no la del viaje, y tiene su credito', () => {
    expect(new Set(MUSIC_TRACK_IDS.map((id) => MUSIC_TRACKS[id].title)).size).toBe(MUSIC_TRACK_IDS.length);
    expect(MUSIC_TRACKS.city.license).toMatch(/^CC/);
  });
});

describe('la musica de la historia (T-049)', () => {
  const heroic = (covered = false) => ({ track: 'heroic' as const, covered });

  it('con la cinematica en pantalla suena la heroica a volumen normal, aunque la partida acabo y el juego espera', () => {
    expect(musicFor(board(creeper(10), { over: true, halted: true, story: heroic() }))).toEqual({ track: 'heroic', next: null, level: 1 });
    expect(musicFor({ screen: 'title', round: null, halted: false, over: false, story: heroic() })).toEqual({ track: 'heroic', next: null, level: 1 });
  });

  it('tapada por la pausa o el aviso de girar, baja como en pausa', () => {
    expect(musicFor(board(creeper(10), { over: true, story: heroic(true) })).level).toBe(MUSIC.haltedLevel);
  });

  it('se prepara en la ronda del jefe si su secuencia puede salir al vencerlo; si no, nada', () => {
    expect(musicFor(board(creeper(10), { storyAhead: 'heroic' }))).toMatchObject({ track: 'boss', next: 'heroic' });
    expect(musicFor(board(creeper(10))).next).toBeNull();
  });

  it('en la portada, si toca verla al entrar al Invernadero, se prepara ella en vez de la de ronda', () => {
    expect(musicFor({ screen: 'title', round: null, halted: false, over: false, storyAhead: 'heroic' }).next).toBe('heroic');
  });

  it('la heroica es de la cinematica de la rebelion y de las viñetas que la siguen, y tiene sus creditos', () => {
    expect(STORY_MUSIC).toEqual({ rebellion: 'heroic', creeperDown: 'heroic', leaving: 'journey', emptyTower: 'journey', errand: null });
    expect(MUSIC_TRACK_IDS).toContain('heroic');
    expect(MUSIC_TRACKS.heroic.license).toMatch(/^CC/);
  });
});
