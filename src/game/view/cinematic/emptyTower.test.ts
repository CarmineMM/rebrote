import { describe, expect, it } from 'vitest';
import { LANGUAGES, text } from '../../../i18n';
import { STORIES, isSpoken, stepText } from '../../../ui/story/stories';
import { typingDuration } from '../../../ui/story/typewriter';
import { type BustId, NO_IMAGES, bustPose } from './art';
import { AI_DESIGN } from './aiArt';
import { CINEMATIC_ART } from './cinematics';
import { BOXER_NOTICES, CROSS_OUT, EMPTY_PLANS_ART, PAPER_TURN, PLAN_TOWERS, WAKE, crossedOut, districtWakesAt, markerAt } from './emptyPlansArt';
import { EMPTY_TOWER } from './emptyTower';
import { DRAWER_OUT, EMPTY_TOWER_ART, HER_AT_WINDOW, SHEETS, SHELL_TURN, sheetAt } from './emptyTowerArt';
import type { Ctx } from './geometry';
import { LEAVING } from './leaving';
import { districtOffAt } from './refugeArt';
import { autoAdvanceAt, narrationDelay, poseAt, shotActionMs, startsScene, transitionInto } from './shots';

const typingOf = (language: (typeof LANGUAGES)[number], i: number) => typingDuration(stepText(text(language), 'emptyTower', STORIES.emptyTower[i], null));

/** Lo que dura cada plano sin tocar nada, con los textos de un idioma. */
const untouched = (language: (typeof LANGUAGES)[number]) => EMPTY_TOWER.shots.map((_, i) => autoAdvanceAt(EMPTY_TOWER, i, typingOf(language, i)) ?? Number.NaN);

const shotOf = (id: string) => {
  const shot = EMPTY_TOWER.shots.find((one) => one.id === id);
  if (!shot) throw new Error(`falta el plano ${id}`);
  return shot;
};
const artsOf = (id: string) => shotOf(id).layers.map((layer) => layer.art);

describe('la cinematica de la torre vacia (T-096): la tabla', () => {
  it('dos escenas de tres planos: la torre y los planos', () => {
    expect(EMPTY_TOWER.scenes).toEqual(['tower', 'plans']);
    expect(EMPTY_TOWER.shots.map((shot) => shot.id)).toEqual(['there', 'hollow', 'paper', 'plan', 'name', 'city']);
    expect(EMPTY_TOWER.shots.map((_, i) => transitionInto(EMPTY_TOWER, i))).toEqual(['open', 'fade', 'fade', 'page', 'fade', 'fade']);
    for (const language of LANGUAGES) for (const scene of EMPTY_TOWER.scenes) expect(text(language).story.cinematic.scenes).toHaveProperty(scene ?? 'sin titulo');
    expect(EMPTY_TOWER.shots.filter((_, i) => startsScene(EMPTY_TOWER, i))).toHaveLength(2);
  });

  it.each(LANGUAGES)('%s: sin tocar nada dura menos de 40 s, y cada plano da tiempo a leerlo', (language) => {
    const shots = untouched(language);
    const total = shots.reduce((sum, ms) => sum + ms, 0);
    expect(total).toBeLessThan(40000);
    expect(total).toBeGreaterThan(20000);
    for (const ms of shots) expect(ms).toBeGreaterThanOrEqual(3500);
  });

  it.each(LANGUAGES)('%s: cada plano sigue moviendose hasta que pasa solo, y lo que pasa en el acaba antes', (language) => {
    const shots = untouched(language);
    EMPTY_TOWER.shots.forEach((shot, i) => {
      expect(shot.camera.ms, shot.id).toBeGreaterThan(shots[i]);
      expect(shotActionMs(shot), shot.id).toBeLessThan(shots[i] - 1000);
    });
  });

  it('su arte es suyo, y ningun pintor pisa el nombre de otro', () => {
    const mine = [...Object.keys(EMPTY_TOWER_ART), ...Object.keys(EMPTY_PLANS_ART)];
    expect(new Set(mine).size).toBe(mine.length);
    for (const [name, art] of [...Object.entries(EMPTY_TOWER_ART), ...Object.entries(EMPTY_PLANS_ART)]) expect(CINEMATIC_ART[name], name).toBe(art);
    const used = new Set(EMPTY_TOWER.shots.flatMap((shot) => shot.layers.map((layer) => layer.art)));
    for (const name of mine) expect(used, name).toContain(name);
  });

  it('carga todos los bustos que pintan sus planos, y ninguno de mas', () => {
    const asked = new Set<string>();
    const busts = new Proxy({} as (typeof NO_IMAGES)['busts'], { get: (_, id) => void asked.add(String(id)) });
    const gradient = { addColorStop: () => undefined };
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      get: (target, key) => target[key] ?? (String(key).startsWith('create') ? () => gradient : () => undefined),
      set: (target, key, value) => ((target[key] = value), true),
    }) as unknown as Ctx;
    const env = { look: { particles: 1, life: 1, glows: true, still: false }, screen: text('es').story.cinematic.screen, images: { ...NO_IMAGES, busts }, ai: AI_DESIGN };
    for (const shot of EMPTY_TOWER.shots) {
      for (const layer of shot.layers) {
        const art = CINEMATIC_ART[layer.art];
        if (art.kind === 'live') for (const t of [0, BOXER_NOTICES.at + BOXER_NOTICES.ms / 2, 8000]) art.draw(ctx, t, env);
      }
    }
    expect([...asked].sort()).toEqual([...(EMPTY_TOWER.busts ?? [])].sort());
    for (const id of EMPTY_TOWER.busts ?? []) expect(['boxer', 'patty', 'ada']).toContain(bustPose(id as BustId).character);
  });
});

