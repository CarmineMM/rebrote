import { afterEach, describe, expect, it } from 'vitest';
import { BRAIN, CALTROPS, CLONE, CREEPER, CROSSBOW, ELK_CLONER, ENEMIES, MINE, SHIELD, SHOOTER } from '../config/balance';
import { enemyMaxHp, spawnEnemy, type Enemy } from '../core/combat';
import { createMatch, createMine, createPlant } from '../core/match';
import { createShooter, type Shooter } from '../core/plants';
import { setLanguage } from '../../i18n';
import { createCrossbow } from '../core/gadgets';
import { fullThrottleAt } from '../core/throttle';
import { createAntiair } from '../core/antiair';
import { createSlingshot } from '../core/slingshot';
import { napped } from '../core/nap';
import { antiairInfo, caltropsInfo, crossbowInfo, enemyInfo, formatNumber, mineInfo, shooterInfo, slingshotInfo, wallInfo } from './entityInfo';

const cell = { lane: 2, col: 3 };
const shooter = (over: Partial<Shooter> = {}): Shooter => ({ ...createShooter(), ...over });
const enemy = (kind: Enemy['kind'], level = 1, haste = 1): Enemy => spawnEnemy(createMatch(), kind, 1, 6, undefined, haste, level).enemies[0];
const stat = (info: { stats: { label: string; value: string; note?: string }[] }, label: string) => info.stats.find((s) => s.label === label);

describe('numeros de la ficha (T-010)', () => {
  it('coma decimal, sin ceros de sobra', () => {
    expect(formatNumber(57.5)).toBe('57,5');
    expect(formatNumber(115)).toBe('115');
    expect(formatNumber(135.125)).toBe('135,1');
    expect(formatNumber(0.2875, 2)).toBe('0,29');
    expect(formatNumber(1.25, 2)).toBe('1,25');
    expect(formatNumber(-0.01)).toBe('0');
  });
});

describe('ficha de una disparadora', () => {
  it('la de siempre: nombre, nivel con su tope, vida, dano, cadencia y alcance', () => {
    const info = shooterInfo(createPlant(), cell, 5);
    expect(info).toMatchObject({
      id: 'planta:2:3',
      tone: 'plant',
      title: 'Disparadora',
      subtitle: 'Un cañón',
      level: { value: 1, medalTier: null, note: 'Tope 5' },
      hp: { current: 300, max: 300 },
      tags: [],
    });
    expect(stat(info, 'Daño')).toEqual({ label: 'Daño', value: '20 por disparo', note: undefined });
    expect(stat(info, 'Cadencia')).toMatchObject({ value: 'Cada 1,4 s', note: '0,71 disparos por segundo' });
    expect(stat(info, 'Daño por segundo')?.value).toBe('14,3');
    expect(stat(info, 'Alcance')).toBeDefined();
  });

  it('antes de poder subir de nivel no dice el tope', () => {
    expect(shooterInfo(createPlant(), cell, null).level?.note).toBeNull();
  });

  it('a toda marcha (T-106), los numeros de ahora mismo y lo que le queda, tambien en la ballesta', () => {
    const throttle = { ...fullThrottleAt(5), ms: 41_300 };
    const dps = (info: ReturnType<typeof shooterInfo>) => Number(stat(info, 'Daño por segundo')?.value.replace(',', '.'));
    const [calm, rushed] = [shooterInfo(createPlant(), cell, 5), shooterInfo(createPlant(), cell, 5, 1, [], throttle)];
    // Pega 4,5 veces y dispara el doble de seguido.
    expect(dps(rushed) / dps(calm)).toBeCloseTo(9, 1);
    const tag = { text: 'A toda marcha: cadencia +100 %, daño +350 % (42 s de ataque)', tone: 'nursery' };
    expect(rushed.tags).toContainEqual(tag);
    expect(calm.tags).not.toContainEqual(tag);
    expect(crossbowInfo(createCrossbow(), cell, undefined, throttle).tags).toContainEqual(tag);
  });

  it('una fusionada de fuego de nivel 5: dano del disparo entero, semillas, quemadura y medallita de plata', () => {
    const plant = { ...createPlant(shooter({ element: 'fire', cannons: 3, level: 5 })), hp: 412.4 };
    const info = shooterInfo(plant, cell, 5);
    expect(info).toMatchObject({ tone: 'fire', title: 'Disparadora de fuego', subtitle: '3 cañones fusionados', level: { value: 5, medalTier: 1 } });
    // 20 x 3,5 (tres canones) x 3,77 (nivel 5, con su premio: 1,28^3 x 1,8, T-035 y 0.30.21) x 1,1 (fuego, T-069) = 290,7, en
    // tres semillas. La quemadura no lleva el 10 % del fuego ni los canones: 9 x 3,77 = 34.
    expect(stat(info, 'Daño')).toMatchObject({ value: '290,7 por disparo', note: '3 semillas de 96,9' });
    expect(stat(info, 'Quemadura')).toMatchObject({ value: 'Hasta 34 por segundo', note: '11,3 por semilla, hasta 3 semillas; dura 3 s' });
    expect(info.hp).toEqual({ current: 413, max: 1013 }); // 1125 x 0,9 (fuego, T-069)
  });

  it('la de hielo dice cuanto frena', () => {
    const info = shooterInfo(createPlant(shooter({ element: 'ice', cannons: 2 })), cell, 5);
    expect(stat(info, 'Frena')).toMatchObject({ value: 'Hasta un 30 %', note: '10 % por semilla, hasta 3 semillas; dura 2,5 s' });
  });
});

