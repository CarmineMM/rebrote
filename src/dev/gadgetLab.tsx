/**
 * Galeria de artilugios (T-064): `npm run dev` y abrir `/proposals/artilugios.html`. Hoy, las tres propuestas de la ballesta
 * de Ada (BA-09) para que Carmine elija; servira tambien para los artilugios que vengan.
 *
 * No la ve el jugador (`npm run build` no la incluye), asi que sus textos van en español sin `src/i18n/`. Es Canvas 2D con
 * `requestAnimationFrame`, sin Phaser: los pintores son los del juego (`crossbowArt.ts`) y la cuerda se ve con los mismos
 * fotogramas sueltos que usara el juego (`CROSSBOW_DRAW_FRAMES`). Vistas: vitrina (grande, con sus fotogramas quietos),
 * tablero (a 120 px por casilla, al lado de la disparadora y del muro, atravesando una fila de cinco gusanos), movil
 * pequeño (568 x 320), silueta y proyectiles. `?t=1.2&pausa` la abre quieta en ese segundo (para capturas).
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CROSSBOW_DESIGNS, type CrossbowDesign } from '../game/view/crossbowArt';
import {
  PROPOSALS,
  SHOW,
  SILHOUETTE_CELLS,
  boardSize,
  createLabArt,
  drawBoard,
  drawFrameStrip,
  drawProjectiles,
  drawShowcase,
  drawSilhouettes,
  type LabArt,
} from './gadgetLabStage';
import './shooterLab.css';
import './gadgetLab.css';

type Painter = (ctx: CanvasRenderingContext2D, art: LabArt, width: number, height: number, t: number, smooth: boolean) => void;

/** Ancho de casilla a 1600 x 900 (el carril del medio) y en el movil mas pequeño, 568 x 320. */
const BOARD_CELL = 120;
const SMALL_CELL = Math.round((BOARD_CELL * 320) / 900);

const SPEEDS: ReadonlyArray<readonly [number, string]> = [
  [1, '×1'],
  [0.5, '×½'],
  [0.25, '×¼'],
];

const query = new URLSearchParams(window.location.search);
const START = Number(query.get('t') ?? 0) || 0;

/** Lienzo de `width` x `height` pixeles CSS que se repinta en cada fotograma con `paint`. */
function LabCanvas({ width, height, paint, register }: { width: number; height: number; paint: Painter; register: (painter: Registered) => () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    return register((art, t, smooth) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingQuality = 'high';
      paint(ctx, art, width, height, t, smooth);
    });
  }, [width, height, paint, register]);
  return <canvas ref={ref} style={{ width, height }} className="gl-canvas" />;
}

type Registered = (art: LabArt, t: number, smooth: boolean) => void;

function ProposalCard({ design, register }: { design: CrossbowDesign; register: (painter: Registered) => () => void }) {
  const p = PROPOSALS[design];
  const [labels, setLabels] = useState<string[]>([]);
  const showcase = useRef<Painter>((ctx, art, w, h, t, smooth) => drawShowcase(ctx, art, design, w, h, t, smooth)).current;
  const strip = useRef<Painter>((ctx, art, w, h) => {
    const names = drawFrameStrip(ctx, art, design, w, h);
    setLabels((old) => (old.join() === names.join() ? old : names));
  }).current;
  return (
    <article className="gl-card">
      <h3>
        <span className="gl-letter">{p.letter}</span> {p.name}
      </h3>
      <LabCanvas width={380} height={290} paint={showcase} register={register} />
      <p>{p.about}</p>
      <LabCanvas width={380} height={84} paint={strip} register={register} />
      <div className="gl-strip-labels">
        {labels.map((label, i) => (
          <span key={i}>{label}</span>
        ))}
      </div>
    </article>
  );
}

