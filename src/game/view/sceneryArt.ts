/**
 * Pintores del escenario de siempre, sin Phaser: cielo, sol, nubes, pajaros, copa del arbol, hojas, matas y flores.
 *
 * Pintores del escenario de siempre, sin Phaser (T-059, antes en `textures.ts`): cielo, sol, brillo, sombra, nubes, pajaros, la
 * copa del arbol (`CANOPY`), hojas, puntos, destellos, haces de luz, aros, pixeles, tierra, mariposas, matas y flores.
 *
 * Pintan con Canvas 2D en medidas de diseno; `textures.ts` los registra como texturas.
 */
import { type Ctx, circle, ellipse, leafShape, smallFlower } from './canvasKit';
import type { SkyStops } from './landscapes/design';
import { SKY_HEIGHT } from './landscapes/landKit';
import { VIEW, WORLD } from './layout';
import { pick, seededRandom } from './random';

/**
 * Copa del arbol: donde engancha con el tronco, dentro de su textura y en pantalla. La textura deja margen
 * y se alarga hacia la izquierda para que en pantallas anchas no se vea cortada.
 */
export const CANOPY = { width: 1000, height: 560, anchorX: 430, anchorY: 500, screenX: 30, screenY: 200 } as const;
/** Desplazamiento entre la textura de la copa y las medidas con las que se diseno (ancla en 70, 340). */
const CANOPY_SHIFT = { x: CANOPY.anchorX - 70, y: CANOPY.anchorY - 340 } as const;
// ---------------------------------------------------------------------------
// Cielo

/** El cielo del dia de siempre. Otro paisaje puede traer el suyo (`LandscapeSky`, T-097). */
const DAY_SKY: SkyStops = ['#2a80d2', '#3d9be3', '#79c4f1', '#c8ebfb', '#eaf8ff'];

export function paintSky(ctx: Ctx, stops: SkyStops = DAY_SKY): void {
  const height = SKY_HEIGHT - WORLD.top;
  // Degradado anclado al mundo: por encima del diseno el azul se hace mas profundo.
  const at = (y: number) => (y - WORLD.top) / (VIEW.height - WORLD.top);
  const sky = ctx.createLinearGradient(0, WORLD.top, 0, VIEW.height);
  sky.addColorStop(0, stops[0]);
  sky.addColorStop(at(0), stops[1]);
  sky.addColorStop(at(252), stops[2]);
  sky.addColorStop(at(396), stops[3]);
  sky.addColorStop(1, stops[4]);
  ctx.fillStyle = sky;
  ctx.fillRect(WORLD.left, WORLD.top, WORLD.width, height);

  // Por la derecha llega la corrupcion: el cielo se tine y aparecen pixeles sueltos.
  const haze = ctx.createLinearGradient(VIEW.width * 0.6, 0, VIEW.width, 0);
  haze.addColorStop(0, 'rgba(150, 95, 210, 0)');
  haze.addColorStop(1, 'rgba(150, 95, 210, 0.3)');
  ctx.fillStyle = haze;
  ctx.fillRect(WORLD.left, WORLD.top, WORLD.width, height);

  const rand = seededRandom(7);
  const from = VIEW.width * 0.74;
  for (let i = 0; i < 160; i++) {
    const x = from + rand() * (WORLD.right - from);
    const y = WORLD.top + rand() * (342 - WORLD.top);
    const s = 3 + rand() * 8;
    ctx.globalAlpha = 0.05 + rand() * 0.18 * Math.min(1, (x - from) / (VIEW.width - from));
    ctx.fillStyle = pick(rand, ['#b48cff', '#7dffc0', '#ffffff']);
    ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
  ctx.globalAlpha = 1;
}

export function paintSunCore(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w * 0.42, h * 0.4, 4, w / 2, h / 2, w / 2);
  g.addColorStop(0, '#fffdf0');
  g.addColorStop(0.45, '#ffe680');
  g.addColorStop(0.85, '#ffc93c');
  g.addColorStop(1, 'rgba(255, 201, 60, 0)');
  circle(ctx, w / 2, h / 2, w / 2, g);
}

export function paintSunRays(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, w / 2);
  g.addColorStop(0, 'rgba(255, 244, 190, 0.55)');
  g.addColorStop(1, 'rgba(255, 244, 190, 0)');
  ctx.fillStyle = g;
  const rays = 14;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const spread = i % 2 === 0 ? 0.09 : 0.05;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - spread) * w, cy + Math.sin(a - spread) * w);
    ctx.lineTo(cx + Math.cos(a + spread) * w, cy + Math.sin(a + spread) * w);
    ctx.closePath();
    ctx.fill();
  }
}

