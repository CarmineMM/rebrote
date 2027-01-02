/**
 * Efectos de sonido (T-014, ADR-0013): cada efecto, su volumen y cuanto puede repetirse. El modulo de audio
 * (`src/game/audio/`) los reproduce; de donde sale cada archivo esta en `scripts/audio/manifest.ts` y en
 * `public/audio/LICENCIAS.md`. Los numeros de mezcla van aqui, no en `balance.ts`: no cambian el juego, solo como suena.
 */

/** Por donde suena: lo del jardin se calla con la pausa; lo de los menus no. */
export type SfxBus = 'world' | 'ui';

export type SfxId =
  // Plantas y lo que hace el jugador
  | 'sow'
  | 'shot'
  | 'shotFire'
  | 'shotIce'
  | 'infuseFire'
  | 'infuseIce'
  // Escudo (T-024): sembrar el muro, infundirlo, lo que le da y el muro que se rompe
  | 'sowWall'
  | 'infuseShield'
  | 'wallHit'
  | 'wallBreak'
  | 'fuse'
  | 'levelUp'
  // Arrancar una disparadora o un muro (T-046): tiron de tierra y la moneda que vuelve
  | 'uproot'
  // La ballesta de Ada (T-064): montarla (madera), su disparo (la cuerda), el virote que da al primero (golpe seco), el que
  // atraviesa a los siguientes (flojo y escalonado) y desmontarla (crujido de madera y la moneda que vuelve)
  | 'setUp'
  | 'crossbowShot'
  | 'boltHit'
  | 'boltPierce'
  | 'dismantle'
  // El Tirachinas (T-111): montarlo, la liana que se tensa (bajo: una vez por recarga), la que se suelta y la vaina que revienta
  | 'slingSetUp'
  | 'slingStretch'
  | 'slingRelease'
  | 'podBurst'
  // La antiaerea (T-118): el cepo que se cierra y suelta sus espinas, y las que dan en lo que vuela
  | 'thornShot'
  | 'thornHit'
  // El paraguas de Ada (T-119): se abre, para algo y se rompe
  | 'umbrellaOpen'
  | 'umbrellaHit'
  | 'umbrellaBreak'
  | 'plantDestroyed'
  | 'coin'
  // Combate
  | 'hit'
  | 'hitFire'
  | 'hitIce'
  | 'hitArmor'
  | 'bite'
  | 'spit'
  | 'spitHit'
  | 'enemyKilled'
  | 'enemyEscaped'
  // Minas
  | 'mineTick'
  | 'fireExplosion'
  | 'iceExplosion'
  // Creeper (T-008)
  | 'creeperWarn'
  | 'creeperTakeoff'
  | 'creeperLand'
  | 'creeperTalk'
  | 'creeperRage'
  | 'creeperDefeated'
  // Tropas del brote 2 (T-025): el juglar toma aire, suelta su verso y el verso da a lo sembrado; un copion deja su copia
  | 'minstrelInhale'
  | 'verse'
  | 'verseHit'
  | 'clone'
  // Tropas del brote 3 (T-038): el Skipper salta y un Lurker oculto se descubre
  | 'hop'
  | 'reveal'
  // El Brick (T-079): sus pisadas pesadas, la semilla que rebota en su escudo (chapa) y su caida con el escudo de bruces
  | 'brickStep'
  | 'brickBlock'
  | 'brickFall'
  // Las tropas de la ciudad (T-098): la chapa de Capper, la tapa de Lid y el surtidor de Sprayer
  | 'capperBite'
  | 'capperFall'
  | 'lidBite'
  | 'lidHit'
  | 'lidFall'
  | 'sprayerShot'
  | 'sprayerHit'
  | 'sprayerFall'
  // Spotter (T-108): su farola que se enciende y sube mientras apunta (el aviso), su disparo de luz, su golpe y su caida
  | 'spotterAim'
  | 'spotterShot'
  | 'spotterHit'
  | 'spotterFall'
  // Dropper (T-117): el aleteo mientras cruza, la carga que suelta (silba al caer: es el aviso), su golpe y ella al caer (T-118)
  | 'dropperWings'
  | 'dropperDrop'
  | 'dropperHit'
  | 'dropperFall'
  // La inmunidad (T-088): el hielo que se parte contra una tropa a la que no frena
  | 'resist'
  // Elk Cloner (T-026): su voz en el bocadillo, el aviso del poema entero, el poema y su derrota
  | 'elkClonerTalk'
  | 'poemWarn'
  | 'poem'
  | 'elkClonerDefeated'
  // Brain (T-039): su voz en el bocadillo, su salto de muelle, su aterrizaje y su derrota
  | 'brainTalk'
  | 'brainHop'
  | 'brainLand'
  | 'brainDefeated'
  // Morris (T-042): su voz en el bocadillo, un gusano que se le suelta y su derrota; la sobrecarga que se enciende y se apaga
  | 'morrisTalk'
  | 'morrisBrood'
  | 'morrisDefeated'
  | 'overloadOn'
  | 'overloadOff'
  // Su retirada (T-051): se da la vuelta para irse, se mete bajo tierra y sale en otro carril
  | 'morrisFlee'
  | 'morrisBurrow'
  | 'morrisSurface'
  | 'morrisHeal'
  // Michelangelo (T-056): su voz en el bocadillo; la estatua que agrieta la casilla a la que saltara, la que cae en ella, la
  // que se vacia y vuelve llena, la que despierta, y su derrota
  | 'michelangeloTalk'
  | 'statueMark'
  | 'statueLand'
  | 'statueRefill'
  | 'statueWake'
  | 'michelangeloDefeated'
  // Melissa (T-065): su voz en el bocadillo; la corneta del envio masivo, su sombra en la casilla a la que volara, posarse, el
  // escudo que se vacia, despegar en la pelea y su derrota
  | 'melissaTalk'
  | 'melissaHorn'
  | 'melissaMark'
  | 'melissaLand'
  | 'melissaShield'
  | 'melissaTakeoff'
  | 'melissaDefeated'
  // Chernobyl, el Fundidor (T-080): su pisada de hierro, el siseo al empezar a fundir y el crepitar mientras funde, la casilla
  // que queda fundida, el yunque al forjar un Brick de su guardia, el rugido del horno al enfurecerse, su voz y su derrota
  | 'chernobylStep'
  | 'chernobylMelt'
  | 'chernobylCrackle'
  | 'chernobylSlag'
  | 'chernobylForge'
  | 'chernobylRage'
  | 'chernobylTalk'
  | 'chernobylDefeated'
  // Chernobyl mas duro (T-085): la gota de metal fundido que escupe enfurecido (la casilla que funde al caer suena como la que
  // funde al entrar, `chernobylSlag`, y al ponerse al rojo vivo vuelve a rugir su horno, `chernobylRage`)
  | 'chernobylSpit'
  // Code Red, la Marea Roja (T-089): el aviso de que la marea va a cambiar, la pleamar y la bajamar, cada oleada que saca, el
  // rugido de la marea al enfurecerse, su voz de burbujas y su derrota
  | 'tideWarn'
  | 'tideRise'
  | 'tideFall'
  | 'tideWave'
  | 'codeRedRage'
  | 'codeRedTalk'
  | 'codeRedDefeated'
  // Las puertas en el cesped de Nimda (T-093): la marca de la preparacion, abrirse de par en par, salir alguien y cerrarse
  | 'doorMark'
  | 'doorOpen'
  | 'doorUse'
  | 'doorClose'
  // Nimda, el de las Mil Puertas (T-094): llama desde dentro, se asoma, se va a otra puerta, la pierde para siempre (el portazo y las
  // dos tablas), sale a pie, habla y cae
  // El reinicio (T-100): cada segundo de la cuenta, el apagon y levantarse.
  | 'rebootTick'
  | 'rebootDark'
  | 'rebootRise'
  // Sasser, el Reinicio (T-101): se planta y enciende sus luces, le cancelan la cuenta (el golpe seco), se enfurece, habla y cae
  | 'sasserCount'
  | 'sasserCancel'
  | 'sasserRage'
  | 'sasserTalk'
  | 'blasterGlint'
  | 'blasterAim'
  | 'blasterShot'
  | 'blasterNap'
  | 'blasterRage'
  | 'blasterTalk'
  | 'blasterDefeated'
  // Slammer, el Relampago (T-123): cae en picado (el aviso), aplasta, golpea o falla, rebota, se levanta, cruza el cielo, se enfurece, habla y cae
  | 'slammerDive'
  | 'slammerCrush'
  | 'slammerHit'
  | 'slammerBounce'
  | 'slammerRise'
  | 'slammerPass'
  | 'slammerRage'
  | 'slammerTalk'
  | 'slammerDefeated'
  | 'sasserDefeated'
  | 'nimdaKnock'
  | 'nimdaPeek'
  | 'nimdaSlip'
  | 'nimdaSlam'
  | 'nimdaAfoot'
  | 'nimdaTalk'
  | 'nimdaDefeated'
  // Poderes (T-021): recolocar; la granada que se lanza, cae y explota; el muro de hielo que brota, lo que le da, el bloque
  // que se rompe y el que se derrite
  | 'relocate'
  // Lo que curan las pasivas al fusionar o infundir y el impulso de recolocar (T-105)
  | 'plantHeal'
  | 'plantBoost'
  // A toda marcha (T-106): al usarla, su ronroneo mientras dura y al acabarse
  | 'throttleStart'
  | 'throttleHum'
  | 'throttleEnd'
  | 'grenadeThrow'
  | 'grenadeLand'
  | 'grenadeBoom'
  | 'iceWallRise'
  | 'iceHit'
  | 'iceBreak'
  | 'iceMelt'
  // Ingenios de Ada (T-081): la rueda dentada que se echa a rodar y pasa por encima de un enemigo; los abrojos que se tiran y
  // que alguien pisa
  | 'wheelRoll'
  | 'wheelHit'
  | 'caltropsDrop'
  | 'caltropsStep'
  // La traca (T-120): se enciende y sube, revienta arriba y sus chispas llegan al suelo
  | 'firecrackerLight'
  | 'firecrackerBurst'
  | 'firecrackerSparks'
  // Tienda (T-022): comprar un poder y mejorarlo
  | 'purchase'
  | 'powerUpgrade'
  // Taller de Ada (T-073): cobrar engranajes en la victoria y mejorar un artilugio
  | 'gears'
  | 'workshopUpgrade'
  // El Tirachinas en la mesa de investigacion (T-113): la tela que cae y mejorar la horquilla o la liana
  | 'clothFall'
  | 'forkUpgrade'
  | 'vineUpgrade'
  // Refugio (T-075): llegan supervivientes, mover a uno de oficio, recoger el cesto y ampliar (el sitio o un puesto)
  | 'survivorsArrive'
  | 'survivorMove'
  | 'basketCollect'
  | 'refugeExpand'
  // Lo de fuera (T-076): encontrar a un superviviente, el hallazgo de los exploradores y enviar a alguien a otro refugio
  | 'survivorFound'
  | 'scoutsFind'
  | 'survivorFarewell'
  // El banco del taller y los recaderos (T-077): recoger la caja de engranajes y el regalo de monedas durante el brote
  | 'boxCollect'
  | 'runnersGift'
  // Rondas y partida
  | 'attackStarted'
  | 'roundCleared'
  | 'unlock'
  | 'defeat'
  | 'retreat'
  | 'victory'
  // Viñetas de la historia (T-031)
  | 'voiceBoxer'
  | 'voicePatty'
  // Ada (T-062): la inventora
  | 'voiceAda'
  // Tours (T-013): el teclado que suena mientras sale la frase del bocadillo
  | 'keystroke'
  // Cinematica de la rebelion (T-049): pasar pagina, la pantalla que falla, los cables que se encienden, la impresora,
  // el apagon y la puerta del refugio
  | 'cinePage'
  | 'cineGlitch'
  | 'cineCharge'
  | 'cinePrint'
  | 'cinePowerDown'
  | 'cineDoor'
  // Cinematica de la salida del refugio (T-057): una maceta que cae en la carretilla, la puerta que se abre y el rotulo
  | 'cineClink'
  | 'cineDoorOpen'
  | 'cineStamp'
  // Cinematica de la torre vacia (T-096): los papeles que salen volando, la tachadura del plano y las luces de la ciudad
  | 'cinePapers'
  | 'cineCross'
  | 'cineLights'
  // Cinematica del encargo (T-115): el mechon que se apaga, las llaves, el puño que las encierra y el zumbido de fondo
  | 'cineThread'
  | 'cineKeys'
  | 'cineFist'
  | 'cineHum'
  // Menus
  | 'button';

