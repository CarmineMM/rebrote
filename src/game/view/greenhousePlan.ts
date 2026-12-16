/**
 * El plano del Invernadero en la escena (T-074, IV-03): monta sobre el refugio de noche los muebles de cada sitio, los
 * bustos de Patty y Ada, sus tarros, la lata del vivero y la ballesta, y hace el viaje de la camara al ir a un sitio.
 *
 * Por capas: la estanteria, el tablero de Ada, la litera y la mesa de investigacion (T-083); los bustos (respiran y
 * parpadean); los tarros con su luz, la disparadora del vivero, la de la mesa y la ballesta; y delante la mesa, la maceta,
 * el banco y las cajas. Antes de vencer a Melissa (IV-02), en lugar del Taller, el Refugio y la mesa, el almacen. React pone encima los rotulos de cada sitio y su panel.
 *
 * Ir a un sitio (`visit`): la camara se acerca a el (`GREENHOUSE.visit`) mientras la sala se oscurece un poco y el busto de
 * quien lo lleva se aparta (React lo saca de cuerpo entero junto al panel); volver lo deshace. Sin movimiento (el jugador
 * lo pidio), solo se oscurece. Niveles graficos (ADR-0006): la luz de los tarros late solo con `glows`.
 */
import * as Phaser from 'phaser';
import type { Upgrades } from '../core/workshop';
import { CAST } from './characters/cast';
import { PORTRAIT_SIZE } from './characters/design';
import { GREENHOUSE, GREENHOUSE_PIECES, type Box, type GreenhousePieceId, type GreenhouseSite, paintJar, visitFocus } from './greenhouseArt';
import { WORLD, type ViewRect } from './layout';
import { nurseryPortrait, workshopPortrait } from './portrait';
import type { QualityProfile } from './quality';
import { TEX, artInvOf, paintArt } from './textures';

const KEY = {
  piece: (id: GreenhousePieceId) => `scene-gh-${id}`,
  jar: 'scene-gh-jar',
  bust: (who: 'patty' | 'ada', blink: boolean) => `scene-gh-bust-${who}${blink ? '-blink' : ''}`,
} as const;

/** Ritmos del plano. */
const LOOK = {
  /**
   * El viaje de la camara al ir a un sitio y al volver. La curva va como funcion: los efectos de la camara no entienden los
   * nombres que entienden los tweens ('Cubic.InOut'), y con uno que no conocen el bucle del juego se rompe.
   */
  travelMs: 750,
  travelEase: Phaser.Math.Easing.Cubic.InOut,
  /** Lo que se oscurece la sala al llegar, su color y cuando empieza (fraccion del viaje). */
  dim: 0.38,
  dimColor: 0x0b0614,
  dimFrom: 0.4,
  /** El busto de quien lleva el sitio se aparta y vuelve. */
  bustFadeMs: 300,
  breathe: 1.015,
  breatheMs: 1700,
  blinkEveryMs: 3600,
  blinkMs: 140,
  /** La luz de cada tarro: su tamano, cuanto se ve y cuanto late; y el halo de fuera (solo con `glows`). */
  jarGlowSize: 64,
  jarGlow: [0.6, 0.95],
  jarGlowMs: 1400,
  jarHaloSize: 130,
  jarHalo: 0.22,
} as const;

/** Fotos que se estan cargando como textura (el gestor de texturas es del juego, no de la escena). */
const loading = new Set<string>();

/** Lo pintado del mundo: la camara nunca ensena lo de fuera. */
const WORLD_BOX: Box = { x: WORLD.left, y: WORLD.top, w: WORLD.width, h: WORLD.height };

/** Quien lleva cada sitio y esta en el plano como busto (Boxer solo sale en el panel). La mesa la llevan las dos (T-083). */
const BUST_OF: Partial<Record<GreenhouseSite, readonly ('patty' | 'ada')[]>> = { lab: ['patty'], workshop: ['ada'], research: ['patty', 'ada'] };

export interface GreenhousePlanView {
  /** Va a `site` (con el viaje de la camara si `motion`) o vuelve al plano con null. */
  visit(site: GreenhouseSite | null, motion: boolean): void;
  /** Tras cambiar la ventana (`home`, el encuadre del plano): si esta en un sitio, la camara vuelve a el sin viaje. */
  fit(home: ViewRect): void;
  /** La disparadora del vivero y la ballesta del banco, con el nivel base y las mejoras de ahora. */
  refresh(baseLevel: number, upgrades: Upgrades): void;
}

