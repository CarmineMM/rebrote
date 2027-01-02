/**
 * Los brotes y la preparacion de sus rondas (T-018, regla 2): `OUTBREAKS` y `ROUND_PREP`, y las puertas en el cesped (`DOORS`).
 *
 * Los brotes y sus rondas (T-018, regla 2): la preparacion de cada ronda (`ROUND_PREP`) y el guion de cada brote (`OUTBREAKS`),
 * que junta las rondas de cada uno (`creeperRounds.ts`, `elkClonerRounds.ts`, `brainRounds.ts`, `morrisRounds.ts`,
 * `michelangeloRounds.ts`, `melissaRounds.ts`, `chernobylRounds.ts`, `codeRedRounds.ts`,
 * `nimdaRounds.ts`, `sasserRounds.ts`, `blasterRounds.ts`, `slammerRounds.ts`), y el saldo minimo desde el brote 6 (`STARTING_BALANCE_FLOOR`).
 */
import type { OutbreakScript } from '../../core/outbreaks';
import { BLASTER_ROUNDS } from './blasterRounds';
import { BRAIN_ROUNDS } from './brainRounds';
import { CHERNOBYL_ROUNDS } from './chernobylRounds';
import { CODE_RED_ROUNDS } from './codeRedRounds';
import { CREEPER_ROUNDS } from './creeperRounds';
import { ELK_CLONER_ROUNDS } from './elkClonerRounds';
import { BRAIN } from './bosses';
import { OVERLOAD } from './enemies';
import { MELISSA_ROUNDS } from './melissaRounds';
import { MICHELANGELO_ROUNDS } from './michelangeloRounds';
import { MORRIS_ROUNDS } from './morrisRounds';
import { NIMDA_ROUNDS } from './nimdaRounds';
import { SASSER_ROUNDS } from './sasserRounds';
import { SLAMMER_ROUNDS } from './slammerRounds';

/**
 * Preparacion antes de cada ronda (T-007), tambien antes de la 1: se puede sembrar, infundir, fusionar y subir
 * de nivel, y el goteo sigue. El jugador puede adelantar el ataque con un boton. PROVISIONAL.
 */
export const ROUND_PREP = {
  durationMs: 20_000,
} as const;

/** Puertas en el cesped (T-093): lo que se adelantan a su primera tropa al abrirse de par en par. Cuantas y donde, en el guion. */
export const DOORS = {
  openLeadMs: 1_000,
} as const;

/**
 * El reinicio (T-100): lo que dura la cuenta de Sasser (RE-04, Carmine, 23 dic 2026; una luz de su lomo por segundo), lo que se adelanta el
 * apagon al cero (asi se levantan con todo a oscuras; no cambia nada de la partida) y la mecha de la mina que tiene encima a quien se levanta. Menos que el primer mordisco de un Capper (450 ms): si no, la rompe antes de que estalle. A que
 * horas cuenta, en el guion (`RoundScript.reboots`). PROVISIONAL.
 */
export const REBOOT = {
  countMs: 8_000,
  darkMs: 400,
  mineFuseMs: 300,
} as const;

/**
 * Saldo inicial minimo (T-063, B6-03; Carmine, 13 dic 2026): desde el brote `from` (el 6, Melissa), ningun brote empieza con
 * menos de `coins`. Un test lo vigila (`belowStartingFloor` en `src/game/core/outbreaks.ts`).
 */
export const STARTING_BALANCE_FLOOR = {
  from: 'melissa',
  coins: 700,
} as const;

/**
 * Brotes (T-018, ADR-0015), en orden: cada uno es una campana que acaba en su jefe ("Brote 1: Creeper"), con su guion de
 * rondas (`rounds`, como el de arriba) y el saldo con el que se empieza (`startingBalance`). Lo que desbloquearon los
 * brotes anteriores llega desbloqueado desde la ronda 1 (B-01), asi que las rondas de un brote nuevo solo desbloquean lo
 * suyo. Entre brotes no pasa nada de la partida: tablero vacio y su saldo inicial (B-02). Anadir un brote es anadirlo
 * aqui, con su nombre en `OutbreakId` (`src/game/core/outbreaks.ts`), los avisos de sus rondas en `round.notices` de
 * `src/i18n/` y lo que cuenta Boxer de su jefe en `story.lore` (T-032); si trae algo que desbloquear, con su tour (regla 9
 * de `CLAUDE.md`) y con quien lo presenta (`presenter`: Patty desde el brote 2, VT-03).
 */
