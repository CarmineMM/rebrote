/**
 * Lo que un tour de ayuda senala en el tablero, pasado a la pagina (`tourBoardOf`), y sus dibujos (`tourArtOf`).
 *
 * Lo que un tour de ayuda puede senalar en el tablero (T-013, ADR-0012; T-059, antes en `BoardScene.ts`): las casillas,
 * plantas, minas, alcances y contornos que elige `tourCells`, pasados a la pagina (`tourBoardOf`), y los dibujos de los
 * bocadillos recortados de las texturas (`tourArtOf`). La escena los manda a React por el `EventBus` cuando cambian.
 */
import type * as Phaser from 'phaser';
import { BOARD, SLINGSHOT, ICE_WALL, MINE } from '../../config/balance';
import { antiairLanes } from '../../core/antiair';
import { cellCenter, type Cell } from '../../core/board';
import type { MatchState } from '../../core/match';
import type { ElementType } from '../../core/plants';
import { isUnlocked } from '../../core/unlocks';
import { grenadeAt, iceWallCellsIn, powerLevel } from '../../core/powers';
import { caltropsCells } from '../../core/devices';
import { firecrackerCells } from '../../core/firecracker';
import type { PagePoint, TourArt, TourBoard, TourSpot } from '../../EventBus';
import { perspective } from '../../view/layout';
import { plantPlacement } from '../../view/plantView';
import { portraitUrl, tourGroundUrl, type PortraitSubject } from '../../view/portrait';
import { GARDEN_SCENERY, sceneryOf } from '../../view/scenery';
import { tourCells } from '../../view/tourSpots';
import { LOOK } from './look';

/** Lo que el tour necesita de la escena: pasar un punto del mundo a la pagina y los pies de lo sembrado que se ve. */
export interface TourPage {
  toPage(x: number, y: number): PagePoint;
  mineFoot(cell: Cell): { x: number; y: number } | undefined;
  wallFoot(cell: Cell): { x: number; y: number } | undefined;
}

/** Dibujos de los bocadillos de los tours: las mismas texturas del tablero, recortadas (como la foto de la ficha, sin fondo). */
export function tourArtOf(scene: Phaser.Scene, match: MatchState): TourArt {
  const cutout = (subject: PortraitSubject) => portraitUrl(scene, subject, { backdrop: false });
  const shooter = (cannons: 1 | 2, element: ElementType | null) => cutout({ kind: 'shooter', cannons, element, level: 1 });
  const mine = (element: 'fire' | 'ice', armed: boolean) => cutout({ kind: 'mine', element, armed });
  const art: TourArt = {
    shooter: shooter(1, null),
    shooter2: shooter(2, null),
    shooterFire: shooter(1, 'fire'),
    shooterIce: shooter(1, 'ice'),
    shooterShield: shooter(1, 'shield'),
    fireMine: mine('fire', false),
    fireMineArmed: mine('fire', true),
    iceMine: mine('ice', false),
    iceMineArmed: mine('ice', true),
    wall: cutout({ kind: 'wall', wear: 0 }),
    grenade: cutout({ kind: 'grenade' }),
    iceBlock: cutout({ kind: 'ice', wear: 0 }),
    crossbow: cutout({ kind: 'crossbow' }),
    gearWheel: cutout({ kind: 'gearWheel' }),
    caltrops: cutout({ kind: 'caltrops' }),
    spitter: cutout({ kind: 'enemy', enemy: 'spitter', level: 1, enraged: false, hasted: false }),
    worm: cutout({ kind: 'enemy', enemy: 'worm', level: 1, enraged: false, hasted: false }),
  };
  if (isUnlocked(match, 'antiair') || match.powers.some((power) => power.id === 'firecracker')) art.dropper = cutout({ kind: 'enemy', enemy: 'dropper', level: 1, enraged: false, hasted: false });
  // El suelo de los dibujos: el CSS pinta el del jardin; otro escenario manda el suyo (T-054).
  const scenery = sceneryOf(match.outbreak);
  if (scenery.floor.id !== GARDEN_SCENERY.floor.id) art.ground = tourGroundUrl(scenery.floor);
  return art;
}

