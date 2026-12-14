/**
 * Piezas comunes de la galeria de los injertos (T-071, `/proposals/injertos.html`): las filas que se comparan y sus texturas.
 * Las filas son las tres propuestas y lo de hoy; las texturas se pintan a la resolucion del nivel grafico, y las de mina y
 * muro se les dan a `MineView` y `WallView`. Solo desarrollo: sus textos van en español sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { BOARD } from '../game/config/balance';
import type { MineElement } from '../game/core/plants';
import { fitCamera } from '../game/scenes/sceneKit';
import { GRAFT_IDS, type GraftId } from '../game/view/grafts/graftIds';
import { paintGraftMine } from '../game/view/grafts/graftMines';
import { paintGraftWall } from '../game/view/grafts/graftWalls';
import { perspective } from '../game/view/layout';
import { GAME_MINE, type MineLook } from '../game/view/mineView';
import { PLANT_LOOK } from '../game/view/plantView';
import type { QualityProfile } from '../game/view/quality';
import { SHOOTER } from '../game/view/shooterShape';
import { GRAFT_SHOOTERS } from '../game/view/shooters/catalog';
import type { ShooterDesign } from '../game/view/shooters/design';
import { MINE_SIZE, WALL_SIZE, paintArt, registerShooterTextures, registerTextures } from '../game/view/textures';
import { WALL_WEARS, type WallWear } from '../game/view/wallArt';
import { GAME_WALL, type WallLook } from '../game/view/wallView';

/** Una fila de la galeria: una propuesta de injerto o lo de hoy, con su disparadora, su mina y su muro. */
export interface LabRow {
  id: GraftId | 'today';
  /** Nombre en la galeria. */
  name: string;
  /** Nombre corto, para las etiquetas del tablero. */
  short: string;
  design: ShooterDesign;
  mine: MineLook;
  wall: WallLook;
}

const mineKey = (id: GraftId, element: MineElement, armed: boolean) => `graft-mine-${id}-${element}-${armed ? 'armed' : 'idle'}`;
const wallKey = (id: GraftId, wear: WallWear) => `graft-wall-${id}-${wear}`;

const NAMES: Record<GraftId, readonly [string, string]> = {
  can: ['a) Regadera', 'Regadera'],
  pipes: ['b) Tubería', 'Tubería'],
  casing: ['c) Carcasa', 'Carcasa'],
};

/** Las tres propuestas (IJ-01), en orden. */
export const GRAFT_ROWS: readonly LabRow[] = GRAFT_IDS.map((id) => ({
  id,
  name: NAMES[id][0],
  short: NAMES[id][1],
  design: GRAFT_SHOOTERS.find((design) => design.id === id) ?? GRAFT_SHOOTERS[0],
  mine: { texture: (element, armed) => mineKey(id, element, armed) },
  wall: { texture: (wear) => wallKey(id, wear) },
}));

/** Lo que hay hoy en el juego: "Brote", la mina y el muro de siempre. */
export const TODAY_ROW: LabRow = { id: 'today', name: 'Hoy (Brote)', short: 'Hoy', design: SHOOTER, mine: GAME_MINE, wall: GAME_WALL };

/** Las cuatro filas que se comparan: las propuestas y, al final, lo de hoy. */
export const LAB_ROWS: readonly LabRow[] = [...GRAFT_ROWS, TODAY_ROW];

/** La fila de `id` (lo de hoy si no la hay). */
export const rowOf = (id: string): LabRow => LAB_ROWS.find((row) => row.id === id) ?? TODAY_ROW;

/**
 * Las texturas del juego y, a la misma resolucion, las de las propuestas: disparadoras (36 dibujos), minas (dormida y en
 * cuenta atras, de fuego y de hielo) y muros (sus tres desgastes).
 */
export function paintLab(scene: Phaser.Scene, quality: QualityProfile): void {
  registerTextures(scene, quality.renderScale);
  for (const design of GRAFT_SHOOTERS) registerShooterTextures(scene, design);
  for (const id of GRAFT_IDS) {
    for (const element of ['fire', 'ice'] as const) {
      for (const armed of [false, true]) {
        paintArt(scene, mineKey(id, element, armed), MINE_SIZE.width, MINE_SIZE.height, (ctx) => paintGraftMine(ctx, id, armed, element));
      }
    }
    for (const wear of WALL_WEARS) paintArt(scene, wallKey(id, wear), WALL_SIZE.width, WALL_SIZE.height, (ctx) => paintGraftWall(ctx, id, wear));
  }
}

/** Lienzo y camara a la medida del contenedor, como en el juego (ADR-0007). */
export function keepFitted(scene: Phaser.Scene, quality: QualityProfile): void {
  const fit = () => fitCamera(scene, quality.renderScale);
  fit();
  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, fit));
}

/** Ancho de casilla del carril del centro del tablero: la vitrina y la silueta pintan a ese tamaño. */
export const BOARD_CELL = perspective.cellWidthAt({ x: BOARD.columns / 2, y: 2 + PLANT_LOOK.footY });

export const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 6 };

/** Escenas de la galeria, por vista. */
export const GRAFT_SCENES = {
  showcase: 'graft-showcase',
  arsenal: 'graft-arsenal',
  board: 'graft-board',
  family: 'graft-family',
  silhouette: 'graft-silhouette',
} as const;
export type GraftView = keyof typeof GRAFT_SCENES;
