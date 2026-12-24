import { describe, expect, it } from 'vitest';
import { SFX } from '../config/audio';
import { BOARD, CROSSBOW, ELK_CLONER, ENEMIES, MELISSA, MICHELANGELO, MINE } from '../config/balance';
import type { Cell } from '../core/board';
import { spawnEnemy, stepCombat, type Bullet, type CombatEvent, type Enemy } from '../core/combat';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Mine, type Sown } from '../core/match';
import { createBolt, createCrossbow } from '../core/gadgets';
import { createShooter, type ElementType, type MineElement } from '../core/plants';
import { FIRST_OUTBREAK, roundCount } from '../core/outbreaks';
import { createIceBlock } from '../core/powers';
import { stepRound, type RoundEvent } from '../core/rounds';
import { landStatue, wakeStatue } from '../core/statue';
import { KEY_EVERY, VOICE_EVERY, actionBonusCue, actionCue, buildCue, combatCues, findsCues, gearsCue, keystrokeCue, mineTicks, refugeCue, roundCues, runnersCue, shopCue, voiceCue, workshopCue } from './cues';
import { panAt } from './voices';

const ids = (cues: ReadonlyArray<{ id: string }>) => cues.map((cue) => cue.id);

function withMine(state: MatchState, cell: Cell, over: Partial<Mine> = {}, element: MineElement = 'fire'): MatchState {
  const plants = state.plants.map((lane, l) => lane.map((p, c) => (l === cell.lane && c === cell.col ? { ...createMine(element), ...over } : p)));
  return { ...state, plants };
}

const bullet = (id: number, element: ElementType | null): Bullet => ({
  id,
  lane: 1,
  x: 3,
  damage: 10,
  effect: element === 'fire' ? { element, burn: { dps: 1, ms: 1000 } } : element === 'ice' ? { element, slow: { amount: 0.5, ms: 1000 } } : null,
});

const shot = (cannon: number, element: ElementType | null, col = 2): CombatEvent => ({ type: 'shot', cell: { lane: 1, col }, bullet: bullet(100 + cannon, element), cannon });

describe('combatCues', () => {
  const empty = createMatch();

  it('una planta de 3 canones suena como un solo disparo, con el sonido de su elemento', () => {
    expect(ids(combatCues([shot(0, null), shot(1, null), shot(2, null)], empty))).toEqual(['shot']);
    expect(ids(combatCues([shot(0, 'fire'), shot(1, 'fire')], empty))).toEqual(['shotFire']);
    expect(ids(combatCues([shot(0, 'ice')], empty))).toEqual(['shotIce']);
  });

  it('el impacto suena segun la semilla, y a metal en un acorazado si la semilla es normal', () => {
    let state = spawnEnemy(empty, 'armored', 1, 5);
    const armored = state.enemies[0].id;
    state = spawnEnemy(state, 'worm', 2, 5);
    const worm = state.enemies[1].id;
    state = { ...state, bullets: [bullet(1, null), bullet(2, 'fire'), bullet(3, 'ice')] };
    const hit = (bulletId: number, enemyId: number): CombatEvent => ({ type: 'hit', bulletId, enemyId, damage: 20, shielded: false, at: { x: 5, y: 1.5 } });
    expect(ids(combatCues([hit(1, worm), hit(2, worm), hit(3, worm), hit(1, armored), hit(2, armored)], state))).toEqual([
      'hit',
      'hitFire',
      'hitIce',
      'hitArmor',
      'hitFire',
    ]);
  });

  it('un impacto de una semilla recien disparada en el mismo paso tambien sabe su elemento', () => {
    const state = spawnEnemy(empty, 'worm', 1, 3);
    const events: CombatEvent[] = [shot(0, 'ice'), { type: 'hit', bulletId: 100, enemyId: state.enemies[0].id, damage: 20, shielded: false, at: { x: 3, y: 1.5 } }];
    expect(ids(combatCues(events, state))).toEqual(['shotIce', 'hitIce']);
  });

  it('los enemigos que caen en una explosion no suenan aparte; los demas, si', () => {
    const events: CombatEvent[] = [
      { type: 'mineExploded', cell: { lane: 1, col: 4 }, element: 'fire', enemyIds: [7, 8] },
      { type: 'enemyKilled', enemyId: 7, kind: 'worm', clone: false, at: { x: 4.5, y: 1.5 } },
      { type: 'enemyKilled', enemyId: 8, kind: 'worm', clone: false, at: { x: 4.6, y: 1.5 } },
      { type: 'enemyKilled', enemyId: 9, kind: 'spitter', clone: false, at: { x: 7, y: 3.5 } },
    ];
    expect(ids(combatCues(events, empty))).toEqual(['fireExplosion', 'enemyKilled']);
    expect(ids(combatCues([{ type: 'mineExploded', cell: { lane: 0, col: 1 }, element: 'ice', enemyIds: [] }], empty))).toEqual(['iceExplosion']);
  });

  it('si cae el Creeper suena su derrota y no la de sus copias', () => {
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: 1, kind: 'creeper', clone: false, at: { x: 5, y: 2.5 } },
      { type: 'enemyKilled', enemyId: 2, kind: 'worm', clone: false, at: { x: 6, y: 1.5 } },
      { type: 'enemyKilled', enemyId: 3, kind: 'worm', clone: false, at: { x: 6, y: 3.5 } },
    ];
    expect(ids(combatCues(events, empty))).toEqual(['creeperDefeated']);
  });

  it('mordiscos, escupitajos, plantas destruidas, vidas perdidas y saltos del Creeper', () => {
    const state = spawnEnemy(empty, 'creeper', 2, 6);
    const creeper = state.enemies[0].id;
    const events: CombatEvent[] = [
      { type: 'bite', enemyId: 3, cell: { lane: 0, col: 1 } },
      { type: 'spat', enemyId: 4, spit: { id: 5, lane: 0, x: 6, damage: 1, by: 'spitter' } },
      { type: 'spitHit', spitId: 5, cell: { lane: 0, col: 2 } },
      { type: 'spitGone', spitId: 6 },
      { type: 'bulletGone', bulletId: 9 },
      { type: 'plantDestroyed', cell: { lane: 0, col: 1 } },
      { type: 'enemyEscaped', enemyId: 3, lane: 0, kind: 'worm' },
      { type: 'jumpWarned', enemyId: creeper, from: 2, to: 1, warnMs: 900 },
      { type: 'jumped', enemyId: creeper, from: 2, to: 1, copies: [] },
      { type: 'landed', enemyId: creeper, lane: 1, cell: null },
      { type: 'mineArmed', cell: { lane: 4, col: 4 } },
    ];
    expect(ids(combatCues(events, state))).toEqual([
      'bite',
      'spit',
      'spitHit',
      'plantDestroyed',
      'enemyEscaped',
      'creeperWarn',
      'creeperTakeoff',
      'creeperLand',
    ]);
  });

  it('lo de la izquierda del tablero suena a la izquierda y lo de la derecha, a la derecha', () => {
    const [left] = combatCues([shot(0, null, 0)], empty);
    const [right] = combatCues([shot(0, null, BOARD.columns - 1)], empty);
    expect(left.pan).toBeLessThan(0);
    expect(right.pan).toBeGreaterThan(0);
  });

  it('con 15 disparadoras de 3 canones en el combate de verdad, un disparo por planta', () => {
    let state = createMatch();
    const plants = state.plants.map((lane) => lane.map((_, c) => (c < 3 ? createPlant({ ...createShooter(), cannons: 3 }) : null)));
    state = { ...state, plants };
    for (let lane = 0; lane < BOARD.lanes; lane++) state = spawnEnemy(state, 'worm', lane, 8, 1e9);
    const step = stepCombat(state, 16);
    const shots = step.events.filter((event) => event.type === 'shot').length;
    expect(shots).toBe(45);
    expect(ids(combatCues(step.events, state)).filter((id) => id === 'shot')).toHaveLength(15);
  });
});

