import { describe, expect, it } from 'vitest';
import { SFX } from '../../config/audio';
import { cinematicCue, cinematicTransitionCue } from '../../audio/cues';
import { LANGUAGES, text } from '../../../i18n';
import { CINEMATIC_STORIES, STORIES, cardOf, isSpoken, stepText } from '../../../ui/story/stories';
import { typingDuration } from '../../../ui/story/typewriter';
import { AI_DESIGN, AI_DESIGNS, AI_HEIGHT } from './aiArt';
import { CINEMATIC_ART, CINEMATICS, cinematicOf } from './cinematics';
import { creeperSpot, PRINT, printedWorm, PULL_OUT_MS } from './herArt';
import { LEAVING, PACKING_DONE_MS } from './leaving';
import {
  BARROW,
  EXIT,
  HER_ON_TOWER,
  STATUE_SPOT,
  TOWER_SPOT,
  TRAVEL,
  barrowLandings,
  doorOpening,
  herEyesOpen,
  loadFall,
  roadPoint,
  roadScale,
  travelAlong,
} from './leavingArt';
import { REBELLION } from './rebellion';
import { districtOffAt, walkerX } from './refugeArt';
import { layerHidden, layerResolution, stageFit } from './render';
import {
  FULL_BOX,
  NARRATION_DELAY_MS,
  OVERSCAN,
  REST_POSE,
  STAGE,
  TRANSITION_MS,
  autoAdvanceAt,
  beatsBetween,
  cameraAt,
  ease,
  narrationDelay,
  parallax,
  poseAt,
  shotActionMs,
  startsScene,
  transitionInto,
  type Cinematic,
  type CinematicBeat,
  type LayerSpec,
  type Shot,
} from './shots';

const ALL = Object.entries(CINEMATICS) as [keyof typeof CINEMATICS, Cinematic][];

/** Lo que dura cada plano de una cinematica que avanza sola si no se toca nada, con los textos de un idioma. */
function untouchedShots(id: keyof typeof CINEMATICS, language: (typeof LANGUAGES)[number]): number[] {
  const cinematic = CINEMATICS[id];
  return STORIES[id].map((step, index) => {
    const typing = isSpoken(step) ? typingDuration(stepText(text(language), id, step, null)) : 0;
    const at = autoAdvanceAt(cinematic, index, typing);
    if (at === null) throw new Error(`${id} no avanza sola`);
    return at;
  });
}

