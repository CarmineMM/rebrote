/**
 * Dormir lo que dispara (T-110): el disparo de Blaster (`roofFight.ts`) duerme lo que dispara (disparadora, ballesta o Tirachinas) lo que diga `napLength`. Dormida ni
 * dispara ni recarga; por lo demas esta como siempre: se la puede morder, arrancar, mejorar y mover. En el codigo es `nap`: `isAsleep` es
 * otra cosa, el jefe que espera en el tablero (`sleepers.ts`).
 *
 * Su tiempo solo corre durante el ataque, y al empezar la ronda siguiente esta despierta (`wakeAll`, `stepRound`). La despiertan antes
 * fusionarla, infundirla, recolocarla y subirla de nivel (BL-07, Carmine, 26 dic 2026): `awake`, en `match.ts` y `powers.ts`. El impulso de
 * recolocar y A toda marcha se siguen gastando mientras duerme.
 */
import { BLASTER } from '../config/balance';
import { isFiringPiece, type FiringPiece } from './gadgets';
import type { MatchState, Sown } from './match';

/** Lo que se puede dormir: lo que dispara. */
export interface Nappable {
  /** Lo que le queda dormida, en milisegundos de ataque. Sin ello, despierta. */
  readonly napMs?: number;
}

/** ¿Se puede dormir? Solo lo que dispara: una disparadora o un artilugio. */
export function canNap(sown: Sown | null | undefined): sown is FiringPiece {
  return isFiringPiece(sown);
}

/** Lo que le queda dormido a lo sembrado, en milisegundos; 0 si esta despierto o no se duerme. */
export function napLeft(sown: Sown | null | undefined): number {
  return canNap(sown) ? (sown.napMs ?? 0) : 0;
}

export function isNapping(sown: Sown | null | undefined): boolean {
  return napLeft(sown) > 0;
}

/** Lo que duerme ahora un disparo: en el combate de Blaster, mas que en las rondas en que se prepara. */
export function napLength({ enemies }: Pick<MatchState, 'enemies'>): number {
  return enemies.some((enemy) => enemy.roof) ? BLASTER.finalNapMs : BLASTER.napMs;
}

/** `piece`, recien dormida: si ya dormia, su tiempo vuelve a empezar. */
export function napped<T extends Nappable>(piece: T, ms: number = BLASTER.napMs): T {
  return { ...piece, napMs: ms };
}

/** `piece`, despierta. Si ya lo estaba, la misma. */
export function awake<T extends Nappable>(piece: T): T {
  if (piece.napMs === undefined) return piece;
  const { napMs: _over, ...rest } = piece;
  return rest as T;
}

/** `piece` tras `dtMs` de ataque: le queda menos o, si se acaba, se despierta. */
export function wearNap<T extends Nappable>(piece: T, dtMs: number): T {
  const ms = (piece.napMs ?? 0) - dtMs;
  return ms > 0 ? { ...piece, napMs: ms } : awake(piece);
}

/** La partida con todo despierto: al empezar otra ronda y al caer Blaster. Si nada dormia, la misma. */
export function wakeAll(state: MatchState): MatchState {
  if (!state.plants.some((lane) => lane.some(isNapping))) return state;
  return { ...state, plants: state.plants.map((lane) => lane.map((sown) => (canNap(sown) ? awake(sown) : sown))) };
}

/** ¿Es lo que le queda dormida a una pieza de la partida guardada? */
export function isNap(value: unknown): value is number {
  return typeof value === 'number' && value > 0 && value <= BLASTER.finalNapMs;
}
