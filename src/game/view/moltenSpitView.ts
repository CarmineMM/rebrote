/**
 * El metal fundido que escupe Chernobyl enfurecido (T-085, CH-11), en pantalla: el pegote en vuelo y el charco que burbujea.
 * `throwMetal` lanza el pegote desde su crisol en curva hasta la casilla, con su sombra por el suelo, y al caer salpica;
 * `SpitPuddle` pinta el charco que burbujea en la casilla hasta que la funde. El charco sale del estado (`Smelter.spit`), asi que una partida cargada con el metal aun sin fundir se ve
 * igual; el vuelo es solo la animacion del evento (`spitThrown`). La casilla al rojo con su aviso la pinta `SlagField`.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import { CHERNOBYL_TEX } from './chernobylTextures';
import type { Effects } from './effects';
import { DEPTH, perspective } from './layout';
import { cellBox } from './slagView';
import { TEX } from './textures';

export const MOLTEN_SPIT_LOOK = {
  /** Lo que tarda en echarse atras antes de escupir y lo que vuela el pegote, en ms del reloj de la escena. */
  windupMs: 220,
  flightMs: 620,
  /**
   * Lo alto de la curva: una parte de lo que recorre, mas un poco (en casillas). Sin pasar de `ceiling` casillas por encima del
   * borde de atras del cesped: en un movil en horizontal, mas arriba lo tapa la barra del jefe.
   */
  arc: { perDistance: 0.22, extra: 0.45, ceiling: 0.5, min: 0.3 },
  /** Lo que mide el pegote respecto a la casilla, al salir y en lo alto, y las vueltas que da. */
  glob: { start: 0.3, peak: 0.5, spins: 1.5 },
  /** Cada cuanto suelta una brasa en vuelo (ms, con `ambientDelay`). */
  trailMs: 45,
  /** Gotas que saltan al caer (con extras y sin ellas). */
  splash: { drops: 6, dropsLow: 3, reach: 0.4, ms: 360 },
  /**
   * El charco: lo que ocupa de la casilla recien caido y al fundir (crece mientras falta), lo que tarda en salir y en irse, lo
   * que se mece, las burbujas que le salen (con extras y sin ellas), cada cuanto revienta cada una y una brasa cada tanto.
   */
  puddle: { from: 0.7, to: 1.05, popMs: 300, fadeMs: 280, wobble: 0.035, wobbleMs: 210, bubbles: 4, bubblesLow: 2, bubbleMs: 760, bubbleSize: 0.12, emberMs: 260 },
} as const;

/** Metal escupido que aun no funde (CH-11): su casilla y lo que le queda, de 1 recien caido a 0 al fundir. */
export interface MoltenSpit {
  readonly cell: Cell;
  readonly left: number;
}

interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Lanza un pegote de metal fundido de `from` (el pico de su crisol, en pantalla) a `cell`, en curva y girando, con su sombra por
 * el suelo desde `ground` (sus pies). Al caer salpica: un anillo en el suelo, gotas, chispas y humo. Tarda
 * `MOLTEN_SPIT_LOOK.flightMs`.
 */
