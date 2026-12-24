/** Test del montaje de Sasser (T-101): en las tres propuestas, una luz por segundo de la cuenta, que se distinguen y no se meten bajo tierra. */
import { describe, expect, it } from 'vitest';
import { REBOOT } from '../config/balance';
import { SASSER_DESIGNS, SASSER_LIGHTS, SASSER_SIZE } from './sasserArt';
import { SASSER_RIGS, headSpot, lightSpots, spineAt } from './sasserRig';

describe.each(SASSER_DESIGNS.map(({ id }) => id))('Sasser, propuesta %s', (design) => {
  const rig = SASSER_RIGS[design];
  const spots = lightSpots(rig, 1, SASSER_LIGHTS);

  it('lleva una luz por segundo de la cuenta', () => {
    expect(spots).toHaveLength(REBOOT.countMs / 1000);
  });

  it('contando, ninguna luz tapa a la de al lado', () => {
    // La luz va en la punta: su centro queda a la altura del dibujo, hacia donde apunta.
    const tips = spots.map(({ x, y, angle }) => {
      const [rad, reach] = [(angle * Math.PI) / 180, SASSER_SIZE.light.cy * 0.55 * rig.lightScale];
      return { x: x + Math.sin(rad) * reach, y: y - Math.cos(rad) * reach };
    });
    tips.slice(1).forEach((tip, i) => expect(Math.hypot(tip.x - tips[i].x, tip.y - tips[i].y)).toBeGreaterThan(26 * rig.lightScale));
  });

  it('contando se yergue: la cabeza y el lomo suben, y nada se mete bajo tierra', () => {
    expect(headSpot(rig, 1).y).toBeLessThan(headSpot(rig, 0).y - 30);
    for (const up of [0, 1]) for (let t = 0; t <= 1; t += 0.1) expect(spineAt(rig, t, up).y).toBeLessThan(0);
  });
});

describe('las luces por el lomo', () => {
  it('van de la cabeza a la cola: la primera que se apaga es la de la cola', () => {
    const { lanterns } = SASSER_RIGS;
    const spots = lightSpots(lanterns, 1, SASSER_LIGHTS);
    const head = headSpot(lanterns, 1);
    expect(Math.abs(spots[0].x - head.x)).toBeLessThan(Math.abs(spots[SASSER_LIGHTS - 1].x - head.x));
  });
});
