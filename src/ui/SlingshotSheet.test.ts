import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SLINGSHOT } from '../game/config/balance';
import { emptyProgress } from '../game/progress';
import { formatPercent, text } from '../i18n';
import { SlingshotSheet } from './SlingshotSheet';

/** El bus de eventos de Phaser pide un navegador; aqui solo hace falta que exista. */
vi.mock('phaser', () => ({ Events: { EventEmitter: class {} } }));

const paint = (defeated: readonly string[]) =>
  renderToStaticMarkup(createElement(SlingshotSheet, { index: 0, progress: { ...emptyProgress(), defeated: [...defeated] }, photo: null, unveil: false, away: null, onResearch: () => false, onUpgrade: () => false }));

describe('la hoja del Tirachinas', () => {
  it('dice que alcanza a lo que vuela, y cuanto, solo desde que se vence a Slammer (T-126)', () => {
    const line = text().research.slingshot.air(formatPercent(SLINGSHOT.airShare));
    expect(line).toMatch(/40\s?%/);
    expect(paint(['sasser', 'blaster'])).not.toContain(line);
    expect(paint(['sasser', 'blaster', 'slammer'])).toContain(line);
  });
});