/** Lo que un tour puede senalar ahora mismo, en la pagina: casillas, plantas, minas, alcances y contornos. */
export function tourBoardOf(match: MatchState, page: TourPage): TourBoard {
  const cells = tourCells(match);
  const spots: TourBoard['spots'] = {};
  const areas: TourBoard['areas'] = {};
  if (cells.sowCell) spots.sowCell = cellSpot(page, cells.sowCell);
  if (cells.mineCell) spots.mineCell = cellSpot(page, cells.mineCell);
  if (cells.shooter) {
    spots.shooter = plantSpot(page, cells.shooter);
    areas.shooterLane = boardArea(page, cells.shooter.col, BOARD.columns, cells.shooter.lane, cells.shooter.lane + 1);
  }
  if (cells.infusable) spots.infusable = plantSpot(page, cells.infusable);
  // Escudo (T-024): donde sembrar el muro, el muro sembrado y la disparadora que se puede infundir con escudo.
  if (cells.wallCell) spots.wallCell = cellSpot(page, cells.wallCell);
  if (cells.wall) spots.wall = wallSpot(page, cells.wall);
  if (cells.shieldInfusable) spots.shieldInfusable = plantSpot(page, cells.shieldInfusable);
  // T-037: el muro que se puede llevar a una disparadora y esa disparadora.
  if (cells.wallInfusion) {
    spots.wallSource = wallSpot(page, cells.wallInfusion.wall);
    spots.wallTarget = plantSpot(page, cells.wallInfusion.target);
  }
  if (cells.mineInfusion) {
    spots.mine = mineSpot(page, cells.mineInfusion.mine);
    spots.mineTarget = plantSpot(page, cells.mineInfusion.target);
  }
  if (cells.fusion) {
    spots.fuseFrom = plantSpot(page, cells.fusion.from);
    spots.fuseTo = plantSpot(page, cells.fusion.to);
  }
  const { fire, ice } = cells.mines;
  if (fire) {
    spots.fireMine = mineSpot(page, fire);
    spots.fireBlast = blastSpot(page, fire);
  }
  if (ice) {
    spots.iceMine = mineSpot(page, ice);
    spots.iceBlast = blastSpot(page, ice);
  }
  // Poderes (T-021): adonde recolocar la disparadora senalada, donde lanzar la granada (y su alcance) y el muro de hielo.
  if (cells.relocateTo) spots.relocateTo = cellSpot(page, cells.relocateTo);
  spots.grenadeCell = cellSpot(page, cells.grenadeCell);
  spots.grenadeBlast = blastSpot(page, cells.grenadeCell, grenadeAt(powerLevel(match, 'grenade')).radius);
  if (cells.iceWallCell) spots.iceWallCells = columnSpot(page, iceWallCellsIn(match, cells.iceWallCell));
  // T-081: los ingenios de Ada. La rueda, su carril entero; los abrojos, sus tres casillas.
  spots.wheelCell = cellSpot(page, cells.wheelCell);
  areas.wheelLane = boardArea(page, 0, BOARD.columns, cells.wheelCell.lane, cells.wheelCell.lane + 1);
  if (cells.caltropsCell) spots.caltropsCells = columnSpot(page, caltropsCells(cells.caltropsCell));
  // T-120: la traca, el cuadro entero que alcanza.
  spots.firecrackerCell = cellSpot(page, cells.firecrackerCell);
  const blast = firecrackerCells(cells.firecrackerCell);
  const end = blast[blast.length - 1];
  areas.firecrackerArea = boardArea(page, blast[0].col, end.col + 1, blast[0].lane, end.lane + 1);
  // T-064: la ballesta montada y su carril, por donde vuela el virote.
  if (cells.crossbow) {
    spots.crossbow = plantSpot(page, cells.crossbow);
    areas.crossbowLane = boardArea(page, cells.crossbow.col, BOARD.columns, cells.crossbow.lane, cells.crossbow.lane + 1);
  }
  // T-111: donde montar el Tirachinas, detras de algo, y el montado, con su carril desde donde empieza a alcanzar.
  if (cells.slingshotCell) spots.slingshotCell = cellSpot(page, cells.slingshotCell);
  if (cells.slingshot) {
    const { lane, col } = cells.slingshot;
    spots.slingshot = plantSpot(page, cells.slingshot);
    areas.slingshotLane = boardArea(page, Math.min(BOARD.columns - 1, col + 0.5 + SLINGSHOT.minRange), BOARD.columns, lane, lane + 1);
  }
  // T-118: la antiaerea y los carriles que cubre, enteros.
  if (cells.antiair) {
    const lanes = antiairLanes(cells.antiair.lane);
    spots.antiair = plantSpot(page, cells.antiair);
    areas.antiairLanes = boardArea(page, 0, BOARD.columns, lanes[0], lanes[lanes.length - 1] + 1);
  }
  // T-119: la pieza que cubrir y la que ya lleva el paraguas.
  if (cells.coverable) spots.coverable = plantSpot(page, cells.coverable);
  if (cells.covered) spots.covered = plantSpot(page, cells.covered);
  areas.exit = boardArea(page, LOOK.tourSpot.exitFromX, 0, 0, BOARD.lanes);
  return { spots, areas };
}

