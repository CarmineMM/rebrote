import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RESEARCH_STEPS } from '../game/core/research';
import { emptyProgress } from '../game/progress';
import { en } from '../i18n/en';
import { es } from '../i18n/es';
import { ResearchSheet, researchName, type SheetTrack } from './ResearchSheet';

/** El bus de eventos de Phaser pide un navegador; aqui solo hace falta que exista. */
vi.mock('phaser', () => ({ Events: { EventEmitter: class {} } }));

/** Cada hoja se pinta en todos sus niveles, sin nada y con todo (T-128): una que falla deja la mesa entera en blanco. */
const TRACKS = Object.keys(RESEARCH_STEPS).filter((track) => track !== 'slingshot') as SheetTrack[];

const paint = (track: SheetTrack, level: number) =>
  renderToStaticMarkup(createElement(ResearchSheet, { track, index: 0, progress: { ...emptyProgress(), defeated: ['melissa', 'nimda', 'sasser'], research: RESEARCH_STEPS[track].slice(0, level) }, nursery: null, photos: null, cheer: null, onAct: () => {} }));

describe('las hojas de la mesa', () => {
  it.each(TRACKS)('%s se pinta en todos sus niveles', (track) => {
    for (let level = 0; level <= RESEARCH_STEPS[track].length; level++) {
      expect(paint(track, level), `nivel ${level}`).toContain('rtable-name');
      for (const t of [es, en]) expect(researchName(t, track, level).length).toBeGreaterThan(0);
    }
  });

  it('las de vida dicen lo que dan ya y lo que dara el siguiente, y cada una pide solo su moneda', () => {
    expect(paint('plantHp', 3)).toContain('600');
    expect(paint('plantHp', 3)).toContain('800');
    expect(paint('plantHp', 3)).toContain('seed-icon');
    expect(paint('plantHp', 3)).not.toContain('gear-icon');
    expect(paint('gadgetHp', 3)).toContain('240');
    expect(paint('gadgetHp', 3)).toContain('gear-icon');
    expect(paint('gadgetHp', 3)).not.toContain('seed-icon');
  });
});
