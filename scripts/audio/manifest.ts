/**
 * Fuente de cada efecto de sonido (`MANIFEST`, T-014) y de cada pista de musica (`MUSIC_MANIFEST`, T-015): de donde
 * sale, la elegida y sus alternativas. Lo lee `npm run audio` (con `sfxr.ts`, `build.ts` y `music.ts` de esta carpeta),
 * que fabrica los archivos de `public/audio/`.
 *
 * De donde sale cada efecto de sonido (T-014, S-01 y S-02). `npm run audio` lo lee y escribe los archivos:
 * - `pick` es el elegido: va a `public/audio/` (una entrada por variante, como dice `variants` en `SFX`).
 * - `alternatives` son otras opciones para oir en la pagina de prueba (`/tests/sonidos.html`, solo en desarrollo). Para
 *   cambiar el elegido, se mueve una alternativa a `pick` y se vuelve a pasar `npm run audio`.
 *
 * Una fuente es una capa o varias mezcladas. Las medidas de cada candidato (duracion, volumen, brillo y melodia) se
 * tomaron con ffmpeg el 20 nov 2026 para elegir sin oirlos; la ultima palabra es de Carmine, de oido.
 */
import type { MusicLicense, MusicTrackId } from '../../src/game/config/music.ts';
import type { SfxId } from '../../src/game/config/audio.ts';
import type { RecipeName } from './sfxr.ts';

/** Paquetes de Kenney (CC0), en `audio-lab/kenney/<paquete>.zip`. */
export const KENNEY_PACKS = {
  'interface-sounds': 'Interface Sounds',
  'impact-sounds': 'Impact Sounds',
  'rpg-audio': 'RPG Audio',
  'music-jingles': 'Music Jingles',
  'sci-fi-sounds': 'Sci-Fi Sounds',
  'digital-audio': 'Digital Audio',
} as const;

export type KenneyPack = keyof typeof KENNEY_PACKS;

interface LayerOptions {
  /** Ganancia de la capa en la mezcla, en dB. */
  readonly gainDb?: number;
  /** Retraso de la capa, en ms. */
  readonly delayMs?: number;
  /** Recorte: desde donde y cuanto, en ms. */
  readonly startMs?: number;
  readonly lengthMs?: number;
  /** Fundidos de la capa, en ms (al recortar un sonido largo, para que no acabe de golpe). */
  readonly fadeInMs?: number;
  readonly fadeOutMs?: number;
  /** Velocidad: mas de 1 sube el tono y lo acorta; menos de 1 lo baja y lo alarga. */
  readonly rate?: number;
  /** Quita los agudos por encima de esta frecuencia, en Hz: suena menos chillon. */
  readonly lowpassHz?: number;
  /** Eco corto: dos rebotes, a estos ms y al doble, cada vez mas flojos. */
  readonly echoMs?: number;
}

export type Layer = ({ readonly kenney: KenneyPack; readonly file: string } | { readonly sfxr: RecipeName }) & LayerOptions;

/** Una capa sola o varias que suenan a la vez. */
export type Source = Layer | readonly Layer[];

export interface SoundEntry {
  /** Que es, para la pagina de prueba. */
  readonly about: string;
  /** El elegido: una fuente, o una por variante. */
  readonly pick: Source | readonly Source[];
  readonly alternatives: readonly Source[];
}

const ui = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'interface-sounds', file, ...options });
const impact = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'impact-sounds', file, ...options });
const rpg = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'rpg-audio', file, ...options });
const jingle = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'music-jingles', file, ...options });
const scifi = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'sci-fi-sounds', file, ...options });
const digital = (file: string, options: LayerOptions = {}): Layer => ({ kenney: 'digital-audio', file, ...options });
const sfxr = (recipe: RecipeName, options: LayerOptions = {}): Layer => ({ sfxr: recipe, ...options });

/** Varias variantes del mismo archivo de Kenney (`impactGlass_light_000`, `_001`...). */
const variants = (make: (file: string) => Layer, base: string, count: number): Layer[] =>
  Array.from({ length: count }, (_, i) => make(`${base}_${String(i).padStart(3, '0')}`));

/** Un trozo de un sonido largo de ciencia ficcion: el siseo de un propulsor. */
const hiss = (startMs: number, lengthMs: number, gainDb: number): Layer =>
  scifi('thrusterFire_000', { startMs, lengthMs, fadeInMs: 10, fadeOutMs: Math.round(lengthMs * 0.6), gainDb });

