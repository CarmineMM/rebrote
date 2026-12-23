import { describe, expect, it } from 'vitest';
import { balanceRoom, roundFitsBesideLives } from './hudFit';

describe('roundFitsBesideLives', () => {
  it('cabe si entre la bandeja y los marcadores hay sitio para la ronda y las tres separaciones de la rejilla', () => {
    // 812 x 375 con cuatro cartas: bandeja hasta 378, ronda de 130, marcadores desde 564, separaciones de 8.
    expect(roundFitsBesideLives(378, 130, 564, 8)).toBe(true);
  });

  it('cabe justo, sin un pixel de sobra', () => {
    expect(roundFitsBesideLives(100, 50, 174, 8)).toBe(true);
  });

  it('no cabe si le falta un pixel', () => {
    expect(roundFitsBesideLives(100, 50, 173, 8)).toBe(false);
  });

  it('no cabe en un movil estrecho', () => {
    // 568 x 320 con cuatro cartas: entre la bandeja y los marcadores quedan unos 40 px.
    expect(roundFitsBesideLives(276, 120, 316, 8)).toBe(false);
  });
});

describe('balanceRoom', () => {
  it('guarda sitio para las cifras que le faltan hasta cinco', () => {
    expect(balanceRoom(42, 3)).toBe(28);
    expect(balanceRoom(56, 4)).toBe(14);
  });

  it('un saldo de una o dos cifras mide como uno de tres', () => {
    expect(balanceRoom(42, 1)).toBe(28);
  });

  it('con cinco cifras o mas no guarda nada', () => {
    expect(balanceRoom(70, 5)).toBe(0);
    expect(balanceRoom(84, 6)).toBe(0);
  });

  it('la ronda no cambia de fila al ganar una cifra: con sitio guardado, la cuenta es la misma', () => {
    const markersLeft = (digits: number) => 1000 - 14 * digits - balanceRoom(14 * digits, digits);
    expect([3, 4, 5].map(markersLeft)).toEqual([930, 930, 930]);
  });
});
