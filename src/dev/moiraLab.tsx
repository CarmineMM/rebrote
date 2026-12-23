/**
 * Pestana "Moira" de la galeria de cinematicas (T-095): las propuestas de su cara, su pelo y sus manos. Las tres (a, b y c)
 * junto a la silueta de hoy, una tarjeta que compara sus manos (MO-04), con dos de sus gestos en un plano, y otra para
 * mezclar las piezas. De cada una: de espaldas, de frente, primer plano, media cara con un ojo que se enciende, manos,
 * boceto a tinta, en un plano con Boxer y a 568 x 320. Arriba se elige cuantos mechones siguen encendidos. Solo desarrollo:
 * sus textos van en espanol sin `src/i18n/`.
 */
import { useEffect, useRef, useState } from 'react';
import { CAST } from '../game/view/characters/cast';
import { portraitUrl } from '../game/view/characters/portraitImage';
import { AI_COLORS, AI_DESIGN, paintAiEyes, paintLitStrand, type AiLook, type AiView } from '../game/view/cinematic/aiArt';
import { glow, lerp, vertical, type Ctx } from '../game/view/cinematic/geometry';
import { MOIRA, MOIRA_DESIGNS, paintMoira, type MoiraParts } from '../game/view/cinematic/moiraArt';
import { paintHalfShade, type MoiraEyes, type MoiraFace } from '../game/view/cinematic/moiraFace';
import { locksLit, type MoiraHair, type MoiraLocks } from '../game/view/cinematic/moiraHair';
import { paintGrasp, type MoiraHands } from '../game/view/cinematic/moiraHands';
import { SKETCH_SHEET, paintMoiraSketch } from '../game/view/cinematic/moiraSketch';

const HAIR_NAMES: Record<MoiraHair, string> = { loose: 'Tres mechones sueltos', braids: 'Tres trenzas de cable', today: 'Un solo haz, como hoy' };
const FACE_NAMES: Record<MoiraFace, string> = { light: 'Rasgos hechos con luz', full: 'Cara entera, con piel', minimal: 'Solo ojos y boca' };
const HANDS_NAMES: Record<MoiraHands, string> = {
  still: 'Quietas, como hoy',
  thread: 'Un hilo entre los dedos',
  sleeves: 'El hilo, con mangas abullonadas y manos en punta',
  command: 'Con mangas, dando una orden',
  reach: 'Con mangas, intentando cogerte',
};
/** La letra de cada una en la task (MO-04). */
const HANDS_LETTERS: Record<MoiraHands, string> = { thread: 'a', still: 'b', sleeves: 'c', command: 'd', reach: 'e' };

/** Quien se pinta: una propuesta (o una mezcla) o la silueta que usa el juego. */
type Who = MoiraParts | 'today';

interface Look {
  readonly locks: MoiraLocks;
  readonly look: AiLook;
}

/** Que parte de la figura se ve: su centro y cuantas unidades de alto entran. */
interface Framing {
  readonly x: number;
  readonly y: number;
  readonly tall: number;
}

const BODY: Framing = { x: 0, y: -280, tall: 782 };
const CLOSE: Framing = { x: 0, y: -567, tall: 158 };
const HALF: Framing = { x: 10, y: -573, tall: 96 };
const HANDS_AT: Record<MoiraHands, Framing> = { thread: { x: 0, y: -392, tall: 150 }, sleeves: { x: 0, y: -434, tall: 200 }, command: { x: 122, y: -418, tall: 230 }, reach: { x: 40, y: -455, tall: 200 }, still: { x: 0, y: -340, tall: 330 } };

