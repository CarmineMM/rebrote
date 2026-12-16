import { describe, expect, it } from 'vitest';
import { GREENHOUSE_SITES } from '../../game/view/greenhouseArt';
import { LANGUAGES, text } from '../../i18n';
import { HOST_OF, hostLine, hostLines } from './hosts';

describe('quien lleva cada sitio del Invernadero (T-074, IV-03)', () => {
  it('Patty en el Laboratorio, Ada en el Taller y Boxer con los supervivientes', () => {
    expect(HOST_OF).toEqual({ lab: 'patty', workshop: 'ada', refuge: 'boxer' });
  });

  it.each(LANGUAGES)('%s: cada uno tiene varias frases cortas, y la que usa el nombre se lee bien sin el', (language) => {
    const t = text(language);
    for (const site of GREENHOUSE_SITES) {
      const lines = hostLines(t, site);
      expect(lines.length, site).toBeGreaterThanOrEqual(2);
      for (let i = 0; i < lines.length; i++) {
        // Cabe en el bocadillo y, en el movil, en dos lineas de la barra.
        expect(hostLine(t, site, i, null).length, `${site} ${i}`).toBeLessThanOrEqual(70);
        expect(hostLine(t, site, i, 'Carmine')).not.toContain('null');
      }
    }
  });

  it('en el Laboratorio, tras ayudar, Patty dice lo de siempre, y las frases dan la vuelta', () => {
    const t = text('es');
    const lab = hostLines(t, 'lab');
    expect(lab.slice(0, t.greenhouse.hosts.lab.length)).toEqual(t.greenhouse.hosts.lab);
    expect(lab.slice(t.greenhouse.hosts.lab.length)).toEqual(t.greenhouse.patty);
    expect(hostLine(t, 'workshop', t.greenhouse.hosts.workshop.length, null)).toBe(t.greenhouse.hosts.workshop[0]);
    expect(lab.some((_, i) => hostLine(t, 'lab', i, 'Carmine').includes('Carmine'))).toBe(true);
  });

  it('la primera frase de cada uno dice para que es el sitio', () => {
    const t = text('es');
    expect(hostLine(t, 'lab', 0, null)).toContain('inventos');
    expect(hostLine(t, 'workshop', 0, null)).toContain('ballesta');
    expect(hostLine(t, 'refuge', 0, null)).toContain('supervivientes');
  });
});
