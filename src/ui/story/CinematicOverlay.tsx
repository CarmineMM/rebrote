/**
 * La cinematica en pantalla (T-049, `CinematicOverlay`): el lienzo, el titulo de la escena y la franja con la narracion
 * de quien habla, con el texto letra a letra (`captionParts`) o al paso de su voz grabada (`useNarration`, T-104).
 *
 * Pinta con `CinematicRenderer` (`render.ts`).
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { HUM, humStep } from '../../game/audio/cinematicHum';
import { cinematicCue, cinematicTransitionCue } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import type { CinematicCutouts } from '../../game/view/portrait';
import { CAST } from '../../game/view/characters/cast';
import { portraitUrl } from '../../game/view/characters/portraitImage';
import { AI_DESIGN, type AiDesign } from '../../game/view/cinematic/aiArt';
import { type ArtEnv, type BustId, type CinematicImages, NO_IMAGES, bustPose } from '../../game/view/cinematic/art';
import { CinematicRenderer, layerResolution, stageFit, tintedImage } from '../../game/view/cinematic/render';
import {
  type Cinematic,
  SCENE_TITLE_MS,
  TRANSITION_MS,
  autoAdvanceAt,
  beatsBetween,
  narrationDelay,
  shotActionMs,
  startsScene,
  transitionInto,
  type Transition,
} from '../../game/view/cinematic/shots';
import { QUALITY_PROFILES, type QualityLevel } from '../../game/view/quality';
import { NO_AUTO_FULLSCREEN } from '../useFullscreen';
import { useLanguage, useText } from '../useText';
import { Cameo, SpokenText, reducedMotion, toneStyle, useSpeech } from './Portrait';
import { cardText, isFaceless, isSaid, isSpoken, stepText, type StoryId, type StoryStep } from './stories';
import { typingDuration } from './typewriter';
import { useNarration } from './useNarration';

interface CinematicOverlayProps {
  story: StoryId;
  /** El paso en curso: su plano y su texto. */
  step: StoryStep;
  index: number;
  count: number;
  cinematic: Cinematic;
  /** Nombre del jugador (T-033) o null: por si algun plano lo dice. */
  name: string | null;
  /** Nivel grafico (ADR-0006): cuanto se pinta y a que resolucion. */
  quality: QualityLevel;
  /** Creeper, el gusano, la disparadora y la estatua recortados por la escena (regla 3); mientras no lleguen, no salen. */
  art: CinematicCutouts | null;
  /** Propuesta de la IA que se pinta; por defecto, la del juego. La galeria prueba otras. */
  ai?: AiDesign;
  /** Tapada por la pausa o el aviso de girar: no se ve, el tiempo no avanza y no atiende teclas. */
  hidden?: boolean;
  /** Empieza el primer plano a estos ms, sin su transicion: la galeria lo usa para revisar un momento concreto. */
  startAt?: number;
  /** Sin voz (T-104): la galeria enseña varias copias a la vez y solo habla una. */
  mute?: boolean;
  onNext: () => void;
  onSkip: () => void;
}

/** Lo que tarda en irse al acabar o saltarla, en ms. */
const LEAVE_MS = 320;

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

/** Los bustos de una cinematica que no dice cuales (`Cinematic.busts`). */
const USUAL_BUSTS: readonly BustId[] = ['boxer', 'patty'];

/**
 * Las imagenes que usan las cinematicas: los recortes de la escena (y sus versiones en el verde de las pantallas) y los
 * bustos que salen en sus planos, con los ojos abiertos y cerrados.
 */
