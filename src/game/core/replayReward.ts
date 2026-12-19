/**
 * Lo que da volver a ganar un brote ya vencido (0.30.24). Decidido por Carmine el 19 dic 2026, con los numeros en
 * `REPLAY_REWARD` de `balance`: desde el brote 5, un 75 % de lo que daria la primera vez hasta que se gana otra vez y un
 * 45 % de ahi en adelante. Vale para las semillas (`seeds.ts`) y los engranajes (`gears.ts`), no para los supervivientes
 * (`finds.ts`). Los brotes de antes siguen con su parte de siempre (`SEEDS.replayPercent` y `GEARS.replayPercent`).
 */
import { REPLAY_REWARD } from '../config/balance';
import { outbreakNumber, type OutbreakId } from './outbreaks';

/** Las veces que el jugador ya gano el brote al empezar la partida. */
export interface ReplayStanding {
  /** Ya estaba vencido: esta partida lo repite. */
  readonly replay: boolean;
  /** Y ademas ya se habia vuelto a ganar: no es la primera vez que se repite. */
  readonly replayed: boolean;
}

/**
 * Que parte, en %, de lo que daria la primera vez da repetir `outbreak`; null si no es una repeticion o si el brote es de los
 * que se quedan con su parte de siempre (antes de `REPLAY_REWARD.from`). Perder no gasta la primera repeticion.
 */
export function replayRewardPercent(outbreak: OutbreakId, { replay, replayed }: ReplayStanding): number | null {
  if (!replay || outbreakNumber(outbreak) < REPLAY_REWARD.from) return null;
  return replayed ? REPLAY_REWARD.after : REPLAY_REWARD.first;
}
