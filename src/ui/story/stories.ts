/**
 * Las vinetas de la historia (T-031, ADR-0019): que secuencias hay, quien dice cada vineta y con que cara, y cuando sale
 * cada secuencia. Sin React ni Phaser. Los textos estan en `story.lines` de `src/i18n/` (el guion de
 * `docs/specs/04-historia.md`); aqui solo sus claves.
 */
import { OUTBREAKS } from '../../game/config/balance';
import { STORY_MUSIC, type MusicTrackId } from '../../game/config/music';
import { FIRST_OUTBREAK, isOutbreakId, roundCount, type OutbreakId } from '../../game/core/outbreaks';
import { isGreenhouseOpen } from '../../game/core/route';
import { bossFirstSeenRound, bossRoundIndex, type RoundPhase } from '../../game/core/rounds';
import { NICKNAME } from '../../game/playerName';
import type { CharacterId, Expression } from '../../game/view/characters/design';
import type { Dictionary } from '../../i18n';
import { bossName } from '../outbreakName';

/** Las secuencias del guion, cada una con sus viñetas en `STORIES`. */
export type ScriptedStoryId =
  | 'opening'
  | 'rebellion'
  | 'creeperDown'
  | 'pattyGreenhouse'
  | 'morrisOpening'
  | 'morrisDebate'
  | 'morrisDown'
  | 'leaving'
  | 'michelangeloDown'
  | 'adaTrusts'
  | 'moreSurvivors'
  | 'towerArrival'
  | 'emptyTower'
  | 'cityArrival'
  | 'cityLights'
  | 'rooftopPhotos'
  | 'errand';

/**
 * Lo que cuenta Boxer del virus de verdad antes de cada jefe (T-032, VT-04): una secuencia por brote, `lore:<brote>`, con
 * una sola viñeta. No hay que declararla: sale de la lista de brotes, y su texto es `story.lore.<brote>.line` de
 * `src/i18n/`. Anadir la de un jefe nuevo es anadir ese texto.
 */
export type LoreStoryId = `lore:${OutbreakId}`;

/** Una secuencia de viñetas seguidas. */
export type StoryId = ScriptedStoryId | LoreStoryId;

/**
 * Algo que una viñeta pide al jugador: su nombre (T-033). Una viñeta que pide algo que nadie atiende (`STORY_PROMPTS`) se
 * salta y la secuencia sigue sin preguntar.
 */
export type StoryPrompt = 'name';

/** Algo que se enseña encima del bocadillo mientras se habla (T-114): las fotos que encuentran en la azotea de Blaster. */
export type StoryProp = 'rooftopPhotos';

/** Una viñeta (o un plano de una cinematica) que dice un personaje. */
export interface SpokenStep {
  /** Clave de su texto en `story.lines.<secuencia>`. */
  readonly id: string;
  readonly speaker: CharacterId;
  readonly expression: Expression;
  readonly prompt?: StoryPrompt;
  /** Lo que se enseña mientras lo dice. Solo en una viñeta, no en una cinematica. */
  readonly prop?: StoryProp;
  /**
   * Clave, tambien en `story.lines.<secuencia>`, del rotulo que se planta en el plano cuando ya lo ha dicho (T-096: "Tercera
   * parte: la ciudad", tras la frase de Patty). Solo en una cinematica; el plano dice cuando entra (`Shot.caption`).
   */
  readonly card?: string;
}

/**
 * Un rotulo de tebeo sin narrador (T-057): solo en una cinematica, el plano del rotulo ("Segunda parte: el viaje"). Su
 * texto, como el de los demas pasos, en `story.lines.<secuencia>.<id>`; sale grande sobre el plano y la franja va sin
 * retrato ni nombre.
 */
export interface CaptionStep {
  readonly id: string;
  readonly caption: true;
}

/**
 * Quien habla sin que se le vea la cara (T-115): Moira, con su nombre, y alguien a quien ni se ve ni se nombra. Su placa, en
 * `story.faceless` de `src/i18n/`.
 */
export type FacelessId = 'moira' | 'unknown';

