/**
 * Vista de Chernobyl, el Fundidor (T-080): `ChernobylView`, que cumple `EnemyView`. Anda pesado y lentisimo detras de su
 * guardia; al cambiar de carril se desliza en diagonal (CH-04). Cuando su fila se para, se inclina, entorna los ojos y echa un
 * chorro de metal fundido por encima de la guardia hasta lo que funde, que humea y suelta chispas (CH-09). Le late el calor
 * en el cuerpo, mas fuerte y mas deprisa enfurecido (CH-06). Enfurecido, se echa atras y escupe un pegote de metal desde el
 * crisol (T-085, CH-11, `moltenSpitView.ts`); al rojo vivo (CH-10) le late el calor a tope, alarga el paso y deja brasas y humo
 * detras. Habla en un bocadillo de chapa al rojo y, al caer, se enfria.
 * No decide nada (ADR-0008): la postura y el chorro salen del estado; las frases, de los eventos que le pasa `SmelterStage`.
 * `CHERNOBYL_LOOK` guarda sus medidas. La de cuando se prepara, en `chernobylOmen.ts`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { CHERNOBYL_STEPS } from '../config/audio';
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import type { Enemy } from '../core/combat';
import { BossBubble, type BubbleStyle } from './bossBubble';
import { CHERNOBYL_DESIGN, type ChernobylDesign } from './chernobylArt';
import { ChernobylFigure } from './chernobylFigure';
import { CHERNOBYL_TEX } from './chernobylTextures';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { SCENERY, entityDepth, perspective } from './layout';
import { throwMetal, MOLTEN_SPIT_LOOK } from './moltenSpitView';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import { text } from '../../i18n';

export const CHERNOBYL_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: como el gusano y el Brick. */
  footY: 0.64,
  /** Tamano respecto a sus medidas de diseno: casi casilla y media de largo. */
  size: 1,
  /** Lo que tarda en pasar al carril de al lado (CH-04): se desliza en diagonal. */
  laneGlideMs: 220,
  /** El chorro de metal (CH-09): gotas en el aire (con y sin extras), lo que tarda cada una, su altura (casillas) y su escala. */
  stream: { drops: 10, dropsLow: 5, cycleMs: 560, arc: 0.85, scale: 1.3 },
  /** Lo que funde: humo y chispas cada tanto, y el calor encima (ancho en casillas). */
  melt: { puffEveryMs: 380, heatSize: 1.1 },
  /** Enfurecido (CH-06): chispas que le saltan del cuerpo cada tanto. */
  rageEmberEveryMs: 520,
  /**
   * Al rojo vivo (T-085, CH-10): alarga el paso (`stride`, 1 es el de siempre; las patas ya van mas deprisa porque anda mas),
   * chispas del cuerpo mas a menudo, brasas por detras de los pies cada `trailMs` (con `ambientDelay`) y, con extras, humo cada
   * `smokeMs`. Con brillos, un halo de calor que late deprisa detras de el (`aura`, en casillas).
   */
  rush: { stride: 1.35, emberEveryMs: 240, trailMs: 150, smokeMs: 650, aura: { size: 2.6, alpha: 0.5, beat: 0.18, beatMs: 95 } },
  /** Escupir metal (T-085, CH-11): cuanto se echa atras (en inclinacion), lo que se levanta y lo que se queda asi al escupir. */
  rear: { lean: 0.9, lift: 8, holdMs: 90 },
  /** Bocadillo de chapa al rojo: fondo de hierro, borde naranja y letra clara. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 19,
    fontStyle: '800',
    bg: 0x2b1d18,
    bgAlpha: 0.96,
    edge: 0xff7a1a,
    text: '#ffe2b0',
    cursor: false,
    corner: 6,
  } satisfies BubbleStyle,
  /** Lo minimo entre dos "Esta ya no arranca." si no se perdio nada (ms de juego): no lo repite en cada casilla. */
  quietMs: 14_000,
  /** Quemado y frenado: llama y escarcha respecto a sus pies (pixeles de diseno). */
  flame: { x: -10, y: -170, scale: 1.6 },
  frost: { x: 30, y: -120, scale: 1.3, angle: 30 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  /** Al caer se enfria: el gris azulado al que llega. */
  cold: 0x8a94a6,
  /** El naranja de su metal, para anillos y brillos. */
  glow: 0xff7a1a,
} as const;

interface Pulse {
  v: number;
}