export interface SfxSpec {
  readonly bus: SfxBus;
  /** Volumen propio, de 0 a 1, antes del volumen de efectos del jugador. Los archivos ya vienen igualados (ADR-0013). */
  readonly volume: number;
  /** Cuantos pueden sonar a la vez. Si ya suenan todos, el nuevo no suena (nunca se corta uno que suena). */
  readonly maxVoices: number;
  /** Separacion minima entre dos arranques, en ms. */
  readonly minGapMs: number;
  /**
   * Cuantos mas pueden sonar escalonados (cada uno `minGapMs` despues del anterior) si se piden a la vez: diez plantas
   * que disparan en el mismo instante suenan como una rafaga corta de unas pocas voces, no como diez iguales (T-014).
   * Lo que llega cuando ya no cabe, no suena. Con 0, el que llega antes de la separacion minima no suena.
   */
  readonly burst: number;
  /** Variacion de tono al azar en cada repeticion, en semitonos hacia arriba o hacia abajo. */
  readonly pitchJitter: number;
  /** Archivos distintos del mismo efecto (`<id>-1`, `<id>-2`...): cada vez suena uno, sin repetir el ultimo. */
  readonly variants: number;
}

const world = (volume: number, maxVoices: number, minGapMs: number, pitchJitter: number, variants = 1, burst = 2): SfxSpec => ({
  bus: 'world',
  volume,
  maxVoices,
  minGapMs,
  burst,
  pitchJitter,
  variants,
});

