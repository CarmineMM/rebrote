/**
 * Ada (T-062, IN-02): la inventora adolescente que llega al caer Michelangelo y fabrica artilugios sin un solo chip. Tres
 * propuestas para la galeria (`/proposals/personajes.html`), todas de unos 15 años y sin nada electronico encima: lo que
 * dice "inventora" es de latón, madera, cuerda y muelles. a) Peto con parches, gafas de soldador en la frente y dos moños
 * con lapices; b) chaqueta de taller arremangada, guantes de cuero y una llave inglesa al hombro; c) sudadera grande, gorro
 * de lana con lupas, cuerda y poleas. Su cabeza, su cuerpo y sus herramientas, en `adaKit.ts`.
 */
import type { CharacterDesign, Pose } from './design';
import {
  BRASS,
  BRASS_LINE,
  LEATHER,
  LEATHER_LINE,
  STEEL_LINE,
  TORSO,
  eyes,
  gearPath,
  hairFill,
  hurriedSweat,
  paintAdjustableWrench,
  paintBody,
  paintHead,
  paintPencil,
  paintPulley,
  paintScrewdriver,
  paintSmallWrench,
  paintStitches,
  type Colors,
  type Hair,
} from './adaKit';
import {
  CX,
  type Ctx,
  LINE,
  SKINS,
  type Skin,
  circle,
  clothFill,
  curveTube,
  ellipse,
  fillStroke,
  paintFist,
  paintSleeve,
  roundRectPath,
  torsoPath,
} from './kit';

// ---------------------------------------------------------------------------
// a) Peto: gafas de soldador en la frente, dos moños con lapices y un engranaje

const OVERALLS_SKIN = SKINS.warm;
const CHESTNUT: Hair = { light: '#b88458', mid: '#7a4a2a', dark: '#4a2a16', outline: '#26140a', shine: 'rgba(255, 214, 176, 0.42)' };
const DENIM: Colors = ['#9cc2f2', '#5283c8', '#2a4f8a'];
const DENIM_LINE = '#1a2f55';
const STRIPED_TEE: Colors = ['#fffaf0', '#f2e8d4', '#c9b894'];

function paintBunKnot(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillStroke(ctx, hairFill(ctx, CHESTNUT, x, y, r), CHESTNUT.outline, LINE.face - 0.4);
  ctx.strokeStyle = CHESTNUT.shine;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.64, 3.5, 5.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 2, y + 2, r * 0.32, 0.3, 2.7);
  ctx.stroke();
}

/** Dos moños en lo alto, cada uno con un lapiz clavado que asoma por fuera. */
function paintBuns(ctx: Ctx): void {
  paintPencil(ctx, { x: CX - 98, y: 46 }, { x: CX - 18, y: 104 }, ['#fff3a0', '#f2c832', '#b88a10'], 'tip');
  paintPencil(ctx, { x: CX + 102, y: 40 }, { x: CX + 18, y: 106 }, ['#bff0b0', '#4fb45a', '#276a30'], 'eraser');
  paintBunKnot(ctx, CX - 56, 74, 28);
  paintBunKnot(ctx, CX + 58, 72, 27);
}

/** Pelo recogido hacia los moños, con la raya a un lado y dos mechones sueltos que enmarcan la cara. */
function paintPulledUpHair(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 72, 176);
  ctx.bezierCurveTo(CX - 86, 104, CX - 54, 64, CX, 64);
  ctx.bezierCurveTo(CX + 54, 64, CX + 86, 104, CX + 72, 176);
  ctx.quadraticCurveTo(CX + 68, 128, CX + 30, 116);
  ctx.quadraticCurveTo(CX + 4, 110, CX - 14, 120);
  ctx.quadraticCurveTo(CX - 60, 116, CX - 72, 176);
  ctx.closePath();
  fillStroke(ctx, hairFill(ctx, CHESTNUT, CX - 20, 96, 96), CHESTNUT.outline, LINE.face - 0.4);
  // Mechones sueltos junto a las sienes.
  for (const [side, length] of [
    [-1, 204],
    [1, 192],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(CX + side * 56, 122);
    ctx.bezierCurveTo(CX + side * 74, 146, CX + side * 72, 176, CX + side * 64, length);
    ctx.quadraticCurveTo(CX + side * 62, length - 18, CX + side * 58, 150);
    ctx.quadraticCurveTo(CX + side * 54, 134, CX + side * 56, 122);
    ctx.closePath();
    fillStroke(ctx, hairFill(ctx, CHESTNUT, CX + side * 64, 150, 40), CHESTNUT.outline, LINE.detail + 0.4);
  }
}

