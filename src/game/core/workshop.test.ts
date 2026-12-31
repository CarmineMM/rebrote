import { describe, expect, it } from 'vitest';
import { CALTROPS, CROSSBOW, DEVICES, GEAR_WHEEL, WORKSHOP } from '../config/balance';
import { boltDamage, crossbowCost, crossbowStats } from './gadgets';
import {
  buildBlocker,
  buildDevice,
  buyUpgrade,
  canImproveDevice,
  devicePrice,
  deviceUpgradeBlocker,
  giveDevice,
  nextDeviceLevel,
  upgradeDevice,
  sanitizeDevices,
  setUpExtra,
  type DeviceWallet,
  hasUpgrades,
  isUpgrades,
  nextUpgradeStep,
  NO_UPGRADES,
  sanitizeUpgrades,
  WORKSHOP_UPGRADE_IDS,
  upgradeBlocker,
  upgradesFromParam,
  upgradesOf,
  upgradeStep,
  upgradeSteps,
  upgradeValue,
  workshopTotal,
  type WorkshopWallet,
  workshopDevices,
} from './workshop';

/**
 * El Taller de Ada (T-073, EN-03 a EN-05 y EN-08): la cuerda y el virote de la ballesta, 5 pasos cada una, pagados con
 * engranajes. No son niveles: se cuentan en pasos, sin medallita ni premio de cada 5.
 */
const wallet = (gears: number, upgrades = NO_UPGRADES): WorkshopWallet => ({ gears, upgrades });

describe('Taller de Ada: las mejoras de la ballesta (EN-03, EN-04)', () => {
  it('la ballesta tiene dos: la cuerda y el virote, en ese orden', () => {
    expect(upgradesOf('crossbow')).toEqual(['cord', 'bolt']);
    expect(WORKSHOP_UPGRADE_IDS).toEqual(['cord', 'bolt']);
  });

  it('la cuerda baja la recarga de 4,5 s a 2,03 s en 5 pasos', () => {
    expect(upgradeSteps('cord')).toBe(5);
    expect([0, 1, 2, 3, 4, 5].map((step) => upgradeValue('cord', step))).toEqual([CROSSBOW.fireIntervalMs, 4050, 3600, 3150, 2588, 2025]);
    expect(CROSSBOW.fireIntervalMs).toBe(4500);
  });

  it('subir la base (0.45.2, Carmine) no cambia lo que quita cada paso de la cuerda ni de la liana, en proporcion', () => {
    const left = (id: 'cord' | 'vine') => [1, 2, 3, 4, 5].map((step) => upgradeValue(id, step) / upgradeValue(id, 0));
    [3600, 3200, 2800, 2300, 1800].forEach((ms, i) => expect(left('cord')[i]).toBeCloseTo(ms / 4000, 3));
    [2900, 2700, 2500, 2300, 2000].forEach((ms, i) => expect(left('vine')[i]).toBeCloseTo(ms / 3200, 3));
  });

  it('el virote sube el dano de 50 a 1470 en 5 pasos: un 80 % sobre el anterior y un 180 % en el 5 (T-106, Carmine)', () => {
    expect(upgradeSteps('bolt')).toBe(5);
    expect([0, 1, 2, 3, 4, 5].map((step) => upgradeValue('bolt', step))).toEqual([CROSSBOW.damage, 90, 162, 292, 525, 1470]);
    expect(CROSSBOW.damage).toBe(50);
    expect(WORKSHOP.bolt).toEqual([1, 2, 3, 4, 5].map((step) => Math.round(50 * 1.8 ** Math.min(step, 4) * (step === 5 ? 2.8 : 1))));
  });

  it('cada lista de pasos va con su lista de precios', () => {
    for (const id of WORKSHOP_UPGRADE_IDS) expect(WORKSHOP[id]).toHaveLength(WORKSHOP.prices[id].length);
  });
});

