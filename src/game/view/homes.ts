/**
 * Las ventanas con luz de un paisaje (T-102, `LandscapeHomes`): las habitadas, con la cortina echada, que alguna se abre un
 * poco y se vuelve a cerrar, y la calle, que se enciende edificio a edificio. Es solo decorado: se congela con la pausa,
 * porque usa los tweens de la escena, y sus brillos siguen al nivel grafico (ADR-0006).
 */
import * as Phaser from 'phaser';
import type { LandscapeCurtainWindow, LandscapeHomes, LandscapeWindow } from './landscapes/design';
import { DEPTH } from './layout';
import type { QualityProfile } from './quality';
import { TEX } from './textures';

const LOOK = {
  depth: DEPTH.land + 0.5,
  glow: 0xffc24a,
  /** Fuerza de los brillos: el de la calle, flojo, que con siete edificios seguidos quemaria las ventanas. */
  livedGlow: 0.8,
  streetGlow: 0.32,
  /** La cortina, de un amarillo mas oscuro que la luz, y el marco. */
  cloth: 0xf5bd35,
  frame: 0x39405a,
  /** Rendija por la que se ve la luz con la cortina echada, y lo que se aparta la tela al moverse (parte de su ancho). */
  gap: 1.6,
  open: 0.35,
  stir: { firstMs: 2600, everyMs: 7400, apartMs: 700, openMs: 1500 },
  /** Cada edificio de la calle se enciende un poco despues que el anterior: entera antes de que salgan las viñetas. */
  street: { stepMs: 130, fadeMs: 220 },
} as const;

/** Pone las ventanas y devuelve como se enciende la calle. Con `awake`, sale ya encendida. */
export function addHomes(scene: Phaser.Scene, quality: QualityProfile, homes: LandscapeHomes, awake: boolean): () => void {
  let lit = awake;
  // La calle, primero: sus brillos quedan detras de las ventanas habitadas.
  const parts = homes.street.flatMap((windows, i) => addBuilding(scene, quality, windows).map((part) => ({ ...part, delay: i * LOOK.street.stepMs })));
  for (const { target, alpha } of parts) target.setAlpha(awake ? alpha : 0);
  homes.lived.forEach((window, i) => addCurtain(scene, quality, window, i));
  return () => {
    if (lit) return;
    lit = true;
    for (const { target, alpha, delay } of parts) scene.tweens.add({ targets: target, alpha, delay, duration: LOOK.street.fadeMs, ease: 'Sine.Out' });
  };
}

/** Un brillo calido alrededor de algo encendido, si el nivel grafico lleva brillos. */
function addGlow(scene: Phaser.Scene, quality: QualityProfile, x: number, y: number, width: number, height: number): Phaser.GameObjects.Image[] {
  if (!quality.glows) return [];
  return [scene.add.image(x, y, TEX.glow).setDisplaySize(width, height).setTint(LOOK.glow).setBlendMode(Phaser.BlendModes.ADD).setDepth(LOOK.depth)];
}

/** Lo que se enciende de un edificio y su opacidad, ya encendido. */
interface StreetPart {
  readonly target: Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;
  readonly alpha: number;
}

/** Un edificio de la calle: un brillo para todas sus ventanas y, encima, ellas en un solo dibujo. */
function addBuilding(scene: Phaser.Scene, quality: QualityProfile, windows: readonly LandscapeWindow[]): StreetPart[] {
  const left = Math.min(...windows.map((w) => w.x));
  const right = Math.max(...windows.map((w) => w.x + w.width));
  const top = Math.min(...windows.map((w) => w.y));
  const bottom = Math.max(...windows.map((w) => w.y + w.height));
  const glow = addGlow(scene, quality, (left + right) / 2, (top + bottom) / 2, (right - left) * 1.9, (bottom - top) * 1.9);
  const g = scene.add.graphics().setDepth(LOOK.depth);
  for (const { x, y, width, height, color } of windows) g.fillStyle(color).fillRect(x, y, width, height);
  return [...glow.map((target) => ({ target, alpha: LOOK.streetGlow })), { target: g, alpha: 1 }];
}

/** Una ventana habitada: el marco, la luz y las dos telas. Si se mueve, la de la derecha se aparta un momento y vuelve. */
function addCurtain(scene: Phaser.Scene, quality: QualityProfile, window: LandscapeCurtainWindow, index: number): void {
  const { x, y, width, height, color, stirs } = window;
  for (const glow of addGlow(scene, quality, x + width / 2, y + height / 2, width * 4.5, height * 4.5)) glow.setAlpha(LOOK.livedGlow);
  scene.add.rectangle(x - 1, y - 1, width + 2, height + 2, LOOK.frame).setOrigin(0).setDepth(LOOK.depth);
  scene.add.rectangle(x, y, width, height, color).setOrigin(0).setDepth(LOOK.depth);
  const cloth = (width - LOOK.gap) / 2;
  scene.add.rectangle(x, y, cloth, height, LOOK.cloth).setOrigin(0).setDepth(LOOK.depth);
  const right = scene.add.rectangle(x + width, y, cloth, height, LOOK.cloth).setOrigin(1, 0).setDepth(LOOK.depth);
  if (!stirs) return;
  const { firstMs, everyMs, apartMs, openMs } = LOOK.stir;
  scene.tweens.add({
    targets: right,
    scaleX: LOOK.open,
    duration: apartMs,
    hold: openMs,
    yoyo: true,
    ease: 'Sine.InOut',
    repeat: -1,
    delay: firstMs + index * 900,
    repeatDelay: everyMs + index * 1100,
  });
}