describe('roundCues', () => {
  it('suena el inicio del ataque y la ronda superada, pero no tras la ultima: ahi suena la victoria', () => {
    const rounds = roundCount(FIRST_OUTBREAK);
    expect(ids(roundCues([{ type: 'attackStarted', index: 0 }], rounds))).toEqual(['attackStarted']);
    expect(ids(roundCues([{ type: 'roundCleared', index: 0, seeds: 0, bonus: 0 }, { type: 'roundStarted', index: 1 }], rounds))).toEqual(['roundCleared']);
    expect(ids(roundCues([{ type: 'roundCleared', index: rounds - 1, seeds: 0, bonus: 0 }, { type: 'won' }], rounds))).toEqual([]);
  });

  it('la ultima ronda es la del brote en curso: en uno de 3, la tercera ya no suena como ronda superada (T-018)', () => {
    expect(ids(roundCues([{ type: 'roundCleared', index: 1, seeds: 0, bonus: 0 }], 3))).toEqual(['roundCleared']);
    expect(ids(roundCues([{ type: 'roundCleared', index: 2, seeds: 0, bonus: 0 }, { type: 'won' }], 3))).toEqual([]);
  });
});

describe('mineTicks', () => {
  const cell = { lane: 2, col: 3 };

  it('suena al armarse y cada vez que baja el numero de la cuenta atras', () => {
    const waiting = withMine(createMatch(), cell);
    const armed = withMine(createMatch(), cell, { fuseMs: MINE.countdownMs });
    expect(ids(mineTicks(waiting, armed))).toEqual(['mineTick']);
    // Dentro del mismo segundo no vuelve a sonar.
    const later = withMine(createMatch(), cell, { fuseMs: MINE.countdownMs - 300 });
    expect(mineTicks(armed, later)).toEqual([]);
    // Al pasar al siguiente numero, si.
    const next = withMine(createMatch(), cell, { fuseMs: MINE.countdownMs - 1000 - 10 });
    expect(ids(mineTicks(later, next))).toEqual(['mineTick']);
  });

  it('una mina dormida, una que no cambia (pausa) o una que ya exploto no suenan', () => {
    const waiting = withMine(createMatch(), cell);
    expect(mineTicks(waiting, waiting)).toEqual([]);
    const armed = withMine(createMatch(), cell, { fuseMs: 1500 });
    expect(mineTicks(armed, armed)).toEqual([]);
    expect(mineTicks(armed, createMatch())).toEqual([]);
  });
});

describe('escudo (T-024)', () => {
  const at = { lane: 1, col: 2 };
  const put = (state: MatchState, sown: MatchState['plants'][number][number]): MatchState => ({
    ...state,
    plants: state.plants.map((lane, l) => lane.map((p, c) => (l === at.lane && c === at.col ? sown : p))),
  });

  it('un mordisco o un escupitajo que da a un escudo suena a madera', () => {
    const bite: CombatEvent = { type: 'bite', enemyId: 1, cell: at };
    const spitHit: CombatEvent = { type: 'spitHit', spitId: 9, cell: at };
    for (const shield of [createWall(), createPlant(createShooter())]) {
      const state = put(createMatch(), shield);
      const wood = shield.kind === 'wall';
      expect(ids(combatCues([bite, spitHit], state)), shield.kind).toEqual(wood ? ['wallHit', 'wallHit'] : ['bite', 'spitHit']);
    }
    const shielded = put(createMatch(), createPlant({ ...createShooter(), element: 'shield' }));
    expect(ids(combatCues([bite], shielded))).toEqual(['wallHit']);
  });

  it('el muro que se rompe suena a madera que se parte; una planta, como siempre', () => {
    const destroyed: CombatEvent = { type: 'plantDestroyed', cell: at };
    expect(ids(combatCues([destroyed], put(createMatch(), createWall())))).toEqual(['wallBreak']);
    expect(ids(combatCues([destroyed], put(createMatch(), createPlant({ ...createShooter(), element: 'shield' }))))).toEqual(['plantDestroyed']);
  });

  it('la de escudo dispara y da como una normal', () => {
    expect(ids(combatCues([shot(0, null)], createMatch()))).toEqual(['shot']);
  });

  it('sembrar el muro e infundir escudo suenan distinto de los demas', () => {
    expect(actionCue({ type: 'sow', card: 'shield' }, 2)?.id).toBe('sowWall');
    expect(actionCue({ type: 'infuse', element: 'shield', dragged: false }, 2)?.id).toBe('infuseShield');
    expect(actionCue({ type: 'infuse', element: 'shield', dragged: true }, 2)?.id).toBe('infuseShield');
  });
});

