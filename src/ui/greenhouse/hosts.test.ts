import { describe, expect, it } from 'vitest';
import { WORKSHOP_UPGRADE_IDS } from '../../game/core/workshop';
import { GREENHOUSE_SITES } from '../../game/view/greenhouseArt';
import { LANGUAGES, text } from '../../i18n';
import { HOST_OF, PARTNER_OF, hostLine, hostLines, speakerOf } from './hosts';

describe('quien lleva cada sitio del Invernadero (T-074, IV-03)', () => {
  it('Patty en el Laboratorio, Ada en el Taller y Boxer con los supervivientes', () => {
    expect(HOST_OF).toEqual({ lab: 'patty', workshop: 'ada', refuge: 'boxer', research: 'patty' });
  });

  it('en la mesa de investigacion hablan Patty y Ada por turno, empezando por Patty (T-083)', () => {
    expect(PARTNER_OF).toEqual({ research: 'ada' });
    expect([0, 1, 2, 3].map((i) => speakerOf('research', i))).toEqual(['patty', 'ada', 'patty', 'ada']);
    expect([0, 1, 2].map((i) => speakerOf('workshop', i))).toEqual(['ada', 'ada', 'ada']);
    // Un numero par de frases: al dar la vuelta, vuelve a empezar Patty.
    for (const language of LANGUAGES) for (const revealed of [false, true]) expect(hostLines(text(language), 'research', false, revealed).length % 2).toBe(0);
  });

  it.each(LANGUAGES)('%s: lo de "algo mas tapado en la mesa" deja de salir con Sasser vencido (T-113)', (language) => {
    const t = text(language);
    const { covered, revealed } = t.greenhouse.hosts.researchLast;
    expect(hostLines(t, 'research')).toContain(covered);
    expect(hostLines(t, 'research', false, true)).not.toContain(covered);
    expect(hostLines(t, 'research', false, true)).toContain(revealed);
    // Nadie anuncia el Tirachinas (LC-12): se descubre.
    expect(revealed).not.toContain(t.hud.cardNames.slingshot);
    expect(revealed.length).toBeLessThanOrEqual(70);
  });

  it.each(LANGUAGES)('%s: cada uno tiene varias frases cortas, y la que usa el nombre se lee bien sin el', (language) => {
    const t = text(language);
    for (const site of GREENHOUSE_SITES) {
      for (const open of [false, true]) {
        const lines = hostLines(t, site, open);
        expect(lines.length, site).toBeGreaterThanOrEqual(2);
        for (let i = 0; i < lines.length; i++) {
          // Cabe en el bocadillo y, en el movil, en dos lineas de la barra.
          expect(hostLine(t, site, i, null, open).length, `${site} ${i}`).toBeLessThanOrEqual(70);
          expect(hostLine(t, site, i, 'Carmine', open)).not.toContain('null');
        }
      }
    }
  });

  it.each(LANGUAGES)('%s: con el virote o la cuerda al maximo, Ada dice en una frase corta lo que cuesta ahora la ballesta (0.37.8)', (language) => {
    const { maxed } = text(language).greenhouse.hosts;
    expect(Object.keys(maxed).sort()).toEqual([...WORKSHOP_UPGRADE_IDS].sort());
    for (const id of WORKSHOP_UPGRADE_IDS) {
      expect(maxed[id](300)).toContain('300');
      expect(maxed[id](300).length, id).toBeLessThanOrEqual(70);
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
    expect(hostLine(t, 'research', 0, null)).toContain('investigamos');
  });

  it('con el Refugio abierto, Boxer explica el reparto (T-075, SV-02); antes, dice que vienen', () => {
    const t = text('es');
    expect(hostLines(t, 'refuge', true)).toEqual(t.greenhouse.hosts.refuge);
    expect(hostLine(t, 'refuge', 0, null, true)).toContain('trabajo');
    expect(hostLines(t, 'refuge')).toEqual(t.greenhouse.hosts.refugeSoon);
  });
});