describe('ficha de una mina', () => {
  it('esperando: alcance, conteo y lo que hace al explotar', () => {
    const info = mineInfo(createMine('fire'), cell);
    expect(info).toMatchObject({ id: 'mina:2:3', tone: 'fire', title: 'Mina de fuego', level: null, hp: { current: MINE.hp, max: MINE.hp } });
    expect(info.tags).toEqual([{ text: 'Esperando a un enemigo', tone: 'calm' }]);
    expect(stat(info, 'Daño')?.value).toBe('200 a cada enemigo');
  });

  it('contando, avisa de cuanto le falta; la de hielo frena', () => {
    const info = mineInfo({ ...createMine('ice'), fuseMs: 1240 }, cell);
    expect(info.tags).toEqual([{ text: '¡Explota en 1,24 s!', tone: 'alert' }]);
    expect(stat(info, 'Frena')).toMatchObject({ value: 'Un 70 %', note: 'durante 4 s' });
    expect(stat(info, 'Daño')).toBeUndefined();
  });
});

describe('escudo (T-024)', () => {
  it('la disparadora con escudo: su nombre, el doble de vida y que para lo de detras', () => {
    const info = shooterInfo(createPlant(shooter({ element: 'shield' })), cell, 5);
    expect(info).toMatchObject({ tone: 'shield', title: 'Disparadora con escudo', hp: { current: SHOOTER.hp * 2, max: SHOOTER.hp * 2 } });
    expect(stat(info, 'Para')?.value).toBe('Lo que disparan a lo de detrás');
    expect(stat(info, 'Daño')?.value).toBe('20 por disparo');
  });

  it('el muro: no ataca, para lo de detras, se arrastra a una disparadora y avisa de su desgaste', () => {
    const full = wallInfo({ kind: 'wall', hp: SHIELD.wallHp }, cell, true);
    expect(full).toMatchObject({ id: 'muro:2:3', tone: 'shield', title: 'Muro', level: null, hp: { current: SHIELD.wallHp, max: SHIELD.wallHp }, tags: [] });
    expect(stat(full, 'Ataque')?.value).toBe('No ataca');
    expect(stat(full, 'Para')).toBeDefined();
    expect(stat(full, 'Arrastrarlo')).toBeDefined();
    expect(full.about).toContain('infundirle escudo');
    expect(wallInfo({ kind: 'wall', hp: SHIELD.wallHp * 0.5 }, cell, true).tags).toEqual([{ text: 'Agrietado', tone: 'calm' }]);
    expect(wallInfo({ kind: 'wall', hp: SHIELD.wallHp * 0.2 }, cell, true).tags).toEqual([{ text: '¡A punto de romperse!', tone: 'alert' }]);
  });

  it('la ballesta (T-064): artilugio de Ada, su daño al primero, lo que atraviesa y, sin mejorar, sus dos partes en el nivel 1', () => {
    const info = crossbowInfo({ ...createCrossbow(), hp: CROSSBOW.hp / 2 }, cell);
    expect(info).toMatchObject({ id: 'ballesta:2:3', title: 'Ballesta', subtitle: 'Artilugio de Ada', level: null, hp: { current: CROSSBOW.hp / 2, max: CROSSBOW.hp } });
    expect(stat(info, 'Daño')?.value).toBe(`${CROSSBOW.damage} al primero`);
    expect(stat(info, 'Atraviesa')?.value).toBe(`Un tercio a los ${CROSSBOW.pierce} siguientes`);
    expect(stat(info, 'Atraviesa')?.note).toBe(`${formatNumber(CROSSBOW.damage * CROSSBOW.pierceShare)} a cada enemigo`);
    expect(info.tags).toEqual([{ text: 'Cuerda nivel 1 · Virote nivel 1', tone: 'calm' }]);
  });

  it('la ballesta con mejoras del Taller (T-073): sus numeros de verdad y el nivel de cada una (0.31.6)', () => {
    const info = crossbowInfo(createCrossbow(), cell, { cord: 2, bolt: 5 });
    expect(info.level).toBeNull();
    expect(stat(info, 'Daño')?.value).toBe('1470 al primero');
    expect(stat(info, 'Atraviesa')?.note).toBe(`${formatNumber(1470 / 3)} a cada enemigo`);
    expect(stat(info, 'Cadencia')?.value).toMatch(/3,6/);
    expect(info.tags).toEqual([{ text: 'Cuerda nivel 3 · Virote nivel 6', tone: 'nursery' }]);
  });

  it('el muro, antes de poder infundir el escudo (brote 2, T-037), no habla de infundir', () => {
    const info = wallInfo({ kind: 'wall', hp: SHIELD.wallHp }, cell, false);
    expect(stat(info, 'Arrastrarlo')).toBeUndefined();
    expect(info.about).not.toMatch(/infund/i);
  });
});