describe('tropas del brote 2 (T-025)', () => {
  const lane = 2;
  const cell = (col: number) => ({ lane, col });

  it('el juglar suena al tomar aire y al soltar su verso, desde donde esta', () => {
    const state = spawnEnemy(createMatch(), 'minstrel', lane, 7);
    const juglar = state.enemies[0];
    const verse = { id: 50, lane, x: juglar.x, damage: 15, by: 'minstrel' as const, poem: false };
    const cues = combatCues(
      [
        { type: 'verseWarned', enemyId: juglar.id },
        { type: 'sang', enemyId: juglar.id, verse },
      ],
      state,
    );
    expect(ids(cues)).toEqual(['minstrelInhale', 'verse']);
    expect(cues[0].pan).toBeGreaterThan(0);
  });

  it('el verso suena bajito en cada cosa que cruza y a madera en el escudo que lo para; al salir, nada', () => {
    const state = createMatch();
    const events: CombatEvent[] = [
      { type: 'verseHit', verseId: 50, cell: cell(5), blocked: false },
      { type: 'verseHit', verseId: 50, cell: cell(4), blocked: false },
      { type: 'verseHit', verseId: 50, cell: cell(3), blocked: true },
      { type: 'verseGone', verseId: 51 },
    ];
    expect(ids(combatCues(events, state))).toEqual(['verseHit', 'verseHit', 'wallHit']);
  });

  it('la copia que sale de un copion suena a copiarse; si cae el jefe, no', () => {
    const state = spawnEnemy(createMatch(), 'copycat', lane, 5);
    const copycat = state.enemies[0];
    const clone = { ...copycat, id: 99, clone: true };
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: copycat.id, kind: 'copycat', clone: false, at: { x: 5, y: 2.5 } };
    expect(ids(combatCues([killed, { type: 'cloned', parentId: copycat.id, clone }], state))).toEqual(['enemyKilled', 'clone']);
    const boss: CombatEvent = { type: 'enemyKilled', enemyId: 1, kind: 'creeper', clone: false, at: { x: 5, y: 1.5 } };
    expect(ids(combatCues([boss, killed, { type: 'cloned', parentId: copycat.id, clone }], state))).toEqual(['creeperDefeated']);
  });

  it('la semilla normal que da a un acorazado copion suena a metal', () => {
    const state = { ...spawnEnemy(createMatch(), 'copycatArmored', 1, 5), bullets: [bullet(7, null)] };
    const hit: CombatEvent = { type: 'hit', bulletId: 7, enemyId: state.enemies[0].id, damage: 20, shielded: false, at: { x: 4.5, y: 1.5 } };
    expect(ids(combatCues([hit], state))).toEqual(['hitArmor']);
  });

  it('en una partida de verdad, un juglar frente a una planta suena con cada verso', () => {
    let state = createMatch();
    state = { ...state, plants: state.plants.map((row, l) => row.map((p, c) => (l === lane && c === 1 ? createPlant(createShooter()) : p))) };
    state = spawnEnemy(state, 'minstrel', lane, 4.9, 1e9);
    const heard: string[] = [];
    for (let t = 0; t < 4_000; t += 16) {
      const before = state;
      const step = stepCombat(state, 16);
      state = step.state;
      heard.push(...ids(combatCues(step.events, before)));
    }
    expect(heard.filter((id) => id === 'minstrelInhale')).toHaveLength(1);
    expect(heard.filter((id) => id === 'verse')).toHaveLength(1);
    expect(heard.filter((id) => id === 'verseHit')).toHaveLength(1);
  });
});

describe('Elk Cloner (T-026)', () => {
  const lane = 2;
  const withBoss = (over: Partial<Enemy> = {}): MatchState => {
    const state = spawnEnemy(createMatch(0, 6, 'elkCloner'), 'elkCloner', lane, 7.5, 1e9);
    return { ...state, enemies: [{ ...state.enemies[0], ...over }] };
  };
  const run = (state: MatchState, totalMs: number) => {
    const heard: string[] = [];
    let current = state;
    for (let t = 0; t < totalMs; t += 16) {
      const before = current;
      const step = stepCombat(current, 16);
      current = step.state;
      heard.push(...ids(combatCues(step.events, before)));
    }
    return heard;
  };

  it('toma aire y recita sus versos como el juglar', () => {
    const heard = run(withBoss(), ENEMIES.elkCloner.firstVerseMs + 50);
    expect(heard).toContain('minstrelInhale');
    expect(heard).toContain('verse');
  });

  it('el aviso del poema entero suena al empezar, una vez, y el poema al soltarlo, desde donde esta', () => {
    const heard = run(withBoss({ recital: { ms: 1, sung: ELK_CLONER.poemEvery, poemMs: null } }), ELK_CLONER.poemWarnMs + 100);
    expect(heard.filter((id) => id === 'poemWarn')).toHaveLength(1);
    expect(heard.filter((id) => id === 'poem')).toHaveLength(1);
    expect(heard.indexOf('poemWarn')).toBeLessThan(heard.indexOf('poem'));
    const state = withBoss();
    const cue = combatCues([{ type: 'poemWarned', enemyId: state.enemies[0].id, warnMs: ELK_CLONER.poemWarnMs }], state)[0];
    expect(cue.pan).toBeGreaterThan(0);
  });

  it('si cae, suena su derrota y no la de los que caen con el', () => {
    let state = withBoss();
    state = spawnEnemy(state, 'copycat', 0, 6);
    const boss = state.enemies[0];
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: boss.id, kind: 'elkCloner', clone: false, at: { x: boss.x, y: 2.5 } },
      { type: 'enemyKilled', enemyId: state.enemies[1].id, kind: 'copycat', clone: false, at: { x: 6, y: 0.5 } },
    ];
    expect(ids(combatCues(events, state))).toEqual(['elkClonerDefeated']);
  });
});