describe('Taller de Ada: los precios (EN-05)', () => {
  it('15, 30 y 50 engranajes los tres primeros pasos; los dos ultimos, 80 y 120 la cuerda y 200 y 450 el virote (0.37.6, Carmine): 1040 todo', () => {
    expect(WORKSHOP.prices).toEqual({ cord: [15, 30, 50, 80, 120], bolt: [15, 30, 50, 200, 450] });
    for (const id of WORKSHOP_UPGRADE_IDS) {
      expect([0, 1, 2, 3, 4].map((step) => nextUpgradeStep(wallet(0, { [id]: step }), id)?.cost)).toEqual(WORKSHOP.prices[id]);
    }
    expect(workshopTotal()).toBe(1040);
  });

  it('mejorar cuesta el precio del siguiente paso y lo apunta', () => {
    expect(nextUpgradeStep(wallet(0), 'cord')).toEqual({ step: 1, cost: 15 });
    expect(buyUpgrade(wallet(40), 'cord')).toEqual(wallet(25, { cord: 1 }));
    expect(buyUpgrade(wallet(40, { cord: 1 }), 'bolt')).toEqual(wallet(25, { cord: 1, bolt: 1 }));
  });

  it('sin engranajes bastantes no se puede, y no cambia nada', () => {
    const short = wallet(14);
    expect(upgradeBlocker(short, 'cord')).toBe('gears');
    expect(buyUpgrade(short, 'cord')).toBe(short);
  });

  it('con los 5 pasos, "Al maximo": no hay siguiente y no cobra', () => {
    const full = wallet(999, { cord: 5 });
    expect(nextUpgradeStep(full, 'cord')).toBeNull();
    expect(upgradeBlocker(full, 'cord')).toBe('max-step');
    expect(buyUpgrade(full, 'cord')).toBe(full);
    expect(upgradeBlocker(full, 'bolt')).toBeNull();
  });

  it('comprar todo cuesta justo 1040 y deja las dos al maximo', () => {
    let current = wallet(workshopTotal());
    for (const id of WORKSHOP_UPGRADE_IDS) for (let i = 0; i < upgradeSteps(id); i++) current = buyUpgrade(current, id);
    expect(current).toEqual(wallet(0, { cord: 5, bolt: 5 }));
  });

  it('dos clics seguidos con engranajes para uno solo cobran una vez', () => {
    const once = buyUpgrade(wallet(15), 'cord');
    expect(buyUpgrade(once, 'cord')).toBe(once);
    expect(once).toEqual(wallet(0, { cord: 1 }));
  });

  it('no modifica lo recibido', () => {
    const before = wallet(100, { bolt: 2 });
    buyUpgrade(before, 'bolt');
    expect(before).toEqual(wallet(100, { bolt: 2 }));
  });
});

describe('Taller de Ada: el ultimo nivel encarece montar la ballesta (0.37.8, Carmine)', () => {
  it('el virote, 100 monedas mas; la cuerda, 50; los niveles de antes, nada', () => {
    expect([0, 1, 2, 3, 4, 5].map((step) => setUpExtra('bolt', step))).toEqual([0, 0, 0, 0, 0, 100]);
    expect([0, 1, 2, 3, 4, 5].map((step) => setUpExtra('cord', step))).toEqual([0, 0, 0, 0, 0, 50]);
  });

  it('150 de siempre, 250 con el virote al maximo, 200 con la cuerda y 300 con las dos', () => {
    expect(crossbowCost(NO_UPGRADES)).toBe(CROSSBOW.cost);
    expect(crossbowCost({ cord: 4, bolt: 4 })).toBe(150);
    expect(crossbowCost({ bolt: 5 })).toBe(250);
    expect(crossbowCost({ cord: 5, bolt: 4 })).toBe(200);
    expect(crossbowCost({ cord: 5, bolt: 5 })).toBe(300);
  });
});

