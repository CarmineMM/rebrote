/**
 * Arte de la escena 2 de la torre vacia, "Los planos" (T-096): el plano de las tres torres que Boxer tacha (plano 4), la hoja
 * que al darle la vuelta dice un nombre (plano 5) y la ciudad donde se apaga el verde y vuelven las luces (plano 6). Pintores
 * de Canvas 2D sin Phaser, en coordenadas del diseno. Los de la escena 1, en `emptyTowerArt.ts`.
 */
import { AI_COLORS } from './aiArt';
import type { ArtEnv, CinematicArt } from './art';
import { INK, lampLight, paintCrewFromBehind, paintDrawerWall, paintEyeWall, paintLantern, paintLeaf, paintReach } from './emptyTowerKit';
import { type Ctx, type Pt, clamp, lerp, polylinePart, roundRect, seeded, smoothPath, vertical } from './geometry';
import { live, painted } from './herArt';
import { MOIRA } from './moiraArt';
import { pts, sampleCurve, softSpot } from './moiraKit';
import { paintMoiraSketch } from './moiraSketch';
import { type Building, FAR_CITY, NEAR_CITY, WARM, districtOffAt, paintBust } from './refugeArt';
import { FULL_BOX, ease } from './shots';
import { SKINS } from '../characters/kit';

// --- Plano 4: tres torres ---------------------------------------------------------------------------------------------

/** Las tres torres del plano: la de aqui, la de la ciudad y la del cementerio de maquinas (H-13). `y`, donde pisan. */
export const PLAN_TOWERS = { x: [440, 800, 1160], y: 540, height: 172 } as const;

/** Los dos trazos con los que Boxer tacha la primera, uno detras de otro. */
export const CROSS_OUT = { at: [2500, 3080], ms: 300 } as const;
const CROSS_LINES: readonly (readonly [Pt, Pt])[] = [
  [
    { x: 340, y: 384 },
    { x: 546, y: 566 },
  ],
  [
    { x: 548, y: 378 },
    { x: 336, y: 572 },
  ],
];

/** Cuanto lleva pintado cada trazo a los `t` ms, de 0 a 1. Con movimiento reducido no se ve como se traza: sale entero a su hora. */
export function crossedOut(t: number, still = false): readonly [number, number] {
  const done = (at: number) => (still ? Number(t >= at) : ease('inOut', (t - at) / CROSS_OUT.ms));
  return [done(CROSS_OUT.at[0]), done(CROSS_OUT.at[1])];
}

const BLUEPRINT = { light: '#3f74c4', mid: '#2a57a0', dark: '#173567', line: '#e9f2ff' } as const;

const paintPlanRoom = (ctx: Ctx): void => {
  paintDrawerWall(ctx);
  lampLight(ctx, 800, 420, 1150, 0.96, 0.34);
};