/** Desfase de las pisadas: el mismo que usa el sonido (`chernobylSteps`), para que pise cuando suena. */
const stepOffset = (id: number): number => (id * 0.618) % 1;

/** Punto de pantalla al pie de lo que funde: un poco por encima del suelo de la casilla, donde esta la planta. */
function meltTarget(cell: Cell): { x: number; y: number; cellWidth: number } {
  const foot = { x: cell.col + 0.5, y: cell.lane + 0.62 };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  return { x: at.x, y: at.y - cellWidth * 0.22, cellWidth };
}

export class ChernobylView implements EnemyView {
  private readonly figure: ChernobylFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private readonly drops: Phaser.GameObjects.Image[];
  private readonly meltHeat: Phaser.GameObjects.Image | null = null;
  /** El halo del rojo vivo (T-085), con brillos, y lo encendido que esta (0 a 1). */
  private readonly rushAura: Phaser.GameObjects.Image | null = null;
  private aura = 0;
  private readonly offset: number;
  private footY: number;
  private boardX: number;
  private cellWidth: number;
  private scale: number;
  private phase = 0;
  private walk = 1;
  private lean = 0;
  private footfall: number | null = null;
  private lastSync = 0;
  private nextPuff = 0;
  private nextEmber = 0;
  private nextTrail = 0;
  private nextSmoke = 0;
  private lastLine = -Infinity;
  private burning = false;
  private chilled = false;
  private gone = false;
  /**
   * Sale detras de su guardia, casi dos casillas por detras del agujero: hasta llegar a el (`SCENERY.holeX`) va bajo tierra, sin
   * verse, y entonces sale con su frase de entrada. Asi no habla desde fuera de la pantalla.
   */
  private tunnel = false;
  private bubble: BossBubble | null = null;
  private flashTimer?: Phaser.Time.TimerEvent;
  private readonly rise: Pulse = { v: 1 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly kick: Pulse = { v: 0 };
  private readonly hammer: Pulse = { v: 0 };
  /** Se echa atras para escupir (T-085): 0 de pie, 1 echado atras del todo. */
  private readonly rear: Pulse = { v: 0 };
  /** Con voz (T-014): la galeria y el catalogo lo callan para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` pinta asi las que compara (CH-02). */
    design: ChernobylDesign = CHERNOBYL_DESIGN,
  ) {
    this.offset = stepOffset(enemy.id);
    this.footY = enemy.lane + CHERNOBYL_LOOK.footY;
    this.boardX = enemy.x;
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CHERNOBYL_LOOK.unitsPerCell) * CHERNOBYL_LOOK.size;
    const depth = entityDepth(ground.y);
    const inv = artInv();
    this.shadow = scene.add
      .image(ground.x, ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 1.9, this.cellWidth * 0.36)
      .setDepth(depth - 0.5);
    this.figure = new ChernobylFigure(scene, fx, design, ground.x, ground.y);
    this.figure.holder.setDepth(depth).setScale(this.scale);
    this.flame = scene.add
      .image(0, 0, TEX.flame)
      .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
      .setScale(CHERNOBYL_LOOK.flame.scale * inv)
      .setVisible(false);
    this.frost = scene.add
      .image(0, 0, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setScale(CHERNOBYL_LOOK.frost.scale * inv)
      .setAngle(CHERNOBYL_LOOK.frost.angle)
      .setVisible(false);
    this.figure.holder.add([this.frost, this.flame]);
    const { stream } = CHERNOBYL_LOOK;
    const count = fx.quality.extras ? stream.drops : stream.dropsLow;
    this.drops = Array.from({ length: count }, () => scene.add.image(0, 0, CHERNOBYL_TEX.drop).setVisible(false));
    if (fx.quality.glows) this.meltHeat = scene.add.image(0, 0, CHERNOBYL_TEX.heat).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    if (fx.quality.glows) this.rushAura = scene.add.image(0, 0, CHERNOBYL_TEX.heat).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.lastSync = scene.time.now;

    if (emerge) {
      this.rise.v = 0;
      this.figure.holder.setVisible(false);
      if (enemy.x > SCENERY.holeX + 0.01) this.tunnel = true;
      else this.emergeAfter(emergeDelayMs);
    }
    this.sync(enemy);
  }

