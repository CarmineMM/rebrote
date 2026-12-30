/**
 * ¿Pasa el bocadillo de un jefe por detras de su barra de vida? `bubbleBehind`, la regla, sin React ni DOM y con test; mide `useBehindBubble`.
 */
import type { PageRect } from '../game/EventBus';

/** Lo que tienen que pisarse, en pixeles, para que cuente: rozarse no estorba. */
const TOUCH = 2;

export function bubbleBehind(bubble: PageRect | null, bar: PageRect): boolean {
  if (!bubble) return false;
  const wide = Math.min(bubble.right, bar.right) - Math.max(bubble.left, bar.left);
  const tall = Math.min(bubble.bottom, bar.bottom) - Math.max(bubble.top, bar.top);
  return wide > TOUCH && tall > TOUCH;
}