/** El contorno de la torre del juego, a linea: la aguja, sus tres anillos y el ojo. Con el pie en (x, y). */
function towerLines(ctx: Ctx, x: number, y: number, h: number): void {
  const at = (dx: number, up: number): [number, number] => [x + dx * h, y - up * h];
  ctx.beginPath();
  ctx.moveTo(...at(-0.24, 0));
  ctx.lineTo(...at(-0.14, 0.52));
  ctx.lineTo(...at(-0.09, 0.72));
  ctx.lineTo(...at(0, 1.06));
  ctx.lineTo(...at(0.09, 0.72));
  ctx.lineTo(...at(0.14, 0.52));
  ctx.lineTo(...at(0.24, 0));
  ctx.closePath();
  ctx.stroke();
  for (const [up, half] of [
    [0.52, 0.18],
    [0.72, 0.12],
    [0.2, 0.23],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(...at(-half, up));
    ctx.lineTo(...at(half, up));
    ctx.stroke();
  }
}

/** Lo que hay alrededor de cada torre, a trazos: el campo y su camino; los edificios; y las maquinas muertas. */
function towerPlace(ctx: Ctx, place: number, x: number, y: number): void {
  ctx.beginPath();
  if (place === 0) {
    // El camino que han hecho, y la hierba.
    ctx.moveTo(x - 118, y + 10);
    ctx.bezierCurveTo(x - 90, y - 26, x - 60, y - 2, x - 42, y - 6);
    for (const [dx, dy] of [
      [-104, -34],
      [-84, -52],
      [66, -10],
      [88, -26],
      [106, 2],
    ] as const) {
      for (const lean of [-7, 0, 7]) {
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx + lean, y + dy - 15);
      }
    }
  } else if (place === 1) {
    for (const [dx, w, h] of [
      [-122, 30, 74],
      [-88, 34, 108],
      [54, 32, 118],
      [90, 34, 82],
    ] as const) {
      ctx.rect(x + dx, y - h, w, h);
      for (let wy = y - h + 13; wy < y - 14; wy += 18) {
        ctx.moveTo(x + dx + 8, wy);
        ctx.lineTo(x + dx + 13, wy);
        ctx.moveTo(x + dx + w - 13, wy);
        ctx.lineTo(x + dx + w - 8, wy);
      }
    }
  } else {
    // Una grua rota, una rueda dentada medio enterrada y un robot tumbado.
    ctx.moveTo(x - 112, y);
    ctx.lineTo(x - 92, y - 96);
    ctx.lineTo(x - 52, y - 80);
    ctx.moveTo(x - 92, y - 96);
    ctx.lineTo(x - 116, y - 70);
    ctx.moveTo(x - 52, y - 80);
    ctx.lineTo(x - 52, y - 56);
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      ctx.moveTo(x + 78 + Math.cos(a) * 24, y + Math.sin(a) * 24);
      ctx.lineTo(x + 78 + Math.cos(a) * 34, y + Math.sin(a) * 34);
    }
    ctx.moveTo(x + 54, y);
    ctx.arc(x + 78, y, 24, Math.PI, 0);
    ctx.moveTo(x + 122, y - 6);
    ctx.rect(x + 104, y - 26, 24, 20);
    ctx.moveTo(x + 111, y - 19);
    ctx.lineTo(x + 116, y - 13);
    ctx.moveTo(x + 116, y - 19);
    ctx.lineTo(x + 111, y - 13);
  }
  ctx.stroke();
}

/** El plano desenrollado en el suelo: papel azul de planos, en perspectiva, con las tres torres a linea blanca. */
function paintPlanSheet(ctx: Ctx, env: ArtEnv): void {
  const sheet = pts([286, 350], [1314, 350], [1560, 900], [40, 900]);
  const trace = (grow: number) => {
    ctx.beginPath();
    ctx.moveTo(sheet[0].x - grow, sheet[0].y - grow);
    ctx.lineTo(sheet[1].x + grow, sheet[1].y - grow);
    ctx.lineTo(sheet[2].x + grow, sheet[2].y + grow);
    ctx.lineTo(sheet[3].x - grow, sheet[3].y + grow);
    ctx.closePath();
  };
  // El suelo, con el charco de luz del farol.
  ctx.fillStyle = vertical(ctx, 330, 1110, ['#1b1430', '#2a1f3c', '#120d20']);
  ctx.fillRect(FULL_BOX.x, 336, FULL_BOX.w, 780);
  if (env.look.glows) softSpot(ctx, 800, 560, 980, 420, '255, 184, 96', 0.34);
  trace(10);
  ctx.fillStyle = 'rgba(6, 4, 14, 0.6)';
  ctx.fill();
  trace(0);
  ctx.fillStyle = vertical(ctx, 350, 900, [BLUEPRINT.light, BLUEPRINT.mid, BLUEPRINT.dark]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // La cuadricula, que huye hacia el fondo.
  ctx.strokeStyle = 'rgba(214, 230, 255, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) {
    ctx.beginPath();
    ctx.moveTo(lerp(286, 1314, i / 24), 350);
    ctx.lineTo(lerp(40, 1560, i / 24), 900);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const y = 350 + 550 * (i / 14) ** 1.35;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1600, y);
    ctx.stroke();
  }
  softSpot(ctx, 800, 450, 620, 210, '255, 226, 170', 0.2);
  ctx.restore();
  trace(-12);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(233, 242, 255, 0.7)';
  ctx.stroke();
  // Las torres: un repaso flojo por debajo y otro firme, como a mano.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = BLUEPRINT.line;
  PLAN_TOWERS.x.forEach((x, i) => {
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.6;
    towerPlace(ctx, i, x, PLAN_TOWERS.y);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    towerLines(ctx, x + 3, PLAN_TOWERS.y + 1, PLAN_TOWERS.height * 1.015);
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4.6;
    towerLines(ctx, x, PLAN_TOWERS.y, PLAN_TOWERS.height);
  });
  // Los rollos que lo sujetan por los lados.
  for (const [x, y, w, angle] of [
    [250, 372, 150, -0.42],
    [1350, 372, 150, 0.42],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    roundRect(ctx, -w / 2, -15, w, 30, 14);
    ctx.fillStyle = vertical(ctx, -15, 15, ['#f4ead0', '#d2c39c', '#8f7f5c']);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4a3a22';
    ctx.stroke();
    ctx.restore();
  }
}

