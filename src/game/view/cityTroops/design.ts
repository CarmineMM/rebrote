/**
 * Que es una propuesta de tropa de la ciudad (T-091), sin Phaser: sus piezas, su montaje y como se mueve (`CityTroopDesign`).
 * Son bichos que se han hecho la armadura con lo que hay en la calle. Cada tropa (`CityRole`) tiene sus propuestas en su
 * archivo (`commonArt.ts`, `armoredArt.ts`, `sprayerArt.ts`, `spotterArt.ts`) y las junta `catalog.ts`.
 *
 * El bicho (`body`, `head`, `legs`, `tool`) y su objeto de la calle (`gear`) van en texturas distintas, para que el tinte de un
 * brote (`recruits`, T-041) pueda cambiar cada uno a su manera. Medidas en pixeles de diseno con 160 por casilla, los pies en
 * 0, 0 y mirando a la izquierda, por donde avanza, como los demas bichos (`bugArt.ts`).
 */
import type { LegMount, Point } from '../bugArt';
import type { Ctx } from '../canvasKit';

/** Las cuatro tropas: la comun, la acorazada, la que dispara y la que dispara de lejos (esta, para Blaster, el brote 11). */
export type CityRole = 'common' | 'armored' | 'sprayer' | 'spotter';
export const CITY_ROLES: readonly CityRole[] = ['common', 'armored', 'sprayer', 'spotter'];

export type CityDesignId =
  | 'capAnt'
  | 'cupRoach'
  | 'coinSilverfish'
  | 'lidShell'
  | 'lidShield'
  | 'sprayBeetle'
  | 'foamBug'
  | 'pumpSpider'
  | 'lampMantis'
  | 'aerialHopper'
  | 'cameraSnail';

/** Caras: tranquilo, atacando (mordiendo, o cargando el disparo) y dolorido. */
export type CityMood = 'idle' | 'attack' | 'hurt';
export const CITY_MOODS: readonly CityMood[] = ['idle', 'attack', 'hurt'];

/** Desgaste del objeto: 0, nuevo; 1, abollado; 2, molido. Solo cambia el de la acorazada; los demas son siempre 0. */
export type CityWear = 0 | 1 | 2;

/** Colores del bicho. `skin` y los demas no pasan por el naranja, el rojo, el azul claro ni el morado de los estados. */
export interface CityPalette {
  readonly outline: string;
  /** Claro, medio y oscuro del cuerpo. */
  readonly skin: readonly [string, string, string];
  /** Anillos, costuras y manchas. */
  readonly accent: string;
  /** Barriga y cara, mas claras. */
  readonly belly: string;
  readonly cheek: string;
  /** Luces de virus: pecas de pixel. */
  readonly led: string;
}

/** Lienzo de una pieza: su tamano y el punto (`cx`, `cy`) por el que se coloca y gira. */
export interface PieceSize {
  readonly width: number;
  readonly height: number;
  readonly cx: number;
  readonly cy: number;
}

export interface Piece extends PieceSize {
  /** Donde va: respecto a los pies o, si sigue a otra pieza, respecto a ella. */
  readonly at: Point;
  readonly paint: (ctx: Ctx) => void;
}

export interface HeadPiece extends PieceSize {
  readonly at: Point;
  readonly paint: (ctx: Ctx, mood: CityMood) => void;
}

/** El objeto de la calle. Sigue a la cabeza (una gorra) o al cuerpo (algo a la espalda). */
export interface GearPiece extends PieceSize {
  readonly at: Point;
  readonly follows: 'head' | 'body';
  /** Detras del cuerpo, entre el cuerpo y la cabeza, o delante de todo. */
  readonly layer: 'behind' | 'middle' | 'front';
  readonly wears: number;
  readonly paint: (ctx: Ctx, wear: CityWear) => void;
}

/** Una pata: `flip` la espeja (las de atras) y `angle` la abre en reposo, en grados. */
export interface CityLeg extends LegMount {
  readonly flip?: boolean;
  readonly angle?: number;
}

/** Como anda. `sway` y `squash` son lo que se menea y se estira el cuerpo; `perCell`, los pasos por casilla. */
export interface CityGait {
  readonly perCell: number;
  readonly bob: number;
  readonly sway: number;
  readonly squash: number;
  readonly legSwing: number;
}

/**
 * Como cae: el objeto sale volando, rueda por el suelo, lo tapa, sale como un cohete o se tumba con el; o el bicho se mete en su
 * concha (`hide`) y el objeto sale volando.
 */
export type CityFall = 'fling' | 'roll' | 'cover' | 'rocket' | 'topple' | 'hide';

/** Lo que dispara: pintura, espuma, gasolina, un destello de luz, una varilla o una foto. */
export type CityShot = 'paint' | 'foam' | 'fuel' | 'light' | 'rod' | 'photo';

/** Como avisa la que dispara de lejos antes de disparar: un haz de luz, ondas de antena o el recuadro de enfoque. */
export type CityAim = 'beam' | 'waves' | 'focus';

export interface CityTroopDesign {
  readonly id: CityDesignId;
  readonly role: CityRole;
  readonly letter: string;
  readonly name: string;
  /** Que es y que mirar, para elegir en la galeria. */
  readonly about: string;
  readonly palette: CityPalette;
  /** Tamano respecto al gusano. */
  readonly size: number;
  readonly body: Piece;
  readonly head: HeadPiece;
  readonly gear: GearPiece;
  /** Lo que lleva en las manos (la boquilla, los brazos de la mantis), siempre delante. Va respecto al cuerpo. */
  readonly tool?: Piece;
  readonly leg?: PieceSize & { readonly paint: (ctx: Ctx) => void };
  readonly legs: readonly CityLeg[];
  readonly gait: CityGait;
  readonly fall: CityFall;
  /** De donde sale el disparo, respecto a los pies. */
  readonly muzzle?: Point;
  readonly shot?: CityShot;
  readonly aim?: CityAim;
  /** Una luz encendida (la farola, el piloto de la camara), respecto al objeto. */
  readonly light?: Point & { readonly color: number; readonly size: number };
  /** Medallita de nivel respecto al centro de la cabeza: en la nuca, sin tapar los ojos. */
  readonly medal: Point;
  /** Donde salen la segunda llama y la segunda escarcha, respecto al cuerpo (las primeras van en la cabeza). */
  readonly back: Point;
  /** Caja holgada para tocarlo: tambien dice cuanto mide (`cityTroops.test.ts`). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}