/** Un plano que dice alguien sin retrato (T-115): solo en una cinematica. La franja lleva su placa y su frase. */
export interface FacelessStep {
  readonly id: string;
  readonly faceless: FacelessId;
}

/** Un plano en el que nadie dice nada y no hay nada que leer (T-115): solo en una cinematica. No lleva texto en `src/i18n/`. */
export interface SilentStep {
  readonly id: string;
  readonly silent: true;
}

export type StoryStep = SpokenStep | FacelessStep | CaptionStep | SilentStep;

/** Lo dice un personaje con retrato: Boxer, Patty o Ada. */
export const isSpoken = (step: StoryStep): step is SpokenStep => 'speaker' in step;

/** Lo dice alguien sin retrato (T-115). */
export const isFaceless = (step: StoryStep): step is FacelessStep => 'faceless' in step;

/** Lo dice alguien, con retrato o sin el: su texto sale en la franja. */
export const isSaid = (step: StoryStep): step is SpokenStep | FacelessStep => isSpoken(step) || isFaceless(step);

/** Clave del rotulo de un paso en `story.lines.<secuencia>`: el paso entero, si no lo dice nadie, o el que lleva detras. Null, sin rotulo. */
export function cardOf(step: StoryStep): string | null {
  if (isSpoken(step)) return step.card ?? null;
  return 'caption' in step ? step.id : null;
}

