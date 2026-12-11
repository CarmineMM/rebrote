/**
 * Monedas del tablero (`CoinDrops`, T-010, T-013): la del suelo que se recoge, la que vuela sola al saldo y su pista.
 *
 * Las monedas del tablero (T-010, T-013; T-059, antes en `BoardScene.ts`): la que queda en el suelo hasta que se toca o
 * caduca (`drop`), la que se cobra sola y vuela al saldo (`auto`), y donde esta cada una en la pagina para la pista de la
 * moneda de los tours (`coinDropped`, `coinGone`).
 *
 * Usa el reloj y los tweens de la escena, que la pausa congela. Lo cobrado lo suma la escena (`collect`).
 */
import * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { panAt } from '../../audio/voices';
import { BOARD, ECONOMY } from '../../config/balance';
import type { BoardPoint } from '../../core/board';
import { EventBus, GameEvents, type PagePoint } from '../../EventBus';
import type { Effects } from '../../view/effects';
import { DEPTH, VIEW, entityDepth, perspective } from '../../view/layout';
import type { QualityProfile } from '../../view/quality';
import { TEX } from '../../view/textures';
import { LOOK } from './look';

/** Lo que las monedas necesitan de la escena. */
export interface CoinHooks {
  /** Los efectos de la escena (se crean despues que las monedas). */
  fx(): Effects;
  /** Suma al saldo lo cobrado al tocar una moneda del suelo. */
  collect(amount: number): void;
  /** Un punto del mundo, en la pagina. */
  toPage(x: number, y: number): PagePoint;
}