/** Brillo blanco redondo y suave. Se tine al usarlo (sol, monedas, agujeros, luces). */
export function paintGlow(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.35, 'rgba(255, 255, 255, 0.45)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function paintShadow(ctx: Ctx, w: number, h: number): void {
  ctx.save();
  ctx.scale(1, h / w);
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(20, 40, 10, 0.5)');
  g.addColorStop(0.6, 'rgba(20, 40, 10, 0.25)');
  g.addColorStop(1, 'rgba(20, 40, 10, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
  ctx.restore();
}

export function paintCloud(ctx: Ctx, w: number, h: number, seed: number): void {
  const rand = seededRandom(seed);
  const puffs: Array<[number, number, number]> = [];
  const count = 6 + Math.floor(rand() * 3);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const r = h * (0.22 + Math.sin(t * Math.PI) * 0.2 + rand() * 0.06);
    puffs.push([w * (0.14 + t * 0.72), h * 0.72 - r * 0.55 - rand() * h * 0.08, r]);
  }
  // Sombra azulada abajo y cuerpo blanco arriba, para que tengan volumen.
  for (const [x, y, r] of puffs) circle(ctx, x, y + r * 0.12, r, '#d4e9f7');
  for (const [x, y, r] of puffs) {
    const g = ctx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#f4fbff');
    g.addColorStop(1, '#e2f1fb');
    circle(ctx, x, y, r * 0.94, g);
  }
}

export function paintBird(ctx: Ctx, w: number, h: number): void {
  ctx.strokeStyle = '#2f3d4f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, h * 0.35);
  ctx.quadraticCurveTo(w * 0.28, 0, w / 2, h * 0.75);
  ctx.quadraticCurveTo(w * 0.72, 0, w - 2, h * 0.35);
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// Copa del arbol, hojas, flores y matas

export function paintCanopy(ctx: Ctx): void {
  const rand = seededRandom(77);
  // Se dibuja en las medidas originales (copa de 600 de ancho, ancla en 70, 340) desplazadas por el margen.
  ctx.translate(CANOPY_SHIFT.x, CANOPY_SHIFT.y);
  const designWidth = 600;
  // Ramas que unen la copa con el tronco; una se va hacia la izquierda para las pantallas anchas.
  ctx.strokeStyle = '#5c3d24';
  ctx.lineCap = 'round';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(70, 380);
  ctx.quadraticCurveTo(140, 240, 300, 200);
  ctx.stroke();
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(150, 250);
  ctx.quadraticCurveTo(250, 260, 420, 230);
  ctx.stroke();
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(60, 330);
  ctx.quadraticCurveTo(-40, 250, -220, 220);
  ctx.stroke();

  const blobs: Array<[number, number, number]> = [];
  for (let i = 0; i < 46; i++) {
    const t = rand();
    const x = 20 + t * (designWidth - 80);
    const y = 60 + rand() * 180 - Math.sin(t * Math.PI) * 30 + t * 30;
    blobs.push([x, y, 40 + rand() * 50 * (1 - t * 0.5)]);
  }
  for (let i = 0; i < 26; i++) {
    blobs.push([-250 + rand() * 290, 70 + rand() * 190, 45 + rand() * 40]);
  }
  for (const [x, y, r] of blobs) circle(ctx, x, y + r * 0.2, r, '#2c6f30');
  for (const [x, y, r] of blobs) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, '#7fcf5f');
    g.addColorStop(1, '#3a8a3a');
    circle(ctx, x, y, r * 0.9, g);
  }
  for (let i = 0; i < 30; i++) {
    const [x, y, r] = pick(rand, blobs);
    smallFlower(ctx, x + (rand() - 0.5) * r, y + (rand() - 0.5) * r, 3.5, '#ffd6ea', '#ff9fc8');
  }
}

export function paintLeafParticle(ctx: Ctx, w: number, h: number): void {
  leafShape(ctx, 1, h / 2, w - 2, h * 0.45, 0);
  ctx.fillStyle = '#8fd46a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 120, 40, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2, h / 2);
  ctx.lineTo(w - 3, h / 2);
  ctx.stroke();
}