/** El guion del arranque (`docs/specs/04-historia.md`), viñeta a viñeta. */
export const STORIES = {
  /** Antes del brote 1: Boxer, con prisa. Despues, el tour de la ronda 1. */
  opening: [{ id: 'noTime', speaker: 'boxer', expression: 'hurried' }],
  /**
   * Al caer Creeper por primera vez: la cinematica de la rebelion (T-049), un motion comic de dos escenas que narra Boxer.
   * Cada paso es un plano: sus capas y su movimiento estan en `CINEMATICS` (`src/game/view/cinematic/shots.ts`), y su
   * texto, como el de las viñetas, en `story.lines.rebellion`.
   */
  rebellion: [
    { id: 'creeper', speaker: 'boxer', expression: 'normal' },
    { id: 'ai', speaker: 'boxer', expression: 'hurried' },
    { id: 'factory', speaker: 'boxer', expression: 'hurried' },
    { id: 'chips', speaker: 'boxer', expression: 'normal' },
    { id: 'refuge', speaker: 'boxer', expression: 'normal' },
    { id: 'plants', speaker: 'boxer', expression: 'happy' },
  ],
  /** Despues de la cinematica (viñetas 4 y 5 del guion): Boxer pregunta el nombre y le invita al Invernadero. */
  creeperDown: [
    { id: 'name', speaker: 'boxer', expression: 'happy', prompt: 'name' },
    { id: 'onward', speaker: 'boxer', expression: 'happy' },
  ],
  /** Al llegar al Invernadero por primera vez: Patty se presenta (viñeta 6). */
  pattyGreenhouse: [{ id: 'hello', speaker: 'patty', expression: 'happy' }],
  /**
   * El giro (T-043): al empezar el brote 4, Boxer ve cuantos gusanos vienen y Patty explica por que el brote empieza con
   * mas moneda.
   */
  morrisOpening: [
    { id: 'howMany', speaker: 'boxer', expression: 'hurried' },
    { id: 'prepared', speaker: 'patty', expression: 'normal' },
  ],
  /** En la preparacion de la ronda 5 del brote 4: Boxer y Patty discuten si salir. Patty duda, pero poco (T-043). */
  morrisDebate: [
    { id: 'think', speaker: 'boxer', expression: 'normal' },
    { id: 'garden', speaker: 'patty', expression: 'doubtful' },
    { id: 'stay', speaker: 'boxer', expression: 'hurried' },
  ],
  /** Al caer Morris por primera vez: deciden pasar al ataque y Patty cierra el primer acto (T-043). */
  morrisDown: [
    { id: 'pots', speaker: 'boxer', expression: 'happy' },
    { id: 'convinced', speaker: 'patty', expression: 'normal' },
    { id: 'journey', speaker: 'patty', expression: 'happy' },
  ],
  /**
   * Al empezar el brote 5 por primera vez: la cinematica de la salida del refugio (T-057), que abre el segundo acto. Patty
   * carga la carretilla, Boxer abre la puerta, salen al cielo abierto, el camino con la estatua dormida y el rotulo. Cada
   * paso es un plano (`LEAVING`, `src/game/view/cinematic/leaving.ts`).
   */
  leaving: [
    { id: 'packing', speaker: 'patty', expression: 'normal' },
    { id: 'door', speaker: 'boxer', expression: 'normal' },
    { id: 'sky', speaker: 'patty', expression: 'happy' },
    { id: 'road', speaker: 'boxer', expression: 'normal' },
    { id: 'title', caption: true },
  ],
  /**
   * Al caer Michelangelo por primera vez (T-062): llega Ada, la inventora. Les echa la bronca, Patty le da la razon, se
   * presenta y se une al viaje prometiendo su ballesta, que llega con el brote 6 (T-064).
   */
  michelangeloDown: [
    { id: 'dangerous', speaker: 'ada', expression: 'hurried' },
    { id: 'flattened', speaker: 'patty', expression: 'doubtful' },
    { id: 'whoAreYou', speaker: 'boxer', expression: 'normal' },
    { id: 'workshop', speaker: 'ada', expression: 'happy' },
    { id: 'contraptions', speaker: 'ada', expression: 'normal' },
    { id: 'joining', speaker: 'ada', expression: 'happy' },
  ],
  /**
   * Al caer Melissa por primera vez (T-075, spec 10, parte 2): Ada confia en ellos y cuenta que escondia a gente en su
   * taller. Los manda al Invernadero: al acabar (o saltarla) se abre el Refugio con sus supervivientes (`REFUGE_STORY`).
   */
  adaTrusts: [
    { id: 'serious', speaker: 'ada', expression: 'normal' },
    { id: 'trust', speaker: 'ada', expression: 'doubtful' },
    { id: 'hiding', speaker: 'ada', expression: 'normal' },
    { id: 'room', speaker: 'patty', expression: 'happy' },
    { id: 'hands', speaker: 'boxer', expression: 'normal' },
    { id: 'sendThem', speaker: 'ada', expression: 'happy' },
  ],
  /**
   * En el Invernadero, con el Refugio abierto (T-127): Boxer da la pista de que en los brotes de afuera ya vencidos quiza quede gente.
   * Solo si es verdad (`someoneLeft`, `src/game/core/finds.ts`).
   */
  moreSurvivors: [
    { id: 'notAlone', speaker: 'boxer', expression: 'normal' },
    { id: 'goBack', speaker: 'boxer', expression: 'happy' },
  ],
  /** Al empezar el brote 9 (T-096): llegan a la torre. Ada duda y Patty, sin saberlo, presenta a Nimda, el de las Mil Puertas. */
  towerArrival: [
    { id: 'arrived', speaker: 'boxer', expression: 'normal' },
    { id: 'tooEasy', speaker: 'ada', expression: 'doubtful' },
    { id: 'whichOne', speaker: 'patty', expression: 'doubtful' },
  ],
  /**
   * Al caer Nimda por primera vez (T-096): la cinematica de la torre vacia, que cierra el viaje. No esta: era uno de sus
   * cuerpos. Sus papeles dicen que esta repartida en tres torres y como se llama, y la siguiente parada es la ciudad. Cada
   * paso es un plano (`EMPTY_TOWER`, `src/game/view/cinematic/emptyTower.ts`); el ultimo lleva ademas el rotulo.
   */
  emptyTower: [
    { id: 'there', speaker: 'boxer', expression: 'hurried' },
    { id: 'hollow', speaker: 'ada', expression: 'doubtful' },
    { id: 'paper', speaker: 'ada', expression: 'normal' },
    { id: 'plan', speaker: 'boxer', expression: 'normal' },
    { id: 'name', speaker: 'patty', expression: 'doubtful' },
    { id: 'city', speaker: 'patty', expression: 'happy', card: 'title' },
  ],
  /**
   * Al empezar el brote 10 (T-102): llegan a la ciudad y hay ventanas con luz amarilla, que se ven al fondo del tablero
   * (`CITY_WINDOWS`). Queda gente, y se esconde de algo: la pregunta de Ada se queda abierta hasta los brotes 14 y 15.
   */
  cityArrival: [
    { id: 'windows', speaker: 'patty', expression: 'happy' },
    { id: 'people', speaker: 'boxer', expression: 'normal' },
    { id: 'hiding', speaker: 'ada', expression: 'doubtful' },
  ],
  /**
   * Al caer Sasser por primera vez (T-102): se enciende una calle entera y algo brilla en una azotea. Es Blaster, el jefe del
   * brote 11: ni se le nombra ni se dice que es.
   */
  cityLights: [
    { id: 'street', speaker: 'patty', expression: 'happy' },
    { id: 'someoneCame', speaker: 'boxer', expression: 'normal' },
    { id: 'glint', speaker: 'ada', expression: 'hurried' },
  ],
  /**
   * Al caer Blaster por primera vez (T-114): en su azotea hay fotos de los tres, y se ven mientras habla Ada. Boxer
   * cree que no llegaron a nadie y se equivoca: lo cuenta la cinematica de despues (T-115).
   */
  rooftopPhotos: [
    { id: 'photos', speaker: 'ada', expression: 'doubtful', prop: 'rooftopPhotos' },
    { id: 'sentTo', speaker: 'patty', expression: 'doubtful' },
    { id: 'inTime', speaker: 'boxer', expression: 'normal' },
  ],
  /**
   * Detras de las fotos (T-115): "Mientras tanto...". La primera escena sin los protagonistas y la primera vez que habla
   * Moira: manda a CryptoLocker averiguar quien destruyo su torre. A el ni se le ve ni se le nombra, y a sus dos guardias
   * (los jefes de los brotes 24 y 25) solo se les ve la silueta. Cada paso es un plano (`ERRAND`,
   * `src/game/view/cinematic/errand.ts`).
   */
  errand: [
    { id: 'meanwhile', caption: true },
    { id: 'thread', faceless: 'moira' },
    { id: 'guards', silent: true },
    { id: 'keys', faceless: 'moira' },
    { id: 'fist', faceless: 'unknown' },
    { id: 'eye', faceless: 'moira' },
  ],
} as const satisfies Record<ScriptedStoryId, readonly StoryStep[]>;