describe('shopCue (T-022)', () => {
  it('comprar suena a compra y mejorar, a mejora; los niveles 5 y 10, a premio, como en las plantas', () => {
    expect(shopCue({ type: 'buy' })).toEqual({ id: 'purchase', pan: 0 });
    expect(shopCue({ type: 'upgrade', id: 'grenade', level: 2 }).id).toBe('powerUpgrade');
    expect(shopCue({ type: 'upgrade', id: 'grenade', level: 9 }).id).toBe('powerUpgrade');
    for (const level of [5, 10]) expect(shopCue({ type: 'upgrade', id: 'grenade', level }).id).toBe('unlock');
    // Recolocar no tiene premios (0.30.16).
    for (const level of [5, 10]) expect(shopCue({ type: 'upgrade', id: 'relocate', level }).id).toBe('unlock');
  });

  it('subir el nivel base (T-023) suena a mejora, y llegar al 5, el premio de las plantas, a desbloqueo', () => {
    for (const level of [2, 3, 4]) expect(shopCue({ type: 'baseLevel', level })).toEqual({ id: 'powerUpgrade', pan: 0 });
    expect(shopCue({ type: 'baseLevel', level: 5 }).id).toBe('unlock');
    // T-083: con la investigacion sube hasta el 10, que tambien es de premio.
    for (const level of [6, 7, 8, 9]) expect(shopCue({ type: 'baseLevel', level }).id).toBe('powerUpgrade');
    expect(shopCue({ type: 'baseLevel', level: 10 }).id).toBe('unlock');
  });

  it('investigar en la mesa (T-083) suena a desbloqueo', () => {
    expect(shopCue({ type: 'research' })).toEqual({ id: 'unlock', pan: 0 });
  });
});

describe('Taller de Ada y engranajes (T-073)', () => {
  it('mejorar en el Taller suena a taller; el ultimo paso, a premio', () => {
    for (const step of [1, 2, 3, 4]) expect(workshopCue(step, 5)).toEqual({ id: 'workshopUpgrade', pan: 0 });
    expect(workshopCue(5, 5).id).toBe('unlock');
  });

  it('cobrar engranajes en la victoria suena a ruedas; sin nada cobrado, callado', () => {
    expect(gearsCue(25)).toEqual({ id: 'gears', pan: 0 });
    expect(gearsCue(1)?.id).toBe('gears');
    expect(gearsCue(0)).toBeNull();
  });
});

describe('Refugio (T-075)', () => {
  it('llegar gente, mover a uno, recoger el cesto y ampliar suenan cada uno a lo suyo, en el centro', () => {
    expect(refugeCue('arrive')).toEqual({ id: 'survivorsArrive', pan: 0 });
    expect(refugeCue('move')).toEqual({ id: 'survivorMove', pan: 0 });
    expect(refugeCue('collect')).toEqual({ id: 'basketCollect', pan: 0 });
  });

  it('recoger la caja del banco del taller y el regalo de los recaderos suenan a lo suyo, en el centro (T-077)', () => {
    expect(refugeCue('collectBox')).toEqual({ id: 'boxCollect', pan: 0 });
    expect(runnersCue()).toEqual({ id: 'runnersGift', pan: 0 });
  });

  it('ampliar el sitio y montar un puesto suenan igual: los dos amplian el Refugio', () => {
    expect(refugeCue('room').id).toBe('refugeExpand');
    expect(refugeCue('post').id).toBe('refugeExpand');
  });

  it('enviar a alguien a otro refugio suena a despedida (T-076)', () => {
    expect(refugeCue('farewell')).toEqual({ id: 'survivorFarewell', pan: 0 });
  });
});

describe('lo encontrado fuera, en la victoria (T-076)', () => {
  const finds = (found: number, rescued = 0) => ({ found, rescued });

  it('llega alguien: pasos y bienvenida; los exploradores encuentran algo: su hallazgo, despues', () => {
    expect(ids(findsCues({ survivors: finds(1), scouts: { found: true } }))).toEqual(['survivorFound', 'scoutsFind']);
    expect(ids(findsCues({ survivors: finds(0, 2), scouts: null }))).toEqual(['survivorFound']);
  });

  it('lo que no salio no suena: lo cuenta la linea', () => {
    expect(findsCues({ survivors: finds(0), scouts: { found: false } })).toEqual([]);
    expect(findsCues({ survivors: null, scouts: null })).toEqual([]);
  });
});