function GadgetLab() {
  const [paused, setPaused] = useState(query.has('pausa'));
  const [speed, setSpeed] = useState(1);
  const [smooth, setSmooth] = useState(query.has('continua'));
  const settings = useRef({ paused, speed, smooth });
  settings.current = { paused, speed, smooth };
  const painters = useRef(new Set<Registered>());
  const register = useRef((painter: Registered) => {
    painters.current.add(painter);
    return () => {
      painters.current.delete(painter);
    };
  }).current;

  useEffect(() => {
    const art = createLabArt();
    let t = START;
    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = settings.current;
      if (!s.paused) t += dt * s.speed;
      for (const painter of painters.current) painter(art, t, s.smooth);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    // Para las capturas: fijar el tiempo desde fuera.
    (window as unknown as { __gadgetLab?: object }).__gadgetLab = {
      setTime: (value: number) => {
        t = value;
      },
      time: () => t,
    };
    return () => cancelAnimationFrame(frame);
  }, []);

  const board = boardSize(BOARD_CELL, CROSSBOW_DESIGNS.length);
  const small = boardSize(SMALL_CELL, CROSSBOW_DESIGNS.length);
  const boardPaint = useRef<Painter>((ctx, art, w, h, t, s) => drawBoard(ctx, art, BOARD_CELL, w, h, t, s)).current;
  const smallPaint = useRef<Painter>((ctx, art, w, h, t, s) => drawBoard(ctx, art, SMALL_CELL, w, h, t, s, false)).current;
  const silhouettePaint = useRef<Painter>((ctx, art, w, h) => drawSilhouettes(ctx, art, w, h)).current;
  const projectilePaint = useRef<Painter>((ctx, art, w, h, t) => drawProjectiles(ctx, art, w, h, t)).current;

  return (
    <div className="lab gl-page">
      <header className="lab-bar">
        <h1>
          Artilugios <span>la ballesta de Ada (T-064, BA-09), solo desarrollo</span>
        </h1>
        <div className="lab-tools">
          <button className={paused ? 'is-on' : ''} onClick={() => setPaused(!paused)}>
            {paused ? 'Seguir' : 'Pausa'}
          </button>
          {SPEEDS.map(([value, name]) => (
            <button key={value} className={speed === value ? 'is-on' : ''} onClick={() => setSpeed(value)}>
              {name}
            </button>
          ))}
          <label className="lab-check" title="Sin fotogramas: como se veria la cuerda si se repintara en cada momento">
            <input type="checkbox" checked={smooth} onChange={(event) => setSmooth(event.target.checked)} /> Cuerda continua
          </label>
        </div>
      </header>

      <main className="gl-main">
        <section>
          <h2>Vitrina</h2>
          <p className="gl-hint">
            Recarga de {String(SHOW.reload).replace('.', ',')} s: la cuerda se tensa a saltos con los fotogramas del juego (abajo, quietos), el virote
            cae en la canal al acabar y al disparar la cuerda vuelve de golpe.
          </p>
          <div className="gl-cards">
            {CROSSBOW_DESIGNS.map((design) => (
              <ProposalCard key={design} design={design} register={register} />
            ))}
          </div>
        </section>

        <section>
          <h2>En el tablero</h2>
          <p className="gl-hint">
            A 120 px por casilla (el carril del medio a 1600 × 900): disparadora, ballesta y muro, y una fila de cinco gusanos. El virote da 50 al
            primero y 17 a los tres siguientes, con un destello en cada uno; al quinto no le llega (BA-01).
          </p>
          <LabCanvas width={board.width} height={board.height} paint={boardPaint} register={register} />
        </section>

        <div className="gl-row">
          <section>
            <h2>Móvil pequeño</h2>
            <p className="gl-hint">568 × 320: {SMALL_CELL} px por casilla. De arriba abajo: a, b y c.</p>
            <LabCanvas width={small.width} height={small.height} paint={smallPaint} register={register} />
          </section>
          <section>
            <h2>Proyectiles</h2>
            <p className="gl-hint">La semilla de la disparadora, el virote y su destello: arriba ×2, abajo a escala de tablero.</p>
            <LabCanvas width={540} height={small.height} paint={projectilePaint} register={register} />
          </section>
        </div>

        <section>
          <h2>Silueta</h2>
          <p className="gl-hint">
            Disparadora, muro, a, b y c con casillas de {SILHOUETTE_CELLS.join(', ')} px: a color y, a la derecha, en sombra. ¿Se distinguen de un
            vistazo?
          </p>
          <LabCanvas width={840} height={250} paint={silhouettePaint} register={register} />
        </section>
      </main>

      <footer className="lab-notes">
        <p className="lab-ask">
          BA-09: Carmine eligió la a), el trípode (14 dic 2026), que va al juego con sus fotogramas de la cuerda; las otras se quedan aquí de referencia.
        </p>
        <p>Todas son de madera, cuerda y latón, sin luces ni pantallas, con los colores de Ada: latón, coral y azul vaquero.</p>
        <p>El virote no se parece a la semilla: asta de madera, punta de latón y plumas coral.</p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<GadgetLab />);