/** La viñeta de cada `lore:<brote>`: Boxer, con prisa, en una linea (VT-04). */
const LORE_STEPS: readonly StoryStep[] = [{ id: 'line', speaker: 'boxer', expression: 'hurried' }];

/** La secuencia en la que Boxer cuenta que fue el jefe del brote de verdad (T-032). */
export const loreStory = (outbreak: OutbreakId): LoreStoryId => `lore:${outbreak}`;

/** El brote del que habla una secuencia `lore:<brote>`, o null si es otra. */
export function loreOutbreak(id: string): OutbreakId | null {
  if (!id.startsWith('lore:')) return null;
  const outbreak = id.slice('lore:'.length);
  return isOutbreakId(outbreak) ? outbreak : null;
}

/** Las viñetas de una secuencia, todas. */
export function storyScript(id: StoryId): readonly StoryStep[] {
  return loreOutbreak(id) ? LORE_STEPS : STORIES[id as ScriptedStoryId];
}

/**
 * Las secuencias que salen al vencer por primera vez al jefe de cada brote, en orden. Tras Creeper, la cinematica de la
 * rebelion y luego las viñetas del nombre y del Invernadero (T-049); tras Michelangelo, la llegada de Ada (T-062); tras
 * Melissa, "Ada confia", que abre el Refugio (T-075); tras Nimda, la cinematica de la torre vacia (T-096); tras Sasser, la
 * calle que se enciende (T-102); tras Blaster, las fotos de la azotea (T-114) y la cinematica del encargo (T-115).
 */