describe('actionCue', () => {
  it('sembrar, infundir con cada elemento, fusionar y subir de nivel suenan; seleccionar no', () => {
    expect(actionCue({ type: 'sow', card: 'shooter' }, 2)?.id).toBe('sow');
    expect(actionCue({ type: 'sow', card: 'fire' }, 2)?.id).toBe('sow');
    expect(actionCue({ type: 'infuse', element: 'fire', dragged: false }, 2)?.id).toBe('infuseFire');
    expect(actionCue({ type: 'infuse', element: 'ice', dragged: true }, 2)?.id).toBe('infuseIce');
    expect(actionCue({ type: 'fuse' }, 2)?.id).toBe('fuse');
    expect(actionCue({ type: 'levelUp', level: 3 }, 2)?.id).toBe('levelUp');
    expect(actionCue({ type: 'pick' }, 2)).toBeNull();
  });

  it('arrancar una disparadora o un muro (T-046) suena a tiron de tierra, desde su columna', () => {
    expect(actionCue({ type: 'uproot' }, 2)).toEqual(actionCue({ type: 'uproot' }, 2));
    expect(actionCue({ type: 'uproot' }, 2)?.id).toBe('uproot');
    expect(actionCue({ type: 'uproot' }, 0)?.pan).not.toBe(actionCue({ type: 'uproot' }, 8)?.pan);
  });

  it('subir a un nivel con premio (5, 10, 15 y 20) suena a premio', () => {
    for (const level of [5, 10, 15, 20]) expect(actionCue({ type: 'levelUp', level }, 2)?.id).toBe('unlock');
    for (const level of [2, 4, 6, 11]) expect(actionCue({ type: 'levelUp', level }, 2)?.id).toBe('levelUp');
  });
});

describe('voz de las viñetas (T-031)', () => {
  it('cada personaje suena con su voz, desde el centro', () => {
    expect(voiceCue('boxer', 'Hola', 0, 1)).toEqual({ id: 'voiceBoxer', pan: 0 });
    expect(voiceCue('patty', 'Hola', 0, 1)).toEqual({ id: 'voicePatty', pan: 0 });
    expect(voiceCue('ada', 'Hola', 0, 1)).toEqual({ id: 'voiceAda', pan: 0 });
  });

  it('suena una de cada pocas letras, y los espacios y signos van callados', () => {
    const text = '¡No hay tiempo!';
    const voiced: number[] = [];
    for (let i = 0; i < Array.from(text).length; i++) if (voiceCue('boxer', text, i, i + 1)) voiced.push(i);
    // Letras: N o h a y t i e m p o; suenan la 1.a (N), la 4.a (a), la 7.a (i) y la 10.a (p).
    expect(voiced).toEqual([1, 5, 9, 12]);
    expect(VOICE_EVERY).toBe(3);
    expect(voiceCue('boxer', text, 0, 1)).toBeNull();
    expect(voiceCue('boxer', text, 3, 4)).toBeNull();
  });

  it('un salto grande suena una sola vez, y sin letras nuevas no suena', () => {
    expect(voiceCue('patty', 'Soy Patty. Las plantas son cosa mía.', 0, 30)).toEqual({ id: 'voicePatty', pan: 0 });
    expect(voiceCue('patty', 'Hola', 4, 4)).toBeNull();
    expect(voiceCue('patty', 'Hola', 4, 9)).toBeNull();
  });
});

describe('teclado de los tours', () => {
  it('suena una tecla de cada dos, desde el centro, y los espacios no cuentan', () => {
    const text = '¡No hay tiempo!';
    const typed: number[] = [];
    for (let i = 0; i < Array.from(text).length; i++) if (keystrokeCue(text, i, i + 1)) typed.push(i);
    // Teclas: ¡ N o h a y t i e m p o !; suenan la 1.a (¡), la 3.a (o), la 5.a (a)...
    expect(typed).toEqual([0, 2, 5, 8, 10, 12, 14]);
    expect(KEY_EVERY).toBe(2);
    expect(keystrokeCue(text, 0, 1)).toEqual({ id: 'keystroke', pan: 0 });
    expect(keystrokeCue(text, 3, 4)).toBeNull();
  });

  it('un salto grande suena una sola vez, y sin letras nuevas no suena', () => {
    expect(keystrokeCue('Arrastra una planta.', 0, 15)).toEqual({ id: 'keystroke', pan: 0 });
    expect(keystrokeCue('Hola', 4, 4)).toBeNull();
    expect(keystrokeCue('Hola', 4, 9)).toBeNull();
  });
});

describe('tropas del brote 3 (T-038)', () => {
  it('el Skipper suena al saltar, desde donde despega; caer no suena', () => {
    const state = spawnEnemy(createMatch(), 'skipper', 2, 7);
    const id = state.enemies[0].id;
    const cues = combatCues(
      [
        { type: 'hopped', enemyId: id, from: 7, to: 5 },
        { type: 'hopLanded', enemyId: id, x: 5 },
      ],
      state,
    );
    expect(cues).toEqual([{ id: 'hop', pan: panAt(7, BOARD.columns) }]);
  });

  it('un Lurker suena al descubrirse, donde esta; volver a ocultarse no suena', () => {
    const state = spawnEnemy(createMatch(), 'lurker', 1, 6);
    const id = state.enemies[0].id;
    const cues = combatCues(
      [
        { type: 'revealed', enemyId: id },
        { type: 'concealed', enemyId: id },
      ],
      state,
    );
    expect(cues).toEqual([{ id: 'reveal', pan: panAt(6, BOARD.columns) }]);
  });

  it('una semilla normal suena a metal en el Lurker acorazado, como en los otros acorazados', () => {
    const state = spawnEnemy(createMatch(), 'lurkerArmored', 1, 5);
    const hit: CombatEvent = { type: 'hit', bulletId: 7, enemyId: state.enemies[0].id, damage: 20, shielded: false, at: { x: 4.6, y: 1.5 } };
    expect(ids(combatCues([hit], { ...state, bullets: [bullet(7, null)] }))).toEqual(['hitArmor']);
  });

  it('un Lurker que se acerca a lo sembrado se descubre y suena una vez, en el combate de verdad', () => {
    let state = createMatch();
    state = { ...state, plants: state.plants.map((lane, l) => lane.map((p, c) => (l === 1 && c === 1 ? createPlant() : p))) };
    state = spawnEnemy(state, 'lurker', 1, 6);
    const heard: string[] = [];
    for (let t = 0; t < 4000; t += 50) {
      const step = stepCombat(state, 50);
      heard.push(...ids(combatCues(step.events, state)));
      state = step.state;
    }
    expect(heard.filter((id) => id === 'reveal')).toHaveLength(1);
  });
});