export const MANIFEST: Readonly<Record<SfxId, SoundEntry>> = {
  sow: {
    about: 'Sembrar una disparadora o una mina: un bloop con un poco de tierra',
    pick: [ui('drop_003'), impact('footstep_grass_001', { lengthMs: 260, fadeOutMs: 160, gainDb: -6 })],
    alternatives: [[impact('impactSoft_medium_001'), impact('footstep_grass_000', { lengthMs: 300, fadeOutMs: 180, gainDb: -4 })], ui('drop_002')],
  },
  shot: {
    about: 'Disparo de una disparadora normal (uno por planta, aunque tenga 3 cañones)',
    // Carmine lo pidio mas grave dos veces (20 nov 2026): al 65 % de velocidad (unos 7,5 semitonos por debajo del
    // original) y sin los agudos de arriba, que lo hacian chillon.
    pick: ui('pluck_001', { rate: 0.65, lowpassHz: 2800 }),
    alternatives: [ui('pluck_001', { rate: 0.55, lowpassHz: 2400 }), ui('pluck_001', { rate: 0.65 }), ui('pluck_001', { rate: 0.8 })],
  },
  shotFire: {
    about: 'Disparo de una disparadora de fuego: el pluck con un siseo de brasa y un eco corto',
    // Con un pequeno eco (Carmine, 20 nov 2026): lo distingue del disparo normal.
    pick: [ui('pluck_002', { echoMs: 110 }), hiss(200, 150, -8)],
    alternatives: [[ui('pluck_002', { echoMs: 70 }), hiss(200, 150, -8)], [ui('pluck_002', { echoMs: 160 }), hiss(200, 150, -8)], [ui('pluck_002'), hiss(200, 150, -8)]],
  },
  shotIce: {
    about: 'Disparo de una disparadora de hielo: un tin de cristal',
    pick: ui('glass_006'),
    alternatives: [ui('glass_005'), ui('glass_002')],
  },
  infuseFire: {
    about: 'Infundir fuego en una disparadora: soplido de llama y un tono que sube',
    // Elegido de oido por Carmine (21 nov 2026).
    pick: sfxr('firePower'),
    alternatives: [[scifi('thrusterFire_001', { startMs: 300, lengthMs: 550, fadeInMs: 80, fadeOutMs: 260, gainDb: -2 }), ui('maximize_006', { gainDb: -3 })], scifi('thrusterFire_001', { startMs: 300, lengthMs: 600, fadeInMs: 80, fadeOutMs: 300 })],
  },
  infuseIce: {
    about: 'Infundir hielo en una disparadora: cristal y un brillo que se queda',
    pick: [impact('impactGlass_light_001', { gainDb: -4 }), ui('glass_004', { delayMs: 40 })],
    alternatives: [ui('glass_004'), scifi('forceField_000', { lengthMs: 500, fadeOutMs: 250 })],
  },
  sowWall: {
    about: 'Sembrar un muro (T-024): golpe gordo de madera y un poco de tierra',
    // Elegido de oido por Carmine (22 nov 2026).
    pick: rpg('doorClose_1'),
    alternatives: [[impact('impactPlank_medium_000'), impact('footstep_grass_000', { lengthMs: 300, fadeOutMs: 180, gainDb: -6 })], [impact('impactWood_heavy_000'), impact('footstep_grass_001', { lengthMs: 260, fadeOutMs: 160, gainDb: -6 })]],
  },
  infuseShield: {
    about: 'Infundir escudo en una disparadora (T-024): golpe de madera y un brillo que sube',
    pick: [impact('impactWood_medium_001', { gainDb: -3 }), ui('maximize_006', { delayMs: 60, gainDb: -4 })],
    alternatives: [[impact('impactPlank_medium_002', { gainDb: -3 }), ui('confirmation_002', { delayMs: 50, gainDb: -4 })], scifi('forceField_000', { rate: 0.8, lengthMs: 500, fadeOutMs: 250 })],
  },
  wallHit: {
    about: 'Un mordisco o un escupitajo da a un escudo (T-024): toc de madera (tres variantes)',
    pick: variants(impact, 'impactWood_light', 3),
    alternatives: [impact('impactPlank_medium_003'), impact('footstep_wood_000')],
  },
  wallBreak: {
    about: 'Se rompe un muro (T-024): madera que se parte',
    // Elegido de oido por Carmine (22 nov 2026).
    pick: [impact('impactPlank_medium_004'), impact('impactPunch_medium_000', { gainDb: -4 })],
    alternatives: [impact('impactMining_001'), [impact('impactWood_heavy_002'), rpg('creak1', { lengthMs: 400, fadeOutMs: 250, gainDb: -6 })]],
  },
  fuse: {
    about: 'Fusionar dos disparadoras: un golpe blando y unas notas que suben',
    pick: [ui('confirmation_004'), impact('impactSoft_medium_000', { gainDb: -6 })],
    alternatives: [ui('maximize_009'), ui('open_002')],
  },
  levelUp: {
    about: 'Subir de nivel: un arpegio brillante que sube',
    pick: ui('maximize_005'),
    alternatives: [ui('confirmation_001'), digital('powerUp8')],
  },
  uproot: {
    about: 'Arrancar una disparadora o un muro (T-046): tierra que se rasga, el plop de las raices al salir y la moneda que vuelve',
    // Elegido de oido por Carmine (23 nov 2026).
    pick: [rpg('cloth3', { lengthMs: 250, fadeOutMs: 120 }), ui('drop_002', { delayMs: 80 }), rpg('handleCoins', { delayMs: 200, lengthMs: 450, fadeOutMs: 220, gainDb: -6 })],
    alternatives: [
      [impact('impactSoft_medium_002', { gainDb: -4 }), impact('footstep_grass_001', { lengthMs: 260, fadeOutMs: 150 }), rpg('handleCoins2', { delayMs: 180, lengthMs: 400, fadeOutMs: 200, gainDb: -6 })],
      [
          impact('footstep_grass_003', { lengthMs: 240, fadeOutMs: 130 }),
          ui('pluck_001', { delayMs: 90, rate: 0.85 }),
          rpg('handleCoins', { delayMs: 200, lengthMs: 450, fadeOutMs: 220, gainDb: -6 }),
        ],
        [impact('footstep_grass_000', { lengthMs: 300, fadeOutMs: 160 }), ui('pluck_002', { delayMs: 110, rate: 0.8 })],
      ],
  },
  setUp: {
    about: 'Montar la ballesta de Ada (T-064): golpe de tablas en el cesped y el clic del pestillo de laton',
    pick: [impact('impactPlank_medium_001'), impact('footstep_grass_002', { lengthMs: 240, fadeOutMs: 140, gainDb: -8 }), rpg('metalLatch', { delayMs: 140, gainDb: -8 })],
    alternatives: [
      [impact('impactWood_medium_002'), rpg('metalClick', { delayMs: 110, gainDb: -6 })],
      [rpg('doorClose_2', { gainDb: -2 }), rpg('metalLatch', { delayMs: 160, gainDb: -10 })],
      [impact('impactWood_heavy_001', { gainDb: -3 }), impact('impactWood_light_001', { delayMs: 120, gainDb: -6 })],
    ],
  },
  crossbowShot: {
    about: 'Disparo de la ballesta (T-064): la cuerda que se suelta (un pluck grave) y el golpe de la madera',
    pick: [ui('pluck_001', { rate: 0.42, lowpassHz: 2000 }), impact('impactWood_light_002', { gainDb: -8 })],
    alternatives: [
      [ui('pluck_002', { rate: 0.5, lowpassHz: 2200 }), rpg('knifeSlice', { delayMs: 30, lengthMs: 220, fadeOutMs: 120, gainDb: -10 })],
      [ui('pluck_001', { rate: 0.55, lowpassHz: 2400 }), rpg('drawKnife2', { lengthMs: 260, fadeOutMs: 140, gainDb: -12 })],
      ui('pluck_001', { rate: 0.36, lowpassHz: 1800, echoMs: 60 }),
    ],
  },
  boltHit: {
    about: 'El virote da al primer enemigo (T-064): golpe seco, mas gordo que el de una semilla',
    pick: [impact('impactPlank_medium_000', { lowpassHz: 3000, gainDb: -2 }), impact('impactPunch_medium_002', { gainDb: -6 })],
    alternatives: [impact('impactPunch_medium_002'), [impact('impactWood_medium_003', { lowpassHz: 2600 }), sfxr('hitThud', { gainDb: -6 })]],
  },
  boltPierce: {
    about: 'El virote atraviesa a los siguientes (T-064): golpecitos flojos y escalonados, no cuatro golpes enteros',
    pick: impact('impactSoft_medium_004', { lowpassHz: 2600 }),
    alternatives: [impact('impactGeneric_light_001', { lowpassHz: 2000 }), impact('footstep_carpet_001', { lengthMs: 200, fadeOutMs: 100 })],
  },
  dismantle: {
    about: 'Desmontar la ballesta (T-064): la madera que cruje al plegarse y la moneda que vuelve',
    pick: [rpg('creak2', { lengthMs: 320, fadeOutMs: 160, gainDb: -4 }), impact('impactWood_light_003', { delayMs: 90, gainDb: -4 }), rpg('handleCoins', { delayMs: 220, lengthMs: 450, fadeOutMs: 220, gainDb: -6 })],
    alternatives: [
      [rpg('metalLatch', { gainDb: -4 }), impact('impactPlank_medium_002', { delayMs: 80, gainDb: -6 }), rpg('handleCoins2', { delayMs: 200, lengthMs: 400, fadeOutMs: 200, gainDb: -6 })],
      [rpg('creak1', { lengthMs: 400, fadeOutMs: 220, gainDb: -6 }), rpg('handleCoins', { delayMs: 180, lengthMs: 450, fadeOutMs: 220, gainDb: -6 })],
    ],
  },
  slingSetUp: {
    about: 'Montar el Tirachinas (T-111): la horquilla que se clava y la liana que se enrolla',
    pick: [impact('impactWood_heavy_001', { gainDb: -3 }), rpg('cloth2', { delayMs: 110, lengthMs: 260, fadeOutMs: 140, gainDb: -5 }), ui('pluck_001', { delayMs: 260, rate: 0.7, lowpassHz: 2400, gainDb: -9 })],
    alternatives: [
      [impact('impactPlank_medium_003'), impact('footstep_grass_001', { delayMs: 80, lengthMs: 260, fadeOutMs: 150, gainDb: -5 })],
      [impact('impactWood_medium_001', { gainDb: -2 }), rpg('handleSmallLeather', { delayMs: 100, lengthMs: 320, fadeOutMs: 160, gainDb: -4 })],
      [impact('impactSoft_heavy_002', { gainDb: -3 }), impact('impactWood_light_004', { delayMs: 120, gainDb: -4 }), ui('pluck_002', { delayMs: 240, rate: 0.6, lowpassHz: 2200, gainDb: -8 })],
    ],
  },
  slingStretch: {
    about: 'La liana del Tirachinas que se tensa (T-111): un crujido corto y blando; se repite en cada recarga',
    pick: rpg('creak3', { lengthMs: 420, fadeInMs: 40, fadeOutMs: 220, rate: 1.25, lowpassHz: 2600 }),
    alternatives: [
      rpg('handleSmallLeather2', { lengthMs: 380, fadeInMs: 30, fadeOutMs: 200, lowpassHz: 2800 }),
      rpg('beltHandle1', { lengthMs: 360, fadeInMs: 30, fadeOutMs: 200, rate: 0.85, lowpassHz: 2600 }),
    ],
  },
  slingRelease: {
    about: 'El Tirachinas suelta la vaina (T-111): un muelle que salta y el golpe seco de la horquilla (elegido por Carmine, 26 dic 2026)',
    pick: [sfxr('boing', { gainDb: -4, lowpassHz: 2600 }), impact('impactWood_light_003', { gainDb: -8 })],
    alternatives: [
      [ui('pluck_002', { rate: 0.62, lowpassHz: 2600 }), rpg('cloth4', { delayMs: 25, lengthMs: 200, fadeOutMs: 130, rate: 1.3, gainDb: -6 })],
      [ui('pluck_001', { rate: 0.75, lowpassHz: 2800 }), rpg('knifeSlice2', { delayMs: 30, lengthMs: 200, fadeOutMs: 120, gainDb: -12, lowpassHz: 3000 })],
    ],
  },
  podBurst: {
    about: 'La vaina revienta en zona (T-111): la cascara que se abre de golpe y las semillas que saltan (tres variantes)',
    pick: [
      [impact('impactPunch_medium_001', { lowpassHz: 2600 }), impact('impactWood_light_000', { delayMs: 15, gainDb: -6 }), impact('footstep_grass_000', { delayMs: 40, lengthMs: 260, fadeOutMs: 160, gainDb: -7 })],
      [impact('impactPunch_medium_003', { lowpassHz: 2600 }), impact('impactWood_light_002', { delayMs: 15, gainDb: -6 }), impact('footstep_grass_002', { delayMs: 40, lengthMs: 260, fadeOutMs: 160, gainDb: -7 })],
      [impact('impactPunch_medium_004', { lowpassHz: 2600 }), impact('impactWood_light_004', { delayMs: 15, gainDb: -6 }), impact('footstep_grass_004', { delayMs: 40, lengthMs: 260, fadeOutMs: 160, gainDb: -7 })],
    ],
    alternatives: [
      [ui('drop_003', { rate: 0.7 }), impact('impactSoft_heavy_003', { gainDb: -4 })],
      [impact('impactSoft_heavy_000'), impact('footstep_snow_001', { delayMs: 30, lengthMs: 260, fadeOutMs: 150, gainDb: -5 })],
    ],
  },
  thornShot: {
    about: 'La dionea se cierra y suelta sus espinas (T-118): el chasquido del cepo y tres silbidos cortos (dos variantes)',
    pick: [
      [impact('impactWood_light_002', { rate: 1.25 }), rpg('knifeSlice', { delayMs: 25, rate: 1.7, lengthMs: 190, fadeOutMs: 110, gainDb: -5 }), impact('footstep_grass_003', { delayMs: 10, lengthMs: 150, fadeOutMs: 90, gainDb: -9 })],
      [impact('impactWood_light_004', { rate: 1.15 }), rpg('knifeSlice2', { delayMs: 25, rate: 1.6, lengthMs: 190, fadeOutMs: 110, gainDb: -5 }), impact('footstep_grass_001', { delayMs: 10, lengthMs: 150, fadeOutMs: 90, gainDb: -9 })],
    ],
    alternatives: [
      [rpg('bookClose', { rate: 1.5, lengthMs: 240, fadeOutMs: 120 }), rpg('cloth1', { delayMs: 25, rate: 1.9, gainDb: -6 })],
      [ui('pluck_002', { rate: 0.8, lowpassHz: 3000 }), ui('pluck_002', { delayMs: 35, rate: 0.95, lowpassHz: 3000, gainDb: -4 }), ui('pluck_002', { delayMs: 70, rate: 1.1, lowpassHz: 3000, gainDb: -7 })],
    ],
  },
  thornHit: {
    about: 'Las espinas dan en lo que vuela (T-118): tres pinchazos secos y seguidos (dos variantes)',
    pick: [
      [impact('impactSoft_medium_001', { rate: 1.3 }), impact('impactWood_light_001', { rate: 1.5, gainDb: -5 }), impact('impactWood_light_003', { delayMs: 40, rate: 1.65, gainDb: -8 }), impact('impactWood_light_000', { delayMs: 85, rate: 1.8, gainDb: -11 })],
      [impact('impactSoft_medium_003', { rate: 1.3 }), impact('impactWood_light_003', { rate: 1.45, gainDb: -5 }), impact('impactWood_light_001', { delayMs: 45, rate: 1.6, gainDb: -8 }), impact('impactWood_light_004', { delayMs: 90, rate: 1.75, gainDb: -11 })],
    ],
    alternatives: [
      [rpg('chop', { rate: 1.4, lengthMs: 240, fadeOutMs: 120 }), impact('impactSoft_medium_002', { gainDb: -5 })],
      [impact('impactPunch_medium_002', { rate: 1.25, lowpassHz: 3200 }), impact('impactGeneric_light_001', { delayMs: 25, rate: 1.3, gainDb: -6 })],
    ],
  },
  umbrellaOpen: {
    about: 'Ada cubre algo con el paraguas (T-119): el palo que se clava, la chapa que se abre de golpe y el clic del pestillo',
    pick: [impact('footstep_grass_002', { lengthMs: 200, fadeOutMs: 120, gainDb: -7 }), rpg('cloth1', { delayMs: 50, rate: 1.4, lengthMs: 220, fadeOutMs: 100, gainDb: -3 }), rpg('metalClick', { delayMs: 170, gainDb: -3 })],
    alternatives: [
      [rpg('metalLatch', { gainDb: -4 }), impact('impactTin_medium_000', { delayMs: 110, rate: 1.25, gainDb: -7 })],
      [ui('open_002', { gainDb: -3 }), impact('impactMetal_light_001', { delayMs: 120, rate: 1.2, gainDb: -8 })],
    ],
  },
  umbrellaHit: {
    about: 'El paraguas para algo que cae (T-119): un golpe hueco de chapa (dos variantes)',
    pick: variants(impact, 'impactTin_medium', 2),
    alternatives: [
      [impact('impactMetal_light_002'), impact('impactSoft_medium_001', { gainDb: -6 })],
      [impact('impactPlate_light_001', { rate: 0.9 }), impact('impactMetal_light_004', { delayMs: 40, gainDb: -10 })],
    ],
  },
  umbrellaBreak: {
    about: 'El paraguas se rompe (T-119): la chapa que cede y los gajos que caen al suelo uno tras otro',
    pick: [
      impact('impactMetal_medium_002'),
      impact('impactTin_medium_003', { delayMs: 140, rate: 0.9, gainDb: -4 }),
      impact('impactTin_medium_002', { delayMs: 270, rate: 1.1, gainDb: -7 }),
      impact('impactMetal_light_003', { delayMs: 390, rate: 1.2, gainDb: -10 }),
    ],
    alternatives: [
      [impact('impactMetal_heavy_001', { gainDb: -3 }), impact('impactTin_medium_004', { delayMs: 160, gainDb: -5 }), impact('impactTin_medium_000', { delayMs: 300, rate: 1.2, gainDb: -9 })],
      [impact('impactPlate_medium_001'), rpg('metalPot2', { delayMs: 120, lengthMs: 500, fadeOutMs: 280, gainDb: -6 })],
    ],
  },
  plantDestroyed: {
    about: 'Una planta o una mina se rompen a mordiscos: golpe sordo y hojas',
    // Elegido de oido por Carmine (21 nov 2026).
    pick: impact('impactPunch_medium_000'),
    alternatives: [[impact('impactWood_light_000'), impact('footstep_grass_000', { lengthMs: 400, fadeOutMs: 250, gainDb: -4 })], [impact('impactSoft_heavy_001'), impact('footstep_grass_002', { lengthMs: 400, fadeOutMs: 250, gainDb: -4 })]],
  },
  coin: {
    about: 'Recoger la moneda del suelo (la que se cobra sola no suena, S-05)',
    pick: rpg('handleCoins2'),
    alternatives: [sfxr('coin'), ui('confirmation_003')],
  },
  hit: {
    about: 'Semilla normal que da a un gusano (tres variantes)',
    pick: variants(impact, 'impactGeneric_light', 3),
    alternatives: [impact('impactSoft_medium_002'), sfxr('hitThud')],
  },
  hitFire: {
    about: 'Semilla de fuego que da a un gusano: golpe con chisporroteo',
    pick: [impact('impactGeneric_light_003', { gainDb: -3 }), hiss(100, 160, -4)],
    alternatives: [sfxr('fizz'), [impact('impactGeneric_light_004', { gainDb: -3 }), sfxr('fizz', { gainDb: -6 })]],
  },
  hitIce: {
    about: 'Semilla de hielo que da a un gusano: cristalito (tres variantes)',
    pick: variants(impact, 'impactGlass_light', 3),
    alternatives: [ui('glass_003'), ui('glass_001')],
  },
  hitArmor: {
    about: 'Semilla normal que da a un acorazado: metal (tres variantes)',
    pick: variants(impact, 'impactMetal_light', 3),
    alternatives: [impact('impactTin_medium_000'), scifi('impactMetal_000', { lengthMs: 400, fadeOutMs: 250 })],
  },
  bite: {
    about: 'Mordisco de un gusano a una planta o una mina: crujido (tres variantes)',
    pick: variants(impact, 'footstep_snow', 3),
    alternatives: [impact('impactPunch_medium_001'), rpg('chop')],
  },
  spit: {
    about: 'El escupidor escupe: moco',
    pick: scifi('slime_000'),
    alternatives: [ui('drop_004', { rate: 0.8 }), sfxr('spit')],
  },
  spitHit: {
    about: 'El escupitajo da a una planta: plaf',
    pick: [scifi('slime_001', { lengthMs: 350, fadeOutMs: 180 }), impact('impactSoft_medium_002', { gainDb: -6 })],
    alternatives: [ui('drop_002', { rate: 0.85 }), impact('impactSoft_medium_002')],
  },
  enemyKilled: {
    about: 'Un enemigo eliminado: pop corto de píxeles, más bajo que el disparo (S-06)',
    pick: sfxr('pixelPop'),
    alternatives: [sfxr('pixelCrunch'), digital('pepSound3', { lengthMs: 260, fadeOutMs: 120 })],
  },
  enemyEscaped: {
    about: 'Un enemigo se cuela y se pierde una vida: tres notas que bajan ("oh, oh")',
    pick: ui('question_002'),
    alternatives: [ui('error_006'), sfxr('womp')],
  },
  relocate: {
    about: 'Recolocar una disparadora (T-021): sale de la tierra con un tirón y se vuelve a plantar con un bloop',
    pick: [impact('footstep_grass_002', { lengthMs: 240, fadeOutMs: 150, gainDb: -3 }), ui('drop_002', { delayMs: 140 })],
    alternatives: [[ui('pluck_002', { rate: 1.25 }), ui('drop_003', { delayMs: 110 })], ui('maximize_004')],
  },
  plantHeal: {
    about: 'Fusionar o infundir cura con la pasiva de la mesa (T-105): dos notas claras que suben, como un brote que revive',
    pick: [ui('confirmation_002', { rate: 1.2, gainDb: -3 }), ui('drop_003', { delayMs: 90, rate: 1.3, gainDb: -6 })],
    alternatives: [[ui('maximize_006', { rate: 1.2 }), impact('footstep_grass_003', { gainDb: -8 })], digital('powerUp2', { gainDb: -4 })],
  },
  plantBoost: {
    about: 'Lo recolocado llega impulsado (T-105): un acelerón corto que sube y se queda arriba',
    pick: [digital('phaserUp5', { gainDb: -5 }), ui('maximize_004', { delayMs: 120, rate: 1.15, gainDb: -2 })],
    alternatives: [digital('powerUp7', { gainDb: -4 }), [sfxr('jumpUp', { gainDb: -8 }), ui('confirmation_003', { delayMs: 120 })]],
  },
  throttleStart: {
    about: 'A toda marcha (T-106): un motor que arranca y sube, y un brillo que se queda arriba',
    pick: [scifi('spaceEngineSmall_000', { lengthMs: 1100, fadeInMs: 60, fadeOutMs: 600, rate: 1.25, gainDb: -3 }), digital('powerUp3', { gainDb: -6 }), ui('maximize_006', { delayMs: 260, gainDb: -4 })],
    alternatives: [
      [scifi('forceField_002', { rate: 0.85 }), digital('phaserUp6', { gainDb: -7 }), ui('confirmation_002', { delayMs: 320, gainDb: -3 })],
      [digital('powerUp8', { gainDb: -2 }), impact('impactBell_heavy_001', { delayMs: 200, gainDb: -10 })],
    ],
  },
  throttleHum: {
    about: 'A toda marcha, mientras dura (T-106): ronroneo grave y suave de motor; se repite cada 2 s, uno encima del final de otro',
    pick: scifi('spaceEngineSmall_002', { startMs: 800, lengthMs: 2600, fadeInMs: 600, fadeOutMs: 600, lowpassHz: 1400 }),
    alternatives: [
      // Mas de campo de energia, sin motor.
      [scifi('spaceEngine_003', { startMs: 600, lengthMs: 2600, fadeInMs: 600, fadeOutMs: 600, lowpassHz: 900 }), ui('glass_004', { delayMs: 300, gainDb: -16, lowpassHz: 3000 })],
      // Mas grave y mas discreto.
      scifi('spaceEngineLow_002', { startMs: 800, lengthMs: 2600, fadeInMs: 600, fadeOutMs: 600 }),
    ],
  },
  throttleEnd: {
    about: 'Se acaba A toda marcha (T-106): el motor que baja y se para',
    pick: [scifi('spaceEngineSmall_002', { startMs: 800, lengthMs: 700, fadeOutMs: 600, rate: 0.8, gainDb: -4 }), ui('minimize_006', { rate: 0.85, gainDb: -3 })],
    alternatives: [digital('phaserDown2', { rate: 0.8, gainDb: -6, lowpassHz: 2500 }), ui('minimize_004', { rate: 0.8 })],
  },
  grenadeThrow: {
    about: 'Lanzar la granada (T-021): un zas de alguien que la tira y un silbido que sube',
    pick: [rpg('cloth3', { rate: 1.15 }), sfxr('jumpUp', { gainDb: -10, delayMs: 60 })],
    alternatives: [rpg('cloth1'), [rpg('clothBelt'), digital('phaserUp1', { gainDb: -8 })]],
  },
  grenadeLand: {
    about: 'Cae la granada y se enciende la mecha (T-021): golpe blando y siseo',
    pick: [impact('impactSoft_heavy_001', { gainDb: -2 }), hiss(120, 420, -7)],
    alternatives: [[impact('footstep_grass_003'), hiss(120, 420, -7)], impact('impactSoft_medium_002')],
  },
  grenadeBoom: {
    about: 'Explota la granada (T-021): más grande que la mina, con un chapoteo de granos',
    pick: [scifi('explosionCrunch_003'), scifi('lowFrequency_explosion_000', { lengthMs: 1000, fadeOutMs: 420, gainDb: -2 }), scifi('slime_001', { delayMs: 70, gainDb: -9 })],
    alternatives: [[scifi('explosionCrunch_004'), scifi('lowFrequency_explosion_001', { lengthMs: 900, fadeOutMs: 380, gainDb: -3 })], scifi('lowFrequency_explosion_000')],
  },
  iceWallRise: {
    about: 'Brota el muro de hielo (T-021): cristal que crece y cruje, con nieve',
    pick: [impact('impactGlass_medium_001', { gainDb: -2 }), ui('glass_003', { delayMs: 90, gainDb: -4 }), impact('footstep_snow_001', { gainDb: -6 })],
    alternatives: [[scifi('forceField_002', { lengthMs: 600, fadeOutMs: 300 }), impact('footstep_snow_002', { gainDb: -6 })], impact('impactGlass_heavy_001')],
  },
  iceHit: {
    about: 'Un mordisco, un escupitajo o un verso da al muro de hielo (T-021): toc de cristal (tres variantes)',
    pick: variants(impact, 'impactGlass_light', 3),
    alternatives: [impact('impactGlass_medium_002'), ui('glass_001')],
  },
  iceBreak: {
    about: 'Se rompe un bloque del muro de hielo (T-021): cristal que estalla',
    pick: [impact('impactGlass_heavy_003'), impact('impactMining_002', { gainDb: -7 })],
    alternatives: [impact('impactGlass_heavy_004'), [impact('impactGlass_heavy_000'), ui('glass_005', { delayMs: 60, gainDb: -6 })]],
  },
  iceMelt: {
    about: 'Se derrite un bloque del muro de hielo (T-021): chapoteo suave y nieve',
    pick: [scifi('slime_000', { rate: 1.3, gainDb: -6 }), impact('footstep_snow_003', { gainDb: -8 })],
    alternatives: [sfxr('fizz'), impact('footstep_snow_004')],
  },
  wheelRoll: {
    about: 'Ada echa a rodar la rueda dentada (T-081): crujido de madera y un traqueteo de dientes que se aleja',
    pick: [rpg('creak2', { gainDb: -3 }), impact('impactWood_light_001', { delayMs: 120, gainDb: -4 }), impact('impactWood_light_003', { delayMs: 260, gainDb: -6 }), impact('impactWood_light_002', { delayMs: 400, gainDb: -9 })],
    alternatives: [
      [rpg('creak1'), impact('footstep_wood_001', { delayMs: 150 }), impact('footstep_wood_002', { delayMs: 330, gainDb: -4 })],
      [impact('impactPlank_medium_001'), rpg('metalLatch', { delayMs: 90, gainDb: -5 })],
    ],
  },
  wheelHit: {
    about: 'La rueda dentada pasa por encima de un enemigo (T-081): golpe seco de madera (tres variantes)',
    pick: variants(impact, 'impactPlank_medium', 3),
    alternatives: [impact('impactMetal_light_002'), [impact('impactWood_heavy_001', { gainDb: -3 }), impact('impactTin_medium_002', { gainDb: -8 })]],
  },
  caltropsDrop: {
    about: 'Se tiran los abrojos (T-081): un puñado de chapa que cae y tintinea',
    pick: [impact('impactTin_medium_001'), impact('impactTin_medium_003', { delayMs: 70, gainDb: -3 }), impact('impactMetal_light_001', { delayMs: 150, gainDb: -6 })],
    alternatives: [rpg('handleCoins', { rate: 0.8 }), [impact('impactPlate_light_002'), impact('impactPlate_light_004', { delayMs: 90, gainDb: -4 })]],
  },
  caltropsStep: {
    about: 'Un enemigo pisa los abrojos (T-081): crujido corto de chapa (tres variantes)',
    pick: variants(impact, 'impactPlate_light', 3),
    alternatives: [impact('impactTin_medium_004', { lengthMs: 200, fadeOutMs: 100 }), rpg('metalClick')],
  },
  firecrackerLight: {
    about: 'Ada enciende la traca (T-120): la mecha que chispea y un silbido suave que sube',
    pick: [hiss(120, 620, -5), sfxr('jumpUp', { gainDb: -11, delayMs: 120, rate: 0.7, lowpassHz: 3200 })],
    alternatives: [
      [sfxr('sizzle', { gainDb: -3 }), digital('phaserUp1', { gainDb: -12, delayMs: 90, rate: 0.8, lowpassHz: 2600 })],
      [rpg('cloth3', { gainDb: -3 }), hiss(260, 700, -3)],
    ],
  },
  firecrackerBurst: {
    about: 'Revienta la traca (T-120): petardos pequeños, uno detrás de otro',
    // Diez golpes en medio segundo, cada vez a otra altura: la rafaga de una traca, sin el grave de una bomba.
    pick: [
      scifi('explosionCrunch_000', { rate: 1.9, lengthMs: 150, fadeOutMs: 110 }),
      ...[48, 92, 150, 196, 246, 304, 352, 410, 470].map((delayMs, i) => scifi(`explosionCrunch_00${i % 5}`, { rate: 2.1 + (i % 3) * 0.25, lengthMs: 130, fadeOutMs: 100, delayMs, gainDb: i % 2 ? -4 : -2 })),
    ],
    alternatives: [
      [0, 52, 104, 160, 208, 268, 322, 384, 450].map((delayMs, i) => impact(`impactPlank_medium_00${i % 5}`, { rate: 1.6 + (i % 3) * 0.2, lengthMs: 140, fadeOutMs: 90, delayMs, gainDb: i % 2 ? -3 : 0 })),
      [sfxr('crackle'), sfxr('crackle', { rate: 1.3, delayMs: 110 }), sfxr('crackle', { rate: 0.9, delayMs: 220, gainDb: -2 }), sfxr('crackle', { rate: 1.15, delayMs: 360, gainDb: -3 }), scifi('explosionCrunch_002', { rate: 1.7, lengthMs: 220, fadeOutMs: 160, gainDb: -3 })],
    ],
  },
  firecrackerSparks: {
    about: 'Las chispas de la traca llegan al suelo (T-120): una lluvia que chisporrotea y se apaga',
    // Chasquidos cada vez mas flojos y mas agudos sobre un siseo que se apaga: medio segundo de lluvia.
    pick: [
      ...[0, 85, 160, 250, 330, 430].map((delayMs, i) => sfxr('crackle', { rate: 1.3 + (i % 3) * 0.2, delayMs, gainDb: -2 * i })),
      sfxr('sizzle', { rate: 1.3, delayMs: 20, gainDb: -10 }),
    ],
    alternatives: [
      [sfxr('sizzle'), sfxr('crackle', { rate: 1.5, delayMs: 60, gainDb: -5 })],
      [hiss(300, 420, -6), ui('glass_001', { rate: 1.3, delayMs: 40, gainDb: -10 }), ui('glass_002', { rate: 1.5, delayMs: 130, gainDb: -12 })],
    ],
  },
  mineTick: {
    about: 'Tic de la cuenta atrás de una mina (uno al armarse y otro por segundo)',
    pick: ui('tick_004'),
    alternatives: [ui('tick_002'), impact('impactTin_medium_000', { lengthMs: 120, fadeOutMs: 60 })],
  },
  fireExplosion: {
    about: 'Explota la mina de fuego: crujido con un golpe grave debajo',
    pick: [scifi('explosionCrunch_000'), scifi('lowFrequency_explosion_001', { lengthMs: 800, fadeOutMs: 350, gainDb: -4 })],
    alternatives: [scifi('explosionCrunch_002'), scifi('lowFrequency_explosion_001')],
  },
  iceExplosion: {
    about: 'Estalla la mina de hielo: cristal que se rompe y brillo',
    pick: [impact('impactGlass_heavy_000'), ui('glass_004', { delayMs: 60, gainDb: -5 })],
    alternatives: [impact('impactGlass_heavy_002'), scifi('forceField_001', { lengthMs: 600, fadeOutMs: 300 })],
  },
  creeperWarn: {
    about: 'Creeper se agacha para saltar de carril: alarma digital',
    pick: sfxr('alarm'),
    alternatives: [digital('twoTone1'), digital('threeTone1')],
  },
  creeperTakeoff: {
    about: 'Creeper despega: zumbido que sube',
    pick: digital('phaserUp3'),
    alternatives: [sfxr('jumpUp'), digital('phaseJump1')],
  },
  creeperLand: {
    about: 'Creeper aterriza: golpe fuerte con temblor grave',
    pick: [impact('impactPunch_heavy_000'), scifi('lowFrequency_explosion_001', { lengthMs: 600, fadeOutMs: 300, gainDb: -6 })],
    alternatives: [impact('impactMining_000'), impact('impactPunch_heavy_001')],
  },
  creeperTalk: {
    about: 'Creeper suelta una frase en su bocadillo de terminal',
    pick: sfxr('terminal'),
    alternatives: [scifi('computerNoise_000', { lengthMs: 350, fadeOutMs: 150, gainDb: -4 }), ui('glitch_004')],
  },
  creeperRage: {
    about: 'Creeper pasa a la fase 2: gruñido digital',
    // Elegido de oido por Carmine (21 nov 2026).
    pick: sfxr('rage'),
    alternatives: [digital('zapThreeToneDown'), digital('lowRandom')],
  },
  creeperDefeated: {
    about: 'Cae Creeper: apagón que baja con un crujido',
    pick: [digital('phaserDown3'), scifi('explosionCrunch_003', { gainDb: -6 })],
    alternatives: [digital('lowDown'), sfxr('powerDown')],
  },
  minstrelInhale: {
    about: 'El juglar toma aire antes de su verso (T-025, F-04): un soplido que se hincha',
    pick: sfxr('inhale'),
    alternatives: [rpg('cloth1', { fadeInMs: 300, rate: 1.2, gainDb: -2 }), ui('maximize_003', { rate: 0.7, fadeInMs: 80 })],
  },
  verse: {
    about: 'El juglar suelta su verso (T-025): un punteo corto de cuerda, como un laúd',
    pick: jingle('jingles_PIZZI05'),
    alternatives: [jingle('jingles_PIZZI08'), jingle('jingles_SAX05', { gainDb: -2 })],
  },
  verseHit: {
    about: 'El verso pasa por una planta o una mina (T-025): un tintineo de cristal, bajito (si es un escudo, suena su toc de madera)',
    // Elegido de oido por Carmine (22 nov 2026).
    pick: ui('glass_001', { rate: 0.9, gainDb: -3 }),
    alternatives: [ui('pluck_002', { rate: 1.25, fadeOutMs: 60, lowpassHz: 3600 }), ui('pluck_001', { rate: 1.5 })],
  },
  clone: {
    about: 'Un copión cae y deja su copia (T-025, F-01): blip digital de copiarse',
    pick: digital('phaseJump2', { lengthMs: 320, fadeOutMs: 140 }),
    alternatives: [digital('pepSound2', { lengthMs: 320, fadeOutMs: 150 }), digital('powerUp2', { lengthMs: 320, fadeOutMs: 150, gainDb: -2 })],
  },
  hop: {
    about: 'El Skipper salta (T-038): un boing de muelle con un poco de hierba',
    pick: [sfxr('boing'), impact('footstep_grass_000', { lengthMs: 180, fadeOutMs: 120, gainDb: -8 })],
    alternatives: [digital('phaseJump1', { lengthMs: 260, fadeOutMs: 120, gainDb: -2 }), ui('maximize_006', { rate: 1.3, gainDb: -2 })],
  },
  reveal: {
    about: 'Un Lurker oculto se descubre (T-038): un destello digital que sube, con un chasquido de interferencia',
    pick: [sfxr('decloak'), ui('glitch_002', { gainDb: -8 })],
    alternatives: [scifi('forceField_001', { lengthMs: 450, fadeOutMs: 220, gainDb: -3 }), digital('phaserUp2', { lengthMs: 360, fadeOutMs: 160, gainDb: -3 })],
  },
  brickStep: {
    about: 'Pisada del Brick (T-079): un golpe sordo y pesado con un roce de su plancha (tres variantes)',
    pick: [0, 1, 2].map((i) => [impact(`footstep_concrete_00${i}`, { rate: 0.65, lowpassHz: 1800 }), impact(`impactPlate_light_00${i}`, { rate: 0.6, delayMs: 30, gainDb: -16 })]),
    alternatives: [
      impact('impactPunch_heavy_000', { rate: 0.6, gainDb: -6, lowpassHz: 1400 }),
      [impact('footstep_wood_001', { rate: 0.55, lowpassHz: 1500 }), rpg('metalLatch', { delayMs: 40, rate: 0.7, gainDb: -14 })],
    ],
  },
  brickBlock: {
    about: 'Semilla que rebota en el escudo del Brick (T-079): chapa que suena hueca, distinta del acorazado (tres variantes)',
    pick: [0, 1, 2].map((i) => impact(`impactPlate_medium_00${i}`, { rate: 1.1 })),
    alternatives: [impact('impactMetal_medium_000'), rpg('metalPot1', { rate: 1.2, gainDb: -2 })],
  },
  capperBite: {
    about: 'Mordisco de Capper (T-098): crujido rápido de mandíbulas con un toque de su chapa (tres variantes)',
    pick: [0, 1, 2].map((i) => [impact(`footstep_snow_00${i}`, { rate: 1.25 }), impact(`impactTin_medium_00${i}`, { rate: 1.7, gainDb: -14 })]),
    alternatives: [[rpg('chop', { rate: 1.3 }), impact('impactTin_medium_003', { rate: 1.8, gainDb: -12 })], impact('footstep_snow_003', { rate: 1.3 })],
  },
  capperFall: {
    about: 'Cae Capper (T-098): el pop de siempre y su chapa de botella que tintinea en el suelo hasta pararse (dos variantes)',
    pick: [1, 2].map((i) => [
      sfxr('pixelPop', { gainDb: -5 }),
      ...[60, 190, 280, 345, 390].map((delayMs, n) => impact(`impactTin_medium_00${i}`, { rate: 1.8 + n * 0.05, delayMs, lengthMs: 160, fadeOutMs: 110, gainDb: -2 - n * 3 })),
    ]),
    alternatives: [
      [sfxr('pixelPop', { gainDb: -5 }), rpg('handleCoins2', { rate: 1.3, delayMs: 60, lengthMs: 380, fadeOutMs: 200, gainDb: -3 })],
      [sfxr('pixelPop'), ui('glass_003', { rate: 1.5, delayMs: 80, gainDb: -10 })],
    ],
  },
  lidBite: {
    about: 'Mordisco de Lid (T-098): el crujido, más gordo y grave (tres variantes)',
    pick: [0, 1, 2].map((i) => [impact(`footstep_snow_00${i}`, { rate: 0.8 }), impact(`impactPunch_medium_00${i}`, { rate: 0.9, gainDb: -10 })]),
    alternatives: [rpg('chop', { rate: 0.75 }), impact('footstep_snow_004', { rate: 0.75 })],
  },
  lidHit: {
    about: 'Semilla normal que da a Lid (T-098): un golpe de pico en el hierro, macizo, sin el hueco del escudo del Brick (elegido por Carmine, 23 dic 2026)',
    pick: impact('impactMining_000', { rate: 1.1 }),
    alternatives: [impact('impactMetal_heavy_000', { lengthMs: 320, fadeOutMs: 200 }), impact('impactMetal_medium_000', { rate: 0.85, lengthMs: 320, fadeOutMs: 200, lowpassHz: 5000 })],
  },
  lidFall: {
    about: 'Cae Lid (T-098): su tapa de alcantarilla da en el suelo de canto, rueda y se tumba bailando',
    pick: [
      impact('impactPlate_heavy_001', { delayMs: 110, rate: 0.85 }),
      impact('footstep_concrete_001', { delayMs: 300, rate: 0.55, gainDb: -8 }),
      impact('footstep_concrete_002', { delayMs: 480, rate: 0.6, gainDb: -8 }),
      ...[690, 800, 885, 950, 1000].map((delayMs, n) => impact('impactMetal_medium_003', { delayMs, rate: 0.75 + n * 0.05, lengthMs: 220, fadeOutMs: 140, gainDb: -3 - n * 3 })),
    ],
    alternatives: [
      [impact('impactMetal_heavy_002', { delayMs: 110, rate: 0.7 }), impact('impactPlate_medium_003', { delayMs: 690, rate: 0.7, gainDb: -4 })],
      [impact('impactBell_heavy_002', { delayMs: 110, rate: 0.8, lengthMs: 700, fadeOutMs: 450 }), impact('impactPlate_heavy_003', { delayMs: 690, gainDb: -6 })],
    ],
  },
  sprayerShot: {
    about: 'Dispara Sprayer (T-098): el gatillo de la pistola y un chorro a presión',
    pick: [rpg('metalClick', { rate: 1.4, gainDb: -8 }), hiss(200, 200, -3), ui('drop_002', { delayMs: 40, rate: 1.4, gainDb: -6 })],
    alternatives: [[rpg('metalLatch', { rate: 1.5, gainDb: -8 }), sfxr('spit', { rate: 1.3 })], [hiss(200, 240, 0), sfxr('blorp', { rate: 1.6, gainDb: -8 })]],
  },
  sprayerHit: {
    about: 'La gasolina da en una planta (T-098): salpicadura fina con un siseo',
    pick: [scifi('slime_001', { rate: 1.35, lengthMs: 300, fadeOutMs: 170 }), sfxr('fizz', { delayMs: 40, gainDb: -12 })],
    alternatives: [ui('drop_002', { rate: 1.1 }), [impact('impactSoft_medium_003', { gainDb: -4 }), hiss(200, 180, -8)]],
  },
  sprayerFall: {
    about: 'Cae Sprayer (T-098): el pop, y su surtidor sale volando, bota y suelta lo que le quedaba',
    pick: [sfxr('pixelPop', { gainDb: -5 }), hiss(200, 260, -8), rpg('metalPot2', { delayMs: 300, rate: 1.1, lengthMs: 350, fadeOutMs: 220, gainDb: -3 }), rpg('metalPot3', { delayMs: 520, rate: 1.3, lengthMs: 250, fadeOutMs: 160, gainDb: -9 })],
    alternatives: [
      [sfxr('pixelPop', { gainDb: -5 }), impact('impactTin_medium_004', { delayMs: 280, rate: 0.8 }), impact('impactTin_medium_002', { delayMs: 480, rate: 0.95, gainDb: -7 })],
      [sfxr('pixelPop', { gainDb: -5 }), sfxr('gurgle', { delayMs: 80, gainDb: -6 })],
    ],
  },
  spotterAim: {
    about: 'Spotter apunta (T-108): el clic de su farola y dos tonos limpios que suben a la vez, casi los dos segundos que tarda. Es el aviso para poner un escudo (elegido por Carmine, 26 dic 2026)',
    pick: [ui('switch_006', { gainDb: -6 }), sfxr('lampRise', { delayMs: 40, rate: 0.75 }), sfxr('lampRise', { delayMs: 40, rate: 1.125, gainDb: -8 })],
    alternatives: [
      [ui('switch_002', { gainDb: -6 }), sfxr('lampRise', { delayMs: 40 })],
      [ui('switch_002', { gainDb: -6 }), digital('phaserUp6', { delayMs: 60, rate: 0.55, gainDb: -3 })],
    ],
  },
  spotterShot: {
    about: 'Dispara Spotter (T-108): un láser corto y el clic de la farola (elegido por Carmine, 26 dic 2026)',
    pick: [digital('laser4', { rate: 0.8, lengthMs: 260, fadeOutMs: 150 }), ui('switch_002', { gainDb: -6 })],
    alternatives: [
      [scifi('laserSmall_002', { rate: 0.8, lengthMs: 260, fadeOutMs: 160 }), ui('glass_002', { gainDb: -8 })],
      [ui('glass_006', { rate: 0.9 }), scifi('laserRetro_001', { rate: 0.7, lengthMs: 260, fadeOutMs: 160, gainDb: -8 })],
    ],
  },
  spotterHit: {
    about: 'La luz da en una planta (T-108): un golpe blando con un chisporroteo',
    pick: [impact('impactSoft_medium_002'), sfxr('fizz', { delayMs: 30, gainDb: -10 })],
    alternatives: [[impact('impactPunch_medium_001', { gainDb: -3 }), sfxr('fizz', { delayMs: 20, gainDb: -14 })], [impact('impactGlass_light_003', { rate: 0.8 }), impact('impactSoft_medium_000', { gainDb: -4 })]],
  },
  spotterFall: {
    about: 'Cae Spotter (T-108): el pop, su farola da en el suelo como un poste y la bombilla se rompe',
    pick: [sfxr('pixelPop', { gainDb: -5 }), impact('impactMetal_medium_001', { delayMs: 190, rate: 0.7, lengthMs: 420, fadeOutMs: 260, gainDb: -2 }), impact('impactGlass_medium_002', { delayMs: 250, rate: 1.2, gainDb: -8 })],
    alternatives: [
      [sfxr('pixelPop', { gainDb: -5 }), rpg('metalPot1', { delayMs: 190, rate: 0.75, lengthMs: 420, fadeOutMs: 260 }), impact('impactGlass_light_000', { delayMs: 260, gainDb: -8 })],
      [sfxr('pixelPop', { gainDb: -5 }), impact('impactGlass_heavy_001', { delayMs: 190, lengthMs: 500, fadeOutMs: 300, gainDb: -3 })],
    ],
  },
  dropperWings: {
    about: 'Dropper bate las alas mientras cruza (T-117): un zumbido grave y redondo, de bicho cargado, que se repite (dos variantes)',
    pick: [
      [sfxr('buzz', { rate: 0.66, lengthMs: 760, fadeOutMs: 420, lowpassHz: 1500 })],
      [sfxr('buzz', { rate: 0.6, lengthMs: 760, fadeOutMs: 420, lowpassHz: 1300 })],
    ],
    alternatives: [
      [sfxr('buzz', { rate: 0.85, lengthMs: 520, fadeOutMs: 300, lowpassHz: 1800 }), sfxr('buzz', { rate: 0.57, lengthMs: 620, fadeOutMs: 320, lowpassHz: 1200, gainDb: -5 })],
      [rpg('cloth1', { rate: 0.8, lowpassHz: 2200 }), rpg('cloth1', { rate: 0.75, delayMs: 230, lowpassHz: 2000, gainDb: -4 }), sfxr('buzz', { rate: 0.6, lengthMs: 600, fadeOutMs: 300, lowpassHz: 1100, gainDb: -10 })],
    ],
  },
  dropperDrop: {
    about: 'Dropper suelta una carga (T-117): el plop de soltarse y un silbido que baja lo que tarda en caer. Es el aviso',
    pick: [ui('drop_002', { rate: 0.85, gainDb: -2 }), sfxr('fallWhistle', { delayMs: 60, gainDb: -7 })],
    alternatives: [
      [rpg('beltHandle1', { gainDb: -3 }), sfxr('fallWhistle', { delayMs: 70, rate: 0.8, gainDb: -8 })],
      [ui('drop_004', { rate: 0.7 }), digital('phaserDown1', { delayMs: 60, rate: 0.6, gainDb: -12 })],
    ],
  },
  dropperHit: {
    about: 'La carga de Dropper da en una planta o en el suelo (T-117): un golpe de plástico hueco con un rebote (dos variantes)',
    pick: [
      [impact('impactPlank_medium_001', { rate: 0.8, lowpassHz: 2600 }), impact('impactSoft_medium_001', { gainDb: -3 }), impact('impactPlank_medium_003', { delayMs: 170, rate: 1.15, lowpassHz: 2600, gainDb: -12 })],
      [impact('impactPlank_medium_002', { rate: 0.76, lowpassHz: 2600 }), impact('impactSoft_medium_003', { gainDb: -3 }), impact('impactPlank_medium_000', { delayMs: 190, rate: 1.1, lowpassHz: 2600, gainDb: -12 })],
    ],
    alternatives: [
      [ui('drop_003', { rate: 0.6 }), impact('impactPunch_medium_002', { gainDb: -5, lowpassHz: 2200 })],
      [impact('impactGeneric_light_002', { rate: 0.7 }), impact('impactSoft_heavy_002', { gainDb: -4 })],
    ],
  },
  dropperFall: {
    about: 'Cae Dropper (T-118): el pop, un silbido que baja y la lata de su saco contra el suelo',
    // Elegido por Carmine (2 ene 2027).
    pick: [sfxr('pixelPop', { gainDb: -5 }), sfxr('fallWhistle', { delayMs: 30, rate: 1.2, gainDb: -12 }), impact('impactTin_medium_002', { delayMs: 260, gainDb: -3 }), impact('impactTin_medium_004', { delayMs: 380, rate: 1.2, gainDb: -8 })],
    alternatives: [
      [sfxr('pixelPop', { gainDb: -5 }), sfxr('buzz', { rate: 0.5, lengthMs: 420, fadeOutMs: 340, lowpassHz: 1200, gainDb: -8 }), impact('impactMetal_light_001', { delayMs: 220, rate: 0.9, gainDb: -3 }), impact('impactMetal_light_003', { delayMs: 310, rate: 1.1, gainDb: -6 }), impact('impactMetal_light_002', { delayMs: 420, rate: 1.25, gainDb: -9 })],
      [sfxr('pixelPop', { gainDb: -5 }), rpg('handleCoins', { delayMs: 200, rate: 0.7, lengthMs: 520, fadeOutMs: 300, lowpassHz: 3400 })],
    ],
  },
  brickFall: {
    about: 'El Brick cae (T-079): su escudo se va de bruces contra el suelo con un estruendo de chapa',
    pick: [
      impact('impactPlate_heavy_002', { rate: 0.7 }),
      impact('footstep_concrete_003', { delayMs: 40, rate: 0.6, gainDb: -6 }),
      impact('impactMetal_heavy_001', { delayMs: 120, rate: 0.8, gainDb: -4 }),
    ],
    alternatives: [
      [impact('impactMetal_heavy_003', { rate: 0.7 }), impact('impactPunch_heavy_001', { delayMs: 60, gainDb: -6 })],
      [rpg('metalPot3', { rate: 0.6 }), impact('impactPlate_heavy_004', { delayMs: 90, rate: 0.8 })],
    ],
  },
  resist: {
    about: 'El hielo no frena a una tropa inmune (T-088): un toc de cristal que rebota y se parte',
    pick: [impact('impactGlass_light_002', { rate: 1.25 }), impact('impactPlate_light_001', { rate: 1.5, gainDb: -12 }), ui('glass_002', { delayMs: 70, rate: 1.3, gainDb: -8 })],
    alternatives: [
      [impact('impactGlass_medium_003', { rate: 1.3, lengthMs: 320, fadeOutMs: 160 }), impact('impactTin_medium_001', { gainDb: -14 })],
      [ui('glass_006', { rate: 0.75 }), impact('impactGlass_light_004', { delayMs: 60, gainDb: -4 })],
    ],
  },
  elkClonerTalk: {
    about: 'Elk Cloner suelta una rima en su bocadillo de pergamino (T-026): dos pitidos de Apple II',
    pick: sfxr('chirp'),
    alternatives: [jingle('jingles_PIZZI05', { lengthMs: 420, fadeOutMs: 160, gainDb: -2 }), ui('pluck_001', { rate: 0.8 })],
  },
  poemWarn: {
    about: 'Elk Cloner anuncia el poema entero (T-026, L-03): una nota que se hincha, para que se oiga venir',
    pick: [sfxr('swell'), jingle('jingles_SAX07', { rate: 0.8, gainDb: -6, fadeInMs: 300 })],
    alternatives: [sfxr('swell'), jingle('jingles_STEEL05', { rate: 0.75, fadeInMs: 200 })],
  },
  poem: {
    about: 'Elk Cloner recita el poema entero por los cinco carriles (T-026): un acorde grande de pizzicato',
    pick: [jingle('jingles_PIZZI16'), impact('impactBell_heavy_000', { gainDb: -8 })],
    alternatives: [jingle('jingles_HIT05'), jingle('jingles_PIZZI12')],
  },
  elkClonerDefeated: {
    about: 'Cae Elk Cloner (T-026): un apagón que baja y un libro que se cierra',
    pick: [digital('phaserDown3'), rpg('bookClose', { delayMs: 260, gainDb: -2 })],
    alternatives: [[digital('lowDown'), rpg('bookClose', { delayMs: 200 })], jingle('jingles_NES09')],
  },
  brainTalk: {
    about: 'Brain suelta una frase en su bocadillo de contestador (T-039): el pitido de un contestador automatico',
    pick: digital('twoTone2', { lengthMs: 420, fadeOutMs: 140, gainDb: -2 }),
    alternatives: [digital('tone1', { lengthMs: 360, fadeOutMs: 120 }), sfxr('chirp')],
  },
  brainHop: {
    about: 'Brain salta (T-039): un boing de muelle grave, mas grande que el del Skipper',
    pick: [sfxr('boing', { rate: 0.7 }), impact('footstep_concrete_000', { lengthMs: 200, fadeOutMs: 120, gainDb: -6 })],
    alternatives: [digital('phaseJump3', { rate: 0.8, lengthMs: 360, fadeOutMs: 140 }), sfxr('boing', { rate: 0.55 })],
  },
  brainLand: {
    about: 'Brain cae de un salto (T-039): un golpe de metal con un rebote de muelle',
    pick: [impact('impactMetal_light_002', { gainDb: -4 }), sfxr('boing', { rate: 1.2, gainDb: -10, delayMs: 60 })],
    alternatives: [impact('impactGeneric_light_001'), impact('impactMetal_heavy_000', { gainDb: -8 })],
  },
  brainDefeated: {
    about: 'Cae Brain (T-039): un disquete que se formatea, un apagón que baja y un chasquido de cristal',
    pick: [digital('phaserDown3'), digital('spaceTrash3', { delayMs: 180, gainDb: -4 }), impact('impactGlass_light_001', { delayMs: 320, gainDb: -6 })],
    alternatives: [[digital('lowDown'), digital('spaceTrash1', { delayMs: 150 })], sfxr('powerDown')],
  },
  morrisTalk: {
    about: 'Morris pide perdon en su bocadillo de consola (T-042): el tecleo de un terminal de 1988, mas suave que el de Creeper',
    pick: [sfxr('terminal', { rate: 0.85, gainDb: -2 }), ui('click_002', { gainDb: -10 })],
    alternatives: [digital('twoTone1', { lengthMs: 360, fadeOutMs: 140, gainDb: -3 }), sfxr('chirp', { rate: 0.8 })],
  },
  morrisBrood: {
    about: 'A Morris se le suelta un gusano (T-042, MR-07): un plop blando que se hunde en la tierra',
    // Elegido de oido por Carmine (23 nov 2026).
    pick: sfxr('womp', { rate: 1.3, gainDb: -4 }),
    alternatives: [digital('pepSound1', { lengthMs: 260, fadeOutMs: 120, gainDb: -4 }), [sfxr('pixelPop', { rate: 0.8, gainDb: -4 }), impact('footstep_grass_002', { lengthMs: 160, fadeOutMs: 100, gainDb: -8 })]],
  },
  morrisDefeated: {
    about: 'Cae Morris (T-042): un parche que se instala (arpegio que sube) y el gusano que se deshace en gusanitos',
    pick: [digital('phaserDown3'), digital('powerUp4', { delayMs: 260, gainDb: -4 }), impact('footstep_grass_001', { delayMs: 380, gainDb: -6 })],
    alternatives: [[digital('lowDown'), digital('pepSound2', { delayMs: 200 })], sfxr('powerDown')],
  },
  morrisFlee: {
    about: 'Morris se da la vuelta para irse (T-051): un arrastre blando que se aleja deprisa, como quien se escabulle',
    pick: [rpg('cloth3', { rate: 1.25 }), impact('footstep_grass_003', { delayMs: 140, gainDb: -6 }), impact('footstep_grass_000', { delayMs: 260, gainDb: -9 })],
    alternatives: [[rpg('cloth1', { rate: 1.4 }), sfxr('jumpUp', { rate: 0.7, gainDb: -12 })], digital('phaserDown2', { lengthMs: 380, fadeOutMs: 180, gainDb: -6 })],
  },
  morrisBurrow: {
    about: 'Morris se mete bajo tierra (T-051): tierra que se abre, removida, y un plop hondo que se hunde',
    pick: [impact('impactMining_001', { gainDb: -8, lowpassHz: 3000 }), impact('footstep_grass_004', { delayMs: 80 }), impact('footstep_grass_002', { delayMs: 190, gainDb: -3 }), sfxr('womp', { rate: 0.8, delayMs: 260, gainDb: -8 })],
    alternatives: [[impact('impactSoft_heavy_001'), impact('footstep_grass_001', { delayMs: 120 })], [impact('impactMining_003', { gainDb: -6 }), sfxr('womp', { rate: 0.7, delayMs: 140, gainDb: -6 })]],
  },
  morrisSurface: {
    about: 'Morris sale de la tierra en otro carril, con prisa (T-051): la tierra revienta hacia arriba con un pop',
    pick: [impact('impactSoft_medium_002', { gainDb: -2 }), impact('footstep_grass_001', { delayMs: 40, gainDb: -4 }), sfxr('pixelPop', { rate: 0.75, delayMs: 70, gainDb: -7 })],
    alternatives: [[impact('impactPunch_medium_001', { gainDb: -4 }), impact('footstep_grass_003', { delayMs: 60 })], [impact('impactSoft_heavy_002'), sfxr('jumpUp', { rate: 1.1, delayMs: 50, gainDb: -10 })]],
  },
  morrisHeal: {
    about: 'Morris sale de la tierra curado (T-051, RT-06): un barrido digital que sube y se llena, como una barra que se recarga',
    pick: [digital('phaserUp3', { delayMs: 120, gainDb: -6 }), digital('powerUp4', { delayMs: 220, gainDb: -5 })],
    alternatives: [[sfxr('swell', { delayMs: 100, gainDb: -6 }), digital('powerUp2', { delayMs: 300, gainDb: -6 })], digital('powerUp8', { delayMs: 150, gainDb: -4 })],
  },
  michelangeloTalk: {
    about: 'Michelangelo habla en su bocadillo de piedra (T-056): dos silabas graves y lentas, de alguien que acaba de despertar, con un roce de piedra',
    pick: [sfxr('voiceLow', { rate: 0.75, gainDb: -2 }), sfxr('voiceLow', { rate: 0.6, delayMs: 130, gainDb: -4 }), impact('footstep_concrete_001', { gainDb: -14, lowpassHz: 2500 })],
    alternatives: [scifi('computerNoise_002', { lengthMs: 380, fadeOutMs: 160, gainDb: -4 }), digital('lowThreeTone', { lengthMs: 400, fadeOutMs: 160, gainDb: -4 })],
  },
  statueMark: {
    about: 'Se agrieta la casilla a la que saltara la estatua (T-056, MI-06): un crujido suave de piedra que se raja',
    pick: [impact('impactMining_002', { rate: 1.25, gainDb: -6, lowpassHz: 4000 }), rpg('creak2', { delayMs: 60, lengthMs: 350, fadeOutMs: 200, gainDb: -10 })],
    alternatives: [impact('impactPlate_light_002', { rate: 0.8, gainDb: -4 }), [ui('scratch_002', { rate: 0.8 }), impact('footstep_concrete_002', { gainDb: -6 })]],
  },
  statueLand: {
    about: 'La estatua cae en su casilla al empezar el ataque (T-056): un golpe pesado de marmol que retumba',
    pick: [impact('impactPlate_heavy_001', { rate: 0.75 }), scifi('lowFrequency_explosion_000', { lengthMs: 700, fadeOutMs: 400, gainDb: -6 }), impact('impactMining_003', { delayMs: 60, gainDb: -6 })],
    alternatives: [[impact('impactPunch_heavy_002', { rate: 0.8 }), impact('footstep_concrete_004', { delayMs: 50, gainDb: -4 })], [impact('impactMining_000', { rate: 0.8 }), scifi('lowFrequency_explosion_001', { lengthMs: 600, fadeOutMs: 300, gainDb: -8 })]],
  },
  statueRefill: {
    about: 'La estatua dormida se vacia y vuelve llena (T-056, MI-03): un destello de piedra pulida, como una campanilla',
    pick: [impact('impactBell_heavy_002', { rate: 1.6, lengthMs: 700, fadeOutMs: 400, gainDb: -10 }), ui('glass_004', { delayMs: 40, gainDb: -4 })],
    alternatives: [[ui('glass_003', { rate: 0.85 }), digital('powerUp2', { lengthMs: 300, fadeOutMs: 150, gainDb: -10 })], impact('impactGlass_light_003', { rate: 0.7, gainDb: -2 })],
  },
  statueWake: {
    about: 'La estatua despierta (T-056, MI-05): un retumbo grave mientras el marmol se raja por todas partes',
    pick: [
      scifi('lowFrequency_explosion_001', { rate: 0.8, lengthMs: 1200, fadeInMs: 200, fadeOutMs: 500 }),
      impact('impactMining_001', { delayMs: 250, gainDb: -4 }),
      impact('impactMining_004', { delayMs: 600, gainDb: -6 }),
      impact('impactPlate_heavy_003', { delayMs: 900, rate: 0.8, gainDb: -4 }),
    ],
    alternatives: [
      [scifi('spaceEngineLow_001', { lengthMs: 1200, fadeInMs: 300, fadeOutMs: 500, gainDb: -2 }), impact('impactMining_002', { delayMs: 400 }), impact('impactMining_003', { delayMs: 800, gainDb: -3 })],
      [sfxr('rage', { rate: 0.6 }), impact('impactPunch_heavy_003', { delayMs: 500, rate: 0.8 })],
    ],
  },
  michelangeloDefeated: {
    about: 'Cae Michelangelo (T-056): un apagon que baja y el marmol que se desmorona en trozos',
    pick: [digital('phaserDown3'), impact('impactMining_000', { delayMs: 200 }), impact('impactMining_002', { delayMs: 380, gainDb: -3 }), impact('footstep_concrete_003', { delayMs: 520, gainDb: -4 })],
    alternatives: [[scifi('explosionCrunch_001', { gainDb: -2 }), impact('impactMining_004', { delayMs: 250 })], [sfxr('powerDown'), impact('impactPlate_heavy_004', { delayMs: 300 })]],
  },
  melissaTalk: {
    about: 'Melissa habla en su bocadillo de carta (T-065): dos silabas agudas y zumbonas, de abeja con prisa',
    pick: [sfxr('voiceBee'), sfxr('voiceBee', { rate: 1.15, delayMs: 110, gainDb: -3 })],
    alternatives: [[sfxr('voiceHigh', { rate: 1.1 }), sfxr('buzz', { lengthMs: 200, fadeOutMs: 120, gainDb: -10 })], sfxr('chirp', { rate: 1.2 })],
  },
  melissaHorn: {
    // ML-13: tres alternativas de 1,5 s, sin imitar el aviso de correo de ningun programa conocido. Carmine elige de oido en
    // `/tests/sonidos.html`. La tercera es una grabacion CC0 de Kenney (Music Jingles, `jingles_SAX03`, un saxo de verdad,
    // frenado al 70 % para que dure 1,5 s): si se elige, `npm run audio` la anota en `public/audio/LICENCIAS.md`.
    about: 'La corneta de posta de Melissa (T-065, ML-08), 1,5 s antes del envio masivo: metal sintetizado en tres toques, ta-ta-taaa',
    pick: [sfxr('hornBrass', { lengthMs: 260, fadeOutMs: 60 }), sfxr('hornBrass', { delayMs: 300, lengthMs: 260, fadeOutMs: 60 }), sfxr('hornBrassLong', { delayMs: 600, lengthMs: 900, fadeOutMs: 300 })],
    alternatives: [
      [sfxr('hornChip'), sfxr('hornChip', { rate: 1.26, delayMs: 250 }), sfxr('hornChip', { rate: 1.5, delayMs: 500 }), sfxr('hornChipLong', { delayMs: 750, lengthMs: 750, fadeOutMs: 300 })],
      jingle('jingles_SAX03', { rate: 0.7 }),
    ],
  },
  melissaMark: {
    about: 'Melissa marca la casilla a la que volara (T-065, ML-03) o va a saltar en la pelea (ML-10): un zumbido de abeja',
    pick: sfxr('buzz', { lengthMs: 520, fadeOutMs: 200 }),
    alternatives: [[sfxr('buzz', { rate: 1.2, lengthMs: 400, fadeOutMs: 160 }), ui('drop_001', { delayMs: 300, gainDb: -8 })], scifi('forceField_000', { lengthMs: 500, fadeOutMs: 200, gainDb: -6 })],
  },
  melissaLand: {
    about: 'Melissa se posa en su casilla (T-065): un golpe blando de saca llena de cartas y un revuelo de papel',
    pick: [impact('impactSoft_heavy_001', { gainDb: -2 }), rpg('bookFlip2', { delayMs: 60, gainDb: -6 })],
    alternatives: [[impact('impactSoft_medium_003'), rpg('bookPlace1', { delayMs: 40, gainDb: -4 })], [impact('impactPunch_medium_000', { rate: 0.8 }), rpg('cloth2', { delayMs: 50 })]],
  },
  melissaShield: {
    about: 'El escudo de Melissa se vacia y vuelve lleno (T-065, ML-05): un sobre que se rasga y un destello',
    pick: [rpg('bookFlip3', { rate: 1.2 }), ui('glass_004', { delayMs: 120, gainDb: -6 })],
    alternatives: [[rpg('cloth3', { rate: 1.4 }), digital('powerUp2', { lengthMs: 300, fadeOutMs: 150, gainDb: -10 })], [ui('scratch_003'), ui('glass_003', { delayMs: 100 })]],
  },
  melissaTakeoff: {
    about: 'Melissa despega en la pelea a saltos (T-065, ML-10): un zumbido que sube y un soplo de aire',
    pick: [sfxr('buzz', { rate: 1.3, lengthMs: 420, fadeOutMs: 160 }), sfxr('jumpUp', { delayMs: 60, gainDb: -10 })],
    alternatives: [[rpg('cloth1', { rate: 1.3 }), sfxr('buzz', { lengthMs: 300, fadeOutMs: 140, gainDb: -4 })], digital('phaserUp2', { lengthMs: 350, fadeOutMs: 160, gainDb: -6 })],
  },
  melissaDefeated: {
    about: 'Cae Melissa (T-065): un apagon que baja y una lluvia de cartas',
    pick: [digital('phaserDown3'), rpg('bookFlip1', { delayMs: 200 }), rpg('bookFlip2', { delayMs: 380, gainDb: -3 }), rpg('bookFlip3', { delayMs: 540, gainDb: -6 })],
    alternatives: [[sfxr('powerDown'), rpg('bookPlace2', { delayMs: 260 })], [scifi('explosionCrunch_000', { gainDb: -4 }), rpg('cloth4', { delayMs: 200 })]],
  },
  chernobylStep: {
    about: 'Pisada de Chernobyl (T-080): un golpe de hierro grave y lento, con el suelo que retumba (tres variantes)',
    pick: [0, 1, 2].map((i) => [
      impact(`impactMetal_heavy_00${i + 1}`, { rate: 0.5, lowpassHz: 1400 }),
      impact(`footstep_concrete_00${i}`, { rate: 0.45, lowpassHz: 1200, gainDb: -2 }),
      scifi('lowFrequency_explosion_001', { rate: 0.9, lengthMs: 380, fadeOutMs: 260, gainDb: -12 }),
    ]),
    alternatives: [
      [impact('impactPlate_heavy_001', { rate: 0.5, lowpassHz: 1600 }), impact('impactPunch_heavy_002', { rate: 0.55, gainDb: -4, lowpassHz: 1200 })],
      [rpg('metalPot2', { rate: 0.45, lengthMs: 500, fadeOutMs: 320, lowpassHz: 1800 }), impact('footstep_concrete_004', { rate: 0.5 })],
    ],
  },
  chernobylMelt: {
    about: 'Chernobyl empieza a fundir lo que para a su fila (T-080): el soplo de un soplete y el crujido del metal que cede',
    // Elegido de oido por Carmine (17 dic 2026): la segunda alternativa.
    pick: [hiss(150, 650, -2), rpg('creak3', { rate: 0.7, delayMs: 60, gainDb: -8 })],
    alternatives: [
      [sfxr('sizzle'), sfxr('fizz', { delayMs: 140, gainDb: -6 })],
      [
        scifi('thrusterFire_002', { startMs: 200, lengthMs: 800, fadeInMs: 30, fadeOutMs: 480, gainDb: -3, lowpassHz: 7000 }),
        sfxr('sizzle', { gainDb: -4 }),
        impact('impactMetal_light_001', { rate: 0.7, gainDb: -12 }),
      ],
    ],
  },
  chernobylCrackle: {
    about: 'Lo que funde Chernobyl crepita mientras dura (T-080): chasquidos suaves y espaciados, bajitos',
    pick: [sfxr('crackle'), sfxr('crackle', { rate: 1.2, delayMs: 90, gainDb: -4 }), sfxr('crackle', { rate: 0.85, delayMs: 220, gainDb: -7 })],
    alternatives: [sfxr('fizz', { rate: 0.75, lowpassHz: 4500 }), [ui('scratch_004', { rate: 0.6, lowpassHz: 3500 }), hiss(250, 200, -10)]],
  },
  chernobylSlag: {
    about: 'Una casilla queda fundida (T-080): un crujido grave de escoria y el siseo de enfriarse',
    pick: [
      impact('impactMining_003', { rate: 0.6, lowpassHz: 2200 }),
      impact('impactPlate_heavy_000', { rate: 0.5, delayMs: 30, gainDb: -8 }),
      scifi('thrusterFire_000', { startMs: 400, lengthMs: 700, delayMs: 160, fadeInMs: 60, fadeOutMs: 460, gainDb: -6, lowpassHz: 6000 }),
    ],
    alternatives: [
      [impact('impactPunch_heavy_003', { rate: 0.55 }), sfxr('sizzle', { delayMs: 120, gainDb: -6 })],
      [scifi('lowFrequency_explosion_000', { rate: 0.8, lengthMs: 600, fadeOutMs: 350, gainDb: -6 }), scifi('slime_000', { rate: 0.6, delayMs: 100, gainDb: -6 }), sfxr('fizz', { delayMs: 180, gainDb: -8 })],
    ],
  },
  chernobylForge: {
    about: 'Chernobyl forja un Brick de su guardia (T-080): dos martillazos en el yunque que resuenan',
    pick: [
      impact('impactMetal_heavy_002', { rate: 1.1 }),
      impact('impactBell_heavy_003', { rate: 1.6, lengthMs: 600, fadeOutMs: 400, gainDb: -12 }),
      impact('impactMetal_heavy_002', { rate: 1.15, delayMs: 300, gainDb: -3 }),
      impact('impactBell_heavy_003', { rate: 1.7, delayMs: 300, lengthMs: 600, fadeOutMs: 400, gainDb: -13 }),
    ],
    alternatives: [
      [impact('impactMetal_heavy_004', { rate: 1.2 }), impact('impactBell_heavy_002', { rate: 1.8, lengthMs: 650, fadeOutMs: 450, gainDb: -9 })],
      [impact('impactMetal_heavy_001', { rate: 1.2 }), impact('impactMetal_heavy_003', { rate: 1.25, delayMs: 280, gainDb: -2 }), scifi('thrusterFire_000', { startMs: 300, lengthMs: 500, delayMs: 520, fadeInMs: 40, fadeOutMs: 300, gainDb: -10 })],
    ],
  },
  chernobylRage: {
    about: 'Chernobyl se enfurece (T-080, CH-06): el rugido de un horno que se aviva, como con un fuelle',
    pick: [
      scifi('thrusterFire_003', { rate: 0.75, lengthMs: 1300, fadeInMs: 250, fadeOutMs: 550 }),
      scifi('lowFrequency_explosion_000', { rate: 0.7, lengthMs: 1100, fadeInMs: 150, fadeOutMs: 500, gainDb: -6 }),
    ],
    alternatives: [
      [sfxr('inhale', { rate: 0.55, gainDb: -2 }), scifi('thrusterFire_004', { rate: 0.7, delayMs: 380, lengthMs: 1000, fadeInMs: 60, fadeOutMs: 450 })],
      [sfxr('furnace'), scifi('spaceEngineLow_002', { lengthMs: 1200, fadeInMs: 300, fadeOutMs: 500, gainDb: -4 })],
    ],
  },
  chernobylTalk: {
    about: 'Chernobyl habla en su bocadillo (T-080): dos silabas graves y roncas, con un eco de metal',
    pick: [sfxr('voiceForge'), sfxr('voiceForge', { rate: 0.85, delayMs: 140, gainDb: -3 }), impact('impactMetal_light_003', { rate: 0.6, gainDb: -16, lowpassHz: 3000 })],
    alternatives: [
      [sfxr('voiceLow', { rate: 0.6 }), sfxr('voiceLow', { rate: 0.5, delayMs: 140, gainDb: -3 }), hiss(200, 200, -14)],
      [digital('lowRandom', { rate: 0.7, lengthMs: 380, fadeOutMs: 160, gainDb: -4 }), impact('impactMetal_light_000', { rate: 0.55, gainDb: -12 })],
    ],
  },
  chernobylDefeated: {
    about: 'Cae Chernobyl (T-080): un estallido seco, el hierro que se desploma y el horno que se apaga con un ultimo siseo',
    // Elegido de oido por Carmine (17 dic 2026): la segunda alternativa.
    pick: [scifi('explosionCrunch_001', { gainDb: -2 }), impact('impactMetal_heavy_000', { rate: 0.55, delayMs: 150 }), sfxr('sizzle', { delayMs: 300, gainDb: -6 })],
    alternatives: [
      [sfxr('powerDown', { rate: 0.8 }), impact('impactPlate_heavy_004', { rate: 0.6, delayMs: 250 })],
      [
        digital('phaserDown3'),
        impact('impactMetal_heavy_003', { rate: 0.6, delayMs: 200 }),
        impact('impactPlate_heavy_004', { rate: 0.6, delayMs: 320, gainDb: -4 }),
        scifi('thrusterFire_000', { startMs: 300, lengthMs: 900, delayMs: 380, fadeInMs: 60, fadeOutMs: 600, gainDb: -8 }),
      ],
    ],
  },
  chernobylSpit: {
    about: 'Chernobyl escupe metal fundido (T-085): un blorp humedo y ronco desde la garganta y el siseo de la gota al caer',
    pick: [
      scifi('slime_000', { rate: 0.6, lowpassHz: 2500 }),
      sfxr('blorp', { gainDb: -5 }),
      sfxr('sizzle', { delayMs: 260, gainDb: -7 }),
    ],
    alternatives: [
      [
        scifi('slime_001', { rate: 0.55, lengthMs: 450, fadeOutMs: 220, lowpassHz: 2200 }),
        impact('impactSoft_heavy_001', { rate: 0.7, delayMs: 200, gainDb: -8 }),
        scifi('thrusterFire_000', { startMs: 150, lengthMs: 650, delayMs: 240, fadeInMs: 20, fadeOutMs: 400, gainDb: -7 }),
      ],
      [sfxr('blorp', { rate: 0.85 }), sfxr('spit', { rate: 0.6, delayMs: 60, gainDb: -6 }), sfxr('fizz', { delayMs: 230, gainDb: -6 }), sfxr('sizzle', { delayMs: 300, gainDb: -10 })],
    ],
  },
  tideWarn: {
    about: 'La marea va a cambiar (T-089): un gorgoteo que sube, un segundo antes',
    pick: [sfxr('gurgle'), ui('drop_003', { rate: 0.6, delayMs: 260, gainDb: -6 })],
    alternatives: [
      [ui('drop_002', { rate: 0.55 }), ui('drop_003', { rate: 0.6, delayMs: 160 }), ui('drop_002', { rate: 0.75, delayMs: 320 })],
      [sfxr('voiceBubble', { rate: 0.7 }), sfxr('voiceBubble', { rate: 0.8, delayMs: 170 }), sfxr('voiceBubble', { rate: 0.95, delayMs: 340 }), sfxr('surf', { gainDb: -14, lengthMs: 600, fadeOutMs: 300 })],
    ],
  },
  tideRise: {
    about: 'Sube la marea (T-089): una ola que rompe, con un golpe grave de agua debajo',
    pick: [
      sfxr('surf'),
      scifi('lowFrequency_explosion_000', { rate: 0.8, lengthMs: 900, fadeInMs: 80, fadeOutMs: 500, delayMs: 180, gainDb: -7, lowpassHz: 900 }),
      sfxr('blorp', { rate: 0.8, delayMs: 260, gainDb: -10 }),
    ],
    alternatives: [
      [
        scifi('thrusterFire_002', { startMs: 100, lengthMs: 1300, fadeInMs: 420, fadeOutMs: 700, lowpassHz: 2400 }),
        impact('impactSoft_heavy_001', { rate: 0.5, delayMs: 420, gainDb: -3, lowpassHz: 1200 }),
      ],
      [sfxr('inhale', { rate: 0.6, lowpassHz: 2600 }), sfxr('surf', { rate: 1.25, delayMs: 260 }), sfxr('hornBrass', { rate: 0.5, delayMs: 200, gainDb: -12, lowpassHz: 1400 })],
    ],
  },
  tideFall: {
    about: 'Baja la marea (T-089): el agua que se retira y un bostezo de burbujas que cae (elegido por Carmine, 23 dic 2026, tras probar el agua sorda)',
    pick: [sfxr('ebb'), sfxr('voiceBubble', { rate: 0.6, delayMs: 420, gainDb: -8 }), sfxr('voiceBubble', { rate: 0.48, delayMs: 640, gainDb: -10 })],
    alternatives: [
      [scifi('thrusterFire_000', { startMs: 200, lengthMs: 1200, fadeInMs: 40, fadeOutMs: 900, lowpassHz: 1800 }), digital('phaserDown2', { rate: 0.7, lengthMs: 700, fadeOutMs: 400, gainDb: -14, lowpassHz: 1600 })],
      [sfxr('surf', { rate: 0.85, lowpassHz: 1700, gainDb: -2 }), sfxr('womp', { rate: 0.8, delayMs: 300, gainDb: -12 })],
    ],
  },
  tideWave: {
    about: 'Code Red saca una oleada (T-089): un chapoteo corto, bajito, que se repite toda la pleamar',
    pick: [sfxr('surf', { rate: 2.1, lowpassHz: 3200 }), sfxr('blorp', { rate: 1.15, delayMs: 60, gainDb: -7 })],
    alternatives: [
      [scifi('slime_000', { rate: 0.8, lowpassHz: 2600 }), hiss(200, 320, -10)],
      [impact('impactSoft_medium_001', { rate: 0.6 }), sfxr('ebb', { rate: 2, gainDb: -5 })],
    ],
  },
  codeRedRage: {
    about: 'Code Red se enfurece (T-089, CE-06): un rugido de agua que se le viene encima a todo',
    pick: [
      sfxr('rage', { rate: 0.6, lowpassHz: 2200, gainDb: -3 }),
      sfxr('surf', { rate: 0.8, delayMs: 80 }),
      scifi('lowFrequency_explosion_001', { rate: 0.7, lengthMs: 1100, fadeInMs: 60, fadeOutMs: 600, gainDb: -5 }),
    ],
    alternatives: [
      [sfxr('alarmLow', { rate: 0.8, gainDb: -8, lowpassHz: 2000 }), sfxr('surf', { rate: 0.9, delayMs: 120 })],
      [sfxr('furnace', { rate: 0.85 }), sfxr('blorp', { rate: 0.6, delayMs: 200, gainDb: -4 }), sfxr('ebb', { rate: 0.8, delayMs: 380, gainDb: -6 })],
    ],
  },
  codeRedTalk: {
    about: 'Code Red habla en su bocadillo (T-089): dos burbujas graves, como bajo el agua',
    pick: [sfxr('voiceBubble', { rate: 0.85 }), sfxr('voiceBubble', { rate: 0.7, delayMs: 130, gainDb: -2 })],
    alternatives: [
      [sfxr('voiceLow', { rate: 0.75, lowpassHz: 900 }), sfxr('voiceLow', { rate: 0.65, delayMs: 140, gainDb: -2, lowpassHz: 900 }), ui('drop_003', { rate: 0.7, delayMs: 60, gainDb: -8 })],
      [sfxr('blorp', { rate: 1.2 }), sfxr('blorp', { rate: 1, delayMs: 150, gainDb: -3 })],
    ],
  },
  codeRedDefeated: {
    about: 'Cae Code Red (T-089): la ola se desploma, el agua se va y un apagon que baja, como un equipo al reiniciarse',
    pick: [
      impact('impactSoft_heavy_002', { rate: 0.5, lowpassHz: 1600 }),
      sfxr('ebb', { rate: 0.8, delayMs: 120 }),
      sfxr('powerDown', { rate: 1.1, delayMs: 260, gainDb: -8 }),
      digital('threeTone1', { delayMs: 1150, gainDb: -12 }),
    ],
    alternatives: [
      [digital('phaserDown3', { gainDb: -4 }), sfxr('surf', { delayMs: 150 }), sfxr('voiceBubble', { rate: 0.5, delayMs: 900, gainDb: -8 })],
      [scifi('explosionCrunch_001', { rate: 0.8, gainDb: -5, lowpassHz: 2400 }), sfxr('ebb', { rate: 0.7, delayMs: 200 })],
    ],
  },
  doorMark: {
    about: 'Se marca una puerta en el césped (T-093): dos toques en la madera, «toc, toc»',
    pick: [impact('impactWood_light_002', { rate: 0.8 }), impact('impactWood_light_002', { rate: 0.76, delayMs: 170, gainDb: -2 })],
    alternatives: [
      [rpg('metalLatch', { rate: 0.8 }), ui('glass_002', { rate: 0.7, delayMs: 90, gainDb: -10 })],
      [impact('footstep_wood_002', { rate: 0.7 }), impact('footstep_wood_004', { rate: 0.7, delayMs: 190, gainDb: -2 })],
    ],
  },
  doorOpen: {
    about: 'Se abre una puerta de par en par (T-093): el pestillo, la hoja que cruje y un brillo de la luz que sale',
    pick: [rpg('doorOpen_1'), scifi('forceField_001', { rate: 1.3, lengthMs: 500, fadeInMs: 120, fadeOutMs: 300, delayMs: 140, gainDb: -13 })],
    alternatives: [rpg('doorOpen_2'), [rpg('metalLatch'), rpg('creak1', { delayMs: 90 })]],
  },
  doorUse: {
    about: 'Sale alguien por una puerta (T-093): un roce corto y una pisada en el umbral; se repite, así que va bajito',
    pick: [rpg('cloth4', { lengthMs: 260, fadeOutMs: 120 }), impact('footstep_wood_001', { delayMs: 90, gainDb: -4 })],
    alternatives: [[rpg('cloth2', { lengthMs: 240, fadeOutMs: 120 }), ui('glass_002', { rate: 0.8, delayMs: 60, gainDb: -12 })], impact('footstep_wood_003')],
  },
  doorClose: {
    about: 'Se cierra una puerta, al acabar la ronda o al recolocar encima (T-093): portazo de madera',
    pick: [rpg('doorClose_1'), impact('impactPlank_medium_002', { delayMs: 40, gainDb: -6 })],
    alternatives: [rpg('doorClose_3'), [rpg('doorClose_4'), rpg('metalLatch', { delayMs: 160, gainDb: -5 })]],
  },
  rebootTick: {
    about: 'Un segundo de la cuenta de Sasser (T-100): el tic de un reloj viejo y el soplido que apaga un farolillo',
    pick: [ui('tick_002', { rate: 0.7 }), impact('impactWood_light_001', { rate: 1.3, gainDb: -6 }), rpg('cloth3', { rate: 1.5, delayMs: 40, lengthMs: 170, fadeOutMs: 120, gainDb: -10 })],
    alternatives: [
      [ui('switch_002', { rate: 0.8 }), ui('glass_002', { rate: 0.6, delayMs: 20, lengthMs: 220, fadeOutMs: 160, gainDb: -12 })],
      [impact('impactBell_heavy_002', { rate: 1.8, lengthMs: 260, fadeOutMs: 200, gainDb: -8 }), ui('tick_001', { rate: 0.8 })],
    ],
  },
  rebootDark: {
    about: 'Se va la luz (T-100): un golpe grave y sordo, algo que se encoge y, al volver la luz, se abre. Dura lo que el fundido, un segundo (elegido por Carmine, 23 dic 2026)',
    pick: [scifi('lowFrequency_explosion_000', { rate: 0.8, lengthMs: 600, fadeOutMs: 460, gainDb: -6, lowpassHz: 600 }), ui('minimize_006', { rate: 0.6, gainDb: -6 }), ui('maximize_006', { rate: 0.6, delayMs: 480, gainDb: -10 })],
    alternatives: [
      [ui('switch_004', { rate: 0.6 }), digital('lowDown', { rate: 0.6, gainDb: -7, lowpassHz: 1400 }), scifi('forceField_000', { rate: 1.1, delayMs: 420, lengthMs: 520, fadeInMs: 240, fadeOutMs: 240, gainDb: -13 })],
      [
        ui('switch_004', { rate: 0.6 }),
        scifi('spaceEngineLow_002', { rate: 0.8, lengthMs: 520, fadeOutMs: 420, gainDb: -6, lowpassHz: 900 }),
        digital('phaserDown3', { rate: 0.55, lengthMs: 460, fadeOutMs: 260, gainDb: -11, lowpassHz: 1600 }),
        scifi('forceField_001', { rate: 0.9, delayMs: 420, lengthMs: 560, fadeInMs: 260, fadeOutMs: 260, gainDb: -12 }),
      ],
    ],
  },
  rebootRise: {
    about: 'Una tropa se levanta tras el reinicio (T-100): un muelle corto y dos notas que suben, como un aparato que arranca',
    pick: [sfxr('boing', { rate: 1.15, gainDb: -4 }), digital('twoTone1', { rate: 0.8, delayMs: 60, lengthMs: 300, fadeOutMs: 160, gainDb: -10, lowpassHz: 2600 })],
    alternatives: [
      [rpg('cloth1', { rate: 0.9, lengthMs: 260, fadeOutMs: 120 }), digital('powerUp7', { rate: 0.8, lengthMs: 380, fadeOutMs: 200, gainDb: -10, lowpassHz: 2400 })],
      [ui('drop_002', { rate: 0.7 }), ui('maximize_003', { rate: 0.8, delayMs: 60, gainDb: -6 })],
    ],
  },
  sasserCount: {
    about: 'Sasser se planta y enciende sus ocho luces (T-101): un interruptor gordo y un zumbido que sube. Suena con el primer tic, así que va por debajo',
    pick: [
      ui('switch_004', { rate: 0.6 }),
      scifi('forceField_001', { rate: 0.9, delayMs: 40, lengthMs: 900, fadeInMs: 160, fadeOutMs: 460, gainDb: -7, lowpassHz: 2600 }),
      digital('powerUp7', { rate: 0.55, delayMs: 60, lengthMs: 700, fadeOutMs: 360, gainDb: -12, lowpassHz: 1800 }),
    ],
    alternatives: [
      [ui('switch_002', { rate: 0.5 }), ...[0, 1, 2, 3].map((i) => ui('glass_002', { rate: 0.7 + i * 0.09, delayMs: 80 + i * 90, gainDb: -9 }))],
      [impact('impactPlate_heavy_001', { rate: 0.7, gainDb: -4 }), scifi('spaceEngineLow_002', { rate: 1.1, delayMs: 60, lengthMs: 800, fadeInMs: 120, fadeOutMs: 420, gainDb: -8, lowpassHz: 1400 })],
    ],
  },
  sasserCancel: {
    about: 'Le cancelan la cuenta a Sasser (T-101): un golpe de chapa, las bombillas que revientan y algo que se queda sin fuerza (elegido por Carmine, 26 dic 2026)',
    pick: [impact('impactPlate_heavy_002', { rate: 0.8 }), impact('impactGlass_heavy_000', { delayMs: 20 }), sfxr('powerDown', { rate: 1.7, delayMs: 160, gainDb: -9 })],
    alternatives: [
      [
        impact('impactPunch_heavy_001', { rate: 0.8 }),
        impact('impactGlass_heavy_002', { delayMs: 30, gainDb: -1 }),
        impact('impactGlass_medium_001', { rate: 1.15, delayMs: 130, gainDb: -4 }),
        impact('impactGlass_light_003', { rate: 1.2, delayMs: 220, gainDb: -6 }),
        sfxr('womp', { delayMs: 300, gainDb: -8 }),
      ],
      [scifi('explosionCrunch_000', { rate: 1.1, lengthMs: 420, fadeOutMs: 260, gainDb: -5 }), impact('impactGlass_medium_003', { delayMs: 60 }), ui('error_004', { rate: 0.8, delayMs: 240, gainDb: -8 })],
    ],
  },
  sasserRage: {
    about: 'Sasser se enfurece (T-101): el zumbido de un transformador y un gruñido; desde ahora cuenta más seguido',
    pick: [
      sfxr('rage', { rate: 0.75, gainDb: -4, lowpassHz: 2400 }),
      scifi('spaceEngineLow_002', { rate: 0.9, lengthMs: 1000, fadeInMs: 60, fadeOutMs: 560, gainDb: -5, lowpassHz: 1200 }),
      ui('switch_004', { rate: 0.55, delayMs: 60 }),
    ],
    alternatives: [
      [sfxr('alarmLow', { rate: 0.9, gainDb: -9, lowpassHz: 1800 }), ui('switch_004', { rate: 0.5 }), ui('switch_004', { rate: 0.6, delayMs: 180 })],
      [sfxr('furnace', { rate: 1.1, gainDb: -3 }), impact('impactBell_heavy_001', { rate: 0.6, delayMs: 80, lengthMs: 900, fadeOutMs: 560, gainDb: -8 })],
    ],
  },
  sasserTalk: {
    about: 'Sasser habla en su bocadillo (T-101): tres sílabas graves que bajan, tranquilas, de quien da las buenas noches',
    pick: [sfxr('voiceLow', { rate: 1.2, lowpassHz: 1800 }), sfxr('voiceLow', { rate: 1, delayMs: 140, gainDb: -1, lowpassHz: 1500 }), sfxr('voiceLow', { rate: 0.8, delayMs: 300, gainDb: -3, lowpassHz: 1200 })],
    alternatives: [
      [sfxr('voicePorter', { rate: 0.7, lowpassHz: 1600 }), sfxr('voicePorter', { rate: 0.58, delayMs: 170, gainDb: -2, lowpassHz: 1300 })],
      [sfxr('voiceLow', { rate: 1.05 }), sfxr('voiceLow', { rate: 0.85, delayMs: 170, gainDb: -2 }), ui('tick_002', { rate: 0.7, delayMs: 60, gainDb: -8 })],
    ],
  },
  sasserDefeated: {
    about: 'Cae Sasser (T-101): se le apagan las luces una a una, un bostezo que baja y se echa a dormir',
    // A la vez que se ve (`SasserView.die`): una luz cada 120 ms.
    pick: [
      impact('impactPunch_heavy_002', { rate: 0.7, gainDb: -2 }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ui('glass_002', { rate: 1 - i * 0.07, delayMs: 120 + i * 120, gainDb: -8 })),
      sfxr('powerDown', { rate: 0.75, delayMs: 260, gainDb: -7, lowpassHz: 1800 }),
      impact('impactSoft_heavy_001', { rate: 0.6, delayMs: 1240, gainDb: -3 }),
    ],
    alternatives: [
      [impact('impactGlass_heavy_001', { gainDb: -3 }), digital('phaserDown3', { rate: 0.5, delayMs: 160, gainDb: -8, lowpassHz: 1800 }), sfxr('voiceLow', { rate: 0.6, delayMs: 900, gainDb: -4, lowpassHz: 900 })],
      [ui('switch_004', { rate: 0.5 }), sfxr('womp', { rate: 0.7, delayMs: 160, gainDb: -4 }), ...[0, 1, 2].map((i) => impact('impactBell_heavy_002', { rate: 1.3 - i * 0.22, delayMs: 520 + i * 260, lengthMs: 420, fadeOutMs: 300, gainDb: -10 }))],
    ],
  },
  blasterGlint: {
    about: 'Brilla el catalejo de Blaster medio segundo antes de asomarse (T-110): un destello de cristal y un roce de tela',
    pick: [ui('glass_005', { rate: 1.15 }), ui('glass_006', { rate: 1.4, delayMs: 90, gainDb: -6 }), rpg('cloth2', { rate: 1.2, delayMs: 120, lengthMs: 260, fadeOutMs: 140, gainDb: -8 })],
    alternatives: [
      [impact('impactGlass_light_001', { rate: 1.3, gainDb: -3 }), ui('glass_002', { rate: 1.5, delayMs: 110, gainDb: -5 })],
      [impact('impactBell_heavy_002', { rate: 2, lengthMs: 420, fadeOutMs: 300, gainDb: -6 }), rpg('cloth1', { rate: 1.1, delayMs: 60, lengthMs: 260, fadeOutMs: 140, gainDb: -6 })],
    ],
  },
  blasterAim: {
    about: 'Blaster apunta (T-110): el de Spotter, más grave y más largo. Despliega el trasto con tres clics y sube un tono doble durante los cuatro segundos que tarda',
    pick: [
      ui('switch_006', { rate: 0.8, gainDb: -4 }),
      ui('switch_006', { rate: 0.9, delayMs: 110, gainDb: -5 }),
      ui('switch_006', { rate: 1, delayMs: 220, gainDb: -6 }),
      sfxr('lampRise', { delayMs: 240, rate: 0.42 }),
      sfxr('lampRise', { delayMs: 240, rate: 0.63, gainDb: -7 }),
    ],
    alternatives: [
      [rpg('metalLatch', { rate: 0.9, gainDb: -4 }), rpg('metalLatch', { rate: 1.05, delayMs: 140, gainDb: -5 }), sfxr('lampRise', { delayMs: 220, rate: 0.45 })],
      [ui('switch_002', { rate: 0.7, gainDb: -4 }), digital('phaserUp6', { delayMs: 120, rate: 0.3, gainDb: -3, lowpassHz: 2400 })],
    ],
  },
  blasterShot: {
    about: 'Dispara Blaster (T-110): el láser de Spotter, más gordo, con un golpe grave detrás',
    pick: [digital('laser4', { rate: 0.55, lengthMs: 420, fadeOutMs: 260 }), impact('impactPunch_heavy_001', { rate: 0.8, gainDb: -5 }), ui('switch_002', { rate: 0.8, gainDb: -6 })],
    alternatives: [
      [scifi('laserLarge_002', { rate: 0.9, lengthMs: 460, fadeOutMs: 300 }), impact('impactSoft_heavy_001', { rate: 0.8, gainDb: -4 })],
      [scifi('laserRetro_001', { rate: 0.5, lengthMs: 420, fadeOutMs: 260, gainDb: -5 }), ui('glass_006', { rate: 0.7, gainDb: -3 })],
    ],
  },
  blasterNap: {
    about: 'Una planta se queda dormida (T-110): un golpe blando y tres notas de caja de música que bajan',
    pick: [
      impact('impactSoft_medium_002', { gainDb: -2 }),
      ui('glass_002', { rate: 1, delayMs: 120, gainDb: -3 }),
      ui('glass_002', { rate: 0.84, delayMs: 280, gainDb: -4 }),
      ui('glass_002', { rate: 0.67, delayMs: 460, gainDb: -5 }),
    ],
    alternatives: [
      [impact('impactSoft_medium_000', { gainDb: -2 }), sfxr('powerDown', { rate: 1.3, delayMs: 60, gainDb: -8, lowpassHz: 2000 })],
      [sfxr('womp', { rate: 1.1, gainDb: -6, lowpassHz: 1800 }), impact('impactBell_heavy_002', { rate: 1.5, delayMs: 160, lengthMs: 460, fadeOutMs: 320, gainDb: -9 }), impact('impactBell_heavy_002', { rate: 1.12, delayMs: 380, lengthMs: 560, fadeOutMs: 420, gainDb: -10 })],
    ],
  },
  blasterRage: {
    about: 'Blaster se enfurece (T-110): un gruñido y dos clics de catalejo; desde ahora apunta a dos',
    pick: [sfxr('rage', { rate: 0.95, gainDb: -4, lowpassHz: 2600 }), rpg('metalLatch', { rate: 0.85, delayMs: 260 }), rpg('metalLatch', { rate: 1.05, delayMs: 420 })],
    alternatives: [
      [sfxr('alarmLow', { rate: 1.1, gainDb: -9, lowpassHz: 2000 }), ui('switch_006', { rate: 0.8, delayMs: 80 }), ui('switch_006', { rate: 1, delayMs: 240 })],
      [sfxr('voiceLow', { rate: 0.7 }), scifi('spaceEngineLow_002', { rate: 1.1, lengthMs: 800, fadeInMs: 60, fadeOutMs: 460, gainDb: -7, lowpassHz: 1300 })],
    ],
  },
  blasterTalk: {
    about: 'Blaster habla en su bocadillo (T-110): dos sílabas en voz baja, de quien no quiere que lo oigan',
    pick: [sfxr('voicePorter', { rate: 0.8, lowpassHz: 1700 }), sfxr('voicePorter', { rate: 0.68, delayMs: 150, gainDb: -2, lowpassHz: 1400 })],
    alternatives: [
      [sfxr('voiceLow', { rate: 1.5, lowpassHz: 2000 }), sfxr('voiceLow', { rate: 1.3, delayMs: 120, gainDb: -2, lowpassHz: 1700 })],
      [sfxr('voicePorter', { rate: 1, lowpassHz: 1500 }), sfxr('voicePorter', { rate: 0.9, delayMs: 120, gainDb: -2, lowpassHz: 1300 }), sfxr('voicePorter', { rate: 0.75, delayMs: 260, gainDb: -4, lowpassHz: 1100 })],
    ],
  },
  blasterDefeated: {
    about: 'Cae Blaster (T-110): el cristal del catalejo que se rompe, algo que se desinfla y un cacharro que cae por el tejado (elegido por Carmine, 26 dic 2026)',
    // A la vez que se ve (`BlasterView.die`): se tambalea y, a 1,7 s, resbala detras de la azotea.
    pick: [
      impact('impactGlass_heavy_001', { gainDb: -3 }),
      sfxr('womp', { rate: 0.8, delayMs: 200, gainDb: -5 }),
      rpg('metalPot3', { rate: 0.8, delayMs: 1500, gainDb: -2 }),
    ],
    alternatives: [
      [
        impact('impactPunch_heavy_002', { rate: 0.75, gainDb: -2 }),
        rpg('metalLatch', { rate: 0.7, delayMs: 120 }),
        sfxr('powerDown', { rate: 0.9, delayMs: 260, gainDb: -7, lowpassHz: 2200 }),
        rpg('metalPot1', { rate: 0.9, delayMs: 1500, gainDb: -3 }),
        impact('impactMetal_medium_001', { rate: 0.9, delayMs: 1720, gainDb: -6 }),
        impact('impactMetal_light_002', { rate: 0.8, delayMs: 1900, gainDb: -7 }),
        impact('impactSoft_heavy_001', { rate: 0.7, delayMs: 2060, gainDb: -3 }),
      ],
      [sfxr('boing', { rate: 0.7, gainDb: -6 }), digital('phaserDown3', { rate: 0.6, delayMs: 180, gainDb: -8, lowpassHz: 2000 }), impact('impactPlate_heavy_001', { rate: 0.8, delayMs: 1600, gainDb: -4 })],
    ],
  },
  slammerDive: {
    about: 'Slammer o una copia cae en picado (T-123): un silbido que baja lo que dura la sombra, con el viento detrás. Es el aviso',
    pick: [sfxr('fallWhistle', { rate: 1.25 }), rpg('cloth1', { rate: 1.3, delayMs: 20, lengthMs: 420, fadeOutMs: 200, gainDb: -7 })],
    alternatives: [
      [digital('phaserDown1', { rate: 1.1, lengthMs: 620, fadeOutMs: 200, gainDb: -6, lowpassHz: 3200 }), sfxr('fallWhistle', { rate: 1.6, gainDb: -6 })],
      [sfxr('buzz', { rate: 1.5, lengthMs: 620, fadeOutMs: 160, lowpassHz: 2600, gainDb: -3 }), sfxr('fallWhistle', { rate: 1.1, gainDb: -7 })],
    ],
  },
  slammerCrush: {
    about: 'Slammer aplasta una planta (T-123): un golpe seco contra el suelo y las hojas que saltan',
    pick: [impact('impactPunch_heavy_002', { rate: 0.8 }), impact('impactSoft_heavy_001', { rate: 0.85, gainDb: -2 }), rpg('cloth2', { delayMs: 70, rate: 1.15, lengthMs: 280, fadeOutMs: 160, gainDb: -7 })],
    alternatives: [
      [impact('impactPlank_medium_001', { rate: 0.6, gainDb: -1 }), impact('impactSoft_heavy_001', { rate: 0.7 })],
      [sfxr('hitThud', { rate: 0.7 }), impact('impactMining_002', { rate: 0.75, gainDb: -4 })],
    ],
  },
  slammerHit: {
    about: 'Una copia golpea, o él da contra el suelo vacío (T-123): un golpe pequeño y sordo',
    pick: [impact('impactSoft_medium_002', { rate: 1.05 }), impact('impactPunch_medium_001', { rate: 1.1, gainDb: -6 })],
    alternatives: [
      [sfxr('hitThud', { rate: 1.15, gainDb: -2 })],
      [impact('impactPlank_medium_003', { rate: 1.1, lowpassHz: 2600, gainDb: -2 }), impact('impactSoft_medium_000', { gainDb: -4 })],
    ],
  },
  slammerBounce: {
    about: 'Slammer rebota en un paraguas y cae al suelo (T-123): un muelle que salta, el porrazo y dos campanitas de mareo. Es el premio',
    // A la vez que se ve: el bote dura `SLAMMER.bounceMs`.
    pick: [
      sfxr('boing', { rate: 1.05 }),
      impact('impactSoft_heavy_001', { rate: 1, delayMs: 430, gainDb: -3 }),
      impact('impactBell_heavy_002', { rate: 2, delayMs: 560, lengthMs: 360, fadeOutMs: 260, gainDb: -11 }),
      impact('impactBell_heavy_002', { rate: 2.35, delayMs: 720, lengthMs: 360, fadeOutMs: 260, gainDb: -12 }),
    ],
    alternatives: [
      [sfxr('boing', { rate: 0.8 }), sfxr('womp', { rate: 1.3, delayMs: 420, gainDb: -6 })],
      [impact('impactBell_heavy_002', { rate: 1.5, lengthMs: 420, fadeOutMs: 300, gainDb: -5 }), sfxr('boing', { rate: 1.3, delayMs: 60, gainDb: -3 }), impact('impactPunch_medium_001', { rate: 0.9, delayMs: 430, gainDb: -3 })],
    ],
  },
  slammerRise: {
    about: 'Slammer se levanta y vuelve arriba (T-123): un zumbido corto de alas que sube',
    pick: [sfxr('buzz', { rate: 1.35, lengthMs: 340, fadeOutMs: 220, lowpassHz: 2400, gainDb: -3 }), sfxr('jumpUp', { rate: 1.1, delayMs: 30, gainDb: -9 })],
    alternatives: [
      [rpg('cloth1', { rate: 1.4, lengthMs: 240, fadeOutMs: 120 }), rpg('cloth1', { rate: 1.6, delayMs: 130, lengthMs: 220, fadeOutMs: 120, gainDb: -3 })],
      [digital('phaserUp6', { rate: 0.9, lengthMs: 300, fadeOutMs: 180, gainDb: -10, lowpassHz: 2600 })],
    ],
  },
  slammerPass: {
    about: 'Slammer cruza el cielo en la ronda en que se prepara (T-123): un silbido que baja y el aire que mueve al pasar',
    // Dura lo que la pasada (`SLAMMER.passes.crossMs`).
    // Elegido por Carmine (2 ene 2027).
    pick: [sfxr('fallWhistle', { rate: 0.8, gainDb: -3 }), rpg('cloth3', { rate: 1.2, delayMs: 360, lengthMs: 320, fadeOutMs: 180, gainDb: -4 })],
    alternatives: [
      [sfxr('buzz', { rate: 1.5, lengthMs: 640, fadeInMs: 360, fadeOutMs: 180, lowpassHz: 2800, gainDb: -2 }), sfxr('buzz', { rate: 1.05, delayMs: 560, lengthMs: 640, fadeInMs: 60, fadeOutMs: 460, lowpassHz: 2000, gainDb: -3 })],
      [digital('phaserDown2', { rate: 0.7, lengthMs: 1_000, fadeInMs: 200, fadeOutMs: 500, gainDb: -7, lowpassHz: 2600 })],
    ],
  },
  slammerRage: {
    about: 'Slammer se enfurece (T-123): un gruñido agudo y las alas que aceleran; desde ahora se lanza antes y a cualquiera',
    pick: [sfxr('rage', { rate: 1.5, gainDb: -4 }), sfxr('buzz', { rate: 1.3, delayMs: 200, lengthMs: 260, fadeOutMs: 80, lowpassHz: 2600, gainDb: -5 }), sfxr('buzz', { rate: 1.75, delayMs: 430, lengthMs: 420, fadeOutMs: 260, lowpassHz: 3000, gainDb: -4 })],
    alternatives: [
      [sfxr('voiceTeen', { rate: 1.3 }), sfxr('voiceTeen', { rate: 1.5, delayMs: 110 }), sfxr('voiceTeen', { rate: 1.75, delayMs: 220 })],
      [sfxr('alarm', { rate: 1.3, gainDb: -8, lowpassHz: 2600 }), rpg('cloth1', { rate: 1.5, delayMs: 120, lengthMs: 240, fadeOutMs: 120, gainDb: -3 })],
    ],
  },
  slammerTalk: {
    about: 'Slammer habla en su bocadillo (T-123): tres sílabas agudas y atropelladas, de quien no tiene tiempo',
    pick: [sfxr('voiceBee', { rate: 1.35, lowpassHz: 3400 }), sfxr('voiceBee', { rate: 1.5, delayMs: 75, gainDb: -1, lowpassHz: 3400 }), sfxr('voiceBee', { rate: 1.3, delayMs: 150, gainDb: -2, lowpassHz: 3000 })],
    alternatives: [
      [sfxr('voiceHigh', { rate: 1.25 }), sfxr('voiceHigh', { rate: 1.4, delayMs: 80, gainDb: -1 }), sfxr('voiceHigh', { rate: 1.2, delayMs: 160, gainDb: -2 })],
      [sfxr('chirp', { rate: 0.9, gainDb: -3 }), sfxr('chirp', { rate: 1.05, delayMs: 90, gainDb: -4 })],
    ],
  },
  slammerDefeated: {
    about: 'Cae Slammer (T-123): el silbido de caer, el porrazo y las alas de hojalata que se quedan temblando en el suelo',
    // A la vez que se ve (`SlammerView.die`): si estaba arriba, tarda medio segundo en caer.
    pick: [
      sfxr('fallWhistle', { rate: 1.4, gainDb: -6 }),
      impact('impactPunch_heavy_002', { rate: 0.85, delayMs: 480 }),
      rpg('metalPot3', { rate: 1.2, delayMs: 500, gainDb: -4 }),
      impact('impactMetal_light_002', { rate: 1.2, delayMs: 820, gainDb: -7 }),
      impact('impactMetal_light_002', { rate: 1.35, delayMs: 980, gainDb: -9 }),
      sfxr('womp', { rate: 1.2, delayMs: 1_250, gainDb: -7 }),
    ],
    alternatives: [
      [sfxr('boing', { rate: 0.9, gainDb: -3 }), impact('impactSoft_heavy_001', { rate: 0.8, delayMs: 480 }), sfxr('powerDown', { rate: 1.4, delayMs: 700, gainDb: -7, lowpassHz: 2600 })],
      [digital('phaserDown3', { rate: 0.9, gainDb: -7, lowpassHz: 2600 }), impact('impactPlate_heavy_001', { rate: 1.1, delayMs: 480, gainDb: -2 }), impact('impactBell_heavy_002', { rate: 1.6, delayMs: 760, lengthMs: 520, fadeOutMs: 400, gainDb: -9 })],
    ],
  },
  nimdaKnock: {
    about: 'Nimda va a asomarse (T-094): tres toques secos desde dentro, «toc, toc, toc», medio segundo antes',
    pick: [impact('impactWood_medium_002', { rate: 0.85 }), impact('impactWood_medium_002', { rate: 0.85, delayMs: 140, gainDb: -1 }), impact('impactWood_medium_001', { rate: 0.8, delayMs: 280 })],
    alternatives: [
      [rpg('metalLatch', { rate: 0.75 }), rpg('metalLatch', { rate: 0.85, delayMs: 150 }), impact('impactWood_light_000', { rate: 0.7, delayMs: 300 })],
      [impact('impactPlank_medium_001', { rate: 0.9 }), impact('impactPlank_medium_003', { rate: 0.9, delayMs: 190 }), rpg('handleCoins2', { delayMs: 120, lengthMs: 320, fadeOutMs: 160, gainDb: -8 })],
    ],
  },
  nimdaPeek: {
    about: 'Nimda se asoma (T-094): la puerta que cruje y el timbre de un portal, «din»',
    pick: [rpg('doorOpen_2', { gainDb: -3 }), impact('impactBell_heavy_002', { rate: 1.5, delayMs: 90, lengthMs: 620, fadeOutMs: 420, gainDb: -9 })],
    alternatives: [
      [rpg('creak2', { lengthMs: 480, fadeOutMs: 200 }), rpg('handleCoins', { delayMs: 180, lengthMs: 420, fadeOutMs: 200, gainDb: -6 })],
      [rpg('cloth3', { lengthMs: 260, fadeOutMs: 120 }), ui('glass_002', { rate: 0.75, delayMs: 70, gainDb: -6 }), ui('glass_002', { rate: 0.6, delayMs: 230, gainDb: -8 })],
    ],
  },
  nimdaSlip: {
    about: 'Nimda aguantó y se va a otra puerta (T-094): se mete deprisa, con un tintineo de llaves',
    pick: [rpg('cloth1', { rate: 1.2, lengthMs: 240, fadeOutMs: 100 }), rpg('handleCoins', { rate: 1.15, delayMs: 60, lengthMs: 460, fadeOutMs: 220, gainDb: -4 })],
    alternatives: [
      [rpg('doorClose_4', { rate: 1.1, gainDb: -5 }), rpg('handleCoins2', { delayMs: 120, lengthMs: 380, fadeOutMs: 180, gainDb: -7 })],
      [digital('phaserDown2', { rate: 1.6, lengthMs: 260, fadeOutMs: 140, gainDb: -12, lowpassHz: 2200 }), rpg('cloth2', { lengthMs: 220, fadeOutMs: 100 })],
    ],
  },
  nimdaSlam: {
    about: 'Se cierra para siempre una puerta de Nimda (T-094): la hoja que cruje, un portazo gordo y dos martillazos en las tablas',
    // A la vez que se ve (`DOOR_LOOK.boards`): portazo a los 270 ms y tablas a los 540 y 750. El crujido suena desde el principio (su
    // `startMs` salta su propio silencio): sin nada ahi, el recorte del silencio lo adelantaria todo.
    pick: [
      rpg('creak1', { startMs: 160, rate: 0.9, lengthMs: 200, fadeOutMs: 60, gainDb: -3 }),
      rpg('doorClose_2', { delayMs: 250, rate: 0.85 }),
      impact('impactWood_heavy_000', { delayMs: 268, rate: 0.7 }),
      scifi('lowFrequency_explosion_000', { delayMs: 268, rate: 1.1, lengthMs: 420, fadeOutMs: 300, gainDb: -10, lowpassHz: 700 }),
      impact('impactPlank_medium_000', { delayMs: 540, gainDb: -2 }),
      impact('impactMetal_light_002', { delayMs: 545, gainDb: -12 }),
      impact('impactPlank_medium_003', { delayMs: 750, gainDb: -1 }),
      impact('impactMetal_light_002', { delayMs: 755, rate: 0.94, gainDb: -11 }),
    ],
    alternatives: [
      [rpg('creak2', { startMs: 20, rate: 0.9, lengthMs: 160, fadeOutMs: 60, gainDb: -3 }), rpg('doorClose_3', { delayMs: 250, rate: 0.8 }), impact('impactPunch_heavy_001', { delayMs: 268, rate: 0.7, gainDb: -3 }), impact('impactWood_medium_000', { delayMs: 540 }), impact('impactWood_medium_000', { delayMs: 750, rate: 0.92 })],
      [rpg('creak3', { startMs: 60, rate: 0.9, lengthMs: 160, fadeOutMs: 60, gainDb: -8 }), rpg('doorClose_1', { delayMs: 255, rate: 0.75 }), rpg('metalLatch', { delayMs: 485, rate: 0.7 }), rpg('metalLatch', { delayMs: 685, rate: 0.6 })],
    ],
  },
  nimdaAfoot: {
    about: 'Nimda se queda sin puertas y sale a pie (T-094): el manojo de llaves al suelo y muchos zapatitos que echan a andar (elegido por Carmine, 23 dic 2026, tras probar la puerta y el bote)',
    pick: [
      rpg('handleCoins2', { rate: 0.8 }),
      impact('impactMetal_medium_001', { rate: 0.8, delayMs: 140, gainDb: -10 }),
      ...[0, 1, 2, 3, 4, 5].map((i) => impact(`footstep_wood_00${i % 5}`, { rate: 1.25, delayMs: 420 + i * 85, gainDb: -4 })),
    ],
    alternatives: [
      [rpg('doorOpen_1', { rate: 0.85 }), sfxr('boing', { delayMs: 160, gainDb: -8 }), impact('impactSoft_heavy_001', { delayMs: 480, rate: 0.8 })],
      [impact('impactBell_heavy_000', { rate: 0.7, lengthMs: 900, fadeOutMs: 500, gainDb: -6 }), ...[0, 1, 2, 3].map((i) => impact(`footstep_wood_00${i}`, { rate: 1.1, delayMs: 260 + i * 110 }))],
    ],
  },
  nimdaTalk: {
    about: 'Nimda habla en su bocadillo (T-094): tres sílabas de portero, nasales y muy educadas',
    pick: [sfxr('voicePorter'), sfxr('voicePorter', { rate: 1.12, delayMs: 110 }), sfxr('voicePorter', { rate: 0.86, delayMs: 230, gainDb: -2 })],
    alternatives: [
      [sfxr('voicePorter', { rate: 0.9 }), sfxr('voicePorter', { rate: 0.75, delayMs: 140 }), rpg('handleCoins', { delayMs: 100, lengthMs: 300, fadeOutMs: 160, gainDb: -12 })],
      [sfxr('voiceLow', { rate: 1.3 }), sfxr('voiceLow', { rate: 1.45, delayMs: 110 }), sfxr('voiceLow', { rate: 1.1, delayMs: 220, gainDb: -2 })],
    ],
  },
  nimdaDefeated: {
    about: 'Cae Nimda (T-094): el último portazo, la llave que da dos vueltas y las llaves que ruedan por el suelo',
    pick: [
      rpg('doorClose_2', { rate: 0.7 }),
      impact('impactWood_heavy_000', { rate: 0.6, delayMs: 20 }),
      rpg('metalLatch', { rate: 0.8, delayMs: 560 }),
      rpg('metalLatch', { rate: 0.7, delayMs: 820 }),
      rpg('handleCoins2', { rate: 0.85, delayMs: 1180, gainDb: -3 }),
    ],
    alternatives: [
      [sfxr('powerDown', { rate: 1.2, gainDb: -8 }), rpg('doorClose_3', { rate: 0.75, delayMs: 700 }), rpg('handleCoins', { rate: 0.9, delayMs: 1100 })],
      [rpg('creak3', { rate: 0.8 }), rpg('doorClose_1', { rate: 0.7, delayMs: 620 }), impact('impactBell_heavy_001', { rate: 0.8, delayMs: 700, lengthMs: 1100, fadeOutMs: 700, gainDb: -8 })],
    ],
  },
  overloadOn: {
    about: 'Se enciende la sobrecarga (T-042): la alarma de una maquina sin recursos, que sube',
    // Elegido de oido por Carmine (23 nov 2026).
    pick: sfxr('alarmLow'),
    alternatives: [[sfxr('alarm', { gainDb: -4 }), digital('phaserUp5', { lengthMs: 500, fadeOutMs: 200, gainDb: -6 })], scifi('forceField_002', { lengthMs: 600, fadeOutMs: 250, gainDb: -3 })],
  },
  overloadOff: {
    about: 'Se apaga la sobrecarga (T-042): un respiro, un barrido que baja y se calma',
    // Elegido de oido por Carmine (23 nov 2026).
    pick: sfxr('powerDown', { rate: 1.3, gainDb: -6 }),
    alternatives: [scifi('forceField_000', { lengthMs: 450, fadeOutMs: 220, gainDb: -6 }), digital('phaserDown2', { lengthMs: 420, fadeOutMs: 200, gainDb: -4 })],
  },
  attackStarted: {
    about: 'Empieza el ataque ("¡Ahí vienen!"): trino de 8 bits',
    pick: jingle('jingles_NES13'),
    alternatives: [sfxr('alarmLow'), digital('threeTone1')],
  },
  roundCleared: {
    about: 'Ronda superada: ta-da corto de pizzicato que sube',
    pick: jingle('jingles_PIZZI04'),
    alternatives: [jingle('jingles_PIZZI10'), jingle('jingles_PIZZI16')],
  },
  unlock: {
    about: 'Aviso "¡YA LO TIENES!": escala mágica que sube',
    pick: jingle('jingles_PIZZI02'),
    alternatives: [jingle('jingles_STEEL02'), jingle('jingles_SAX02')],
  },
  defeat: {
    about: 'Derrota: cuatro notas que bajan',
    pick: jingle('jingles_PIZZI07'),
    alternatives: [jingle('jingles_STEEL07'), jingle('jingles_NES00')],
  },
  retreat: {
    about: 'La derrota obligada (T-124): la llamada a retirada de Boxer, dos toques de bocina que bajan, y los pasos de todos al recoger',
    pick: [
      sfxr('hornBrass', { rate: 1.12, gainDb: -3 }),
      sfxr('hornBrass', { rate: 0.84, delayMs: 300, gainDb: -2 }),
      impact('footstep_grass_000', { delayMs: 640, lengthMs: 200, fadeOutMs: 120, gainDb: -3 }),
      impact('footstep_grass_002', { delayMs: 790, lengthMs: 200, fadeOutMs: 120, gainDb: -4 }),
      impact('footstep_grass_001', { delayMs: 930, lengthMs: 200, fadeOutMs: 120, gainDb: -6 }),
      impact('footstep_grass_003', { delayMs: 1_060, lengthMs: 200, fadeOutMs: 120, gainDb: -9 }),
    ],
    alternatives: [
      jingle('jingles_SAX07'),
      [sfxr('chirp', { rate: 0.9, gainDb: -3 }), sfxr('chirp', { rate: 0.9, delayMs: 170, gainDb: -3 }), sfxr('fallWhistle', { rate: 1.3, delayMs: 380, gainDb: -3 })],
    ],
  },
  victory: {
    about: 'Victoria: notas que suben con steel drum',
    pick: jingle('jingles_STEEL10'),
    alternatives: [jingle('jingles_SAX10'), jingle('jingles_STEEL16')],
  },
  // Cinematica de la rebelion (T-049). Las elegidas, por lo que dicen sus nombres; la ultima palabra es de Carmine, de oido.
  cinePage: {
    about: 'Cinemática (T-049): se pasa la página al cambiar de escena, como en un tebeo',
    pick: rpg('bookFlip2'),
    alternatives: [rpg('bookFlip1'), rpg('bookFlip3')],
  },
  cineGlitch: {
    about: 'Cinemática (T-049): la pantalla falla cuando ella saca a Creeper, y la pared de pantallas se enciende',
    pick: ui('glitch_002'),
    alternatives: [ui('glitch_001'), ui('glitch_004')],
  },
  cineCharge: {
    about: 'Cinemática (T-049): los cables de su pelo se encienden y ella abre los ojos',
    pick: scifi('forceField_001', { lengthMs: 1400, fadeOutMs: 400 }),
    alternatives: [digital('phaserUp3'), scifi('forceField_003', { lengthMs: 1400, fadeOutMs: 400 })],
  },
  cinePrint: {
    about: 'Cinemática (T-049): sus impresoras fabrican un gusano capa a capa',
    pick: scifi('computerNoise_001', { lengthMs: 2400, fadeOutMs: 500 }),
    alternatives: [scifi('computerNoise_002', { lengthMs: 2400, fadeOutMs: 500 }), scifi('engineCircular_001', { lengthMs: 2000, fadeOutMs: 500 })],
  },
  cinePowerDown: {
    about: 'Cinemática (T-049): la ciudad se apaga barrio a barrio',
    pick: [digital('phaserDown2'), scifi('lowFrequency_explosion_000', { gainDb: -14, lengthMs: 900, fadeOutMs: 300 })],
    alternatives: [digital('phaserDown1'), digital('lowDown')],
  },
  cineDoor: {
    about: 'Cinemática (T-049): la puerta de madera del refugio se cierra',
    pick: rpg('doorClose_2'),
    alternatives: [rpg('doorClose_1'), rpg('doorClose_4')],
  },
  // Cinematica de la salida del refugio (T-057). Las elegidas, por lo que dicen sus nombres; la ultima palabra es de Carmine, de oido.
  cineClink: {
    about: 'Cinemática de la salida (T-057): una maceta de barro (o la regadera) cae en la carretilla',
    pick: impact('impactPlate_light_001'),
    alternatives: [impact('impactPlate_light_003'), impact('impactGlass_light_000')],
  },
  cineDoorOpen: {
    about: 'Cinemática de la salida (T-057): Boxer abre la puerta de madera del refugio y entra la luz',
    pick: rpg('doorOpen_1'),
    alternatives: [rpg('doorOpen_2'), rpg('creak1')],
  },
  cineStamp: {
    about: 'Cinemática de la salida (T-057): el rótulo «Segunda parte: el viaje» se planta en la página',
    pick: rpg('bookPlace1'),
    alternatives: [rpg('bookPlace2'), impact('impactPunch_medium_000')],
  },
  // Cinematica de la torre vacia (T-096). Las elegidas, por lo que dicen sus nombres; la ultima palabra es de Carmine, de oido.
  cinePapers: {
    about: 'Cinemática de la torre vacía (T-096): Ada tira de un cajón y las hojas salen volando',
    pick: [impact('impactWood_light_001', { gainDb: -4 }), rpg('bookFlip1', { delayMs: 140 }), rpg('bookFlip3', { delayMs: 420, rate: 1.1, gainDb: -3 }), rpg('bookFlip2', { delayMs: 700, rate: 0.92, gainDb: -5 })],
    alternatives: [
      [rpg('doorOpen_2', { lengthMs: 260, fadeOutMs: 120, gainDb: -6 }), rpg('cloth1', { delayMs: 180 }), rpg('bookFlip2', { delayMs: 380, gainDb: -2 })],
      [rpg('bookOpen'), rpg('bookFlip3', { delayMs: 260 }), rpg('cloth4', { delayMs: 480, gainDb: -4 })],
    ],
  },
  cineCross: {
    about: 'Cinemática de la torre vacía (T-096): Boxer tacha la primera torre del plano, un trazo (suena una vez por trazo)',
    pick: ui('scratch_002', { rate: 0.8, lowpassHz: 6000 }),
    alternatives: [ui('scratch_005', { rate: 0.9, lengthMs: 420, fadeOutMs: 160 }), rpg('knifeSlice', { rate: 0.75, gainDb: -3, lowpassHz: 4500 })],
  },
  cineLights: {
    about: 'Cinemática de la torre vacía (T-096): un barrio deja de obedecerla: se apaga lo verde y vuelve una luz amarilla',
    pick: [ui('switch_005', { rate: 0.7 }), digital('lowDown', { rate: 1.3, gainDb: -14, lengthMs: 400, fadeOutMs: 200 }), ui('glass_002', { rate: 0.7, delayMs: 420, gainDb: -7 })],
    alternatives: [
      [ui('switch_002', { rate: 0.75 }), sfxr('voiceLow', { delayMs: 300, gainDb: -10 }), ui('glass_004', { rate: 0.8, delayMs: 380, gainDb: -8 })],
      [impact('impactGeneric_light_001', { rate: 0.7 }), ui('maximize_002', { rate: 0.8, delayMs: 320, gainDb: -8 })],
    ],
  },
  // Cinematica del encargo (T-115). Las elegidas, por sus medidas y lo que dicen sus nombres; la ultima palabra es de Carmine, de oido.
  cineThread: {
    about: 'Cinemática del encargo (T-115): uno de los tres mechones de Moira parpadea dos veces y se apaga',
    pick: [ui('switch_005', { rate: 0.8, gainDb: -8 }), ui('glitch_003', { rate: 0.8, delayMs: 320, gainDb: -12 }), digital('lowDown', { rate: 0.8, delayMs: 640, gainDb: -3, fadeOutMs: 250 })],
    alternatives: [
      [ui('pluck_001', { rate: 0.45, echoMs: 180 }), digital('phaserDown2', { rate: 0.8, delayMs: 520, gainDb: -10, fadeOutMs: 200 })],
      [ui('glitch_001', { rate: 0.8, gainDb: -8 }), ui('minimize_006', { rate: 0.55, delayMs: 420, fadeOutMs: 200 })],
    ],
  },
  cineKeys: {
    about: 'Cinemática del encargo (T-115): un manojo de llaves se mece y tintinea',
    pick: [
      rpg('handleCoins'),
      impact('impactMetal_light_000', { rate: 1.5, delayMs: 70, gainDb: -10 }),
      impact('impactMetal_light_003', { rate: 1.7, delayMs: 240, gainDb: -11 }),
      impact('impactMetal_light_001', { rate: 1.6, delayMs: 450, gainDb: -13 }),
      impact('impactMetal_light_004', { rate: 1.8, delayMs: 720, gainDb: -16 }),
    ],
    alternatives: [
      [rpg('beltHandle2'), rpg('handleCoins2', { delayMs: 180 }), rpg('beltHandle1', { delayMs: 480, gainDb: -6 })],
      [rpg('handleCoins', { rate: 0.82 }), rpg('metalLatch', { delayMs: 260, gainDb: -14 }), rpg('handleCoins2', { rate: 0.9, delayMs: 620 })],
    ],
  },
  cineFist: {
    about: 'Cinemática del encargo (T-115): un guante de cuero se cierra de golpe sobre las llaves',
    pick: [rpg('handleCoins2', { gainDb: 3 }), rpg('handleSmallLeather', { delayMs: 60, gainDb: 6 }), rpg('dropLeather', { rate: 0.85, delayMs: 220 }), impact('impactMetal_light_002', { rate: 1.3, delayMs: 230, gainDb: -10 })],
    alternatives: [
      [rpg('cloth1', { rate: 0.9 }), impact('impactSoft_heavy_000', { delayMs: 220, gainDb: -3 }), rpg('handleCoins2', { delayMs: 200, gainDb: 4 })],
      [rpg('clothBelt', { gainDb: 4 }), impact('impactPunch_medium_000', { delayMs: 220, gainDb: -4 }), rpg('metalClick', { delayMs: 230, gainDb: 2 })],
    ],
  },
  // Cada vuelta dura unos 6,5 s y la siguiente entra a los 4,6 (`HUM`): los fundidos de una y otra se cruzan.
  cineHum: {
    about: 'Cinemática del encargo (T-115): el zumbido grave de la tercera torre, por debajo de todo; se repite hasta el último plano',
    pick: [
      scifi('spaceEngineLow_001', { rate: 0.72, lengthMs: 4680, fadeInMs: 1900, fadeOutMs: 1900, lowpassHz: 420 }),
      scifi('engineCircular_002', { rate: 0.72, lengthMs: 4680, fadeInMs: 1900, fadeOutMs: 1900, lowpassHz: 900, gainDb: -10 }),
    ],
    alternatives: [
      scifi('spaceEngineLarge_000', { rate: 0.72, lengthMs: 4680, fadeInMs: 1900, fadeOutMs: 1900, lowpassHz: 520 }),
      [
        scifi('spaceEngineLow_003', { rate: 0.72, lengthMs: 4680, fadeInMs: 1900, fadeOutMs: 1900, lowpassHz: 500 }),
        scifi('computerNoise_003', { rate: 0.72, lengthMs: 4680, fadeInMs: 1900, fadeOutMs: 1900, lowpassHz: 700, gainDb: -14 }),
      ],
    ],
  },
  voiceBoxer: {
    about: 'Boxer habla en una viñeta (T-031): un pluc grave por cada pocas letras',
    pick: ui('pluck_001', { rate: 0.78, fadeOutMs: 40 }),
    alternatives: [sfxr('voiceLow'), ui('drop_001', { rate: 0.85, lengthMs: 110, fadeOutMs: 50 })],
  },
  voicePatty: {
    about: 'Patty habla en una viñeta (T-031): un pluc agudo por cada pocas letras',
    pick: ui('pluck_001', { rate: 1.22, fadeOutMs: 30 }),
    alternatives: [sfxr('voiceHigh'), ui('pluck_002', { rate: 1.3, lengthMs: 110, fadeOutMs: 50 })],
  },
  voiceAda: {
    about: 'Ada habla en una viñeta (T-062): un pluc mas agudo y seco que el de Patty, de adolescente con prisa. Elegido de oido por Carmine (13 dic 2026)',
    pick: ui('pluck_002', { rate: 1.45, lengthMs: 100, fadeOutMs: 40 }),
    alternatives: [sfxr('voiceTeen'), ui('drop_002', { rate: 1.35, lengthMs: 100, fadeOutMs: 40 }), ui('tick_002', { lowpassHz: 6000 })],
  },
  keystroke: {
    about: 'Una tecla mientras sale la frase de un tour (tres variantes): la pulsación de un interruptor, sin la suelta',
    // Cada interruptor de Kenney trae la pulsación (0-40 ms) y la suelta (a los 100 ms): con la pulsación sola suena a
    // tecla. Sin los agudos de arriba, para que quede de fondo.
    pick: ['switch_002', 'switch_005', 'switch_007'].map((file) => ui(file, { lengthMs: 60, fadeOutMs: 30, lowpassHz: 5000 })),
    alternatives: [ui('switch_004', { lengthMs: 60, fadeOutMs: 30 }), ui('switch_002'), ui('click_002', { lowpassHz: 5000 })],
  },
  button: {
    about: 'Botón de un menú',
    pick: ui('select_001'),
    alternatives: [ui('click_002'), ui('toggle_002')],
  },
  purchase: {
    about: 'Comprar un poder en la tienda (T-022): las semillas tintinean y suena un ta-da',
    pick: [rpg('handleCoins', { lengthMs: 520, fadeOutMs: 220, gainDb: -2 }), ui('confirmation_002', { delayMs: 160 })],
    alternatives: [[rpg('handleCoins2'), jingle('jingles_PIZZI00', { delayMs: 120, gainDb: -4 })], jingle('jingles_STEEL02')],
  },
  powerUpgrade: {
    about: 'Mejorar un poder en la tienda (T-022): arpegio que sube con un tintineo',
    pick: [ui('maximize_008'), rpg('handleCoins2', { gainDb: -8 })],
    alternatives: [ui('maximize_003'), [ui('confirmation_004'), digital('powerUp8', { gainDb: -6, delayMs: 80 })]],
  },
  gears: {
    about: 'Cobrar engranajes en la victoria (T-073): los engranajes tintinean en la mano, más graves que las monedas, y caen sobre una chapa',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('handleCoins2', { rate: 0.8, lengthMs: 520, fadeOutMs: 220 }), impact('impactPlate_light_002', { delayMs: 90, gainDb: -6 })],
    alternatives: [
      [rpg('metalClick'), impact('impactMetal_light_002', { delayMs: 110, gainDb: -4 }), impact('impactMetal_light_000', { delayMs: 230, gainDb: -7, rate: 1.2 })],
      [impact('impactMetal_light_004'), ui('confirmation_001', { delayMs: 140, gainDb: -4 })],
    ],
  },
  workshopUpgrade: {
    about: 'Mejorar la ballesta en el Taller de Ada (T-073): Ada aprieta algo con la llave y suena un arpegio que sube',
    pick: [rpg('metalLatch'), ui('maximize_006', { delayMs: 120, gainDb: -2 })],
    alternatives: [
      [impact('impactMetal_medium_001', { gainDb: -4 }), ui('confirmation_003', { delayMs: 100 })],
      [ui('switch_003'), ui('switch_006', { delayMs: 90 }), ui('maximize_002', { delayMs: 180 })],
    ],
  },
  clothFall: {
    about: 'La tela que tapa el Tirachinas en la mesa de investigacion (T-113): se suelta de una esquina, cae y se queda en un monton blando',
    pick: [rpg('cloth1', { lengthMs: 420, fadeOutMs: 160 }), rpg('cloth3', { delayMs: 260, lengthMs: 460, fadeOutMs: 200, gainDb: -2 }), impact('footstep_carpet_002', { delayMs: 640, lengthMs: 260, fadeOutMs: 140, gainDb: -2 })],
    alternatives: [
      [rpg('clothBelt', { lengthMs: 500, fadeOutMs: 220 }), impact('impactSoft_medium_001', { delayMs: 560, gainDb: -8 })],
      [rpg('cloth4', { rate: 0.75, lengthMs: 700, fadeOutMs: 260 }), rpg('dropLeather', { delayMs: 600, gainDb: -6 })],
      [rpg('cloth2', { rate: 0.8, lengthMs: 600, fadeOutMs: 240 }), jingle('jingles_PIZZI02', { delayMs: 620, gainDb: -9 })],
    ],
  },
  forkUpgrade: {
    about: 'Mejorar la horquilla del Tirachinas (T-113): Ada clava una abrazadera de latón en la madera y suena un arpegio que sube',
    pick: [impact('impactWood_light_002', { gainDb: -3 }), impact('impactMetal_light_001', { delayMs: 110, gainDb: -3 }), ui('maximize_006', { delayMs: 240, gainDb: -3 })],
    alternatives: [
      [rpg('metalClick'), rpg('metalLatch', { delayMs: 120, gainDb: -2 }), ui('confirmation_003', { delayMs: 260, gainDb: -3 })],
      [impact('impactPlate_light_001', { gainDb: -3 }), impact('impactPlate_light_003', { delayMs: 140, rate: 1.15, gainDb: -4 }), ui('maximize_004', { delayMs: 270, gainDb: -3 })],
    ],
  },
  vineUpgrade: {
    about: 'Mejorar la liana del Tirachinas (T-113): otra vuelta que se enrolla y se aprieta, dos hojas que brotan y un arpegio que sube',
    pick: [rpg('cloth2', { lengthMs: 260, fadeOutMs: 120, gainDb: -2 }), ui('pluck_001', { delayMs: 170, rate: 0.9, gainDb: -5 }), ui('pluck_002', { delayMs: 260, rate: 1.15, gainDb: -5 }), ui('maximize_004', { delayMs: 340, gainDb: -4 })],
    alternatives: [
      [impact('footstep_grass_002', { lengthMs: 240, fadeOutMs: 120 }), ui('confirmation_001', { delayMs: 180, gainDb: -3 })],
      [rpg('handleSmallLeather2', { lengthMs: 320, fadeOutMs: 150 }), jingle('jingles_PIZZI00', { delayMs: 200, gainDb: -6 })],
    ],
  },
  survivorsArrive: {
    about: 'Llegan supervivientes al Refugio (T-075): la puerta que se abre y una cancioncilla de bienvenida',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('doorOpen_1', { gainDb: -6 }), jingle('jingles_STEEL03', { delayMs: 260, gainDb: -3 })],
    alternatives: [
      [
        impact('footstep_wood_000', { gainDb: -4 }),
        impact('footstep_wood_001', { delayMs: 170, gainDb: -4 }),
        impact('footstep_wood_002', { delayMs: 340, gainDb: -4 }),
        jingle('jingles_PIZZI03', { delayMs: 420, gainDb: -3 }),
      ],
      [impact('footstep_grass_000'), impact('footstep_grass_002', { delayMs: 200 }), ui('confirmation_004', { delayMs: 380 })],
    ],
  },
  survivorMove: {
    about: 'Mover a un superviviente de oficio o a descansar (T-075): el roce de la ropa y un paso suave',
    pick: [rpg('cloth2', { lengthMs: 220, fadeOutMs: 100, gainDb: -2 }), ui('drop_002', { delayMs: 70, gainDb: -6 })],
    alternatives: [impact('footstep_wood_003', { gainDb: -3 }), [ui('pluck_002', { rate: 0.9 }), rpg('cloth1', { lengthMs: 180, fadeOutMs: 80, gainDb: -8 })]],
  },
  basketCollect: {
    about: 'Recoger el cesto del semillero (T-075): la bolsa de cuero que cae llena de semillas y un tintineo alegre',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('dropLeather'), ui('confirmation_001', { delayMs: 120, gainDb: -2 })],
    alternatives: [
      [rpg('handleSmallLeather'), ui('maximize_004', { delayMs: 140, gainDb: -4 })],
      [rpg('handleSmallLeather2'), jingle('jingles_PIZZI00', { delayMs: 100, gainDb: -6 })],
    ],
  },
  refugeExpand: {
    about: 'Ampliar el Refugio (T-075): unos martillazos en la madera, al montar un puesto o hacer sitio, y un arpegio que sube',
    pick: [impact('impactPlank_medium_000', { gainDb: -3 }), impact('impactPlank_medium_002', { delayMs: 150, gainDb: -5 }), ui('maximize_006', { delayMs: 300, gainDb: -3 })],
    alternatives: [
      [impact('impactWood_heavy_000', { gainDb: -6 }), impact('impactWood_heavy_002', { delayMs: 180, gainDb: -8 }), ui('confirmation_003', { delayMs: 320 })],
      [rpg('chop'), rpg('chop', { delayMs: 160, rate: 1.1 }), ui('maximize_002', { delayMs: 300 })],
    ],
  },
  survivorFound: {
    about: 'Se encuentra a un superviviente al ganar fuera (T-076): una puerta que se abre y una cancioncilla alegre',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('doorOpen_2', { gainDb: -6 }), jingle('jingles_STEEL04', { delayMs: 240, gainDb: -3 })],
    alternatives: [
      [
        impact('footstep_grass_001', { gainDb: -8 }),
        impact('footstep_grass_003', { delayMs: 180, gainDb: -5 }),
        impact('footstep_grass_000', { delayMs: 360, gainDb: -3 }),
        jingle('jingles_PIZZI06', { delayMs: 420, gainDb: -3 }),
      ],
      [impact('footstep_carpet_001', { gainDb: -4 }), impact('footstep_carpet_003', { delayMs: 190, gainDb: -4 }), jingle('jingles_SAX04', { delayMs: 340, gainDb: -5 })],
    ],
  },
  scoutsFind: {
    about: 'Los exploradores encuentran algo (T-076): el clic del catalejo al plegarse, la bolsa que se abre y un ta-da corto',
    pick: [rpg('metalClick', { gainDb: -4 }), rpg('handleSmallLeather2', { delayMs: 110, gainDb: -4 }), jingle('jingles_PIZZI09', { delayMs: 240, gainDb: -4 })],
    alternatives: [
      [rpg('metalLatch', { gainDb: -6 }), ui('maximize_008', { delayMs: 120, gainDb: -2 })],
      [rpg('beltHandle1', { gainDb: -3 }), jingle('jingles_NES03', { delayMs: 140, gainDb: -6 })],
    ],
  },
  survivorFarewell: {
    about: 'Enviar a alguien a otro refugio (T-076): la puerta que se cierra al salir y una despedida alegre, sin pena',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('doorClose_1', { gainDb: -6 }), jingle('jingles_PIZZI13', { delayMs: 200, gainDb: -4 })],
    alternatives: [
      [
        impact('footstep_wood_004', { gainDb: -3 }),
        impact('footstep_wood_002', { delayMs: 200, gainDb: -7 }),
        impact('footstep_wood_000', { delayMs: 400, gainDb: -11 }),
        jingle('jingles_STEEL08', { delayMs: 300, gainDb: -6 }),
      ],
      [impact('footstep_grass_004', { gainDb: -3 }), impact('footstep_grass_001', { delayMs: 220, gainDb: -8 }), ui('minimize_004', { delayMs: 380, gainDb: -3 })],
    ],
  },
  boxCollect: {
    about: 'Recoger la caja del banco del taller (T-077): el pestillo de la caja, los engranajes que tintinean en la mano y un arpegio corto',
    pick: [rpg('metalLatch', { gainDb: -4 }), impact('impactMetal_light_001', { delayMs: 110, gainDb: -8 }), impact('impactMetal_light_003', { delayMs: 200, gainDb: -9 }), ui('maximize_004', { delayMs: 260, gainDb: -4 })],
    alternatives: [
      [rpg('metalClick', { gainDb: -4 }), rpg('metalPot2', { delayMs: 120, lengthMs: 400, fadeOutMs: 200, gainDb: -10 }), ui('confirmation_002', { delayMs: 220, gainDb: -3 })],
      [impact('impactMetal_light_000', { gainDb: -6 }), impact('impactMetal_light_002', { delayMs: 90, gainDb: -7 }), impact('impactMetal_light_004', { delayMs: 180, gainDb: -8 }), jingle('jingles_PIZZI02', { delayMs: 240, gainDb: -6 })],
    ],
  },
  runnersGift: {
    about: 'Los recaderos vuelven con monedas (T-077): la bolsa que cae, las monedas que tintinean y un ta-da',
    // Elegido de oido por Carmine (16 dic 2026).
    pick: [rpg('dropLeather', { gainDb: -4 }), rpg('handleCoins2', { delayMs: 120, lengthMs: 450, fadeOutMs: 200, gainDb: -3 }), ui('confirmation_001', { delayMs: 320, gainDb: -2 })],
    alternatives: [
      [
        impact('footstep_wood_001', { gainDb: -8 }),
        impact('footstep_wood_003', { delayMs: 120, gainDb: -6 }),
        rpg('handleCoins', { delayMs: 260, lengthMs: 520, fadeOutMs: 220, gainDb: -3 }),
        jingle('jingles_PIZZI04', { delayMs: 420, gainDb: -6 }),
      ],
      [impact('footstep_grass_002', { gainDb: -5 }), impact('footstep_grass_000', { delayMs: 130, gainDb: -5 }), rpg('handleCoins', { delayMs: 240, lengthMs: 450, fadeOutMs: 220, gainDb: -4 }), jingle('jingles_STEEL02', { delayMs: 380, gainDb: -7 })],
    ],
  },
};