  /** Sale por su agujero: crece del suelo con un golpe de tierra y chispas, y dice su frase de entrada. */
  private emergeAfter(delayMs: number): void {
    const scene = this.scene;
    scene.time.delayedCall(delayMs, () => {
      if (!this.figure.holder.active || this.gone) return;
      this.figure.holder.setVisible(true);
      scene.tweens.add({ targets: this.rise, v: 1, duration: 620, ease: 'Back.Out' });
      this.fx.dirt(this.shadow.x, this.shadow.y, 12);
      this.fx.embers(this.shadow.x, this.shadow.y - this.cellWidth * 0.4, 8);
    });
    scene.time.delayedCall(delayMs + 900, () => !this.gone && this.say(text().chernobyl.entrance, 3400));
  }

  /**
   * Coloca y pone en postura a Chernobyl segun el estado, en cada fotograma. `stride`, para pintarlo andando sin moverse de su
   * sitio (la galeria): suma lo que "anda". En el tablero, 0.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    if (this.tunnel && enemy.x <= SCENERY.holeX) {
      this.tunnel = false;
      this.emergeAfter(0);
    }
    const dt = Math.min(100, Math.max(0, now - this.lastSync));
    this.lastSync = now;
    // Al cambiar de carril se desliza: el carril sale del estado de golpe y aqui se le sigue en un momento.
    const lane = enemy.lane + CHERNOBYL_LOOK.footY;
    this.footY += (lane - this.footY) * (1 - Math.exp(-dt / CHERNOBYL_LOOK.laneGlideMs));
    if (Math.abs(lane - this.footY) < 0.002) this.footY = lane;
    this.boardX = enemy.x;
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CHERNOBYL_LOOK.unitsPerCell) * CHERNOBYL_LOOK.size;
    const depth = entityDepth(ground.y);

    const melting = enemy.smelter?.melting ?? null;
    const enraged = enemy.smelter?.enraged ?? false;
    const rushing = enemy.smelter?.rushing ?? false;
    const { rush, rear } = CHERNOBYL_LOOK;
    const ease = 1 - Math.exp(-dt / 160);
    this.walk += ((melting ? 0 : rushing ? rush.stride : 1) - this.walk) * ease;
    this.lean += ((melting ? 1 : 0) - this.lean) * ease;
    const steps = (enemy.x - stride) * CHERNOBYL_STEPS.perCell + this.offset;
    if (!melting) this.phase = steps * Math.PI;
    const footfall = Math.floor(steps);
    if (!melting && !this.tunnel && this.footfall !== null && footfall !== this.footfall && !this.gone) {
      this.fx.dirt(ground.x - this.cellWidth * 0.25, ground.y, 3);
      if (this.fx.quality.extras) this.fx.embers(ground.x, ground.y - this.cellWidth * 0.05, 1);
    }
    this.footfall = footfall;

    const rise = this.rise.v;
    const grow = this.scale * (0.3 + 0.7 * rise);
    const bump = (Math.sin(this.hammer.v * Math.PI) * 10 + this.rear.v * rear.lift) * this.scale;
    const holder = this.figure.holder;
    holder
      .setPosition(ground.x + this.kick.v * 8 * this.scale, ground.y + (1 - rise) * 30 * this.scale - bump)
      .setScale(grow * (1 + this.hurt.v * 0.04), grow * (1 - this.hurt.v * 0.04))
      .setDepth(depth);
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.cellWidth * 1.9, this.cellWidth * 0.36)
      .setAlpha(Math.min(1, rise))
      .setDepth(depth - 0.5);
    this.figure.pose(this.phase, this.walk, this.lean - this.rear.v * rear.lean, this.hurt.v, rushing ? 2 : enraged ? 1 : 0);
    if (!this.gone) this.figure.setFace(this.hurt.v > 0.3 ? 'hurt' : melting || this.rear.v > 0.2 ? 'melt' : 'idle');

    this.syncStream(melting, now);
    if ((enraged || rushing) && !this.gone && !this.tunnel && now >= this.nextEmber) {
      this.nextEmber = now + (rushing ? rush.emberEveryMs : CHERNOBYL_LOOK.rageEmberEveryMs);
      const spot = this.figure.point(this.figure.rig.heat[0]);
      this.fx.embers(spot.x, spot.y, 2);
    }
    if (rushing && !melting) this.rushTrail(ground, now);
    this.syncAura(rushing, ease, depth, now);
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    const { flame, frost } = CHERNOBYL_LOOK;
    if (this.burning) this.flame.setPosition(flame.x, flame.y);
    if (this.chilled) this.frost.setPosition(frost.x, frost.y);
    if (this.bubble?.alive) {
      const top = this.figure.point(this.figure.rig.bubble);
      this.bubble.follow(top.x, top.y);
    }
  }

  /**
   * El chorro de metal fundido (CH-09), mientras funde: gotas que salen del pico, la boca o el cucharon y caen en parabola
   * sobre lo que funde, por encima de su guardia. Alli, calor, humo y chispas.
   */
  private syncStream(melting: Cell | null, now: number): void {
    const on = melting !== null && !this.gone;
    for (const drop of this.drops) drop.setVisible(on);
    this.meltHeat?.setVisible(on);
    if (!on) return;
    const { stream, melt } = CHERNOBYL_LOOK;
    const from = this.figure.point(this.figure.rig.pour);
    const to = meltTarget(melting);
    const arc = to.cellWidth * stream.arc + Math.max(0, to.y - from.y) * 0.3;
    const depth = Math.max(entityDepth(this.shadow.y), entityDepth(to.y + to.cellWidth * 0.3)) + 4;
    const inv = artInv();
    this.drops.forEach((drop, i) => {
      const t = (now / stream.cycleMs + i / this.drops.length) % 1;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * arc;
      drop
        .setPosition(x, y)
        .setScale(this.scale * stream.scale * inv * (0.55 + 0.6 * Math.sin(t * Math.PI)))
        .setDepth(depth);
    });
    if (this.meltHeat) {
      const size = to.cellWidth * melt.heatSize * (1 + 0.08 * Math.sin(now / 90));
      this.meltHeat
        .setPosition(to.x, to.y)
        .setDisplaySize(size, size)
        .setAlpha(0.55 + 0.2 * Math.sin(now / 120))
        .setDepth(depth - 0.5);
    }
    if (now >= this.nextPuff) {
      this.nextPuff = now + melt.puffEveryMs;
      this.fx.embers(to.x, to.y, 2);
      this.fx.smoke(to.x, to.y - to.cellWidth * 0.2, 1);
    }
  }

