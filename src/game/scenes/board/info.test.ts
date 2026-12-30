import { describe, expect, it } from 'vitest';
import { isBoss, spawnEnemy } from '../../core/combat';
import { createMatch, playCard } from '../../core/match';
import { NIMDA, OUTBREAKS } from '../../config/balance';
import { isOutbreakReady, roundCount, type OutbreakId } from '../../core/outbreaks';
import { doorCells } from '../../core/doors';
import { isBossPreparing, roundHaste, stepRound } from '../../core/rounds';
import { newTide } from '../../core/tide';
import type { Silhouette } from '../../core/reboot';
import { troopVariant } from '../../core/variants';
import { text } from '../../../i18n';
import { relocateTexts } from './cellTexts';
import { groundTarget, infoOf, preparingBoss } from './info';

/** La primera ronda en que el jefe de `outbreak` se prepara a la derecha (en su preparacion), o -1 si nunca. */
function firstPreparing(outbreak: OutbreakId): number {
  for (let i = 0; i < roundCount(outbreak); i++) if (isBossPreparing(createMatch(0, i, outbreak))) return i;
  return -1;
}

describe('la ficha de informacion (T-010, T-059)', () => {
  it('lo que ya no esta no tiene ficha', () => {
    const match = createMatch();
    expect(infoOf(match, { kind: 'enemy', id: 999 })).toBeNull();
    expect(infoOf(match, { kind: 'plant', cell: { lane: 0, col: 0 } })).toBeNull();
    expect(infoOf(match, { kind: 'mine', cell: { lane: 0, col: 0 } })).toBeNull();
  });

  it('una disparadora sembrada: su ficha y su foto de disparadora', () => {
    const match = playCard(createMatch(1000), 'shooter', { lane: 1, col: 2 });
    const info = infoOf(match, { kind: 'plant', cell: { lane: 1, col: 2 } });
    expect(info?.subject).toMatchObject({ kind: 'shooter', cannons: 1, element: null, level: 1 });
  });

  it('la silueta de quien se levantara con el reinicio (T-100): cuando, que hacer y por que no paga; al levantarse, ya no esta', () => {
    const base = createMatch(0, 4, 'sasser');
    const silhouette: Silhouette = { id: 31, kind: 'lid', lane: 2, x: 5.3, level: 2, haste: 1, variant: null };
    const match = { ...base, round: { ...base.round, phase: 'attack' as const, reboot: { ms: 4_300, fallen: [silhouette] } } };
    const t = text().info;
    const info = infoOf(match, { kind: 'fallen', id: 31 });
    expect(info?.subject).toEqual({ kind: 'fallen', enemy: 'lid' });
    expect(info?.data).toMatchObject({ tone: 'fallen', title: t.enemy.names.lid, subtitle: t.fallen.subtitle, hp: null, about: t.fallen.about });
    expect(info?.data.stats[0].value).toBe(t.fallen.stats.rises.value('5 s'));
    expect(infoOf(match, { kind: 'fallen', id: 32 })).toBeNull();
    expect(infoOf(base, { kind: 'fallen', id: 31 })).toBeNull();
  });

  it('quien ya se levanto lo dice en su ficha, y que no vuelve a pagar', () => {
    const match = spawnEnemy(createMatch(0, 4, 'sasser'), 'capper', 0, 8);
    const [enemy] = match.enemies;
    const t = text().info;
    const card = (risen: boolean) => infoOf({ ...match, enemies: [{ ...enemy, risen }] }, { kind: 'enemy', id: enemy.id })?.data;
    expect(card(false)?.tags.map((tag) => tag.text)).not.toContain(t.tags.risen);
    expect(card(true)?.tags.map((tag) => tag.text)).toContain(t.tags.risen);
    expect(card(true)?.stats).toContainEqual(t.fallen.stats.reward);
  });

  it('un enemigo: su foto con su tipo y su nivel', () => {
    const match = spawnEnemy(createMatch(), 'worm', 0, 8);
    const enemy = match.enemies[0];
    const info = infoOf(match, { kind: 'enemy', id: enemy.id });
    expect(info?.subject).toMatchObject({ kind: 'enemy', enemy: 'worm', level: enemy.level });
  });

  it('una puerta en el cesped (T-093): marcada dice como alejarla; abierta, como cerrarla; si se movio, ya no hay ficha ahi', () => {
    const t = text().info.door;
    const marked = stepRound(createMatch(5000, 0, 'nimda'), 16, 9.75, () => 0).state;
    const [cell] = doorCells(marked);
    const before = infoOf(marked, { kind: 'door', cell });
    expect(before?.subject).toEqual({ kind: 'door', open: false });
    expect(before?.data).toMatchObject({ tone: 'door', title: t.title, subtitle: t.marked, hp: null, level: null, about: t.about.marked });
    expect(before?.data.stats).toContainEqual(t.stats.push);
    expect(relocateTexts(marked, cell).here).toBe(text().board.relocateHere);

    const pushed = playCard(marked, 'fire', cell);
    expect(infoOf(pushed, { kind: 'door', cell })).toBeNull();
    expect(infoOf(pushed, { kind: 'door', cell: { ...cell, col: cell.col + 1 } })).not.toBeNull();

    const open = stepRound(marked, marked.round.prepMs + 16, 9.75, () => 0).state;
    const after = infoOf(open, { kind: 'door', cell });
    expect(after?.subject).toEqual({ kind: 'door', open: true });
    expect(after?.data.stats).toContainEqual(t.stats.shut);
    expect(relocateTexts(open, cell)).toEqual({ here: text().board.shutDoorHere, done: text().board.doorShut });
    // Con Nimda en sus puertas (T-094), recolocar encima no la cierra: la empuja.
    const fight = spawnEnemy(open, 'nimda', 2, 6);
    const away = { stage: 'away' as const, ms: 1, stageMs: 1, closed: 0, troopMs: 0, turns: 0 };
    const held = { ...fight, enemies: fight.enemies.map((enemy) => ({ ...enemy, doorFight: away })) };
    expect(relocateTexts(held, cell)).toEqual({ here: text().board.pushDoorHere, done: text().board.doorPushed });
  });

  it('en la casilla tocada, lo sembrado; vacia, nada (T-093, antes en la escena)', () => {
    const cell = { lane: 1, col: 2 };
    const match = playCard(playCard(createMatch(1000, 5), 'shooter', cell), 'fire', { lane: 2, col: 2 });
    expect(groundTarget(match, cell)).toEqual({ kind: 'plant', cell });
    expect(groundTarget(match, { lane: 2, col: 2 })).toEqual({ kind: 'mine', cell: { lane: 2, col: 2 } });
    expect(groundTarget(match, { lane: 3, col: 3 })).toBeNull();
    expect(groundTarget(match, null)).toBeNull();
  });

  it('en el brote 8 la tropa dice que es inmune, y la disparadora y la mina de hielo, que no frenan (T-088)', () => {
    const t = text().info;
    const iced = (outbreak: OutbreakId) => {
      const plantCell = { lane: 1, col: 2 };
      const mineCell = { lane: 2, col: 3 };
      const start = spawnEnemy(createMatch(5000, 0, outbreak), 'worm', 0, 8);
      const match = playCard(playCard(playCard(start, 'shooter', plantCell), 'ice', plantCell), 'ice', mineCell);
      const data = [infoOf(match, { kind: 'enemy', id: match.enemies[0].id }), infoOf(match, { kind: 'plant', cell: plantCell }), infoOf(match, { kind: 'mine', cell: mineCell })];
      return data.map((info) => info?.data);
    };
    const [enemy, plant, mine] = iced('codeRed');
    expect(enemy?.tags.map((tag) => tag.text)).toContain(t.tags.immune.slow);
    for (const data of [plant, mine]) expect(data?.stats).toContainEqual({ label: t.stats.slows, value: t.stats.slowNone, note: t.stats.slowNoneNote });
    expect(plant?.about).not.toBe(t.shooter.about.ice);

    const [before, plantBefore, mineBefore] = iced('chernobyl');
    expect(before?.tags.map((tag) => tag.text)).not.toContain(t.tags.immune.slow);
    for (const data of [plantBefore, mineBefore]) expect(data?.stats.find((stat) => stat.label === t.stats.slows)?.value).not.toBe(t.stats.slowNone);
    expect(plantBefore?.about).toBe(t.shooter.about.ice);
  });

  it('la ficha del Brick solo dice que el hielo le llega entero donde el hielo frena (T-088)', () => {
    const iced = (outbreak: OutbreakId) => {
      const match = spawnEnemy(createMatch(0, 0, outbreak), 'brick', 0, 8);
      const data = infoOf(match, { kind: 'enemy', id: match.enemies[0].id })?.data;
      return /hielo/.test(`${data?.about} ${data?.stats.map((stat) => stat.note).join(' ')}`);
    };
    expect(iced('chernobyl')).toBe(true);
    expect(iced('codeRed')).toBe(false);
  });

  it('el jefe que se prepara a la derecha tiene ficha antes de salir: entero, sin nivel propio y con lo que cuenta Boxer', () => {
    const preparing = OUTBREAKS.filter((outbreak) => isOutbreakReady(outbreak.id) && outbreak.boss && firstPreparing(outbreak.id) >= 0);
    expect(preparing.map((outbreak) => outbreak.boss)).toEqual(expect.arrayContaining(['creeper', 'elkCloner', 'brain', 'morris', 'chernobyl', 'codeRed']));
    for (const { id, boss } of preparing) {
      const match = createMatch(0, firstPreparing(id), id);
      const enemy = preparingBoss(match);
      expect(enemy, id).toMatchObject({ kind: boss, level: 1 });
      expect(match.enemies.some((e) => e.id === enemy?.id), id).toBe(false);
      const info = infoOf(match, { kind: 'omen' });
      expect(info?.subject, id).toMatchObject({ kind: 'enemy', enemy: boss, level: 1, enraged: false });
      expect(info?.data.lore, id).toBeTruthy();
    }
  });

  it('sin jefe preparandose (antes de su ronda, o Michelangelo y Melissa, que ya estan en el tablero), no hay ficha', () => {
    expect(isBossPreparing(createMatch())).toBe(false);
    expect(preparingBoss(createMatch())).toBeNull();
    expect(infoOf(createMatch(), { kind: 'omen' })).toBeNull();
    for (const outbreak of ['michelangelo', 'melissa'] as const) {
      const id = OUTBREAKS.find((o) => o.boss === outbreak)?.id as OutbreakId;
      for (let i = 0; i < roundCount(id); i++) expect(infoOf(createMatch(0, i, id), { kind: 'omen' }), `${id} ${i}`).toBeNull();
    }
  });

  it('Code Red se asoma desde la ronda 4 (T-087) y tiene su ficha: el ciclo de la marea y que se le responde en la baja (T-089)', () => {
    expect(firstPreparing('codeRed')).toBe(3);
    const t = text().info;
    for (let i = 3; i < roundCount('codeRed'); i++) {
      const info = infoOf(createMatch(0, i, 'codeRed'), { kind: 'omen' });
      expect(info?.data.title, `ronda ${i + 1}`).toBe('Code Red');
      expect(info?.data.stats.map((stat) => stat.label), `ronda ${i + 1}`).toEqual(expect.arrayContaining([t.stats.highTide, t.stats.lowTide]));
      // Cruza en 129 s andando, mas ocho siestas de 6 s.
      expect(info?.data.stats.find((stat) => stat.label === t.stats.speed)?.note, `ronda ${i + 1}`).toBe(t.stats.crosses(177));
    }
  });

  it('con la marea baja (T-089), la tropa ni va acelerada, ni es inmune, ni sale teñida, y el jefe sale dormido', () => {
    const start = createMatch(0, 7, 'codeRed');
    const troop = spawnEnemy(start, 'armored', 2, 8, undefined, roundHaste('codeRed', 7), 5, 'codeRed');
    const high = spawnEnemy(troop, 'codeRed', 1, 6);
    const low: typeof high = { ...high, round: { ...high.round, tide: { ...newTide(), stage: 'low' } } };
    const t = text().info.tags;
    const card = (match: typeof high, i: number) => infoOf(match, { kind: 'enemy', id: match.enemies[i].id });
    const tags = (match: typeof high, i: number) => card(match, i)?.data.tags.map((tag) => tag.text) ?? [];
    expect(card(high, 0)?.subject).toMatchObject({ hasted: true, variant: 'codeRed' });
    expect(tags(high, 0)).toContain(t.immune.slow);
    expect(tags(high, 1)).not.toContain(t.ebbing);
    expect(card(low, 0)?.subject).toMatchObject({ hasted: false, variant: null });
    expect(tags(low, 0)).not.toContain(t.immune.slow);
    expect(card(low, 0)?.data.tags.some((tag) => tag.tone === 'haste')).toBe(false);
    expect(tags(low, 1)).toContain(t.ebbing);
  });

  it('Nimda (T-094) no se prepara a la derecha: tiene ficha solo mientras se asoma por una puerta en la ronda 7', () => {
    const seven = createMatch(0, 6, 'nimda');
    expect(isBossPreparing(seven)).toBe(false);
    expect(preparingBoss(seven)).toBeNull();
    expect(infoOf(seven, { kind: 'omen' })).toBeNull();
    const [show] = NIMDA.omen.shows;
    const doors = Array.from({ length: 5 }, (_, lane) => ({ lane, col: 4, stage: 'open' as const }));
    const peeking = { ...seven, round: { ...seven.round, phase: 'attack' as const, elapsedMs: show.atMs + 100, doors } };
    const card = infoOf(peeking, { kind: 'omen' });
    expect(card?.subject).toMatchObject({ kind: 'enemy', enemy: 'nimda', enraged: false });
    expect(card?.data.title).toBe(text().info.enemy.names.nimda);
    expect(infoOf({ ...peeking, round: { ...peeking.round, elapsedMs: show.atMs + NIMDA.omen.peekMs + 1 } }, { kind: 'omen' })).toBeNull();
  });

  it('las puertas de Nimda, en la ronda en la que pelea (T-094): se cierran dandole a el, y recolocar encima solo las aleja', () => {
    const t = text().info.door.boss;
    const cell = { lane: 1, col: 6 };
    const last = createMatch(0, 7, 'nimda');
    const at = (stage: 'marked' | 'open') => infoOf({ ...last, round: { ...last.round, doors: [{ ...cell, stage }] } }, { kind: 'door', cell });
    expect(at('marked')?.data.stats).toEqual([t.stats.opens, t.stats.push]);
    expect(at('marked')?.data.about).toBe(t.about.marked);
    expect(at('open')?.data.stats).toEqual([t.stats.closes, t.stats.push]);
    expect(at('open')?.data.about).toBe(t.about.open);
  });

  it('las tropas del brote 9 (T-092): cada una conserva su nombre, la ficha dice "Reclutado por Nimda" y la foto sale teñida', () => {
    for (const kind of new Set(OUTBREAKS.find(({ id }) => id === 'nimda')?.rounds.flatMap((round) => round.groups.map((group) => group.kind)).filter((kind) => !isBoss(kind)))) {
      const match = spawnEnemy(createMatch(0, 6, 'nimda'), kind, 2, 5, undefined, 1, 8, troopVariant(kind, 'nimda'));
      const info = infoOf(match, { kind: 'enemy', id: match.enemies[0].id });
      expect(info?.data.title, kind).toContain(text().info.enemy.names[kind]);
      expect((info?.data.tags ?? []).map((tag) => tag.text), kind).toContain('Reclutado por Nimda');
      expect(info?.subject, kind).toMatchObject({ enemy: kind, variant: 'nimda', level: 8 });
    }
  });

  it('las tropas del brote 8 (T-087): la ficha dice que las recluto Code Red y cuanto van aceleradas, y la foto sale teñida', () => {
    for (const kind of ['worm', 'armored', 'brick'] as const) {
      const match = spawnEnemy(createMatch(0, 6, 'codeRed'), kind, 2, 8, undefined, roundHaste('codeRed', 6), 5, troopVariant(kind, 'codeRed'));
      const info = infoOf(match, { kind: 'enemy', id: match.enemies[0].id });
      const tags = info?.data.tags ?? [];
      expect(tags.map((tag) => tag.text), kind).toContain(text().info.tags.recruited('Code Red'));
      expect(tags.some((tag) => tag.tone === 'haste' && tag.text.includes('45')), kind).toBe(true);
      expect(info?.subject, kind).toMatchObject({ enemy: kind, variant: 'codeRed', hasted: true });
    }
  });
});

describe('lo que cubre el paraguas (T-119)', () => {
  const cell = { lane: 1, col: 2 };
  /** Una disparadora cubierta con el paraguas de nivel 2, al que ya le dio algo de 2950. */
  function covered(hp: number | null = 1250) {
    const base = { ...createMatch(1000, 4, 'chernobyl'), upgrades: { umbrella: 1 } };
    const match = playCard(base, 'shooter', cell);
    const mount = hp === null ? {} : { mount: { kind: 'umbrella' as const, hp } };
    return { ...match, plants: match.plants.map((row) => row.map((sown) => (sown ? { ...sown, ...mount } : sown))) };
  }

  it('la ficha de la planta dice su nivel y lo que aguanta', () => {
    const row = infoOf(covered(), { kind: 'plant', cell })?.data.stats.at(-1);
    expect(row).toEqual({ label: 'Paraguas nivel 2', value: '1250 de 4200', note: 'Para lo que cae desde arriba' });
    expect(infoOf(covered(null), { kind: 'plant', cell })?.data.stats.some(({ label }) => label.startsWith('Paraguas'))).toBe(false);
  });
});