describe('los planos de la torre vacia (T-096)', () => {
  it('1: es la silueta de siempre, de espaldas, sobre la franja de la narracion', () => {
    expect(artsOf('there')).toEqual(expect.arrayContaining(['hallSky', 'herAtWindow', 'crewArrived']));
    // La pinta el mismo diseño que la de la salida (`env.ai`), y por eso se repinta si cambia.
    const her = EMPTY_TOWER_ART.herAtWindow;
    expect(her.kind === 'paint' && her.usesAi).toBe(true);
    expect(LEAVING.shots[2].layers.map((layer) => layer.art)).toContain('towerEyes');
    expect(HER_AT_WINDOW.y).toBeLessThan(660);
  });

  it('2: de espaldas hasta que la giran, y solo entonces lo dicen: la carcasa y sus cables', () => {
    const [back, front] = ['shellBack', 'shellFront'].map((art) => shotOf('hollow').layers.find((layer) => layer.art === art));
    if (!back || !front) throw new Error('falta la carcasa');
    expect([poseAt(back, 0).turn, poseAt(front, 0).turn]).toEqual([1, 0]);
    const done = SHELL_TURN.at + SHELL_TURN.ms;
    expect([poseAt(back, done).turn, poseAt(front, done).turn]).toEqual([0, 1]);
    // Nunca se ven las dos a la vez.
    for (let t = 0; t < 3000; t += 20) expect(Math.min(poseAt(back, t).turn, poseAt(front, t).turn)).toBe(0);
    expect(narrationDelay(EMPTY_TOWER, 1)).toBeGreaterThan(done);
  });

  it('3: las hojas salen del cajon al abrirse, suben, caen fuera de la pantalla y vuelven a salir', () => {
    expect(shotOf('paper').beats).toEqual([{ at: DRAWER_OUT.at, beat: 'papers' }]);
    const all = Array.from({ length: SHEETS.count }, (_, i) => i);
    expect(all.map((i) => sheetAt(i, DRAWER_OUT.at))).toEqual(all.map(() => null));
    expect(all.every((i) => sheetAt(i, DRAWER_OUT.at + DRAWER_OUT.ms + SHEETS.burstMs) !== null)).toBe(true);
    for (const i of all) {
      const heights = Array.from({ length: 200 }, (_, k) => sheetAt(i, DRAWER_OUT.at + k * 40)?.y).filter((y) => y !== undefined);
      expect(Math.min(...heights), `hoja ${i}`).toBeLessThan(DRAWER_OUT.y - 100);
      expect(Math.max(...heights), `hoja ${i}`).toBeGreaterThan(900);
      expect(sheetAt(i, 0, true)).toEqual(sheetAt(i, 9000, true));
    }
  });

  it('4: tres torres en el papel, y Boxer tacha la primera con dos trazos que suenan', () => {
    expect(PLAN_TOWERS.x).toHaveLength(3);
    // Por encima de lo que tapa la franja de la narracion en el movil.
    expect(PLAN_TOWERS.y).toBeLessThan(600);
    expect(shotOf('plan').beats).toEqual(CROSS_OUT.at.map((at) => ({ at, beat: 'cross' })));
    const [first, second] = CROSS_OUT.at;
    expect(crossedOut(first)).toEqual([0, 0]);
    expect(crossedOut(first + CROSS_OUT.ms)).toEqual([1, 0]);
    expect(crossedOut(second + CROSS_OUT.ms)).toEqual([1, 1]);
    expect(crossedOut(second, true)).toEqual([1, 1]);
    expect(crossedOut(0, true)).toEqual([0, 0]);
    // La punta del rotulador esta en la torre mientras tacha, y despues se aparta y deja ver las tres.
    for (const at of CROSS_OUT.at) for (const k of [0, 0.5, 1]) expect(Math.abs(markerAt(at + CROSS_OUT.ms * k).x - PLAN_TOWERS.x[0])).toBeLessThan(130);
    expect(Math.abs(markerAt(6000).x - PLAN_TOWERS.x[0])).toBeGreaterThan(150);
  });

  it('5: por detras hasta que Patty le da la vuelta; se dice el nombre despues, y luego Boxer deja de sonreir', () => {
    expect(shotOf('name').beats).toEqual([{ at: PAPER_TURN.at, beat: 'turn' }]);
    const said = narrationDelay(EMPTY_TOWER, 4);
    expect(said).toBeGreaterThan(PAPER_TURN.at + PAPER_TURN.ms);
    expect(BOXER_NOTICES.at).toBeGreaterThan(said);
    for (const language of LANGUAGES) expect(BOXER_NOTICES.at + BOXER_NOTICES.ms).toBeLessThan(untouched(language)[4] - 1500);
  });

  it('6: la misma ciudad que se apago en la rebelion, al reves: de lejos hacia la torre, y su barrio sigue siendo de ella', () => {
    expect(artsOf('city')).toEqual(expect.arrayContaining(['nightSky', 'tower', 'towerEye', 'cityFar', 'cityNear']));
    const across = [-280, 80, 500, 880];
    const off = across.map(districtOffAt);
    const wakes = across.map((x) => districtWakesAt(x) ?? Number.NaN);
    expect([...off].sort((a, b) => b - a)).toEqual(off);
    expect([...wakes].sort((a, b) => a - b)).toEqual(wakes);
    expect(new Set(wakes).size).toBe(4);
    expect(wakes[0]).toBeGreaterThanOrEqual(WAKE.at);
    expect(districtWakesAt(1430)).toBeNull();
    expect(shotOf('city').beats.filter((beat) => beat.beat === 'lights').map((beat) => beat.at)).toEqual(wakes.slice(1));
  });

  it.each(LANGUAGES)('%s: el rotulo de la tercera parte se planta cuando Patty ya lo ha dicho', (language) => {
    const shot = shotOf('city');
    expect(isSpoken(STORIES.emptyTower[5])).toBe(true);
    expect(shot.caption?.at).toBeGreaterThan(narrationDelay(EMPTY_TOWER, 5) + typingOf(language, 5));
    expect(shot.beats.at(-1)).toEqual({ at: shot.caption?.at, beat: 'stamp' });
  });
});