export function throwMetal(scene: Phaser.Scene, fx: Effects, from: ScreenPoint, ground: ScreenPoint, cell: Cell): void {
  const look = MOLTEN_SPIT_LOOK;
  const to = cellBox(cell);
  const ceiling = perspective.toScreen({ x: cell.col + 0.5, y: 0 }).y - to.width * look.arc.ceiling;
  const room = Math.max(to.width * look.arc.min, Math.min(from.y, to.y) - ceiling);
  const arc = Math.min(room, Math.hypot(to.x - from.x, to.y - from.y) * look.arc.perDistance + to.width * look.arc.extra);
  const glob = scene.add.image(from.x, from.y, CHERNOBYL_TEX.glob).setDepth(DEPTH.pollen - 1);
  const shadow = scene.add.image(ground.x, ground.y, TEX.shadow).setDepth(DEPTH.groundFx + 1).setAlpha(0.45);
  const flight = { t: 0 };
  let nextEmber = 0;
  const trail = fx.ambientDelay(look.trailMs);
  const place = (): void => {
    const t = flight.t;
    const lift = Math.sin(t * Math.PI);
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t - lift * arc;
    const size = to.width * (look.glob.start + (look.glob.peak - look.glob.start) * Math.min(1, t * 2.2));
    glob.setPosition(x, y).setDisplaySize(size, size).setAngle(-t * 360 * look.glob.spins);
    const shadowWidth = to.width * 0.34 * (1 - 0.4 * lift);
    shadow
      .setPosition(ground.x + (to.x - ground.x) * t, ground.y + (to.y - ground.y) * t)
      .setDisplaySize(shadowWidth, shadowWidth * 0.32);
    const now = scene.time.now;
    if (now >= nextEmber) {
      nextEmber = now + trail;
      fx.ember(x, y);
    }
  };
  place();
  fx.embers(from.x, from.y, 5);
  fx.glow(from.x, from.y, to.width * 0.9, 0xff7a1a, DEPTH.pollen - 1.5, 260);
  scene.tweens.add({
    targets: flight,
    t: 1,
    duration: look.flightMs,
    ease: 'Sine.In',
    onUpdate: place,
    onComplete: () => {
      glob.destroy();
      shadow.destroy();
      splash(scene, fx, to);
    },
  });
}

/** El pegote cae en la casilla: anillo en el suelo, destello, gotas que saltan, chispas y humo. */
function splash(scene: Phaser.Scene, fx: Effects, at: { x: number; y: number; width: number; height: number }): void {
  const { splash: look } = MOLTEN_SPIT_LOOK;
  fx.groundRing(at.x, at.y, at.width * 1.3, at.height * 1.3, 0xff7a1a, DEPTH.groundFx + 1, 380);
  fx.glow(at.x, at.y, at.width * 1.3, 0xff7a1a, DEPTH.groundFx + 1, 320);
  fx.embers(at.x, at.y - at.height * 0.1, 8);
  fx.smoke(at.x, at.y - at.height * 0.3, 2);
  const count = fx.quality.extras ? look.drops : look.dropsLow;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dx = Math.cos(angle) * at.width * look.reach;
    const dy = Math.sin(angle) * at.height * look.reach;
    const size = at.width * (0.08 + Math.random() * 0.05);
    const drop = scene.add.image(at.x, at.y, CHERNOBYL_TEX.drop).setDisplaySize(size, size).setDepth(DEPTH.pollen - 1);
    const hop = { t: 0 };
    scene.tweens.add({
      targets: hop,
      t: 1,
      duration: look.ms,
      ease: 'Quad.Out',
      onUpdate: () => drop.setPosition(at.x + dx * hop.t, at.y + dy * hop.t - Math.sin(hop.t * Math.PI) * at.width * 0.22).setAlpha(1 - hop.t * hop.t),
      onComplete: () => drop.destroy(),
    });
  }
}

/** Un numero de 0 a 1 que sale siempre igual para la misma entrada: donde sale cada burbuja en cada vuelta. */
const hash = (n: number): number => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * El charco de metal donde cayo el pegote (CH-11), hasta que funde la casilla. Va en el suelo, por encima del resplandor y por
 * debajo de lo sembrado: lo que haya ahi se ve de pie en el charco. Crece mientras falta para que funda, se mece, le salen
 * burbujas que revientan y suelta alguna brasa; con brillos, un calor aditivo encima.
 */
