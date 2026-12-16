/**
 * Arte de lo que deja Chernobyl en el suelo (T-080), sin Phaser: la escoria, la casilla al rojo, las gotas y el calor.
 * La escoria de una casilla fundida (`paintSlag`) y sus grietas al rojo para que laten (`paintSlagGlow`), la casilla que brilla
 * antes de que llegue (`paintHotCell`) con su aviso flotante y el haz que lo une a ella (`paintHotMarker`, `paintHotBeam`), las gotas del chorro con el que funde (`paintMoltenDrop`) y el calor que le sale del
 * cuerpo (`paintHeat`). Desde T-085, el pegote que escupe (`paintMoltenGlob`) y el charco que burbujea donde cae
 * (`paintMoltenPuddle`, `paintMoltenBubble`). Los registra `chernobylTextures.ts`.
 *
 * La escoria es una costra negra con grietas naranjas, con la misma forma en cada partida (`seededRandom`): se distingue del
 * suelo de afuera y de una casilla vacia tambien en el nivel Bajo, sin brillos, y a 568 x 320. Vista desde arriba: la vista
 * la aplasta para la perspectiva, como la casilla marcada de un jefe (`SleeperMark`).
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { seededRandom } from './random';

/** Lienzos, en pixeles de diseno. La escoria y la casilla al rojo, del ancho de una casilla (160) con margen. */
export const SLAG_SIZE = {
  cell: { width: 180, height: 180 },
  drop: 28,
  heat: 128,
  /** El aviso que flota sobre la casilla al rojo: una gota con la punta hacia abajo. */
  marker: { width: 72, height: 96 },
  /** El haz que baja del aviso hasta el centro de la casilla, para que se vea a cual senala. */
  beam: { width: 24, height: 128 },
  /** El pegote de metal que escupe (T-085, CH-11) y las burbujas del charco que deja, que va en el lienzo de `cell`. */
  glob: 64,
  bubble: 24,
} as const;

/** Colores de la escoria: costra, grietas y su nucleo. */
const SLAG = { crust: ['#4d403c', '#2b211e', '#130d0b'] as const, rim: '#0d0807', crack: '#ff6a12', core: '#ffd76a' } as const;

type Crack = ReadonlyArray<readonly [number, number]>;