/** Gafas de soldador subidas a la frente: correa de cuero, aros de latón y cristales oscuros. */
function paintWeldingGoggles(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 76, 104);
  ctx.quadraticCurveTo(CX, 82, CX + 76, 104);
  ctx.lineTo(CX + 74, 117);
  ctx.quadraticCurveTo(CX, 95, CX - 74, 117);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 30, 96, 80, LEATHER), LEATHER_LINE, LINE.detail + 0.4);
  // Puente entre los dos cristales.
  roundRectPath(ctx, CX - 10, 93, 20, 9, 4);
  fillStroke(ctx, clothFill(ctx, CX, 96, 12, BRASS), BRASS_LINE, LINE.detail);
  for (const side of [-1, 1]) {
    const x = CX + side * 28;
    const y = 98;
    circle(ctx, x, y, 21, clothFill(ctx, x, y, 22, BRASS));
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.strokeStyle = BRASS_LINE;
    ctx.lineWidth = LINE.body;
    ctx.stroke();
    const glass = ctx.createRadialGradient(x - 5, y - 6, 2, x, y, 15);
    glass.addColorStop(0, '#6fb8a8');
    glass.addColorStop(1, '#163a36');
    circle(ctx, x, y, 15, glass);
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#3e2a06';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 10, 3.6, 4.6);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    // Tornillos del aro.
    for (const a of [0.6, 2.5, 4.4]) circle(ctx, x + Math.cos(a) * 18, y + Math.sin(a) * 18, 1.7, '#7a5410');
  }
}

/** Camiseta de rayas finas bajo un peto vaquero con parches, tirantes con remaches y el cinturon de herramientas cruzado. */
function paintOveralls(ctx: Ctx): void {
  paintBody(ctx, OVERALLS_SKIN, STRIPED_TEE, '#7a6a4a');
  ctx.save();
  torsoPath(ctx, CX, TORSO.neckY, TORSO.shoulderY, TORSO.halfW, TORSO.bottom, TORSO.neckHalf);
  ctx.clip();
  ctx.strokeStyle = 'rgba(214, 72, 64, 0.6)';
  ctx.lineWidth = 3.4;
  for (let y = 292; y < 360; y += 11) {
    ctx.beginPath();
    ctx.moveTo(CX - 140, y);
    ctx.lineTo(CX + 140, y);
    ctx.stroke();
  }
  ctx.restore();
  // Peto.
  ctx.beginPath();
  ctx.moveTo(CX - 64, 358);
  ctx.lineTo(CX - 54, 308);
  ctx.quadraticCurveTo(CX, 302, CX + 54, 308);
  ctx.lineTo(CX + 64, 358);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 20, 320, 80, DENIM), DENIM_LINE, LINE.body);
  // Tirantes del hombro al peto, con su remache de latón.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(CX + side * 58, 288);
    ctx.lineTo(CX + side * 78, 294);
    ctx.lineTo(CX + side * 58, 316);
    ctx.lineTo(CX + side * 42, 312);
    ctx.closePath();
    fillStroke(ctx, clothFill(ctx, CX + side * 62, 300, 30, DENIM), DENIM_LINE, LINE.detail + 0.6);
    circle(ctx, CX + side * 50, 313, 5.5, clothFill(ctx, CX + side * 50, 313, 6, BRASS));
    ctx.beginPath();
    ctx.arc(CX + side * 50, 313, 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = BRASS_LINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  // Parche cuadrado de cuadros y parche redondo con un engranaje.
  ctx.save();
  ctx.translate(CX + 20, 330);
  ctx.rotate(0.12);
  roundRectPath(ctx, -12, -12, 24, 24, 3);
  fillStroke(ctx, '#e8705a', '#7a2a1a', LINE.detail);
  ctx.strokeStyle = 'rgba(120, 30, 20, 0.45)';
  ctx.lineWidth = 2;
  for (const k of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(k, -11);
    ctx.lineTo(k, 11);
    ctx.moveTo(-11, k);
    ctx.lineTo(11, k);
    ctx.stroke();
  }
  paintStitches(ctx, -12, -12, 24, 24);
  ctx.restore();
  circle(ctx, CX + 44, 345, 9.5, '#ffd86a');
  ctx.beginPath();
  ctx.arc(CX + 44, 345, 9.5, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a5a10';
  ctx.lineWidth = LINE.detail;
  ctx.stroke();
  gearPath(ctx, CX + 44, 345, 4.6, 6, 2);
  fillStroke(ctx, '#b07a1a', '#5a3c08', 1.2);
  // Cinturon de herramientas cruzado, del hombro izquierdo a la cadera: un destornillador y una llave en sus trabillas.
  ctx.beginPath();
  ctx.moveTo(CX - 96, 296);
  ctx.lineTo(CX - 74, 292);
  ctx.lineTo(CX + 52, 358);
  ctx.lineTo(CX + 26, 358);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 40, 320, 80, LEATHER), LEATHER_LINE, LINE.detail + 0.6);
  paintScrewdriver(ctx, CX - 66, 318);
  paintSmallWrench(ctx, CX - 28, 336);
}

