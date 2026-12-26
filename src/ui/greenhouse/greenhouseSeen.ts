/**
 * Lo visto del Invernadero nuevo (T-074) por cada jugador.
 *
 * El aviso de que el Invernadero ha crecido, que sale una vez al entrar con Melissa vencida; los sitios nuevos en los que ya entro, que
 * dejan de decir "¡Nuevo!"; y si ya vio caer la tela del Tirachinas en la mesa de investigacion (T-113): hasta entonces, con Sasser vencido, la mesa vuelve a decir "¡Nuevo!".
 *
 * Va en el hueco `invernadero` de su perfil (ADR-0018), como el aviso de beta: no es progreso, asi que no va en `Progress`
 * (que al cambiar de forma se descartaria entero, ADR-0014). Lo que no se entiende cuenta como no visto: un aviso de mas
 * antes que un juego roto.
 */
import type { GreenhouseSite } from '../../game/view/greenhouseArt';
import { profiles } from '../../game/profiles';
import type { SaveStore } from '../../game/storage';

export const GREENHOUSE_SLOT = 'invernadero';

/** Los sitios que aparecen al vencer a Melissa (IV-02; la mesa de investigacion, T-083): llevan "¡Nuevo!" hasta que se entra. */
export const NEW_SITES: readonly GreenhouseSite[] = ['workshop', 'refuge', 'research'];

export interface GreenhouseSeen {
  /** Ya vio el aviso de que el Invernadero ha crecido. */
  readonly grew: boolean;
  /** Sitios nuevos en los que ya entro. */
  readonly visited: readonly GreenhouseSite[];
  /** Ya vio caer la tela del Tirachinas en la mesa (T-113). */
  readonly unveiled: boolean;
}

export const NOTHING_SEEN: GreenhouseSeen = { grew: false, visited: [], unveiled: false };

/** Sale el aviso: el Taller esta abierto (Melissa vencida) y no lo vio. */
export function growthNoticeDue(workshopOpen: boolean, seen: GreenhouseSeen): boolean {
  return workshopOpen && !seen.grew;
}

/** La tela de la mesa cae al entrar (T-113): el Tirachinas ya se puede ensenar (`revealed`, Sasser vencido) y no la vio caer. */
export function unveilDue(revealed: boolean, seen: GreenhouseSeen): boolean {
  return revealed && !seen.unveiled;
}

/**
 * Los sitios que dicen "¡Nuevo!": los que aparecieron con Melissa y en los que aun no entro, y la mesa mientras tenga el Tirachinas sin
 * destapar (`revealed`).
 */
export function freshSites(workshopOpen: boolean, seen: GreenhouseSeen, revealed = false): readonly GreenhouseSite[] {
  return workshopOpen ? NEW_SITES.filter((site) => !seen.visited.includes(site) || (site === 'research' && unveilDue(revealed, seen))) : [];
}

/** Entro en `site`: deja de ser nuevo, y en la mesa la tela ya cayo. Si no cambia nada, lo mismo de antes (para no volver a guardar). */
export function withVisit(seen: GreenhouseSeen, site: GreenhouseSite, revealed = false): GreenhouseSeen {
  const now = site === 'research' && unveilDue(revealed, seen) ? { ...seen, unveiled: true } : seen;
  if (!NEW_SITES.includes(site) || now.visited.includes(site)) return now;
  return { ...now, visited: [...now.visited, site] };
}

export function parseGreenhouseSeen(raw: string | null): GreenhouseSeen {
  if (!raw) return NOTHING_SEEN;
  try {
    const data = JSON.parse(raw) as { grew?: unknown; visited?: unknown; unveiled?: unknown };
    const visited = Array.isArray(data.visited) ? NEW_SITES.filter((site) => (data.visited as unknown[]).includes(site)) : [];
    return { grew: data.grew === true, visited, unveiled: data.unveiled === true };
  } catch {
    return NOTHING_SEEN;
  }
}

export function encodeGreenhouseSeen(seen: GreenhouseSeen): string {
  return JSON.stringify({ grew: seen.grew, visited: seen.visited, unveiled: seen.unveiled });
}

type Store = Pick<SaveStore, 'getItem' | 'setItem'>;

/** Lo visto por el jugador; sin almacen, el del jugador activo. */
export function readGreenhouseSeen(store: Store | null = profiles.store()): GreenhouseSeen {
  try {
    return parseGreenhouseSeen(store?.getItem(GREENHOUSE_SLOT) ?? null);
  } catch {
    return NOTHING_SEEN;
  }
}

export function writeGreenhouseSeen(seen: GreenhouseSeen, store: Store | null = profiles.store()): void {
  try {
    store?.setItem(GREENHOUSE_SLOT, encodeGreenhouseSeen(seen));
  } catch {
    // El almacen del perfil ya guarda en memoria lo que no cabe: dura al menos esta sesion.
  }
}