describe('Brain (T-039)', () => {
  it('salta con su muelle grave, desde donde despega, y suena al caer, donde cae', () => {
    const state = spawnEnemy(createMatch(), 'brain', 2, 7);
    const id = state.enemies[0].id;
    const cues = combatCues(
      [
        { type: 'hopped', enemyId: id, from: 7, to: 5 },
        { type: 'hopLanded', enemyId: id, x: 5 },
      ],
      state,
    );
    expect(cues).toEqual([
      { id: 'brainHop', pan: panAt(7, BOARD.columns) },
      { id: 'brainLand', pan: panAt(5, BOARD.columns) },
    ]);
  });

  it('se descubre como sus tropas; volver a ocultarse no suena', () => {
    const state = spawnEnemy(createMatch(), 'brain', 2, 6);
    const id = state.enemies[0].id;
    expect(combatCues([{ type: 'revealed', enemyId: id, cause: 'shield' }, { type: 'concealed', enemyId: id }], state)).toEqual([
      { id: 'reveal', pan: panAt(6, BOARD.columns) },
    ]);
  });

  it('si cae, suena su derrota y no la de los que caen con el', () => {
    let state = spawnEnemy(createMatch(), 'brain', 2, 6);
    state = spawnEnemy(state, 'lurker', 0, 6);
    const [brain, lurker] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: brain.id, kind: 'brain', clone: false, at: { x: brain.x, y: 2.5 } },
      { type: 'enemyKilled', enemyId: lurker.id, kind: 'lurker', clone: false, at: { x: 6, y: 0.5 } },
    ];
    expect(ids(combatCues(events, state))).toEqual(['brainDefeated']);
  });
});

describe('Morris y la sobrecarga (T-042)', () => {
  it('la sobrecarga suena al encenderse y al apagarse, sin paneo', () => {
    const state = createMatch(0, 0, 'morris');
    expect(combatCues([{ type: 'overloaded', active: true }], state)).toEqual([{ id: 'overloadOn', pan: 0 }]);
    expect(combatCues([{ type: 'overloaded', active: false }], state)).toEqual([{ id: 'overloadOff', pan: 0 }]);
  });

  it('cada gusano que suelta Morris suena por el lado de los agujeros', () => {
    expect(roundCues([{ type: 'brooded', lane: 3 }], 9)).toEqual([{ id: 'morrisBrood', pan: panAt(BOARD.columns, BOARD.columns) }]);
  });

  it('su retirada (T-051) suena al darse la vuelta, al meterse en la tierra y al salir curado, desde su columna', () => {
    const state = spawnEnemy(createMatch(0, 0, 'morris'), 'morris', 2, 6);
    const [morris] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'retreatStarted', enemyId: morris.id, from: 5, to: 7 },
      { type: 'burrowed', enemyId: morris.id, fromLane: 2, toLane: 0 },
      { type: 'surfaced', enemyId: morris.id, lane: 0, healed: 5940 },
    ];
    expect(combatCues(events, state)).toEqual([
      { id: 'morrisFlee', pan: panAt(5, BOARD.columns) },
      { id: 'morrisBurrow', pan: panAt(6, BOARD.columns) },
      { id: 'morrisSurface', pan: panAt(6, BOARD.columns) },
      { id: 'morrisHeal', pan: panAt(6, BOARD.columns) },
    ]);
    // Ya con la vida entera, sale sin curarse: no suena la curacion.
    expect(combatCues([{ type: 'surfaced', enemyId: morris.id, lane: 0, healed: 0 }], state)).toEqual([{ id: 'morrisSurface', pan: panAt(6, BOARD.columns) }]);
  });

  it('si cae, suena su derrota: no la de los suyos ni el respiro de la sobrecarga, que se apaga con el', () => {
    let state = spawnEnemy(createMatch(0, 0, 'morris'), 'morris', 2, 6);
    state = spawnEnemy(state, 'worm', 0, 6);
    const [morris, worm] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: morris.id, kind: 'morris', clone: false, at: { x: morris.x, y: 2.5 } },
      { type: 'enemyKilled', enemyId: worm.id, kind: 'worm', clone: false, at: { x: 6, y: 0.5 } },
      { type: 'overloaded', active: false },
    ];
    expect(ids(combatCues(events, state))).toEqual(['morrisDefeated']);
  });
});

