/**
 * Quien lleva cada sitio del Invernadero (T-074, IV-03) y lo que dice al ir: Patty en el Laboratorio, Ada en el Taller,
 * Boxer con los supervivientes y las dos en la mesa de investigacion (T-083), por turno. La primera frase sale al llegar;
 * las demas, por turno, al tocarlo. En el Laboratorio, tras sus frases de ayuda, Patty dice lo que decia en el Invernadero
 * de antes (`greenhouse.patty`, T-032).
 */
import type { CharacterId } from '../../game/view/characters/design';
import type { GreenhouseSite } from '../../game/view/greenhouseArt';
import type { Dictionary } from '../../i18n';

export const HOST_OF: Readonly<Record<GreenhouseSite, CharacterId>> = { lab: 'patty', workshop: 'ada', refuge: 'boxer', research: 'patty' };

/** Quien acompana a quien lleva el sitio y habla por turno con el: en la mesa de investigacion, Ada con Patty (T-083). */
export const PARTNER_OF: Readonly<Partial<Record<GreenhouseSite, CharacterId>>> = { research: 'ada' };

/** Quien dice la frase `index` de `site`: con pareja, por turno, empezando por quien lleva el sitio. */
export function speakerOf(site: GreenhouseSite, index: number): CharacterId {
  const partner = PARTNER_OF[site];
  return partner && index % 2 === 1 ? partner : HOST_OF[site];
}

/** Ritmo de la frase: la primera espera a que la camara llegue y el personaje asome; las siguientes, casi nada. */
export const HOST_TALK = {
  firstDelayMs: 1100,
  nextDelayMs: 120,
} as const;

type Line = string | ((name: string | null) => string);

/**
 * Las frases de quien lleva `site`, por orden. En la mesa, la ultima habla de lo que hay tapado hasta que se destapa (`revealed`, T-113). En el Refugio, Boxer explica como funciona (T-075, SV-02) o, hasta que
 * lleguen los supervivientes (`refugeOpen`), dice las de "por llegar".
 */
export function hostLines(t: Dictionary, site: GreenhouseSite, refugeOpen = false, revealed = false): readonly Line[] {
  const { hosts } = t.greenhouse;
  if (site === 'lab') return [...hosts.lab, ...t.greenhouse.patty];
  if (site === 'workshop') return hosts.workshop;
  if (site === 'research') return [...hosts.research, revealed ? hosts.researchLast.revealed : hosts.researchLast.covered];
  return refugeOpen ? hosts.refuge : hosts.refugeSoon;
}

/** La frase `index` (da la vuelta al acabar), con el nombre del jugador si la usa (o null: trato neutro). */
export function hostLine(t: Dictionary, site: GreenhouseSite, index: number, name: string | null, refugeOpen = false, revealed = false): string {
  const lines = hostLines(t, site, refugeOpen, revealed);
  const line = lines[((index % lines.length) + lines.length) % lines.length];
  return typeof line === 'function' ? line(name) : line;
}
