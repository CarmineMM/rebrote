/**
 * Tests de la quemadura y la ralentizacion que se suman por partes (T-084): cada semilla, un tercio de lo suyo, hasta lo entero.
 */
import { describe, expect, it } from 'vitest';
import { FIRE, ICE } from '../config/balance';
import { bulletEffect, mineBlast, refreshBurn, refreshSlow, type Burn, type Slow } from './infusion';
import { createShooter, type Shooter } from './plants';

const shooter = (over: Partial<Shooter>): Shooter => ({ ...createShooter(), ...over });

/** Lo que deja en un enemigo cada uno de `hits` impactos seguidos de `full`, empezando sin nada. */
function burnsAfter(full: Burn, hits: number, from: Burn | null = null): Burn[] {
  const out: Burn[] = [];
  let burn = from;
  for (let i = 0; i < hits; i++) out.push((burn = refreshBurn(burn, full)));
  return out;
}

function slowsAfter(full: Slow, hits: number, from: Slow | null = null): Slow[] {
  const out: Slow[] = [];
  let slow = from;
  for (let i = 0; i < hits; i++) out.push((slow = refreshSlow(slow, full, ICE.bulletSlowStacks)));
  return out;
}

const burnOf = (plant: Shooter): Burn => {
  const effect = bulletEffect(plant);
  if (effect?.element !== 'fire') throw new Error('no quema');
  return effect.burn;
};

const slowOf = (plant: Shooter): Slow => {
  const effect = bulletEffect(plant);
  if (effect?.element !== 'ice') throw new Error('no frena');
  return effect.slow;
};

describe('quemadura que se suma (T-084)', () => {
  it('una de 1 canon llega a la de siempre en 3 impactos, un tercio cada uno; el cuarto no la pasa', () => {
    expect(FIRE.burnStacks).toBe(3);
    const full = burnOf(shooter({ element: 'fire' }));
    const burns = burnsAfter(full, 4);
    expect(burns[0].dps).toBeCloseTo(full.dps / 3);
    expect(burns[1].dps).toBeCloseTo((2 * full.dps) / 3);
    expect(burns[2].dps).toBe(full.dps);
    expect(burns[3].dps).toBe(full.dps);
    burns.forEach((b) => expect(b.ms).toBe(full.ms));
  });

  it('cuentan los impactos, no los canones: una de 3 llega con un disparo a lo mismo que una de 1 de su nivel con tres', () => {
    const one = burnOf(shooter({ element: 'fire', level: 4 }));
    const three = burnOf(shooter({ element: 'fire', cannons: 3, level: 4 }));
    expect(three).toEqual(one);
    expect(burnsAfter(three, 3)[2].dps).toBe(one.dps);
    // Crece con el nivel.
    expect(one.dps).toBeGreaterThan(burnOf(shooter({ element: 'fire' })).dps);
  });

  it('de dos plantas a la vez: un impacto de cada una suma dos tercios', () => {
    const full = burnOf(shooter({ element: 'fire' }));
    const first = refreshBurn(null, full);
    expect(refreshBurn(first, full).dps).toBeCloseTo((2 * full.dps) / 3);
  });

  it('una mas debil no la baja (y reinicia su duracion); una mas fuerte suma un tercio de la suya, hasta la suya', () => {
    const weak = { dps: 8, ms: FIRE.burnMs };
    const strong = { dps: 28, ms: FIRE.burnMs };
    expect(refreshBurn({ dps: 28, ms: 200 }, weak)).toEqual({ dps: 28, ms: FIRE.burnMs });
    const burns = burnsAfter(strong, 3, { dps: 8, ms: 200 });
    expect(burns[0].dps).toBeCloseTo(8 + 28 / 3);
    expect(burns[1].dps).toBeCloseTo(8 + (2 * 28) / 3);
    expect(burns[2].dps).toBe(28);
  });
});

describe('ralentizacion que se suma (T-084)', () => {
  it('un 10 % por impacto hasta el 30 % (Carmine, 16 dic 2026)', () => {
    const full = slowOf(shooter({ element: 'ice' }));
    expect(full.amount).toBe(0.3);
    const slows = slowsAfter(full, 4);
    expect(slows[0].amount).toBeCloseTo(0.1);
    expect(slows[1].amount).toBeCloseTo(0.2);
    expect(slows[2].amount).toBe(0.3);
    expect(slows[3].amount).toBe(0.3);
    slows.forEach((s) => expect(s.ms).toBe(ICE.bulletSlowMs));
  });

  it('cuentan los impactos, no los canones: dos plantas de 1 canon o una de 2, un 20 % con un disparo; una de 3, el 30 %', () => {
    for (const cannons of [2, 3] as const) {
      const full = slowOf(shooter({ element: 'ice', cannons }));
      expect(full.amount).toBe(0.3);
      const volley = slowsAfter(full, cannons);
      expect(volley[cannons - 1].amount).toBeCloseTo(cannons / 10);
    }
    expect(slowsAfter(slowOf(shooter({ element: 'ice', cannons: 3 })), 5)[4].amount).toBe(0.3);
  });

  it('la mina frena de golpe, y una semilla ni la acorta ni la alarga', () => {
    const blast = mineBlast('ice').slow!;
    expect(refreshSlow(null, blast)).toEqual(blast);
    const seed = slowOf(shooter({ element: 'ice', cannons: 3 }));
    expect(refreshSlow({ amount: blast.amount, ms: 200 }, seed, ICE.bulletSlowStacks)).toEqual({ amount: blast.amount, ms: 200 });
    // Sobre lo que dejaron las semillas, la mina sube de golpe y su duracion empieza entera.
    expect(refreshSlow({ amount: 0.2, ms: 200 }, blast)).toEqual(blast);
  });

  it('con lo suyo ya entero, otra semilla reinicia la duracion sin pasarlo', () => {
    const full = slowOf(shooter({ element: 'ice' }));
    expect(refreshSlow({ amount: full.amount, ms: 200 }, full, ICE.bulletSlowStacks)).toEqual(full);
  });
});