/** Pinta las texturas del plano la primera vez (se quedan en el juego, como las del refugio). */
function registerPlanTextures(scene: Phaser.Scene): void {
  for (const [id, piece] of Object.entries(GREENHOUSE_PIECES) as [GreenhousePieceId, (typeof GREENHOUSE_PIECES)[GreenhousePieceId]][]) {
    paintArt(scene, KEY.piece(id), piece.box.w, piece.box.h, (ctx) => {
      ctx.translate(-piece.box.x, -piece.box.y);
      piece.paint(ctx);
    });
  }
  paintArt(scene, KEY.jar, 56, 90, paintJar);
  for (const who of ['patty', 'ada'] as const) {
    const { w, h } = GREENHOUSE.busts[who];
    for (const blink of [false, true]) {
      paintArt(scene, KEY.bust(who, blink), w, h, (ctx) => {
        ctx.scale(w / PORTRAIT_SIZE.width, h / PORTRAIT_SIZE.height);
        CAST[who].paint(ctx, { expression: 'normal', blink, open: false });
      });
    }
  }
}

/** Monta el plano en la escena del Invernadero. `workshopOpen`: Melissa vencida (el Taller y el Refugio estan). */
export function createGreenhousePlan(scene: Phaser.Scene, quality: QualityProfile, workshopOpen: boolean): GreenhousePlanView {
  registerPlanTextures(scene);
  let alive = true;
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (alive = false));
  const piece = (id: GreenhousePieceId) => {
    const { box } = GREENHOUSE_PIECES[id];
    return scene.add.image(box.x, box.y, KEY.piece(id)).setOrigin(0).setScale(artInvOf(KEY.piece(id)));
  };

  // Detras: lo de la pared.
  piece('shelf');
  if (workshopOpen) {
    piece('pegboard');
    piece('refugeCorner');
    piece('researchDesk');
  } else piece('storage');

  // Los bustos de quien lleva cada sitio.
  const busts: Partial<Record<'patty' | 'ada', Phaser.GameObjects.Image>> = {};
  for (const who of workshopOpen ? (['patty', 'ada'] as const) : (['patty'] as const)) busts[who] = addBust(scene, who);

  // Los tarros de Patty con su luz de color, la disparadora del vivero y la ballesta.
  GREENHOUSE.jars.forEach((jar, i) => addJar(scene, quality, jar.x, jar.color, i));
  const nursery = photoSlot(scene, GREENHOUSE.nursery);
  const crossbow = workshopOpen ? photoSlot(scene, GREENHOUSE.crossbow) : null;
  const researchShooter = workshopOpen ? photoSlot(scene, GREENHOUSE.researchShooter) : null;
  if (workshopOpen) piece('researchPot');

  // Delante: la mesa, el banco y las cajas del Refugio.
  piece('labTable');
  if (workshopOpen) {
    piece('bench');
    piece('refugeSupplies');
  }

  const dim = scene.add.rectangle(WORLD_BOX.x, WORLD_BOX.y, WORLD_BOX.w, WORLD_BOX.h, LOOK.dimColor).setOrigin(0).setAlpha(0).setDepth(10);
  const camera = scene.cameras.main;
  let home: ViewRect | null = null;
  let at: GreenhouseSite | null = null;
  /** La camara esta en el sitio: viajo hasta el. Sin movimiento (`motion` falso) se queda en el plano. */
  let close = false;

  /** Donde mira la camara en `site` (o en el plano, con null), y con cuanto zoom. */
  const shot = (site: GreenhouseSite | null, view: ViewRect) => {
    if (!site) return { x: view.x + view.width / 2, y: view.y + view.height / 2, zoom: quality.renderScale };
    const { zoom } = GREENHOUSE.visit;
    return { ...visitFocus(site, view.width / zoom, view.height / zoom, WORLD_BOX), zoom: quality.renderScale * zoom };
  };
  /** Pone la camara en `target` sin viaje, cortando el que hubiera a medias. */
  const frame = (target: ReturnType<typeof shot>) => {
    camera.panEffect.reset();
    camera.zoomEffect.reset();
    camera.setZoom(target.zoom).centerOn(target.x, target.y);
  };

  return {
    visit(site, motion) {
      if (!home || site === at) return;
      at = site;
      for (const [who, bust] of Object.entries(busts) as ['patty' | 'ada', Phaser.GameObjects.Image][]) {
        const away = site !== null && (BUST_OF[site]?.includes(who) ?? false);
        scene.tweens.add({ targets: bust, alpha: away ? 0 : 1, duration: LOOK.bustFadeMs, delay: away ? LOOK.bustFadeMs : LOOK.travelMs * 0.5 });
      }
      scene.tweens.killTweensOf(dim);
      scene.tweens.add({ targets: dim, alpha: site ? LOOK.dim : 0, duration: LOOK.travelMs * (1 - LOOK.dimFrom), delay: site && motion ? LOOK.travelMs * LOOK.dimFrom : 0 });
      const wasClose = close;
      close = site !== null && motion;
      const target = shot(close ? site : null, home);
      if (!motion) return void (wasClose && frame(target));
      camera.pan(target.x, target.y, LOOK.travelMs, LOOK.travelEase, true);
      camera.zoomTo(target.zoom, LOOK.travelMs, LOOK.travelEase, true);
    },
    fit(view) {
      home = view;
      // Sin viaje: la ventana cambio con el sitio abierto (girar el movil, salir de pantalla completa).
      if (close) frame(shot(at, view));
    },
    refresh(baseLevel, upgrades) {
      if (!alive) return;
      nursery.show(`scene-gh-nursery-${baseLevel}`, () => nurseryPortrait(scene, baseLevel));
      crossbow?.show(`scene-gh-crossbow-${JSON.stringify(upgrades)}`, () => workshopPortrait(scene, upgrades));
      researchShooter?.show('scene-gh-nursery-1', () => nurseryPortrait(scene, 1));
    },
  };
}