/** Los de los menus no se escalonan: un clic que llega dos veces (etiqueta y casilla) suena una. */
const ui = (volume: number, maxVoices = 1, minGapMs = 0): SfxSpec => ({ bus: 'ui', volume, maxVoices, minGapMs, burst: 0, pitchJitter: 0, variants: 1 });

/**
 * Voz de un personaje en las viñetas (T-031): suena con el juego en pausa detras (va por el canal de los menus), corta,
 * de una en una y con algo de variacion de tono para que parezca que habla.
 */
const voice = (volume: number): SfxSpec => ({ bus: 'ui', volume, maxVoices: 1, minGapMs: 70, burst: 0, pitchJitter: 1.5, variants: 1 });

/**
 * Tecla del teclado mientras sale la frase de un tour: muy baja, como de fondo, y con un poco de variacion de tono para que
 * no suene a metralleta. Va por el canal de los menus (el tour para el juego) y de una en una.
 */
const keys = (volume: number): SfxSpec => ({ bus: 'ui', volume, maxVoices: 2, minGapMs: 55, burst: 0, pitchJitter: 1, variants: 3 });

/**
 * Lo que mas se repite (disparos e impactos) va bajo, corto y con pocas voces; lo que pasa de vez en cuando (explosiones,
 * Creeper, rondas) va mas alto. El enemigo eliminado suena mas bajo que el disparo (S-06).
 */