/** Un lienzo al doble de resolucion que se vuelve a pintar cuando cambia algo de `deps`. */
function Canvas({ width, height, paint, deps }: { width: number; height: number; paint: (ctx: Ctx) => void; deps: readonly unknown[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(paint);
  latest.current = paint;
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    element.width = width * 2;
    element.height = height * 2;
    ctx.scale(2, 2);
    latest.current(ctx);
    // `deps` son los de quien pinta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, ...deps]);
  return <canvas ref={canvas} className="cin-canvas" style={{ width }} />;
}

/** La sala a oscuras con la luz detras: el contraluz de los planos 1.2 y 1.3. */
function backdrop(ctx: Ctx, width: number, height: number, floor: boolean): void {
  ctx.fillStyle = vertical(ctx, 0, height, ['#0f1a22', '#101521', '#07070c']);
  ctx.fillRect(0, 0, width, height);
  glow(ctx, width / 2, height * 0.45, height * 0.7, 'rgba(125, 255, 192, 0.22)');
  if (!floor) return;
  ctx.fillStyle = 'rgba(57, 229, 140, 0.05)';
  ctx.fillRect(0, height * 0.86, width, height * 0.14);
}

function paintWho(ctx: Ctx, who: Who, view: AiView, { locks, look }: Look, eyes: MoiraEyes = [1, 1]): void {
  if (who !== 'today') {
    paintMoira(ctx, who, view, look, { locks, eyes });
    return;
  }
  // La silueta del juego tal cual, con sus cables encendidos como en la cinematica.
  const lit = () => AI_DESIGN.strands(view).forEach((strand) => paintLitStrand(ctx, strand, 0, 1, look, 0.9));
  if (view === 'back') {
    AI_DESIGN.paint(ctx, view, look);
    lit();
    return;
  }
  AI_DESIGN.paint(ctx, view, look, 'behind');
  lit();
  AI_DESIGN.paint(ctx, view, look, 'body');
  paintAiEyes(ctx, 1, look);
}

/** Pone la figura en un lienzo con un encuadre y la pinta. */
function framed(ctx: Ctx, width: number, height: number, at: Framing, paint: () => void): void {
  const scale = height / at.tall;
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-at.x, -at.y);
  paint();
  ctx.restore();
}

function Figure({ who, view, at, width, height, state }: { who: Who; view: AiView; at: Framing; width: number; height: number; state: Look }) {
  return (
    <Canvas
      width={width}
      height={height}
      deps={[JSON.stringify(who), view, at, state]}
      paint={(ctx) => {
        backdrop(ctx, width, height, at === BODY);
        framed(ctx, width, height, at, () => paintWho(ctx, who, view, state));
      }}
    />
  );
}

/** El color de la oscuridad que se come media cara. */
const DARK = '6, 6, 11';
/** Un ciclo de la media cara: a oscuras, el ojo se enciende y se queda. */
const WAKE = { cycle: 5200, from: 900, lasts: 700 } as const;

/** Media cara: casi todo a oscuras hasta que se le enciende un ojo. Las dos imagenes se pintan una vez y se funden. */
function HalfFace({ who, size, state }: { who: MoiraParts; size: number; state: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    element.width = size * 2;
    element.height = size * 2;
    const still = (awake: boolean) => {
      const layer = document.createElement('canvas');
      layer.width = size * 2;
      layer.height = size * 2;
      const c = layer.getContext('2d');
      if (!c) return layer;
      c.scale(2, 2);
      c.fillStyle = `rgb(${DARK})`;
      c.fillRect(0, 0, size, size);
      framed(c, size, size, HALF, () => {
        paintWho(c, who, 'front', state, [0, awake ? 1 : 0]);
        paintHalfShade(c, DARK);
      });
      if (!awake) {
        c.fillStyle = `rgba(${DARK}, 0.72)`;
        c.fillRect(0, 0, size, size);
      }
      return layer;
    };
    const asleep = still(false);
    const awake = still(true);
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) % WAKE.cycle;
      ctx.globalAlpha = 1;
      ctx.drawImage(asleep, 0, 0);
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - WAKE.from) / WAKE.lasts));
      ctx.drawImage(awake, 0, 0);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [who, size, state]);
  return <canvas ref={canvas} className="cin-canvas" style={{ width: size }} />;
}

/** La imagen de Boxer, dudoso, cuando esta cargada. */
function useBoxer(): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const element = new Image();
    element.onload = () => setImage(element);
    element.src = portraitUrl(CAST.boxer, { expression: 'doubtful', blink: false, open: false });
  }, []);
  return image;
}

