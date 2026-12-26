import { describe, expect, it } from 'vitest';
import { LANGUAGES, text } from '../../../i18n';
import { STORIES, stepText } from '../../../ui/story/stories';
import { typingDuration } from '../../../ui/story/typewriter';
import { CINEMATIC_ART } from './cinematics';
import { ERRAND } from './errand';
import { ERRAND_ART, GUARD_SPOTS, LOCKS_NOW, MOIRA_SPOT, THREAD_DIES } from './errandArt';
import { ERRAND_CLOSE_ART, EYE_LIGHTS, FIST_CLOSES, fistCurl, keySwing } from './errandCloseArt';
import { SNUFFER_GUARD, TRIDENT_GUARD } from './errandGuards';
import { fingerBones } from './errandHand';
import { MOIRA } from './moiraArt';
import { moiraLocks } from './moiraHair';
import { autoAdvanceAt, narrationDelay, poseAt, shotActionMs, transitionInto } from './shots';

const typingOf = (language: (typeof LANGUAGES)[number], i: number) => typingDuration(stepText(text(language), 'errand', STORIES.errand[i], null));
/** Lo que dura cada plano sin tocar nada, con los textos de un idioma. */
const untouched = (language: (typeof LANGUAGES)[number]) => ERRAND.shots.map((_, i) => autoAdvanceAt(ERRAND, i, typingOf(language, i)) ?? Number.NaN);

const shotOf = (id: string) => {
  const shot = ERRAND.shots.find((one) => one.id === id);
  if (!shot) throw new Error(`falta el plano ${id}`);
  return shot;
};

describe('la cinematica del encargo (T-115): la tabla', () => {
  it('un plano por paso: el rotulo sobre negro y cinco en la tercera torre', () => {
    expect(ERRAND.shots.map((shot) => shot.id)).toEqual(STORIES.errand.map((step) => step.id));
    expect(ERRAND.scenes).toEqual([null, 'thirdTower']);
    expect(ERRAND.shots.map((shot) => shot.scene)).toEqual([0, 1, 1, 1, 1, 1]);
    expect(ERRAND.shots.map((_, i) => transitionInto(ERRAND, i))).toEqual(['open', 'page', 'fade', 'fade', 'fade', 'fade']);
    for (const language of LANGUAGES) expect(text(language).story.cinematic.scenes.thirdTower.length).toBeGreaterThan(0);
  });

  it.each(LANGUAGES)('%s: sin tocar nada dura menos de 40 s, y cada plano da tiempo a leerlo', (language) => {
    const shots = untouched(language);
    const total = shots.reduce((sum, ms) => sum + ms, 0);
    expect(total).toBeLessThan(40000);
    expect(total).toBeGreaterThan(20000);
    for (const ms of shots) expect(ms).toBeGreaterThanOrEqual(3000);
  });

  it.each(LANGUAGES)('%s: cada plano sigue moviendose hasta que pasa solo, y lo que pasa en el acaba antes', (language) => {
    const shots = untouched(language);
    ERRAND.shots.forEach((shot, i) => {
      expect(shot.camera.ms, shot.id).toBeGreaterThan(shots[i]);
      expect(shotActionMs(shot), shot.id).toBeLessThan(shots[i] - 1000);
    });
  });

  it('su arte es suyo, ningun pintor pisa el nombre de otro y no sobra ninguno', () => {
    const mine = [...Object.entries(ERRAND_ART), ...Object.entries(ERRAND_CLOSE_ART)];
    expect(new Set(mine.map(([name]) => name)).size).toBe(mine.length);
    const used = new Set(ERRAND.shots.flatMap((shot) => shot.layers.map((layer) => layer.art)));
    for (const [name, art] of mine) {
      expect(CINEMATIC_ART[name], name).toBe(art);
      expect(used, name).toContain(name);
    }
  });

  it('el zumbido esta en todos los planos menos en el ultimo', () => {
    expect(ERRAND.shots.map((shot) => shot.hum ?? false)).toEqual([true, true, true, true, true, false]);
  });
});