export const SFX: Readonly<Record<SfxId, SfxSpec>> = {
  sow: world(0.7, 2, 60, 1),
  shot: world(0.34, 4, 45, 1.2),
  shotFire: world(0.36, 4, 45, 1.2),
  shotIce: world(0.32, 4, 45, 1.2),
  infuseFire: world(0.75, 2, 80, 0.5),
  infuseIce: world(0.7, 2, 80, 0.5),
  sowWall: world(0.75, 2, 60, 1),
  infuseShield: world(0.75, 2, 80, 0.5),
  wallHit: world(0.4, 2, 120, 1, 3),
  wallBreak: world(0.7, 2, 120, 0.8),
  fuse: world(0.8, 2, 0, 0),
  levelUp: world(0.7, 2, 0, 0),
  uproot: world(0.75, 2, 0, 0.4),
  setUp: world(0.75, 2, 60, 0.6),
  crossbowShot: world(0.45, 3, 60, 1),
  boltHit: world(0.42, 3, 60, 1.2),
  // Los que atraviesa (T-064): flojos y escalonados, para que cuatro de golpe no suenen como cuatro virotes enteros.
  boltPierce: world(0.2, 3, 70, 1.5, 1, 3),
  dismantle: world(0.75, 2, 0, 0.4),
  slingSetUp: world(0.75, 2, 60, 0.6),
  slingStretch: world(0.16, 2, 160, 1.4),
  slingRelease: world(0.38, 3, 70, 1.2),
  podBurst: world(0.46, 3, 70, 1.2, 3),
  // El tiro, uno por antiaerea cada 1,2 s: bajo y corto. El golpe, un poco mas, y la caida de Dropper por encima de los dos.
  thornShot: world(0.36, 3, 70, 1.4, 2),
  thornHit: world(0.42, 3, 70, 1.2, 2),
  // Abrirse, como montar un artilugio; parar, a la altura de la carga que da en una planta; romperse, por encima: hay que enterarse.
  umbrellaOpen: world(0.62, 2, 60, 0.6),
  umbrellaHit: world(0.52, 3, 80, 1.2, 2),
  umbrellaBreak: world(0.68, 2, 100, 0.8),
  plantDestroyed: world(0.6, 2, 120, 1),
  coin: world(0.7, 3, 50, 0.6),
  hit: world(0.3, 3, 50, 1.5, 3),
  hitFire: world(0.28, 3, 60, 1.5),
  hitIce: world(0.3, 3, 60, 1.5, 3),
  hitArmor: world(0.32, 2, 80, 1.5, 3),
  bite: world(0.45, 2, 120, 1, 3),
  spit: world(0.45, 2, 100, 1),
  spitHit: world(0.42, 2, 100, 1),
  enemyKilled: world(0.28, 2, 90, 1.5),
  enemyEscaped: world(0.75, 1, 200, 0, 1, 0),
  mineTick: world(0.55, 3, 0, 0),
  fireExplosion: world(0.85, 2, 80, 0.8),
  iceExplosion: world(0.8, 2, 80, 0.8),
  creeperWarn: world(0.6, 1, 0, 0),
  creeperTakeoff: world(0.65, 1, 0, 0),
  creeperLand: world(0.85, 1, 0, 0),
  creeperTalk: world(0.45, 1, 300, 0.5, 1, 0),
  creeperRage: world(0.8, 1, 0, 0),
  creeperDefeated: world(0.9, 1, 0, 0),
  // Un verso cruza varias plantas seguidas: su golpe va bajo, corto y con pocas voces.
  minstrelInhale: world(0.45, 2, 150, 0.8),
  verse: world(0.55, 2, 150, 1),
  verseHit: world(0.3, 3, 70, 1.5),
  clone: world(0.45, 2, 90, 1.2),
  // El Skipper salta cada poco: bajo, con pocas voces y con variacion de tono para que no canse.
  hop: world(0.3, 2, 110, 2),
  reveal: world(0.5, 2, 140, 1),
  // Las pisadas, bajas y de tres en tres archivos para que una columna de Bricks no suene a metronomo. El golpe en el escudo
  // se repite mucho (una fila de disparadoras): bajo, corto y con pocas voces, como el del acorazado.
  brickStep: world(0.42, 2, 180, 1.2, 3),
  brickBlock: world(0.3, 3, 70, 1.5, 3),
  brickFall: world(0.8, 2, 150, 0.6),
  // La Capper sale a decenas: como el gusano, bajo y con pocas voces.
  capperBite: world(0.42, 2, 120, 1, 3),
  capperFall: world(0.3, 2, 90, 1.5, 2),
  lidBite: world(0.45, 2, 120, 1, 3),
  lidHit: world(0.32, 2, 80, 1.5),
  lidFall: world(0.6, 2, 150, 0.8),
  sprayerShot: world(0.42, 2, 100, 1),
  sprayerHit: world(0.42, 2, 100, 1),
  sprayerFall: world(0.42, 2, 120, 1),
  // Apuntar es un aviso: se oye mas que los demas, sin variar apenas de tono, y con cinco a la vez suenan dos.
  spotterAim: world(0.5, 2, 180, 0.3, 1, 1),
  spotterShot: world(0.5, 2, 100, 0.8),
  spotterHit: world(0.42, 2, 100, 1),
  spotterFall: world(0.45, 2, 120, 1),
  // El aleteo no para mientras cruza: bajo y con dos voces. Soltar es un aviso: varia poco de tono, y con cinco a la vez suenan dos.
  dropperWings: world(0.2, 2, 160, 1.2, 2, 1),
  dropperDrop: world(0.42, 2, 180, 0.4, 1, 1),
  dropperHit: world(0.5, 3, 80, 1, 2),
  dropperFall: world(0.5, 2, 120, 1),
  // Una vez por enemigo, pero en una oleada llegan muchos juntos: una sola voz, sin rafaga y con medio segundo entre dos.
  resist: world(0.4, 1, 450, 1, 1, 0),
  elkClonerTalk: world(0.45, 1, 300, 0.5, 1, 0),
  poemWarn: world(0.7, 1, 0, 0),
  poem: world(0.85, 1, 0, 0),
  elkClonerDefeated: world(0.9, 1, 0, 0),
  brainTalk: world(0.45, 1, 300, 0.5, 1, 0),
  // Brain salta cada pocos segundos: algo mas fuerte que el Skipper, con poca variacion para que suene a el.
  brainHop: world(0.5, 1, 0, 0.6),
  brainLand: world(0.55, 1, 0, 0.5),
  brainDefeated: world(0.9, 1, 0, 0),
  morrisTalk: world(0.45, 1, 300, 0.5, 1, 0),
  // Suelta un gusano cada poco, y al final muy seguido: bajo, con pocas voces y con variacion de tono para que no canse.
  morrisBrood: world(0.32, 2, 150, 2),
  morrisDefeated: world(0.9, 1, 0, 0),
  // La sobrecarga avisa al encenderse (una alarma que sube) y al apagarse (un respiro que baja). Una sola voz cada una.
  overloadOn: world(0.7, 1, 1500, 0, 1, 0),
  overloadOff: world(0.55, 1, 1500, 0, 1, 0),
  // Su retirada (T-051): una vez por combate, cada uno una sola voz y sin apenas variacion, para que suene a el.
  morrisFlee: world(0.6, 1, 0, 0.4),
  morrisBurrow: world(0.7, 1, 0, 0.4),
  morrisSurface: world(0.75, 1, 0, 0.4),
  morrisHeal: world(0.6, 1, 0, 0.4),
  // Michelangelo (T-056): la estatua salta una vez por ronda (la marca al empezar la preparacion y el golpe al empezar el
  // ataque) y despierta una vez por brote: una sola voz cada uno, con poca variacion para que suene a ella. Se vacia mas a
  // menudo al principio: su destello va algo mas bajo y no se repite seguido.
  michelangeloTalk: world(0.45, 1, 300, 0.5, 1, 0),
  statueMark: world(0.55, 1, 0, 0.4),
  statueLand: world(0.9, 1, 0, 0.3),
  statueRefill: world(0.55, 1, 400, 0.5, 1, 0),
  statueWake: world(0.9, 1, 0, 0),
  michelangeloDefeated: world(0.9, 1, 0, 0),
  // Melissa (T-065): la corneta suena una vez por ronda, entera aunque el juego vaya a x2 (los efectos no siguen la velocidad):
  // una sola voz y sin variacion, para que suene siempre igual. Vuela una vez por ronda y, en la pelea, cada 12 s.
  melissaTalk: world(0.45, 1, 300, 0.5, 1, 0),
  melissaHorn: world(0.7, 1, 0, 0, 1, 0),
  melissaMark: world(0.5, 1, 0, 0.4),
  melissaLand: world(0.75, 1, 0, 0.3),
  melissaShield: world(0.55, 1, 400, 0.5, 1, 0),
  melissaTakeoff: world(0.6, 1, 0, 0.4),
  melissaDefeated: world(0.9, 1, 0, 0),
  // Chernobyl (T-080): pisa cada 1,3 s y crepita mientras funde, los dos bajos, de una voz y sin rafaga para que no tapen la pelea.
  // La pisada lleva tres archivos para que no suene a metronomo. La casilla fundida suena una vez por columna que anda; forja
  // cada pocos segundos; se enfurece una vez.
  chernobylStep: world(0.5, 1, 400, 0.8, 3, 0),
  chernobylMelt: world(0.55, 1, 300, 0.6),
  chernobylCrackle: world(0.22, 1, 500, 2, 1, 0),
  chernobylSlag: world(0.6, 2, 200, 0.5),
  chernobylForge: world(0.6, 1, 0, 0.4),
  chernobylRage: world(0.85, 1, 0, 0),
  chernobylTalk: world(0.45, 1, 300, 0.5, 1, 0),
  chernobylDefeated: world(0.9, 1, 0, 0),
  // Escupe una vez cada 9 s, solo enfurecido (T-085): de una voz, que se oiga por encima de la pelea.
  chernobylSpit: world(0.6, 1, 0, 0.6),
  // Code Red (T-089): la marea cambia cada 5 a 20 s y se tiene que oir; la oleada, cada 2 a 3,5 s, va baja y con algo de variacion.
  tideWarn: world(0.5, 1, 0, 0.3),
  tideRise: world(0.8, 1, 0, 0.3),
  tideFall: world(0.7, 1, 0, 0.3),
  tideWave: world(0.38, 1, 800, 1.2, 1, 0),
  codeRedRage: world(0.85, 1, 0, 0),
  codeRedTalk: world(0.45, 1, 300, 0.5, 1, 0),
  codeRedDefeated: world(0.9, 1, 0, 0),
  // Las puertas (T-093): hasta cinco a la vez, asi que pocas voces y escalonadas. Sale alguien por ellas hasta 25 veces por ronda:
  // bajo, corto y con variacion de tono.
  doorMark: world(0.55, 2, 130, 0.8),
  doorOpen: world(0.6, 2, 110, 0.8),
  doorUse: world(0.32, 2, 130, 1.5),
  doorClose: world(0.65, 2, 110, 0.8),
  // El reinicio (T-100): el tic suena ocho veces seguidas, hasta dos veces por ronda, entre disparos: bajo y siempre igual. El apagon, una
  // vez. Pueden levantarse muchas a la vez: tres voces escalonadas.
  rebootTick: world(0.5, 1, 300, 0.2, 1, 0),
  rebootDark: world(0.75, 1, 600, 0, 1, 0),
  rebootRise: world(0.5, 3, 90, 1.5),
  // Cancelar es el premio de la pelea: lo mas fuerte de Sasser. Encender las luces va con el primer tic, y no lo tapa.
  sasserCount: world(0.6, 1, 300, 0.4),
  sasserCancel: world(0.95, 1, 0, 0.3),
  sasserRage: world(0.75, 1, 0, 0),
  sasserTalk: world(0.45, 1, 300, 0.5, 1, 0),
  sasserDefeated: world(0.9, 1, 0, 0),
  // Blaster (T-110): dispara cada ocho segundos. Apuntar es el aviso y dormir, lo que hay que notar: los dos por encima del combate.
  blasterGlint: world(0.45, 1, 300, 0.4),
  blasterAim: world(0.65, 1, 300, 0.2, 1, 0),
  blasterShot: world(0.75, 1, 200, 0.4),
  blasterNap: world(0.7, 2, 140, 0.5),
  blasterRage: world(0.75, 1, 0, 0),
  blasterTalk: world(0.45, 1, 300, 0.5, 1, 0),
  blasterDefeated: world(0.9, 1, 0, 0),
  // Slammer (T-123): se lanza cada ocho segundos y medio, y sus copias, entre medias. El silbido es el aviso: se tiene que oir por encima de todo. El
  // rebote es el premio, lo mas fuerte de la pelea.
  slammerDive: world(0.75, 2, 120, 0.8, 1, 1),
  slammerCrush: world(0.85, 1, 120, 0.4),
  slammerHit: world(0.5, 2, 120, 0.8),
  slammerBounce: world(0.95, 1, 200, 0.4),
  slammerRise: world(0.4, 2, 160, 0.8, 1, 0),
  slammerPass: world(0.7, 1, 600, 0.3, 1, 0),
  slammerRage: world(0.75, 1, 0, 0),
  slammerTalk: world(0.45, 1, 300, 0.5, 1, 0),
  slammerDefeated: world(0.9, 1, 0, 0),
  // Nimda cambia de puerta cada diez segundos: el aviso se tiene que oir entre los disparos y el portazo es el premio, lo mas fuerte.
  nimdaKnock: world(0.65, 1, 300, 0.6),
  nimdaPeek: world(0.55, 1, 300, 0.6),
  nimdaSlip: world(0.45, 1, 300, 0.8),
  nimdaSlam: world(0.95, 1, 0, 0.3),
  nimdaAfoot: world(0.8, 1, 0, 0),
  nimdaTalk: world(0.42, 1, 300, 0.5),
  nimdaDefeated: world(0.9, 1, 0, 0),
  relocate: world(0.75, 1, 0, 0.5),
  plantHeal: world(0.55, 2, 60, 0.5),
  plantBoost: world(0.6, 1, 0, 0.4),
  throttleStart: world(0.7, 1, 0, 0),
  // Suena debajo de toda la pelea y seguido (cada uno pisa el final del anterior): muy bajo y sin variar el tono, para que no se noten las uniones.
  throttleHum: world(0.2, 2, 0, 0),
  throttleEnd: world(0.5, 1, 0, 0),
  grenadeThrow: world(0.6, 1, 0, 0.8),
  grenadeLand: world(0.6, 1, 0, 0.5),
  grenadeBoom: world(0.95, 1, 0, 0.5),
  iceWallRise: world(0.75, 1, 0, 0.3),
  iceHit: world(0.4, 2, 120, 1, 3),
  iceBreak: world(0.7, 2, 120, 0.8),
  iceMelt: world(0.45, 2, 120, 1),
  wheelRoll: world(0.7, 1, 0, 0.4),
  // La rueda da a toda una fila en un par de segundos: corto, con variantes y separado, para que no tape la pelea.
  wheelHit: world(0.4, 3, 80, 1, 3),
  caltropsDrop: world(0.65, 1, 0, 0.4),
  // Cada enemigo que empieza a pisarlos: flojo, que con una columna de tropas se repite mucho.
  caltropsStep: world(0.28, 2, 150, 1.2, 3),
  // Una traca por partida: se oye entera. El reventon, por debajo de la granada, que son petardos de papel.
  firecrackerLight: world(0.55, 1, 0, 0.3),
  firecrackerBurst: world(0.85, 1, 0, 0.4),
  firecrackerSparks: world(0.5, 1, 0, 0.4),
  attackStarted: world(0.55, 1, 0, 0),
  roundCleared: world(0.6, 1, 0, 0),
  unlock: ui(0.6),
  defeat: ui(0.7),
  // La derrota obligada (T-124): encima de la fiesta de Slammer y por debajo del grito de Boxer.
  retreat: ui(0.6),
  victory: ui(0.7),
  voiceBoxer: voice(0.4),
  voicePatty: voice(0.36),
  voiceAda: voice(0.36),
  keystroke: keys(0.16),
  // La cinematica para el juego: van por el canal de los menus, como las voces de las viñetas.
  cinePage: ui(0.6),
  cineGlitch: ui(0.5),
  cineCharge: ui(0.55),
  cinePrint: ui(0.45),
  cinePowerDown: ui(0.6),
  cineDoor: ui(0.7),
  cineClink: ui(0.45, 2, 120),
  cineDoorOpen: ui(0.7),
  cineStamp: ui(0.6),
  cinePapers: ui(0.6),
  cineCross: ui(0.6, 2, 120),
  cineLights: ui(0.5, 2, 200),
  cineThread: ui(0.55),
  cineKeys: ui(0.5),
  cineFist: ui(0.65),
  // Cada vuelta empieza antes de que acabe la anterior (`HUM`, `src/game/audio/cinematicHum.ts`): dos voces.
  cineHum: ui(0.3, 2, 1000),
  button: ui(0.45, 2, 40),
  purchase: ui(0.65, 1, 120),
  powerUpgrade: ui(0.6, 1, 120),
  gears: ui(0.6, 1, 200),
  workshopUpgrade: ui(0.6, 1, 120),
  // El Tirachinas en la mesa (T-113)
  clothFall: ui(0.75, 1, 500),
  forkUpgrade: ui(0.6, 1, 120),
  vineUpgrade: ui(0.6, 1, 120),
  survivorsArrive: ui(0.65, 1, 400),
  survivorMove: ui(0.5, 2, 60),
  basketCollect: ui(0.6, 1, 150),
  refugeExpand: ui(0.65, 1, 120),
  survivorFound: ui(0.65, 1, 400),
  scoutsFind: ui(0.6, 1, 300),
  survivorFarewell: ui(0.6, 1, 300),
  boxCollect: ui(0.6, 1, 150),
  runnersGift: ui(0.6, 1, 400),
};