describe('Michelangelo (T-056)', () => {
  const HOLE_X = BOARD.columns + 0.75;
  const pan = (x: number) => panAt(x, BOARD.columns);

  it('la casilla que se agrieta suena desde su columna al empezar la preparacion', () => {
    const marked = stepRound(createMatch(0, 0, 'michelangelo'), 100, HOLE_X, () => 0);
    expect(roundCues(marked.events, 5)).toEqual([{ id: 'statueMark', pan: pan(MICHELANGELO.startColumn + 0.5) }]);
  });

  it('la estatua suena al caer en su casilla y, si aplasta algo, lo que se rompe: la planta, el muro o el hielo', () => {
    const cell = { lane: 0, col: 6 };
    expect(roundCues([{ type: 'statueLanded', enemyId: 1, from: null, to: cell, crushed: null }], 5)).toEqual([{ id: 'statueLand', pan: pan(6.5) }]);
    const crushed: RoundEvent = { type: 'statueLanded', enemyId: 1, from: { lane: 1, col: 7 }, to: cell, crushed: cell };
    const sown = (sown: Sown) => ({ ...createMatch(0, 1, 'michelangelo'), plants: createMatch().plants.map((lane, l) => lane.map((s, c) => (l === 0 && c === 6 ? sown : s))) });
    expect(ids(roundCues([crushed], 5, sown(createPlant())))).toEqual(['statueLand', 'plantDestroyed']);
    expect(ids(roundCues([crushed], 5, sown(createWall())))).toEqual(['statueLand', 'wallBreak']);
    expect(ids(roundCues([crushed], 5, sown(createIceBlock())))).toEqual(['statueLand', 'iceBreak']);
    // Sin el estado de antes, lo aplastado suena a planta.
    expect(ids(roundCues([crushed], 5))).toEqual(['statueLand', 'plantDestroyed']);
  });

  it('al despertar retumba desde donde esta (sin el estado de antes, sin paneo)', () => {
    const state = landStatue(createMatch(0, 4, 'michelangelo'), { lane: 2, col: 2 }).state;
    const [statue] = state.enemies;
    expect(roundCues([{ type: 'statueWoke', enemyId: statue.id }], 5, state)).toEqual([{ id: 'statueWake', pan: pan(2.5) }]);
    expect(roundCues([{ type: 'statueWoke', enemyId: statue.id }], 5)).toEqual([{ id: 'statueWake', pan: 0 }]);
  });

  it('dormida, la semilla que le da suena a piedra y, al vaciarse, un destello desde donde esta', () => {
    const state = landStatue(createMatch(0, 1, 'michelangelo'), { lane: 1, col: 5 }).state;
    const [statue] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'hit', bulletId: 7, enemyId: statue.id, damage: 20, shielded: false, at: { x: 5.05, y: 1.5 } },
      { type: 'statueRefilled', enemyId: statue.id, maxHp: 5000, reward: 25, toppled: false, at: { x: 5.5, y: 1.5 } },
    ];
    expect(combatCues(events, state)).toEqual([
      { id: 'hitArmor', pan: pan(5.05) },
      { id: 'statueRefill', pan: pan(5.5) },
    ]);
  });

  it('tumbada antes de la ronda final (T-061), el mismo destello, y los que caen con ella no suenan aparte', () => {
    const state = spawnEnemy(landStatue(createMatch(0, 1, 'michelangelo'), { lane: 1, col: 5 }).state, 'lurker', 0, 6);
    const [statue, lurker] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'statueRefilled', enemyId: statue.id, maxHp: 5000, reward: 130, toppled: true, at: { x: 5.5, y: 1.5 } },
      { type: 'enemyKilled', enemyId: lurker.id, kind: 'lurker', clone: false, at: { x: 6, y: 0.5 } },
    ];
    expect(combatCues(events, state)).toEqual([{ id: 'statueRefill', pan: pan(5.5) }]);
  });

  it('despierta, si cae suena su derrota y no la de los que caen con ella', () => {
    let state = wakeStatue(landStatue(createMatch(0, 4, 'michelangelo'), { lane: 2, col: 2 }).state).state;
    state = spawnEnemy(state, 'lurker', 0, 6);
    const [statue, lurker] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: statue.id, kind: 'michelangelo', clone: false, at: { x: statue.x, y: 2.5 } },
      { type: 'enemyKilled', enemyId: lurker.id, kind: 'lurker', clone: false, at: { x: 6, y: 0.5 } },
    ];
    expect(ids(combatCues(events, state))).toEqual(['michelangeloDefeated']);
  });
});

describe('Melissa (T-065)', () => {
  const HOLE_X = BOARD.columns + 0.75;
  const pan = (x: number) => panAt(x, BOARD.columns);
  const landed = (index: number, cell: Cell) => landStatue(createMatch(0, index, 'melissa'), cell).state;

  it('su sombra zumba al marcarse y su posarse es un golpe blando, no el de la estatua', () => {
    const marked = stepRound(createMatch(0, 0, 'melissa'), 100, HOLE_X, () => 0);
    expect(roundCues(marked.events, 5, createMatch(0, 0, 'melissa'))).toEqual([{ id: 'melissaMark', pan: pan(MELISSA.startColumn + 0.5) }]);
    const cell = { lane: 3, col: 7 };
    const before = landed(1, { lane: 1, col: 7 });
    expect(ids(roundCues([{ type: 'statueLanded', enemyId: 1, from: { lane: 1, col: 7 }, to: cell, crushed: null }], 5, before))).toEqual(['melissaLand']);
  });

  it('la corneta del envio masivo (ML-08, ML-13) suena desde donde esta, entera aunque el juego vaya rapido', () => {
    const before = landed(2, { lane: 2, col: 7 });
    expect(roundCues([{ type: 'shout', shout: 'mail' }], 5, before)).toEqual([{ id: 'melissaHorn', pan: pan(before.enemies[0].x) }]);
    expect(roundCues([{ type: 'shout', shout: 'mail' }], 5)).toEqual([{ id: 'melissaHorn', pan: 0 }]);
    // Los efectos no siguen la velocidad del juego, y la corneta suena sin variar el tono: a x2 tambien dura su 1,5 s entero.
    expect(SFX.melissaHorn.pitchJitter).toBe(0);
    expect(SFX.melissaHorn.maxVoices).toBe(1);
  });

  it('el escudo que se vacia, o que se suelta en la ronda 8, suena a sobre que se rasga', () => {
    const state = landed(1, { lane: 1, col: 6 });
    const [melissa] = state.enemies;
    const events: CombatEvent[] = [{ type: 'statueRefilled', enemyId: melissa.id, maxHp: 5500, reward: 25, toppled: false, at: { x: 6.5, y: 1.5 } }];
    expect(combatCues(events, state)).toEqual([{ id: 'melissaShield', pan: pan(6.5) }]);
    expect(ids(roundCues([{ type: 'statueWoke', enemyId: melissa.id }], 5, state))).toEqual(['melissaShield']);
  });

  it('a saltos (ML-10): zumba su sombra, despega y se posa, cada uno desde su casilla', () => {
    const from = { lane: 1, col: 5 };
    const to = { lane: 3, col: 4 };
    const events: CombatEvent[] = [
      { type: 'flightWarned', enemyId: 1, from, to, warnMs: MELISSA.fight.warnMs },
      { type: 'flew', enemyId: 1, from, to },
      { type: 'flightLanded', enemyId: 1, cell: to, crushed: false },
    ];
    expect(combatCues(events, createMatch(0, 7, 'melissa'))).toEqual([
      { id: 'melissaMark', pan: pan(5.5) },
      { id: 'melissaTakeoff', pan: pan(5.5) },
      { id: 'melissaLand', pan: pan(4.5) },
    ]);
  });

  it('si cae, suena su derrota y no la de los que caen con ella', () => {
    let state = wakeStatue(landed(7, { lane: 2, col: 4 })).state;
    state = spawnEnemy(state, 'copycat', 0, 6);
    const [melissa, copycat] = state.enemies;
    const events: CombatEvent[] = [
      { type: 'enemyKilled', enemyId: melissa.id, kind: 'melissa', clone: false, at: { x: melissa.x, y: 2.5 } },
      { type: 'enemyKilled', enemyId: copycat.id, kind: 'copycat', clone: false, at: { x: 6, y: 0.5 } },
    ];
    expect(ids(combatCues(events, state))).toEqual(['melissaDefeated']);
  });
});