/** Engranaje de latón cogido por el canto, con su agujero y tres huecos. */
function paintGearHand(ctx: Ctx): void {
  const skin = OVERALLS_SKIN;
  paintSleeve(ctx, { x: 260, y: 351 }, { x: 264, y: 338 }, { x: 256, y: 314 }, 34, [skin.light, skin.mid, skin.dark], skin.outline);
  paintFist(ctx, 256, 296, 32, -0.16, skin, () => {
    const x = 248;
    const y = 250;
    gearPath(ctx, x, y, 26, 10, 7, 0.2);
    fillStroke(ctx, clothFill(ctx, x, y, 32, BRASS), BRASS_LINE, LINE.body);
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(122, 84, 16, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (const a of [0.4, 2.5, 4.6]) circle(ctx, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 4, '#7a5410');
    circle(ctx, x, y, 6, '#3e2a06');
    ellipse(ctx, x - 10, y - 12, 8, 4, 'rgba(255, 255, 255, 0.55)', -0.6);
  });
}

function paintOverallsAda(ctx: Ctx, pose: Pose): void {
  const skin = OVERALLS_SKIN;
  paintBuns(ctx);
  paintOveralls(ctx);
  paintHead(ctx, skin, eyes(skin, ['#9ad0f0', '#2a6a9a']), pose, '#4a2a16', 'rgba(170, 92, 52, 0.5)');
  paintPulledUpHair(ctx);
  paintWeldingGoggles(ctx);
  hurriedSweat(ctx, pose);
  paintGearHand(ctx);
}

// ---------------------------------------------------------------------------
// b) Chaqueta de taller: pelo corto, guantes de cuero y una llave inglesa al hombro

const JACKET_SKIN = SKINS.deep;
const DARK_HAIR: Hair = { light: '#5a4438', mid: '#2e2018', dark: '#160e0a', outline: '#080504', shine: 'rgba(230, 200, 170, 0.35)' };
const CANVAS: Colors = ['#ecc690', '#c08a4a', '#7a5220'];
const CANVAS_LINE = '#4a2e10';
const CORDUROY: Colors = ['#a8724a', '#6e4224', '#3e220e'];
const GREY_TEE: Colors = ['#f2f4f6', '#c8ccd2', '#8a9098'];
const GLOVE: Skin = { light: '#e8b07a', mid: '#b8743e', dark: '#7a4620', outline: '#4a2810', blush: 'transparent' };

/** Pelo corto por detras: llega a la nuca. */
function paintShortHairBack(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX, 62);
  ctx.bezierCurveTo(CX + 70, 62, CX + 92, 110, CX + 86, 170);
  ctx.quadraticCurveTo(CX + 82, 196, CX + 64, 198);
  ctx.lineTo(CX - 64, 198);
  ctx.quadraticCurveTo(CX - 82, 196, CX - 86, 170);
  ctx.bezierCurveTo(CX - 92, 110, CX - 70, 62, CX, 62);
  ctx.closePath();
  fillStroke(ctx, hairFill(ctx, DARK_HAIR, CX - 20, 110, 100), DARK_HAIR.outline, LINE.face - 0.4);
}

