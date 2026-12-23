/**
 * Suelo de la ciudad (T-097, TA-02): el asfalto roto con raices de los brotes 10 en adelante. Una calle vieja, clara de sol,
 * que las raices han levantado: una raiz parda por cada linea entre carriles (los dibuja), con la grieta que ha abierto a
 * sus lados, musgo y alguna hierba. Los carriles se alternan un poco mas claros y mas oscuros, asi se leen tambien sin color.
 *
 * El asfalto es claro y calido a proposito: Lid y el Brick son de color pizarra y en uno gris medio se perderian. Las grietas
 * van por la franja de atras de cada carril, detras de lo que se apoya en el (como las pistas de la placa reconquistada).
 *
 * Geometria pura: `asphaltCracks`; la red de raices es la de `roots.ts` (`rootNetwork`). El suelo es `ASPHALT_FLOOR`.
 */
import type { BoardPoint } from '../../core/board';
import { BOARD } from '../../config/balance';
import { P, boardEllipse, boardPath, boardRect, cwAt } from '../boardCanvas';
import { type Ctx, ellipse, leafShape, smallFlower } from '../canvasKit';
import { between, pick, seededRandom } from '../random';
import type { FloorDesign, FloorGrid } from './design';
import { ROOTS, laneLineY, paintRootFringe, rootNetwork, strokeStrand, type RootsPalette, type Strand } from './roots';

export const ASPHALT = {
  /** Franja del carril por donde van las grietas: la de atras, detras de lo que se apoya (en el 0,62). */
  cracks: { from: 0.12, to: 0.44 },
  /** Mitad de la grieta que abre cada raiz a sus lados, en carriles. */
  split: 0.1,
} as const;

/** Grietas sueltas de cada carril: quebradas, cortas y siempre en su franja. */
export function asphaltCracks(seed = 9707): BoardPoint[][] {
  const rand = seededRandom(seed);
  const cracks: BoardPoint[][] = [];
  const { from, to } = ASPHALT.cracks;
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    let x = between(rand, 0.2, 1.1);
    while (x < BOARD.columns - 0.9) {
      let y = between(rand, from, to);
      const crack: BoardPoint[] = [{ x, y: lane + y }];
      const legs = 3 + Math.floor(rand() * 4);
      for (let leg = 0; leg < legs; leg++) {
        x = Math.min(BOARD.columns - 0.15, x + between(rand, 0.07, 0.2));
        y = Math.min(to, Math.max(from, y + between(rand, -0.12, 0.12)));
        crack.push({ x, y: lane + y });
      }
      cracks.push(crack);
      x += between(rand, 0.7, 1.7);
    }
  }
  return cracks;
}

/** Los dos tonos del asfalto, de atras adelante: los carriles pares y los impares. */
const TONES = [
  { back: '#b0aaa3', front: '#c8c1b6' },
  { back: '#9b958f', front: '#afa89f' },
] as const;
const CRACK = '#6a645f';
const MOSS = ['#7cc24a', '#5ea83a', '#9bd65e'] as const;

/** Las raices: corteza parda con el lomo claro. `soil` no se pinta aqui: el suelo es el asfalto. */
const BARK: RootsPalette = {
  soil: { back: '', front: '', blots: [], grains: [], pebbles: [], vein: '' },
  root: { outline: '#4a2f1a', body: '#94683d', light: '#d0a06a', shadow: 'rgba(50, 40, 35, 0.35)', leaf: '#7cc24a' },
  depth: '',
  thick: 1.25,
};

