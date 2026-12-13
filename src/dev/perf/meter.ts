/**
 * Medidor de fotogramas de la prueba de rendimiento (T-060). Se engancha al bucle del juego de Phaser y, mientras graba,
 * apunta en tiempo real (`performance.now()`, no el reloj del juego, ADR-0006) lo que dura cada fotograma, el JavaScript
 * del juego en el y sus llamadas de dibujo, y cuenta las texturas subidas a la GPU y los shaders compilados. Al parar
 * devuelve las cuentas de `stats.ts` con los objetos y tweens vivos de la escena.
 */
import * as Phaser from 'phaser';
import { frameStats, type SceneStats } from './stats';

type Gl = WebGLRenderingContext & WebGL2RenderingContext;

/** Cuenta las llamadas a `method` de `gl` en `bump` (se envuelve el metodo del propio contexto, no el prototipo). */
function wrapGl(gl: Gl, method: keyof Gl, bump: () => void): void {
  const original = gl[method] as unknown as ((...args: unknown[]) => unknown) | undefined;
  if (typeof original !== 'function') return;
  (gl as unknown as Record<string, unknown>)[method as string] = function wrapped(this: unknown, ...args: unknown[]) {
    bump();
    return original.apply(gl, args);
  };
}

/** Objetos de la escena, con los que van dentro de contenedores y capas. */
export function countObjects(list: readonly Phaser.GameObjects.GameObject[]): number {
  let count = 0;
  for (const object of list) {
    count++;
    const children = (object as { list?: Phaser.GameObjects.GameObject[] }).list;
    if (Array.isArray(children)) count += countObjects(children);
  }
  return count;
}

/**
 * Cuanto se rellena: la suma del area en pantalla de lo que se pinta (visible, con alfa), entre el area de la camara. Es una
 * estimacion por cajas (no sabe de pixeles transparentes dentro de cada imagen), y lo que mas area pinta, por textura.
 */
export function fillEstimate(scene: Phaser.Scene): { fill: number; top: Array<[string, number]> } {
  const camera = scene.cameras.main;
  const view = camera.worldView;
  const screen = view.width * view.height;
  const byKey = new Map<string, number>();
  let total = 0;
  const visit = (list: readonly Phaser.GameObjects.GameObject[]) => {
    for (const object of list) {
      const shown = object as Phaser.GameObjects.GameObject & { visible?: boolean; alpha?: number; getBounds?: () => Phaser.Geom.Rectangle; texture?: { key: string }; list?: Phaser.GameObjects.GameObject[] };
      if (shown.visible === false || shown.alpha === 0) continue;
      if (Array.isArray(shown.list)) {
        visit(shown.list);
        continue;
      }
      if (!shown.getBounds) continue;
      const bounds = shown.getBounds();
      const w = Math.max(0, Math.min(bounds.right, view.right) - Math.max(bounds.left, view.left));
      const h = Math.max(0, Math.min(bounds.bottom, view.bottom) - Math.max(bounds.top, view.top));
      const area = w * h;
      if (area <= 0) continue;
      total += area;
      const key = shown.texture?.key ?? object.type;
      byKey.set(key, (byKey.get(key) ?? 0) + area);
    }
  };
  visit(scene.sys.displayList.list);
  const top = [...byKey.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([key, area]): [string, number] => [key, Math.round((area / screen) * 100) / 100]);
  return { fill: Math.round((total / screen) * 100) / 100, top };
}

export class FrameMeter {
  private frameMs: number[] = [];
  private jsMs: number[] = [];
  private drawCalls: number[] = [];
  private last = 0;
  private stepStart = 0;
  private draws = 0;
  private uploads = 0;
  private shaders = 0;
  private recording = false;

  constructor(private readonly game: Phaser.Game) {
    const renderer = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
    const gl = renderer.gl as Gl | undefined;
    if (gl) {
      for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'] as const) wrapGl(gl, method, () => this.draws++);
      for (const method of ['texImage2D', 'texSubImage2D'] as const) wrapGl(gl, method, () => this.recording && this.uploads++);
      wrapGl(gl, 'compileShader', () => this.recording && this.shaders++);
    }
    game.events.on(Phaser.Core.Events.PRE_STEP, this.preStep, this);
    game.events.on(Phaser.Core.Events.POST_RENDER, this.postRender, this);
  }

  private preStep(): void {
    const now = performance.now();
    // Con la pestana oculta el juego no pinta: esos huecos no son fotogramas lentos.
    if (this.recording && this.last > 0 && !document.hidden) this.frameMs.push(now - this.last);
    this.last = document.hidden ? 0 : now;
    this.stepStart = now;
    this.draws = 0;
  }

  private postRender(): void {
    if (!this.recording) return;
    this.jsMs.push(performance.now() - this.stepStart);
    this.drawCalls.push(this.draws);
  }

  start(): void {
    this.frameMs = [];
    this.jsMs = [];
    this.drawCalls = [];
    this.uploads = 0;
    this.shaders = 0;
    this.last = 0;
    this.recording = true;
  }

  /** Deja de grabar y da las cuentas, con lo vivo en `scene` en este momento. */
  stop(scene: Phaser.Scene): SceneStats {
    this.recording = false;
    return frameStats({
      frameMs: this.frameMs,
      jsMs: this.jsMs,
      drawCalls: this.drawCalls,
      objects: countObjects(scene.sys.displayList.list),
      tweens: scene.tweens.getTweens().length,
      uploads: this.uploads,
      shaders: this.shaders,
      fill: fillEstimate(scene).fill,
    });
  }

  destroy(): void {
    this.game.events.off(Phaser.Core.Events.PRE_STEP, this.preStep, this);
    this.game.events.off(Phaser.Core.Events.POST_RENDER, this.postRender, this);
  }
}