/** Flequillo corto y despeinado, echado a un lado, con un remolino en la coronilla. */
function paintShortHairFront(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 2, 66);
  ctx.bezierCurveTo(CX - 2, 44, CX + 20, 36, CX + 30, 46);
  ctx.quadraticCurveTo(CX + 16, 46, CX + 14, 66);
  ctx.closePath();
  fillStroke(ctx, hairFill(ctx, DARK_HAIR, CX + 12, 50, 22), DARK_HAIR.outline, LINE.detail + 0.6);
  ctx.beginPath();
  ctx.moveTo(CX - 74, 168);
  ctx.bezierCurveTo(CX - 88, 100, CX - 50, 60, CX + 4, 60);
  ctx.bezierCurveTo(CX + 60, 60, CX + 90, 104, CX + 76, 170);
  ctx.quadraticCurveTo(CX + 70, 134, CX + 52, 126);
  ctx.quadraticCurveTo(CX + 22, 136, CX + 6, 118);
  ctx.quadraticCurveTo(CX - 8, 132, CX - 24, 122);
  ctx.quadraticCurveTo(CX - 40, 136, CX - 52, 124);
  ctx.quadraticCurveTo(CX - 66, 132, CX - 74, 168);
  ctx.closePath();
  fillStroke(ctx, hairFill(ctx, DARK_HAIR, CX - 20, 90, 90), DARK_HAIR.outline, LINE.face - 0.4);
  ctx.beginPath();
  ctx.arc(CX - 6, 136, 66, Math.PI * 1.2, Math.PI * 1.48);
  ctx.strokeStyle = DARK_HAIR.shine;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Camiseta gris bajo una chaqueta de lona abierta, con cuello de pana y un metro plegable en el bolsillo. */
function paintWorkJacket(ctx: Ctx): void {
  paintBody(ctx, JACKET_SKIN, GREY_TEE, '#4e545c');
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(CX + side * 132, 358);
    ctx.bezierCurveTo(CX + side * 132, 330, CX + side * 122, 306, CX + side * 82, 298);
    ctx.quadraticCurveTo(CX + side * 44, 290, CX + side * 26, 278);
    ctx.lineTo(CX + side * 18, 304);
    ctx.lineTo(CX + side * 30, 334);
    ctx.lineTo(CX + side * 26, 358);
    ctx.closePath();
    fillStroke(ctx, clothFill(ctx, CX + side * 70, 312, 90, CANVAS), CANVAS_LINE, LINE.body);
    // Cuello de pana.
    ctx.beginPath();
    ctx.moveTo(CX + side * 24, 276);
    ctx.quadraticCurveTo(CX + side * 46, 282, CX + side * 62, 296);
    ctx.lineTo(CX + side * 40, 318);
    ctx.lineTo(CX + side * 20, 300);
    ctx.closePath();
    fillStroke(ctx, clothFill(ctx, CX + side * 40, 292, 30, CORDUROY), '#2a1606', LINE.detail + 0.4);
    ctx.strokeStyle = 'rgba(255, 220, 180, 0.3)';
    ctx.lineWidth = 1.4;
    for (const k of [0.3, 0.55, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(CX + side * (24 + 38 * k), 278 + 18 * k);
      ctx.lineTo(CX + side * (20 + 22 * k), 300 + 16 * k);
      ctx.stroke();
    }
    // Remache de latón.
    circle(ctx, CX + side * 32, 344, 3.4, '#e0b04a');
  }
  // Metro plegable asomando del bolsillo del pecho.
  ctx.save();
  ctx.translate(CX - 76, 324);
  for (const [dx, h, angle] of [
    [-6, 30, -0.12],
    [5, 24, 0.1],
  ] as const) {
    ctx.save();
    ctx.translate(dx, 0);
    ctx.rotate(angle);
    roundRectPath(ctx, -5, -h, 10, h + 6, 2);
    fillStroke(ctx, '#ffd84a', '#7a5a08', LINE.detail);
    ctx.strokeStyle = '#3a2a06';
    ctx.lineWidth = 1.2;
    for (let y = -h + 4; y < 2; y += 5) {
      ctx.beginPath();
      ctx.moveTo(-5, y);
      ctx.lineTo(-1, y);
      ctx.stroke();
    }
    circle(ctx, 0, -h + 4, 1.8, '#b0b8c4');
    ctx.restore();
  }
  ctx.restore();
  roundRectPath(ctx, CX - 96, 320, 42, 32, 5);
  fillStroke(ctx, clothFill(ctx, CX - 80, 326, 30, CANVAS), CANVAS_LINE, LINE.detail + 0.4);
  roundRectPath(ctx, CX - 98, 316, 46, 12, 4);
  fillStroke(ctx, clothFill(ctx, CX - 80, 318, 30, CANVAS), CANVAS_LINE, LINE.detail + 0.4);
}