export class CoinDrops {
  /** Monedas del suelo que ya se pueden recoger (T-013, pista de la moneda), por id: donde estan en el mundo y su tamano. */
  private readonly spots = new Map<number, { x: number; y: number; size: number }>();
  private seq = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly quality: QualityProfile,
    private readonly hooks: CoinHooks,
  ) {}

  /** La ventana cambio: las monedas del suelo estan en otro sitio de la pagina. */
  refit(): void {
    this.spots.forEach((_spot, id) => this.emit(id));
  }

  /**
   * Moneda en el suelo: se cobra (con el extra ya incluido en `amount`) solo si el jugador hace clic. Se queda donde
   * cae, pero se pinta por encima de enemigos y matas (T-010, `DEPTH.droppedCoins`) para que siempre se vea; su sombra
   * sigue en el suelo, tapada por lo que pase por encima.
   */
  drop(at: BoardPoint, amount: number): void {
    const cellWidth = perspective.cellWidthAt(at);
    const ground = perspective.toScreen(at);
    const size = cellWidth * LOOK.coinSize;
    const hover = cellWidth * LOOK.coinHover;
    const landX = ground.x + Phaser.Math.FloatBetween(-0.25, 0.25) * cellWidth;
    const restY = ground.y - hover;
    // Entre monedas, la de delante (mas abajo en pantalla) tapa a la de atras.
    const depth = DEPTH.droppedCoins + ground.y / VIEW.height;

    const shadow = this.scene.add
      .image(landX, ground.y, TEX.shadow)
      .setDisplaySize(size * 1.2, size * 0.38)
      .setAlpha(0)
      .setDepth(entityDepth(ground.y) - 0.5);
    const glow = this.scene.add
      .image(landX, restY, TEX.glow)
      .setDisplaySize(size * 2.4, size * 2.4)
      .setTint(0xffe27a)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setVisible(this.quality.glows)
      .setDepth(depth - 0.002);
    const coin = this.scene.add.image(ground.x, restY, TEX.coin).setDisplaySize(size, size).setDepth(depth);
    const label = this.scene.add
      .text(landX, restY - size * 0.95, `+${amount}`, this.hooks.fx().textStyle({ fontSize: Math.round(size * 0.5) }))
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(depth + 0.001);
    // La moneda gira estrechandose; el clic lo recibe una zona fija y algo mas grande para que sea facil acertar.
    const hit = this.scene.add.zone(landX, restY, size * 1.6, size * 1.6).setDepth(depth + 0.002);
    const parts = [shadow, glow, coin, label, hit];
    const coinScale = coin.scaleX;
    const id = ++this.seq;

    let collected = false;
    const startIdle = () => {
      if (collected) return;
      hit.setInteractive({ useHandCursor: true });
      // Ya se puede recoger: React la senala si toca la pista de la moneda (T-013).
      this.spots.set(id, { x: landX, y: restY, size });
      this.emit(id);
      this.scene.tweens.add({ targets: [shadow, label], alpha: 1, duration: 200 });
      this.scene.tweens.add({ targets: glow, alpha: { from: 0.25, to: 0.7 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.scene.tweens.add({ targets: [coin, glow, hit], y: restY - cellWidth * 0.06, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.scene.tweens.add({ targets: label, y: label.y - cellWidth * 0.06, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.scene.tweens.add({ targets: coin, scaleX: coinScale * 0.2, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };

    // Sale despedida del enemigo, cae y rebota.
    this.scene.tweens.add({ targets: coin, x: landX, duration: 700 });
    this.scene.tweens.add({
      targets: coin,
      y: restY - cellWidth * 0.7,
      duration: 260,
      ease: 'Quad.Out',
      onComplete: () => this.scene.tweens.add({ targets: coin, y: restY, duration: 440, ease: 'Bounce.Out', onComplete: startIdle }),
    });

    const blink = this.scene.time.delayedCall(ECONOMY.dropLifetimeMs * LOOK.coinBlinkFrom, () => {
      this.scene.tweens.add({ targets: [coin, label], alpha: 0.3, duration: 150, yoyo: true, repeat: -1 });
    });
    const expire = this.scene.time.delayedCall(ECONOMY.dropLifetimeMs, () => {
      collected = true;
      this.gone(id, false);
      hit.disableInteractive();
      this.scene.tweens.killTweensOf(parts);
      this.scene.tweens.add({
        targets: parts,
        alpha: 0,
        scaleY: 0,
        duration: 260,
        ease: 'Back.In',
        onComplete: () => parts.forEach((part) => part.destroy()),
      });
    });

    hit.once(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
      if (collected) return;
      collected = true;
      this.gone(id, true);
      blink.remove();
      expire.remove();
      this.scene.tweens.killTweensOf(parts);
      [shadow, glow, label, hit].forEach((part) => part.destroy());
      coin.setScale(coinScale);
      this.hooks.collect(amount);
      sfx.play('coin', panAt(at.x, BOARD.columns));
      this.hooks.fx().floatText(`+${amount}`, coin.x, coin.y - size);
      this.hooks.fx().sparkles(coin.x, coin.y, 14);
      this.flyToBalance(coin, coinScale);
    });
  }

  /** Moneda que se cobra sola: aparece, brilla y vuela al marcador. */
  auto(at: BoardPoint): void {
    const cellWidth = perspective.cellWidthAt(at);
    const ground = perspective.toScreen(at);
    const coin = this.scene.add
      .image(ground.x, ground.y - cellWidth * LOOK.coinHover, TEX.coin)
      .setDepth(DEPTH.floatText - 2)
      .setScale(0);
    const scale = (cellWidth * LOOK.coinSize) / coin.width;
    this.hooks.fx().sparkles(coin.x, coin.y, 8);
    this.scene.tweens.add({
      targets: coin,
      scale,
      y: coin.y - cellWidth * 0.25,
      duration: 260,
      ease: 'Back.Out',
      onComplete: () => this.flyToBalance(coin, scale),
    });
  }

  private flyToBalance(coin: Phaser.GameObjects.Image, scale: number): void {
    coin.setDepth(DEPTH.floatText - 2);
    // El saldo esta en la esquina de la pantalla, que depende de la proporcion de la ventana.
    const view = this.scene.cameras.main.worldView;
    this.scene.tweens.add({
      targets: coin,
      x: view.right - LOOK.coinTargetFromCorner.x,
      y: view.top + LOOK.coinTargetFromCorner.y,
      scale: scale * 0.6,
      angle: 200,
      duration: 650,
      ease: 'Cubic.In',
      onComplete: () => coin.destroy(),
    });
  }

  /** Avisa a React de donde esta una moneda del suelo que ya se puede recoger (T-013). */
  private emit(id: number): void {
    const spot = this.spots.get(id);
    if (!spot) return;
    const at = this.hooks.toPage(spot.x, spot.y);
    const edge = this.hooks.toPage(spot.x + spot.size, spot.y);
    EventBus.emit(GameEvents.coinDropped, { id, at, size: Math.abs(edge.pageX - at.pageX) });
  }

  /** La moneda del suelo se recogio o se perdio. */
  private gone(id: number, collected: boolean): void {
    if (this.spots.delete(id)) EventBus.emit(GameEvents.coinGone, { id, collected });
  }
}