/** Los dos en el mismo plano, para ver que no parecen de dos juegos: Boxer delante y ella detras, enorme. */
function WithBoxer({ who, height, boxer, state }: { who: Who; height: number; boxer: HTMLImageElement | null; state: Look }) {
  const width = Math.round((height * 16) / 9);
  return (
    <Canvas
      width={width}
      height={height}
      deps={[who, boxer, state]}
      paint={(ctx) => {
        backdrop(ctx, width, height, false);
        framed(ctx, width, height, { x: -62, y: -528, tall: 236 }, () => paintWho(ctx, who, 'front', state));
        if (!boxer) return;
        const tall = height * 0.72;
        ctx.drawImage(boxer, width * 0.03, height - tall, (tall * boxer.width) / boxer.height, tall);
      }}
    />
  );
}

/** Un plano de cine: el encuadre, y lo que se ve de ella. */
const ORDER_SHOT: Framing = { x: 62, y: -470, tall: 330 };
const GRASP_SHOT: Framing = { x: 14, y: -520, tall: 224 };
/** La mano se alza, espera, se lanza hacia quien mira y tiembla sin llegar a cerrarse. */
const LUNGE = { cycle: 4600, from: 1100, lasts: 750, back: 3300, returns: 1000 } as const;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const during = (t: number, from: number, lasts: number) => Math.min(1, Math.max(0, (t - from) / lasts));

/** Intenta coger a quien mira: ella se pinta una vez y, encima, la mano en cada fotograma, mientras el plano se acerca. */
function GraspShot({ parts, height, state }: { parts: MoiraParts; height: number; state: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = Math.round((height * 16) / 9);
  const { hair, face } = parts;
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    element.width = width * 2;
    element.height = height * 2;
    const layer = document.createElement('canvas');
    layer.width = width * 2;
    layer.height = height * 2;
    const still = layer.getContext('2d');
    if (!still) return;
    still.scale(2, 2);
    backdrop(still, width, height, false);
    framed(still, width, height, GRASP_SHOT, () => paintMoira(still, { hair, face, hands: 'reach' }, 'front', state.look, { locks: state.locks, eyes: [1, 1], near: null }));
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) % LUNGE.cycle;
      const out = easeInOut(during(t, LUNGE.from, LUNGE.lasts)) - easeInOut(during(t, LUNGE.back, LUNGE.returns));
      const shake = out > 0.98 ? Math.sin(t / 34) * 0.006 : Math.sin(t / 420) * 0.012;
      const zoom = 1 + 0.07 * out;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate(width, height);
      ctx.scale(zoom, zoom);
      ctx.translate(-width, -height);
      ctx.drawImage(layer, 0, 0);
      ctx.scale(2, 2);
      framed(ctx, width, height, GRASP_SHOT, () => paintGrasp(ctx, 0.14 + 0.78 * out + shake, state.look));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [hair, face, width, height, state]);
  return <canvas ref={canvas} className="cin-canvas" style={{ width }} />;
}

