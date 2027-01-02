/**
 * Que suena con cada cosa que pasa (T-014, ADR-0013), sin Phaser ni Web Audio: la escena le pasa los eventos de un paso
 * y reproduce lo que devuelve. Aqui se decide tambien lo que no suena, para que no sature (S-06).
 *
 * Con test. Funciones: `combatCues`, `roundCues`, `doorSlams`, `rebootTicks`, `rebootRage`, `mineTicks`, `grenadeTicks`, `brickSteps`, `chernobylSteps`, `meltCrackles`, `throttleCues`,
 * `actionCue` (lo que hace el jugador) y `actionBonusCue` (lo que cura o impulsa, T-105).
 */
import { BRICK_STEPS, CHERNOBYL_STEPS, MELT_CRACKLE, THROTTLE_HUM, type SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import { isBoss, isShield, type BulletEffect, type CombatEvent, type Enemy, type EnemyKind } from '../core/combat';
import { shieldsSeeds } from '../core/cover';
import type { MatchState } from '../core/match';
import { isMilestoneLevel, type ElementType } from '../core/plants';
import type { DoorFightEvent } from '../core/doorFight';
import type { Door } from '../core/doors';
import { isDark, rebootLights, type Reboot } from '../core/reboot';
import { fightsByRebooting, isRebootEnraged } from '../core/rebootFight';
import type { RoundEvent } from '../core/rounds';
import { meltDps, smelts } from '../core/smelter';
import { sleeperOf } from '../core/statue';
import type { Throttle } from '../core/throttle';
import { hasTide } from '../core/tide';
import { isRoofCue, roofCues } from './cuesBlaster';
import { jetCue } from './cuesAntiair';
import { payloadCue } from './cuesFlyers';
import { mountCue } from './cuesMounts';
import { diveCue } from './cuesSlammer';
import { podCues } from './cuesSlingshot';
import { isPowerMilestone, type PowerId } from '../core/powers';
import type { PlayerAction } from '../EventBus';
import type { CharacterId } from '../view/characters/design';
import type { CinematicBeat, Transition } from '../view/cinematic/shots';
import { panAt } from './voices';

export { wingBeats } from './cuesFlyers';

/** Lo que se rompe a madera que se parte: el muro y los artilugios (T-064, T-111). */
const WOODEN: ReadonlySet<string | undefined> = new Set(['wall', 'crossbow', 'slingshot']);

/** Lo que suena de cada tropa de la ciudad (T-098, CT-02, y Spotter, T-108) en vez de lo de siempre. */
interface CitySfx {
  readonly bite?: SfxId;
  /** Una semilla sin elemento que le da. */
  readonly hit?: SfxId;
  readonly shot?: SfxId;
  /** Su disparo, al dar. */
  readonly splash?: SfxId;
  readonly fall: SfxId;
}

const CITY_SFX: Partial<Record<EnemyKind, CitySfx>> = {
  capper: { bite: 'capperBite', fall: 'capperFall' },
  lid: { bite: 'lidBite', hit: 'lidHit', fall: 'lidFall' },
  sprayer: { shot: 'sprayerShot', splash: 'sprayerHit', fall: 'sprayerFall' },
  spotter: { fall: 'spotterFall' },
  dropper: { fall: 'dropperFall' },
};

const citySfx = (kind: EnemyKind | undefined): CitySfx | undefined => (kind ? CITY_SFX[kind] : undefined);

/** Un sonido que pedir: el efecto y de donde viene en el tablero (paneo estereo, de -1 a 1). */
export interface SfxCue {
  readonly id: SfxId;
  readonly pan: number;
}

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });
const centered = (id: SfxId): SfxCue => ({ id, pan: 0 });

/** El disparo y el impacto suenan segun lo que deja la semilla: la de escudo (T-024) dispara como una normal. */
type SeedSound = 'none' | BulletEffect['element'];
const SHOT_OF: Record<SeedSound, SfxId> = { none: 'shot', fire: 'shotFire', ice: 'shotIce' };
const HIT_OF: Record<SeedSound, SfxId> = { none: 'hit', fire: 'hitFire', ice: 'hitIce' };
const INFUSE_OF: Record<ElementType, SfxId> = { fire: 'infuseFire', ice: 'infuseIce', shield: 'infuseShield' };
/** Usar cada poder (T-021): recolocar, lanzar la granada y poner el muro de hielo; los ingenios (T-081), echar a rodar la rueda, tirar los abrojos y encender la traca (T-120). */
const POWER_OF: Record<PowerId, SfxId> = { relocate: 'relocate', grenade: 'grenadeThrow', iceWall: 'iceWallRise', gearWheel: 'wheelRoll', caltrops: 'caltropsDrop', firecracker: 'firecrackerLight', fullThrottle: 'throttleStart' };