  /** El halo del rojo vivo (CH-10), con brillos: se enciende poco a poco detras de el y late deprisa. */
  private syncAura(rushing: boolean, ease: number, depth: number, now: number): void {
    const aura = this.rushAura;
    if (!aura || this.gone) return;
    this.aura += ((rushing && !this.tunnel ? 1 : 0) - this.aura) * ease;
    aura.setVisible(this.aura > 0.01);
    if (!aura.visible) return;
    const look = CHERNOBYL_LOOK.rush.aura;
    const at = this.figure.point(this.figure.rig.heat[0]);
    const beat = Math.sin((now / look.beatMs) * Math.PI);
    const size = this.cellWidth * look.size * (1 + 0.05 * beat);
    aura
      .setPosition(at.x, at.y)
      .setDisplaySize(size, size * 0.8)
      .setAlpha(this.aura * (look.alpha + look.beat * beat))
      .setDepth(depth - 0.2);
  }

  /** Al rojo vivo y andando (CH-10): brasas por detras de los pies y, con extras, humo que le sale de debajo. */
  private rushTrail(ground: { x: number; y: number }, now: number): void {
    if (this.gone || this.tunnel) return;
    const { rush } = CHERNOBYL_LOOK;
    const back = ground.x + this.cellWidth * 0.55;
    if (now >= this.nextTrail) {
      this.nextTrail = now + this.fx.ambientDelay(rush.trailMs);
      for (let i = 0; i < 2; i++) this.fx.ember(back - Math.random() * this.cellWidth * 0.8, ground.y - this.cellWidth * (0.02 + Math.random() * 0.1));
    }
    if (this.fx.quality.extras && now >= this.nextSmoke) {
      this.nextSmoke = now + this.fx.ambientDelay(rush.smokeMs);
      this.fx.smoke(back, ground.y - this.cellWidth * 0.15, 1);
    }
  }

  /** Su fila se paro delante de algo sembrado y empieza a fundirlo (CH-09): echa el cuerpo atras y escupe la primera gota. */
  meltStarted(): void {
    if (this.gone) return;
    this.pulse(this.kick, 260);
    const at = this.figure.point(this.figure.rig.pour);
    this.fx.embers(at.x, at.y, 5);
    this.fx.glow(at.x, at.y, this.cellWidth * 0.8, CHERNOBYL_LOOK.glow, this.figure.holder.depth + 1, 300);
  }