describe('Taller de Ada: lo que da en la partida (EN-04, EN-09)', () => {
  it('sin mejoras, la ballesta de siempre', () => {
    expect(crossbowStats(NO_UPGRADES)).toEqual({ fireIntervalMs: CROSSBOW.fireIntervalMs, damage: CROSSBOW.damage });
  });

  it('cada mejora cambia lo suyo, sola', () => {
    expect(crossbowStats({ cord: 3 })).toEqual({ fireIntervalMs: 3150, damage: CROSSBOW.damage });
    expect(crossbowStats({ bolt: 3 })).toEqual({ fireIntervalMs: CROSSBOW.fireIntervalMs, damage: 292 });
    expect(crossbowStats({ cord: 5, bolt: 5 })).toEqual({ fireIntervalMs: 2025, damage: 1470 });
  });

  it('el virote sigue atravesando con un tercio de su dano a los de detras (EN-04)', () => {
    expect(boltDamage(0, 1470)).toBe(1470);
    expect(boltDamage(1, 1470)).toBeCloseTo(490);
    expect(boltDamage(3, 105)).toBeCloseTo(35);
  });
});

describe('Taller de Ada: lo guardado', () => {
  it('cuenta lo que hay', () => {
    expect(hasUpgrades(NO_UPGRADES)).toBe(false);
    expect(hasUpgrades({ cord: 0 })).toBe(false);
    expect(hasUpgrades({ bolt: 1 })).toBe(true);
    expect(upgradeStep({ bolt: 4 }, 'cord')).toBe(0);
  });

  it('la partida guardada solo acepta mejoras y pasos que existen', () => {
    expect(isUpgrades({})).toBe(true);
    expect(isUpgrades({ cord: 5, bolt: 0 })).toBe(true);
    for (const bad of [null, [], 'cord', { cord: 6 }, { cord: 1.5 }, { cord: -1 }, { string: 2 }]) expect(isUpgrades(bad)).toBe(false);
  });

  it('el progreso se queda con lo valido y pierde lo demas', () => {
    expect(sanitizeUpgrades({ cord: 2, bolt: 9, string: 3, '': 1 })).toEqual({ cord: 2 });
    expect(sanitizeUpgrades({ cord: 0, bolt: 5 })).toEqual({ bolt: 5 });
    expect(sanitizeUpgrades('todo')).toEqual({});
    expect(sanitizeUpgrades(null)).toEqual({});
  });

  it('en desarrollo, ?taller=C,V elige los pasos de la cuerda y del virote', () => {
    expect(upgradesFromParam('3,5')).toEqual({ cord: 3, bolt: 5 });
    expect(upgradesFromParam('0,0')).toEqual({});
    expect(upgradesFromParam(' 1 , 2 ')).toEqual({ cord: 1, bolt: 2 });
    for (const bad of ['6,1', '1', '1,2,3', 'a,b', '']) expect(upgradesFromParam(bad)).toBeNull();
    expect(upgradesFromParam(null)).toBeNull();
  });
});