/** Lapiz detras de la oreja: asoma por encima, hacia fuera. */
function paintEarPencil(ctx: Ctx): void {
  paintPencil(ctx, { x: CX + 118, y: 120 }, { x: CX + 50, y: 152 }, ['#fff3a0', '#f2c832', '#b88a10'], 'tip');
}

/** Manga arremangada, antebrazo, guante de cuero y la llave apoyada en el hombro. */
function paintWrenchHand(ctx: Ctx): void {
  const skin = JACKET_SKIN;
  paintSleeve(ctx, { x: 261, y: 352 }, { x: 262, y: 346 }, { x: 260, y: 338 }, 42, CANVAS, CANVAS_LINE);
  curveTube(ctx, { x: 260, y: 338 }, { x: 259, y: 326 }, { x: 256, y: 312 }, 28, 25, true);
  fillStroke(ctx, clothFill(ctx, 256, 326, 30, [skin.light, skin.mid, skin.dark]), skin.outline, LINE.body);
  // Vuelta de la manga remangada.
  ctx.save();
  ctx.translate(261, 340);
  ctx.rotate(-0.06);
  roundRectPath(ctx, -24, -7, 48, 14, 6);
  fillStroke(ctx, clothFill(ctx, -6, -4, 30, CANVAS), CANVAS_LINE, LINE.detail + 0.4);
  ctx.restore();
  // Puño del guante, abierto hacia el codo.
  ctx.beginPath();
  ctx.moveTo(240, 322);
  ctx.lineTo(272, 320);
  ctx.lineTo(268, 304);
  ctx.lineTo(244, 306);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, 254, 310, 20, [GLOVE.light, GLOVE.mid, GLOVE.dark]), GLOVE.outline, LINE.detail + 0.4);
  paintFist(ctx, 254, 294, 34, -0.12, GLOVE, () => {
    ctx.save();
    ctx.translate(252, 296);
    ctx.rotate(0.26);
    paintAdjustableWrench(ctx);
    ctx.restore();
  });
}

function paintJacketAda(ctx: Ctx, pose: Pose): void {
  const skin = JACKET_SKIN;
  paintShortHairBack(ctx);
  paintWorkJacket(ctx);
  paintEarPencil(ctx);
  paintHead(ctx, skin, eyes(skin, ['#c89060', '#3a1a08']), pose, '#120a06', null);
  paintShortHairFront(ctx);
  hurriedSweat(ctx, pose);
  paintWrenchHand(ctx);
}

// ---------------------------------------------------------------------------
// c) Sudadera: gorro de lana con lupas, cuerda y poleas y un muelle en la mano