function useCinematicImages(art: CinematicCutouts | null, busts: readonly BustId[] = USUAL_BUSTS): CinematicImages {
  const [images, setImages] = useState<CinematicImages>(NO_IMAGES);
  useEffect(() => {
    let alive = true;
    const bust = async (id: BustId) => {
      const { character, expression } = bustPose(id);
      const [open, blink] = await Promise.all([false, true].map((closed) => loadImage(portraitUrl(CAST[character], { expression, blink: closed, open: false }))));
      return open && blink ? ([[id, { open, blink }]] as const) : [];
    };
    void Promise.all([
      loadImage(art?.creeper ?? ''),
      loadImage(art?.worm ?? ''),
      loadImage(art?.shooter ?? ''),
      loadImage(art?.statue ?? ''),
      Promise.all(busts.map(bust)),
    ]).then(([creeper, worm, shooter, statue, cast]) => {
      if (!alive) return;
      setImages({
        creeper,
        worm,
        shooter,
        statue,
        creeperGreen: creeper ? tintedImage(creeper, '#2fd07a') : null,
        wormGreen: worm ? tintedImage(worm, '#2fd07a') : null,
        busts: Object.fromEntries(cast.flat()),
      });
    });
    return () => {
      alive = false;
    };
  }, [art, busts]);
  return images;
}

/**
 * Las lineas de un rotulo (T-057): si lleva «: », lo de antes va pequeno encima, con los dos puntos, y lo de despues, grande
 * ("Segunda parte:" / "el viaje"), como el titulo de un tebeo. Si no, una sola.
 */
export function captionParts(text: string): string[] {
  const at = text.indexOf(': ');
  return at > 0 ? [text.slice(0, at + 1), text.slice(at + 2)] : [text];
}

/** El reloj de la cinematica: el plano en curso, cuanto lleva, de cual se viene y cuanto lleva la transicion. */
interface Clock {
  index: number;
  t: number;
  transition: Transition;
  previous: { index: number; t: number } | null;
  last: number | null;
}

/**
 * Una cinematica de la historia (T-049, ADR-0027): planos de motion comic a pantalla completa que pinta un lienzo
 * (`CinematicRenderer`), con la narracion de quien habla en una franja abajo (MC-07): su retrato redondo, su nombre y el
 * texto letra a letra. Si la secuencia tiene voces grabadas (T-104), se oye a quien narra: el texto y la boca van con la
 * voz, y el plano pasa solo cuando se calla. Cada paso de la secuencia es un plano; como en las viñetas (MC-06), un
 * toque, un clic, Espacio o Intro completa el texto y el siguiente pasa de plano, mientras el plano sigue moviendose. Si la
 * cinematica avanza sola (`autoAdvance`, T-057), ademas pasa de plano sin tocar nada cuando ha dado tiempo a leerlo. Un
 * paso de rotulo (T-057) no lo dice nadie: su texto sale grande sobre el plano, como el rotulo de un tebeo, y la franja va
 * sin retrato. Un paso que si dice alguien puede llevar un rotulo detras (`card`, T-096): sale cuando ya lo ha dicho. Quien
 * habla sin que se le vea la cara (`FacelessStep`, T-115) lleva su placa y no su retrato, y un plano en el que nadie dice nada
 * (`SilentStep`) deja la franja vacia. "Saltar" (o Esc) la cierra entera. Con movimiento reducido, los planos salen quietos y
 * solo cambian con fundidos.
 */