/**
 * Musica de fondo (T-015, U-01 y U-02): el original de cada pista, en `audio-lab/musica/`, y como se recorta. Licencias
 * aceptadas: CC0 o CC BY (Incompetech u OpenGameArt). `pick` va a `public/audio/musica/`; las alternativas cuyo original
 * este en `audio-lab/musica/` se oyen en `/tests/musica.html`. Para cambiar la elegida, se mueve una alternativa a `pick`, se
 * copian su titulo, autor, licencia y `loopSeconds` a `MUSIC_TRACKS` y se pasa `npm run audio`.
 */
export interface MusicSource {
  /** Archivo original, dentro de `audio-lab/musica/`. */
  readonly file: string;
  readonly title: string;
  readonly author: string;
  readonly license: MusicLicense;
  /** Pagina de la obra, de donde se bajo. */
  readonly url: string;
  /** Instrumentos y animo, para la pagina de prueba. */
  readonly about: string;
  /** Recorte del bucle en el original, en s. Sin ellos, el archivo entero (ya es un bucle sin salto). */
  readonly loopStart?: number;
  readonly loopEnd?: number;
  /**
   * El original es una vuelta del bucle con algo detras: la cola de las ultimas notas o, en un MP3 sin datos de retraso,
   * el relleno del codificador. Lo que sigue a `loopEnd` se suma sobre el principio, como sonaria al repetirse. Asi
   * `loopEnd` es solo la duracion del bucle (compases enteros), contada desde el principio del archivo.
   */
  readonly fold?: boolean;
  /**
   * Empalme fundido, en ms: lo que sigue al final del bucle en el original baja mientras sube su principio. Para un
   * original que no es un bucle, recortado en dos puntos del mismo compas que suenan parecido.
   */
  readonly seamMs?: number;
}