/** Las raices que unen dos torres por debajo: tres cables que se trenzan de una a otra. */
function rootLines(from: number, to: number): Pt[][] {
  return [0, 1, 2].map((k) => {
    const line: Pt[] = [];
    for (let i = 0; i <= 14; i++) {
      const p = i / 14;
      line.push({ x: lerp(PLAN_TOWERS.x[from], PLAN_TOWERS.x[to], p), y: PLAN_TOWERS.y + 8 + Math.sin(p * Math.PI) * 44 + Math.sin(p * Math.PI * 4 + (k * Math.PI * 2) / 3) * 11 * Math.sin(p * Math.PI) });
    }
    return sampleCurve(line, 3);
  });
}

const ROOTS = [
  { lines: rootLines(0, 1), dies: true },
  { lines: rootLines(1, 2), dies: false },
] as const;

/** Ella, repartida: la luz corre por las raices de una torre a otra y late en su ojo. Tachada la primera, su lado se apaga. */
function drawPlanRoots(ctx: Ctx, t: number, env: ArtEnv): void {
  const dead = crossedOut(t, env.look.still)[1];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const { lines, dies } of ROOTS) {
    const gone = dies ? dead : 0;
    for (const line of lines) {
      ctx.beginPath();
      smoothPath(ctx, line);
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(10, 24, 40, 0.55)';
      ctx.stroke();
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = '#7f8da6';
      ctx.stroke();
      ctx.globalAlpha = 1 - gone;
      ctx.strokeStyle = AI_COLORS.lightDeep;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (gone >= 1) continue;
    lines.forEach((line, k) => {
      const head = env.look.still ? 0.5 + k * 0.15 : (t / 1500 + k / 3) % 1.25;
      const along = polylinePart(line, clamp(head));
      const tail = polylinePart(line, clamp(head - 0.2)).length;
      const lit = along.slice(Math.max(0, tail - 1));
      if (lit.length < 2) return;
      ctx.globalAlpha = 1 - gone;
      ctx.beginPath();
      smoothPath(ctx, lit);
      ctx.lineWidth = 6;
      ctx.strokeStyle = AI_COLORS.lightCore;
      ctx.stroke();
      if (env.look.glows) softSpot(ctx, lit[lit.length - 1].x, lit[lit.length - 1].y, 26, 26, '125, 255, 192', 0.7);
      ctx.globalAlpha = 1;
    });
  }
  // Su ojo en cada torre.
  PLAN_TOWERS.x.forEach((x, i) => {
    const alive = i === 0 ? 1 - dead : 1;
    const y = PLAN_TOWERS.y - PLAN_TOWERS.height * 0.62;
    const pulse = env.look.still ? 1 : 0.85 + 0.15 * Math.sin(t / 380 + i);
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7f8da6';
    ctx.fill();
    if (alive <= 0) return;
    ctx.globalAlpha = alive;
    if (env.look.glows) softSpot(ctx, x, y, 52 * pulse, 40 * pulse, '125, 255, 192', 0.75);
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 8 * pulse, 0, 0, Math.PI * 2);
    ctx.fillStyle = AI_COLORS.light;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#06251a';
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}

/** Los tres, de rodillas al otro lado del plano: se les ve la cara. */
function drawPlanCrew(ctx: Ctx, t: number, env: ArtEnv): void {
  paintBust(ctx, t, env, 'patty:normal', 800, 356, 0.92);
  paintBust(ctx, t, env, 'ada:normal', 1130, 360, 0.92);
  paintBust(ctx, t, env, 'boxer:normal', 450, 356, 0.96);
}

/** Por donde va la punta del rotulador: espera a un lado, hace un trazo, salta al principio del otro y se aparta. */
export function markerAt(t: number, still = false): Pt {
  const rest = { x: 268, y: 470 };
  if (still) return rest;
  const [first, second] = CROSS_LINES;
  const go = (a: Pt, b: Pt, p: number): Pt => {
    const e = ease('inOut', p);
    return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) };
  };
  const [one, two] = CROSS_OUT.at;
  if (t < one) return go(rest, first[0], (t - one + 520) / 480);
  if (t < one + CROSS_OUT.ms) return go(first[0], first[1], (t - one) / CROSS_OUT.ms);
  if (t < two) return go(first[1], second[0], (t - one - CROSS_OUT.ms) / (two - one - CROSS_OUT.ms - 40));
  if (t < two + CROSS_OUT.ms) return go(second[0], second[1], (t - two) / CROSS_OUT.ms);
  return go(second[1], rest, (t - two - CROSS_OUT.ms - 160) / 620);
}