describe('las cinematicas (T-049, T-057): la tabla', () => {
  it('una por cada secuencia que es cinematica, y nada mas', () => {
    expect(Object.keys(CINEMATICS)).toEqual([...CINEMATIC_STORIES]);
    expect(CINEMATICS.rebellion).toBe(REBELLION);
    expect(CINEMATICS.leaving).toBe(LEAVING);
    expect(cinematicOf('leaving')).toBe(LEAVING);
    expect(cinematicOf('morrisDown')).toBeNull();
  });

  it.each(ALL)('%s: un plano por paso de la secuencia, en el mismo orden: el texto de cada plano es el de su paso', (id, cinematic) => {
    expect(cinematic.shots.map((shot) => shot.id)).toEqual(STORIES[id].map((step) => step.id));
  });

  it('la rebelion: dos escenas de tres planos (MC-03): la rebelion y como saca los virus; los refugios y las plantas', () => {
    expect(REBELLION.scenes).toEqual(['her', 'refuge']);
    expect(REBELLION.shots.map((shot) => shot.scene)).toEqual([0, 0, 0, 1, 1, 1]);
  });

  it.each(ALL)('%s: cada capa tiene su pintor, profundidad entre 0 y 1 y un nombre unico en su plano', (_, cinematic) => {
    for (const shot of cinematic.shots) {
      const ids = shot.layers.map((layer) => layer.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const layer of shot.layers) {
        expect(CINEMATIC_ART[layer.art], `${shot.id}/${layer.id}: ${layer.art}`).toBeDefined();
        expect(layer.depth).toBeGreaterThanOrEqual(0);
        expect(layer.depth).toBeLessThanOrEqual(1);
      }
    }
  });

  it.each(ALL)('%s: motion comic: cada plano tiene al menos tres capas que se mueven a distinta velocidad (paralaje)', (_, cinematic) => {
    for (const shot of cinematic.shots) expect(new Set(shot.layers.map((layer) => layer.depth)).size, shot.id).toBeGreaterThanOrEqual(3);
  });

  it.each(ALL)('%s: cada plano empieza con un fondo que cubre todo lo que se puede ver, tambien fuera del diseno (regla 4)', (_, cinematic) => {
    for (const shot of cinematic.shots) {
      const first = CINEMATIC_ART[shot.layers[0].art];
      expect(first.kind).toBe('paint');
      if (first.kind === 'paint') expect(first.box).toEqual(FULL_BOX);
    }
  });

  it.each(ALL)('%s: la camara no se sale del margen pintado: lo que se mueve el fondo cabe en el', (_, cinematic) => {
    for (const shot of cinematic.shots) {
      for (const pose of [shot.camera.from, shot.camera.to]) {
        expect(Math.abs(pose.x)).toBeLessThan(OVERSCAN.x - 150);
        expect(Math.abs(pose.y)).toBeLessThan(OVERSCAN.y - 120);
        expect(pose.zoom).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('la rebelion: cada plano sigue moviendose mientras se lee (MC-06): la camara tarda mas que lo que pasa en el', () => {
    for (const shot of REBELLION.shots) {
      expect(shot.camera.ms).toBeGreaterThanOrEqual(12000);
      expect(shot.camera.ms).toBeGreaterThan(shotActionMs(shot));
      expect(shotActionMs(shot)).toBeLessThan(10000);
    }
  });

  it.each(ALL)('%s: lo que suena en cada plano llega antes de los 10 s y en orden', (_, cinematic) => {
    for (const shot of cinematic.shots) {
      const times = shot.beats.map((beat) => beat.at);
      expect([...times].sort((a, b) => a - b)).toEqual(times);
      for (const at of times) expect(at).toBeLessThan(10000);
    }
  });

  it.each(ALL)('%s: un plano lleva rotulo si y solo si su paso lo tiene: no lo dice nadie o lo lleva detras', (id, cinematic) => {
    cinematic.shots.forEach((shot, i) => expect(shot.caption !== undefined, shot.id).toBe(cardOf(STORIES[id][i]) !== null));
  });

  it('la rebelion espera un toque para pasar de plano (MC-06); la salida avanza sola (T-057)', () => {
    expect(autoAdvanceAt(REBELLION, 0, 3000)).toBeNull();
    expect(autoAdvanceAt(LEAVING, 1, 2000)).toBe(NARRATION_DELAY_MS.next + 2000 + (LEAVING.autoAdvance?.holdMs ?? 0));
    expect(autoAdvanceAt(LEAVING, 0, 2000)).toBe(NARRATION_DELAY_MS.first + 2000 + (LEAVING.autoAdvance?.holdMs ?? 0));
    expect(autoAdvanceAt(LEAVING, 4, 0)).toBe(700 + (LEAVING.autoAdvance?.captionMs ?? 0));
  });
});

describe('un plano con mas que enseñar (T-096)', () => {
  const layers: LayerSpec[] = [];
  const camera = { from: { x: 0, y: 0, zoom: 1 }, to: { x: 0, y: 0, zoom: 1 }, ms: 1000 };
  const shot = (extra: Partial<Shot>): Shot => ({ id: 'x', scene: 0, camera, layers, beats: [], ...extra });
  const one = (extra: Partial<Shot>): Cinematic => ({ scenes: ['a'], autoAdvance: { holdMs: 3000, captionMs: 3800 }, shots: [shot({}), shot(extra)] });

  it('la frase espera a que se vea lo que nombra (`sayAt`), y el plano se queda lo que diga (`holdMs`)', () => {
    expect(narrationDelay(one({}), 1)).toBe(NARRATION_DELAY_MS.next);
    expect(narrationDelay(one({ sayAt: 2000 }), 1)).toBe(2000);
    expect(autoAdvanceAt(one({ sayAt: 2000 }), 1, 1000)).toBe(6000);
    expect(autoAdvanceAt(one({ sayAt: 2000, holdMs: 3500 }), 1, 1000)).toBe(6500);
  });

  it('con una frase y un rotulo detras, pasa cuando ha dado tiempo a leer lo ultimo que salio', () => {
    expect(autoAdvanceAt(one({ caption: { at: 4000 } }), 1, 1000)).toBe(7800);
    expect(autoAdvanceAt(one({ caption: { at: 1000 } }), 1, 5000)).toBe(NARRATION_DELAY_MS.next + 8000);
    expect(autoAdvanceAt(one({ caption: { at: 700 } }), 1, 0)).toBe(4500);
  });

  it('lo que se da la vuelta se estrecha hasta quedar de canto; con movimiento reducido no gira: se funde a su hora', () => {
    const back: LayerSpec = { id: 'b', art: 'x', depth: 0, tweens: [{ at: 1000, ms: 400, from: { turn: 1 }, to: { turn: 0 }, ease: 'linear' }] };
    const front: LayerSpec = { id: 'f', art: 'x', depth: 0, tweens: [{ at: 1400, ms: 400, from: { turn: 0 }, to: { turn: 1 }, ease: 'linear' }] };
    expect([900, 1200, 1500].map((t) => poseAt(back, t).turn)).toEqual([1, 0.5, 0]);
    expect([1300, 1600, 1900].map((t) => poseAt(front, t).turn)).toEqual([0, 0.5, 1]);
    for (const t of [0, 1200, 1600, 3000]) expect([poseAt(back, t, true).turn, poseAt(front, t, true).turn]).toEqual([1, 1]);
    expect([900, 1200, 1500].map((t) => poseAt(back, t, true).alpha)).toEqual([1, 0.5, 0]);
    expect([1300, 1600, 1900].map((t) => poseAt(front, t, true).alpha)).toEqual([0, 0.5, 1]);
  });
});

describe('la cinematica de la salida del refugio (T-057)', () => {
  it('dos escenas: antes del alba, en el Invernadero, y afuera', () => {
    expect(LEAVING.scenes).toEqual(['dawn', 'outside']);
    expect(LEAVING.shots.map((shot) => shot.scene)).toEqual([0, 0, 1, 1, 1]);
    expect(LEAVING.shots.map((_, i) => transitionInto(LEAVING, i))).toEqual(['open', 'fade', 'page', 'fade', 'fade']);
  });

  it.each(LANGUAGES)('%s: sin tocar nada dura menos de 40 s, y cada plano da tiempo a leerlo', (language) => {
    const shots = untouchedShots('leaving', language);
    const total = shots.reduce((sum, ms) => sum + ms, 0);
    expect(total).toBeLessThan(40000);
    expect(total).toBeGreaterThan(20000);
    for (const ms of shots) expect(ms).toBeGreaterThanOrEqual(3500);
  });

  it('cada plano sigue moviendose hasta que pasa solo, y lo que pasa en el acaba antes', () => {
    const shots = untouchedShots('leaving', 'es');
    LEAVING.shots.forEach((shot, i) => {
      expect(shot.camera.ms, shot.id).toBeGreaterThan(shots[i]);
      expect(shotActionMs(shot), shot.id).toBeLessThan(shots[i] - 1000);
    });
  });

  it('usa el escenario de afuera (T-054) y la estatua (T-056), y la IA sale en la torre (SA-02)', () => {
    const arts = (id: string) => LEAVING.shots.find((shot) => shot.id === id)?.layers.map((layer) => layer.art) ?? [];
    expect(arts('road')).toEqual(expect.arrayContaining(['roadField', 'farTower', 'statue']));
    expect(arts('title')).toEqual(expect.arrayContaining(['roadField', 'statue', 'travelers']));
    expect(arts('sky')).toEqual(expect.arrayContaining(['farTower', 'towerEyes']));
    expect(arts('packing')).toEqual(expect.arrayContaining(['refugeRoom', 'barrowPacking', 'pattyPacking']));
    expect(arts('door')).toEqual(expect.arrayContaining(['exitDoor', 'boxerDoor']));
  });

  it('1: Patty carga semillas, macetas y regadera mientras lo dice, y cada cosa suena al caer en la carretilla', () => {
    expect(BARROW.loads.map((load) => load.kind)).toEqual(['seeds', 'pot', 'pot', 'can']);
    expect(LEAVING.shots[0].beats).toEqual(barrowLandings().map((at) => ({ at, beat: 'clink' })));
    expect(loadFall(BARROW.loads[0].at, 0)).toBe(0);
    expect(loadFall(BARROW.loads[0].at, BARROW.loads[0].at + BARROW.fallMs)).toBe(1);
    expect(loadFall(BARROW.loads[3].at, 0, true)).toBe(1);
    expect(PACKING_DONE_MS).toBeLessThan(untouchedShots('leaving', 'es')[0]);
  });

  it('2: la puerta se abre cuando suena, y con movimiento reducido ya esta abierta', () => {
    expect(LEAVING.shots[1].beats).toEqual([{ at: EXIT.openAt, beat: 'doorOpen' }]);
    expect(doorOpening(0)).toBe(0);
    expect(doorOpening(EXIT.openAt + EXIT.openMs)).toBe(1);
    expect(doorOpening(0, true)).toBe(1);
  });

  it('3: sus ojos se encienden en la torre cuando suena, y en los planos siguientes ya estan abiertos', () => {
    expect(LEAVING.shots[2].beats).toEqual([{ at: HER_ON_TOWER.eyesAt, beat: 'charge' }]);
    expect(herEyesOpen(HER_ON_TOWER.eyesAt - 10, HER_ON_TOWER.eyesAt)).toBe(0);
    expect(herEyesOpen(HER_ON_TOWER.eyesAt + HER_ON_TOWER.eyesMs, HER_ON_TOWER.eyesAt)).toBe(1);
    expect(herEyesOpen(0, -1)).toBe(1);
    expect(HER_ON_TOWER.eyesAt).toBeLessThan(untouchedShots('leaving', 'es')[2] - 1500);
  });

  it('4: el camino va hasta la torre y la estatua duerme a su izquierda, por encima de la franja de la narracion', () => {
    const far = roadPoint(0.5, 1);
    expect(Math.abs(far.x - TOWER_SPOT.x)).toBeLessThan(10);
    expect(roadScale(roadPoint(0.5, 0).y)).toBe(1);
    expect(roadScale(far.y)).toBeLessThan(0.05);
    const edge = roadPoint(0, 0.8);
    expect(STATUE_SPOT.x).toBeLessThan(edge.x);
    expect(STATUE_SPOT.y).toBeLessThan(600);
  });

  it('5: se van por el camino, cada vez mas lejos, y el rotulo suena al plantarse', () => {
    expect(travelAlong(0)).toBe(TRAVEL.from);
    expect(travelAlong(TRAVEL.ms)).toBe(TRAVEL.to);
    expect(travelAlong(0, true)).toBe(TRAVEL.to);
    expect(roadPoint(0.5, TRAVEL.to).y).toBeLessThan(roadPoint(0.5, TRAVEL.from).y);
    expect(LEAVING.shots[4].beats).toEqual([{ at: LEAVING.shots[4].caption?.at, beat: 'stamp' }]);
  });
});

describe('como se mueve un plano', () => {
  const layer: LayerSpec = {
    id: 'x',
    art: 'room1971',
    depth: 1,
    tweens: [
      { at: 1000, ms: 1000, from: { x: -100 }, to: { x: 0 }, ease: 'linear' },
      { at: 3000, ms: 500, to: { alpha: 0 }, ease: 'linear' },
    ],
  };

  it('antes de su cambio esta como dice `from`; durante, a medias; despues, como dice `to`', () => {
    expect(poseAt(layer, 0).x).toBe(-100);
    expect(poseAt(layer, 1500).x).toBeCloseTo(-50);
    expect(poseAt(layer, 2500)).toEqual({ ...REST_POSE, x: 0 });
    expect(poseAt(layer, 3250).alpha).toBeCloseTo(0.5);
    expect(poseAt(layer, 4000).alpha).toBe(0);
  });

  it('con movimiento reducido se queda en su pose final y sin vaiven', () => {
    const swaying: LayerSpec = { ...layer, tweens: [], sway: { y: 10, periodMs: 1000 } };
    expect(poseAt(layer, 0, true)).toEqual({ ...REST_POSE, alpha: 0 });
    expect(poseAt(swaying, 250, true)).toEqual(REST_POSE);
    expect(poseAt(swaying, 250).y).not.toBe(0);
  });

  it('la camara va de su principio a su final y, con movimiento reducido, esta ya al final', () => {
    const move = { from: { x: 0, y: 0, zoom: 1 }, to: { x: 100, y: -20, zoom: 1.2 }, ms: 10000, ease: 'linear' as const };
    expect(cameraAt(move, 0)).toEqual(move.from);
    expect(cameraAt(move, 5000).x).toBeCloseTo(50);
    expect(cameraAt(move, 20000)).toEqual(move.to);
    expect(cameraAt(move, 0, true)).toEqual(move.to);
  });

  it('paralaje: el fondo (0) no se mueve con la camara; lo de delante (1) se mueve entero', () => {
    const camera = { x: 100, y: 20, zoom: 1.2 };
    expect(parallax(camera, 0)).toEqual({ x: -0, y: -0, zoom: 1 });
    expect(parallax(camera, 1)).toEqual({ x: -100, y: -20, zoom: 1.2 });
    expect(parallax(camera, 0.5).zoom).toBeCloseTo(1.1);
  });

  it('las curvas van de 0 a 1 y el rebote se pasa un poco antes de llegar', () => {
    for (const kind of ['linear', 'in', 'out', 'inOut', 'back'] as const) {
      expect(ease(kind, 0)).toBeCloseTo(0);
      expect(ease(kind, 1)).toBeCloseTo(1);
    }
    expect(ease('back', 0.8)).toBeGreaterThan(1);
  });

  it('suena lo que cae entre dos momentos, una vez: lo del primero ya sono', () => {
    const shot = REBELLION.shots[0];
    expect(beatsBetween(shot, 0, 400)).toEqual(['type']);
    expect(beatsBetween(shot, 400, 1400)).toEqual([]);
    expect(beatsBetween(shot, 1400, 6000)).toEqual(['hop', 'hop', 'hop']);
  });

  it('el primer plano sale de negro, dentro de una escena se funden y al cambiar de escena se pasa pagina con su titulo', () => {
    expect(REBELLION.shots.map((_, i) => transitionInto(REBELLION, i))).toEqual(['open', 'fade', 'fade', 'page', 'fade', 'fade']);
    expect(REBELLION.shots.map((_, i) => startsScene(REBELLION, i))).toEqual([true, false, false, true, false, false]);
    for (const ms of Object.values(TRANSITION_MS)) expect(ms).toBeLessThanOrEqual(1000);
  });
});

describe('lo que pasa en los planos', () => {
  it('1.1: Creeper salta de pantalla en pantalla y al final ella lo saca de la grande', () => {
    expect(creeperSpot(500).clip).toBe('left');
    expect(creeperSpot(1800).clip).toBeNull();
    expect(creeperSpot(2500).clip).toBe('center');
    expect(creeperSpot(4500).clip).toBe('right');
    expect(creeperSpot(PULL_OUT_MS + 2000).clip).toBeNull();
    expect(creeperSpot(PULL_OUT_MS + 2000).size).toBeGreaterThan(creeperSpot(PULL_OUT_MS - 100).size);
  });

  it('1.3: cada impresora saca un gusano, lo suelta rodando cuando suena y vuelve a empezar mientras dura el plano', () => {
    expect(printedWorm(2200, 1000)).toEqual({ built: 0, roll: 0 });
    expect(printedWorm(2200, 4200).built).toBeCloseTo(0.5);
    const rollAt = 2200 + PRINT.buildMs + PRINT.waitMs;
    expect(REBELLION.shots[2].beats.find((beat) => beat.beat === 'roll')?.at).toBe(rollAt);
    expect(printedWorm(2200, rollAt + PRINT.rollMs / 2).roll).toBeCloseTo(0.5);
    const next = 2200 + PRINT.buildMs + PRINT.waitMs + PRINT.rollMs + PRINT.restMs;
    expect(printedWorm(2200, next + 100)).toEqual({ built: 0.025, roll: 0 });
    expect(printedWorm(2200, 0, true)).toEqual({ built: 1, roll: 0 });
  });

  it('2.1: los barrios se apagan desde la torre hacia fuera', () => {
    expect(districtOffAt(1430)).toBeLessThan(districtOffAt(800));
    expect(districtOffAt(800)).toBeLessThan(districtOffAt(-200));
  });

  it('2.2: la gente sale, anda hacia la derecha y la de atras entra por la puerta del sotano', () => {
    const row = { y: 0, scale: 1, speed: 100, color: '#000', until: 1200, people: [] };
    expect(walkerX(row, -1000, 500)).toBeNull();
    const early = walkerX(row, -1000, 2000);
    const later = walkerX(row, -1000, 4000);
    expect(early).not.toBeNull();
    expect(later ?? 0).toBeGreaterThan(early ?? 0);
    expect(walkerX(row, -1000, 60000)).toBeNull();
  });
});

describe('la IA (T-049, MC-05)', () => {
  it('tres propuestas, cada una con sus cables de la cabeza al suelo, que en el suelo echan raices', () => {
    expect(AI_DESIGNS).toHaveLength(3);
    expect(AI_DESIGNS).toContain(AI_DESIGN);
    for (const design of AI_DESIGNS) {
      for (const view of ['back', 'front'] as const) {
        const strands = design.strands(view);
        expect(strands.length).toBeGreaterThan(4);
        const rooted = strands.filter((strand) => strand.roots.length > 0);
        expect(rooted.length).toBeGreaterThan(4);
        for (const strand of rooted) {
          expect(strand.hair[0].y).toBeLessThan(-AI_HEIGHT * 0.9);
          expect(strand.hair[strand.hair.length - 1].y).toBe(0);
        }
      }
    }
  });

  it('las propuestas se distinguen por cuanto pelo llega al suelo', () => {
    const rooted = AI_DESIGNS.map((design) => design.strands('back').length);
    expect(new Set(rooted).size).toBe(3);
  });
});

describe('como se pinta (T-049, ADR-0027)', () => {
  it('el diseno cabe entero y centrado en cualquier pantalla', () => {
    expect(stageFit(1600, 900)).toEqual({ scale: 1, x: 0, y: 0 });
    const phone = stageFit(812, 375);
    expect(phone.scale).toBeCloseTo(375 / 900);
    expect(phone.x).toBeGreaterThan(0);
    expect(phone.y).toBe(0);
    // Lo que sobra a los lados lo cubre el margen pintado.
    expect(phone.x / phone.scale).toBeLessThan(OVERSCAN.x);
    const tablet = stageFit(1024, 768);
    expect(tablet.y / tablet.scale).toBeLessThan(OVERSCAN.y);
    expect(STAGE).toEqual({ width: 1600, height: 900 });
  });

  it('las capas fijas se pintan a la resolucion de la pantalla, sin pasarse, y menos en la calidad baja', () => {
    expect(layerResolution(1, 1)).toBe(1);
    expect(layerResolution(1, 3)).toBe(1.5);
    expect(layerResolution(0.2, 1)).toBe(0.5);
    expect(layerResolution(1, 1, 0.75)).toBe(0.75);
  });

  it('un adorno no se pinta en un nivel que no lo tiene (ADR-0006)', () => {
    const look = { particles: 0, life: 1, glows: false, still: false };
    expect(layerHidden({ id: 'a', art: 'dust', depth: 0, decor: 'particles' }, look)).toBe(true);
    expect(layerHidden({ id: 'a', art: 'dust', depth: 0, decor: 'glows' }, look)).toBe(true);
    expect(layerHidden({ id: 'a', art: 'room1971', depth: 0 }, look)).toBe(false);
  });
});

describe('lo que suena (T-049, T-057, T-096, T-115, regla 10)', () => {
  const beats: CinematicBeat[] = ['type', 'hop', 'glitch', 'charge', 'print', 'roll', 'powerDown', 'door', 'sprout', 'pop', 'shot', 'clink', 'doorOpen', 'stamp', 'papers', 'cross', 'turn', 'lights', 'thread', 'keys', 'fist'];

  it('cada momento tiene su efecto, centrado y con su entrada en SFX', () => {
    for (const beat of beats) {
      const cue = cinematicCue(beat);
      expect(cue.pan).toBe(0);
      expect(SFX[cue.id]).toBeDefined();
    }
    expect(cinematicCue('door').id).toBe('cineDoor');
    expect(cinematicCue('powerDown').id).toBe('cinePowerDown');
    expect(cinematicCue('clink').id).toBe('cineClink');
    expect(cinematicCue('doorOpen').id).toBe('cineDoorOpen');
    expect(cinematicCue('stamp').id).toBe('cineStamp');
    expect(['papers', 'cross', 'turn', 'lights'].map((beat) => cinematicCue(beat as CinematicBeat).id)).toEqual(['cinePapers', 'cineCross', 'cinePage', 'cineLights']);
  });

  it('al cambiar de escena se pasa pagina; entre planos de una escena no suena nada', () => {
    expect(cinematicTransitionCue('page')?.id).toBe('cinePage');
    expect(cinematicTransitionCue('fade')).toBeNull();
    expect(cinematicTransitionCue('open')).toBeNull();
  });

  it('sus efectos van por el canal de los menus: el juego esta en pausa detras', () => {
    for (const id of ['cinePage', 'cineGlitch', 'cineCharge', 'cinePrint', 'cinePowerDown', 'cineDoor', 'cineClink', 'cineDoorOpen', 'cineStamp', 'cinePapers', 'cineCross', 'cineLights'] as const) expect(SFX[id].bus).toBe('ui');
  });
});