  /** Entro en una casilla y la dejo fundida (CH-07). Si se perdio algo, lo dice; si no, solo de vez en cuando. */
  cellMolten(lost: boolean): void {
    if (this.gone) return;
    const now = this.scene.time.now;
    if (lost || now - this.lastLine >= CHERNOBYL_LOOK.quietMs) this.say(text().chernobyl.melt, 2400);
  }

  /** Forjo un Brick para su guardia (CH-05): da un martillazo con chispas y lo dice. */
  forged(): void {
    if (this.gone) return;
    this.pulse(this.hammer, 360);
    const at = this.figure.point(this.figure.rig.pour);
    this.fx.sparkles(at.x, at.y, 8);
    this.fx.embers(at.x, at.y, 6);
    this.say(text().chernobyl.forge, 2200);
  }

  /** Se enfurecio (CH-06): un rugido de horno, un anillo al rojo y chispas por todas partes. */
  enraged(): void {
    if (this.gone) return;
    this.pulse(this.hammer, 520);
    this.pulse(this.kick, 420);
    const at = this.figure.point(this.figure.rig.heat[0]);
    this.fx.ring(at.x, at.y, this.cellWidth * 2.4, CHERNOBYL_LOOK.glow, this.figure.holder.depth + 0.5, 520);
    this.fx.glow(at.x, at.y, this.cellWidth * 2.6, CHERNOBYL_LOOK.glow, this.figure.holder.depth + 0.5, 600);
    this.fx.fire(at.x, at.y, 10);
    this.fx.embers(at.x, at.y, 14);
  }

  /**
   * Escupe metal fundido a `cell` (T-085, CH-11): se echa atras, el crisol destella y el pegote sale en curva hacia la casilla
   * (`throwMetal`). De vez en cuando lo dice: no en cada escupitajo.
   */
  spitMetal(cell: Cell): void {
    if (this.gone) return;
    const { rear } = CHERNOBYL_LOOK;
    this.scene.tweens.killTweensOf(this.rear);
    this.rear.v = 0;
    this.scene.tweens.add({ targets: this.rear, v: 1, duration: MOLTEN_SPIT_LOOK.windupMs, hold: rear.holdMs, yoyo: true, ease: 'Quad.Out' });
    this.scene.time.delayedCall(MOLTEN_SPIT_LOOK.windupMs, () => {
      if (this.gone || !this.figure.holder.active) return;
      this.pulse(this.kick, 240);
      const from = this.figure.point(this.figure.rig.pour);
      throwMetal(this.scene, this.fx, from, { x: this.shadow.x, y: this.shadow.y }, cell);
    });
    if (this.scene.time.now - this.lastLine >= CHERNOBYL_LOOK.quietMs) this.say(text().chernobyl.spit, 2200);
  }

  /** El metal que escupio fundio su casilla (CH-11): si se perdio algo, lo dice como al fundir. */
  spitLanded(lost: boolean): void {
    if (this.gone || !lost) return;
    this.say(text().chernobyl.melt, 2400);
  }

  /** Se puso al rojo vivo (T-085, CH-10): llamarada, humo y chispas, un anillo amarillo, un respingo y lo dice. */
  rushing(): void {
    if (this.gone) return;
    this.pulse(this.hammer, 480);
    this.pulse(this.kick, 380);
    const at = this.figure.point(this.figure.rig.heat[0]);
    const depth = this.figure.holder.depth + 0.5;
    this.fx.ring(at.x, at.y, this.cellWidth * 2.2, 0xffd15a, depth, 460);
    this.fx.glow(at.x, at.y, this.cellWidth * 2.4, 0xff4a1a, depth, 520);
    this.fx.fire(at.x, at.y, 8);
    this.fx.embers(at.x, at.y, 14);
    this.fx.sparkles(at.x, at.y - this.cellWidth * 0.3, 8);
    this.fx.smoke(this.shadow.x + this.cellWidth * 0.4, this.shadow.y - this.cellWidth * 0.2, 4);
    this.say(text().chernobyl.rush, 2200);
  }