const HOODIE_SKIN = SKINS.rosy;
const GINGER: Hair = { light: '#ffb878', mid: '#e0682c', dark: '#9a3a14', outline: '#4a1a06', shine: 'rgba(255, 232, 196, 0.45)' };
const HOODIE: Colors = ['#dfe5ee', '#9ea9bc', '#5e6a80'];
const HOODIE_LINE = '#333c4c';
const MUSTARD: Colors = ['#fff0a0', '#f2c440', '#b8861a'];
const MUSTARD_LINE = '#6b4a0a';
const ROPE: Colors = ['#fff0c8', '#e2c48a', '#a8844a'];
/** Melena larga por detras, hasta los hombros, con las puntas onduladas. */
function paintLongHairBack(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX, 66);
  ctx.bezierCurveTo(CX + 74, 66, CX + 98, 120, CX + 94, 180);
  ctx.bezierCurveTo(CX + 92, 220, CX + 100, 250, CX + 84, 268);
  ctx.quadraticCurveTo(CX + 66, 278, CX + 58, 254);
  ctx.lineTo(CX - 58, 254);
  ctx.quadraticCurveTo(CX - 66, 278, CX - 84, 268);
  ctx.bezierCurveTo(CX - 100, 250, CX - 92, 220, CX - 94, 180);
  ctx.bezierCurveTo(CX - 98, 120, CX - 74, 66, CX, 66);
  ctx.closePath();
  fillStroke(ctx, hairFill(ctx, GINGER, CX - 20, 140, 130), GINGER.outline, LINE.face - 0.4);
}

/** Mechones que salen del gorro y caen por delante de los hombros. */
function paintHairLocks(ctx: Ctx): void {
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(CX + side * 58, 122);
    ctx.bezierCurveTo(CX + side * 82, 160, CX + side * 76, 220, CX + side * 86, 262);
    ctx.quadraticCurveTo(CX + side * 88, 282, CX + side * 74, 290);
    ctx.quadraticCurveTo(CX + side * 76, 270, CX + side * 66, 254);
    ctx.bezierCurveTo(CX + side * 64, 214, CX + side * 66, 164, CX + side * 50, 128);
    ctx.closePath();
    fillStroke(ctx, hairFill(ctx, GINGER, CX + side * 70, 180, 70), GINGER.outline, LINE.detail + 0.6);
    ctx.beginPath();
    ctx.moveTo(CX + side * 64, 150);
    ctx.quadraticCurveTo(CX + side * 74, 200, CX + side * 76, 250);
    ctx.strokeStyle = GINGER.shine;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/** Gorro de lana con su vuelta, la borla y unas lupas de relojero en una cinta. */
function paintBeanie(ctx: Ctx): void {
  circle(ctx, CX + 4, 32, 17, clothFill(ctx, CX + 4, 32, 18, MUSTARD));
  ctx.beginPath();
  ctx.arc(CX + 4, 32, 17, 0, Math.PI * 2);
  ctx.strokeStyle = MUSTARD_LINE;
  ctx.lineWidth = LINE.body;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140, 96, 16, 0.6)';
  ctx.lineWidth = 1.6;
  for (const a of [0.4, 1.4, 2.4, 3.6, 4.6, 5.6]) {
    ctx.beginPath();
    ctx.moveTo(CX + 4 + Math.cos(a) * 6, 32 + Math.sin(a) * 6);
    ctx.lineTo(CX + 4 + Math.cos(a) * 14, 32 + Math.sin(a) * 14);
    ctx.stroke();
  }
  // Copa.
  ctx.beginPath();
  ctx.moveTo(CX - 80, 106);
  ctx.bezierCurveTo(CX - 84, 56, CX - 44, 40, CX, 40);
  ctx.bezierCurveTo(CX + 44, 40, CX + 84, 56, CX + 80, 106);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 20, 64, 90, MUSTARD), MUSTARD_LINE, LINE.body);
  ctx.strokeStyle = 'rgba(140, 96, 16, 0.4)';
  ctx.lineWidth = 2;
  for (const x of [-48, -24, 0, 24, 48]) {
    ctx.beginPath();
    ctx.moveTo(CX + x * 0.55, 46);
    ctx.quadraticCurveTo(CX + x * 0.95, 70, CX + x, 100);
    ctx.stroke();
  }
  // Vuelta de punto elastico.
  ctx.beginPath();
  ctx.moveTo(CX - 82, 132);
  ctx.quadraticCurveTo(CX, 112, CX + 82, 132);
  ctx.lineTo(CX + 80, 104);
  ctx.quadraticCurveTo(CX, 84, CX - 80, 104);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 30, 104, 80, MUSTARD), MUSTARD_LINE, LINE.body);
  ctx.strokeStyle = 'rgba(140, 96, 16, 0.5)';
  ctx.lineWidth = 2;
  for (let x = -72; x <= 72; x += 9) {
    const top = 104 - 20 * (1 - (x / 80) ** 2);
    ctx.beginPath();
    ctx.moveTo(CX + x, top + 5);
    ctx.lineTo(CX + x, top + 22);
    ctx.stroke();
  }
  paintLoupes(ctx);
}

