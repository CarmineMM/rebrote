/**
 * Captura del lienzo para mirar la calidad (T-060): al acabar la medida, `freezeAndCapture` pausa la escena (sigue
 * pintandose, pero nada avanza) y lee el lienzo en PNG.
 */
import type * as Phaser from 'phaser';

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    let left = count;
    const tick = () => (left-- <= 0 ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });

/** El siguiente fotograma del lienzo, en PNG (data URL). */
export function snapshotPng(game: Phaser.Game): Promise<string> {
  return new Promise((resolve) => {
    game.renderer.snapshot((image) => {
      const img = image as HTMLImageElement;
      const done = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d')?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      if (img.complete) done();
      else img.onload = done;
    });
  });
}

/** Pausa `scene` y saca el lienzo. */
export async function freezeAndCapture(scene: Phaser.Scene): Promise<{ image: string }> {
  scene.sys.pause();
  await frames(3);
  return { image: await snapshotPng(scene.game) };
}