  chomp(): void {}

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 220);
    this.flash();
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.pulse(this.kick, 300);
    this.flash();
    const at = this.figure.point(this.figure.rig.heat[0]);
    this.fx.embers(at.x, at.y, 6);
  }

  frosted(): void {
    this.pulse(this.hurt, 300);
    this.flash(0xd8f3ff, 160);
    const at = this.figure.point(this.figure.rig.heat[0]);
    this.fx.frost(at.x, at.y, 6);
    // El hielo sobre el metal al rojo: un soplo de vapor.
    this.fx.mist(at.x, at.y - this.cellWidth * 0.3, 4);
  }

  shoved(_fromX: number, _toX: number): void {
    this.frosted();
  }

  /**
   * Derrotado: "Me... enfrío...". Se le apaga el calor, se pone gris y se hunde humeando hasta desaparecer; el chorro se corta.
   */
  die(): void {
    this.say(text().chernobyl.die, 3000, true);
    this.stop();
    this.figure.setFace('hurt');
    this.figure.coolDown(900);
    const cooling = { v: 0 };
    const cold = Phaser.Display.Color.ValueToColor(CHERNOBYL_LOOK.cold);
    this.scene.tweens.add({
      targets: cooling,
      v: 1,
      duration: 900,
      onUpdate: () => {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xffffff), cold, 1, cooling.v);
        this.figure.tint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
      },
    });
    const holder = this.figure.holder;
    const puffs = this.scene.time.addEvent({ delay: 220, repeat: 6, callback: () => this.fx.smoke(holder.x, holder.y - this.cellWidth * 0.7, 2) });
    this.scene.tweens.add({
      targets: holder,
      scaleY: holder.scaleY * 0.3,
      alpha: 0,
      delay: 700,
      duration: 900,
      ease: 'Quad.In',
      onComplete: () => {
        puffs.remove();
        holder.destroy();
      },
    });
    this.fadeOut(this.shadow, 1500);
  }

  /** Salio del jardin por la izquierda: lo dice y se va andando. */
  escape(): void {
    this.say(text().chernobyl.escape, 2600, true);
    this.stop();
    const holder = this.figure.holder;
    this.scene.tweens.add({ targets: holder, x: holder.x - this.cellWidth * 1.4, alpha: 0, duration: 1400, ease: 'Quad.In', onComplete: () => holder.destroy() });
    this.fadeOut(this.shadow, 900);
  }

  /** Derrota del jugador (si sigue en pantalla): lo dice y da martillazos de gusto. */
  cheer(): void {
    this.say(text().chernobyl.cheer, 2600, true);
    this.stop();
    this.scene.tweens.add({ targets: this.hammer, v: { from: 0, to: 1 }, duration: 320, yoyo: true, repeat: -1 });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  contains(x: number, y: number): boolean {
    return !this.gone && this.figure.contains(x, y);
  }

  /** Dice una frase cualquiera en su bocadillo (la galeria y el catalogo). */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  /** Dice una frase en su bocadillo, con su voz (T-014). Con `force`, aunque ya no responda (al caer o al celebrar). */
  private say(line: string, lifeMs: number, force = false): void {
    if (this.gone && !force) return;
    this.lastLine = this.scene.time.now;
    if (this.voiced) sfx.play('chernobylTalk', panAt(this.boardX, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, CHERNOBYL_LOOK.bubble, lifeMs);
    const top = this.figure.point(this.figure.rig.bubble);
    this.bubble.follow(top.x, top.y);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.flame.setVisible(burning && !this.gone);
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    this.frost.setVisible(chilled && !this.gone);
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Tinte de reposo: azul frio si va lento (gana al quemado), oscuro si arde. */
  private applyRestingTint(): void {
    if (this.gone) return;
    if (this.chilled) this.figure.tint(CHERNOBYL_LOOK.chillTint);
    else if (this.burning) this.figure.tint(CHERNOBYL_LOOK.burnTint, Phaser.TintModes.ADD);
    else this.figure.tint(null);
  }

  private flash(color = 0xffffff, durationMs = 60): void {
    if (this.gone) return;
    this.flashTimer?.remove();
    this.figure.tint(color, Phaser.TintModes.FILL);
    this.flashTimer = this.scene.time.delayedCall(durationMs, () => {
      this.flashTimer = undefined;
      this.applyRestingTint();
    });
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private fadeOut(image: Phaser.GameObjects.Image, durationMs: number): void {
    this.scene.tweens.add({ targets: image, alpha: 0, duration: durationMs, onComplete: () => image.destroy() });
  }

  /** Deja de responder: corta el chorro, apaga la llama y la escarcha y quita el destello. */
  private stop(): void {
    this.gone = true;
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    for (const drop of this.drops) drop.destroy();
    this.meltHeat?.destroy();
    this.rushAura?.destroy();
    this.flame.setVisible(false);
    this.frost.setVisible(false);
  }
}
