/**
 * Nivel base de la disparadora (T-023; N-01 a N-06 decididas el 22 nov 2026): una mejora permanente que se compra con
 * semillas en el Invernadero (y engranajes desde el paso al 11, 0.42.0), del 1 al `BASE_LEVEL.max`. Toda disparadora sembrada en una partida nueva nace en ese
 * nivel (N-01 a): es una planta de ese nivel a todos los efectos, con su premio y su jardincito si llega al 5 (N-05), y
 * subirla en la partida cuesta lo que cuesta desde su nivel (N-06 a). El tope de nivel de cada ronda no cambia. Pasar
 * del `BASE_LEVEL.open` pide la investigacion `level10` (T-083), que sube el tope de todas las rondas al 10;
 * pasar del 10, `level15` (T-106), y del 15, `level20` (0.42.0).
 *
 * Las reglas son puras, como las de la tienda (`shop.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo
 * mismo si no se puede (dos clics seguidos nunca cobran dos veces).
 */
import { BASE_LEVEL } from '../config/balance';
import { researchLevelCap, type ResearchId } from './research';

/** Lo que mira y cambia la mejora: las semillas, los engranajes, el nivel base y lo investigado. Es parte del progreso permanente (`Progress`). */
export interface BaseLevelWallet {
  readonly seeds: number;
  readonly gears: number;
  /** Nivel con el que nacen las disparadoras: entero del 1 al `BASE_LEVEL.max`. */
  readonly baseLevel: number;
  /** Lo investigado en la mesa (T-083): con `level10`, el nivel base pasa del `BASE_LEVEL.open`; con `level15`, del 10, y con `level20`, del 15. */
  readonly research: readonly ResearchId[];
}

/** El nivel base de quien aun no compro nada: el de siempre. */
export const NO_BASE_LEVEL = 1;

/** ¿Es un nivel base que existe? Entero del 1 al maximo. */
export function isBaseLevel(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= NO_BASE_LEVEL && (value as number) <= BASE_LEVEL.max;
}

/**
 * Lo que cuesta subir el nivel base a `level` (del 2 al maximo): el paso al 2, `BASE_LEVEL.first`, y cada siguiente un
 * `growthPercent` % mas, redondeado a `roundTo` (T-083). Los de mas alla del `open` empiezan y crecen con lo suyo
 * (`BASE_LEVEL.later`, T-106).
 */
export function baseLevelCost(level: number): number {
  if (!Number.isInteger(level) || level < 2 || level > BASE_LEVEL.max) throw new Error(`No hay paso de nivel base al ${level}`);
  const { first, growthPercent } = level > BASE_LEVEL.open ? BASE_LEVEL.later : BASE_LEVEL;
  const steps = level > BASE_LEVEL.open ? level - BASE_LEVEL.open - 1 : level - 2;
  const raw = first * (1 + growthPercent / 100) ** steps;
  return Math.round(raw / BASE_LEVEL.roundTo) * BASE_LEVEL.roundTo;
}

/**
 * Los engranajes que pide ademas subir el nivel base a `level`: ninguno hasta el 10 y, desde `BASE_LEVEL.gears.from`,
 * `percent` % de lo que cuesta en semillas, redondeado a `roundTo` (0.42.0).
 */
export function baseLevelGears(level: number): number {
  const { from, percent, roundTo } = BASE_LEVEL.gears;
  return level < from ? 0 : Math.round((baseLevelCost(level) * percent) / 100 / roundTo) * roundTo;
}

/** Hasta que nivel base se puede subir con lo investigado: `BASE_LEVEL.open` sin nada, y el tope que da la mesa con ella (T-083, T-106). */
export function baseLevelReach(research: readonly ResearchId[]): number {
  return Math.max(BASE_LEVEL.open, researchLevelCap(research));
}

/** El siguiente paso: su nivel y su precio, en semillas y engranajes. Null en el maximo ("Maximo"); el que pide investigar, tambien sale. */
export function nextBaseStep(wallet: Pick<BaseLevelWallet, 'baseLevel'>): { level: number; cost: number; gears: number } | null {
  if (wallet.baseLevel >= BASE_LEVEL.max) return null;
  const level = wallet.baseLevel + 1;
  return { level, cost: baseLevelCost(level), gears: baseLevelGears(level) };
}

/** Por que no se puede comprar el siguiente paso: ya esta en el maximo, hay que investigar antes (T-083) o faltan semillas o, con ellas, engranajes. */
export type BaseLevelBlocker = 'max-level' | 'research' | 'seeds' | 'gears';

export function baseLevelBlocker(wallet: BaseLevelWallet): BaseLevelBlocker | null {
  const next = nextBaseStep(wallet);
  if (!next) return 'max-level';
  if (next.level > baseLevelReach(wallet.research)) return 'research';
  if (wallet.seeds < next.cost) return 'seeds';
  return wallet.gears < next.gears ? 'gears' : null;
}

/** Compra el siguiente paso: descuenta su precio y sube el nivel base. Si no se puede, devuelve lo mismo. */
export function buyBaseLevel<W extends BaseLevelWallet>(wallet: W): W {
  const next = nextBaseStep(wallet);
  if (baseLevelBlocker(wallet) !== null || !next) return wallet;
  return { ...wallet, seeds: wallet.seeds - next.cost, gears: wallet.gears - next.gears, baseLevel: next.level };
}

/** Lo que cuesta en semillas la mejora del 1 al nivel `to` (por defecto, al maximo). Sirve para medirla contra lo que dan los brotes. */
export function baseLevelTotal(to: number = BASE_LEVEL.max): number {
  let sum = 0;
  for (let level = 2; level <= to; level++) sum += baseLevelCost(level);
  return sum;
}

/** Solo en desarrollo (T-023): el nivel base de `?nivelbase=N` en la direccion, o null si no viene o no existe. */
export function baseLevelFromParam(param: string | null): number | null {
  if (param === null) return null;
  const level = Number(param.trim());
  return isBaseLevel(level) ? level : null;
}

/** El nivel base de lo guardado: uno que existe, o el de siempre. */
export function sanitizeBaseLevel(value: unknown): number {
  return isBaseLevel(value) ? value : NO_BASE_LEVEL;
}