export const ASPHALT_FLOOR: FloorDesign = {
  id: 'asphalt',
  swatch: { light: '#c8c1b6', dark: '#9b958f', line: { body: BARK.root.body, outline: BARK.root.outline } },
  paint(ctx, _rand, grid) {
    const rand = seededRandom(9731);
    paintAsphalt(ctx, rand);
    paintJoints(ctx, grid);
    paintCracks(ctx, rand);
    // De la red, las raices de los carriles y alguna raicilla suelta: con todas parece un alambre de espino.
    const strands = rootNetwork('hinted').filter((strand, i) => strand.kind === 'lane' || (strand.kind === 'sprig' && i % 7 === 0));
    const lanes = strands.filter((strand) => strand.kind === 'lane');
    for (const strand of lanes) paintSplit(ctx, strand);
    const order: ReadonlyArray<Strand['kind']> = ['sprig', 'lane'];
    for (const pass of ['shadow', 'outline', 'body', 'light'] as const) {
      for (const kind of order) {
        if (pass === 'light' && kind !== 'lane') continue;
        for (const strand of strands) if (strand.kind === kind) strokeStrand(ctx, strand, pass, BARK);
      }
    }
    paintLife(ctx, rand);
    // Profundidad: lo de atras, un poco mas en sombra.
    boardRect(ctx, 0, 0, BOARD.columns, BOARD.lanes);
    const depth = ctx.createLinearGradient(0, P(0, 0).y, 0, P(0, BOARD.lanes).y);
    depth.addColorStop(0, 'rgba(70, 50, 60, 0.12)');
    depth.addColorStop(1, 'rgba(255, 240, 210, 0.05)');
    ctx.fillStyle = depth;
    ctx.fill();
  },
  paintFront(ctx) {
    // El canto de la calle: la capa de asfalto y, debajo, la grava.
    const a = P(0, BOARD.lanes);
    const b = P(BOARD.columns, BOARD.lanes);
    const h = cwAt(BOARD.columns / 2, BOARD.lanes) * 0.08;
    const width = b.x - a.x;
    ctx.fillStyle = '#7d7670';
    ctx.fillRect(a.x, a.y, width, h * 0.6);
    ctx.fillStyle = '#b8a98f';
    ctx.fillRect(a.x, a.y + h * 0.6, width, h * 0.4);
    const rand = seededRandom(9743);
    for (let i = 0; i < 90; i++) {
      const r = h * between(rand, 0.08, 0.18);
      ellipse(ctx, a.x + r + rand() * (width - 2 * r), a.y + h * between(rand, 0.68, 0.94), r * 1.3, r, pick(rand, ['#d8cbb2', '#978a74', '#c8b99e']));
    }
    paintRootFringe(ctx, 9751, BARK);
  },
};

/** El asfalto: cada carril con su tono, remiendos mas oscuros, manchas y el grano. */
function paintAsphalt(ctx: Ctx, rand: () => number): void {
  const { lanes, columns } = BOARD;
  for (let lane = 0; lane < lanes; lane++) {
    const tone = TONES[lane % TONES.length];
    boardRect(ctx, 0, lane, columns, lane + 1);
    const g = ctx.createLinearGradient(0, P(0, 0).y, 0, P(0, lanes).y);
    g.addColorStop(0, tone.back);
    g.addColorStop(1, tone.front);
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.save();
  boardRect(ctx, 0, 0, columns, lanes);
  ctx.clip();
  // Remiendos de cuando alguien arreglaba la calle. Todos oscuros: uno claro parecia una casilla con el resalte de sembrar.
  for (let i = 0; i < 9; i++) {
    const lane = Math.floor(rand() * lanes);
    const x = between(rand, 0.3, columns - 1.6);
    const y = lane + between(rand, 0.14, 0.4);
    boardRect(ctx, x, y, x + between(rand, 0.5, 1.2), y + between(rand, 0.25, 0.42));
    ctx.fillStyle = pick(rand, ['rgba(80, 72, 70, 0.13)', 'rgba(64, 58, 62, 0.16)']);
    ctx.fill();
  }
  for (let i = 0; i < 46; i++) {
    boardEllipse(ctx, { x: rand() * columns, y: rand() * lanes }, between(rand, 0.12, 0.4), between(rand, 0.06, 0.16), 16);
    ctx.fillStyle = pick(rand, ['rgba(70, 62, 60, 0.06)', 'rgba(255, 248, 232, 0.08)']);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 2200; i++) {
    const x = rand() * columns;
    const y = rand() * lanes;
    const p = P(x, y);
    const s = cwAt(x, y) * between(rand, 0.006, 0.013);
    ctx.fillStyle = pick(rand, ['rgba(80, 72, 68, 0.32)', 'rgba(255, 250, 238, 0.42)', 'rgba(110, 100, 94, 0.3)']);
    ctx.fillRect(p.x, p.y, s * 1.4, s);
  }
}

/** Juntas de la calle en cada columna (SU-03): insinuadas, una muesca junto a cada linea; a la vista, la junta entera. */
function paintJoints(ctx: Ctx, grid: FloorGrid): void {
  ctx.lineCap = 'round';
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 1; col < BOARD.columns; col++) {
      const spans: ReadonlyArray<readonly [number, number]> = grid === 'shown' ? [[0.06, 0.94]] : [[0.1, 0.24], [0.8, 0.92]];
      for (const [from, to] of spans) {
        boardPath(ctx, [{ x: col, y: lane + from }, { x: col, y: lane + to }]);
        ctx.strokeStyle = grid === 'shown' ? 'rgba(90, 82, 78, 0.5)' : 'rgba(90, 82, 78, 0.42)';
        ctx.lineWidth = cwAt(col, lane) * 0.014;
        ctx.stroke();
      }
    }
  }
}

