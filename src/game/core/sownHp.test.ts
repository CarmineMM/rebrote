import { describe, expect, it } from 'vitest';
import { CROSSBOW, FIRE, MINE, RESEARCH, SHIELD, SHOOTER, SLINGSHOT } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { spawnEnemy, stepCombat } from './combat';
import { createMatch, playCard, sownAt, type MatchState, type Plant, type Sown } from './match';
import { placeIceWall, relocatePlant } from './powers';
import { RESEARCH_STEPS, type ResearchId } from './research';
import { fusePlants, infuseWithElement, levelUpPlant } from './sownActions';
import { extraHpOf, sownMaxHp } from './sownHp';

/** Las investigaciones de vida (T-128, Carmine, 29 dic 2026): 200 mas por nivel a lo que se siembra y a lo que se monta. */
const PLANTS = RESEARCH_STEPS.plantHp;
const GADGETS = RESEARCH_STEPS.gadgetHp;
const A = { lane: 1, col: 1 };
const B = { lane: 1, col: 2 };
const C = { lane: 2, col: 3 };

/** Una partida del brote 11, con todo desbloqueado, y lo investigado. */
const match = (research: readonly ResearchId[]): MatchState => createMatch(50_000, 5, 'blaster', false, [{ id: 'relocate', level: 1 }, { id: 'iceWall', level: 1 }], 1, ['slingshot'], undefined, undefined, research);
const hp = (state: MatchState, cell = A) => sownAt(state, cell)!.hp;
const full = (state: MatchState, cell = A) => sownMaxHp(sownAt(state, cell) as Sown);
const hurt = (state: MatchState, cell: typeof A, to: number): MatchState => ({ ...state, plants: state.plants.map((row, l) => (l === cell.lane ? row.map((sown, c) => (c === cell.col && sown ? { ...sown, hp: to } : sown)) : row)) });

describe('lo que da cada una', () => {
  it('200 mas por nivel, hasta 1000 con los cinco', () => {
    expect(PLANTS.map((_, i) => extraHpOf(PLANTS.slice(0, i + 1), 'shooter'))).toEqual([200, 400, 600, 800, 1_000]);
    expect(GADGETS.map((_, i) => extraHpOf(GADGETS.slice(0, i + 1), 'crossbow'))).toEqual([200, 400, 600, 800, 1_000]);
    expect(extraHpOf([], 'shooter')).toBe(0);
  });

  it('las plantas, a disparadoras, minas y muros; los artilugios, a la ballesta; y el Tirachinas recibe las dos', () => {
    const kinds = ['shooter', 'mine', 'wall', 'crossbow', 'slingshot'] as const;
    expect(kinds.map((kind) => extraHpOf(PLANTS, kind))).toEqual([1_000, 1_000, 1_000, 0, 1_000]);
    expect(kinds.map((kind) => extraHpOf(GADGETS, kind))).toEqual([0, 0, 0, 1_000, 1_000]);
    expect(extraHpOf([...PLANTS, ...GADGETS], 'slingshot')).toBe(2_000);
  });
});