/** Elipse de la pagina con centro en un punto del mundo y radios en unidades del mundo. */
function pageSpot(page: TourPage, x: number, y: number, rx: number, ry: number): TourSpot {
  const center = page.toPage(x, y);
  const edge = page.toPage(x + rx, y + ry);
  return { x: center.pageX, y: center.pageY, rx: Math.abs(edge.pageX - center.pageX), ry: Math.abs(edge.pageY - center.pageY) };
}

/** Una casilla del suelo, algo mayor que ella. */
function cellSpot(page: TourPage, cell: Cell): TourSpot {
  const center = cellCenter(cell);
  const at = perspective.toScreen(center);
  const top = perspective.toScreen({ x: center.x, y: cell.lane }).y;
  const bottom = perspective.toScreen({ x: center.x, y: cell.lane + 1 }).y;
  const grow = LOOK.tourSpot.cell;
  return pageSpot(page, at.x, at.y, (perspective.cellWidthAt(center) / 2) * grow, ((bottom - top) / 2) * grow);
}

/** El cuerpo de la disparadora de una casilla. */
function plantSpot(page: TourPage, cell: Cell): TourSpot {
  const { screen, cellWidth } = plantPlacement(cell);
  const { up, rx, ry } = LOOK.tourSpot.plant;
  return pageSpot(page, screen.x, screen.y - cellWidth * up, cellWidth * rx, cellWidth * ry);
}

/** El cuerpo de la mina de una casilla. */
function mineSpot(page: TourPage, cell: Cell): TourSpot {
  const { screen, cellWidth } = plantPlacement(cell);
  const foot = page.mineFoot(cell) ?? screen;
  const { up, rx, ry } = LOOK.tourSpot.mine;
  return pageSpot(page, foot.x, foot.y - cellWidth * up, cellWidth * rx, cellWidth * ry);
}

/** El cuerpo del muro de una casilla (T-024): mas ancho y algo mas alto que una disparadora. */
function wallSpot(page: TourPage, cell: Cell): TourSpot {
  const { screen, cellWidth } = plantPlacement(cell);
  const foot = page.wallFoot(cell) ?? screen;
  const { up, rx, ry } = LOOK.tourSpot.wall;
  return pageSpot(page, foot.x, foot.y - cellWidth * up, cellWidth * rx, cellWidth * ry);
}

/**
 * Unas casillas de una columna: las del muro de hielo (T-021; tres, o mas con su nivel, T-022) o las de los abrojos (T-081).
 * Una elipse alta sobre su columna, del primer carril al ultimo.
 */
function columnSpot(page: TourPage, cells: readonly Cell[]): TourSpot {
  const first = cells[0].lane;
  const last = cells[cells.length - 1].lane;
  const center = { x: cells[0].col + 0.5, y: (first + last + 1) / 2 };
  const at = perspective.toScreen(center);
  // La elipse de siempre cubre tres carriles; con mas, crece en proporcion.
  const lane = (perspective.toScreen({ x: center.x, y: center.y + 0.5 }).y - perspective.toScreen({ x: center.x, y: center.y - 0.5 }).y) * (cells.length / ICE_WALL.span);
  const { rx, ry } = LOOK.tourSpot.iceWall;
  return pageSpot(page, at.x, at.y, perspective.cellWidthAt(center) * rx, lane * ry);
}

/** Hasta donde llega la explosion de una casilla (la de la mina, `MINE.blastRadius`, o la de la granada), aplastado por la camara. */
function blastSpot(page: TourPage, cell: Cell, radius: number = MINE.blastRadius): TourSpot {
  const center = cellCenter(cell);
  const at = perspective.toScreen(center);
  const top = perspective.toScreen({ x: center.x, y: center.y - radius }).y;
  const bottom = perspective.toScreen({ x: center.x, y: center.y + radius }).y;
  return pageSpot(page, at.x, at.y, perspective.cellWidthAt(center) * radius, (bottom - top) / 2);
}

/** Contorno en la pagina de un trozo del tablero (de `x0` a `x1` en columnas y de `y0` a `y1` en carriles). */
function boardArea(page: TourPage, x0: number, x1: number, y0: number, y1: number): PagePoint[] {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ].map((corner) => {
    const at = perspective.toScreen(corner);
    return page.toPage(at.x, at.y);
  });
}