export class SpitPuddle {
  private readonly puddle: Phaser.GameObjects.Image;
  private readonly heat: Phaser.GameObjects.Image | null;
  private readonly bubbles: Phaser.GameObjects.Image[];
  private cell: Cell | null = null;
  private left = 1;
  /** Lo que se ve: 0 escondido, 1 del todo. */
  private readonly shown = { v: 0 };
  /** Se esta desvaneciendo: fundio la casilla. */
  private leaving = false;
  private nextEmber = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
  ) {
    this.puddle = scene.add.image(0, 0, CHERNOBYL_TEX.puddle).setDepth(DEPTH.groundFx + 0.9).setVisible(false);
    this.heat = fx.quality.glows
      ? scene.add.image(0, 0, CHERNOBYL_TEX.heat).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.groundFx + 0.95).setVisible(false)
      : null;
    const { puddle } = MOLTEN_SPIT_LOOK;
    const count = fx.quality.extras ? puddle.bubbles : puddle.bubblesLow;
    this.bubbles = Array.from({ length: count }, () => scene.add.image(0, 0, CHERNOBYL_TEX.bubble).setDepth(DEPTH.groundFx + 1).setVisible(false));
  }

  /**
   * En cada fotograma, desde el estado: el metal que aun no funde, o null. Con `animate`, el nuevo sale cuando cae el pegote
   * (`windupMs` + `flightMs` despues) y el que funde se va desvaneciendo sobre la escoria; si no, sale o se va en el acto.
   */
  sync(spit: MoltenSpit | null, animate = true): void {
    const look = MOLTEN_SPIT_LOOK;
    const cell = spit?.cell ?? null;
    const same = cell !== null && this.cell !== null && cell.lane === this.cell.lane && cell.col === this.cell.col;
    if (cell && !same) {
      this.cell = cell;
      this.leaving = false;
      this.scene.tweens.killTweensOf(this.shown);
      this.shown.v = animate ? 0 : 1;
      if (animate) this.scene.tweens.add({ targets: this.shown, v: 1, delay: look.windupMs + look.flightMs, duration: look.puddle.popMs, ease: 'Back.Out' });
    } else if (!cell && this.cell && !this.leaving) {
      this.scene.tweens.killTweensOf(this.shown);
      if (animate) {
        this.leaving = true;
        this.scene.tweens.add({ targets: this.shown, v: 0, duration: look.puddle.fadeMs, ease: 'Quad.In', onComplete: () => this.gone() });
      } else {
        this.gone();
      }
    }
    if (spit) this.left = Phaser.Math.Clamp(spit.left, 0, 1);
    this.place();
  }

  private gone(): void {
    this.cell = null;
    this.leaving = false;
    this.shown.v = 0;
  }

  private place(): void {
    const cell = this.cell;
    const shown = Math.max(0, this.shown.v);
    const visible = cell !== null && shown > 0.01;
    this.puddle.setVisible(visible);
    this.heat?.setVisible(visible);
    if (!visible || !cell) {
      for (const bubble of this.bubbles) bubble.setVisible(false);
      return;
    }
    const look = MOLTEN_SPIT_LOOK.puddle;
    const now = this.scene.time.now;
    const box = cellBox(cell);
    const grow = (look.from + (look.to - look.from) * (1 - this.left)) * shown;
    const wobble = Math.sin((now / look.wobbleMs) * Math.PI) * look.wobble;
    const width = box.width * grow;
    const height = box.height * grow;
    this.puddle
      .setPosition(box.x, box.y)
      .setDisplaySize(width * (1 + wobble), height * (1 - wobble))
      .setAlpha(Math.min(1, shown));
    this.heat
      ?.setPosition(box.x, box.y)
      .setDisplaySize(width * 1.1, height * 1.1)
      .setAlpha((0.4 + 0.2 * Math.sin(now / 130)) * Math.min(1, shown));
    // Burbujas: cada una crece en un sitio del charco y revienta; en la vuelta siguiente, en otro.
    this.bubbles.forEach((bubble, i) => {
      const period = look.bubbleMs + i * 170;
      const turn = (now + i * 397) / period;
      const cycle = Math.floor(turn);
      const t = turn - cycle;
      const angle = hash(cycle * 7 + i) * Math.PI * 2;
      const r = 0.3 * hash(cycle * 13 + i * 3);
      const size = box.width * look.bubbleSize * (t < 0.8 ? t / 0.8 : 1 + (t - 0.8) * 2) * Math.min(1, shown);
      bubble
        .setVisible(shown > 0.6)
        .setPosition(box.x + Math.cos(angle) * r * width, box.y + Math.sin(angle) * r * height)
        .setDisplaySize(Math.max(1, size), Math.max(1, size * 0.8))
        .setAlpha(t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2);
    });
    if (shown > 0.6 && now >= this.nextEmber) {
      this.nextEmber = now + this.fx.ambientDelay(look.emberMs);
      const a = Math.random() * Math.PI * 2;
      this.fx.ember(box.x + Math.cos(a) * width * 0.3, box.y + Math.sin(a) * height * 0.3);
    }
  }
}