describe('ficha de un enemigo', () => {
  it('un gusano de nivel 1 con la fuerza de T-010 (+10 %)', () => {
    const info = enemyInfo(enemy('worm'));
    expect(info).toMatchObject({ tone: 'worm', title: 'Gusano', level: { value: 1, medalTier: null, note: null }, hp: { current: 110, max: 110 } });
    expect(stat(info, 'Mordisco')).toEqual({ label: 'Mordisco', value: '55', note: 'cada 1 s' });
    expect(stat(info, 'Velocidad')).toEqual({ label: 'Velocidad', value: '0,25 casillas/s', note: 'cruza el jardín en 36 s' });
    expect(stat(info, 'Recompensa')?.value).toBe(`${ENEMIES.worm.reward} monedas`);
  });

  it('su nivel (sin nota de tramo desde T-035) y lo que le pasa ahora: quemado, frenado y acelerado', () => {
    const armored = { ...enemy('armored', 10, 1.25), burn: { dps: 8, ms: 1000 }, slow: { amount: 0.3, ms: 500 }, attackMs: 200 };
    const info = enemyInfo(armored);
    expect(info.level).toEqual({ value: 10, medalTier: 2, note: null });
    expect(info.hp?.max).toBe(Math.round(enemyMaxHp('armored', 10)));
    expect(info.tags.map((t) => t.tone)).toEqual(['alert', 'fire', 'ice', 'haste']);
    expect(info.tags.map((t) => t.text)).toEqual(['Mordiendo', 'Quemado: −8 por segundo', 'Frenado un 30 %', 'Acelerado +25 %']);
  });

  it('el escupidor dice su alcance', () => {
    expect(stat(enemyInfo(enemy('spitter')), 'Escupitajo')?.note).toBe('cada 1,8 s, a 2,6 casillas');
  });

  it('Creeper: sin nivel, con su golpe, su proximo salto y su fase', () => {
    const boss = enemy('creeper');
    const info = enemyInfo(boss);
    expect(info).toMatchObject({ tone: 'creeper', title: 'Creeper', subtitle: 'Jefe del brote 1', level: null, hp: { current: 2618, max: 2618 } });
    expect(stat(info, 'Mordisco')?.value).toBe('129,3');
    expect(stat(info, 'Golpe al caer')?.value).toBe('165');
    expect(stat(info, 'Próximo salto')?.value).toBe('Al bajar del 80 % de vida');
    expect(stat(info, 'Recompensa')).toBeUndefined();
    const angry = enemyInfo({ ...boss, hp: 1000, jumpsUsed: CREEPER.jumpAt.length });
    expect(angry.subtitle).toBe('Jefe del brote 1 · fase 2');
    expect(angry.tags[0]).toEqual({ text: '¡Furioso!', tone: 'alert' });
    expect(stat(angry, 'Próximo salto')?.value).toBe('Ya no salta más');
  });

  it('la de un jefe acaba con lo que cuenta Boxer del virus de verdad; las demas no (T-032)', () => {
    expect(enemyInfo(enemy('creeper')).lore).toMatch(/^Creeper \(1971\) fue el primer gusano informático/);
    expect(enemyInfo(enemy('worm')).lore).toBeNull();
    expect(shooterInfo(createPlant(shooter()), cell, 5).lore).toBeNull();
    expect(mineInfo(createMine('ice'), cell).lore).toBeNull();
  });
});

