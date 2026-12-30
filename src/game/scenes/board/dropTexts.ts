/**
 * Lo que dice el rotulo al llevar algo en la mano sobre una disparadora: que pasara al soltarlo o por que no se puede
 * (T-116, antes en `BoardScene.ts`). `fuseNote`, con una disparadora (T-006); `infuseNote`, con una mina (T-009) o un muro (T-024).
 */
import { LIMITS } from '../../config/balance';
import type { Cell } from '../../core/board';
import { antiairAt, cardElement, infusableAt, infusedElement, plantAt, sownAt, sownElement, wallAt, type CardId, type MatchState, type Plant, type Sown } from '../../core/match';
import { elementInfusion, fusedPlant, fusionBlocker } from '../../core/sownActions';
import { infuseFeature, unlockRound } from '../../core/unlocks';
import { text } from '../../../i18n';
import type { LabelLine } from '../../view/boardMarks';

/** Como se marca la casilla y las lineas de su rotulo. */
export interface DropNote {
  readonly state: 'ok' | 'blocked';
  readonly lines: readonly LabelLine[];
}

const ok = (...lines: LabelLine[]): DropNote => ({ state: 'ok', lines });
const blocked = (...reasons: string[]): DropNote => ({ state: 'blocked', lines: reasons.map((reason) => ({ text: reason, tone: 'blocked' })) });

/** Con la disparadora de `from` sobre la de `to`: con cuantos canones queda, o por que no se fusionan. Null si soltar ahi no hace nada (su propia casilla). */
export function fuseNote(match: MatchState, from: Cell, to: Cell): DropNote | null {
  const labels = text().board;
  const blocker = fusionBlocker(match, from, to);
  if (blocker === 'variant') return blocked(labels.otherVariant);
  if (blocker === 'max-cannons') return blocked(labels.maxCannons(LIMITS.maxCannons));
  if (blocker !== null) return null;
  const source = plantAt(match, from) as Plant;
  const target = plantAt(match, to) as Plant;
  const result = fusedPlant(source, target).shooter;
  const fuse: LabelLine = { text: labels.fuse(result.cannons), tone: 'ok' };
  // Aviso de perdida de nivel: el resultado se queda con el nivel mas bajo de las dos.
  return source.shooter.level === target.shooter.level ? ok(fuse) : ok(fuse, { text: labels.willBeLevel(result.level), tone: 'warn' });
}

/**
 * Con la mina o el muro de `from` sobre lo que se infunde en `to`: "Infundir con la mina" (o "con el muro"), con lo que se paga aparte
 * si es una fusionada ("+ ×2 = 150"), o por que no se puede. Null si soltar ahi no hace nada.
 */
export function infuseNote(match: MatchState, from: Cell, to: Cell): DropNote | null {
  const play = elementInfusion(match, from, to);
  const never = antiairNote(match, to, sownAt(match, from));
  if (never) return { state: 'blocked', lines: [never] };
  const labels = text().board;
  const extra = play.multiplier > 1 ? `×${play.multiplier} = ${play.cost}` : `${play.cost}`;
  const wall = wallAt(match, from) !== null;
  const pay =
    play.cost > 0 ? (wall ? labels.infuseWallPlus(extra) : labels.infuseMinePlus(extra)) : wall ? labels.infuseWithWall : labels.infuseWithMine;
  if (play.blocker === null) return ok({ text: pay, tone: 'ok' });
  if (play.blocker === 'locked') {
    // T-037 (ES-02): un muro antes de poder infundir el escudo. Desde que ronda, o "aun no" si no es en este brote.
    const element = sownAt(match, from);
    const unlocksAt = element ? unlockRound(match.outbreak, infuseFeature(sownElement(element) ?? 'shield')) : null;
    return blocked(unlocksAt === null ? labels.infuseLater : labels.infuseFrom(unlocksAt + 1));
  }
  if (play.blocker === 'has-element') {
    const piece = infusableAt(match, to);
    return blocked(labels.hasElement[(piece && infusedElement(piece)) ?? 'fire']);
  }
  return play.blocker === 'insufficient-funds' ? blocked(pay, labels.noFunds) : null;
}

/** Con un elemento (su carta, una mina o un muro) sobre una antiaerea: lo que dice el rotulo. Null si no hay ninguna o no es un elemento. */
export function antiairNote(match: MatchState, cell: Cell, thing: CardId | Sown | null): LabelLine | null {
  const element = typeof thing === 'string' ? cardElement(thing) : thing && sownElement(thing);
  return element && antiairAt(match, cell) ? { text: text().board.antiairNoInfuse, tone: 'blocked' } : null;
}