describe('Taller de Ada: los ingenios (T-081)', () => {
  const devices = (gears: number, owned: DeviceWallet['devices'] = {}, carried: DeviceWallet['carried'] = []) => ({ gears, devices: owned, carried, research: [] as DeviceWallet['research'] });

  it('cuestan lo suyo en engranajes (IG-06, IG-07)', () => {
    expect(devicePrice('gearWheel')).toBe(GEAR_WHEEL.price);
    expect(devicePrice('caltrops')).toBe(CALTROPS.price);
  });

  it('se fabrican una vez y no se devuelven; sin engranajes, no', () => {
    expect(buildBlocker(devices(CALTROPS.price - 1), 'caltrops')).toBe('gears');
    const built = buildDevice(devices(100), 'caltrops');
    expect(built).toEqual({ gears: 100 - CALTROPS.price, devices: { caltrops: 1 }, carried: ['caltrops'], research: [] });
    expect(buildBlocker(built, 'caltrops')).toBe('owned');
    expect(buildDevice(built, 'caltrops')).toBe(built);
  });

  it('van a lo que se lleva solo si cabe (`carryLimit`)', () => {
    const full = devices(100, {}, ['grenade', 'iceWall']);
    expect(buildDevice(full, 'gearWheel').carried).toEqual(['grenade', 'iceWall']);
    expect(buildDevice(devices(100, {}, ['grenade']), 'gearWheel').carried).toEqual(['grenade', 'gearWheel']);
    expect(buildDevice({ ...full, research: ['backpack1'] }, 'gearWheel').carried).toEqual(['grenade', 'iceWall', 'gearWheel']);
  });

  it('se mejoran hasta el nivel 5: cada nivel cuesta lo que su paso de la ballesta (0.31.0)', () => {
    expect(DEVICES).toMatchObject({ maxLevel: 5, levelPrices: WORKSHOP.prices.cord.slice(1) });
    let wallet = devices(300, { caltrops: 1 });
    expect(nextDeviceLevel(wallet, 'caltrops')).toEqual({ level: 2, cost: 30 });
    for (let level = 2; level <= 5; level++) wallet = upgradeDevice(wallet, 'caltrops');
    expect(wallet).toEqual({ gears: 300 - 280, devices: { caltrops: 5 }, carried: [], research: [] });
    expect(deviceUpgradeBlocker(wallet, 'caltrops')).toBe('max-level');
    expect(upgradeDevice(wallet, 'caltrops')).toBe(wallet);
  });

  it('sin tenerlo o sin engranajes no se mejora; el rotulo avisa solo de lo que se puede pagar', () => {
    expect(deviceUpgradeBlocker(devices(99), 'gearWheel')).toBe('not-owned');
    const poor = devices(29, { gearWheel: 1 });
    expect(deviceUpgradeBlocker(poor, 'gearWheel')).toBe('gears');
    expect(upgradeDevice(poor, 'gearWheel')).toBe(poor);
    expect(canImproveDevice(poor, 'gearWheel')).toBe(false);
    expect(canImproveDevice(devices(30, { gearWheel: 1 }), 'gearWheel')).toBe(true);
    expect(canImproveDevice(devices(GEAR_WHEEL.price), 'gearWheel')).toBe(true);
    expect(canImproveDevice(devices(999, { gearWheel: 5 }), 'gearWheel')).toBe(false);
  });

  it('la traca no se fabrica: se gana hecha, sin pagar, y sale en el Taller desde entonces (TK-04)', () => {
    const rich = devices(999, {}, ['grenade']);
    expect(devicePrice('firecracker')).toBeNull();
    expect(buildBlocker(rich, 'firecracker')).toBe('gift');
    expect(buildDevice(rich, 'firecracker')).toBe(rich);
    expect(canImproveDevice(rich, 'firecracker')).toBe(false);
    expect(workshopDevices(rich.devices)).toEqual(['gearWheel', 'caltrops']);
    const given = giveDevice(rich, 'firecracker');
    expect(given).toEqual({ gears: 999, devices: { firecracker: 1 }, carried: ['grenade', 'firecracker'], research: [] });
    expect(workshopDevices(given.devices)).toEqual(['gearWheel', 'caltrops', 'firecracker']);
    expect(giveDevice(given, 'firecracker')).toBe(given);
    expect(nextDeviceLevel(given, 'firecracker')).toEqual({ level: 2, cost: 30 });
    expect(giveDevice(devices(0, {}, ['grenade', 'iceWall']), 'firecracker').carried).toEqual(['grenade', 'iceWall']);
  });

  it('lo guardado: solo los que existen, con un nivel que existe', () => {
    expect(sanitizeDevices({ caltrops: 5, nada: 2, gearWheel: 6 })).toEqual({ caltrops: 5 });
    expect(sanitizeDevices(['caltrops'])).toEqual({});
    expect(sanitizeDevices('x')).toEqual({});
  });
});