/** El busto de Patty o de Ada tras su mesa: respira y parpadea cada pocos segundos. */
function addBust(scene: Phaser.Scene, who: 'patty' | 'ada'): Phaser.GameObjects.Image {
  const { x, y, w, h } = GREENHOUSE.busts[who];
  const key = KEY.bust(who, false);
  const scale = artInvOf(key);
  const bust = scene.add
    .image(x + w / 2, y + h, key)
    .setOrigin(0.5, 1)
    .setScale(scale);
  scene.tweens.add({ targets: bust, scaleY: scale * LOOK.breathe, duration: LOOK.breatheMs, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: who === 'ada' ? 600 : 0 });
  scene.time.addEvent({
    delay: LOOK.blinkEveryMs + (who === 'ada' ? 700 : 0),
    loop: true,
    callback: () => {
      bust.setTexture(KEY.bust(who, true));
      scene.time.delayedCall(LOOK.blinkMs, () => bust.setTexture(key));
    },
  });
  return bust;
}

/**
 * Un tarro de Patty sobre la mesa, con una luz de su color dentro, como una luciernaga. Con `glows`, la luz late y echa un
 * halo suave alrededor.
 */
function addJar(scene: Phaser.Scene, quality: QualityProfile, x: number, color: number, i: number): void {
  const [low, high] = LOOK.jarGlow;
  const center = { x: x + 28, y: 646 };
  if (quality.glows) {
    scene.add
      .image(center.x, center.y, TEX.glow)
      .setDisplaySize(LOOK.jarHaloSize, LOOK.jarHaloSize)
      .setTint(color)
      .setAlpha(LOOK.jarHalo)
      .setBlendMode(Phaser.BlendModes.ADD);
  }
  const glow = scene.add
    .image(center.x, center.y, TEX.glow)
    .setDisplaySize(LOOK.jarGlowSize, LOOK.jarGlowSize)
    .setTint(color)
    .setAlpha(quality.glows ? low : high);
  if (quality.glows) scene.tweens.add({ targets: glow, alpha: high, duration: LOOK.jarGlowMs, delay: i * 470, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  scene.add.image(x, 598, KEY.jar).setOrigin(0).setScale(artInvOf(KEY.jar));
}

/**
 * Un hueco para una foto que compone el juego (la disparadora del vivero, la ballesta): la misma imagen que React ensena en
 * el panel, cargada como textura. Se compone solo si aun no esta; hasta que carga, vacio, y al cambiar, la nueva sustituye
 * a la anterior.
 */
function photoSlot(scene: Phaser.Scene, box: Box): { show: (key: string, compose: () => string) => void } {
  const image = scene.add.image(box.x, box.y, TEX.pixel).setOrigin(0).setVisible(false);
  let wanted = '';
  const put = (key: string) => {
    if (key !== wanted || !image.scene) return;
    image.setTexture(key).setDisplaySize(box.w, box.h).setVisible(true);
  };
  return {
    show(key, compose) {
      wanted = key;
      if (scene.textures.exists(key)) return put(key);
      scene.textures.once(`${Phaser.Textures.Events.ADD_KEY}${key}`, () => {
        loading.delete(key);
        put(key);
      });
      // La misma foto pedida dos veces mientras carga se carga una sola.
      if (loading.has(key)) return;
      const url = compose();
      if (!url) return;
      loading.add(key);
      scene.textures.addBase64(key, url);
    },
  };
}