const HOODIE: readonly [string, string, string] = ['#5d6372', '#33373f', '#1b1d22'];

/** La tachadura y, encima, el brazo de Boxer con el rotulador rojo. */
function drawCrossOut(ctx: Ctx, t: number, env: ArtEnv): void {
  const done = crossedOut(t, env.look.still);
  ctx.save();
  ctx.lineCap = 'round';
  CROSS_LINES.forEach(([a, b], i) => {
    if (done[i] <= 0) return;
    const end = { x: lerp(a.x, b.x, done[i]), y: lerp(a.y, b.y, done[i]) };
    for (const [width, color, shift] of [
      [19, 'rgba(70, 8, 16, 0.55)', 3],
      [15, '#ff3f4d', 0],
      [4, 'rgba(255, 190, 190, 0.7)', -3],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + shift);
      ctx.quadraticCurveTo((a.x + end.x) / 2 + 9, (a.y + end.y) / 2 + shift - 7, end.x, end.y + shift);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  });
  ctx.restore();
  const tip = markerAt(t, env.look.still);
  // Es el brazo que no lleva el portatil, el de nuestra izquierda: se pinta en espejo, con la mano a ese lado de la punta.
  const from = { x: -374, y: 316 };
  const hand = { x: -tip.x + 46, y: tip.y - 58 };
  const via = { x: lerp(from.x, hand.x, 0.5) + 46, y: lerp(from.y, hand.y, 0.4) };
  ctx.save();
  ctx.scale(-1, 1);
  paintReach(ctx, { from, via, to: hand, angle: 2.3, colors: HOODIE, outline: '#0e0f12', width: 50, skin: SKINS.rosy }, () => {
    ctx.save();
    ctx.translate(-tip.x, tip.y);
    ctx.rotate(0.62);
    ctx.beginPath();
    roundRect(ctx, -9, -104, 18, 92, 6);
    ctx.fillStyle = '#d92a3a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4a0b12';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, -12);
    ctx.lineTo(0, 0);
    ctx.lineTo(7, -12);
    ctx.closePath();
    ctx.fillStyle = '#2a0a10';
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

/** Lo de delante: el farol en su esquina y hojas sueltas por el suelo. */
function paintPlanFront(ctx: Ctx, env: ArtEnv): void {
  const random = seeded(404);
  for (const [x, y] of [
    [60, 640],
    [150, 760],
    [-90, 700],
    [1530, 700],
    [1640, 610],
    [1720, 760],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.62);
    ctx.rotate((random() - 0.5) * 2);
    paintLeaf(ctx, 130, 170, Math.floor(random() * 4) as 0 | 1 | 2 | 3);
    ctx.fillStyle = 'rgba(40, 22, 40, 0.42)';
    ctx.fillRect(-65, -85, 130, 170);
    ctx.restore();
  }
  paintLantern(ctx, 1424, 606, 142, env.look.glows);
}

// --- Plano 5: el nombre -----------------------------------------------------------------------------------------------

/** La hoja: su caja, con el boceto en medio (proporcion 3:4, la de `SKETCH_SHEET`). */
const PAPER = { x: 510, y: 22, w: 420, h: 566 } as const;
const SKETCH = { w: 252, h: 336 } as const;

/** Cuando Patty le da la vuelta, y cuando Boxer deja de sonreir. */
export const PAPER_TURN = { at: 1350, ms: 640 } as const;
export const BOXER_NOTICES = { at: 3500, ms: 500 } as const;

/** Las letras a mano, por trazos, en una caja de 1 x 1. Dibujadas, y no con una fuente: al reves tienen que ser su reflejo. */
const LETTERS: Readonly<Record<string, readonly (readonly (readonly [number, number])[])[]>> = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.64], [0.8, 0.64]]],
  D: [[[0, 0], [0, 1], [0.5, 1], [0.92, 0.74], [0.92, 0.26], [0.5, 0], [0, 0]]],
  M: [[[0, 1], [0, 0], [0.5, 0.62], [1, 0], [1, 1]]],
  I: [[[0.5, 0], [0.5, 1]]],
  N: [[[0, 1], [0, 0], [0.9, 1], [0.9, 0]]],
  O: [[[0.5, 0], [0.12, 0.2], [0, 0.5], [0.12, 0.8], [0.5, 1], [0.88, 0.8], [1, 0.5], [0.88, 0.2], [0.5, 0]]],
  R: [[[0, 1], [0, 0], [0.62, 0], [0.9, 0.14], [0.9, 0.38], [0.62, 0.52], [0, 0.52]], [[0.42, 0.52], [0.92, 1]]],
};
const letterWidth = (letter: string): number => (letter === 'I' ? 0.3 : letter === 'M' ? 0.86 : 0.7);

