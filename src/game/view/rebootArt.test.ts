/** Test de los farolillos de Sasser (T-100): uno por segundo de la cuenta, separados y dentro de su lienzo. */
import { describe, expect, it } from 'vitest';
import { REBOOT } from '../config/balance';
import { LANTERNS, REBOOT_SIZE } from './rebootArt';

describe('la sombra de Sasser', () => {
  it('lleva un farolillo por segundo de la cuenta', () => {
    expect(LANTERNS).toHaveLength(REBOOT.countMs / 1000);
  });

  it('van por el lomo, de la cabeza a la cola, sin pisarse', () => {
    LANTERNS.slice(1).forEach((lantern, i) => {
      expect(lantern.x).toBeGreaterThan(LANTERNS[i].x);
      expect(Math.hypot(lantern.x - LANTERNS[i].x, lantern.y - LANTERNS[i].y)).toBeGreaterThan(REBOOT_SIZE.lantern.width * 0.7);
    });
  });

  it('asoman por encima del suelo', () => {
    for (const { y } of LANTERNS) expect(y).toBeLessThan(REBOOT_SIZE.shade.footY - 40);
  });
});
