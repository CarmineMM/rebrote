/**
 * Quien lleva cada sitio del Invernadero (T-074, IV-03) y lo que dice al ir: Patty en el Laboratorio, Ada en el Taller y
 * Boxer con los supervivientes. La primera frase sale al llegar; las demas, por turno, al tocarlo. En el Laboratorio, tras
 * sus frases de ayuda, Patty dice lo que decia en el Invernadero de antes (`greenhouse.patty`, T-032).
 */
import type { CharacterId } from '../../game/view/characters/design';
import type { GreenhouseSite } from '../../game/view/greenhouseArt';
import type { Dictionary } from '../../i18n';

export const HOST_OF: Readonly<Record<GreenhouseSite, CharacterId>> = { lab: 'patty', workshop: 'ada', refuge: 'boxer' };

/** Ritmo de la frase: la primera espera a que la camara llegue y el personaje asome; las siguientes, casi nada. */
export const HOST_TALK = {
  firstDelayMs: 1100,
  nextDelayMs: 120,
} as const;

type Line = string | ((name: string | null) => string);

/** Las frases de quien lleva `site`, por orden. El Refugio dice las de "por llegar" hasta que lleguen los supervivientes. */
export function hostLines(t: Dictionary, site: GreenhouseSite): readonly Line[] {
  const { hosts } = t.greenhouse;
  if (site === 'lab') return [...hosts.lab, ...t.greenhouse.patty];
  return site === 'workshop' ? hosts.workshop : hosts.refugeSoon;
}

/** La frase `index` (da la vuelta al acabar), con el nombre del jugador si la usa (o null: trato neutro). */
export function hostLine(t: Dictionary, site: GreenhouseSite, index: number, name: string | null): string {
  const lines = hostLines(t, site);
  const line = lines[((index % lines.length) + lines.length) % lines.length];
  return typeof line === 'function' ? line(name) : line;
}