describe('ficha de las tropas del brote 2 (T-025)', () => {
  it('los Copycat dicen que dejan una copia al caer', () => {
    for (const [kind, title] of [
      ['copycat', 'Copycat'],
      ['copycatArmored', 'Copycat acorazado'],
      ['copycatSpitter', 'Copycat escupidor'],
    ] as const) {
      const info = enemyInfo(enemy(kind));
      expect(info, kind).toMatchObject({ tone: kind, title });
      expect(stat(info, 'Al caer')?.value, kind).toBe('Deja una copia');
      expect(stat(info, 'Recompensa')?.value, kind).toBe(`${ENEMIES[kind].reward} monedas`);
      expect(info.about, kind).toMatch(/copia pequeña y débil, una sola vez/);
    }
    expect(stat(enemyInfo(enemy('copycatSpitter')), 'Escupitajo')?.note).toBe('cada 1,8 s, a 2,6 casillas');
  });

  it('la copia: su nombre, pequena y debil, con su vida y su moneda, y sin dejar otra', () => {
    const clone: Enemy = { ...enemy('copycatArmored', 4), clone: true, hp: enemyMaxHp('copycatArmored', 4, true) };
    const info = enemyInfo(clone);
    expect(info).toMatchObject({ tone: 'copycatArmored', title: 'Copia acorazada', subtitle: 'Pequeña y débil' });
    expect(info.hp?.max).toBe(Math.round(enemyMaxHp('copycatArmored', 4) * CLONE.hp));
    expect(stat(info, 'Al caer')).toBeUndefined();
    expect(stat(info, 'Recompensa')?.value).toBe(`${CLONE.reward} monedas`);
    expect(info.about).toBe('Salió de un Copycat al caer. Ataca como él, con el 30 % de la vida y el 50 % de la fuerza de un Copycat de su nivel, y ya no deja otra copia.');
  });

  it('el Minstrel: su verso, su distancia, y si recita o toma aire', () => {
    const Minstrel = enemy('minstrel');
    const info = enemyInfo(Minstrel);
    expect(info).toMatchObject({ tone: 'minstrel', title: 'Minstrel', subtitle: 'Recita versos', tags: [] });
    expect(stat(info, 'Verso')).toEqual({ label: 'Verso', value: '23,1', note: 'a cada cosa, cada 3,6 s, desde 3,5 casillas' });
    expect(info.about).toMatch(/^Se para a 3,5 casillas/);
    expect(info.about).toMatch(/Solo la para un escudo/);
    expect(enemyInfo({ ...Minstrel, attackMs: ENEMIES.minstrel.warnMs + 500 }).tags).toEqual([{ text: 'Recitando', tone: 'alert' }]);
    expect(enemyInfo({ ...Minstrel, attackMs: ENEMIES.minstrel.warnMs - 100 }).tags).toEqual([{ text: '¡Toma aire!', tone: 'alert' }]);
  });
});

