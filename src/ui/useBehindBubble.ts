/**
 * Dice si una pieza del HUD esta tapando el bocadillo de un jefe (`useBehindBubble`): su barra de vida se aclara mientras dura.
 *
 * El bocadillo lo pinta Phaser en el lienzo y la barra es HTML, siempre por encima: ningun `z-index` los cruza. En una pantalla pequena se
 * tapaban. La regla es de `bossBubbleOverlap.ts`; el aspecto, de `.boss-bar.is-behind`. Los botones no cambian.
 */
import { useEffect, useState, type RefObject } from 'react';
import { EventBus, GameEvents, type PageRect } from '../game/EventBus';
import { bubbleBehind } from './bossBubbleOverlap';

export function useBehindBubble(ref: RefObject<HTMLElement | null>): boolean {
  const [behind, setBehind] = useState(false);
  useEffect(() => {
    const onBubble = (bubble: PageRect | null) => setBehind(ref.current !== null && bubbleBehind(bubble, ref.current.getBoundingClientRect()));
    EventBus.on(GameEvents.bossBubble, onBubble);
    return () => {
      EventBus.off(GameEvents.bossBubble, onBubble);
    };
  }, [ref]);
  return behind;
}