export const SFX_IDS = Object.keys(SFX) as SfxId[];

/** Mezcla general. */
export const AUDIO = {
  /** Volumen de efectos al empezar, de 0 a 100 (Opciones y Ajustes). */
  defaultSfxVolume: 70,
  /**
   * Curva del control de volumen: ganancia = (valor / 100) ^ curva. Con 2, el control a la mitad suena a la cuarta parte
   * de la potencia, que el oido oye mas o menos como "la mitad".
   */
  volumeCurve: 2,
  /** Voces del jardin sonando a la vez como mucho, entre todos los efectos. */
  maxWorldVoices: 14,
  /** Variacion de volumen al azar en cada repeticion (fraccion, hacia arriba o hacia abajo). */
  volumeJitter: 0.1,
  /**
   * Lo que puede esperar un sonido a que su archivo acabe de decodificarse, en ms. Pasa con el primer clic del jugador,
   * que crea el contexto de audio: el aviso de la ronda 1 llega enseguida y si no esperase no sonaria.
   */
  lateMs: 300,
  /** Fundido al callar el jardin (pausa) o al cortar una voz al salir, en ms: sin chasquidos. */
  fadeMs: 40,
  /** Paneo estereo maximo, de 0 a 1: el carril de la izquierda suena algo a la izquierda y el de la derecha, a la derecha. */
  maxPan: 0.45,
  /** Ganancia antes del compresor: deja margen a la suma de voces. */
  masterGain: 1,
  /** Compresor al final de la mezcla: muchas voces juntas no saturan ni chasquean. */
  compressor: { thresholdDb: -16, kneeDb: 10, ratio: 4, attackMs: 3, releaseMs: 180 },
  /** Carpeta de los archivos, dentro de `public/`. */
  folder: 'audio/',
} as const;