export function CinematicOverlay({ story, step, index, count, cinematic, name, quality, art, ai = AI_DESIGN, hidden = false, startAt = 0, mute = false, onNext, onSkip }: CinematicOverlayProps) {
  const t = useText();
  const language = useLanguage();
  const titleId = useId();
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  /** El rotulo del plano ya entro (T-057). */
  const [titled, setTitled] = useState(false);
  const images = useCinematicImages(art, cinematic.busts);
  const text = stepText(t, story, step, name);
  /** Quien lo dice, si tiene retrato; `faceless`, si no (T-115). Los dos null en un rotulo o en un plano mudo. */
  const spoken = isSpoken(step) ? step : null;
  const faceless = isFaceless(step) ? step.faceless : null;
  /** Lo que se dice en la franja; vacio si no lo dice nadie. */
  const line = isSaid(step) ? text : '';
  const card = cardText(t, story, step);
  const narrated = useNarration({ story, step: step.id, language, text: line, hidden, leaving, leaveMs: LEAVE_MS, mute });
  // Sin voz grabada, el narrador solo pone la cara (`speaker` no suena aqui). Un rotulo no se "dice": sale entero.
  const speech = useSpeech({
    speaker: spoken?.speaker ?? 'boxer',
    text: line,
    delayMs: narrationDelay(cinematic, index),
    paused: hidden || leaving,
    replay: `${story}:${step.id}`,
    voice: narrated.voice,
  });
  /** El bucle de dibujo lee la voz del plano en curso sin volver a empezar. */
  const narration = useRef(narrated);
  narration.current = narrated;
  const last = index + 1 >= count;
  /** A los cuantos ms del plano pasa solo al siguiente, o null si espera un toque (T-057). */
  const autoAt = autoAdvanceAt(cinematic, index, line ? typingDuration(line) : 0);

  const renderer = useRef<CinematicRenderer | null>(null);
  if (!renderer.current) renderer.current = new CinematicRenderer(cinematic);
  useEffect(() => () => renderer.current?.dispose(), []);

  const profile = QUALITY_PROFILES[quality];
  const still = reducedMotion();
  const look = { particles: profile.particles, life: profile.life, glows: profile.glows, still };
  const env = useRef<ArtEnv>({ look, screen: t.story.cinematic.screen, images, ai });
  env.current = { look, screen: t.story.cinematic.screen, images, ai };
  /** Pixeles del lienzo por pixel CSS, y cuanto detalle llevan las capas, segun el nivel. */
  const detail = profile.renderScale < 1 ? 0.75 : 1;

  const clock = useRef<Clock>({ index, t: startAt, transition: transitionInto(cinematic, index), previous: null, last: null });

  // Un paso nuevo: el plano nuevo empieza de cero y entra con su transicion desde donde iba el anterior.
  useEffect(() => {
    const c = clock.current;
    if (c.index === index) return;
    const transition = transitionInto(cinematic, index);
    c.previous = { index: c.index, t: c.t };
    c.index = index;
    c.t = 0;
    c.transition = transition;
    const cue = cinematicTransitionCue(transition);
    if (cue) sfx.play(cue.id, cue.pan);
  }, [index, cinematic]);

  // El lienzo ocupa toda la pantalla, a la densidad de la pantalla (menos en la calidad baja).
  const view = useRef({ width: 1, height: 1, pixelRatio: 1 });
  /** Ajusta el lienzo al sitio que tiene, si cambio. */
  const fit = useCallback(() => {
    const element = host.current;
    const target = canvas.current;
    if (!element || !target) return;
    const width = Math.max(1, element.clientWidth);
    const height = Math.max(1, element.clientHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2) * detail;
    const v = view.current;
    if (v.width === width && v.height === height && v.pixelRatio === pixelRatio) return;
    view.current = { width, height, pixelRatio };
    target.width = Math.round(width * pixelRatio);
    target.height = Math.round(height * pixelRatio);
  }, [detail]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit]);

  const resolution = () => layerResolution(stageFit(view.current.width, view.current.height).scale, window.devicePixelRatio || 1, detail);

  // Prepara las capas del plano y del siguiente, y suelta las de los que ya pasaron.
  useEffect(() => {
    const paint = renderer.current;
    if (!paint) return;
    paint.prepare(index, env.current, resolution());
    paint.keep([index - 1, index, index + 1]);
    const ahead = window.setTimeout(() => paint.prepare(index + 1, env.current, resolution()), 400);
    return () => window.clearTimeout(ahead);
    // `resolution` y `env` se leen en el momento.
  }, [index, ai, quality]);

  /** Cuando empezo la ultima vuelta del zumbido (T-115), en el reloj de `requestAnimationFrame`, o null si no suena. */
  const hum = useRef<number | null>(null);
  const hushHum = useCallback((ms: number) => {
    if (hum.current === null) return;
    hum.current = null;
    sfx.hush('cineHum', ms);
  }, []);
  // Tapada, saltada o quitada de golpe, el zumbido no se queda sonando.
  useEffect(() => {
    if (hidden || leaving) hushHum(HUM.cutMs);
  }, [hidden, leaving, hushHum]);
  useEffect(() => () => hushHum(HUM.cutMs), [hushHum]);

  // El reloj y el dibujo: avanza solo a la vista; suena lo que toca en cada momento del plano.
  useEffect(() => {
    if (hidden) return;
    let frame = 0;
    const tick = (now: number) => {
      fit();
      const c = clock.current;
      const dt = c.last === null ? 0 : Math.min(100, now - c.last);
      c.last = now;
      const shot = cinematic.shots[c.index];
      const before = c.t;
      c.t += dt;
      if (c.previous) {
        c.previous.t += dt;
        if (c.t >= TRANSITION_MS[c.transition]) c.previous = null;
      }
      if (shot && !leaving) {
        for (const beat of beatsBetween(shot, before, c.t)) {
          const cue = cinematicCue(beat);
          sfx.play(cue.id, cue.pan);
        }
        // En tiempo de verdad y no en el del plano, que en un equipo lento va por detras de lo que suena.
        const turn = humStep(shot.hum === true, hum.current === null ? null : now - hum.current);
        if (turn === 'start') {
          hum.current = now;
          sfx.play('cineHum');
        } else if (turn === 'stop') hushHum(HUM.leaveMs);
      }
      const showCaption = startsScene(cinematic, c.index) && c.t < SCENE_TITLE_MS;
      const scene = shot ? cinematic.scenes[shot.scene] : null;
      setCaption(showCaption && scene ? scene : null);
      setTitled(shot?.caption !== undefined && (env.current.look.still || c.t >= shot.caption.at));
      const auto = autoNext.current;
      narration.current.mix();
      // Con voz, manda cuando se calla (VZ-04); sin ella, lo que diga la cinematica.
      const goes = narration.current.advances(c.t, shot ? shotActionMs(shot) : 0) ?? (auto.at !== null && c.t >= auto.at);
      if (goes && auto.index === c.index && auto.fired !== c.index && !leaving) {
        auto.fired = c.index;
        goOn.current();
      }
      const ctx = canvas.current?.getContext('2d');
      if (ctx && renderer.current) {
        const mix = env.current.look.still && c.transition !== 'fade' ? 1 : Math.min(1, c.t / TRANSITION_MS[c.transition]);
        renderer.current.draw(ctx, view.current, { index: c.index, t: c.t, transition: c.transition, mix, previous: c.previous }, env.current, resolution());
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clock.current.last = null;
    };
  }, [hidden, leaving, cinematic, fit, hushHum]);

  const leave = useCallback(
    (then: () => void) => {
      if (leaving) return;
      if (reducedMotion()) return then();
      setLeaving(true);
      window.setTimeout(then, LEAVE_MS);
    },
    [leaving],
  );

  /** Un toque: completa el texto si aun sale; si ya salio, trae el rotulo que falte o pasa al plano siguiente (o se acaba). */
  const advance = useCallback(() => {
    if (leaving || hidden) return;
    if (!speech.done) {
      speech.finish();
      return;
    }
    // Lo ha dicho y su rotulo aun no ha salido (T-096): el toque lo trae, para que nadie se lo pase sin verlo.
    const cardAt = cinematic.shots[index]?.caption?.at;
    if (line && cardAt !== undefined && !titled) {
      clock.current.t = Math.max(clock.current.t, cardAt - 1);
      return;
    }
    if (last) leave(onNext);
    else onNext();
  }, [leaving, hidden, speech, line, titled, cinematic, index, last, leave, onNext]);

  const skip = useCallback(() => leave(onSkip), [leave, onSkip]);

  /** Pasa solo de plano (o acaba), una vez por plano, cuando el reloj del plano llega a `autoAt`. */
  const autoNext = useRef<{ at: number | null; index: number; fired: number }>({ at: autoAt, index, fired: -1 });
  autoNext.current.at = autoAt;
  autoNext.current.index = index;
  const goOn = useRef(() => {});
  goOn.current = () => {
    if (leaving || hidden) return;
    if (last) leave(onNext);
    else onNext();
  };

  // El boton de seguir tiene el foco: Espacio e Intro funcionan desde el principio.
  useEffect(() => {
    if (!hidden) nextButton.current?.focus({ preventScroll: true });
  }, [hidden, step.id]);

  // Teclado, como en las viñetas: Espacio e Intro siguen, Esc salta; la P sigue llegando al juego para pausar.
  useEffect(() => {
    if (hidden) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'p' || event.key === 'P') return;
      event.stopPropagation();
      if (event.repeat) return;
      const onButton = event.target instanceof HTMLElement && event.target.closest('.cinematic button') !== null;
      if (event.key === 'Escape') {
        event.preventDefault();
        skip();
      } else if ((event.key === 'Enter' || event.key === ' ') && !onButton) {
        event.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [hidden, advance, skip]);

  const scenes = t.story.cinematic.scenes as Readonly<Record<string, string>>;

  return (
    <div
      ref={host}
      className={`cinematic is-${spoken?.speaker ?? faceless ?? 'caption'}${leaving ? ' is-leaving' : ''}${hidden ? ' is-hidden' : ''}`}
      style={spoken ? toneStyle(CAST[spoken.speaker]) : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby={line || card !== null ? titleId : undefined}
      aria-label={line || card !== null ? undefined : t.story.cinematic.shotOf(index + 1, count)}
      onClick={(event) => {
        if (!(event.target instanceof HTMLElement && event.target.closest('button'))) advance();
      }}
      {...{ [NO_AUTO_FULLSCREEN]: '' }}
    >
      <canvas ref={canvas} className="cinematic-canvas" aria-hidden="true" />
      {caption && (
        <p key={caption} className="cinematic-caption" style={{ animationDuration: `${SCENE_TITLE_MS}ms` }}>
          {scenes[caption] ?? caption}
        </p>
      )}
      {card !== null && (
        <p id={line ? undefined : titleId} key={step.id} className={`cinematic-card${cinematic.shots[index]?.caption?.centered ? ' is-centered' : ''}${titled ? ' is-in' : ''}`}>
          {captionParts(card).map((part, i, parts) => (
            <span key={i} className={parts.length > 1 && i === 0 ? 'cinematic-card-kicker' : 'cinematic-card-title'}>
              {part}
            </span>
          ))}
        </p>
      )}
      <div className={`cinematic-strip${spoken ? '' : line ? ' is-faceless' : ' is-bare'}`}>
        {spoken && <Cameo speaker={spoken.speaker} expression={spoken.expression} open={speech.open} blink={speech.blink} className="cinematic-cameo" />}
        {line && (
          <div className="cinematic-say">
            <p id={titleId} className="cinematic-name">
              {spoken ? t.story.names[spoken.speaker] : faceless && t.story.faceless[faceless]}
            </p>
            <p className="cinematic-text">
              <SpokenText text={line} typed={speech.typed} />
            </p>
          </div>
        )}
        <div className="cinematic-foot">
          <span className="cinematic-dots" role="img" aria-label={t.story.cinematic.shotOf(index + 1, count)}>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={`cinematic-dot${i < index ? ' is-done' : i === index ? ' is-current' : ''}`} />
            ))}
          </span>
          <button type="button" className="cinematic-skip" onClick={skip}>
            {t.story.skip}
          </button>
          <button ref={nextButton} type="button" className={`cinematic-next${speech.done ? ' is-ready' : ''}`} onClick={advance}>
            {t.story.next} <span className="story-arrow" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    </div>
  );
}
