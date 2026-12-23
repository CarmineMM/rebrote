/**
 * Arte de la cinematica de la salida del refugio (T-057): Patty carga la carretilla, la puerta se abre al amanecer, la
 * torre a lo lejos, el camino con la estatua dormida y la partida de Boxer y Patty.
 *
 * Arte de la cinematica de la salida del refugio (T-057): el Invernadero de noche, con Patty cargando la carretilla (plano
 * 1); la puerta del refugio que se abre al amanecer (2); afuera, el cielo abierto con la torre a lo lejos y ella en lo alto,
 * de la que solo se ven los ojos (3, SA-02); el camino con la estatua dormida (4) y Boxer y Patty que se van por el (5).
 * Pintores de Canvas 2D sin Phaser, en coordenadas del diseno (1600 x 900).
 *
 * Es el mismo mundo que el juego: la sala del Invernadero son los pintores del refugio (`../refugeArt.ts`, T-036), afuera es
 * el campo abierto del segundo acto (`landscapes/`, T-054) con su torre, y la estatua es la de Michelangelo (T-056), que
 * recorta la escena (`cinematicCutouts`).
 */
import { WORLD } from '../layout';
import { TOWER_LOOK, paintTower, paintTowerEye } from '../landscapes/towerArt';
import { blade, fallenPole, farTree, grassClump, wildflower } from '../landscapes/outsideKit';
import { REFUGE, lightPoints, paintRefugeCircuits, paintRefugeLamp, paintRefugeOutside, paintRefugeRoom } from '../refugeArt';
import { AI_COLORS, AI_EYES, AI_HEIGHT } from './aiArt';
import { type ArtEnv, type Box, type CinematicArt, drawCutout, sec } from './art';
import { type Ctx, clamp, glow, lerp, roundRect, seeded, vertical } from './geometry';
import { live, painted } from './herArt';
import { paintBust } from './refugeArt';
import { FULL_BOX, ease } from './shots';

/** El color de un numero 0xrrggbb, para el lienzo. */
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

// --- Plano 1: el Invernadero de noche --------------------------------------------------------------------------------

/** La sala del Invernadero, la del juego: fuera la noche y lo corrupto; dentro, los cristales, los sacos y la alfombra. */
function paintRoom(ctx: Ctx, env: ArtEnv, dawn = false): void {
  const { x, y, w, h } = FULL_BOX;
  // Lo que queda fuera del mundo del juego, por los bordes: los mismos tonos.
  ctx.fillStyle = vertical(ctx, y, y + h, ['#0d0a26', '#24164a', '#3b2617', '#24150b']);
  ctx.fillRect(x, y, w, h);
  paintRefugeOutside(ctx);
  if (dawn) {
    // Amanece: el cielo de fuera se aclara por abajo, calido.
    const sky = ctx.createLinearGradient(0, WORLD.top, 0, REFUGE.glassBottom);
    sky.addColorStop(0, 'rgba(255, 170, 120, 0.1)');
    sky.addColorStop(0.6, 'rgba(255, 170, 120, 0.28)');
    sky.addColorStop(1, 'rgba(255, 214, 150, 0.55)');
    ctx.fillStyle = sky;
    ctx.fillRect(WORLD.left, WORLD.top, WORLD.width, REFUGE.glassBottom - WORLD.top);
  }
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.translate(WORLD.left, REFUGE.circuits.top);
  paintRefugeCircuits(ctx);
  ctx.restore();
  paintRefugeRoom(ctx);
  if (env.look.glows) {
    // La luz calida de la lampara sobre la sala (en el juego, `refugeLampGlow`).
    const { glow: area } = REFUGE.lamp;
    ctx.save();
    ctx.translate(area.x, area.y);
    ctx.scale(1, area.height / area.width);
    glow(ctx, 0, 0, area.width / 2, 'rgba(255, 190, 100, 0.34)');
    ctx.restore();
  }
}