/** Lupas de relojero: dos cilindros de latón sobre una cinta y una tercera, pequeña, abatible. */
function paintLoupes(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 80, 82);
  ctx.quadraticCurveTo(CX, 62, CX + 80, 82);
  ctx.lineTo(CX + 80, 92);
  ctx.quadraticCurveTo(CX, 72, CX - 80, 92);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 30, 76, 80, LEATHER), LEATHER_LINE, LINE.detail);
  for (const side of [-1, 1]) {
    const x = CX + side * 26;
    const y = 84;
    roundRectPath(ctx, x - 14, y - 10, 28, 20, 6);
    fillStroke(ctx, clothFill(ctx, x, y, 18, BRASS), BRASS_LINE, LINE.detail + 0.4);
    ellipse(ctx, x, y + 2, 11, 10, clothFill(ctx, x, y + 2, 12, BRASS));
    const lens = ctx.createRadialGradient(x - 3, y - 2, 1, x, y + 2, 9);
    lens.addColorStop(0, '#ffffff');
    lens.addColorStop(1, '#9ad6ee');
    ellipse(ctx, x, y + 2, 8, 7.5, lens);
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 8, 7.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = BRASS_LINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  // La pequeña, en su brazo.
  ctx.beginPath();
  ctx.moveTo(CX + 44, 88);
  ctx.lineTo(CX + 60, 102);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, CX + 63, 106, 7, clothFill(ctx, CX + 63, 106, 8, BRASS));
  circle(ctx, CX + 63, 106, 4.5, '#bfe8f6');
  ctx.beginPath();
  ctx.arc(CX + 63, 106, 7, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

/** Sudadera grande con la capucha arrugada detras del cuello y los cordones. */
function paintHoodie(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 98, 302);
  ctx.bezierCurveTo(CX - 98, 258, CX - 44, 252, CX, 254);
  ctx.bezierCurveTo(CX + 44, 252, CX + 98, 258, CX + 98, 302);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 30, 262, 90, ['#c4ccda', '#7e8aa0', '#4a5468']), HOODIE_LINE, LINE.body);
  paintBody(ctx, HOODIE_SKIN, HOODIE, HOODIE_LINE, 140);
  // Borde del cuello de la sudadera.
  ctx.beginPath();
  ctx.moveTo(CX - 30, 280);
  ctx.quadraticCurveTo(CX, 300, CX + 30, 280);
  ctx.strokeStyle = HOODIE_LINE;
  ctx.lineWidth = LINE.body;
  ctx.stroke();
  // Cordones con sus puntas de metal.
  for (const [x0, x1, y1] of [
    [-14, -20, 338],
    [14, 22, 332],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(CX + x0, 292);
    ctx.quadraticCurveTo(CX + (x0 + x1) / 2 + 2, 316, CX + x1, y1);
    ctx.strokeStyle = '#f4f6fa';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.stroke();
    roundRectPath(ctx, CX + x1 - 2.5, y1, 5, 9, 2);
    fillStroke(ctx, '#c8d0dc', STEEL_LINE, 1.2);
  }
  paintRopeAndPulleys(ctx);
}