describe('los planos del encargo (T-115)', () => {
  it('2: el mechon que se apaga es el primero, y de espaldas esta a la izquierda; ella habla cuando ya esta apagado', () => {
    expect(LOCKS_NOW).toEqual([0, 1, 1]);
    const back = moiraLocks(MOIRA.hair, 'back').map(({ center }) => center[center.length - 1].x);
    expect(Math.min(...back)).toBe(back[0]);
    const lit = shotOf('thread').layers.find((layer) => layer.art === 'lockLitClose');
    if (!lit) throw new Error('falta el mechon encendido');
    expect(poseAt(lit, 0).alpha).toBe(1);
    const done = THREAD_DIES.at + THREAD_DIES.ms;
    expect(poseAt(lit, done).alpha).toBe(0);
    expect(poseAt(lit, 9000).alpha).toBe(0);
    expect(shotOf('thread').beats).toEqual([{ at: THREAD_DIES.at, beat: 'thread' }]);
    expect(narrationDelay(ERRAND, 1)).toBeGreaterThan(done);
  });

  it('3: un guardia a cada lado de ella, uno mas ancho que el otro, y no pasa nada mas', () => {
    expect(shotOf('guards').beats).toEqual([]);
    expect(GUARD_SPOTS.snuffer.x).toBeLessThan(MOIRA_SPOT.x - 300);
    expect(GUARD_SPOTS.trident.x).toBeGreaterThan(MOIRA_SPOT.x + 300);
    const width = (points: readonly { x: number }[]) => Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
    expect(width(TRIDENT_GUARD.coat)).toBeGreaterThan(width(SNUFFER_GUARD.coat) * 1.3);
  });

  it('4: las llaves entran moviendose, se van parando y no llegan a quedarse quietas', () => {
    const swing = (from: number, to: number) => Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(keySwing(2, from + ((to - from) * i) / 60))));
    expect(swing(0, 1000)).toBeGreaterThan(swing(4000, 6000) * 3);
    expect(swing(6000, 9000)).toBeGreaterThan(0);
    expect(keySwing(2, 700, true)).toBe(0);
  });

  it('5: el puño se cierra de golpe, y el habla despues', () => {
    expect(fistCurl(0)).toBeLessThan(0.2);
    expect(fistCurl(FIST_CLOSES.at + FIST_CLOSES.ms)).toBe(1);
    expect(fistCurl(0, true)).toBe(1);
    expect(narrationDelay(ERRAND, 4)).toBeGreaterThan(FIST_CLOSES.at + FIST_CLOSES.ms);
    // Abierta, la punta del dedo queda lejos de los nudillos; cerrada, vuelve a la palma por delante de ella.
    for (const finger of [0, 1, 2, 3]) {
      const [open, shut] = [0, 1].map((curl) => fingerBones(finger, curl, 1));
      expect(open[2].b.y, `dedo ${finger}`).toBeLessThan(-120);
      expect(shut[2].b.y, `dedo ${finger}`).toBeGreaterThan(-20);
      expect(shut[1].z, `dedo ${finger}`).toBeGreaterThan(40);
    }
  });

  it('6: el ojo se enciende una sola vez, despacio, y se queda; lo ultimo se dice despues', () => {
    const awake = shotOf('eye').layers.find((layer) => layer.art === 'halfFaceAwake');
    if (!awake) throw new Error('falta la cara con el ojo encendido');
    expect(awake.tweens).toHaveLength(1);
    expect(EYE_LIGHTS.ms).toBeGreaterThanOrEqual(600);
    let last = 0;
    for (let t = 0; t < 6000; t += 40) {
      const { alpha } = poseAt(awake, t);
      expect(alpha).toBeGreaterThanOrEqual(last);
      last = alpha;
    }
    expect(last).toBe(1);
    expect(narrationDelay(ERRAND, 5)).toBeGreaterThan(EYE_LIGHTS.at + EYE_LIGHTS.ms);
  });
});