/** Una bombilla de guirnalda de su color, colgando de su casquillo en (x, y). */
function bulb(ctx: Ctx, x: number, y: number, color: string, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 3.5, y, 7, 8);
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.bezierCurveTo(x - 8, y + 11, x - 8, y + 22, x, y + 27);
  ctx.bezierCurveTo(x + 8, y + 22, x + 8, y + 11, x, y + 7);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.ellipse(x - 2.5, y + 15, 1.6, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Las guirnaldas que parpadean por turnos y la lampara que se mece, como en el Invernadero del juego (`refuge.ts`). */
function drawRoomLights(ctx: Ctx, t: number, env: ArtEnv): void {
  const time = env.look.still ? 0 : t;
  for (const string of REFUGE.lights) {
    lightPoints(string).forEach((p, i) => {
      const color = hex(string.colors[i % string.colors.length]);
      const twinkle = env.look.still ? 1 : 0.78 + 0.22 * Math.cos(((time - (i % 3) * 700) / 1050) * Math.PI);
      if (env.look.glows) glow(ctx, p.x, p.y + 17, 38, color, 0.5 * twinkle);
      bulb(ctx, p.x, p.y, color, twinkle);
    });
  }
  const { x, cord } = REFUGE.lamp;
  const swing = env.look.still ? 0 : Math.sin((time / 2500) * Math.PI) * ((2.2 * Math.PI) / 180);
  ctx.save();
  ctx.translate(x, REFUGE.beam.y + 10);
  ctx.rotate(swing);
  if (env.look.glows) glow(ctx, 0, cord + 50, 260, 'rgba(255, 214, 130, 0.42)');
  ctx.translate(-70, 0);
  paintRefugeLamp(ctx, 140);
  ctx.restore();
}

/** Lo que carga Patty en la carretilla mientras lo dice: semillas, macetas y la regadera. */
type Load = 'seeds' | 'pot' | 'can';

/**
 * La carretilla (plano 1): donde va (el centro del fondo de su caja) y que cae en ella y cuando, en ms desde que entra el
 * plano. Cada cosa cae `fallMs` y suena al tocar la caja (`clink`). La disparadora en su maceta ya esta dentro.
 */
export const BARROW = {
  x: 1060,
  y: 640,
  fallMs: 380,
  loads: [
    { kind: 'seeds', x: -30, at: 1250 },
    { kind: 'pot', x: 66, at: 1650 },
    { kind: 'pot', x: 142, at: 1900 },
    { kind: 'can', x: 176, at: 2350 },
  ] as readonly { readonly kind: Load; readonly x: number; readonly at: number }[],
} as const;

/** Cuando toca la caja cada cosa que cae en la carretilla: cuando suena. */
export const barrowLandings = (): number[] => BARROW.loads.map((load) => load.at + BARROW.fallMs);

/** Lo que ha caido una cosa en la carretilla: 0 sin soltar, 1 ya dentro. */
export function loadFall(at: number, t: number, still = false): number {
  return still ? 1 : clamp((t - at) / BARROW.fallMs);
}

function terracottaPot(ctx: Ctx, x: number, y: number, size: number, sprout: boolean): void {
  const top = y - size;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.5, top);
  ctx.lineTo(x + size * 0.5, top);
  ctx.lineTo(x + size * 0.38, y);
  ctx.lineTo(x - size * 0.38, y);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, top, y, ['#d77a4c', '#b25a35']);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#6e3219';
  ctx.stroke();
  ctx.beginPath();
  roundRect(ctx, x - size * 0.56, top - size * 0.16, size * 1.12, size * 0.24, 5);
  ctx.fillStyle = '#e08a5a';
  ctx.fill();
  ctx.stroke();
  if (!sprout) return;
  ctx.strokeStyle = '#4f9e3f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, top - size * 0.12);
  ctx.quadraticCurveTo(x - 4, top - size * 0.4, x, top - size * 0.62);
  ctx.stroke();
  ctx.fillStyle = '#6fbf4f';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + side * size * 0.16, top - size * 0.6, size * 0.2, size * 0.1, side * -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function seedSack(ctx: Ctx, x: number, y: number, size: number): void {
  const top = y - size * 1.1;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.48, y);
  ctx.quadraticCurveTo(x - size * 0.6, y - size * 0.6, x - size * 0.26, top + size * 0.18);
  ctx.lineTo(x + size * 0.26, top + size * 0.18);
  ctx.quadraticCurveTo(x + size * 0.6, y - size * 0.6, x + size * 0.48, y);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, top, y, ['#d9bd84', '#b8955a']);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7a5a2c';
  ctx.stroke();
  // La boca atada, y la etiqueta con un brote.
  ctx.beginPath();
  ctx.ellipse(x, top + size * 0.1, size * 0.22, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a86a';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a5a2c';
  ctx.fillRect(x - size * 0.26, top + size * 0.2, size * 0.52, 4);
  ctx.beginPath();
  ctx.arc(x, y - size * 0.45, size * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#f1e3bd';
  ctx.fill();
  ctx.fillStyle = '#6fbf4f';
  ctx.beginPath();
  ctx.ellipse(x - size * 0.06, y - size * 0.48, size * 0.08, size * 0.045, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + size * 0.06, y - size * 0.48, size * 0.08, size * 0.045, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function wateringCan(ctx: Ctx, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.beginPath();
  roundRect(ctx, -size * 0.45, -size * 0.7, size * 0.9, size * 0.7, size * 0.14);
  ctx.fillStyle = vertical(ctx, -size * 0.7, 0, ['#79a9c2', '#4f7d96']);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2f5266';
  ctx.stroke();
  // Pitorro con su alcachofa, y el asa.
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.12;
  ctx.strokeStyle = '#5f8fa8';
  ctx.beginPath();
  ctx.moveTo(size * 0.4, -size * 0.25);
  ctx.lineTo(size * 0.95, -size * 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(size * 1.0, -size * 0.75, size * 0.12, size * 0.08, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = '#4f7d96';
  ctx.fill();
  ctx.lineWidth = size * 0.08;
  ctx.beginPath();
  ctx.arc(-size * 0.05, -size * 0.72, size * 0.3, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

/**
 * La carretilla con lo que lleva, en (x, y) a `scale` (el centro del fondo de su caja): la rueda delante, a la derecha, y
 * las varas detras. Con `t` null, ya cargada. La disparadora de la maceta la recorta la escena: sin ella, la maceta sola.
 */
function drawBarrow(ctx: Ctx, t: number | null, env: ArtEnv, x: number, y: number, scale: number): void {
  const still = env.look.still || t === null;
  const time = t ?? 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Sombra.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(40, 102, 300, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Varas y pata de atras.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5a3b22';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(250, 30);
  ctx.lineTo(-210, -10);
  ctx.lineTo(-370, 6);
  ctx.moveTo(-130, 0);
  ctx.lineTo(-150, 96);
  ctx.stroke();
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(-370, 6);
  ctx.lineTo(-330, 3);
  ctx.stroke();
  // Lo que lleva: la maceta con la disparadora y, cuando caen, las semillas, las macetas y la regadera.
  terracottaPot(ctx, -150, -60, 92, false);
  drawCutout(ctx, env.images.shooter, -150, -220, 190);
  for (const load of BARROW.loads) {
    const fall = loadFall(load.at, time, still);
    if (fall <= 0) continue;
    const dy = -200 * (1 - ease('in', fall));
    ctx.save();
    ctx.globalAlpha *= clamp(fall * 4);
    if (load.kind === 'seeds') seedSack(ctx, load.x, -40 + dy, 110);
    else if (load.kind === 'pot') terracottaPot(ctx, load.x, -54 + dy, 70, true);
    else wateringCan(ctx, load.x, -96 + dy, 84);
    ctx.restore();
  }
  // La caja, de lado: tapa lo de abajo de lo que lleva.
  ctx.beginPath();
  ctx.moveTo(-230, -104);
  ctx.lineTo(220, -104);
  ctx.lineTo(160, 0);
  ctx.lineTo(-170, 0);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, -104, 0, ['#8fb2bd', '#5f8592', '#46656f']);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c4249';
  ctx.stroke();
  ctx.beginPath();
  roundRect(ctx, -240, -114, 470, 18, 8);
  ctx.fillStyle = '#a9c7cf';
  ctx.fill();
  ctx.stroke();
  // Remaches y un golpe de pintura saltada.
  ctx.fillStyle = '#2c4249';
  for (const rx of [-150, -40, 70, 150]) {
    ctx.beginPath();
    ctx.arc(rx, -60, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(160, 90, 50, 0.55)';
  ctx.beginPath();
  ctx.ellipse(90, -30, 22, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // La rueda, delante.
  const wheel = { x: 230, y: 50, r: 52 };
  ctx.beginPath();
  ctx.arc(wheel.x, wheel.y, wheel.r, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2a2e';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(wheel.x, wheel.y, wheel.r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#c8462f';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(wheel.x, wheel.y, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#e8d6a0';
  ctx.fill();
  ctx.strokeStyle = '#5a3b22';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(160, 0);
  ctx.lineTo(wheel.x, wheel.y);
  ctx.stroke();
  ctx.restore();
}

// --- Plano 2: la puerta del refugio ----------------------------------------------------------------------------------

/** La puerta de salida del Invernadero, en la pared baja de sacos, y cuando se abre (en ms desde que entra el plano). */
export const EXIT = { x: 960, y: 300, w: 250, h: 406, openAt: 700, openMs: 1800 } as const;

/** Lo abierta que esta la puerta (0 cerrada, 1 abierta del todo). */
export function doorOpening(t: number, still = false): number {
  return still ? 1 : ease('inOut', clamp((t - EXIT.openAt) / EXIT.openMs));
}

function paintExitFrame(ctx: Ctx): void {
  const { x, y, w, h } = EXIT;
  // Escalones de piedra que suben a la puerta.
  for (let k = 0; k < 3; k++) {
    const sy = y + h + k * 26;
    const grow = k * 40;
    ctx.beginPath();
    roundRect(ctx, x - 30 - grow, sy, w + 60 + grow * 2, 28, 6);
    ctx.fillStyle = k % 2 ? '#7d7468' : '#8d8476';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4b453e';
    ctx.stroke();
  }
  // El marco: jambas y dintel de madera gruesa, con sacos terreros a los lados.
  ctx.fillStyle = vertical(ctx, y - 40, y + h, ['#5a3a20', '#3a2414']);
  ctx.fillRect(x - 40, y - 40, 40, h + 40);
  ctx.fillRect(x + w, y - 40, 40, h + 40);
  ctx.fillRect(x - 40, y - 46, w + 80, 46);
  ctx.strokeStyle = '#24150b';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 40, y - 46, w + 80, h + 46);
  ctx.fillStyle = 'rgba(255, 210, 160, 0.1)';
  ctx.fillRect(x - 36, y - 40, 6, h + 40);
  ctx.fillRect(x + w + 4, y - 40, 6, h + 40);
  // Un letrero viejo sobre el dintel: una flecha que sale.
  ctx.save();
  ctx.translate(x + w / 2, y - 92);
  ctx.rotate(0.04);
  ctx.beginPath();
  roundRect(ctx, -80, -24, 160, 46, 6);
  ctx.fillStyle = '#6b4a2f';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#3b2617';
  ctx.stroke();
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-50, 0);
  ctx.lineTo(44, 0);
  ctx.moveTo(26, -14);
  ctx.lineTo(46, 0);
  ctx.lineTo(26, 14);
  ctx.stroke();
  ctx.restore();
}

/** La sala del Invernadero al amanecer, con la puerta de salida. */
function paintExitRoom(ctx: Ctx, env: ArtEnv): void {
  paintRoom(ctx, env, true);
  // Por aqui no hay alfombra: la tapa la sombra de la sala hacia la puerta.
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(FULL_BOX.x, REFUGE.floorTop, FULL_BOX.w, FULL_BOX.y + FULL_BOX.h - REFUGE.floorTop);
  paintExitFrame(ctx);
}

/** Lo que se ve por la puerta: la manana de fuera, el campo y el cielo. */
function paintMorningThrough(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = vertical(ctx, y, y + h * 0.62, ['#9fd4f5', '#d8f0fb', '#fff1cf']);
  ctx.fillRect(x, y, w, h * 0.62);
  ctx.fillStyle = vertical(ctx, y + h * 0.6, y + h, ['#c9e391', '#9fca4e', '#76ad3e']);
  ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.35, y + h * 0.22, w * 0.22, h * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** La puerta que se abre hacia fuera sobre su bisagra de la izquierda, y la luz de la manana que entra por ella. */
function drawExitDoor(ctx: Ctx, t: number, env: ArtEnv): void {
  const open = doorOpening(t, env.look.still);
  const { x, y, w, h } = EXIT;
  if (open > 0) paintMorningThrough(ctx, x, y, w, h);
  else {
    ctx.fillStyle = '#120c08';
    ctx.fillRect(x, y, w, h);
  }
  // La hoja de madera: de cerrada a casi de canto (se va hacia fuera, asi que encoge hacia la bisagra).
  const width = w * lerp(1, 0.16, open);
  const lift = 22 * open;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y + lift);
  ctx.lineTo(x + width, y + h - lift);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, y, y + h, open > 0.5 ? ['#4b331f', '#3a2716'] : ['#7a5434', '#5d3f26']);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2a1a0c';
  ctx.stroke();
  // Tablas y la aldaba (se ven mientras la puerta mira hacia aqui).
  if (open < 0.6) {
    ctx.strokeStyle = 'rgba(42, 26, 12, 0.7)';
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(x + (width * k) / 4, y + 6 + (lift * k) / 4);
      ctx.lineTo(x + (width * k) / 4, y + h - 6 - (lift * k) / 4);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x + width - 26, y + h / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#e8c070';
    ctx.fill();
  }
  if (open <= 0) return;
  // Una rendija de luz al empezar a abrirse, y la luz que entra.
  ctx.save();
  if (env.look.glows) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x + w / 2, y + h * 0.7, 440 * open, 'rgba(255, 226, 160, 0.32)');
  }
  // El haz que cae por el suelo hacia aqui.
  const floor = y + h;
  const beam = ctx.createLinearGradient(0, floor, 0, FULL_BOX.y + FULL_BOX.h);
  beam.addColorStop(0, `rgba(255, 236, 180, ${0.55 * open})`);
  beam.addColorStop(1, 'rgba(255, 236, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x + 6, floor);
  ctx.lineTo(x + w - 6, floor);
  ctx.lineTo(x + w + 420 * open, FULL_BOX.y + FULL_BOX.h);
  ctx.lineTo(x - 360 * open, FULL_BOX.y + FULL_BOX.h);
  ctx.closePath();
  ctx.fill();
  if (env.look.glows) {
    // Rayos de luz que se abren hacia la sala.
    const rays = [-0.9, -0.45, 0.1, 0.55, 1];
    rays.forEach((spread, i) => {
      const flicker = env.look.still ? 1 : 0.75 + 0.25 * Math.sin(t / 900 + i * 1.7);
      const g = ctx.createLinearGradient(x + w / 2, y + h * 0.4, x + w / 2 + spread * 700, y + h + 300);
      g.addColorStop(0, `rgba(255, 232, 170, ${0.22 * open * flicker})`);
      g.addColorStop(1, 'rgba(255, 232, 170, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y + h * 0.2);
      ctx.lineTo(x + w * 0.7, y + h * 0.2);
      ctx.lineTo(x + w / 2 + spread * 700 + 90, y + h + 320);
      ctx.lineTo(x + w / 2 + spread * 700 - 90, y + h + 320);
      ctx.closePath();
      ctx.fill();
    });
  }
  ctx.restore();
}

/** Lo que aclara la luz de la puerta a toda la sala (con brillos): sube al abrirse. */
function drawDoorWash(ctx: Ctx, t: number, env: ArtEnv): void {
  if (!env.look.glows) return;
  const open = doorOpening(t, env.look.still);
  if (open <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.16 * open;
  const g = ctx.createRadialGradient(EXIT.x + EXIT.w / 2, EXIT.y + EXIT.h / 2, 60, EXIT.x + EXIT.w / 2, EXIT.y + EXIT.h / 2, 1500);
  g.addColorStop(0, '#ffe2a6');
  g.addColorStop(1, 'rgba(255, 226, 166, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(FULL_BOX.x, FULL_BOX.y, FULL_BOX.w, FULL_BOX.h);
  ctx.restore();
}

/** Polvo que flota en la luz de la puerta. */
function drawBeamDust(ctx: Ctx, t: number, env: ArtEnv): void {
  const open = doorOpening(t, env.look.still);
  if (open <= 0) return;
  const count = Math.round(46 * env.look.particles);
  const random = seeded(211);
  ctx.save();
  ctx.fillStyle = '#fff3cf';
  for (let i = 0; i < count; i++) {
    const depth = random();
    const baseX = EXIT.x - 160 + random() * (EXIT.w + 320) + (depth - 0.5) * 300;
    const baseY = EXIT.y + 140 + random() * 520;
    const phase = random() * 10;
    const time = env.look.still ? 0 : sec(t);
    ctx.globalAlpha = open * (0.25 + 0.5 * Math.sin(time * 0.8 + phase) ** 2);
    ctx.beginPath();
    ctx.arc(baseX + Math.sin(time * 0.4 + phase) * 26, baseY - ((time * (6 + random() * 10)) % 90), 1.6 + depth * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- Afuera: el cielo, el campo, la torre y ella ---------------------------------------------------------------------

/** La linea del horizonte afuera: bajo, para dejar un cielo grande. */
const HORIZON = 480;

/** Hierba del campo abierto (T-054): dorada y verde. Lo corrupto, morado. */
const GOLD = ['#b8d860', '#9fca4e', '#cfe07a', '#86b543', '#e0d878'] as const;
const DEEP = ['#76ad3e', '#5f9a35', '#8cbf48', '#6aa23a'] as const;

/** El cielo de la manana, con el sol arriba a la izquierda y la corrupcion que lo tine por la derecha, como en el juego. */
function paintDaySky(ctx: Ctx, env: ArtEnv): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, y, HORIZON + 30, ['#2a80d2', '#3d9be3', '#79c4f1', '#c8ebfb', '#fff0d2']);
  ctx.fillRect(x, y, w, HORIZON + 30 - y);
  ctx.fillStyle = vertical(ctx, HORIZON, y + h, ['#a7d3a2', '#7cb24c', '#5f9a35']);
  ctx.fillRect(x, HORIZON, w, y + h - HORIZON);
  // Por la derecha llega la corrupcion: el cielo se tine y aparecen pixeles sueltos.
  const haze = ctx.createLinearGradient(900, 0, x + w, 0);
  haze.addColorStop(0, 'rgba(150, 95, 210, 0)');
  haze.addColorStop(1, 'rgba(150, 95, 210, 0.32)');
  ctx.fillStyle = haze;
  ctx.fillRect(x, y, w, HORIZON + 30 - y);
  const random = seeded(229);
  for (let i = 0; i < Math.round(90 * Math.max(0.4, env.look.life)); i++) {
    const px = 1250 + random() * (x + w - 1250);
    const py = y + random() * (HORIZON - 60 - y);
    const size = 3 + random() * 7;
    ctx.globalAlpha = 0.05 + random() * 0.16;
    ctx.fillStyle = ['#b48cff', '#7dffc0', '#ffffff'][Math.floor(random() * 3)];
    ctx.fillRect(Math.round(px), Math.round(py), size, size);
  }
  ctx.globalAlpha = 1;
  if (env.look.glows) {
    glow(ctx, 210, 70, 520, 'rgba(255, 244, 200, 0.7)');
    glow(ctx, 210, 70, 160, 'rgba(255, 255, 240, 0.9)');
  }
  ctx.beginPath();
  ctx.arc(210, 70, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbe6';
  ctx.fill();
}

/** Nubes blancas y redondas: se pintan una vez y la capa las arrastra despacio. */
function paintClouds(ctx: Ctx, env: ArtEnv): void {
  const random = seeded(233);
  const count = Math.max(3, Math.round(8 * Math.max(0.4, env.look.life)));
  for (let i = 0; i < count; i++) {
    const cx = FULL_BOX.x + 120 + (i / count) * (FULL_BOX.w - 240) + random() * 80;
    const cy = -120 + random() * 330;
    const size = 50 + random() * 60;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(160, 190, 220, 0.35)';
    for (const [dx, dy, r] of [
      [-1.1, 0.3, 0.6],
      [-0.4, -0.1, 0.85],
      [0.5, 0, 0.75],
      [1.15, 0.35, 0.55],
    ]) {
      ctx.beginPath();
      ctx.arc(dx * size, dy * size + 10, r * size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [
      [-1.1, 0.3, 0.6],
      [-0.4, -0.1, 0.85],
      [0.5, 0, 0.75],
      [1.15, 0.35, 0.55],
    ]) {
      ctx.beginPath();
      ctx.arc(dx * size, dy * size, r * size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(-1.2 * size, 0.2 * size, 2.4 * size, 0.55 * size);
    ctx.restore();
  }
}

/** Pajaros que cruzan el cielo: la esperanza. Con menos vida, menos (y ninguno en la calidad baja). */
function drawBirds(ctx: Ctx, t: number, env: ArtEnv): void {
  const count = Math.round(4 * env.look.life);
  const random = seeded(239);
  ctx.save();
  ctx.strokeStyle = '#2a3f55';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < count; i++) {
    const speed = 60 + random() * 40;
    const startX = -200 + random() * 900;
    const baseY = 60 + random() * 200;
    const size = 9 + random() * 6;
    const time = env.look.still ? 0 : sec(t);
    const x = startX + time * speed;
    const y = baseY + Math.sin(time * 1.3 + i) * 10;
    const flap = env.look.still ? 0.5 : (Math.sin(time * 9 + i * 2) + 1) / 2;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - size, y - size * (0.2 + flap * 0.6));
    ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.1, x, y + size * 0.15);
    ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.1, x + size, y - size * (0.2 + flap * 0.6));
    ctx.stroke();
  }
  ctx.restore();
}

/** Las lomas del horizonte: verdes a la izquierda y moradas, corruptas, a la derecha, donde esta la torre. */
function paintFarLand(ctx: Ctx, env: ArtEnv): void {
  const { x, w } = FULL_BOX;
  const random = seeded(241);
  const ridge = (base: number, amp: number, phase: number) => (px: number) => base + Math.sin(px * 0.004 + phase) * amp + Math.sin(px * 0.011 + phase * 2) * amp * 0.35;
  const layer = (line: (px: number) => number, left: string, right: string) => {
    const g = ctx.createLinearGradient(700, 0, 1500, 0);
    g.addColorStop(0, left);
    g.addColorStop(1, right);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    for (let px = x; px <= x + w; px += 20) ctx.lineTo(px, line(px));
    ctx.lineTo(x + w, 700);
    ctx.closePath();
    ctx.fill();
  };
  const far = ridge(HORIZON - 14, 12, 0.7);
  layer(far, '#b4dcb0', '#9c86bd');
  for (let i = 0; i < Math.round(26 * Math.max(0.5, env.look.life)); i++) {
    const px = x + random() * w;
    if (px > 1000) continue;
    farTree(ctx, px, far(px) + 4, 4 + random() * 4, '#93c48e', '#b3dbad');
  }
  const mid = ridge(HORIZON + 8, 9, 2.4);
  layer(mid, '#a3cf86', '#7a5f9c');
  // Lucecitas de neon en lo corrupto, como en el suelo de la derecha del tablero.
  for (let i = 0; i < 18; i++) {
    const px = 1250 + random() * (x + w - 1250);
    const py = mid(px) + 4 + random() * 24;
    ctx.fillStyle = random() < 0.5 ? 'rgba(125, 255, 192, 0.7)' : 'rgba(200, 107, 255, 0.7)';
    ctx.fillRect(px, py, 3, 3);
  }
}

/** Donde esta la torre de la IA afuera: su pie, sobre el horizonte, y su escala (la de la ruta y el paisaje, T-054). */
export const TOWER_SPOT = { x: 1180, y: HORIZON + 6, scale: 0.7 } as const;

/** La caja de la torre en el diseno. */
const towerBox = (): Box => {
  const w = TOWER_LOOK.width * TOWER_SPOT.scale;
  const h = TOWER_LOOK.height * TOWER_SPOT.scale;
  return { x: TOWER_SPOT.x - w / 2 - 6, y: TOWER_SPOT.y - h - 6, w: w + 12, h: h + 12 };
};

/** La torre, azulada por la distancia: la misma aguja del final de la ruta. */
function paintFarTower(ctx: Ctx): void {
  const box = towerBox();
  ctx.save();
  ctx.translate(TOWER_SPOT.x - (TOWER_LOOK.width * TOWER_SPOT.scale) / 2, TOWER_SPOT.y - TOWER_LOOK.height * TOWER_SPOT.scale);
  ctx.scale(TOWER_SPOT.scale, TOWER_SPOT.scale);
  paintTower(ctx);
  ctx.restore();
  // La lejania: un velo azulado solo sobre la torre (la capa no tiene nada mas).
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(150, 170, 220, 0.28)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.restore();
}

/**
 * Ella, en la torre (SA-02: de lejos, solo los ojos). Esta de pie en el brazo de abajo, delante del cuerpo de la torre
 * (`x` e `y` en unidades de la textura de la torre, `TOWER_LOOK`): tan lejos y tan oscura como ella, su silueta se pierde en
 * la de la torre y solo se ven sus ojos, que se encienden a los `eyesAt` ms del plano del cielo.
 */
export const HER_ON_TOWER = { x: 0, y: 280, height: 44, eyesAt: 2300, eyesMs: 700 } as const;

/** Lo abiertos que estan sus ojos en la torre: 0 cerrados, 1 abiertos. Con `eyesAt` negativo, abiertos desde el principio. */
export function herEyesOpen(t: number, eyesAt: number, still = false): number {
  return still || eyesAt < 0 ? 1 : ease('out', clamp((t - eyesAt) / HER_ON_TOWER.eyesMs));
}

/** El ojo de neon de la torre, que late, y ella en lo alto con sus ojos (que se abren a `eyesAt`; negativo, ya abiertos). */
function drawTowerWatch(eyesAt: number) {
  return (ctx: Ctx, t: number, env: ArtEnv) => {
    const s = TOWER_SPOT.scale;
    const top = TOWER_SPOT.y - TOWER_LOOK.height * s;
    const time = env.look.still ? 0 : t;
    // El ojo de la torre.
    const eyeX = TOWER_SPOT.x;
    const eyeY = top + (TOWER_LOOK.height - TOWER_LOOK.eyeY) * s;
    const pulse = env.look.still ? 1 : 0.8 + 0.2 * Math.sin(time / 520);
    if (env.look.glows) glow(ctx, eyeX, eyeY, TOWER_LOOK.halo * s * pulse, 'rgba(125, 255, 192, 0.5)');
    ctx.save();
    ctx.translate(eyeX - (TOWER_LOOK.eye.width * s) / 2, eyeY - (TOWER_LOOK.eye.height * s) / 2);
    ctx.scale(s, s);
    paintTowerEye(ctx);
    ctx.restore();
    // Ella, de pie en el brazo de abajo, delante de la torre: su silueta se pierde en la de la torre.
    const footX = TOWER_SPOT.x + HER_ON_TOWER.x * s;
    const footY = top + HER_ON_TOWER.y * s;
    const scale = HER_ON_TOWER.height / AI_HEIGHT;
    ctx.save();
    ctx.translate(footX, footY);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.7;
    env.ai.paint(ctx, 'front', { rim: false, glows: false });
    ctx.restore();
    // Sus ojos: lo unico que se ve de ella.
    const open = herEyesOpen(time, eyesAt, env.look.still);
    if (open <= 0) return;
    // Mas grandes que los de verdad a esta distancia: si no, no se verian.
    const headY = footY + AI_EYES.y * scale;
    const breathe = env.look.still ? 1 : 0.85 + 0.15 * Math.sin(time / 700);
    for (const side of [-1, 1]) {
      const ex = footX + side * 3.4;
      if (env.look.glows) glow(ctx, ex, headY, 15 * open * breathe, 'rgba(125, 255, 192, 0.75)');
      ctx.beginPath();
      ctx.ellipse(ex, headY, 2.3, Math.max(0.3, 1.1 * open), 0, 0, Math.PI * 2);
      ctx.fillStyle = AI_COLORS.light;
      ctx.fill();
    }
  };
}

/** Lo corrupto que tine el campo por la derecha, junto al horizonte: un ovalo morado que se desvanece, sin bordes. */
function corruptTint(ctx: Ctx, alpha: number): void {
  const right = FULL_BOX.x + FULL_BOX.w;
  ctx.save();
  ctx.translate(right, HORIZON + 10);
  ctx.scale(1, 0.32);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 760);
  g.addColorStop(0, `rgba(95, 75, 112, ${alpha})`);
  g.addColorStop(1, 'rgba(95, 75, 112, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-760, 0, 760, 760);
  ctx.restore();
}

/** El campo cerca, en el plano del cielo: hierba alta dorada, flores y una farola caida. */
function paintMeadow(ctx: Ctx, env: ArtEnv): void {
  const random = seeded(251);
  const { x, w, y, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, HORIZON + 10, y + h, ['#b5d873', '#8fc254', '#6aa23f']);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let px = x; px <= x + w; px += 20) ctx.lineTo(px, HORIZON + 24 + Math.sin(px * 0.003) * 10 + Math.sin(px * 0.009 + 1) * 5);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Lo corrupto llega hasta el campo por la derecha, morado.
  corruptTint(ctx, 0.55);
  // Hierba por filas, de atras adelante: cuanto mas cerca, mas alta.
  const rows = Math.round(14 * Math.max(0.6, env.look.life));
  for (let r = 0; r < rows; r++) {
    const near = r / rows;
    const ry = HORIZON + 34 + near * 520;
    const height = 8 + near * 46;
    for (let px = x; px < x + w; px += 4 + near * 8 + random() * 4) {
      const purple = px > 1450 + random() * 200;
      blade(ctx, px, ry + random() * 12, height * (0.6 + random() * 0.5), (random() - 0.5) * height * 0.4, 1.4 + near * 2.4, purple ? ['#4d3d5c', '#5f4b70'][r % 2] : (random() > 0.35 ? GOLD : DEEP)[Math.floor(random() * 4)]);
    }
    if (r % 2 === 0) for (let k = 0; k < 4; k++) wildflower(ctx, random, x + random() * (1300 - x), ry + 6, 2.6 + near * 5);
  }
  fallenPole(ctx, [1260, 620], [1450, 586], 13);
}

/** Hierba alta muy cerca, a los lados de abajo: se mece. */
function paintNearGrass(ctx: Ctx): void {
  const random = seeded(257);
  const { x, w, y, h } = FULL_BOX;
  for (let px = x; px < x + w; px += 9 + random() * 8) {
    const side = Math.min(1, Math.abs(px - 800) / 700);
    if (side < 0.35) continue;
    const foot = y + h - random() * 40;
    const height = 120 + side * 200 * (0.6 + random() * 0.5);
    grassClump(ctx, random, px, foot, height, random() > 0.4 ? GOLD : DEEP, 3);
  }
}

// --- El camino y la estatua ------------------------------------------------------------------------------------------

/** La carretera vieja: de abajo, ancha, hasta el pie de la torre en el horizonte. */
const ROAD = { left: 380, right: 1540, bottom: FULL_BOX.y + FULL_BOX.h, farLeft: TOWER_SPOT.x - 8, farRight: TOWER_SPOT.x + 8, far: HORIZON + 8 } as const;

/** Un punto del camino: `side` de 0 (borde izquierdo) a 1 (derecho) y `along` de 0 (abajo) a 1 (en el horizonte). */
export function roadPoint(side: number, along: number): { x: number; y: number } {
  // La perspectiva: los tramos lejanos se juntan (lo que se recorre en pantalla encoge hacia el horizonte).
  const depth = 1 - (1 - along) ** 1.8;
  const left = lerp(ROAD.left, ROAD.farLeft, depth);
  const right = lerp(ROAD.right, ROAD.farRight, depth);
  return { x: lerp(left, right, side), y: lerp(ROAD.bottom, ROAD.far, depth) };
}

/** Lo que encoge algo que esta en `y` del camino: 1 abajo del todo, 0 en el horizonte. */
export const roadScale = (y: number): number => clamp((y - ROAD.far) / (ROAD.bottom - ROAD.far));

/** Donde duerme la estatua: en medio del campo, a la izquierda del camino, sobre un trozo de la placa reconquistada. */
export const STATUE_SPOT = { x: 880, y: 566, size: 170 } as const;

function paintRoadField(ctx: Ctx, env: ArtEnv): void {
  const random = seeded(263);
  const { x, w, y, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, HORIZON + 8, y + h, ['#b5d873', '#9fca4e', '#6aa23f']);
  ctx.fillRect(x, HORIZON + 8, w, y + h - HORIZON - 8);
  corruptTint(ctx, 0.5);
  // La carretera.
  const steps = 40;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = roadPoint(0, i / steps);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  for (let i = steps; i >= 0; i--) {
    const p = roadPoint(1, i / steps);
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, HORIZON, y + h, ['#a8a49b', '#8b8984', '#77736c']);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 66, 60, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // La raya del centro, discontinua, que se junta a lo lejos.
  for (let k = 0; k < 14; k++) {
    const a = roadPoint(0.5, k / 14);
    const b = roadPoint(0.5, (k + 0.45) / 14);
    ctx.strokeStyle = 'rgba(244, 226, 150, 0.75)';
    ctx.lineWidth = Math.max(1, 16 * roadScale(a.y));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Grietas con hierba que asoma.
  for (let i = 0; i < 16; i++) {
    let side = 0.12 + random() * 0.76;
    let along = random() * 0.8;
    ctx.strokeStyle = 'rgba(70, 66, 60, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    let p = roadPoint(side, along);
    ctx.moveTo(p.x, p.y);
    for (let k = 0; k < 4; k++) {
      side = clamp(side + (random() - 0.5) * 0.12, 0.05, 0.95);
      along = Math.min(0.95, along + 0.02 + random() * 0.04);
      p = roadPoint(side, along);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    grassClump(ctx, random, p.x, p.y, 6 + 30 * roadScale(p.y), DEEP, 4);
  }
  // Postes de la luz en fila hacia la torre, por la derecha, con los cables que cuelgan entre ellos; el mas cercano, caido.
  const poles = Array.from({ length: 6 }, (_, k) => {
    const p = roadPoint(1.08, 0.35 + k * 0.1);
    const s = roadScale(p.y);
    const height = 20 + 260 * s;
    return { x: p.x, y: p.y, s, height, arm: p.y - height * 0.94 };
  });
  ctx.strokeStyle = 'rgba(70, 64, 60, 0.7)';
  for (let k = 1; k < poles.length; k++) {
    const a = poles[k - 1];
    const b = poles[k];
    for (const side of [-1, 1]) {
      ctx.lineWidth = Math.max(0.8, 2.2 * a.s);
      ctx.beginPath();
      ctx.moveTo(a.x + side * a.height * 0.14, a.arm);
      ctx.quadraticCurveTo((a.x + b.x) / 2 + side * (a.height + b.height) * 0.07, (a.arm + b.arm) / 2 + 10 + 30 * a.s, b.x + side * b.height * 0.14, b.arm);
      ctx.stroke();
    }
  }
  for (const pole of poles) {
    ctx.strokeStyle = '#6b625a';
    ctx.lineWidth = Math.max(1.5, 10 * pole.s);
    ctx.beginPath();
    ctx.moveTo(pole.x, pole.y);
    ctx.lineTo(pole.x, pole.y - pole.height);
    ctx.moveTo(pole.x - pole.height * 0.16, pole.arm);
    ctx.lineTo(pole.x + pole.height * 0.16, pole.arm);
    ctx.stroke();
    // Los aisladores de cristal verde, en las puntas del brazo.
    ctx.fillStyle = '#8fcfb4';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(pole.x + side * pole.height * 0.14, pole.arm - 3 * pole.s, Math.max(1, 5 * pole.s), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  fallenPole(ctx, [1580, 880], [1820, 830], 22);
  // El trozo de placa reconquistada donde duerme la estatua: barniz verde, pistas de cobre y musgo (`floors/reclaimed.ts`).
  const { x: sx, y: sy } = STATUE_SPOT;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(sx, sy + 4, 130, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2d7346';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#3a8d56';
  ctx.fillRect(sx - 130, sy - 22, 260, 22);
  ctx.strokeStyle = '#e5b54c';
  ctx.lineWidth = 3;
  for (const [dx, dy, len] of [
    [-130, -10, 90],
    [-40, 8, 120],
    [30, -14, 80],
    [-100, 18, 70],
  ]) {
    ctx.beginPath();
    ctx.moveTo(sx + dx, sy + dy);
    ctx.lineTo(sx + dx + len * 0.6, sy + dy);
    ctx.lineTo(sx + dx + len * 0.75, sy + dy - 8);
    ctx.lineTo(sx + dx + len, sy + dy - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx + dx + len, sy + dy - 8, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff1b6';
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#163f24';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 4, 130, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 10; k++) grassClump(ctx, random, sx - 130 + random() * 260, sy + 4 + (random() - 0.3) * 26, 10 + random() * 10, ['#7cc24a', '#5ea83a', '#9bd65e'], 3);
  // Hierba alta a los dos lados del camino, por filas.
  const rows = Math.round(18 * Math.max(0.6, env.look.life));
  for (let r = 0; r < rows; r++) {
    const along = 0.9 - (r / rows) * 0.9;
    const left = roadPoint(-0.02, along);
    const right = roadPoint(1.02, along);
    const s = roadScale(left.y);
    const height = 6 + 70 * s;
    for (let px = x; px < x + w; px += 3 + 10 * s + random() * 4) {
      if (px > left.x - 4 && px < right.x + 4) continue;
      if (Math.abs(px - sx) < 130 && Math.abs(left.y - sy) < 26) continue;
      const purple = px > 1500 + random() * 200;
      blade(ctx, px, left.y + random() * 10, height * (0.6 + random() * 0.5), (random() - 0.5) * height * 0.4, 1.2 + 3 * s, purple ? '#5f4b70' : (random() > 0.35 ? GOLD : DEEP)[Math.floor(random() * 4)]);
    }
    if (r % 3 === 0) for (let k = 0; k < 3; k++) wildflower(ctx, random, x + random() * (left.x - x), left.y + 4, 2 + 6 * s);
  }
}

/** La estatua de Michelangelo, dormida en medio del campo: respira despacio y se le escapan zetas. */
function drawSleepingStatue(ctx: Ctx, t: number, env: ArtEnv): void {
  const { x, y, size } = STATUE_SPOT;
  const time = env.look.still ? 0 : t;
  const breathe = env.look.still ? 0 : Math.sin(time / 1300) * 0.012;
  // Los pies de la foto van al 85 % de su alto (`FRAME.groundY` de `portrait.ts`).
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 - breathe * 0.5, 1 + breathe);
  drawCutout(ctx, env.images.statue, 0, -size * 0.35, size);
  ctx.restore();
  if (!env.images.statue) return;
  // Zetas que suben y se van: duerme (es un dibujo, no un texto).
  const count = env.look.still ? 1 : 3;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let k = 0; k < count; k++) {
    const phase = env.look.still ? 0.45 : (sec(time) * 0.45 + k / 3) % 1;
    const zx = x + 34 + phase * 26;
    const zy = y - size * 0.62 - phase * 70;
    const s = 6 + phase * 7;
    const alpha = Math.sin(phase * Math.PI);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(zx - s, zy - s);
    ctx.lineTo(zx + s, zy - s);
    ctx.lineTo(zx - s, zy + s);
    ctx.lineTo(zx + s, zy + s);
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(60, 70, 90, 0.6)';
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
}

// --- Plano 5: se van por el camino ------------------------------------------------------------------------------------

/** Lo que recorren Boxer y Patty por el camino en el plano del rotulo: de `from` a `to` (de 0, abajo, a 1, el horizonte). */
export const TRAVEL = { from: 0.28, to: 0.55, ms: 6000 } as const;

/** Por donde van, a los `t` ms del plano. */
export function travelAlong(t: number, still = false): number {
  return lerp(TRAVEL.from, TRAVEL.to, still ? 1 : clamp(t / TRAVEL.ms));
}

/** Una persona de espaldas, pequena: piernas que andan, cuerpo, brazos y la cabeza (pelo). En (0, 0), sus pies. */
export function drawWalkerBack(ctx: Ctx, who: 'boxer' | 'patty', step: number): void {
  const look =
    who === 'boxer'
      ? { legs: '#2d3a52', body: ['#2a2a30', '#18181c'], hair: '#2b2420', skin: '#d9a77e', height: 1 }
      : { legs: '#3b4a6b', body: ['#ffffff', '#d9d6cf'], hair: '#1e1a1f', skin: '#e8b994', height: 0.94 };
  ctx.save();
  ctx.scale(look.height, look.height);
  const swing = Math.sin(step);
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.legs;
  ctx.lineWidth = 22;
  for (const side of [-1, 1]) {
    const lift = Math.max(0, swing * side) * 14;
    ctx.beginPath();
    ctx.moveTo(side * 14, -120);
    ctx.lineTo(side * 16, -8 - lift);
    ctx.stroke();
  }
  // Zapatos.
  ctx.fillStyle = '#26201c';
  for (const side of [-1, 1]) {
    const lift = Math.max(0, swing * side) * 14;
    ctx.beginPath();
    ctx.ellipse(side * 16, -4 - lift, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cuerpo: la sudadera de Boxer o la bata de Patty, que le llega mas abajo.
  const coat = who === 'patty' ? -70 : -110;
  ctx.beginPath();
  roundRect(ctx, -38, -250, 76, 250 + coat, 22);
  ctx.fillStyle = vertical(ctx, -250, coat, look.body);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = who === 'patty' ? '#a7a39a' : '#0c0c0e';
  ctx.stroke();
  if (who === 'boxer') {
    // La capucha caida sobre la espalda.
    ctx.beginPath();
    ctx.ellipse(0, -238, 30, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#222228';
    ctx.fill();
  }
  // Brazos, hacia delante (empujan o llevan algo).
  ctx.strokeStyle = who === 'patty' ? '#eeebe3' : '#202026';
  ctx.lineWidth = 16;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 36, -234);
    ctx.lineTo(side * 44, -170 + swing * side * 4);
    ctx.stroke();
  }
  // Cuello y cabeza de espaldas: todo pelo.
  ctx.fillStyle = look.skin;
  ctx.fillRect(-9, -268, 18, 22);
  ctx.beginPath();
  ctx.arc(0, -296, 34, 0, Math.PI * 2);
  ctx.fillStyle = look.hair;
  ctx.fill();
  if (who === 'patty') {
    // Media melena negra y la flor rosa en el pelo.
    ctx.beginPath();
    ctx.moveTo(-36, -300);
    ctx.quadraticCurveTo(-40, -258, -30, -252);
    ctx.lineTo(30, -252);
    ctx.quadraticCurveTo(40, -258, 36, -300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff7eb6';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(24 + Math.cos(a) * 6, -312 + Math.sin(a) * 6, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(24, -312, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Las patillas de las gafas asoman por las orejas.
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 30, -300);
      ctx.lineTo(side * 36, -290);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Boxer empuja la carretilla y Patty va a su lado, camino de la torre, cada vez mas pequenos. */
function drawTravelers(ctx: Ctx, t: number, env: ArtEnv): void {
  const along = travelAlong(t, env.look.still);
  const step = env.look.still ? 0 : sec(t) * 7;
  const bob = env.look.still ? 0 : Math.abs(Math.sin(step)) * -4;
  // La carretilla, un poco por delante de Boxer.
  const barrow = roadPoint(0.56, along + 0.035);
  const boxer = roadPoint(0.58, along);
  const patty = roadPoint(0.36, along - 0.01);
  const scaleOf = (y: number) => 0.62 * roadScale(y);
  ctx.save();
  ctx.translate(barrow.x, barrow.y);
  // De espaldas se ve su parte de atras: la caja con las macetas y la disparadora, y las varas hacia Boxer.
  const sb = scaleOf(barrow.y);
  ctx.scale(sb, sb);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  terracottaPot(ctx, -50, -96, 70, true);
  terracottaPot(ctx, 52, -96, 64, true);
  drawCutout(ctx, env.images.shooter, 0, -210, 170);
  ctx.beginPath();
  ctx.moveTo(-120, -110);
  ctx.lineTo(120, -110);
  ctx.lineTo(96, -20);
  ctx.lineTo(-96, -20);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, -110, -20, ['#8fb2bd', '#5f8592']);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#2c4249';
  ctx.stroke();
  ctx.restore();
  for (const [who, at, phase] of [
    ['patty', patty, 1.3],
    ['boxer', boxer, 0],
  ] as const) {
    const s = scaleOf(at.y);
    ctx.save();
    ctx.translate(at.x, at.y + bob * s);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 60 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(s, s);
    drawWalkerBack(ctx, who, step + phase);
    ctx.restore();
  }
}

// --- Los bustos -----------------------------------------------------------------------------------------------------

/** Donde salen los bustos en cada plano: a la izquierda, mirando hacia lo que pasa. */
export const LEAVING_BUSTS = { packing: 360, door: 340, sky: 400, road: 330, bottom: 886, scale: 1.36 } as const;

const bust = (character: 'patty' | 'boxer', x: number) => (ctx: Ctx, t: number, env: ArtEnv) => paintBust(ctx, t, env, character, x, LEAVING_BUSTS.bottom, LEAVING_BUSTS.scale);

export const LEAVING_ART: Readonly<Record<string, CinematicArt>> = {
  // Plano 1.
  refugeRoom: painted(FULL_BOX, (ctx, env) => paintRoom(ctx, env)),
  refugeLights: live(drawRoomLights),
  barrowPacking: live((ctx, t, env) => drawBarrow(ctx, t, env, BARROW.x, BARROW.y, 1)),
  pattyPacking: live(bust('patty', LEAVING_BUSTS.packing)),
  // Plano 2.
  exitRoom: painted(FULL_BOX, paintExitRoom),
  exitDoor: live(drawExitDoor),
  barrowLoaded: live((ctx, _t, env) => drawBarrow(ctx, null, env, 700, 760, 0.62)),
  beamDust: live(drawBeamDust),
  doorWash: live(drawDoorWash),
  boxerDoor: live(bust('boxer', LEAVING_BUSTS.door)),
  // Afuera (planos 3 a 5).
  daySky: painted(FULL_BOX, paintDaySky),
  clouds: painted({ x: FULL_BOX.x - 100, y: -260, w: FULL_BOX.w + 200, h: 600 }, paintClouds),
  birds: live(drawBirds),
  farLand: painted({ x: FULL_BOX.x, y: HORIZON - 60, w: FULL_BOX.w, h: 760 - HORIZON }, paintFarLand),
  farTower: painted(towerBox(), paintFarTower),
  towerEyes: live(drawTowerWatch(HER_ON_TOWER.eyesAt)),
  towerWatching: live(drawTowerWatch(-1)),
  meadow: painted({ x: FULL_BOX.x, y: HORIZON - 20, w: FULL_BOX.w, h: FULL_BOX.y + FULL_BOX.h - HORIZON + 20 }, paintMeadow),
  nearGrass: painted({ x: FULL_BOX.x, y: 600, w: FULL_BOX.w, h: FULL_BOX.y + FULL_BOX.h - 600 }, (ctx) => paintNearGrass(ctx)),
  pattySky: live(bust('patty', LEAVING_BUSTS.sky)),
  roadField: painted({ x: FULL_BOX.x, y: HORIZON - 10, w: FULL_BOX.w, h: FULL_BOX.y + FULL_BOX.h - HORIZON + 10 }, paintRoadField),
  statue: live(drawSleepingStatue),
  boxerRoad: live(bust('boxer', LEAVING_BUSTS.road)),
  travelers: live(drawTravelers),
};