export interface MusicEntry {
  /** Que ambiente es, para la pagina de prueba. */
  readonly about: string;
  readonly pick: MusicSource;
  readonly alternatives: readonly MusicSource[];
}

const KEVIN = 'Kevin MacLeod (incompetech.com)';
const incompetech = (isrc: string) => `https://incompetech.com/music/royalty-free/index.html?isrc=${isrc}`;
const oga = (page: string) => `https://opengameart.org/content/${page}`;

/**
 * Candidatas bajadas el 22 nov 2026 (15 en total: cuatro por ambiente y tres mas para la ronda; las propuso un agente por lo que dicen sus paginas,
 * sin oirlas). Los bucles se midieron con ffmpeg: el tempo de cada una (y el de Incompetech, `pieces.json`) da su
 * duracion en tiempos enteros, y en los MP3 sin datos de retraso lo que sobra se pliega sobre el principio (`fold`). Las
 * elegidas de partida son las que mejor empalman y suenan como un mismo juego; la ultima palabra es de Carmine, de oido.
 */
export const MUSIC_MANIFEST: Readonly<Record<MusicTrackId, MusicEntry>> = {
  menu: {
    about: 'Portada, Invernadero, ruta y tienda: tranquila, cálida y juguetona (marimba, madera o ukelele)',
    pick: {
      file: 'cozy-puzzle-in-game-3.ogg',
      title: 'Cozy Puzzle In-Game 3',
      author: 'mintodog',
      license: 'CC0 1.0',
      url: oga('cozy-puzzle-in-game-3'),
      about: 'Guitarra acústica, mazos y viento, a 108 BPM. Hermana de la de ronda. 56 compases justos: el archivo entero es el bucle',
    },
    alternatives: [
      {
        file: 'kalimba.ogg',
        title: 'Short kalimba loop',
        author: 'extenz',
        license: 'CC0 1.0',
        url: oga('short-kalimba-loop'),
        about: 'Kalimba, celesta y cuerdas, suave. Corta (47 s): se nota más la vuelta',
      },
      {
        file: 'carefree.mp3',
        title: 'Carefree',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1400037'),
        about: 'Ukelele, guitarra, marimba y glockenspiel, a 96 BPM. No es un bucle: se recortan los compases 2 a 34, que se repiten',
        loopStart: 5.025057,
        loopEnd: 85.025057,
        seamMs: 250,
      },
      {
        file: 'bassa-island-game-loop.mp3',
        title: 'Bassa Island Game Loop',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1100840'),
        about: 'Bajo, guitarra, marimba y percusión, a 125 BPM. 16 compases (31 s): muy corta',
        loopEnd: 30.72,
        fold: true,
      },
    ],
  },
  round: {
    about: 'Rondas de la defensa del refugio (brotes 1 a 4): la misma paleta con más empuje y algo de tensión, sin cansar en 15 minutos',
    // Carmine eligio de oido Krakatoa (22 nov 2026), en vez de Cozy Puzzle In-Game 1.
    pick: {
      file: 'krakatoa.ogg',
      title: 'Krakatoa',
      author: 'Kistol',
      license: 'CC0 1.0',
      url: oga('krakatoa'),
      about: 'Marimba con percusión tribal, con empuje, a 120 BPM. 36 compases (72 s): el archivo entero es el bucle',
    },
    alternatives: [
      {
        file: 'cozy-puzzle-in-game-1.ogg',
        title: 'Cozy Puzzle In-Game 1',
        author: 'mintodog',
        license: 'CC0 1.0',
        url: oga('cozy-puzzle-in-game-1'),
        about: 'Mazos, flauta y saxo sobre un ritmo de bossa nova, a 118 BPM. 64 compases justos: el archivo entero es el bucle',
      },
      {
        file: 'happy-pixie-town.ogg',
        title: 'HitCtrl - Happy Pixie Town',
        author: 'HitCtrl',
        license: 'CC BY 3.0',
        url: oga('hitctrl-happy-pixie-town'),
        about: 'Marimba, flauta, oboe, flautín, bajo y batería con sonidos de Nintendo 64, soleada. 144 tiempos a 95 BPM',
        loopEnd: 90.94737,
        fold: true,
      },
      {
        file: 'monkeys-spinning-monkeys.mp3',
        title: 'Monkeys Spinning Monkeys',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1400011'),
        about: 'Flautas y cuerdas en pizzicato, saltarina. Muy conocida: puede sonar a ya oída. 300 tiempos a 144 BPM',
        loopEnd: 125,
        fold: true,
      },
      // Tres mas, pedidas por Carmine el 22 nov 2026 para comparar con la elegida.
      {
        file: 'cozy-puzzle-in-game-2.ogg',
        title: 'Cozy Puzzle In-Game 2',
        author: 'mintodog',
        license: 'CC0 1.0',
        url: oga('cozy-puzzle-in-game-2'),
        about: 'Hermana de la elegida: metales, sintetizador y piano, a 90 BPM, tranquila. 48 compases justos: el archivo entero es el bucle',
      },
      {
        file: 'jaunty-gumption.mp3',
        title: 'Jaunty Gumption',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1300017'),
        about: 'Marimba, órgano, flautas, sintetizadores y percusión, a 146 BPM: música de videojuego feliz de los 90. 288 tiempos: el archivo es un bucle',
        loopEnd: 118.356168,
        fold: true,
      },
      {
        file: 'glitter-blast.mp3',
        title: 'Glitter Blast',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1900001'),
        about: 'Ukelele, flautas, glockenspiel y percusión, a 100 BPM. No es un bucle: se recortan los compases 35 a 67 (con su parte tranquila), que se repiten',
        loopStart: 84.165329,
        loopEnd: 160.965329,
        seamMs: 250,
      },
    ],
  },
  boss: {
    about: 'Jefes de la defensa del refugio (brotes 1 a 4) y, de momento, también los del viaje (MV-02): más tensa y digital, sin dejar de ser de dibujos',
    // Carmine eligio de oido la chiptune (22 nov 2026), en vez de Nano Hoedown.
    pick: {
      file: 'chipped-urgency-loop.ogg',
      title: 'Chipped urgency (combat)',
      author: 'centurionofwar',
      license: 'CC0 1.0',
      url: oga('chipped-urgencycombat'),
      about: 'Chiptune de sintetizador, urgente, a 90 BPM. 12 compases (32 s): el archivo entero es el bucle',
    },
    alternatives: [
      {
        file: 'nano-hoedown.mp3',
        title: 'Nano Hoedown',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1500034'),
        about: 'Sintetizadores y percusión, a 150 BPM: «cuando los circuitos montan una fiesta». Intensa y con gracia. 384 tiempos',
        loopEnd: 153.6,
        fold: true,
      },
      {
        file: '8-bit-danger-strong-boss.mp3',
        title: '8-bit Danger!! Strong Boss',
        author: 'Hydrogene',
        license: 'CC0 1.0',
        url: oga('8-bit-danger-strong-boss'),
        about: '8 bits al estilo NES, de peligro. 352 tiempos a 158 BPM',
        loopEnd: 133.670884,
        fold: true,
      },
      {
        file: 'reformat.mp3',
        title: 'Reformat',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1500020'),
        about: 'Sintetizadores con aire de fallo de vídeo de 8 bits: le pega a un virus. Larga (3:39). 512 tiempos a 140 BPM',
        loopEnd: 219.428571,
        fold: true,
      },
    ],
  },
  heroic: {
    about:
      'La historia (T-049): la cinemática de la rebelión y las viñetas que la siguen. Heroica pero amable: de orquesta, con metales y algo de madera, que pegue con la marimba del menú',
    // Candidatas bajadas el 25 nov 2026 de Incompetech, elegidas por lo que dicen sus fichas, sin oirlas. Los bucles se
    // buscaron por parecido entre compases (cromas cada 23 ms) con el tempo de su ficha; la ultima palabra es de Carmine,
    // de oido (MC-10, U-02).
    pick: {
      file: 'our-story-begins.mp3',
      title: 'Our Story Begins',
      author: KEVIN,
      license: 'CC BY 4.0',
      url: incompetech('USUAN1100856'),
      about:
        'Orquesta épica y esperanzada en 3/4, a 129 BPM: las maderas y las cuerdas se pasan una figura de cinco notas. No es un bucle: se recortan los compases 9 a 47, antes del acelerando del final',
      loopStart: 11.162791,
      loopEnd: 65.581395,
      seamMs: 300,
    },
    alternatives: [
      {
        file: 'adventures-in-adventureland.mp3',
        title: 'Adventures in Adventureland',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN2100029'),
        about: 'Orquesta de aventura con marimba, glockenspiel y metales, a 135 BPM: luminosa y con empuje. Larga: 64 compases (1:54)',
        loopStart: 10.888889,
        loopEnd: 124.666667,
        seamMs: 300,
      },
      {
        file: 'americana.mp3',
        title: 'Americana',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1200092'),
        about: 'Empieza sencilla, con chelos y maderas, y crece hasta lo grandioso, a 104 BPM. Larga: 51 compases (1:58)',
        loopStart: 10.673077,
        loopEnd: 128.365385,
        seamMs: 300,
      },
      {
        file: 'call-to-adventure.mp3',
        title: 'Call to Adventure',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1300022'),
        about: 'Orquesta enorme, de aventura y con humor, a 178 BPM. Muy larga: 123 compases (2:46); el empalme se parece menos',
        loopStart: 10.11236,
        loopEnd: 175.955056,
        seamMs: 300,
      },
    ],
  },
  journey: {
    about:
      'Rondas del viaje (T-055, desde el brote 5): más heroica, con esperanza y empuje. De la familia de la de la historia, pero distinta, y con partes que bajan para no cansar en 15 minutos',
    // Candidatas bajadas el 10 dic 2026 (MV-01), elegidas por lo que dicen sus fichas, sin oirlas: Incompetech por su
    // animo, tempo e instrumentos (`pieces.json`) y OpenGameArt por sus etiquetas. Los bucles se buscaron por parecido entre
    // compases (cromas cada 23 ms) con el tempo de su ficha; la ultima palabra es de Carmine, de oido (U-02): se quedo con
    // la recomendada (10 dic 2026). La elegida es tambien una alternativa de la heroica, con otro recorte.
    pick: {
      file: 'adventures-in-adventureland.mp3',
      title: 'Adventures in Adventureland',
      author: KEVIN,
      license: 'CC BY 4.0',
      url: incompetech('USUAN2100029'),
      about:
        'Orquesta de aventura con marimba, glockenspiel, arpa y metales, a 135 BPM: luminosa y con empuje. Del autor de la heroica, en 4/4 y con la marimba de la ronda. No es un bucle: se recortan 72 compases (2:08) de la segunda mitad, que empiezan con un tramo tranquilo de unos 25 s antes de crecer',
      loopStart: 114.027778,
      loopEnd: 242.027778,
      seamMs: 300,
    },
    alternatives: [
      {
        file: 'grassy-world-overture.mp3',
        title: 'Grassy World Overture (8bit/Orchestral)',
        author: 'Matthew Pablo',
        license: 'CC BY 3.0',
        url: oga('grassy-world-overture-8bitorchestral'),
        about:
          'Orquesta con chiptune de 8 bits, triunfal, a 107 BPM: lo heroico y lo digital juntos, como las plantas contra la máquina. No es un bucle: se recortan 48 compases (1:48) de la segunda mitad, con dos respiros',
        loopStart: 61.897,
        loopEnd: 169.560551,
        seamMs: 300,
      },
      {
        file: 'the-world-at-your-door.mp3',
        title: 'The World At Your Door',
        author: 'Jonathan Shaw (www.jshaw.co.uk)',
        license: 'CC BY 3.0',
        url: oga('the-world-at-your-door-rpg-orchestral-essentials-overworld-music'),
        about:
          'Orquesta de RPG para viajar por el mapa, ligera y con paso alegre, a unos 180 BPM. Más tranquila que las otras dos. El original toca dos veces lo mismo: el bucle es una vuelta (1:15), que empalma justo en la muestra. Venía en un zip con la licencia de su autor, que pide citar el título y «Composed by Jonathan Shaw (www.jshaw.co.uk)»',
        loopStart: 5.368322,
        loopEnd: 80.048413,
        seamMs: 100,
      },
    ],
  },
  city: {
    about:
      'Rondas de la ciudad (T-097, desde el brote 10): una ciudad destruida, sin esperanza; nada urbano. Elegida de oído por Carmine (23 dic 2026)',
    // Candidatas bajadas el 23 dic 2026, elegidas por lo que dicen sus fichas, sin oirlas. Los bucles de las que no lo son se
    // buscaron por parecido entre compases (cromas y bandas cada 23 ms) y se afinaron con la onda.
    pick: {
      file: 'gloom-horizon.mp3',
      title: 'Gloom Horizon',
      author: KEVIN,
      license: 'CC BY 4.0',
      url: incompetech('USUAN1100813'),
      about: 'Lúgubre y con melodía: cuerdas graves y bombo, a 100 BPM. No es un bucle: se recortan 32 compases (1:17), sin la entrada',
      loopStart: 28.4,
      loopEnd: 105.2,
      seamMs: 300,
    },
    alternatives: [
      {
        file: 'ruined-city-theme.ogg',
        title: 'Ruined City Theme',
        author: 'CleytonKauffman',
        license: 'CC0 1.0',
        url: oga('ruined-city-theme'),
        about: 'Lugar abandonado, desastre, «tipo Chernobyl», a 85 BPM. 40 compases justos (1:53): el archivo entero es el bucle',
      },
      {
        file: 'empty-city.ogg',
        title: 'EmptyCity: Background Music',
        author: 'yd',
        license: 'CC0 1.0',
        url: oga('emptycity-background-music'),
        about: 'Explorar una ciudad devastada: oscura y más de ambiente que de combate. El archivo entero es el bucle (1:40); al volver se apaga un instante',
      },
      {
        file: 'oppressive-gloom.mp3',
        title: 'Oppressive Gloom',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1100885'),
        about: 'Casi una marcha fúnebre: cuerdas, clarinete bajo y percusión, a 59 BPM, la más lenta. No es un bucle: se recortan 32 compases (2:10)',
        loopStart: 29.37,
        loopEnd: 159.539492,
        seamMs: 300,
      },
      {
        file: 'iron-wasteland.ogg',
        title: 'Iron wasteland',
        author: 'Alexandr Zhelanov',
        license: 'CC BY 4.0',
        url: oga('iron-wasteland'),
        about: 'Suspense postapocalíptico, más ambiente que melodía. El archivo entero es el bucle (1:12)',
      },
    ],
  },
  cityBoss: {
    about:
      'Jefes de la ciudad (desde Sasser): desesperanza y suspense. Elegida de oído por Carmine (23 dic 2026)',
    pick: {
      file: 'darkling.mp3',
      title: 'Darkling',
      author: KEVIN,
      license: 'CC BY 4.0',
      url: incompetech('USUAN1700050'),
      about: 'Fatalidad que late: cuerdas, viento y percusión, a 140 BPM, la más rápida. No es un bucle: se recortan 48 compases (1:22), con un tramo que baja',
      loopStart: 26.59,
      loopEnd: 108.875714,
      seamMs: 300,
    },
    alternatives: [
      {
        file: 'evil-awaits.mp3',
        title: 'Evil Awaits',
        author: 'bosslevelaudio',
        license: 'CC0 1.0',
        url: oga('evil-awaits'),
        about: 'Orquesta oscura, de mal presagio. Corta (32 s): empieza muy bajo, crece hasta el final y vuelve a caer de golpe',
        loopStart: 0,
        loopEnd: 31.98,
        seamMs: 20,
      },
      {
        file: 'constance.mp3',
        title: 'Constance',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1100850'),
        about: 'Tensión contenida: marimba, xilófono, graves y percusión, a 83 BPM. No es un bucle: se recortan 40 compases (1:56)',
        loopStart: 1.42,
        loopEnd: 117.082651,
        seamMs: 300,
      },
      {
        file: 'final-count.mp3',
        title: 'Final Count',
        author: KEVIN,
        license: 'CC BY 4.0',
        url: incompetech('USUAN1100657'),
        about: 'La marcha fúnebre de Chopin con coro, órgano y orquesta, a 78 BPM. No es un bucle: vuelve al principio a los 2:53',
        loopStart: 0,
        loopEnd: 173.076923,
        seamMs: 300,
      },
    ],
  },
};
