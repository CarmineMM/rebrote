/**
 * Inmunidad a efectos (T-088): lo que el fuego y el hielo no les hacen a los enemigos de un brote. Un brote dice a que son
 * inmunes en su guion (`immuneTo` en `OUTBREAKS`), con una lista de efectos; hoy, solo el 8, a la ralentizacion (IE-01: todos,
 * desde la ronda 1). Lo inmune no quita el dano: solo lo que deja encima.
 *
 * `applyEffect` es el unico sitio por el que un efecto llega a un enemigo, venga de una semilla o de una mina. La primera vez que
 * un enemigo resiste cada efecto lo apunta (`Enemy.resisted`) y lo cuenta (`resisted`), para que la vista lo ensene una sola vez
 * por enemigo (IE-04). `immunitiesOf` lo pregunta a la partida y no al brote, para que un jefe pueda quitarla un rato: Code Red, con la
 * marea baja (T-089).
 */
import type { CombatEvent } from './combatEvents';
import type { Enemy } from './combat';
import { refreshBurn, refreshSlow, type BulletEffect } from './infusion';
import type { MatchState } from './match';
import { outbreakScript } from './outbreaks';
import type { MineElement } from './plants';
import type { RoundState } from './rounds';
import { isLowTide } from './tide';

/** Lo que un elemento deja encima de un enemigo: la quemadura (fuego) o la ralentizacion (hielo). */
export type StatusEffect = 'burn' | 'slow';

const STATUS_OF: Record<MineElement, StatusEffect> = { fire: 'burn', ice: 'slow' };

/** Es el nombre de un efecto (una partida guardada puede traer otra cosa). */
export function isStatusEffect(value: unknown): value is StatusEffect {
  return value === 'burn' || value === 'slow';
}

/**
 * A que son inmunes ahora los enemigos de la partida. Solo mira su brote: tener vencido el 8 no cambia los anteriores (regla 15). Con
 * la marea de Code Red baja (T-089, CE-03), a nada: ni las tropas ni el. Sin `round`, lo que dice el brote.
 */
export function immunitiesOf(match: Pick<MatchState, 'outbreak'> & { readonly round?: Pick<RoundState, 'tide'> }): readonly StatusEffect[] {
  if (isLowTide(match.round?.tide)) return [];
  return outbreakScript(match.outbreak).immuneTo ?? [];
}

type Target = { -readonly [K in keyof Pick<Enemy, 'id' | 'lane' | 'x' | 'hp' | 'burn' | 'slow' | 'resisted'>]: Enemy[K] };

/**
 * Deja en `enemy` lo que trae `effect` (null, nada), salvo que sea inmune. `slowStacks`, en cuantas partes llega el hielo: una
 * semilla suma una (`ICE.bulletSlowStacks`) y una mina llega de golpe (1). Al que cae con ese mismo golpe no se le cuenta.
 */
export function applyEffect(enemy: Target, effect: BulletEffect | null, slowStacks: number, immuneTo: readonly StatusEffect[], events: CombatEvent[]): void {
  if (!effect) return;
  const status = STATUS_OF[effect.element];
  if (immuneTo.includes(status)) {
    if (enemy.hp <= 0 || enemy.resisted.includes(status)) return;
    enemy.resisted = [...enemy.resisted, status];
    events.push({ type: 'resisted', enemyId: enemy.id, effect: status, at: { x: enemy.x, y: enemy.lane + 0.5 } });
  } else if (effect.element === 'fire') enemy.burn = refreshBurn(enemy.burn, effect.burn);
  else enemy.slow = refreshSlow(enemy.slow, effect.slow, slowStacks);
}