describe('ficha de Elk Cloner (T-026)', () => {
  it('sin nivel, con su apodo, su mordisco, su verso, su poema entero y cuantos versos le faltan', () => {
    const boss = enemy('elkCloner');
    const info = enemyInfo(boss);
    expect(info).toMatchObject({ tone: 'elkCloner', title: 'Elk Cloner', subtitle: 'El Poeta · jefe del brote 2', level: null });
    expect(info.hp?.max).toBe(Math.round(enemyMaxHp('elkCloner')));
    expect(stat(info, 'Mordisco')?.value).toBe(formatNumber(ENEMIES.elkCloner.biteDamage * 1.1));
    expect(stat(info, 'Verso')).toEqual({ label: 'Verso', value: formatNumber(ENEMIES.elkCloner.verseDamage * 1.1), note: 'a cada cosa de su carril, cada 3,5 s' });
    expect(stat(info, 'Poema entero')?.note).toBe(`por los cinco carriles, cada ${ELK_CLONER.poemEvery} versos, tras 5 s de aviso`);
    expect(stat(info, 'Próximo poema')?.value).toBe(`Dentro de ${ELK_CLONER.poemEvery} versos`);
    expect(stat(info, 'Al caer')?.value).toBe('¡Ganas la partida!');
    expect(stat(info, 'Recompensa')).toBeUndefined();
    expect(info.about).toMatch(/solo lo para un escudo/);
    expect(info.lore).toMatch(/^Elk Cloner \(1982\)/);
  });

  it('mientras anuncia el poema lo dice, y la siguiente vez que recite es el poema', () => {
    const boss = enemy('elkCloner');
    const warning = enemyInfo({ ...boss, recital: { ms: 0, sung: ELK_CLONER.poemEvery, poemMs: 2000 } });
    expect(warning.tags[0]).toEqual({ text: '¡Anuncia el poema entero!', tone: 'alert' });
    expect(stat(warning, 'Próximo poema')?.value).toBe('¡Ya lo está recitando!');
    expect(stat(enemyInfo({ ...boss, recital: { ms: 3000, sung: ELK_CLONER.poemEvery - 1, poemMs: null } }), 'Próximo poema')?.value).toBe('Tras el próximo verso');
  });
});

describe('ficha de Brain (T-039)', () => {
  it('su apodo, su salto con el descanso de su fase y lo que lo descubre; oculto, lo dice', () => {
    const boss = enemy('brain');
    const info = enemyInfo(boss);
    expect(info).toMatchObject({ tone: 'brain', title: 'Brain', subtitle: 'El Cerebro · jefe del brote 3', level: null });
    expect(info.hp?.max).toBe(Math.round(enemyMaxHp('brain')));
    expect(stat(info, 'Salto')).toEqual({ label: 'Salto', value: `${BRAIN.hopLength} casillas`, note: 'y 3 s en tierra' });
    expect(stat(info, 'Lo descubren')?.value).toBe('Un escudo, una mina o la granada');
    expect(stat(info, 'Lo ven')).toBeUndefined();
    expect(info.tags.map((tag) => tag.text)).toContain('Oculto: las plantas no lo ven');
    expect(info.about).toContain('Solo lo para un escudo');
  });

  it('en su fase 2 lo dice y descansa menos', () => {
    const boss = { ...enemy('brain'), hp: enemyMaxHp('brain') * 0.3 };
    const info = enemyInfo(boss);
    expect(info.subtitle).toBe('El Cerebro · jefe del brote 3 · fase 2');
    expect(stat(info, 'Salto')?.note).toBe('y 2,4 s en tierra');
  });
});