describe('la ballesta de Ada (T-064)', () => {
  const empty = createMatch();
  const crossbowAt = (state: MatchState, cell: Cell): MatchState => ({
    ...state,
    plants: state.plants.map((lane, l) => lane.map((p, c) => (l === cell.lane && c === cell.col ? createCrossbow() : p))),
  });

  it('montarla suena a madera y desmontarla, a madera que se pliega', () => {
    expect(actionCue({ type: 'sow', card: 'crossbow' }, 2)?.id).toBe('setUp');
    expect(actionCue({ type: 'dismantle' }, 2)?.id).toBe('dismantle');
  });

  it('dispara con su cuerda; el virote da un golpe seco al primero y uno flojo a cada uno de los que atraviesa', () => {
    const bolt = createBolt(7, { lane: 1, col: 2 });
    const hit = (order: number): CombatEvent => ({ type: 'boltHit', boltId: 7, enemyId: 10 + order, damage: 1, order, at: { x: 4 + order, y: 1.5 } });
    const events: CombatEvent[] = [{ type: 'boltShot', cell: { lane: 1, col: 2 }, bolt }, hit(0), hit(1), hit(2), hit(3), { type: 'boltGone', boltId: 7 }];
    expect(ids(combatCues(events, empty))).toEqual(['crossbowShot', 'boltHit', 'boltPierce', 'boltPierce', 'boltPierce']);
  });

  it('los que atraviesa suenan flojos y escalonados: mas bajos que el primero y sin sonar a la vez', () => {
    expect(SFX.boltPierce.volume).toBeLessThan(SFX.boltHit.volume);
    expect(SFX.boltPierce.minGapMs).toBeGreaterThan(0);
    expect(SFX.boltPierce.burst).toBeGreaterThanOrEqual(CROSSBOW.pierce);
  });

  it('rota a mordiscos suena a madera que se parte, como el muro', () => {
    const cell = { lane: 1, col: 3 };
    expect(ids(combatCues([{ type: 'plantDestroyed', cell }], crossbowAt(empty, cell)))).toEqual(['wallBreak']);
  });
});

describe('los ingenios de Ada (T-081)', () => {
  const state = createMatch(0, 0, 'melissa');

  it('echar a rodar la rueda y tirar los abrojos suenan desde su columna', () => {
    expect(actionCue({ type: 'power', power: 'gearWheel' }, 0)?.id).toBe('wheelRoll');
    expect(actionCue({ type: 'power', power: 'caltrops' }, 6)?.id).toBe('caltropsDrop');
    expect(actionCue({ type: 'power', power: 'caltrops' }, 6)?.pan).toBe(actionCue({ type: 'uproot' }, 6)?.pan);
  });

  it('cada golpe de la rueda y cada enemigo que empieza a pisar los abrojos suenan donde pasa; que se gasten, no', () => {
    const events: CombatEvent[] = [
      { type: 'wheelHit', wheelId: 1, enemyId: 2, damage: 150, at: { x: 4.2, y: 2.5 } },
      { type: 'caltropsStepped', enemyId: 3, cell: { lane: 1, col: 6 } },
      { type: 'caltropsGone', cell: { lane: 1, col: 6 }, molten: false },
      { type: 'wheelGone', wheelId: 1 },
    ];
    const cues = combatCues(events, state);
    expect(ids(cues)).toEqual(['wheelHit', 'caltropsStep']);
    expect(cues[0].pan).toBe(panAt(4.2, BOARD.columns));
    expect(cues[1].pan).toBe(panAt(6.5, BOARD.columns));
  });

  it('fabricar uno en el Taller suena como mejorar', () => {
    expect(buildCue()).toEqual({ id: 'workshopUpgrade', pan: 0 });
  });
});

describe('lo que suena de mas con una accion (T-105)', () => {
  it('curar al fusionar o infundir y recolocar impulsada; sin eso, nada', () => {
    expect(actionBonusCue({ type: 'fuse', healed: true }, 3)?.id).toBe('plantHeal');
    expect(actionBonusCue({ type: 'infuse', element: 'fire', dragged: false, healed: true }, 3)?.id).toBe('plantHeal');
    expect(actionBonusCue({ type: 'power', power: 'relocate', boosted: true }, 3)?.id).toBe('plantBoost');
    expect(actionBonusCue({ type: 'fuse', healed: false }, 3)).toBeNull();
    expect(actionBonusCue({ type: 'power', power: 'grenade' }, 3)).toBeNull();
  });
});
