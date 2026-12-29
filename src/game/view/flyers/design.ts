/**
 * La ficha de una propuesta de tropa que vuela (T-117), sin Phaser: sus piezas, sus alas, lo que cuelga y como se mueve
 * (`FlyerDesign`). La pinta `FlyerView` y la ensena la galeria `/proposals/bichos.html`.
 *
 * Medidas en pixeles de diseno, 160 por casilla. El 0, 0 es el centro del cuerpo, en el aire; el bicho mira a la izquierda. La carga
 * cuelga de `cargo.at` y se balancea alrededor de ese punto.
 */
import type { Ctx } from '../canvasKit';
import type { CityMood, CityPalette, PieceSize } from '../cityTroops/design';

export type FlyerDesignId = 'bumblebee' | 'moth' | 'dragonfly';

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Una pieza con su lienzo (`cx`, `cy`: donde cae su 0, 0), su sitio y quien la pinta. */
export interface FlyerPiece extends PieceSize {
  readonly at: Point;
  readonly paint: (ctx: Ctx) => void;
}

/** Un ala: donde nace, su angulo en reposo, lo que barre al batir y si es de las de detras. */
export interface FlyerWing extends Point {
  /** Grados. */
  readonly angle: number;
  readonly swing: number;
  /** Vueltas de desfase con las demas. */
  readonly phase: number;
  readonly scale?: number;
  readonly far?: boolean;
}

/** Una carga colgada: su sitio desde `cargo.at`. La ultima de la lista es la primera que cae. */
export interface LoadSpot extends Point {
  /** Grados. */
  readonly angle?: number;
}

export interface FlyerDesign {
  readonly id: FlyerDesignId;
  readonly letter: string;
  /** Nombre y descripcion de la propuesta, en espanol, para la galeria. */
  readonly name: string;
  readonly about: string;
  readonly palette: CityPalette;
  /** Tamano respecto al dibujo. */
  readonly size: number;
  readonly body: FlyerPiece;
  readonly head: PieceSize & { readonly at: Point; readonly paint: (ctx: Ctx, mood: CityMood) => void };
  readonly wing: PieceSize & { readonly paint: (ctx: Ctx) => void };
  readonly wings: readonly FlyerWing[];
  /** Batidas por segundo y lo que se encoge el ala a mitad de batida (0, nada). */
  readonly flap: { readonly hz: number; readonly squash: number };
  /** Las patas con que sujeta la carga: van pegadas al cuerpo, por delante de ella. */
  readonly grip: FlyerPiece;
  /** Lo que cuelga: de que cuelga (`rig`: la cuerda, la jardinera o el saco, delante o detras de las cargas) y donde va cada una. */
  readonly cargo: {
    readonly at: Point;
    readonly rig: FlyerPiece & { readonly front: boolean };
    readonly load: PieceSize & { readonly paint: (ctx: Ctx) => void };
    readonly spots: readonly LoadSpot[];
    /** Lo que gira la carga al caer, en grados: de punta el cono, a vueltas la tuerca. */
    readonly spin: number;
    /** Lo que se balancea, en grados. */
    readonly swing: number;
  };
  /** Lo que sube y baja al volar. */
  readonly bob: number;
  readonly medal: Point;
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}
