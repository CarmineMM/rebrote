/**
 * Lo visto del Invernadero nuevo (T-074): el aviso de que el Invernadero ha crecido, que sale una vez por jugador al entrar
 * con Melissa vencida, y los sitios nuevos en los que ya entro, que dejan de decir "¡Nuevo!".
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
}

export const NOTHING_SEEN: GreenhouseSeen = { grew: false, visited: [] };

/** Sale el aviso: el Taller esta abierto (Melissa vencida) y no lo vio. */
export function growthNoticeDue(workshopOpen: boolean, seen: GreenhouseSeen): boolean {
  return workshopOpen && !seen.grew;
}

/** Los sitios que dicen "¡Nuevo!": los que aparecieron con Melissa y en los que aun no entro. */
export function freshSites(workshopOpen: boolean, seen: GreenhouseSeen): readonly GreenhouseSite[] {
  return workshopOpen ? NEW_SITES.filter((site) => !seen.visited.includes(site)) : [];
}

/** Entro en `site`: deja de ser nuevo. Si ya lo era, lo mismo de antes (para no volver a guardar). */
export function withVisit(seen: GreenhouseSeen, site: GreenhouseSite): GreenhouseSeen {
  if (!NEW_SITES.includes(site) || seen.visited.includes(site)) return seen;
  return { ...seen, visited: [...seen.visited, site] };
}

export function parseGreenhouseSeen(raw: string | null): GreenhouseSeen {
  if (!raw) return NOTHING_SEEN;
  try {
    const data = JSON.parse(raw) as { grew?: unknown; visited?: unknown };
    const visited = Array.isArray(data.visited) ? NEW_SITES.filter((site) => (data.visited as unknown[]).includes(site)) : [];
    return { grew: data.grew === true, visited };
  } catch {
    return NOTHING_SEEN;
  }
}

export function encodeGreenhouseSeen(seen: GreenhouseSeen): string {
  return JSON.stringify({ grew: seen.grew, visited: seen.visited });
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
