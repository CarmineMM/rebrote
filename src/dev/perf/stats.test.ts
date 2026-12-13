import { describe, expect, it } from 'vitest';
import { change, fpsPerSecond, frameStats, lowFps, medianOf, meetsRd03, percentile } from './stats';

describe('cuentas de la prueba de rendimiento (T-060)', () => {
  it('percentil interpolado entre vecinos', () => {
    const sorted = [10, 20, 30, 40, 50];
    expect(percentile(sorted, 0)).toBe(10);
    expect(percentile(sorted, 50)).toBe(30);
    expect(percentile(sorted, 100)).toBe(50);
    expect(percentile(sorted, 25)).toBe(20);
    expect(percentile([], 50)).toBe(0);
  });

  it('el 1 % mas lento es la media de los fotogramas mas largos', () => {
    const sorted = [...Array(99).fill(10), 50];
    expect(lowFps(sorted)).toBe(20);
    // Con pocos fotogramas cuenta al menos el mas lento.
    expect(lowFps([10, 25])).toBe(40);
  });

  it('fps de cada segundo entero, sin el trozo del final', () => {
    expect(fpsPerSecond(Array(150).fill(10))).toEqual([100]);
    expect(fpsPerSecond([...Array(100).fill(10), ...Array(25).fill(40), 10])).toEqual([100, 25]);
  });

  it('una pasada cuenta los fotogramas largos y las medianas', () => {
    const stats = frameStats({
      frameMs: [...Array(118).fill(16.7), 40, 50],
      jsMs: Array(120).fill(3),
      drawCalls: Array(120).fill(80),
      objects: 900,
      tweens: 120,
      uploads: 0,
      shaders: 0,
    });
    expect(stats.longFrames).toBe(2);
    expect(stats.frameMs).toBe(16.7);
    expect(stats.drawCalls).toBe(80);
    expect(stats.jsMs).toBe(3);
    // 120 fotogramas: su 1 % es el mas lento.
    expect(stats.low1Fps).toBe(20);
  });

  it('RD-03: mejora de un 5 % por encima del ruido y sin empeorar otra escena', () => {
    const base = frameStats({ frameMs: Array(200).fill(20), jsMs: [4], drawCalls: [100], objects: 0, tweens: 0, uploads: 0, shaders: 0 });
    const faster = { ...base, p95Ms: 18, low1Fps: 55 };
    const a = medianOf([base, base, base]);
    const b = medianOf([faster, faster, faster]);
    const good = change(a, b);
    expect(good.p95).toBe(10);
    expect(good.beyondNoise).toBe(true);
    expect(meetsRd03([good])).toBe(true);
    // Empeorar otra escena lo descarta.
    expect(meetsRd03([good, change(b, a)])).toBe(false);
    // Dentro del ruido no cuenta.
    const noisy = medianOf([base, { ...base, p95Ms: 17, low1Fps: 45 }, { ...base, p95Ms: 23, low1Fps: 58 }]);
    expect(change(noisy, b).beyondNoise).toBe(false);
  });
});