describe('en la partida', () => {
  const researched = match([PLANTS[0], ...GADGETS.slice(0, 2)]);

  it('todo nace con la vida entera ya subida', () => {
    const sown = (card: Parameters<typeof playCard>[1], state = researched) => {
      const next = playCard(state, card, A);
      expect(full(next), card).toBe(hp(next));
      return hp(next);
    };
    expect(sown('shooter')).toBe(SHOOTER.hp + 200);
    expect(sown('fire')).toBe(MINE.hp + 200);
    expect(sown('ice')).toBe(MINE.hp + 200);
    expect(sown('shield')).toBe(SHIELD.wallHp + 200);
    expect(sown('crossbow')).toBe(CROSSBOW.hp + 400);
    expect(sown('slingshot')).toBe(SLINGSHOT.hp + 600);
    expect(sown('shooter', match([]))).toBe(SHOOTER.hp);
  });

  it('fusionar suma la vida de las dos, sin perder nada', () => {
    const two = playCard(playCard(researched, 'shooter', A), 'shooter', B);
    const fused = fusePlants(two, A, B);
    expect([hp(fused, B), full(fused, B)]).toEqual([1_000, 1_000]);
    const three = fusePlants(playCard(fused, 'shooter', A), A, B);
    expect([hp(three, B), full(three, B)]).toEqual([1_500, 1_500]);
    expect(hp(fusePlants(hurt(two, A, 100), A, B), B)).toBe(600);
  });

  it('infundir y subir de nivel la conservan tal cual, sin multiplicarla, con la misma proporcion de vida', () => {
    const plant = playCard(researched, 'shooter', A);
    expect(full(playCard(plant, 'fire', A))).toBeCloseTo(SHOOTER.hp * FIRE.hpMultiplier + 200);
    expect(full(playCard(plant, 'shield', A))).toBe(SHOOTER.hp * SHIELD.hpMultiplier + 200);
    const half = playCard(hurt(plant, A, 250), 'shield', A);
    expect(hp(half)).toBeCloseTo(full(half) / 2);
    let leveled = plant;
    for (let i = 0; i < 4; i++) leveled = levelUpPlant(leveled, A);
    expect((sownAt(leveled, A) as Plant).shooter.level).toBe(5);
    expect(full(leveled)).toBeCloseTo(SHOOTER.hp * 1.25 + 200);
    expect(hp(leveled)).toBeCloseTo(full(leveled));
    const dragged = infuseWithElement(playCard(plant, 'shield', B), B, A);
    expect(full(dragged)).toBe(SHOOTER.hp * SHIELD.hpMultiplier + 200);
    const sling = playCard(playCard(researched, 'slingshot', A), 'shield', A);
    expect([hp(sling), full(sling)]).toEqual([SLINGSHOT.hp * 2 + 600, SLINGSHOT.hp * 2 + 600]);
  });

  it('recolocar cura hasta la vida entera nueva', () => {
    const plant = hurt(playCard(researched, 'shooter', A), A, 10);
    expect(hp(relocatePlant(plant, A, C), C)).toBe(SHOOTER.hp + 200);
  });

  it('una mina aguanta mordiscos que antes la rompian, y explota igual', () => {
    const bitten = (research: readonly ResearchId[]) => {
      let state = spawnEnemy(playCard(match(research), 'fire', A), 'lid', A.lane, A.col + 1.05);
      state = { ...state, round: { ...state.round, phase: 'attack' } };
      let exploded = false;
      for (let ms = 0; ms < 3_000 && sownAt(state, A); ms += 50) {
        const step = stepCombat(state, 50);
        exploded ||= step.events.some((event) => event.type === 'mineExploded');
        state = step.state;
      }
      return exploded;
    };
    expect([bitten([]), bitten(PLANTS)]).toEqual([false, true]);
  });

  it('el muro de hielo es un invento: no cambia', () => {
    const wall = (research: readonly ResearchId[]) => full(placeIceWall({ ...match(research), round: { ...match(research).round, phase: 'attack' } }, A).state, A);
    expect(wall(PLANTS)).toBe(wall([]));
  });

  it('se guarda con la partida, y una vida de mas que no es un entero se descarta', () => {
    let state = researched;
    (['shooter', 'fire', 'shield', 'crossbow', 'slingshot'] as const).forEach((card, i) => (state = playCard(state, card, { lane: i, col: 1 })));
    expect(decodeSave(encodeSave(state, null, 1))?.match.plants).toEqual(state.plants);
    const broken = { ...state, plants: state.plants.map((row) => row.map((sown) => (sown ? { ...sown, extraHp: -5 } : sown))) };
    expect(decodeSave(encodeSave(broken, null, 1))).toBeNull();
  });
});

describe('su precio', () => {
  it('es el mismo en los cinco niveles: 8000 semillas las plantas y 240 engranajes los artilugios, sin nada mas', () => {
    expect(PLANTS.map((id) => RESEARCH[id].price)).toEqual(Array(5).fill(8_000));
    expect(PLANTS.some((id) => 'gears' in RESEARCH[id])).toBe(false);
    expect(GADGETS.map((id) => [RESEARCH[id].price, RESEARCH[id].gears])).toEqual(Array(5).fill([0, 240]));
  });

  it('240 engranajes valen 8000 semillas al cambio de la mesa, y el Tirachinas subio lo mismo en las dos monedas', () => {
    expect(RESEARCH.gadgetHp1.gears / RESEARCH.plantHp1.price).toBeCloseTo(RESEARCH.startCoins5.gears / RESEARCH.startCoins5.price);
    expect(RESEARCH.slingshot).toMatchObject({ price: 17_000, gears: 425 });
    expect(RESEARCH.slingshot.gears / RESEARCH.slingshot.price).toBeCloseTo(300 / 12_000);
  });
});