/** Cuerda enrollada en bandolera, del hombro izquierdo a la cadera, con dos poleas colgando. */
function paintRopeAndPulleys(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(CX - 108, 300);
  ctx.lineTo(CX - 84, 290);
  ctx.lineTo(CX + 56, 358);
  ctx.lineTo(CX + 26, 358);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, CX - 40, 320, 90, ROPE), '#6a4a1a', LINE.detail + 0.6);
  // Vueltas de la cuerda.
  ctx.strokeStyle = 'rgba(122, 86, 30, 0.6)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let t = 0.06; t < 0.9; t += 0.08) {
    const x = CX - 96 + t * 138;
    const y = 295 + t * 63;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 8);
    ctx.lineTo(x + 6, y - 6);
    ctx.stroke();
  }
  paintPulley(ctx, CX - 80, 332, 11);
  paintPulley(ctx, CX - 32, 344, 12);
}

/** Muelle de acero en la mano, con la manga de la sudadera tapando medio puño. */
function paintSpringHand(ctx: Ctx): void {
  const skin = HOODIE_SKIN;
  paintFist(ctx, 256, 296, 32, -0.14, skin, () => {
    const x = 252;
    for (let i = 0; i < 8; i++) {
      const y = 224 + i * 8.5;
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 4.6, -0.12, 0, Math.PI * 2);
      ctx.strokeStyle = STEEL_LINE;
      ctx.lineWidth = 5.4;
      ctx.stroke();
      ctx.strokeStyle = '#9aa6b6';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 4.6, -0.12, 0.1, Math.PI - 0.1);
      ctx.strokeStyle = '#f4f8fc';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  });
  // La manga ancha tapa la muñeca y el borde del puño.
  paintSleeve(ctx, { x: 260, y: 346 }, { x: 265, y: 336 }, { x: 258, y: 324 }, 46, HOODIE, HOODIE_LINE);
  ctx.save();
  ctx.translate(258, 324);
  ctx.rotate(-0.1);
  roundRectPath(ctx, -24, -6, 48, 12, 6);
  fillStroke(ctx, clothFill(ctx, -6, -3, 30, HOODIE), HOODIE_LINE, LINE.detail + 0.4);
  ctx.restore();
}

function paintHoodieAda(ctx: Ctx, pose: Pose): void {
  const skin = HOODIE_SKIN;
  paintLongHairBack(ctx);
  paintHoodie(ctx);
  paintHead(ctx, skin, eyes(skin, ['#a8e08a', '#3a7a2a']), pose, '#8a3412', 'rgba(196, 98, 56, 0.55)');
  paintHairLocks(ctx);
  paintBeanie(ctx);
  hurriedSweat(ctx, pose);
  paintSpringHand(ctx);
}

// ---------------------------------------------------------------------------

/** Azul de mono de taller: la placa con su nombre y el borde de su bocadillo, lejos del naranja de Boxer y del verde de Patty. */
const ADA_TONE = { light: '#cfe2ff', mid: '#5a93e0', dark: '#21498a' } as const;

export const ADA_OVERALLS: CharacterDesign = {
  id: 'ada-overalls',
  character: 'ada',
  label: 'a) Peto',
  about: 'Unos 15 años. Dos moños con lápices clavados, gafas de soldador en la frente, peto vaquero con parches, cinturón de herramientas cruzado y un engranaje de latón en la mano.',
  tone: ADA_TONE,
  paint: paintOverallsAda,
};

export const ADA_JACKET: CharacterDesign = {
  id: 'ada-jacket',
  character: 'ada',
  label: 'b) Chaqueta de taller',
  about: 'Unos 15 años. Pelo corto con un lápiz detrás de la oreja, chaqueta de lona arremangada con un metro plegable en el bolsillo, guantes de cuero y una llave inglesa al hombro.',
  tone: ADA_TONE,
  paint: paintJacketAda,
};

export const ADA_HOODIE: CharacterDesign = {
  id: 'ada-hoodie',
  character: 'ada',
  label: 'c) Sudadera',
  about: 'Unos 15 años. Melena pelirroja bajo un gorro de lana con lupas de relojero, sudadera grande, cuerda y poleas en bandolera y un muelle en la mano.',
  tone: ADA_TONE,
  paint: paintHoodieAda,
};

export const ADA_PROPOSALS: readonly CharacterDesign[] = [ADA_OVERALLS, ADA_JACKET, ADA_HOODIE];