/** Sus manos sobre la misma Moira, de cuerpo entero, de cerca y de espaldas, y dos gestos en un plano. */
function HandsCard({ parts, height, state }: { parts: MoiraParts; height: number; state: Look }) {
  const wide = Math.round(height * 0.86);
  return (
    <section className="cin-card" style={{ borderColor: AI_COLORS.lightDeep }}>
      <header>
        <h2>Las manos (MO-04), una junto a otra</h2>
        <p>
          Con el pelo y la cara de «Tu mezcla». Elegidas las mangas de vestido antiguo, abullonadas hasta el codo y con puño de volante. Con ellas, las manos
          son estrechas y de dedos largos que acaban en punta, como si la uña fuera el propio dedo. La c) es una pose de reposo; la d) y la e) son gestos
          para un plano. No se excluyen: puede estar en reposo con la c) y usar los otros dos en las cinemáticas.
        </p>
      </header>
      <div className="cin-views">
        {(['still', 'thread', 'sleeves', 'command', 'reach'] as const).map((hands) => (
          <figure key={hands}>
            <div className="moira-group">
              <Figure who={{ ...parts, hands }} view="front" at={BODY} width={wide} height={height} state={state} />
              <Figure who={{ ...parts, hands }} view="front" at={HANDS_AT[hands]} width={height} height={height} state={state} />
              <Figure who={{ ...parts, hands }} view="back" at={BODY} width={wide} height={height} state={state} />
            </div>
            <figcaption>
              {HANDS_LETTERS[hands]}) {HANDS_NAMES[hands]}
            </figcaption>
          </figure>
        ))}
        <figure>
          <Figure who={{ ...parts, hands: 'command' }} view="front" at={ORDER_SHOT} width={Math.round((height * 16) / 9)} height={height} state={state} />
          <figcaption>La orden, en un plano de cinemática</figcaption>
        </figure>
        <figure>
          <GraspShot parts={parts} height={height} state={state} />
          <figcaption>Intenta cogerte, en un plano de cinemática (animado)</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Views({ who, height, state, boxer }: { who: Who; height: number; state: Look; boxer: HTMLImageElement | null }) {
  const sheet = Math.round((height * SKETCH_SHEET.w) / SKETCH_SHEET.h);
  const wide = Math.round(height * 1.1);
  return (
    <div className="cin-views">
      <figure>
        <Figure who={who} view="back" at={BODY} width={wide} height={height} state={state} />
        <figcaption>De espaldas</figcaption>
      </figure>
      <figure>
        <Figure who={who} view="front" at={BODY} width={wide} height={height} state={state} />
        <figcaption>De frente</figcaption>
      </figure>
      <figure>
        <Figure who={who} view="front" at={CLOSE} width={Math.round(height * 0.95)} height={height} state={state} />
        <figcaption>Primer plano</figcaption>
      </figure>
      {who !== 'today' && (
        <>
          <figure>
            <HalfFace who={who} size={height} state={state} />
            <figcaption>Media cara: se le enciende un ojo (brote 11)</figcaption>
          </figure>
          <figure>
            <Canvas width={sheet} height={height} deps={[who]} paint={(ctx) => paintMoiraSketch(ctx, who, sheet, height)} />
            <figcaption>Boceto a tinta (brote 9)</figcaption>
          </figure>
          <figure>
            <Figure who={who} view="front" at={HANDS_AT[who.hands]} width={height} height={height} state={state} />
            <figcaption>Las manos</figcaption>
          </figure>
        </>
      )}
      <figure>
        <WithBoxer who={who} height={height} boxer={boxer} state={state} />
        <figcaption>En el mismo plano que Boxer</figcaption>
      </figure>
      <figure>
        <Figure who={who} view="front" at={BODY} width={568} height={320} state={state} />
        <figcaption>A 568 × 320, de frente</figcaption>
      </figure>
    </div>
  );
}

/** Los mechones encendidos, que se apagan o se encienden poco a poco al cambiar de numero. */
function useLocks(count: number): MoiraLocks {
  const [locks, setLocks] = useState<MoiraLocks>(() => locksLit(count));
  const shown = useRef(locks);
  useEffect(() => {
    const from = shown.current;
    const to = locksLit(count);
    if (from.every((value, i) => value === to[i])) return;
    // A saltos y no en cada fotograma: son muchos lienzos a la vez.
    const steps = 8;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const next = to.map((value, i) => lerp(from[i], value, step / steps)) as unknown as MoiraLocks;
      shown.current = next;
      setLocks(next);
      if (step === steps) clearInterval(timer);
    }, 90);
    return () => clearInterval(timer);
  }, [count]);
  return locks;
}

function Choice<T extends string>({ label, value, names, onChange }: { label: string; value: T; names: Record<T, string>; onChange: (value: T) => void }) {
  return (
    <label>
      {label}{' '}
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {(Object.keys(names) as T[]).map((key) => (
          <option key={key} value={key}>
            {names[key]}
          </option>
        ))}
      </select>
    </label>
  );
}

const pick = <T extends string>(value: string | null, names: Record<T, string>, fallback: T): T => (value !== null && value in names ? (value as T) : fallback);