export function paintDot(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Destello de cuatro puntas para el rocio del cesped. */
export function paintSparkle(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  glow.addColorStop(0.25, 'rgba(255, 255, 255, 0.25)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.quadraticCurveTo(cx, cy, w, cy);
  ctx.quadraticCurveTo(cx, cy, cx, h);
  ctx.quadraticCurveTo(cx, cy, 0, cy);
  ctx.quadraticCurveTo(cx, cy, cx, 0);
  ctx.fill();
}

/** Haz de luz: franja vertical suave que se desvanece hacia abajo y por los lados. */
export function paintBeam(ctx: Ctx, w: number, h: number): void {
  const across = ctx.createLinearGradient(0, 0, w, 0);
  across.addColorStop(0, 'rgba(255, 248, 210, 0)');
  across.addColorStop(0.5, 'rgba(255, 248, 210, 1)');
  across.addColorStop(1, 'rgba(255, 248, 210, 0)');
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'destination-in';
  const down = ctx.createLinearGradient(0, 0, 0, h);
  down.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
  down.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}

/** Anillo blanco de borde suave. Se tine al usarlo: impactos, fogonazos, salidas del agujero. */
export function paintRing(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const g = ctx.createRadialGradient(cx, cy, w * 0.28, cx, cy, w / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 0)');
  g.addColorStop(0.55, 'rgba(255, 255, 255, 1)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function paintPixel(ctx: Ctx, w: number, h: number): void {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, 1, w - 2, h - 2);
}

export function paintDirt(ctx: Ctx, w: number, h: number): void {
  circle(ctx, w / 2, h / 2, w / 2 - 1, '#7b5233');
  circle(ctx, w * 0.4, h * 0.38, w * 0.2, '#a07450');
}

export function paintButterfly(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  for (const side of [-1, 1]) {
    ellipse(ctx, cx + side * 10, h * 0.36, 10, 11, '#fff4fa', side * 0.5);
    ellipse(ctx, cx + side * 8, h * 0.72, 7, 8, '#fff4fa', side * -0.4);
    circle(ctx, cx + side * 11, h * 0.34, 3.5, 'rgba(120, 80, 140, 0.55)');
  }
  ctx.fillStyle = '#3a2a3a';
  ctx.fillRect(cx - 1.5, h * 0.2, 3, h * 0.65);
  ctx.strokeStyle = '#3a2a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.22);
  ctx.lineTo(cx - 6, 1);
  ctx.moveTo(cx, h * 0.22);
  ctx.lineTo(cx + 6, 1);
  ctx.stroke();
}

export function paintTuft(ctx: Ctx, w: number, h: number, seed: number): void {
  const rand = seededRandom(seed);
  const blades = 11 + Math.floor(rand() * 6);
  for (let i = 0; i < blades; i++) {
    const t = i / (blades - 1);
    const baseX = w * (0.25 + t * 0.5);
    const tipX = w * (0.05 + t * 0.9) + (rand() - 0.5) * 14;
    const tipY = 4 + rand() * h * 0.45;
    const width = 4 + rand() * 4;
    const g = ctx.createLinearGradient(0, h, 0, tipY);
    g.addColorStop(0, '#2b6e27');
    g.addColorStop(1, pick(rand, ['#6cc04c', '#5fb146', '#82d05e']));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(baseX - width, h);
    ctx.quadraticCurveTo((baseX + tipX) / 2 - width / 2, (h + tipY) / 2, tipX, tipY);
    ctx.quadraticCurveTo((baseX + tipX) / 2 + width / 2, (h + tipY) / 2, baseX + width, h);
    ctx.closePath();
    ctx.fill();
  }
  if (rand() > 0.4) smallFlower(ctx, w * (0.3 + rand() * 0.4), h * 0.3, 4, '#ffffff', '#f6c343');
}

export function paintFlower(ctx: Ctx, w: number, h: number, variant: number): void {
  const cx = w / 2;
  ctx.strokeStyle = '#3f8a35';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, h);
  ctx.quadraticCurveTo(cx - 6, h * 0.6, cx, h * 0.3);
  ctx.stroke();
  leafShape(ctx, cx - 1, h * 0.75, 16, 5, -2.5);
  ctx.fillStyle = '#4f9e3c';
  ctx.fill();
  leafShape(ctx, cx, h * 0.62, 14, 4, -0.5);
  ctx.fill();

  const top = h * 0.28;
  if (variant === 0) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 8, top + Math.sin(a) * 8, 6, 3.2, '#ffffff', a);
    }
    circle(ctx, cx, top, 5, '#f6c343');
  } else if (variant === 1) {
    ctx.fillStyle = '#ff6f91';
    ctx.beginPath();
    ctx.moveTo(cx - 11, top - 8);
    ctx.lineTo(cx - 5, top - 2);
    ctx.lineTo(cx, top - 11);
    ctx.lineTo(cx + 5, top - 2);
    ctx.lineTo(cx + 11, top - 8);
    ctx.quadraticCurveTo(cx + 12, top + 10, cx, top + 10);
    ctx.quadraticCurveTo(cx - 12, top + 10, cx - 11, top - 8);
    ctx.fill();
    ellipse(ctx, cx - 4, top - 1, 2.5, 5, 'rgba(255, 255, 255, 0.35)');
  } else {
    for (let i = 0; i < 6; i++) {
      circle(ctx, cx + (i % 2 === 0 ? -3 : 3), top - 12 + i * 4, 4.5, i < 2 ? '#c9a7ff' : '#a983f0');
    }
  }
}
