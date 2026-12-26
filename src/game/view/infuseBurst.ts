/**
 * El fogonazo de infundir un elemento (T-004; T-111, antes en `plantView.ts`): llamas, escarcha o astillas que suben por la pieza, su anillo y
 * el rotulo ("¡Fuego!"). El mismo para la disparadora y para el Tirachinas. Tambien los colores de cada variante (`VARIANT_FX`).
 */
import type { ElementType } from '../core/plants';
import { text } from '../../i18n';
import type { Effects } from './effects';
import type { ScreenPoint } from './perspective';
import { shooterVariant, type ShooterVariant } from './textures';

/** Colores de los efectos de cada variante: fogonazo del canon y destellos al fusionarse o infundirse. */
export const VARIANT_FX: Record<ShooterVariant, { muzzle: number; muzzleGlow: number; burst: number; burstGlow: number }> = {
  normal: { muzzle: 0xd6ff96, muzzleGlow: 0xc8ff8a, burst: 0xc8ff8a, burstGlow: 0xd6ff96 },
  fire: { muzzle: 0xffc46b, muzzleGlow: 0xff9a3d, burst: 0xffa04d, burstGlow: 0xffd27a },
  ice: { muzzle: 0xc8f0ff, muzzleGlow: 0x8fd8ff, burst: 0x8fd8ff, burstGlow: 0xd8f6ff },
  // Escudo (T-024): dispara como una normal (fogonazo lima) y destella en ambar de corteza al fusionarse o infundirse.
  shield: { muzzle: 0xd6ff96, muzzleGlow: 0xc8ff8a, burst: 0xf0c27a, burstGlow: 0xffe3b0 },
};

/** Colores del texto que salta al infundir cada elemento. El texto ("¡Fuego!"), en `board.infused` de `src/i18n/`. */
const INFUSED_TEXT: Record<ElementType, { color: string; stroke: string }> = {
  fire: { color: '#ffe3a0', stroke: '#8a2410' },
  ice: { color: '#e6f7ff', stroke: '#1f5a8a' },
  shield: { color: '#ffeccb', stroke: '#4a2c12' },
};

/** Suelta el fogonazo de `element` sobre lo que pisa en `base` (pantalla), en una casilla de ancho `w` y a la profundidad `depth`. */
export function infuseBurst(fx: Effects, element: ElementType, base: ScreenPoint, w: number, depth: number): void {
  const middle = { x: base.x, y: base.y - w * 0.5 };
  const colors = VARIANT_FX[shooterVariant(element)];
  if (element === 'fire') {
    fx.fire(base.x, base.y - w * 0.1, 14);
    fx.fire(middle.x, middle.y, 8);
    fx.embers(middle.x, middle.y, 12);
  } else if (element === 'ice') {
    fx.frost(base.x, base.y - w * 0.1, 12);
    fx.frost(middle.x, middle.y, 8);
    fx.mist(base.x, base.y - w * 0.2, 6);
    fx.sparkles(middle.x, middle.y, 8);
  } else {
    fx.bark(base.x, base.y - w * 0.1, 10);
    fx.bark(middle.x, middle.y, 6);
    fx.leaves(middle.x, middle.y, 6);
    fx.groundRing(base.x, base.y, w * 1.05, w * 0.34, colors.burst, depth - 0.4, 480, 0.9);
  }
  fx.ring(middle.x, middle.y, w * 1.3, colors.burst, depth + 0.7, 460, 0.9);
  fx.glow(middle.x, middle.y, w * 1.5, colors.burstGlow, depth + 0.7, 460);
  fx.floatText(text().board.infused[element], base.x, base.y - w * 1.05, INFUSED_TEXT[element]);
}