/** Una palabra en mayusculas a tinta, centrada en `cx`, con `size` de alto. Dos pasadas que no coinciden del todo. */
function inkWord(ctx: Ctx, word: string, cx: number, top: number, size: number, width: number, seed: number): void {
  const random = seeded(seed);
  const gap = size * 0.24;
  const total = [...word].reduce((sum, letter) => sum + letterWidth(letter) * size, 0) + gap * (word.length - 1);
  let x = cx - total / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  for (const letter of word) {
    const w = letterWidth(letter) * size;
    for (const [pass, alpha] of [
      [0, 1],
      [1, 0.5],
    ] as const) {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width * (pass === 0 ? 1 : 0.5);
      for (const line of LETTERS[letter]) {
        ctx.beginPath();
        line.forEach(([lx, ly], i) => {
          const px = x + (letter === 'I' ? w / 2 : lx * w) + (random() - 0.5) * width * 0.5;
          const py = top + ly * size + (random() - 0.5) * width * 0.5;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
    }
    x += w + gap;
  }
  ctx.restore();
}

/** La hoja a contraluz, sin nada escrito: mas clara en medio, donde le da el farol por detras, y con sus dobleces. */
function paintSheetPaper(ctx: Ctx): void {
  const { x, y, w, h } = PAPER;
  ctx.fillStyle = '#e9d2a2';
  ctx.fillRect(x, y, w, h);
  const light = ctx.createRadialGradient(x + w / 2, y + h * 0.46, 30, x + w / 2, y + h * 0.46, h * 0.66);
  light.addColorStop(0, '#fffbe6');
  light.addColorStop(0.55, 'rgba(255, 240, 200, 0.75)');
  light.addColorStop(1, 'rgba(214, 170, 104, 0.35)');
  ctx.fillStyle = light;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(150, 108, 54, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.505);
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.497, y + h);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(122, 84, 38, 0.75)';
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}

function paintSheetFront(ctx: Ctx): void {
  const { x, y, w } = PAPER;
  const cx = x + w / 2;
  paintSheetPaper(ctx);
  inkWord(ctx, 'ADMIN', cx, y + 30, 66, 10, 7);
  ctx.save();
  ctx.translate(cx - SKETCH.w / 2, y + 122);
  ctx.globalCompositeOperation = 'multiply';
  paintMoiraSketch(ctx, MOIRA, SKETCH.w, SKETCH.h);
  ctx.restore();
  inkWord(ctx, 'MOIRA', cx, y + 482, 54, 8, 21);
}

/** Por detras, a contraluz: lo de delante, del reves. ADMIN se lee NIMDA; el dibujo se adivina y el nombre, ni eso. */
function paintSheetBack(ctx: Ctx): void {
  const { x, y, w, h } = PAPER;
  paintSheetPaper(ctx);
  ctx.save();
  ctx.translate(2 * (x + w / 2), 0);
  ctx.scale(-1, 1);
  ctx.globalAlpha = 0.78;
  inkWord(ctx, 'ADMIN', x + w / 2, y + 30, 66, 10, 7);
  ctx.globalAlpha = 0.16;
  ctx.globalCompositeOperation = 'multiply';
  ctx.translate(x + (w - SKETCH.w) / 2, y + 122);
  paintMoiraSketch(ctx, MOIRA, SKETCH.w, SKETCH.h);
  ctx.restore();
  // La mano que la sujeta por abajo hace sombra: el pie de la hoja no se lee.
  const shade = ctx.createLinearGradient(0, y + h - 130, 0, y + h);
  shade.addColorStop(0, 'rgba(150, 104, 52, 0)');
  shade.addColorStop(1, 'rgba(150, 104, 52, 0.4)');
  ctx.fillStyle = shade;
  ctx.fillRect(x + 3, y + h - 130, w - 6, 127);
}

const paintNameRoom = (ctx: Ctx, env: ArtEnv): void => {
  paintDrawerWall(ctx);
  lampLight(ctx, 720, 300, 1050, 0.97, 0.3);
  if (env.look.glows) softSpot(ctx, 720, 300, 620, 560, '255, 206, 120', 0.4);
};

/** Boxer, al fondo: sonrie hasta que lee el nombre. Nadie dice nada. */
function drawBoxerNotices(ctx: Ctx, t: number, env: ArtEnv): void {
  const p = clamp((t - BOXER_NOTICES.at) / BOXER_NOTICES.ms);
  if (p < 1) paintBust(ctx, t, env, 'boxer', 1240, 700, 1.24);
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha *= p;
  paintBust(ctx, t, env, 'boxer:doubtful', 1240, 700, 1.24);
  ctx.restore();
}

/** La penumbra que se le echa encima cuando lo reconoce. */
function paintNoticeShade(ctx: Ctx): void {
  softSpot(ctx, 1290, 470, 640, 620, '8, 6, 20', 0.5);
}

/** La mesa del archivo, entre Boxer y la hoja, con mas papeles. */
function paintNameDesk(ctx: Ctx): void {
  ctx.fillStyle = vertical(ctx, 640, 1110, ['#4a3a5c', '#2a1f3c', '#120d20']);
  ctx.fillRect(FULL_BOX.x, 650, FULL_BOX.w, 460);
  ctx.fillStyle = 'rgba(255, 214, 150, 0.4)';
  ctx.fillRect(FULL_BOX.x, 648, FULL_BOX.w, 4);
  const random = seeded(515);
  for (const x of [900, 1010, 1130, 1290, 1440, 1590, 1720]) {
    ctx.save();
    ctx.translate(x, 690 + random() * 60);
    ctx.scale(1, 0.4);
    ctx.rotate((random() - 0.5) * 1.6);
    paintLeaf(ctx, 128, 168, Math.floor(random() * 4) as 0 | 1 | 2 | 3);
    ctx.fillStyle = 'rgba(40, 22, 40, 0.45)';
    ctx.fillRect(-64, -84, 128, 168);
    ctx.restore();
  }
}

/** Patty, delante, con la hoja cogida por abajo. */
function drawPattyReading(ctx: Ctx, t: number, env: ArtEnv): void {
  // Reflejada: la mano del tubo queda al otro lado y es la libre la que sujeta la hoja.
  paintBust(ctx, t, env, 'patty:doubtful', 300, 920, 1.42, true);
}

function drawPattyHand(ctx: Ctx): void {
  paintReach(ctx, { from: { x: 410, y: 880 }, via: { x: 610, y: 820 }, to: { x: 706, y: 634 }, angle: -1.15, colors: ['#ffffff', '#f6f9f6', '#dbe6de'], outline: '#5f7a68', width: 64, skin: SKINS.warm });
}

// --- Plano 6: la ciudad -----------------------------------------------------------------------------------------------

/** Como despierta la ciudad: el barrio mas lejano primero y hacia la torre, al reves que en la rebelion. */
export const WAKE = { at: 900, pace: 0.84, ms: 260 } as const;
const LAST_OFF = 3680;

/** Cuando deja de obedecerla el barrio de `x`, o null: el de la torre sigue siendo suyo. */
export function districtWakesAt(x: number): number | null {
  const off = districtOffAt(x);
  return off <= districtOffAt(1430) ? null : WAKE.at + Math.max(0, LAST_OFF - off) * WAKE.pace;
}

/** Las ventanas de la ciudad: muchas en verde, las suyas, que se apagan por barrios; y algunas vuelven a encenderse, calidas. Son fundidos: con movimiento reducido salen igual. */
function drawWakingWindows(ctx: Ctx, t: number, buildings: readonly Building[], size: number, seed: number): void {
  const random = seeded(seed);
  for (const b of buildings) {
    const wakes = districtWakesAt(b.x + b.w / 2);
    const cols = Math.max(1, Math.floor((b.w - size) / (size * 1.9)));
    const rows = Math.max(1, Math.floor((b.base - b.top - size * 2) / (size * 2.2)));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const roll = random();
        if (roll >= 0.46) continue;
        const wx = b.x + size + c * size * 1.9;
        const wy = b.top + size * 1.6 + r * size * 2.2;
        const since = wakes === null ? -1 : t - wakes - (c + r) * 14;
        const green = roll < 0.3 ? 1 - clamp(since / WAKE.ms) : 0;
        const warm = roll > 0.14 ? clamp((since - 380 - roll * 900) / 220) : 0;
        if (green > 0) {
          ctx.globalAlpha = green;
          ctx.fillStyle = AI_COLORS.lightDeep;
          ctx.fillRect(wx, wy, size, size * 1.25);
        }
        if (warm > 0) {
          ctx.globalAlpha = warm;
          ctx.fillStyle = (r + c) % 4 === 0 ? WARM.light : WARM.mid;
          ctx.fillRect(wx, wy, size, size * 1.25);
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}

/** El resplandor de cada barrio: verde mientras es de ella y calido cuando vuelve. */
function drawCityHaze(ctx: Ctx, t: number): void {
  for (const x of [-280, 80, 500, 880, 1430]) {
    const wakes = districtWakesAt(x);
    const awake = wakes === null ? 0 : clamp((t - wakes) / 700);
    softSpot(ctx, x, 600, 330, 190, '64, 230, 150', 0.3 * (1 - awake));
    softSpot(ctx, x, 610, 330, 170, '255, 190, 104', 0.24 * awake);
  }
}

/** El ventanal desde muy cerca: el mismo ojo, con la ciudad dentro, y el alfeizar delante. */
function paintCityWindow(ctx: Ctx): void {
  paintEyeWall(ctx, 800, 300, 1020, 440);
  ctx.fillStyle = vertical(ctx, 664, 1110, ['#40376a', '#1c1738', '#0b0918']);
  ctx.fillRect(FULL_BOX.x, 664, FULL_BOX.w, 446);
  ctx.fillStyle = 'rgba(255, 214, 150, 0.35)';
  ctx.fillRect(FULL_BOX.x, 662, FULL_BOX.w, 4);
}

const paintCrewAtWindow = (ctx: Ctx, env: ArtEnv): void =>
  paintCrewFromBehind(
    ctx,
    [
      { who: 'ada', x: 330, y: 930, scale: 1.46 },
      { who: 'boxer', x: 500, y: 940, scale: 1.52 },
      { who: 'patty', x: 672, y: 936, scale: 1.48, arm: { from: { x: 34, y: -228 }, via: { x: 74, y: -232 }, to: { x: 118, y: -262 } } },
    ],
    'rgba(255, 214, 156, 0.9)',
    0.44,
    env.look.glows,
  );

export const EMPTY_PLANS_ART: Readonly<Record<string, CinematicArt>> = {
  planRoom: painted(FULL_BOX, paintPlanRoom),
  planCrew: live(drawPlanCrew),
  planSheet: painted({ x: FULL_BOX.x, y: 330, w: FULL_BOX.w, h: 780 }, paintPlanSheet),
  planRoots: live(drawPlanRoots),
  crossOut: live(drawCrossOut),
  planFront: painted({ x: FULL_BOX.x, y: 330, w: FULL_BOX.w, h: 780 }, paintPlanFront),
  nameRoom: painted(FULL_BOX, paintNameRoom),
  nameLamp: painted({ x: 520, y: 100, w: 400, h: 420 }, (ctx, env) => paintLantern(ctx, 720, 396, 200, env.look.glows)),
  boxerNotices: live(drawBoxerNotices),
  noticeShade: painted({ x: 640, y: -160, w: 1340, h: 1260 }, paintNoticeShade),
  sheetFront: painted(PAPER, paintSheetFront),
  sheetBack: painted(PAPER, paintSheetBack),
  nameDesk: painted({ x: FULL_BOX.x, y: 600, w: FULL_BOX.w, h: 510 }, paintNameDesk),
  pattyReading: live(drawPattyReading),
  pattyHand: live((ctx) => drawPattyHand(ctx)),
  cityHaze: live(drawCityHaze),
  cityFarWaking: live((ctx, t) => drawWakingWindows(ctx, t, FAR_CITY, 9, 19)),
  cityNearWaking: live((ctx, t) => drawWakingWindows(ctx, t, NEAR_CITY, 16, 77)),
  cityWindow: painted(FULL_BOX, paintCityWindow),
  crewAtWindow: painted({ x: -40, y: 380, w: 1040, h: 730 }, paintCrewAtWindow),
};