/**
 * Lo que suena con los eventos de un paso del combate. `before` es el estado de antes del paso: ahi siguen las balas que
 * impactaron y los enemigos que cayeron.
 * - Una planta de N canones dispara N balas a la vez: suena un solo disparo, el del canon de arriba.
 * - Fuego y hielo suenan distinto al disparar y al impactar; la semilla que da a un acorazado suena a metal.
 * - Los enemigos que caen en una explosion de mina no suenan aparte: suena la explosion.
 * - Si cae un jefe, suena su derrota (la de Creeper o la de Elk Cloner) y no la de los que caen con el.
 * - Un mordisco o un escupitajo que da a un escudo (muro o disparadora con escudo, T-024) suena a madera, y el muro que se
 *   rompe, a madera que se parte.
 * - El juglar (T-025) toma aire y suelta su verso; el verso suena bajito en cada planta o mina que cruza y, en el escudo
 *   que lo para, a madera. Un copion que deja su copia suena a copiarse. El acorazado copion suena a metal, como el otro.
 * - Elk Cloner (T-026) toma aire y suelta sus versos como el juglar; el aviso del poema entero suena al empezar (una
 *   nota que se hincha) y el poema, al soltarlo (un acorde grande), desde donde esta.
 * - La granada del poder (T-021) suena al caer y al explotar; los que caen en su explosion no suenan aparte. Lo que da al
 *   muro de hielo suena a cristal (no a madera, como el escudo), el bloque que se rompe estalla y el que se derrite chapotea.
 * - La sobrecarga (T-042) suena al encenderse (una alarma) y al apagarse (un respiro); cae Morris, su derrota.
 * - La estatua dormida de Michelangelo (T-056): la semilla que le da suena a piedra (como en un acorazado) y, cuando se vacia y
 *   vuelve llena, un destello desde donde esta (la moneda que suelta suena al cobrarla, como la de un enemigo). Despierta, cae
 *   como un jefe: su derrota. Si al vaciarse la tumba antes de la ronda final (T-061), el mismo destello, y los que caen con
 *   ella no suenan aparte, como con un jefe: luego suena la ronda superada (`roundCues`).
 * - Melissa (T-065): su escudo que se vacia suena a sobre que se rasga, y su derrota, a lluvia de cartas. En la pelea a saltos
 *   (ML-10), un zumbido al avisar del salto, otro que sube al despegar y el golpe blando al posarse.
 * - La ballesta de Ada (T-064) suena a cuerda al disparar. Su virote da un golpe seco al primero que toca y, a los que
 *   atraviesa despues, uno flojo que se escalona (`boltPierce`): cuatro de golpe no suenan como cuatro virotes. La ballesta
 *   que se rompe a mordiscos suena a madera que se parte, como el muro.
 * - El Tirachinas (T-111) suena al soltar la vaina y al reventar (`podCues`); los que caen en su zona no suenan aparte.
 * - El Brick (T-079): la semilla que para su escudo suena a chapa, sea del elemento que sea, y al caer suena su escudo de
 *   bruces. Sus pisadas, aparte (`brickSteps`).
 * - Las tropas de la ciudad (T-098) suenan a su objeto (`CITY_SFX`): la chapa de Capper, la tapa de Lid (que tambien suena a
 *   hierro al darle una semilla normal, como un acorazado) y el surtidor de Sprayer, al disparar, al dar y al caer.
 * - Spotter (T-108): su farola sube mientras apunta (el aviso) y dispara, las dos desde donde esta; el golpe, desde la casilla
 *   donde acaba el disparo, a luz en una planta y a madera o a cristal en un escudo. Si falla, solo se oye el disparo.
 * - La inmunidad (T-088): la primera semilla o mina de hielo que resiste cada enemigo suena a hielo que rebota y se parte.
 * - Chernobyl (T-080): un siseo de metal al rojo al empezar a fundir y el crujido con siseo de enfriarse de la casilla que
 *   queda fundida (lo que se perdia en ella suena aparte, con su `plantDestroyed`), desde su columna; el yunque al forjar un
 *   Brick de su guardia, el rugido del horno al enfurecerse y su derrota, desde donde esta. Sus pisadas y el crepitar
 *   mientras funde, aparte (`chernobylSteps`, `meltCrackles`).
 * - Chernobyl mas duro (T-085): enfurecido escupe metal fundido con un blorp y un siseo, desde donde esta; la casilla en la
 *   que cae cruje como la que funde al entrar (y lo que se perdia suena aparte, con su `plantDestroyed`). Al ponerse al rojo
 *   vivo vuelve a rugir su horno, salvo que ya ruja porque se enfurece en el mismo paso o que caiga.
 */