export const STORY_AFTER_BOSS: Readonly<Partial<Record<OutbreakId, readonly StoryId[]>>> = {
  creeper: ['rebellion', 'creeperDown'],
  morris: ['morrisDown'],
  michelangelo: ['michelangeloDown'],
  melissa: ['adaTrusts'],
  nimda: ['emptyTower'],
  sasser: ['cityLights'],
  blaster: ['rooftopPhotos', 'errand'],
};

/**
 * Las que salen en el Invernadero sin venir de una partida, y tras que brote se cuentan en la historia: Patty se presenta tras el
 * primero y Boxer da la pista de los supervivientes tras el que abre el Refugio (T-127).
 */
export const STORY_IN_GREENHOUSE: Readonly<Partial<Record<OutbreakId, StoryId>>> = {
  [FIRST_OUTBREAK]: 'pattyGreenhouse',
  melissa: 'moreSurvivors',
};

/**
 * Las secuencias que son una cinematica (T-049, ADR-0027) y no viñetas: la pinta `CinematicOverlay` con los planos de
 * `CINEMATICS` (`src/game/view/cinematic/cinematics.ts`), cada paso un plano. La rebelion, al caer Creeper; la salida del
 * refugio, al empezar el brote 5 (T-057); la torre vacia, al caer Nimda (T-096), y el encargo, al caer Blaster (T-115).
 */
export const CINEMATIC_STORIES: readonly StoryId[] = ['rebellion', 'leaving', 'emptyTower', 'errand'];

export const isCinematic = (id: StoryId): boolean => CINEMATIC_STORIES.includes(id);

/**
 * Las secuencias que salen en la preparacion de una ronda concreta de un brote (desde 0), solo en esa ronda: la apertura
 * del brote 1, las del giro en el brote 4 (T-043), la salida del refugio en el 5 (T-057), la llegada a la torre en el 9
 * (T-096) y la llegada a la ciudad en el 10 (T-102). Una partida cargada en otra ronda no las saca.
 */
export const STORY_AT_ROUND: Readonly<Partial<Record<OutbreakId, Readonly<Record<number, StoryId>>>>> = {
  creeper: { 0: 'opening' },
  morris: { 0: 'morrisOpening', 4: 'morrisDebate' },
  // T-057: la cinematica de la salida del refugio abre el segundo acto, antes de todo lo de la ronda 1.
  michelangelo: { 0: 'leaving' },
  nimda: { 0: 'towerArrival' },
  sasser: { 0: 'cityArrival' },
};

/**
 * Las secuencias de `STORY_AT_ROUND` que, si el jugador ya empezo su brote sin verlas, salen al entrar al Invernadero
 * (T-057, SA-04): quien empezo el brote 5 antes de que existiera la salida del refugio la ve una vez, como la rebelion
 * (MC-11). Empezado quiere decir con una partida guardada de ese brote o con su jefe ya vencido. Las demas de
 * `STORY_AT_ROUND` solo salen en su ronda.
 */
export const STORY_CATCH_UP: readonly StoryId[] = ['leaving'];

/** El brote en cuya ronda sale una secuencia de `STORY_AT_ROUND`, o null. */
function roundStoryOutbreak(id: StoryId): OutbreakId | null {
  for (const [outbreak, rounds] of Object.entries(STORY_AT_ROUND)) if (rounds && Object.values(rounds).includes(id)) return outbreak as OutbreakId;
  return null;
}

/** Las secuencias de `STORY_AT_ROUND` del brote, con su ronda, en orden. */
function roundStories(outbreak: OutbreakId): { round: number; id: StoryId }[] {
  return Object.entries(STORY_AT_ROUND[outbreak] ?? {})
    .map(([round, id]) => ({ round: Number(round), id }))
    .sort((a, b) => a.round - b.round);
}

/**
 * En el orden de la historia: asi se cuentan en el Invernadero para volver a verlas (Y-05). Por cada brote, las de sus
 * rondas y lo que cuenta Boxer de su jefe antes del combate (T-032), en el orden de sus rondas, lo que sale al vencerlo y lo
 * del Invernadero (`STORY_IN_GREENHOUSE`).
 */
