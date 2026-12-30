/**
 * Piezas del estado de la escena del tablero: claves de casilla, pulsar, arrastrar, recolocar y lo que abre una ficha.
 *
 * Piezas del estado de la escena del tablero (T-059, antes en `BoardScene.ts`): la clave de una casilla (`cellKey`,
 * `keyCell`, `sameCell`), lo pulsado y lo arrastrado (`PlantPress`, `PlantDrag`), la disparadora que se recoloca
 * (`Relocation`) y lo que abre una ficha (`InfoTarget`, `infoKey`).
 */
import type { Cell } from '../../core/board';
import type { SideKind } from '../../core/gadgets';
import type { FusionDragView } from '../../view/fusionDragView';

export const cellKey = (cell: Cell) => `${cell.lane}:${cell.col}`;
export const keyCell = (key: string): Cell => {
  const [lane, col] = key.split(':').map(Number);
  return { lane, col };
};
export const sameCell = (a: Cell | null, b: Cell | null) => a !== null && b !== null && a.lane === b.lane && a.col === b.col;

/**
 * Planta (o mina, T-009, o muro, T-024) pulsada con el boton aun abajo: si el puntero se mueve lo bastante, empieza a
 * arrastrarse (T-006).
 */
export interface PlantPress {
  /** Una disparadora (para fusionarla o seleccionarla) o un elemento sembrado, mina o muro (para infundir con el). */
  kind: 'plant' | 'element';
  cell: Cell;
  pointerId: number;
  x: number;
  y: number;
}

/**
 * Arrastre en curso de una planta para fusionarla con otra (T-006), o de una mina (T-009) o un muro (T-024) para infundir
 * una disparadora. Mientras dura, lo arrastrado sigue en su casilla.
 */
export interface PlantDrag {
  kind: 'plant' | 'element';
  from: Cell;
  pointerId: number;
  /** Del punto pulsado a los pies de la planta, en anchos de casilla (ver `dragGround`). */
  grab: { x: number; y: number };
  view: FusionDragView;
  /** Casillas de las plantas sobre las que se puede soltar ahora mismo (fusionar o infundir). */
  targets: Cell[];
  /** Casilla bajo la planta arrastrada, si cae en el tablero. */
  over: Cell | null;
  /** Ancho de casilla de la ultima posicion valida (para cuando el puntero sale por encima del horizonte). */
  cellWidth: number;
}

/**
 * Disparadora en la mano para recolocarla con el poder (T-021). Mientras dura, sigue en su casilla medio transparente. Se
 * elige con un toque (y espera el toque en su destino) o se arrastra hasta el (`dragging`), como al fusionar.
 */
export interface Relocation {
  from: Cell;
  view: FusionDragView;
  /** Del punto pulsado a sus pies, en anchos de casilla (ver `dragGround`); 0 tras elegirla con un toque. */
  grab: { x: number; y: number };
  cellWidth: number;
  /** Casilla bajo la planta que se lleva, si cae en el tablero. */
  over: Cell | null;
  /** Puntero que la tiene pulsada: si se mueve lo bastante, se arrastra. Null tras soltarla sin moverla. */
  pointerId: number | null;
  press: { x: number; y: number };
  dragging: boolean;
}

/**
 * Lo que se puede inspeccionar con doble clic (T-010): lo sembrado en una casilla (planta, mina, muro o, T-021, bloque de
 * hielo), un enemigo, el jefe que se prepara a la derecha del tablero (`omen`), aunque aun no este en el cesped, o la silueta de una tropa que
 * se levantara con el reinicio (`fallen`, T-100).
 */
export type InfoTarget = { kind: SownInfoKind; cell: Cell } | { kind: 'enemy'; id: number } | { kind: 'omen' } | { kind: 'fallen'; id: number };

/**
 * Lo del tablero que tiene ficha: la disparadora, la mina, el muro, los artilugios (T-064, T-111), la antiaerea (T-118), el bloque de hielo, los abrojos (T-081) y
 * una puerta, marcada o abierta (T-093).
 */
export type SownInfoKind = 'plant' | 'mine' | 'wall' | SideKind | 'ice' | 'caltrops' | 'door';

export const infoKey = (target: InfoTarget) =>
  target.kind === 'omen' ? 'omen' : target.kind === 'enemy' || target.kind === 'fallen' ? `${target.kind}:${target.id}` : `${target.kind}:${cellKey(target.cell)}`;
