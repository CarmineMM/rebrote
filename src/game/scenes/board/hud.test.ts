import { describe, expect, it } from 'vitest';
import { BOARD, CODE_RED, ENEMIES, NIMDA, SASSER } from '../../config/balance';
import { springAmbush } from '../../core/ambush';
import { spawnEnemy } from '../../core/combat';
import { createMatch } from '../../core/match';
import { roundCount } from '../../core/outbreaks';
import { bossRoundIndex } from '../../core/rounds';
import { newTide } from '../../core/tide';
import { CANCEL_STEPS, TIDE_STEPS, bossInfo, overloadInfo, powersInfo, roundInfo } from './hud';

describe('lo que la escena cuenta al HUD (T-059)', () => {
  it('la ronda de una partida nueva: la 1, en preparacion, con su total y la del jefe', () => {
    const match = createMatch();
    const info = roundInfo(match);
    expect(info.number).toBe(1);
    expect(info.total).toBe(roundCount(match.outbreak));
    expect(info.bossRound).toBe((bossRoundIndex(match.outbreak) ?? -1) + 1);
    expect(info.phase).toBe('prep');
    expect(info.prepSeconds).toBeGreaterThan(0);
  });

  it('el dia de la derrota obligada (T-124) nada promete semillas ni anuncia al jefe hasta que llega', () => {
    const attempt = createMatch(0, 2, 'slammer', false, [], 1, undefined, undefined, undefined, undefined, false, undefined, true);
    const earned = { ...attempt, seeds: { ...attempt.seeds, earned: 120 } };
    expect(roundInfo(earned)).toMatchObject({ number: 3, bossRound: 5, seeds: 0 });
    expect(roundInfo({ ...earned, ambush: null }).seeds).toBe(120);
    expect(roundInfo(springAmbush(earned, 2, 15_000, 9)!)).toMatchObject({ bossRound: 3, seeds: 0 });
  });

  it('sin jefe en el tablero ni antes, no hay barra', () => {
    expect(bossInfo(createMatch(), null, false)).toBeNull();
  });

  it('con el jefe en el tablero, su vida; si cae, la barra se queda a 0; si se escapo, como estaba', () => {
    const withBoss = spawnEnemy(createMatch(), 'creeper', 2, 8);
    const info = bossInfo(withBoss, null, false);
    expect(info?.kind).toBe('creeper');
    expect(info?.hp).toBeGreaterThan(0);
    const after = createMatch();
    expect(bossInfo(after, info, false)?.hp).toBe(0);
    expect(bossInfo(after, info, true)).toEqual(info);
  });

  it('Code Red (T-089): la marea de su barra se vacia y se llena a saltos, late justo antes de cambiar y marca donde se enfurece', () => {
    const start = spawnEnemy(createMatch(0, 7, 'codeRed'), 'codeRed', 2, 8);
    const at = (left: number, stage: 'high' | 'low' = 'high') => {
      const tide = { ...newTide(), stage, ms: newTide().stageMs * left };
      return bossInfo({ ...start, round: { ...start.round, tide } }, null, false)?.tide;
    };
    expect(at(1)).toMatchObject({ stage: 'high', left: 1, turning: false, stepMs: newTide().stageMs / TIDE_STEPS });
    expect(at(0.5)?.left).toBe(0.5);
    // Entre salto y salto no cambia nada: el HUD no se avisa en cada fotograma.
    expect(at(0.499)).toEqual(at(0.46));
    expect(at(CODE_RED.warnMs / newTide().stageMs)?.turning).toBe(true);
    expect(at(1, 'low')?.stage).toBe('low');
    expect(bossInfo(start, null, false)?.jumpAt).toEqual([CODE_RED.enragedBelow]);
    expect(bossInfo(spawnEnemy(createMatch(), 'creeper', 2, 8), null, false)?.tide).toBeNull();
  });

  it('Nimda (T-094): sus cinco puertas, cada una donde se cierra, las que perdio y si esta asomado, entre una y otra o a pie', () => {
    const start = spawnEnemy(createMatch(0, 7, 'nimda'), 'nimda', 2, 6.5);
    const bar = (stage: 'away' | 'peek' | 'afoot', closed: number) => {
      const doorFight = { stage, ms: 700, stageMs: 1_500, closed, troopMs: 0, turns: 0 };
      return bossInfo({ ...start, enemies: start.enemies.map((enemy) => ({ ...enemy, doorFight })) }, null, false);
    };
    const doors = bar('peek', 2)?.doors;
    expect(doors).toMatchObject({ stage: 'peek', closed: 2 });
    expect(doors?.at).toHaveLength(BOARD.lanes);
    // Todas cuestan lo mismo, y lo que queda despues de la quinta es el tramo a pie.
    const width = NIMDA.doorHp / ENEMIES.nimda.hp;
    doors?.at.forEach((at, i) => expect(at).toBeCloseTo(1 - width * (i + 1), 5));
    expect(doors?.at[BOARD.lanes - 1]).toBeGreaterThan(0.1);
    // Las mismas marcas en su barra de vida, y a pie esta en su fase 2.
    expect(bar('away', 0)?.jumpAt).toEqual(doors?.at);
    expect([bar('away', 0)?.enraged, bar('afoot', 5)?.enraged]).toEqual([false, true]);
    expect(bossInfo(spawnEnemy(createMatch(), 'creeper', 2, 8), null, false)?.doors).toBeNull();
  });

  it('Sasser (T-101): si anda, cuenta o esta aturdido, y lo que lleva cancelada la cuenta, a saltos y solo mientras cuenta', () => {
    const start = spawnEnemy(createMatch(0, 7, 'sasser'), 'sasser', 2, 8);
    const full = start.enemies[0].hp;
    const bar = (stage: 'walk' | 'count' | 'stun', lost: number, cancels = 0) => {
      const rebootFight = { stage, ms: stage === 'count' ? 0 : 900, hpAtCount: stage === 'count' ? full : 0, cancels };
      return bossInfo({ ...start, enemies: start.enemies.map((enemy) => ({ ...enemy, hp: full - lost })), round: { ...start.round, rebootFight } }, null, false);
    };
    const { hp, moreHp } = SASSER.cancel;
    expect(bar('count', hp / 2)?.reboot).toEqual({ stage: 'count', cancel: 0.5 });
    // Entre salto y salto no cambia nada, y no se llena hasta que se cancela de verdad.
    expect(bar('count', hp / 2 + 1)?.reboot).toEqual(bar('count', hp / 2)?.reboot);
    expect(bar('count', hp - 1)?.reboot?.cancel).toBe((CANCEL_STEPS - 1) / CANCEL_STEPS);
    // Cada cancelada encarece la siguiente: el mismo golpe llena menos.
    expect(bar('count', hp, moreHp > 0 ? 1 : 0)?.reboot?.cancel).toBeLessThan(1);
    expect(bar('walk', hp)?.reboot).toEqual({ stage: 'walk', cancel: 0 });
    expect(bar('stun', hp)?.reboot).toEqual({ stage: 'stun', cancel: 0 });
    expect(bar('walk', 0)?.jumpAt).toEqual([SASSER.enragedBelow]);
    expect(bossInfo(spawnEnemy(createMatch(), 'creeper', 2, 8), null, false)?.reboot).toBeNull();
  });

  it('con la marea baja nadie es inmune: el HUD no tacha el hielo (T-089)', () => {
    const start = createMatch(0, 7, 'codeRed');
    expect(roundInfo(start).immune).toContain('slow');
    expect(roundInfo({ ...start, round: { ...start.round, tide: { ...newTide(), stage: 'low' } } }).immune).toEqual([]);
  });

  it('la sobrecarga solo tiene barra en el brote de Morris', () => {
    expect(overloadInfo(createMatch())).toBeNull();
    const morris = overloadInfo(createMatch(undefined, 0, 'morris'));
    expect(morris).not.toBeNull();
    expect(morris?.active).toBe(false);
  });

  it('los inventos: los que se llevan, con su nivel', () => {
    expect(powersInfo(createMatch())).toEqual([]);
    const carried = powersInfo(createMatch(undefined, 0, 'creeper', false, [{ id: 'grenade', level: 3 }]));
    expect(carried.map(({ id, level }) => ({ id, level }))).toEqual([{ id: 'grenade', level: 3 }]);
  });
});