/** La mancha de escoria: un borron casi redondo que llena la casilla, con el borde irregular. */
function blob(ctx: Ctx, cx: number, cy: number, r: number, rand: () => number): void {
  const points = 18;
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = i === points ? 0 : i;
    const rr = r * (0.9 + 0.1 * Math.sin(k * 2.7) + (rand() - 0.5) * 0.08);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Las grietas de la escoria: ramas que salen del centro, siempre las mismas. */
function cracks(): Crack[] {
  const rand = seededRandom(80);
  const { width, height } = SLAG_SIZE.cell;
  const cx = width / 2;
  const cy = height / 2;
  const list: Crack[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.6;
    const branch: Array<readonly [number, number]> = [[cx + Math.cos(a) * 10, cy + Math.sin(a) * 10]];
    let r = 10;
    let angle = a;
    while (r < 70) {
      r += 12 + rand() * 10;
      angle += (rand() - 0.5) * 0.7;
      branch.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
    list.push(branch);
    // Una ramita a media rama.
    const mid = branch[Math.floor(branch.length / 2)];
    const side = angle + (rand() < 0.5 ? -1 : 1) * 0.9;
    list.push([mid, [mid[0] + Math.cos(side) * 18, mid[1] + Math.sin(side) * 18]]);
  }
  return list;
}

function drawCracks(ctx: Ctx, list: readonly Crack[], color: string, width: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  for (const crack of list) {
    ctx.beginPath();
    ctx.moveTo(crack[0][0], crack[0][1]);
    for (const [x, y] of crack.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
  }
}

/** La escoria de una casilla fundida (CH-07): costra negra con grumos y grietas naranjas. */
export function paintSlag(ctx: Ctx): void {
  const { width, height } = SLAG_SIZE.cell;
  const cx = width / 2;
  const cy = height / 2;
  const rand = seededRandom(7);
  // Un cerco quemado alrededor, para que se lea el borde sobre cualquier suelo.
  blob(ctx, cx, cy, 86, rand);
  ctx.fillStyle = 'rgba(20, 8, 4, 0.55)';
  ctx.fill();
  blob(ctx, cx, cy, 78, rand);
  const g = ctx.createRadialGradient(cx - 20, cy - 24, 6, cx, cy, 82);
  g.addColorStop(0, SLAG.crust[0]);
  g.addColorStop(0.55, SLAG.crust[1]);
  g.addColorStop(1, SLAG.crust[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = SLAG.rim;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Grumos de costra.
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const r = 18 + rand() * 46;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const size = 6 + rand() * 8;
    ellipse(ctx, x, y, size, size * 0.8, '#3a2e2a');
    ellipse(ctx, x - size * 0.3, y - size * 0.3, size * 0.4, size * 0.25, 'rgba(255, 255, 255, 0.16)');
  }
  const list = cracks();
  drawCracks(ctx, list, SLAG.crack, 6);
  drawCracks(ctx, list, SLAG.core, 2.2);
  // El centro, donde aun queda metal.
  circle(ctx, cx, cy, 9, SLAG.crack);
  circle(ctx, cx, cy, 4.5, SLAG.core);
}

/** Solo las grietas de la escoria, anchas y claras: la vista las hace latir encima con brillo aditivo. */
export function paintSlagGlow(ctx: Ctx): void {
  const list = cracks();
  drawCracks(ctx, list, 'rgba(255, 110, 30, 0.45)', 14);
  drawCracks(ctx, list, 'rgba(255, 200, 90, 0.9)', 5);
}

/**
 * La casilla que brilla al rojo antes de que llegue (CH-04): un resplandor rojo y naranja con un cerco mas vivo en el borde.
 * La vista la hace latir, mas fuerte y mas deprisa al final.
 */
export function paintHotCell(ctx: Ctx): void {
  const { width, height } = SLAG_SIZE.cell;
  const cx = width / 2;
  const cy = height / 2;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 86);
  g.addColorStop(0, 'rgba(255, 214, 110, 0.85)');
  g.addColorStop(0.45, 'rgba(255, 110, 30, 0.65)');
  g.addColorStop(0.85, 'rgba(214, 40, 14, 0.55)');
  g.addColorStop(1, 'rgba(214, 40, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.beginPath();
  ctx.arc(cx, cy, 72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 70, 20, 0.95)';
  ctx.lineWidth = 6;
  ctx.setLineDash([16, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
}

/**
 * El aviso que flota sobre la casilla al rojo (CH-04): una gota de metal fundido con la punta hacia la casilla y el borde
 * oscuro. Va por encima de todo, porque la plancha del Brick de delante tapa la casilla justo cuando importa.
 */
export function paintHotMarker(ctx: Ctx): void {
  const { width, height } = SLAG_SIZE.marker;
  const cx = width / 2;
  const r = width * 0.34;
  const cy = r + 8;
  const tip = height - 8;
  const drop = (): void => {
    ctx.beginPath();
    ctx.moveTo(cx, tip);
    ctx.bezierCurveTo(cx - r * 0.3, tip - r * 0.8, cx - r, cy + r * 0.7, cx - r, cy);
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.bezierCurveTo(cx + r, cy + r * 0.7, cx + r * 0.3, tip - r * 0.8, cx, tip);
    ctx.closePath();
  };
  drop();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#2b1d18';
  ctx.stroke();
  const g = ctx.createLinearGradient(0, cy - r, 0, tip);
  g.addColorStop(0, '#fff2c0');
  g.addColorStop(0.4, '#ffa040');
  g.addColorStop(1, '#d2400e');
  drop();
  ctx.fillStyle = g;
  ctx.fill();
  ellipse(ctx, cx - r * 0.36, cy - r * 0.28, r * 0.2, r * 0.32, 'rgba(255, 255, 255, 0.8)', -0.4);
}

/** El haz del aviso: una franja naranja, mas viva abajo (en la casilla) y que se apaga hacia arriba y hacia los lados. */
export function paintHotBeam(ctx: Ctx): void {
  const { width, height } = SLAG_SIZE.beam;
  const across = ctx.createLinearGradient(0, 0, width, 0);
  across.addColorStop(0, 'rgba(255, 122, 26, 0)');
  across.addColorStop(0.5, 'rgba(255, 190, 90, 1)');
  across.addColorStop(1, 'rgba(255, 122, 26, 0)');
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, width, height);
  // Se apaga hacia arriba: el aviso ya se ve solo.
  ctx.globalCompositeOperation = 'destination-in';
  const up = ctx.createLinearGradient(0, 0, 0, height);
  up.addColorStop(0, 'rgba(0, 0, 0, 0.15)');
  up.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.fillStyle = up;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}

/** Una gota del chorro de metal fundido: blanca por dentro, naranja por fuera. */
export function paintMoltenDrop(ctx: Ctx): void {
  const c = SLAG_SIZE.drop / 2;
  const g = ctx.createRadialGradient(c - 2, c - 2, 1, c, c, c);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, '#ffe27a');
  g.addColorStop(0.75, '#ff7a1a');
  g.addColorStop(1, 'rgba(210, 64, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SLAG_SIZE.drop, SLAG_SIZE.drop);
}

/** El calor que le sale del cuerpo: un halo naranja que se suma a lo de debajo (aditivo). */
export function paintHeat(ctx: Ctx): void {
  const c = SLAG_SIZE.heat / 2;
  const g = ctx.createRadialGradient(c, c, 2, c, c, c);
  g.addColorStop(0, 'rgba(255, 200, 110, 0.9)');
  g.addColorStop(0.4, 'rgba(255, 120, 40, 0.45)');
  g.addColorStop(1, 'rgba(255, 80, 20, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SLAG_SIZE.heat, SLAG_SIZE.heat);
}

/** Colores del metal recien escupido (T-085): borde de costra, y de dentro afuera, blanco, amarillo, naranja y rojo. */
const MOLTEN = { rim: '#2b1d18', stops: ['#fff6cc', '#ffd15a', '#ff8a24', '#c8360c'] as const } as const;

/**
 * El pegote de metal fundido que escupe Chernobyl (T-085, CH-11): una bola con dos grumos, al rojo por dentro y con el borde
 * oscuro, para que se lea sobre el cesped sin brillos. La vista lo hace girar en vuelo.
 */
export function paintMoltenGlob(ctx: Ctx): void {
  const size = SLAG_SIZE.glob;
  const c = size / 2;
  const shape = (): void => {
    ctx.beginPath();
    ctx.arc(c, c + 2, 20, 0, Math.PI * 2);
    ctx.moveTo(c + 24, c - 8);
    ctx.arc(c + 15, c - 8, 9, 0, Math.PI * 2);
    ctx.moveTo(c - 10, c - 14);
    ctx.arc(c - 17, c - 14, 7, 0, Math.PI * 2);
  };
  shape();
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = MOLTEN.rim;
  ctx.stroke();
  const g = ctx.createRadialGradient(c - 6, c - 8, 2, c, c, 26);
  MOLTEN.stops.forEach((color, i) => g.addColorStop(i / (MOLTEN.stops.length - 1), color));
  shape();
  ctx.fillStyle = g;
  ctx.fill();
  ellipse(ctx, c - 8, c - 6, 6, 4, 'rgba(255, 255, 255, 0.85)', -0.6);
  circle(ctx, c + 8, c + 10, 2.2, '#fff6cc');
}

/**
 * El charco de metal que deja el pegote al caer (T-085, CH-11), en el lienzo de una casilla y visto desde arriba: metal al
 * rojo con el borde de costra, islotes de escoria y burbujas pintadas. La vista lo hace crecer mientras falta para que funda
 * y le saca burbujas que revientan (`paintMoltenBubble`).
 */
export function paintMoltenPuddle(ctx: Ctx): void {
  const { width, height } = SLAG_SIZE.cell;
  const cx = width / 2;
  const cy = height / 2;
  const rand = seededRandom(85);
  blob(ctx, cx, cy, 70, rand);
  ctx.fillStyle = 'rgba(30, 10, 4, 0.5)';
  ctx.fill();
  blob(ctx, cx, cy, 62, rand);
  const g = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 64);
  MOLTEN.stops.forEach((color, i) => g.addColorStop(i / (MOLTEN.stops.length - 1), color));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = MOLTEN.rim;
  ctx.lineWidth = 6;
  ctx.stroke();
  // Islotes de costra que flotan cerca del borde.
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2;
    const r = 38 + rand() * 14;
    ellipse(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 7 + rand() * 5, 5 + rand() * 3, 'rgba(58, 30, 20, 0.75)', a);
  }
  // Burbujas pintadas: un aro mas oscuro con un brillo.
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 36;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const size = 4 + rand() * 5;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 54, 12, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, x - size * 0.35, y - size * 0.35, size * 0.3, 'rgba(255, 255, 255, 0.7)');
  }
  ellipse(ctx, cx - 22, cy - 24, 14, 6, 'rgba(255, 255, 255, 0.45)', -0.5);
}

/** Una burbuja del charco que crece y revienta (T-085): naranja con el borde rojo oscuro y un brillo. */
export function paintMoltenBubble(ctx: Ctx): void {
  const c = SLAG_SIZE.bubble / 2;
  const g = ctx.createRadialGradient(c - 2, c - 3, 1, c, c, 9);
  g.addColorStop(0, '#fff0b0');
  g.addColorStop(0.6, '#ffb347');
  g.addColorStop(1, '#ff7a1a');
  circle(ctx, c, c, 9, g);
  ctx.beginPath();
  ctx.arc(c, c, 9, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a2408';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, c - 3, c - 3, 2.4, 'rgba(255, 255, 255, 0.9)');
}
