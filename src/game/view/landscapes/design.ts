/**
 * Que es un paisaje (`LandscapeDesign`, T-054): todo lo que rodea al tablero en la textura del terreno, con su pintor y
 * lo que se mueve encima (`life`). Sin Phaser.
 *
 * Paisaje (T-054): todo lo que rodea al tablero en la textura del terreno (`TEX.land`), de `LAND_TOP` hasta abajo y de lado
 * a lado del mundo: el fondo, lo de detras del tablero, los lados, el suelo corrupto de la derecha y el corte de tierra de
 * delante, con el suelo del tablero (`FloorDesign`) en medio. Sin Phaser: lo usan las texturas, la galeria de propuestas
 * (`/proposals/escenario.html`) y los tests. Lo que se mueve encima lo pone `ambience.ts` segun `life`.
 *
 * El cielo llega hasta `SKY_HEIGHT` y el paisaje tiene que cubrir lo que queda por debajo. Es el de siempre (`TEX.sky`) salvo
 * que el paisaje traiga su luz (`sky`, T-097: el amanecer de la ciudad).
 */
import type { Ctx } from '../canvasKit';
import type { FloorDesign, FloorGrid } from '../floors/design';

export interface LandscapeDesign {
  /** Clave corta: va en el nombre de la textura del terreno que lo lleva (`landTexture`). */
  readonly id: string;
  /** Pinta el terreno entero en coordenadas del mundo, con el suelo `floor` y sus columnas como diga `grid` (SU-03). */
  paintLand(ctx: Ctx, floor: FloorDesign, grid: FloorGrid): void;
  /** La luz del cielo, si no es la del dia de siempre (T-097). */
  readonly sky?: LandscapeSky;
  /** Lo que `ambience.ts` anima encima del terreno. */
  readonly life: LandscapeLife;
}

/** Los cinco colores del degradado del cielo, de arriba abajo (`paintSky`). */
export type SkyStops = readonly [string, string, string, string, string];

/** La luz de un paisaje (T-097): los colores de su cielo, donde esta el sol y como tine las nubes. Colores, 0xrrggbb. */
export interface LandscapeSky {
  /** Clave corta: va en el nombre de la textura del cielo (`registerSky`). */
  readonly id: string;
  readonly stops: SkyStops;
  readonly sun: { readonly x: number; readonly y: number; readonly tint: number; readonly halo: number };
  readonly cloudTint: number;
}

/** Una luz que parpadea en el paisaje, en coordenadas de pantalla (del diseno de 1600 x 900). */
export interface LandscapeLight {
  readonly x: number;
  readonly y: number;
  /** Color del punto, como numero (0xrrggbb). */
  readonly color: number;
  /** Color de su brillo aditivo (con `quality.glows`). */
  readonly glow: number;
  /** Radio del punto de luz. */
  readonly radius: number;
}

/** La torre de la IA a lo lejos (la de la ruta de brotes): donde se apoya, en pantalla, y su escala. */
export interface LandscapeTower {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** Una mata de hierba alta que se mece, delante de algo del paisaje: su pie en pantalla, su escala y su color. */
export interface LandscapeGrass {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly flip: boolean;
  /** Tinte (0xrrggbb): la hierba alta del campo es mas dorada que la del jardin. */
  readonly tint: number;
}

/** Una ventana con luz, en coordenadas de pantalla: su esquina de arriba a la izquierda, su tamano y su color (0xrrggbb). */
export interface LandscapeWindow {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: number;
}

/** Una ventana habitada: con la cortina echada, que en algunas se mueve (`stirs`). */
export interface LandscapeCurtainWindow extends LandscapeWindow {
  readonly stirs: boolean;
}

/** Las ventanas con luz de un paisaje (T-102): las habitadas, siempre, y las de la calle que se enciende, por edificios. */
export interface LandscapeHomes {
  readonly lived: readonly LandscapeCurtainWindow[];
  readonly street: ReadonlyArray<readonly LandscapeWindow[]>;
}

export interface LandscapeLife {
  /** El arbol del refugio, a la izquierda: su copa que se mece y las hojas que caen. */
  readonly tree: boolean;
  /** Flores que se mecen en la franja de la izquierda (`SCENERY.flowerSpots`). */
  readonly flowers: boolean;
  /** Luces que parpadean por turnos (las antenas de la ciudad, las ventanas...). */
  readonly lights: readonly LandscapeLight[];
  /** La torre de la IA a lo lejos, con su ojo que late; null si no se ve. */
  readonly tower: LandscapeTower | null;
  /** Ventanas con luz de gente que vive ahi (T-102, solo la ciudad). */
  readonly homes?: LandscapeHomes;
  /** Hierba alta que se mece (pintada con las matas de siempre, `TEX.tufts`). */
  readonly grass: readonly LandscapeGrass[];
}