describe('ficha de una tropa que vuelve en otro brote (T-041, MT-02)', () => {
  afterEach(() => setLanguage('es'));
  const recruited = (kind: Enemy['kind'], level = 1): Enemy => spawnEnemy(createMatch(0, 0, 'morris'), kind, 1, 6, undefined, 1, level).enemies[0];

  it('mismo nombre y mismos numeros, con una pastilla que dice quien la recluto', () => {
    for (const kind of ['worm', 'copycat', 'minstrel', 'lurker', 'skipper'] as const) {
      const original = enemyInfo(enemy(kind, 4));
      const info = enemyInfo(recruited(kind, 4));
      expect(info.title).toBe(original.title);
      expect(info.subtitle).toBe(original.subtitle);
      expect(info.stats).toEqual(original.stats);
      expect(info.hp).toEqual(original.hp);
      expect(info.tags[0]).toEqual({ text: 'Reclutado por Morris', tone: 'recruit' });
      expect(original.tags.some((tag) => tag.tone === 'recruit')).toBe(false);
    }
  });

  it('en ingles', () => {
    setLanguage('en');
    expect(enemyInfo(recruited('worm')).tags[0]).toEqual({ text: 'Recruited by Morris', tone: 'recruit' });
  });
});

describe('ficha en ingles (T-011)', () => {
  afterEach(() => setLanguage('es'));

  it('mismos numeros, con punto decimal, "%" pegado y sus textos', () => {
    setLanguage('en');
    const fire = shooterInfo(createPlant(shooter({ element: 'fire', cannons: 3, level: 5 })), cell, 5);
    expect(fire).toMatchObject({ title: 'Fire shooter', subtitle: '3 fused barrels', level: { note: 'Cap 5' } });
    expect(stat(fire, 'Damage')).toMatchObject({ value: '290.7 per shot', note: '3 seeds of 96.9' });
    expect(stat(fire, 'Burn')).toMatchObject({ value: 'Up to 34 per second', note: '11.3 per seed, up to 3 seeds; lasts 3 s' });
    const ice = shooterInfo(createPlant(shooter({ element: 'ice', cannons: 2 })), cell, 5);
    expect(stat(ice, 'Slows')).toMatchObject({ value: 'Up to 30%', note: '10% per seed, up to 3 seeds; lasts 2.5 s' });
    const mine = mineInfo({ ...createMine('fire'), fuseMs: 1240 }, cell);
    expect(mine.tags).toEqual([{ text: 'Explodes in 1.24 s!', tone: 'alert' }]);
    const armored = enemyInfo(enemy('armored', 10));
    expect(armored).toMatchObject({ title: 'Armored worm', level: { value: 10, note: null } });
    expect(enemyInfo(enemy('minstrel'))).toMatchObject({ title: 'Minstrel', subtitle: 'Recites verses' });
    expect(stat(enemyInfo(enemy('minstrel')), 'Verse')?.note).toBe('to each thing, every 3.6 s, from 3.5 tiles');
    expect(enemyInfo({ ...enemy('copycat'), clone: true })).toMatchObject({ title: 'Copycat copy', subtitle: 'Small and weak' });
  });
});

describe('ficha de Morris y de lo que acelera la sobrecarga (T-042)', () => {
  afterEach(() => setLanguage('es'));

  it('Morris: el Imparable, sin nivel, que no se para a morder y suelta gusanos cada vez mas seguido', () => {
    const info = enemyInfo(enemy('morris'));
    expect(info).toMatchObject({ tone: 'morris', title: 'Morris', subtitle: 'El Imparable · jefe del brote 4', level: null });
    expect(stat(info, 'Al morder')).toMatchObject({ value: 'Sigue a media marcha', note: 'nada lo para' });
    expect(stat(info, 'Gusanos')).toMatchObject({ value: 'Uno cada 1,5 s', note: 'cada vez más seguido, hasta uno cada 0,4 s' });
    expect(info.lore).not.toBeNull();
    setLanguage('en');
    expect(enemyInfo(enemy('morris'))).toMatchObject({ subtitle: 'The Unstoppable · outbreak 4 boss' });
  });

  it('su retirada (T-051): la cuenta, y dice cuando se retira, cuando esta bajo tierra y, despues, lo que acelera', () => {
    const morris = enemy('morris');
    expect(stat(enemyInfo(morris), 'Con poca vida')).toMatchObject({
      value: 'Al 30 %, se retira',
      note: 'retrocede hasta 2 casillas, cambia de carril bajo tierra y vuelve con un 30 % más de vida y un 40 % más rápido',
    });
    const retreat = { stage: 'back' as const, ms: 0, from: 6, to: 8, fromLane: 1, toLane: 3 };
    expect(enemyInfo({ ...morris, retreat }).tags).toContainEqual({ text: '¡Se retira!', tone: 'alert' });
    expect(enemyInfo({ ...morris, retreat: { ...retreat, stage: 'burrow', ms: 800 } }).tags).toContainEqual({ text: 'Bajo tierra: no le dan las balas', tone: 'alert' });
    const done = enemyInfo({ ...morris, haste: 1.4, retreat: { ...retreat, stage: 'done' } });
    expect(done.tags).toContainEqual({ text: 'Acelerado +40 %', tone: 'haste' });
    expect(done.tags.some((tag) => tag.text === '¡Se retira!')).toBe(false);
    expect(stat(done, 'Velocidad')?.value).toBe(`${formatNumber(ENEMIES.morris.speed * 1.4, 2)} casillas/s`);
  });

  it('con la sobrecarga encendida, la ficha de una tropa dice lo que la acelera; la de Morris no', () => {
    expect(enemyInfo(enemy('worm'), true).tags).toContainEqual({ text: 'Sobrecarga: +25 %', tone: 'haste' });
    expect(enemyInfo(enemy('worm'), false).tags.some((tag) => tag.text.startsWith('Sobrecarga'))).toBe(false);
    expect(enemyInfo(enemy('morris'), true).tags.some((tag) => tag.text.startsWith('Sobrecarga'))).toBe(false);
  });
});

