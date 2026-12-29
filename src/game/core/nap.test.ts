import { describe, expect, it } from 'vitest';
import { BLASTER } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { spawnEnemy, stepCombat } from './combat';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, playCard, plantAt, sownAt, type MatchState, type Sown } from './match';
import { fusePlants, infuseWithElement, levelUpPlant, uprootSown } from './sownActions';
import { awake, canNap, isNapping, napLeft, napped, wakeAll, wearNap } from './nap';
import { createShooter } from './plants';
import { relocatePlant } from './powers';
import { createRound } from './rounds';

/** Dormir lo que dispara (T-110; BL-07, cerrada por Carmine el 26 dic 2026). */
const AT = { lane: 2, col: 1 };
const FRONT = { lane: 2, col: 2 };

function fighting(...sown: ReadonlyArray<readonly [{ lane: number; col: number }, Sown]>): MatchState {
  const match = createMatch(20_000, 7, 'blaster', false, [{ id: 'relocate', level: 5 }], 5);
  const round = { ...createRound('blaster', 7), phase: 'attack' as const, prepMs: 0, elapsedMs: 5_000, released: 3 };
  const plants = match.plants.map((row, lane) => row.map((empty, col) => sown.find(([at]) => at.lane === lane && at.col === col)?.[1] ?? empty));
  return { ...match, round, plants };
}
const plant = () => createPlant(createShooter(5));
const facing = (state: MatchState) => spawnEnemy(state, 'lid', 2, 7);

describe('una pieza dormida', () => {
  it('solo se duerme lo que dispara: ni las minas ni los muros', () => {
    expect([plant(), createCrossbow(), createMine('fire'), createWall(), null].map(canNap)).toEqual([true, true, false, false, false]);
    expect(napLeft(napped(plant()))).toBe(BLASTER.napMs);
    expect([isNapping(plant()), isNapping(createWall()), isNapping(null)]).toEqual([false, false, false]);
  });

  it('ni dispara ni recarga, y a los 20 s de ataque se despierta y dispara', () => {
    for (const piece of [plant(), createCrossbow()]) {
      let state = facing(fighting([AT, napped({ ...piece, reloadMs: 300 })]));
      let shots = 0;
      const run = (ms: number) => {
        for (let t = 0; t < ms; t += 50) {
          const step = stepCombat(state, 50);
          state = step.state;
          shots += step.events.filter((event) => event.type === 'shot' || event.type === 'boltShot').length;
        }
      };
      run(BLASTER.napMs - 50);
      expect([shots, isNapping(sownAt(state, AT)), (sownAt(state, AT) as typeof piece).reloadMs], piece.kind).toEqual([0, true, 300]);
      run(400);
      expect([shots > 0, isNapping(sownAt(state, AT))], piece.kind).toEqual([true, false]);
    }
  });

  it('su impulso de recolocar se sigue gastando', () => {
    const state = stepCombat(fighting([AT, napped({ ...plant(), boost: { ms: 1_000, fireRate: 0.4, damage: 0 } })]), 600).state;
    expect(plantAt(state, AT)?.boost?.ms).toBeCloseTo(400);
  });

  it('se la puede morder y arrancar', () => {
    let state = spawnEnemy(fighting([AT, napped(plant())]), 'lid', 2, 2.2);
    const { hp } = sownAt(state, AT)!;
    for (let t = 0; t < 4_000 && sownAt(state, AT)?.hp === hp; t += 50) state = stepCombat(state, 50).state;
    expect(sownAt(state, AT)!.hp).toBeLessThan(hp);
    expect(isNapping(sownAt(state, AT))).toBe(true);
    expect(sownAt(uprootSown(state, AT), AT)).toBeNull();
  });

  it('dormirla otra vez vuelve a empezar su tiempo', () => {
    expect(napLeft(napped(wearNap(napped(plant()), 7_000)))).toBe(BLASTER.napMs);
    expect(awake(wearNap(plant(), 50))).not.toHaveProperty('napMs');
  });
});

describe('lo que la despierta (BL-07)', () => {
  it('fusionarla, sea la que se lleva o la que recibe', () => {
    for (const pair of [[napped(plant()), plant()], [plant(), napped(plant())]]) {
      const state = fusePlants(fighting([AT, pair[0]], [FRONT, pair[1]]), AT, FRONT);
      expect(plantAt(state, FRONT)).toMatchObject({ shooter: { cannons: 2 } });
      expect(isNapping(sownAt(state, FRONT))).toBe(false);
    }
  });

  it('infundirla, con la carta o arrastrando una mina', () => {
    const state = fighting([AT, napped(plant())], [FRONT, createMine('ice')]);
    expect(isNapping(sownAt(playCard(state, 'fire', AT), AT))).toBe(false);
    expect(isNapping(sownAt(infuseWithElement(state, FRONT, AT), AT))).toBe(false);
  });

  it('subirla de nivel', () => {
    const state = levelUpPlant(fighting([AT, napped(createPlant(createShooter(4)))]), AT);
    expect(plantAt(state, AT)?.shooter.level).toBe(5);
    expect(isNapping(sownAt(state, AT))).toBe(false);
  });

  it('recolocarla, tambien una ballesta', () => {
    for (const piece of [plant(), createCrossbow()]) {
      const state = relocatePlant(fighting([AT, napped(piece)]), AT, FRONT);
      expect([sownAt(state, FRONT)?.kind, isNapping(sownAt(state, FRONT))]).toEqual([piece.kind, false]);
    }
  });

  it('todas a la vez, con `wakeAll`; si nada dormia, la misma partida', () => {
    const calm = fighting([AT, plant()], [FRONT, createWall()]);
    expect(wakeAll(calm)).toBe(calm);
    const state = wakeAll(fighting([AT, napped(plant())], [FRONT, napped(createCrossbow())]));
    expect(state.plants.flat().some(isNapping)).toBe(false);
  });
});

describe('guardada', () => {
  it('sigue dormida lo mismo; un tiempo que no existe no se carga', () => {
    const state = fighting([AT, wearNap(napped(plant()), 1_234)]);
    expect(decodeSave(encodeSave(state, null, 1))?.match).toEqual(state);
    for (const napMs of [0, -1, BLASTER.finalNapMs + 1, 'x']) expect(decodeSave(encodeSave(fighting([AT, { ...plant(), napMs } as Sown]), null, 1)), String(napMs)).toBeNull();
  });
});