export function MoiraTab() {
  const [params] = useState(() => new URLSearchParams(location.search));
  const [towers, setTowers] = useState(() => Math.min(3, Math.max(0, Number(params.get('torres') ?? 3))));
  const [large, setLarge] = useState(params.get('tam') === 'grande');
  const [glows, setGlows] = useState(params.get('calidad') !== 'low');
  const [mix, setMix] = useState<MoiraParts>(() => ({
    hair: pick(params.get('pelo'), HAIR_NAMES, MOIRA.hair),
    face: pick(params.get('cara'), FACE_NAMES, MOIRA.face),
    hands: pick(params.get('manos'), HANDS_NAMES, MOIRA.hands),
  }));
  const only = params.get('solo');
  const locks = useLocks(towers);
  const [state, setState] = useState<Look>({ locks, look: { rim: true, glows } });
  useEffect(() => setState({ locks, look: { rim: true, glows } }), [locks, glows]);
  const boxer = useBoxer();
  const height = large ? 640 : 340;
  const shows = (id: string) => only === null || only === id;
  return (
    <div className="cin-rows">
      <p className="cin-note">
        T-095: cómo es la cara de Moira y cómo se reparte su pelo. Cada mechón es una torre y se apaga cuando cae. Elegidos por Carmine el pelo en tres
        mechones sueltos (MO-01), los rasgos hechos con luz (MO-02), el hilo de luz de la mejilla (MO-03) y las
        mangas con las manos en punta (MO-04). El juego sigue usando la silueta de hoy.
      </p>
      <div className="moira-bar">
        <span className="moira-group">
          Torres en pie
          {[3, 2, 1, 0].map((count) => (
            <button key={count} type="button" className={count === towers ? 'is-on' : ''} onClick={() => setTowers(count)}>
              {count}
            </button>
          ))}
        </span>
        <label>
          <input type="checkbox" checked={large} onChange={(event) => setLarge(event.target.checked)} /> Grande
        </label>
        <label>
          <input type="checkbox" checked={!glows} onChange={(event) => setGlows(!event.target.checked)} /> Sin brillos (calidad baja)
        </label>
      </div>
      {shows('manos') && <HandsCard parts={mix} height={height} state={state} />}
      {shows('hoy') && (
        <section className="cin-card is-today">
          <header>
            <h2>
              Hoy <span className="char-badge">En el juego</span>
            </h2>
            <p>La silueta de las dos cinemáticas, sin cara. Sus cables no se apagan: es para comparar.</p>
          </header>
          <Views who="today" height={height} state={state} boxer={boxer} />
        </section>
      )}
      {MOIRA_DESIGNS.filter((design) => shows(design.id)).map((design) => (
        <section key={design.id} className="cin-card">
          <header>
            <h2>
              <span className="moira-letter">{design.id.toUpperCase()}</span> {design.label}
              {design.id === 'a' && <span className="char-badge">Recomendada</span>}
            </h2>
            <p>
              {design.about} <strong>{HAIR_NAMES[design.hair]}</strong> · <strong>{FACE_NAMES[design.face]}</strong> · <strong>{HANDS_NAMES[design.hands]}</strong>
            </p>
          </header>
          <Views who={design} height={height} state={state} boxer={boxer} />
        </section>
      ))}
      {shows('mezcla') && (
        <section className="cin-card" style={{ borderColor: AI_COLORS.lightDeep }}>
          <header>
            <h2>
              <span className="moira-letter">+</span> Tu mezcla
            </h2>
            <p>Empieza con lo elegido por Carmine: mechones sueltos, rasgos de luz y mangas.</p>
            <div className="cin-tools">
              <Choice label="Pelo (MO-01)" value={mix.hair} names={HAIR_NAMES} onChange={(hair) => setMix({ ...mix, hair })} />
              <Choice label="Cara (MO-02)" value={mix.face} names={FACE_NAMES} onChange={(face) => setMix({ ...mix, face })} />
              <Choice label="Manos (MO-04)" value={mix.hands} names={HANDS_NAMES} onChange={(hands) => setMix({ ...mix, hands })} />
            </div>
          </header>
          <Views who={mix} height={height} state={state} boxer={boxer} />
        </section>
      )}
    </div>
  );
}