describe('ficha del Brick (T-079)', () => {
  afterEach(() => setLanguage('es'));

  it('su vida, su escudo, que cubre a las demas y con que se le responde', () => {
    const info = enemyInfo(enemy('brick', 4));
    expect(info).toMatchObject({ tone: 'brick', title: 'Brick', subtitle: 'Detrás de su plancha', hp: { max: Math.round(enemyMaxHp('brick', 4)) } });
    expect(stat(info, 'Escudo')).toEqual({ label: 'Escudo', value: 'Las semillas le hacen el 50 %', note: 'el virote, la quemadura, las minas, la granada y el hielo le llegan enteros' });
    expect(stat(info, 'A cubierto')?.value).toBe('Las demás tropas, detrás');
    expect(stat(info, 'Se le responde')?.value).toBe('Con la ballesta o el fuego');
    expect(stat(info, 'Velocidad')?.value).toBe('0,08 casillas/s');
    expect(info.about).toMatch(/el 50 % de su daño/);
    expect(info.about).toMatch(/ballesta/);
  });

  it('la tropa que va a cubierto lo dice en su pastilla; las demas, no', () => {
    expect(enemyInfo(enemy('copycat'), false, true).tags).toContainEqual({ text: 'A cubierto tras un Brick', tone: 'calm' });
    expect(enemyInfo(enemy('copycat')).tags.some((tag) => tag.text.startsWith('A cubierto'))).toBe(false);
  });

  it('en ingles', () => {
    setLanguage('en');
    const info = enemyInfo(enemy('brick', 4));
    expect(info).toMatchObject({ title: 'Brick', subtitle: 'Behind its iron plate' });
    expect(stat(info, 'Shield')?.value).toBe('Seeds deal 50%');
    expect(enemyInfo(enemy('copycat'), false, true).tags).toContainEqual({ text: 'In cover behind a Brick', tone: 'calm' });
  });
});

describe('ficha de los abrojos de Ada (T-081)', () => {
  it('sin vida (nadie los muerde): cuanto pinchan, cuando se gastan y, al final, que se gastan', () => {
    const cell = { lane: 2, col: 6 };
    const fresh = caltropsInfo({ ...cell, dps: CALTROPS.dps, ms: CALTROPS.durationMs, fullMs: CALTROPS.durationMs }, cell);
    expect(fresh.hp).toBeNull();
    expect(fresh.tone).toBe('caltrops');
    expect(fresh.stats.map((s) => s.value).join(' ')).toContain(String(CALTROPS.dps));
    expect(fresh.tags).toEqual([]);
    expect(caltropsInfo({ ...cell, dps: CALTROPS.dps, ms: 2000, fullMs: CALTROPS.durationMs }, cell).tags).toHaveLength(1);
  });
});