/** Nombre de archivo (sin extension) de cada variante de un efecto. */
export function sfxFiles(id: SfxId): string[] {
  const { variants } = SFX[id];
  return variants === 1 ? [id] : Array.from({ length: variants }, (_, i) => `${id}-${i + 1}`);
}

/**
 * Pisadas del Brick (T-079) por casilla andada. Las cuenta `brickSteps` (`cues.ts`) para que suenen y su vista
 * (`brickView.ts`) para que el cuerpo caiga con cada una: a 0,08 casillas por segundo, una por segundo.
 */
export const BRICK_STEPS = { perCell: 12 } as const;

/** Zumbidos de Dropper (T-117) por casilla volada, los cuenta `wingBeats` (`cuesFlyers.ts`): a 0,7 casillas por segundo, uno cada 1,2 s. */
export const DROPPER_WINGS = { perCell: 1.2 } as const;

/**
 * Pisadas de Chernobyl (T-080) por casilla andada, como las del Brick: las cuenta `chernobylSteps` (`cues.ts`) y su vista, con
 * el mismo desfase, para que el cuerpo caiga con cada una. A 0,05 casillas por segundo, una cada 1,3 s.
 */
export const CHERNOBYL_STEPS = { perCell: 15 } as const;

/**
 * Crepitar de lo que funde Chernobyl (T-080): uno cada `everyMs` de fundir a su ritmo (`meltCrackles`, `cues.ts`), contado
 * por la vida que le quita a lo que tiene delante: si el hielo lo frena, crepita mas despacio. Al empezar suena el siseo de
 * fundir (`chernobylMelt`), no el crepitar.
 */
export const MELT_CRACKLE = { everyMs: 1600 } as const;

/**
 * Ronroneo de A toda marcha (T-106, `throttleCues`): uno cada `everyMs` de su tiempo. El sonido dura mas (unos 2,6 s, con sus
 * fundidos), asi que cada uno pisa el final del anterior y suena seguido. Con `quietMs` o menos por delante ya no empieza otro.
 */
export const THROTTLE_HUM = { everyMs: 2000, quietMs: 900 } as const;

/** Por donde va la recarga del Tirachinas (T-111, `slingCreaks`), de 0 a 1, cuando se oye la liana: al empezar a estirarse de verdad. */
export const SLING_CREAK_AT = 0.38;
