/**
 * Compila en la carga los shaders del lote de imagenes de Phaser para cada numero de texturas (T-060, C2). Phaser pide a la
 * GPU un shader hecho a la medida de las texturas que lleva cada lote (de 1 al tope del aparato) y lo compila la primera
 * vez que sale ese numero: a mitad de partida, eso paraba el juego de 10 a 90 ms en una grafica integrada. Son los mismos
 * shaders, antes: el dibujo no cambia.
 */
import * as Phaser from 'phaser';

/** Lo que se usa del nodo de lotes de Phaser (`BatchHandlerQuad`): no esta en sus tipos publicos. */
interface QuadBatch {
  maxTexturesPerBatch: number;
  finalizeTextureCount(count: number): void;
  programManager: { getCurrentProgramSuite(): unknown };
}

/** Deja compiladas todas las variantes; despues de la primera vez no cuesta nada (Phaser las guarda). */
export function warmBatchShaders(game: Phaser.Game): void {
  const renderer = game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
  const batch = renderer.renderNodes.getNode('BatchHandlerQuad') as unknown as QuadBatch | null;
  if (!batch) return;
  // Cada lote vuelve a elegir su variante al pintarse (`finalizeTextureCount`): no hace falta dejarla como estaba.
  for (let count = 1; count <= batch.maxTexturesPerBatch; count++) {
    batch.finalizeTextureCount(count);
    batch.programManager.getCurrentProgramSuite();
  }
}