describe('ficha de Spotter (T-108)', () => {
  it('dice que hace, sus numeros y que un muro delante lo para', () => {
    const info = enemyInfo(enemy('spotter'));
    expect(info).toMatchObject({ title: 'Spotter', tone: 'spotter', hp: { current: 682, max: 682 }, tags: [] });
    expect(stat(info, 'Disparo')).toEqual({ label: 'Disparo', value: '143', note: 'cada 5,5 s, a 5,6 casillas' });
    expect(stat(info, 'Antes apunta')?.value).toBe('Durante 2 s');
    expect(stat(info, 'Se le responde')?.value).toBe('Un muro delante lo para');
    expect(stat(info, 'Recompensa')?.value).toBe('25 monedas');
    expect(info.about).toContain('5,6 casillas');
  });

  it('la pastilla dice si apunta o si espera para volver a apuntar', () => {
    const still = { ...enemy('spotter'), attackMs: 1500 };
    expect(enemyInfo({ ...still, aim: cell }).tags).toEqual([{ text: 'Apuntando', tone: 'alert' }]);
    expect(enemyInfo(still).tags).toEqual([{ text: 'Buscando blanco', tone: 'alert' }]);
  });
});

describe('ficha de Dropper (T-117)', () => {
  it('dice que suelta, cuanto tarda en caer, que solo la alcanza lo que tira hacia arriba (T-118) y que se va sin quitar vidas', () => {
    const info = enemyInfo(enemy('dropper'));
    expect(info).toMatchObject({ title: 'Dropper', tone: 'dropper', hp: { current: 165, max: 165 } });
    expect(stat(info, 'Carga')).toMatchObject({ value: '16,5' });
    expect(info.stats.map((s) => `${s.value} ${s.note ?? ''}`).join(' ')).toContain('1,2 s');
    expect(stat(info, 'Recompensa')?.value).toBe('25 monedas');
    expect(stat(info, 'La alcanza')?.value).toBe('Solo lo que tira hacia arriba');
  });

  it('las pastillas: volando y las cargas que le quedan', () => {
    const tags = (load: number) => enemyInfo({ ...enemy('dropper'), load }).tags.map((tag) => tag.text);
    expect(tags(3)).toHaveLength(2);
    expect(tags(3)[0]).toMatch(/vuela/i);
    expect(tags(3)[1]).toContain('3');
    expect(tags(1)[1]).toContain('1');
  });
});

describe('ficha de la dionea (T-118)', () => {
  const cell = { lane: 1, col: 1 };

  it('dice a que alcanza, su dano con el nivel del Laboratorio y sus tres carriles', () => {
    const info = antiairInfo(createAntiair(), cell, { antiair: 4 });
    expect(info).toMatchObject({ title: 'Dionea', tone: 'plant', level: { value: 5 }, hp: { current: 300, max: 300 } });
    expect(stat(info, 'Alcanza a')?.value).toBe('Solo lo que vuela');
    expect(stat(info, 'Daño')?.value).toContain('4938');
    expect(stat(info, 'Alcance')?.value).toMatch(/carril/);
    expect(info.tags).toHaveLength(1);
  });

  it('recien conseguida no lleva pastillas; dormida, en femenino', () => {
    expect(antiairInfo(createAntiair(), cell).tags).toEqual([]);
    expect(antiairInfo(napped(createAntiair()), cell).tags[0].text).toMatch(/dormida/i);
  });
});

describe('ficha del Tirachinas contra lo que vuela (T-126)', () => {
  const air = (element: 'fire' | 'ice' | null, flyers = true) => stat(slingshotInfo({ ...createSlingshot(10), element }, cell, { fork: 5, vine: 5 }, [], null, flyers), 'A lo que vuela');

  it('dice lo que le quita, y que el fuego y el hielo no le llegan; donde no vuela nada, ni lo nombra', () => {
    expect(air(null)).toMatchObject({ value: expect.stringMatching(/ de daño$/), note: 'el 40 % de lo del primero' });
    expect(air('fire')?.note).toContain('no lo quema');
    expect(air('ice')?.note).toContain('no lo frena');
    expect(air(null, false)).toBeUndefined();
  });
});