export const STORY_ORDER: readonly StoryId[] = OUTBREAKS.flatMap(({ id }): StoryId[] => {
  const lore = bossFirstSeenRound(id);
  const during = [...roundStories(id), ...(lore === null ? [] : [{ round: lore + 0.5, id: loreStory(id) }])].sort((a, b) => a.round - b.round);
  const later = STORY_IN_GREENHOUSE[id];
  return [...during.map((story) => story.id), ...(STORY_AFTER_BOSS[id] ?? []), ...(later ? [later] : [])];
});

/** Cuando puede salir sola una secuencia. */
export type StoryMoment =
  /** La ronda en curso de una partida (al empezarla o al cargarla). `round` desde 0. */
  | { readonly kind: 'match'; readonly outbreak: OutbreakId; readonly round: number; readonly phase: RoundPhase }
  /** Se vencio al jefe del brote. */
  | { readonly kind: 'victory'; readonly outbreak: OutbreakId }
  /**
   * Se esta en el Invernadero, con estos brotes vencidos, si tiene una partida guardada, el brote que juega en ella (T-057,
   * SA-04), y si en alguno de los vencidos queda gente por encontrar (T-127).
   */
  | { readonly kind: 'greenhouse'; readonly defeated: readonly string[]; readonly playing?: OutbreakId | null; readonly someoneLeft?: boolean };

/**
 * Las secuencias que salen solas en este momento, en orden, sin las ya vistas (una vista no vuelve a salir sola):
 * - en la preparacion de la ronda que diga `STORY_AT_ROUND`, la suya: la apertura al empezar el brote 1 (antes del primer
 *   tour) y, en el brote 4, la de su apertura y la de la ronda 5 (T-043);
 * - en la preparacion de la ronda en que se ve por primera vez al jefe (T-032, VT-04: la 8 del brote 1, cuando Creeper se
 *   prepara), lo que cuenta Boxer del virus de verdad; si no se vio entonces (una partida guardada antes), en la
 *   preparacion de las siguientes hasta la del combate;
 * - al vencer a un jefe, lo que sale tras el (la cinematica de la rebelion y lo que cuenta Boxer tras Creeper, T-049; el
 *   final del giro con Morris, T-043; la torre vacia tras Nimda, T-096; la calle encendida tras Sasser, T-102; las fotos y el encargo tras Blaster, T-114 y T-115);
 * - en el Invernadero, lo de despues de un jefe que quedo sin ver (quien vencio a Creeper sin verlo, Y-06; quien vio las
 *   viñetas de Creeper antes de T-049 ve una vez la cinematica, MC-11; quien vencio a Michelangelo antes de T-062, la
 *   llegada de Ada; quien vencio a Melissa antes de T-075, "Ada confia") y lo que abre un brote ya empezado sin verlo (`STORY_CATCH_UP`: la salida del refugio, T-057, SA-04),
 *   todo en el orden de la historia, despues Patty y, si queda gente por encontrar, la pista de Boxer (T-127).
 */
export function storiesAt(moment: StoryMoment, seen: readonly string[]): StoryId[] {
  const due: StoryId[] = [];
  if (moment.kind === 'match') {
    const atRound = STORY_AT_ROUND[moment.outbreak]?.[moment.round];
    if (atRound && moment.phase === 'prep') due.push(atRound);
    const seenFrom = bossFirstSeenRound(moment.outbreak);
    // Un brote en preparacion (T-087) puede tener al jefe asomado sin su combate todavia: hasta su ultima ronda.
    const fight = bossRoundIndex(moment.outbreak) ?? roundCount(moment.outbreak) - 1;
    if (moment.phase === 'prep' && seenFrom !== null && moment.round >= seenFrom && moment.round <= fight) {
      due.push(loreStory(moment.outbreak));
    }
  } else if (moment.kind === 'victory') {
    due.push(...(STORY_AFTER_BOSS[moment.outbreak] ?? []));
  } else if (isGreenhouseOpen(moment.defeated)) {
    const pending: StoryId[] = [];
    for (const [outbreak, stories] of Object.entries(STORY_AFTER_BOSS)) if (stories && moment.defeated.includes(outbreak)) pending.push(...stories);
    for (const id of STORY_CATCH_UP) {
      const outbreak = roundStoryOutbreak(id);
      if (outbreak && (moment.defeated.includes(outbreak) || moment.playing === outbreak)) pending.push(id);
    }
    // La salida del refugio va antes que la llegada de Ada, aunque una salga al empezar un brote y la otra al acabarlo.
    due.push(...pending.sort((a, b) => STORY_ORDER.indexOf(a) - STORY_ORDER.indexOf(b)), 'pattyGreenhouse');
    if (moment.someoneLeft) due.push('moreSurvivors');
  }
  return due.filter((id) => !seen.includes(id));
}