export const OUTBREAKS: readonly OutbreakScript[] = [
  {
    id: 'creeper',
    boss: 'creeper',
    startingBalance: 250,
    rounds: CREEPER_ROUNDS,
    // Lo del brote 1 lo da Boxer (T-032, VT-02).
    presenter: 'boxer',
    // T-047 (R9-05): la ronda 1 da el doble de semillas, para compensar la ronda de repaso que se quito.
    openingBonus: 100,
    // T-082 (B6-02): al pasar de 9 rondas a 6, la primera victoria suma 18 puntos al % de cada recompensa (unas 135
    // semillas): da de media lo mismo que antes (unas 1080 con 3 corazones). Al repetir, nada. PROVISIONAL.
    victoryBonus: { first: 18, replay: 0 },
    // T-082 (B6-03): ninguna tropa que sale al azar pasa del nivel 3 (el 5 de antes de 0.31.5); la escolta de Creeper va en el 5.
    troopLevelCap: 3,
    // T-068: perder contra Creeper no regala nada: aun no hay Invernadero en el que gastar las semillas.
    defeatGifts: [],
  },
  {
    id: 'elkCloner',
    // T-026: Elk Cloner, el Poeta. Hasta entonces el brote estaba en preparacion (T-024, `boss: null`).
    boss: 'elkCloner',
    // T-086: 150 mas (eran 300) al quitarle una ronda: llega al jefe con menos goteo. Primero fueron 50; Carmine lo subio a
    // 150 el 17 dic 2026. PROVISIONAL.
    startingBalance: 450,
    rounds: ELK_CLONER_ROUNDS,
    // Lo nuevo desde el brote 2 lo crea Patty (T-032, VT-03).
    presenter: 'patty',
  },
  {
    id: 'brain',
    // T-039: Brain, el Cerebro. Desde T-037 el brote estaba en preparacion (`boss: null`).
    boss: 'brain',
    // ES-04: como el brote 2 (T-086: 450, eran 300). PROVISIONAL.
    startingBalance: 450,
    rounds: BRAIN_ROUNDS,
    // Boxer echa una mano la primera vez que Brain se para a morder (Carmine, 17 dic 2026).
    boxerHelp: { when: 'brainBite', coins: BRAIN.boxerHelp.coins },
    // Patty no crea nada nuevo: avisa de que el escudo ya se puede infundir (ES-01, `unlock.featureLines` de src/i18n/).
    presenter: 'patty',
  },
  {
    id: 'morris',
    // T-042: Morris, el Imparable. Desde T-041 el brote estaba en preparacion (`boss: null`).
    boss: 'morris',
    // Decidido el 23 nov 2026: el doble que el brote 3. En la historia, lo deja preparado Patty.
    startingBalance: 600,
    rounds: MORRIS_ROUNDS,
    // No trae nada nuevo (decidido): si algo lo presentara, seria Patty, como en los brotes 2 y 3.
    presenter: 'patty',
    // Sus tropas son las de los brotes 1 a 3, con el color de Morris (T-041).
    recruits: true,
    // Su rasgo (T-042): la sobrecarga, desde la ronda 1 (MR-02).
    overload: { fullAt: OVERLOAD.fullAt },
    // T-052 (PM-01): el jefe para farmear. Vencerlo suma 45 puntos al % de cada recompensa la primera vez y 50 al repetir.
    victoryBonus: { first: 45, replay: 50 },
  },
  {
    id: 'michelangelo',
    // T-056: Michelangelo, el Paciente. Desde T-053 el brote estaba en preparacion (`boss: null`).
    boss: 'michelangelo',
    // B5-03 (9 dic 2026): como el brote 4. PROVISIONAL.
    startingBalance: 600,
    rounds: MICHELANGELO_ROUNDS,
    // No trae nada nuevo: si algo lo presentara, seria Patty, como en los brotes 2 a 4.
    presenter: 'patty',
    // Sus tropas son las de los virus de arranque (brotes 2 y 3), con el color de Michelangelo (B5-01).
    recruits: true,
    // T-066 (14 dic 2026): un jefe muy dificil. Perder la pelea final regala 500 semillas la primera vez y 800 la segunda
    // (los 800, solo si aun no se le ha vencido: T-072).
    defeatGifts: [500, 800],
  },
  {
    id: 'melissa',
    // T-065: Melissa, la Mensajera (estuvo en preparacion, `boss: null`, desde T-063).
    boss: 'melissa',
    // B6-03 (Carmine, 13 dic 2026): 700, y desde aqui ningun brote empieza con menos. Sin explicarlo en la historia.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: MELISSA_ROUNDS,
    // Lo que trae son artilugios (la ballesta, T-064), y los fabrica Ada (T-062, IN-04).
    presenter: 'ada',
    // Sus tropas son la familia del correo (B6-01): los Copycat, el Minstrel y el Skipper, con el color de Melissa.
    recruits: true,
    // T-072 (15 dic 2026): tambien dificil, con la regla de Michelangelo: 500 semillas la primera derrota y 800 la segunda
    // (los 800, solo si aun no se le ha vencido).
    defeatGifts: [500, 800],
  },
  {
    id: 'chernobyl',
    // T-080: Chernobyl, el Fundidor (estuvo en preparacion, `boss: null`, desde T-078).
    boss: 'chernobyl',
    // B7-03 (Carmine, 16 dic 2026): como el brote 6, el saldo minimo.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: CHERNOBYL_ROUNDS,
    // B7-06 (Carmine, 16 dic 2026): no desbloquea nada, pero su tropa nueva, el Brick (T-079), pide la ballesta de Ada.
    presenter: 'ada',
    // Sus tropas son los tres Copycat y el Skipper (B7-01), con el color de Chernobyl.
    recruits: true,
  },
  {
    id: 'codeRed',
    // T-089: Code Red, la Marea Roja (estuvo en preparacion, `boss: null`, desde T-087).
    boss: 'codeRed',
    // Como los brotes 6 y 7, el saldo minimo.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: CODE_RED_ROUNDS,
    // No trae nada que sembrar, montar ni investigar: si algo lo presentara, seria Patty.
    presenter: 'patty',
    // Sus tropas son el gusano, el acorazado y el Brick, con el color de Code Red (CR-04).
    recruits: true,
    // Vuelve la sobrecarga, con su umbral (CR-03, Carmine, 23 dic 2026): con los 24 de Morris, quien llega con nivel base 5
    // casi nunca la ve encendida. PROVISIONAL.
    overload: { fullAt: 14 },
    // Lo nuevo del brote (T-088, IE-01, Carmine, 23 dic 2026): el hielo no frena a nadie, desde la ronda 1.
    immuneTo: ['slow'],
  },
  {
    id: 'nimda',
    // T-094: Nimda, el de las Mil Puertas (estuvo en preparacion, `boss: null`, desde T-092).
    boss: 'nimda',
    // NI-11 (Carmine, 23 dic 2026): como Michelangelo y Melissa, mas que los 300 de siempre las dos primeras derrotas.
    defeatGifts: [500, 800],
    // Como los brotes 6 a 8, el saldo minimo.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: NIMDA_ROUNDS,
    // No trae nada que sembrar ni montar (Carmine, 23 dic 2026): si algo lo presentara, seria Patty.
    presenter: 'patty',
    // Sus tropas son las doce de los brotes 1 a 7, con el color de Nimda: es su despedida.
    recruits: true,
  },
  {
    id: 'sasser',
    // T-101: Sasser, el Reinicio (estuvo en preparacion, `boss: null`, desde T-099).
    boss: 'sasser',
    // SS-02 (Carmine, 23 dic 2026): como los brotes 6 a 9, el saldo minimo.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: SASSER_ROUNDS,
    // SS-04 (Carmine, 23 dic 2026): no trae nada que sembrar, pero la ciudad es metal y enchufes, lo de Ada.
    presenter: 'ada',
    // Sin `recruits` (SS-05): Capper, Lid y Sprayer son suyas y van con su color, y el Brick, con el de siempre.
  },
  {
    id: 'blaster',
    // T-110: Blaster, el Francotirador (estuvo en preparacion, `boss: null`, desde T-109).
    boss: 'blaster',
    // BL-03 (Carmine, 26 dic 2026): como los brotes 6 a 10, el saldo minimo.
    startingBalance: STARTING_BALANCE_FLOOR.coins,
    rounds: BLASTER_ROUNDS,
    // BL-04 (Carmine, 26 dic 2026): como en el 10, Ada. No trae nada que sembrar.
    presenter: 'ada',
    // Sin `recruits`: las tropas de la ciudad van con su color, sin tinte.
  },
  {
    id: 'slammer',
    // T-123: Slammer, el Relampago (estuvo en preparacion, `boss: null`, desde T-121).
    boss: 'slammer',
    // SM-05 (Carmine, 31 dic 2026): con los 700 de los demas no da tiempo a sembrar y a comprar las piezas (spec 18). PROVISIONAL.
    startingBalance: 2_000,
    rounds: SLAMMER_ROUNDS,
    // El paraguas lo hace Ada; la antiaerea de la ronda 1 es una planta y la presenta Patty (lo dice su ronda).
    presenter: 'ada',
    // Sus tropas son el gusano, el acorazado, el Copycat, el Skipper y el Brick, con el color de Slammer (SM-02).
    recruits: true,
    // Boxer regala 200 nada mas empezar (Carmine, 28 dic 2026), en todas las partidas, tambien al rejugarlo (SM-15).
    boxerHelp: { when: 'start', coins: 200 },
    // Hasta vencerlo (T-122; SM-09, PZ-01 a PZ-06, Carmine, 28 dic 2026): la dionea y el paraguas puestos, la traca prestada y el Tirachinas en el
    // taller de Ada. La secuencia es la retirada de la derrota obligada: se apunta en el corte (DO-03).
    // La derrota obligada (T-124; SL-06 a SL-09, Carmine, 23 dic 2026): llega en la ronda 3, a los 15 s, y se corta a los 25 s o a las 6 plantas.
    trial: {
      after: 'slammerRetreat',
      locked: ['antiair', 'umbrella'],
      lent: ['firecracker'],
      barred: ['slingshot'],
      ambush: { round: 2, atMs: 15_000, lane: 2, lastsMs: 25_000, maxCrushed: 6 },
    },
  },
];