export function combatCues(events: readonly CombatEvent[], before: MatchState): SfxCue[] {
  const cues: SfxCue[] = [];
  const sownKind = (cell: { lane: number; col: number }) => before.plants[cell.lane]?.[cell.col]?.kind;
  /** Lo que suena al dar a lo sembrado: cristal en el hielo (T-021), madera en un escudo (T-024) o lo de siempre. */
  const hitOn = (cell: { lane: number; col: number }, otherwise: SfxId): SfxId =>
    sownKind(cell) === 'ice' ? 'iceHit' : isShield(before.plants[cell.lane]?.[cell.col]) ? 'wallHit' : otherwise;
  const bulletElement = new Map<number, BulletEffect['element'] | null>();
  for (const bullet of before.bullets) bulletElement.set(bullet.id, bullet.effect?.element ?? null);
  for (const event of events) if (event.type === 'shot') bulletElement.set(event.bullet.id, event.bullet.effect?.element ?? null);
  const enemies = new Map(before.enemies.map((enemy) => [enemy.id, enemy]));
  const blasted = new Set(events.flatMap((event) => (event.type === 'mineExploded' || event.type === 'grenadeExploded' || event.type === 'firecrackerBurst' || event.type === 'firecrackerSparks' ? event.enemyIds : event.type === 'podBurst' ? event.hits.map((hit) => hit.enemyId) : [])));
  /** Cae un jefe o se tumba la estatua (T-061): los que caen con el no suenan aparte. */
  const bossDown = events.some((event) => (event.type === 'enemyKilled' && isBoss(event.kind)) || (event.type === 'statueRefilled' && event.toppled));

  for (const event of events) {
    switch (event.type) {
      case 'shot':
        if (event.cannon === 0) cues.push(at(SHOT_OF[event.bullet.effect?.element ?? 'none'], event.cell.col + 0.5));
        break;
      case 'boltShot':
        cues.push(at('crossbowShot', event.cell.col + 0.5));
        break;
      case 'boltHit':
        cues.push(at(event.order === 0 ? 'boltHit' : 'boltPierce', event.at.x));
        break;
      case 'podLaunched':
      case 'podBurst':
        cues.push(...podCues(event));
        break;
      case 'jetShot':
      case 'jetHit':
        cues.push(jetCue(event));
        break;
      case 'hit': {
        const element = bulletElement.get(event.bulletId) ?? null;
        const kind = enemies.get(event.enemyId)?.kind;
        // La estatua de Michelangelo (T-056) es marmol: suena duro, como un acorazado.
        const armored = kind === 'armored' || kind === 'copycatArmored' || kind === 'lurkerArmored' || kind === 'michelangelo';
        const metal = armored ? 'hitArmor' : citySfx(kind)?.hit;
        cues.push(at(event.shielded ? 'brickBlock' : (element === null && metal) || HIT_OF[element ?? 'none'], event.at.x));
        break;
      }
      case 'resisted':
        cues.push(at('resist', event.at.x));
        break;
      case 'bite':
        cues.push(at(hitOn(event.cell, citySfx(enemies.get(event.enemyId)?.kind)?.bite ?? 'bite'), event.cell.col + 0.5));
        break;
      case 'spat':
        cues.push(at(citySfx(event.spit.by)?.shot ?? 'spit', event.spit.x));
        break;
      case 'spitHit':
        cues.push(at(hitOn(event.cell, citySfx(before.spits.find((spit) => spit.id === event.spitId)?.by)?.splash ?? 'spitHit'), event.cell.col + 0.5));
        break;
      case 'aimed':
        cues.push(at('spotterAim', enemies.get(event.enemyId)?.x ?? BOARD.columns));
        break;
      case 'sniped':
        cues.push(at('spotterShot', enemies.get(event.enemyId)?.x ?? BOARD.columns));
        if (event.hit) cues.push(at(hitOn(event.cell, 'spotterHit'), event.cell.col + 0.5));
        break;
      case 'payloadDropped':
      case 'payloadLanded':
        // La que para un paraguas (T-119) ya suena con su `mountHit`.
        if (event.type === 'payloadDropped' || !event.sheltered) cues.push(payloadCue(event, (cell) => hitOn(cell, 'dropperHit')));
        break;
      case 'diveWarned':
      case 'dived':
      case 'diveDowned':
      case 'diveRose':
        cues.push(...diveCue(event));
        break;
      case 'plantDestroyed': {
        const kind = sownKind(event.cell);
        cues.push(at(WOODEN.has(kind) ? 'wallBreak' : kind === 'ice' ? 'iceBreak' : 'plantDestroyed', event.cell.col + 0.5));
        break;
      }
      case 'grenadeLanded':
        cues.push(at('grenadeLand', event.cell.col + 0.5));
        break;
      case 'grenadeExploded':
        cues.push(at('grenadeBoom', event.cell.col + 0.5));
        break;
      case 'iceMelted':
        cues.push(at('iceMelt', event.cell.col + 0.5));
        break;
      // Los ingenios de Ada (T-081): la rueda dentada pega con un golpe de madera y metal, y los abrojos crujen al pisarlos.
      case 'wheelHit':
        cues.push(at('wheelHit', event.at.x));
        break;
      case 'caltropsStepped':
        cues.push(at('caltropsStep', event.cell.col + 0.5));
        break;
      // La traca (T-120): revienta arriba y cae en chispas, den o no a alguien. Lo que se espanta no suena aparte.
      case 'firecrackerBurst':
      case 'firecrackerSparks':
        cues.push(at(event.type, event.cell.col + 0.5));
        break;
      case 'enemyKilled':
        if (event.kind === 'creeper') cues.push(at('creeperDefeated', event.at.x));
        else if (event.kind === 'elkCloner') cues.push(at('elkClonerDefeated', event.at.x));
        else if (event.kind === 'brain') cues.push(at('brainDefeated', event.at.x));
        else if (event.kind === 'morris') cues.push(at('morrisDefeated', event.at.x));
        else if (event.kind === 'michelangelo') cues.push(at('michelangeloDefeated', event.at.x));
        else if (event.kind === 'melissa') cues.push(at('melissaDefeated', event.at.x));
        else if (event.kind === 'chernobyl') cues.push(at('chernobylDefeated', event.at.x));
        else if (event.kind === 'codeRed') cues.push(at('codeRedDefeated', event.at.x));
        else if (event.kind === 'nimda') cues.push(at('nimdaDefeated', event.at.x));
        else if (event.kind === 'sasser') cues.push(at('sasserDefeated', event.at.x));
        else if (event.kind === 'blaster') cues.push(at('blasterDefeated', event.at.x));
        else if (event.kind === 'slammer') cues.push(at('slammerDefeated', event.at.x));
        else if (!bossDown && !blasted.has(event.enemyId)) cues.push(at(shieldsSeeds(event.kind) ? 'brickFall' : (citySfx(event.kind)?.fall ?? 'enemyKilled'), event.at.x));
        break;
      case 'enemyEscaped':
        cues.push(at('enemyEscaped', 0));
        break;
      case 'mineExploded':
        cues.push(at(event.element === 'fire' ? 'fireExplosion' : 'iceExplosion', event.cell.col + 0.5));
        break;
      case 'verseWarned':
        cues.push(at('minstrelInhale', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'sang':
        cues.push(at('verse', event.verse.x));
        break;
      case 'verseHit':
        cues.push(at(event.blocked ? hitOn(event.cell, 'wallHit') : 'verseHit', event.cell.col + 0.5));
        break;
      case 'cloned':
        if (!bossDown) cues.push(at('clone', event.clone.x));
        break;
      case 'poemWarned':
        cues.push(at('poemWarn', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'poemRecited':
        cues.push(at('poem', event.verses[0]?.x ?? BOARD.columns / 2));
        break;
      case 'jumpWarned':
        cues.push(at('creeperWarn', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'jumped':
        cues.push(at('creeperTakeoff', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'landed':
        cues.push(at('creeperLand', event.cell ? event.cell.col + 0.5 : (enemies.get(event.enemyId)?.x ?? BOARD.columns / 2)));
        break;
      // Tropas del brote 3 (T-038): el Skipper suena al saltar y un Lurker al descubrirse. Caer y volver a ocultarse, no.
      // Brain (T-039) salta con su muelle grave y suena tambien al caer; se descubre como ellos.
      case 'hopped':
        cues.push(at(enemies.get(event.enemyId)?.kind === 'brain' ? 'brainHop' : 'hop', event.from));
        break;
      case 'revealed':
        cues.push(at('reveal', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'hopLanded':
        if (enemies.get(event.enemyId)?.kind === 'brain') cues.push(at('brainLand', event.x));
        break;
      case 'concealed':
        break;
      // La sobrecarga (T-042): una alarma al encenderse y un respiro al apagarse, sin paneo (es de todo el tablero). Si cae el
      // jefe, se apaga con el y ya suena su derrota.
      // La retirada de Morris (T-051): suena al darse la vuelta, al meterse en la tierra y al salir, desde donde esta; al salir,
      // si recupera vida (RT-06), tambien su curacion.
      case 'retreatStarted':
        cues.push(at('morrisFlee', event.from));
        break;
      case 'burrowed':
        cues.push(at('morrisBurrow', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      case 'surfaced': {
        const x = enemies.get(event.enemyId)?.x ?? BOARD.columns / 2;
        cues.push(at('morrisSurface', x));
        if (event.healed > 0) cues.push(at('morrisHeal', x));
        break;
      }
      case 'statueRefilled':
        cues.push(at(enemies.get(event.enemyId)?.kind === 'melissa' ? 'melissaShield' : 'statueRefill', event.at.x));
        break;
      // La pelea a saltos de Melissa (T-065, ML-10): desde la casilla de la que sale y la que llega.
      case 'flightWarned':
        cues.push(at('melissaMark', event.from.col + 0.5));
        break;
      case 'flew':
        cues.push(at('melissaTakeoff', event.from.col + 0.5));
        break;
      case 'flightLanded':
        cues.push(at('melissaLand', event.cell.col + 0.5));
        break;
      case 'overloaded':
        if (event.active) cues.push(centered('overloadOn'));
        else if (!bossDown) cues.push(centered('overloadOff'));
        break;
      // Chernobyl (T-080): lo que funde y la casilla que deja fundida, desde su columna; forjar y enfurecerse, desde donde esta.
      case 'meltStarted':
        cues.push(at('chernobylMelt', event.cell.col + 0.5));
        break;
      case 'cellMolten':
        cues.push(at('chernobylSlag', event.cell.col + 0.5));
        break;
      case 'guardForged':
        cues.push(at('chernobylForge', enemies.get(event.enemyId)?.x ?? event.guard.x));
        break;
      case 'smelterEnraged':
        cues.push(at('chernobylRage', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      // Chernobyl mas duro (T-085): la gota que escupe, desde el; la casilla que funde al caer, desde su columna.
      case 'spitThrown':
        cues.push(at('chernobylSpit', enemies.get(event.enemyId)?.x ?? event.cell.col + 0.5));
        break;
      case 'mountHit':
        cues.push(mountCue(event));
        break;
      case 'spitLanded':
        if (!event.sheltered) cues.push(at('chernobylSlag', event.cell.col + 0.5));
        break;
      // Al rojo vivo, su horno otra vez; no si ya ruge porque se enfurece en el mismo paso, ni si cae (suena su derrota).
      case 'smelterRushing': {
        const roaring = events.some((other) => other.type === 'smelterEnraged');
        if (!bossDown && !roaring) cues.push(at('chernobylRage', enemies.get(event.enemyId)?.x ?? BOARD.columns / 2));
        break;
      }
      // La mina armada suena con su cuenta atras (`mineTicks`); lo que se apaga o sale del tablero, no suena.
      case 'flewOff':
      case 'mineArmed':
      case 'bulletGone':
      case 'boltGone':
      case 'spitGone':
      case 'verseGone':
        break;
    }
  }
  return cues;
}

/** Lo que suena con cada momento de la pelea de Nimda (T-094). Las puertas que se mueven no suenan aparte: van con el portazo. */
const DOOR_FIGHT_SFX = {
  doorKnocked: 'nimdaKnock',
  bossPeeked: 'nimdaPeek',
  bossSlipped: 'nimdaSlip',
  doorSlammed: 'nimdaSlam',
  bossAfoot: 'nimdaAfoot',
} as const satisfies Partial<Record<DoorFightEvent['type'], SfxId>>;

const isDoorFightCue = (event: RoundEvent): event is Extract<DoorFightEvent, { type: keyof typeof DOOR_FIGHT_SFX }> => event.type in DOOR_FIGHT_SFX;

/**
 * Lo que suena con las rondas: el inicio del ataque, la ronda superada y cada gusano que suelta Morris (T-042). Tras la
 * ultima ronda del brote (`rounds` son las suyas, T-018) suena la victoria, que la pone la escena con su celebracion. El grito
 * de Creeper suena con su bocadillo.
 *
 * La estatua de Michelangelo (T-056), desde su casilla: el crujido de la casilla que se agrieta al empezar la preparacion
 * (MI-06), el golpe al caer en ella al empezar el ataque (y, si aplasto algo, lo que suena al romperse: la planta, el muro o
 * el hielo, MI-08) y el retumbo al despertar (MI-05). `before`, el estado de antes del paso de la ronda: con el se sabe que
 * aplasto y donde despierta; sin el, lo aplastado suena a planta y el despertar sale sin paneo.
 *
 * Melissa (T-065), en su brote (lo dice `before`): un zumbido al marcar su sombra, su golpe blando al posarse y, al soltar el
 * escudo, el del escudo que se vacia. Su corneta (ML-08) suena con su grito, `mail`, entera aunque el juego vaya mas deprisa.
 *
 * Code Red (T-089), desde donde esta: el gorgoteo del aviso, la ola que sube o el agua que se va, el chapoteo de cada oleada y su
 * rugido. La primera oleada de una pleamar sale con ella: suena solo la ola grande.
 * Las puertas en el cesped (T-093), cada una desde su columna: los dos toques de la marca, abrirse, salir alguien y el portazo. Que se
 * levanten va con la llamada del ataque, que ya suena.
 * La pelea de Nimda en ellas (T-094): llama antes de asomarse, se asoma, se va a otra, pierde una (el portazo, y no el de siempre) y sale a
 * pie. Que las demas se muevan ya va con el portazo.
 * La de Sasser (T-101), desde donde esta: enciende las luces para contar y, si se lo cancelan, el golpe seco. En las rondas de antes, donde
 * solo se asoma, la cuenta suena con sus tics.
 * La de Blaster en las azoteas (T-110), en `cuesBlaster.ts`.
 */
export function roundCues(events: readonly RoundEvent[], rounds: number, before?: MatchState): SfxCue[] {
  const cues: SfxCue[] = [];
  const melissa = before !== undefined && sleeperOf(before.outbreak) === 'melissa';
  const turned = events.some((event) => event.type === 'tideTurned');
  const from = (id: SfxId, who: (kind: EnemyKind) => boolean): SfxCue => at(id, before?.enemies.find((enemy) => who(enemy.kind))?.x ?? BOARD.columns);
  const tideAt = (id: SfxId): SfxCue => from(id, hasTide);
  for (const event of events) {
    if (event.type === 'attackStarted') cues.push(centered('attackStarted'));
    else if (event.type === 'roundCleared' && event.index + 1 < rounds) cues.push(centered('roundCleared'));
    // Morris suelta un gusano (T-042, MR-07): un plop por el lado de los agujeros, de donde sale.
    else if (event.type === 'brooded') cues.push(at('morrisBrood', BOARD.columns));
    else if (event.type === 'landingMarked') cues.push(at(melissa ? 'melissaMark' : 'statueMark', event.cell.col + 0.5));
    else if (event.type === 'shout' && event.shout === 'mail') {
      const boss = before?.enemies.find((enemy) => enemy.kind === 'melissa');
      cues.push(boss ? at('melissaHorn', boss.x) : centered('melissaHorn'));
    } else if (event.type === 'statueLanded') {
      const x = event.to.col + 0.5;
      cues.push(at(melissa ? 'melissaLand' : 'statueLand', x));
      if (event.bounced) cues.push(mountCue(event.bounced));
      if (event.crushed) {
        const kind = before?.plants[event.crushed.lane]?.[event.crushed.col]?.kind;
        cues.push(at(WOODEN.has(kind) ? 'wallBreak' : kind === 'ice' ? 'iceBreak' : 'plantDestroyed', event.crushed.col + 0.5));
      }
    } else if (event.type === 'tideWarned') cues.push(tideAt('tideWarn'));
    else if (event.type === 'tideTurned') cues.push(tideAt(event.stage === 'high' ? 'tideRise' : 'tideFall'));
    else if (event.type === 'tideWave') {
      if (!turned) cues.push(tideAt('tideWave'));
    } else if (event.type === 'tideEnraged') cues.push(tideAt('codeRedRage'));
    else if (event.type === 'doorsMarked' || event.type === 'doorsOpened' || event.type === 'doorsClosed') {
      const id = event.type === 'doorsMarked' ? 'doorMark' : event.type === 'doorsOpened' ? 'doorOpen' : 'doorClose';
      for (const cell of event.cells) cues.push(at(id, cell.col + 0.5));
    } else if (event.type === 'doorUsed') cues.push(at('doorUse', event.cell.col + 0.5));
    else if (isRoofCue(event)) cues.push(...roofCues(event, before));
    else if (isDoorFightCue(event)) cues.push(at(DOOR_FIGHT_SFX[event.type], event.cell.col + 0.5));
    // El reinicio (T-100): cada uno se levanta desde su columna; la cuenta y el apagon salen del estado (`rebootTicks`).
    else if (event.type === 'rebooted') event.risen.forEach(({ enemy }) => cues.push(at('rebootRise', enemy.x)));
    else if (event.type === 'rebootStarted') {
      if (before?.round.rebootFight) cues.push(from('sasserCount', fightsByRebooting));
    } else if (event.type === 'rebootCancelled') cues.push(from('sasserCancel', fightsByRebooting));
    else if (event.type === 'statueWoke') {
      const statue = before?.enemies.find((enemy) => enemy.id === event.enemyId);
      const id = melissa ? 'melissaShield' : 'statueWake';
      cues.push(statue ? at(id, statue.x) : centered(id));
    }
  }
  return cues;
}

/**
 * El portazo de una puerta que se cierra a mitad de ronda porque le recolocaron una planta encima (T-093, PU-05). Sale del estado: es la
 * misma puerta, antes abierta y ahora cerrada. Las del final de la ronda ya se van con `doorsClosed`.
 */
export function doorSlams(before: readonly Door[], after: readonly Door[]): SfxCue[] {
  return after.filter((door) => door.stage === 'shut' && before.some((was) => was.lane === door.lane && was.stage === 'open')).map((door) => at('doorClose', door.col + 0.5));
}

/**
 * La cuenta de Sasser (T-100), por la derecha: un tic al empezar y otro con cada farolillo que se apaga, y la luz que se va justo antes del
 * cero, si hay alguien que levantar. Sale del estado, como lo que se ve. En su pelea (T-101) suena desde donde esta, `x`.
 */
export function rebootTicks(before: Reboot | null, after: Reboot | null, x: number = BOARD.columns): SfxCue[] {
  const cues: SfxCue[] = [];
  if (after && (!before || rebootLights(before) > rebootLights(after))) cues.push(at('rebootTick', x));
  if (isDark(after) && !isDark(before)) cues.push(centered('rebootDark'));
  return cues;
}

/** Sasser se enfurece (T-101): desde ahora cuenta mas seguido. Sale del estado: `before` es el del paso anterior, o null si acaba de verse. */
export function rebootRage(before: Enemy | null, after: Enemy | null): SfxCue[] {
  return before && after && !isRebootEnraged(before) && isRebootEnraged(after) ? [at('sasserRage', after.x)] : [];
}

/**
 * Tic de la cuenta atras de las minas: uno al armarse (cuando sale el "2") y otro cada vez que baja el numero. Sale del
 * estado, como el numero que se pinta: con la pausa no cuenta, asi que tampoco suena, y sigue al reanudar.
 */
export function mineTicks(before: MatchState, after: MatchState): SfxCue[] {
  const cues: SfxCue[] = [];
  after.plants.forEach((lane, laneIndex) =>
    lane.forEach((sown, col) => {
      if (sown?.kind !== 'mine' || sown.fuseMs === null) return;
      const previous = before.plants[laneIndex]?.[col];
      const was = previous?.kind === 'mine' ? previous.fuseMs : null;
      const shown = Math.ceil(sown.fuseMs / 1000);
      if (shown > 0 && (was === null || Math.ceil(was / 1000) > shown)) cues.push(at('mineTick', col + 0.5));
    }),
  );
  return cues;
}

/**
 * Pisadas del Brick (T-079): una cada vez que llega a la siguiente de las `BRICK_STEPS.perCell` de cada casilla, con su
 * desfase para que dos no pisen a la vez (el mismo que pinta su vista, `brickView.ts`). Sale del estado: parado (muerde) o
 * en pausa no pisa.
 */
export function brickSteps(before: MatchState, after: MatchState): SfxCue[] {
  const was = new Map(before.enemies.map((enemy) => [enemy.id, enemy.x]));
  const step = (x: number, id: number) => Math.floor(x * BRICK_STEPS.perCell + ((id * 0.618) % 1));
  const cues: SfxCue[] = [];
  for (const enemy of after.enemies) {
    const from = was.get(enemy.id);
    if (!shieldsSeeds(enemy.kind) || from === undefined || enemy.attackMs !== null) continue;
    if (step(from, enemy.id) !== step(enemy.x, enemy.id)) cues.push(at('brickStep', enemy.x));
  }
  return cues;
}

/**
 * Pisadas de Chernobyl (T-080), como las del Brick: una cada vez que llega a la siguiente de las `CHERNOBYL_STEPS.perCell` de
 * cada casilla, con el mismo desfase por id que pinta su vista. Sale del estado: parado (fundiendo) o en pausa no pisa.
 */
export function chernobylSteps(before: MatchState, after: MatchState): SfxCue[] {
  const was = new Map(before.enemies.map((enemy) => [enemy.id, enemy.x]));
  const step = (x: number, id: number) => Math.floor(x * CHERNOBYL_STEPS.perCell + ((id * 0.618) % 1));
  const cues: SfxCue[] = [];
  for (const enemy of after.enemies) {
    const from = was.get(enemy.id);
    if (!smelts(enemy.kind) || from === undefined) continue;
    if (step(from, enemy.id) !== step(enemy.x, enemy.id)) cues.push(at('chernobylStep', enemy.x));
  }
  return cues;
}

/**
 * Crepitar de lo que funde Chernobyl (T-080): uno cada `MELT_CRACKLE.everyMs` de fundir, contado por la vida que pierde lo que
 * tiene delante (baja a `meltDps`), desde su columna. Sale del estado, como el tic de la mina: con la pausa no funde, asi que
 * tampoco crepita. Solo si ya lo fundia antes del paso (al empezar suena el siseo, `chernobylMelt`) y sigue en pie despues
 * (si cae, suena su `plantDestroyed`).
 */
export function meltCrackles(before: MatchState, after: MatchState): SfxCue[] {
  const chunk = (meltDps() * MELT_CRACKLE.everyMs) / 1000;
  const was = new Map(before.enemies.map((enemy) => [enemy.id, enemy.smelter?.melting ?? null]));
  const cues: SfxCue[] = [];
  for (const enemy of after.enemies) {
    const cell = enemy.smelter?.melting;
    const previous = was.get(enemy.id);
    if (!cell || !previous || previous.lane !== cell.lane || previous.col !== cell.col) continue;
    const from = before.plants[cell.lane]?.[cell.col];
    const to = after.plants[cell.lane]?.[cell.col];
    if (!from || !to || to.hp <= 0) continue;
    if (Math.floor(from.hp / chunk) > Math.floor(to.hp / chunk)) cues.push(at('chernobylCrackle', cell.col + 0.5));
  }
  return cues;
}

/**
 * Lo que suena mientras dura A toda marcha (T-106): su ronroneo, uno cada `THROTTLE_HUM.everyMs` de su tiempo (cada uno
 * empieza antes de que se apague el anterior, y suena seguido), y al acabarse, el motor que se para. Sale del estado: en la
 * preparacion y en pausa, que no gastan, se calla.
 */
export function throttleCues(before: MatchState, after: MatchState): SfxCue[] {
  const [was, now] = [before.throttle, after.throttle];
  if (!was) return [];
  const middle = BOARD.columns / 2;
  if (!now) return [at('throttleEnd', middle)];
  const hums = ({ ms, fullMs }: Throttle) => Math.ceil((fullMs - ms) / THROTTLE_HUM.everyMs);
  return hums(now) > hums(was) && now.ms > THROTTLE_HUM.quietMs ? [at('throttleHum', middle)] : [];
}

/**
 * Tic de la cuenta atras de la granada del poder (T-021), como el de las minas: uno al caer (cuando sale el "2") y otro cada
 * vez que baja el numero. Sale del estado: con la pausa no cuenta.
 */
export function grenadeTicks(before: MatchState, after: MatchState): SfxCue[] {
  const was = new Map(before.grenades.map((grenade) => [grenade.id, grenade]));
  const cues: SfxCue[] = [];
  for (const grenade of after.grenades) {
    if (grenade.flightMs > 0) continue;
    const previous = was.get(grenade.id);
    const shown = Math.ceil(grenade.fuseMs / 1000);
    const landed = !previous || previous.flightMs > 0;
    if (shown > 0 && (landed || Math.ceil(previous.fuseMs / 1000) > shown)) cues.push(at('mineTick', grenade.cell.col + 0.5));
  }
  return cues;
}

/**
 * Lo que suena cuando el jugador hace algo en el tablero: sembrar (o montar un artilugio, T-064), infundir, fusionar, subir
 * de nivel, arrancar (T-046), desmontar o usar un poder.
 */
export function actionCue(action: PlayerAction, x: number): SfxCue | null {
  switch (action.type) {
    case 'sow':
      return at(action.card === 'shield' ? 'sowWall' : action.card === 'crossbow' ? 'setUp' : action.card === 'slingshot' ? 'slingSetUp' : 'sow', x);
    case 'cover':
      return at('umbrellaOpen', x);
    case 'infuse':
      return at(INFUSE_OF[action.element], x);
    case 'fuse':
      return at('fuse', x);
    case 'uproot':
      return at('uproot', x);
    case 'dismantle':
      return at('dismantle', x);
    case 'levelUp':
      // Llegar a un nivel con premio (5, 10, 15 y 20) suena a premio: el mismo "¡ya lo tienes!" del aviso de desbloqueo.
      return at(isMilestoneLevel(action.level) ? 'unlock' : 'levelUp', x);
    case 'power':
      return at(POWER_OF[action.power], x);
    case 'pick':
    case 'powerPicked':
      return null;
  }
}

/**
 * Lo que suena ademas, un poco despues, si lo que hizo el jugador cura o impulsa (T-105): el brillo de la pasiva al fusionar o
 * infundir, o el aceleron de recolocar con nivel. Null si no.
 */
export function actionBonusCue(action: PlayerAction, x: number): SfxCue | null {
  if ((action.type === 'fuse' || action.type === 'infuse') && action.healed) return at('plantHeal', x);
  return action.type === 'power' && action.boosted ? at('plantBoost', x) : null;
}

/** Lo que hizo el jugador en la tienda (T-022): comprar un poder o subirlo a un nivel. */
export type ShopAction =
  | { readonly type: 'buy' }
  | { readonly type: 'upgrade'; readonly id: PowerId; readonly level: number }
  /** Subir el nivel base de la disparadora (T-023) al nivel `level`. */
  | { readonly type: 'baseLevel'; readonly level: number }
  /** Subir la antiaerea (T-118) al nivel `level`. */
  | { readonly type: 'antiair'; readonly level: number }
  /** Investigar algo en la mesa de Patty y Ada (T-083): siempre suena a desbloqueo. */
  | { readonly type: 'research' };

/**
 * Lo que suena en la tienda (T-022): comprar, un tintineo con ta-da; mejorar, un arpegio que sube; llegar a un nivel con
 * premio (5 y 10), el "¡ya lo tienes!" de los desbloqueos, como en las plantas. Subir el nivel base de la disparadora
 * (T-023) o el de la antiaerea (T-118) suena como mejorar un poder, y llegar a un nivel con premio de las plantas, como un desbloqueo. Lo que no se
 * pudo hacer no suena.
 */
export function shopCue(action: ShopAction): SfxCue {
  if (action.type === 'buy') return centered('purchase');
  if (action.type === 'research') return centered('unlock');
  if (action.type === 'baseLevel' || action.type === 'antiair') return centered(isMilestoneLevel(action.level) ? 'unlock' : 'powerUpgrade');
  return centered(isPowerMilestone(action.level) ? 'unlock' : 'powerUpgrade');
}

/**
 * Lo que suena al mejorar un artilugio en el Taller de Ada (T-073) hasta el paso `step` de `steps`: una llave que aprieta y
 * un arpegio (`workshopUpgrade`); el ultimo paso, "Al maximo", como un desbloqueo. No son niveles (EN-08): ningun otro paso
 * celebra un premio. Lo que no se pudo hacer no suena.
 */
export function workshopCue(step: number, steps: number): SfxCue {
  return centered(step >= steps ? 'unlock' : 'workshopUpgrade');
}

/** Lo que suena al fabricar un ingenio de Ada en su Taller (T-081): la llave y el arpegio de mejorar, que es su sitio. */
export function buildCue(): SfxCue {
  return centered('workshopUpgrade');
}

/** Lo que suena al ensenar los engranajes cobrados en la victoria (T-073): las ruedas que caen en la caja. Sin nada, callado. */
export function gearsCue(earned: number): SfxCue | null {
  return earned > 0 ? centered('gears') : null;
}

/**
 * Lo que hace el jugador en el Refugio (T-075), o lo que le pasa: llegan supervivientes, mueve a uno de oficio o a
 * descansar, recoge el cesto del semillero, amplia el sitio o monta un puesto; desde T-076, envia a alguien a otro
 * refugio; y desde T-077, recoge la caja del banco del taller.
 */
export type RefugeAction = 'arrive' | 'move' | 'collect' | 'collectBox' | 'room' | 'post' | 'farewell';

/**
 * Lo que suena en el Refugio (T-075): al llegar gente, pasos y una bienvenida; al moverla, un roce de ropa; al recoger el
 * cesto, las semillas en la bolsa; ampliar el sitio y montar un puesto, martillazos (los dos amplian el Refugio); enviar a
 * alguien a otro refugio, unos pasos que se alejan y una despedida alegre (T-076); recoger la caja del banco del taller,
 * los engranajes que tintinean en la mano (T-077). Lo que no se pudo hacer no suena.
 */
export function refugeCue(action: RefugeAction): SfxCue {
  const id: Record<RefugeAction, SfxId> = {
    arrive: 'survivorsArrive',
    move: 'survivorMove',
    collect: 'basketCollect',
    collectBox: 'boxCollect',
    room: 'refugeExpand',
    post: 'refugeExpand',
    farewell: 'survivorFarewell',
  };
  return centered(id[action]);
}

/**
 * Lo que suena en la victoria con lo encontrado fuera (T-076), en orden: si llega alguien al Refugio (encontrado o de los
 * que trae el brote), pasos y una bienvenida; si los exploradores encontraron algo, su hallazgo. Lo que no salio no suena:
 * la linea lo cuenta.
 */
export function findsCues(payout: { readonly survivors: { readonly found: number; readonly rescued: number } | null; readonly scouts: { readonly found: boolean } | null }): SfxCue[] {
  const cues: SfxCue[] = [];
  if (payout.survivors && payout.survivors.found + payout.survivors.rescued > 0) cues.push(centered('survivorFound'));
  if (payout.scouts?.found) cues.push(centered('scoutsFind'));
  return cues;
}

/**
 * Lo que suena cuando Patty o Ada asoman con el regalo de los recaderos del Refugio (T-077): unos pasos que llegan, la bolsa
 * de monedas y una nota alegre. Uno por regalo, al salir el bocadillo.
 */
export function runnersCue(): SfxCue {
  return centered('runnersGift');
}

/** Voz de cada personaje en las viñetas (T-031; la de Ada, T-062). */
const VOICE_OF: Record<CharacterId, SfxId> = { boxer: 'voiceBoxer', patty: 'voicePatty', ada: 'voiceAda' };

/** Cada cuantas letras suena la voz mientras sale el texto de una viñeta. */
export const VOICE_EVERY = 3;

/**
 * Lo que suena mientras sale el texto de una viñeta (T-031): al aparecer las letras de `from` a `to` (sin incluir `to`),
 * la voz de quien habla si entre ellas hay una que toca: una de cada `VOICE_EVERY`, contando solo letras y numeros
 * (espacios y signos van callados). Como mucho una por llamada, asi que un salto grande no suena como una rafaga.
 */
export function voiceCue(speaker: CharacterId, text: string, from: number, to: number): SfxCue | null {
  let letters = 0;
  const chars = Array.from(text);
  for (let i = 0; i < Math.min(to, chars.length); i++) {
    if (!/[\p{L}\p{N}]/u.test(chars[i])) continue;
    if (i >= from && letters % VOICE_EVERY === 0) return centered(VOICE_OF[speaker]);
    letters++;
  }
  return null;
}

/** Cada cuantas letras suena una tecla mientras sale la frase de un tour. */
export const KEY_EVERY = 2;

/**
 * Lo que suena mientras sale la frase de un tour: una tecla de teclado en vez de la voz de quien habla. Al aparecer las
 * letras de `from` a `to` (sin incluir `to`), suena si entre ellas hay una que toca: una de cada `KEY_EVERY`, contando
 * todo lo que se teclea menos los espacios en blanco. Como mucho una por llamada, como la voz.
 */
export function keystrokeCue(text: string, from: number, to: number): SfxCue | null {
  let keys = 0;
  const chars = Array.from(text);
  for (let i = 0; i < Math.min(to, chars.length); i++) {
    if (/\s/u.test(chars[i])) continue;
    if (i >= from && keys % KEY_EVERY === 0) return centered('keystroke');
    keys++;
  }
  return null;
}

/**
 * Lo que suena en cada momento de una cinematica (T-049): los suyos (pasar pagina, el fallo de la pantalla, los cables,
 * la impresora, el apagon y la puerta; en la torre vacia, T-096, los papeles, la tachadura y las luces; en el encargo, T-115,
 * el mechon que se apaga, las llaves y el puño) y, para lo que ya tiene sonido en el juego, el de siempre: el teclado de los tours, el salto de los bichos, sembrar, subir de nivel y el
 * disparo. La hoja a la que se da la vuelta suena a pasar pagina.
 */
export function cinematicCue(beat: CinematicBeat): SfxCue {
  return centered(CINEMATIC_SOUNDS[beat]);
}

const CINEMATIC_SOUNDS: Readonly<Record<CinematicBeat, SfxId>> = {
  type: 'keystroke',
  hop: 'hop',
  glitch: 'cineGlitch',
  charge: 'cineCharge',
  print: 'cinePrint',
  roll: 'hop',
  powerDown: 'cinePowerDown',
  door: 'cineDoor',
  sprout: 'sow',
  pop: 'levelUp',
  shot: 'shot',
  clink: 'cineClink',
  doorOpen: 'cineDoorOpen',
  stamp: 'cineStamp',
  papers: 'cinePapers',
  cross: 'cineCross',
  turn: 'cinePage',
  lights: 'cineLights',
  thread: 'cineThread',
  keys: 'cineKeys',
  fist: 'cineFist',
};

/** Al sacar las fotos que se enseñan en una viñeta (T-114): papel, el mismo que al pasar pagina. */
export function storyPropCue(): SfxCue {
  return centered('cinePage');
}

/** Al entrar en un plano: pasar pagina al cambiar de escena; entre planos de la misma escena, nada. */
export function cinematicTransitionCue(transition: Transition): SfxCue | null {
  return transition === 'page' ? centered('cinePage') : null;
}