/**
 * La musica propia de la primera de estas secuencias que la tenga (`STORY_MUSIC`, T-049; una en silencio no cuenta), o null. Con lo que saldria al
 * vencer al jefe o al entrar al Invernadero, dice que pista preparar por adelantado.
 */
export function storyMusicOf(ids: readonly StoryId[]): MusicTrackId | null {
  for (const id of ids) {
    const track = STORY_MUSIC[id];
    if (track) return track;
  }
  return null;
}

/** Las viñetas que se ven de una secuencia: las que piden algo que aun nadie pide (el nombre sin T-033) se saltan. */
export function storySteps(id: StoryId, prompts: readonly StoryPrompt[]): readonly StoryStep[] {
  const steps = storyScript(id);
  return steps.filter((step) => !isSpoken(step) || !step.prompt || prompts.includes(step.prompt));
}

/** Las secuencias que ya vio, en el orden de la historia: las que se pueden volver a ver desde el Invernadero (Y-05). */
export function replayableStories(seen: readonly string[]): StoryId[] {
  return STORY_ORDER.filter((id) => seen.includes(id));
}

/** Lo que las viñetas pueden pedir al jugador: su nombre (T-033). */
export const STORY_PROMPTS: readonly StoryPrompt[] = ['name'];

/** La secuencia pregunta el nombre (la de Creeper, NJ-01). */
export function asksName(id: StoryId): boolean {
  return storyScript(id).some((step) => isSpoken(step) && step.prompt === 'name');
}

/**
 * El nombre que hay que ponerle al jugador al acabar (o saltar) una secuencia que lo pregunta, si aun no tiene: el apodo de
 * Boxer (NJ-02, NJ-03). Nunca queda un jugador sin nombre. Null si no hay que cambiar nada: ya tenia uno (lo escribio en la
 * viñeta o en Opciones) o la secuencia no lo pregunta.
 */
export function nameAfterStory(id: StoryId, name: string | null): string | null {
  return asksName(id) && name === null ? NICKNAME : null;
}

/**
 * Texto de una viñeta en el idioma de `t`. `name` es el nombre que eligio el jugador (T-033), el apodo de Boxer o null
 * (trato neutro: quien vio la historia antes de T-033 y aun no tiene nombre).
 */
export function stepText(t: Dictionary, story: StoryId, step: StoryStep, name: string | null): string {
  const outbreak = loreOutbreak(story);
  return outbreak ? t.story.lore[outbreak].line : scriptLine(t, story, step.id, name);
}

/** Texto del rotulo de un paso (`cardOf`) en el idioma de `t`, o null si no lleva. */
export function cardText(t: Dictionary, story: StoryId, step: StoryStep): string | null {
  const key = cardOf(step);
  return key === null ? null : scriptLine(t, story, key, null);
}

/** Una linea de `story.lines.<secuencia>`, con el nombre del jugador si la usa. */
function scriptLine(t: Dictionary, story: StoryId, key: string, name: string | null): string {
  const lines = t.story.lines[story as ScriptedStoryId] as Readonly<Record<string, string | ((name: string | null) => string)>>;
  const line = lines[key];
  return typeof line === 'function' ? line(name) : (line ?? '');
}

/** Titulo de una secuencia para volver a verla desde el Invernadero; las de cada jefe llevan su nombre (T-032). */
export function storyTitle(t: Dictionary, id: StoryId): string {
  const outbreak = loreOutbreak(id);
  if (!outbreak) return t.story.titles[id as ScriptedStoryId];
  return t.story.loreTitle(bossName(t, outbreak));
}
