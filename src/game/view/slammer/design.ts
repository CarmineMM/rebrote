/**
 * La ficha de una propuesta de Slammer, el Relampago (T-123, SM-11), sin Phaser: sus piezas, lo que bate y lo que ondea, y por donde se lanza
 * (`SlammerDesign`). La monta `SlammerFigure` y las compara la galeria `/proposals/jefes.html`.
 *
 * Medidas en pixeles de diseno. El 0, 0 es el centro del cuerpo y mira a la izquierda. Se pinta grande y se ve pequeno (`size`): es el jefe mas
 * pequeno del juego, pero su ficha lo ensena de cerca. Su copia (`slammerCopy`) es el mismo dibujo con otra piel (`SlammerCoat`) y sin lo que ondea.
 */
import type { Point } from '../bugArt';
import type { Ctx } from '../canvasKit';
import type { PieceSize } from '../cityTroops/design';

export type SlammerDesignId = 'aviator' | 'wasp' | 'flea';

/** Caras: tranquilo, en picado, hablando, mareado en el suelo y enfurecido. */
export type SlammerMood = 'idle' | 'dive' | 'talk' | 'dizzy' | 'rage';
export const SLAMMER_MOODS: readonly SlammerMood[] = ['idle', 'dive', 'talk', 'dizzy', 'rage'];

/** La piel: la suya o la de una copia. */
export type SlammerCoat = 'boss' | 'copy';
export const SLAMMER_COATS: readonly SlammerCoat[] = ['boss', 'copy'];

export type Three = readonly [string, string, string];

export interface SlammerPalette {
  readonly outline: string;
  readonly skin: Three;
  readonly belly: string;
  /** Lo que lleva puesto: el gorro, las rayas o el antifaz. */
  readonly gear: Three;
  readonly metal: Three;
  /** Lo que ondea. */
  readonly cloth: Three;
  readonly lens: Three;
  readonly cheek: string;
  readonly led: string;
}

export interface SlammerPiece extends PieceSize {
  readonly at: Point;
}

/** Lo que bate mientras vuela y se recoge al lanzarse: un ala o el muelle. */
export interface SlammerWing extends Point {
  /** Grados volando, y recogida. */
  readonly open: number;
  readonly shut: number;
  readonly scale?: number;
  /** De las de detras. */
  readonly far?: boolean;
}

export interface SlammerDesign {
  readonly id: SlammerDesignId;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
  readonly palettes: Record<SlammerCoat, SlammerPalette>;
  /** Tamano en el tablero respecto al dibujo. */
  readonly size: number;
  readonly body: SlammerPiece & { readonly paint: (ctx: Ctx, p: SlammerPalette) => void };
  readonly head: SlammerPiece & { readonly paint: (ctx: Ctx, mood: SlammerMood, p: SlammerPalette) => void };
  readonly wing: PieceSize & { readonly paint: (ctx: Ctx, p: SlammerPalette) => void };
  readonly wings: readonly SlammerWing[];
  /** Batidas por segundo, lo que barre en grados y lo que se encoge a lo largo a mitad de batida (0, nada). */
  readonly beat: { readonly hz: number; readonly swing: number; readonly squash: number };
  /** Lo que ondea: la bufanda, el cable o la capa. Sale de 0, 0 hacia la derecha; `front`, por delante del cuerpo. */
  readonly trail: SlammerPiece & { readonly angle: number; readonly front?: boolean; readonly paint: (ctx: Ctx, p: SlammerPalette) => void };
  /** Hacia donde mira, en su dibujo, lo que va por delante al lanzarse, en grados: la cabeza (180), la cola (0) o los pies (90). */
  readonly lead: number;
  /** Lo que sube y baja al volar. */
  readonly bob: number;
  /** Donde le dan vueltas las estrellas al marearse. */
  readonly stars: Point;
  /** Lo que hay del centro al suelo cuando esta posado. */
  readonly belly: number;
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}