/** Grietas con su canto iluminado y, en algunas, una matita que asoma. */
function paintCracks(ctx: Ctx, rand: () => number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const crack of asphaltCracks()) {
    const w = Math.max(1, cwAt(crack[0].x, crack[0].y) * 0.014);
    ctx.save();
    ctx.translate(0, w);
    boardPath(ctx, crack);
    ctx.strokeStyle = 'rgba(255, 248, 234, 0.5)';
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.restore();
    boardPath(ctx, crack);
    ctx.strokeStyle = CRACK;
    ctx.stroke();
    if (rand() < 0.4) sprout(ctx, rand, crack[Math.floor(rand() * crack.length)], 0.07);
  }
}

/** La grieta que abre la raiz de un carril: una franja oscura a lo largo, con el borde mordido. */
function paintSplit(ctx: Ctx, strand: Strand): void {
  const rand = seededRandom(9761 + Math.round(strand.points[0].y * 100));
  const inside = strand.points.filter((point) => point.x >= 0);
  const edge = (side: number) => inside.map((point, i) => ({ x: point.x, y: point.y + side * ASPHALT.split * between(rand, 0.45, 1) * Math.max(0.35, 1 - i / inside.length) }));
  const clampY = (point: BoardPoint) => ({ x: point.x, y: Math.min(BOARD.lanes, Math.max(0, point.y)) });
  boardPath(ctx, [...edge(-1), ...edge(1).reverse()].map(clampY));
  ctx.closePath();
  ctx.fillStyle = 'rgba(92, 78, 66, 0.55)';
  ctx.fill();
}

/** Una matita de hojas en un punto del suelo. `size`, en anchos de casilla. */
function sprout(ctx: Ctx, rand: () => number, at: BoardPoint, size: number): void {
  const p = P(at.x, at.y);
  const length = cwAt(at.x, at.y) * size;
  for (const angle of [-2.5, -1.9, -1.2, -0.6]) {
    leafShape(ctx, p.x, p.y, length * between(rand, 0.7, 1.1), length * 0.36, angle);
    ctx.fillStyle = pick(rand, MOSS);
    ctx.fill();
  }
}

/** Musgo y florecillas junto a las raices, mas hacia la izquierda, de donde vienen las plantas. */
function paintLife(ctx: Ctx, rand: () => number): void {
  const beside = (spread: number): BoardPoint => {
    const line = Math.floor(rand() * (BOARD.lanes + 1));
    const x = Math.pow(rand(), 1.4) * (ROOTS.toX - 0.3) + 0.1;
    return { x, y: laneLineY(line) + between(rand, -spread, spread) };
  };
  for (let i = 0; i < 90; i++) {
    const at = beside(0.08);
    const p = P(at.x, at.y);
    const r = cwAt(at.x, at.y) * between(rand, 0.025, 0.055);
    ellipse(ctx, p.x, p.y + 1, r * 1.6, r, 'rgba(50, 60, 30, 0.35)');
    ellipse(ctx, p.x, p.y, r * 1.5, r * 0.9, pick(rand, MOSS));
    ellipse(ctx, p.x - r * 0.4, p.y - r * 0.3, r * 0.6, r * 0.35, '#b9eb84');
  }
  for (let i = 0; i < 20; i++) sprout(ctx, rand, beside(0.05), 0.09);
  for (let i = 0; i < 12; i++) {
    const at = beside(0.05);
    const p = P(at.x, at.y);
    smallFlower(ctx, p.x, p.y, cwAt(at.x, at.y) * 0.017, pick(rand, ['#ffffff', '#fff1a6', '#ffd6ea']), '#f6c343');
  }
}
