/**
 * Galeria del paraguas de Ada (T-119, PG-10): `npm run dev` y abrir `/proposals/paraguas.html`. Las tres propuestas parando tuercas, sus
 * varillas rotas una a una, encima de cada pieza y en el tablero, tambien a tamano de movil y en gris.
 *
 * No la ve el jugador, asi que sus textos van en espanol sin `src/i18n/`. Canvas 2D sin Phaser, con los pintores del juego
 * (`view/umbrella/`). `?t=1.2&pausa` la abre quieta en ese segundo (para capturas).
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UMBRELLA_DESIGN, UMBRELLA_DESIGNS, type UmbrellaDesign } from '../game/view/umbrella/designs';
import { PIECES, createUmbrellaArt, drawUmbrellaBoard, drawUmbrellaPieces, drawUmbrellaRibs, drawUmbrellaShowcase, type UmbrellaArt } from './umbrellaLabStage';
import './shooterLab.css';
import './gadgetLab.css';

type Painter = (ctx: CanvasRenderingContext2D, art: UmbrellaArt, width: number, height: number, t: number) => void;

const PROPOSALS: Record<UmbrellaDesign, { letter: string; name: string; about: string }> = {
  dome: {
    letter: 'a',
    name: 'Paraguas de chapa',
    about: 'El de toda la vida, hecho de chapa: cinco gajos remachados con una bola de latón en cada punta, un parche de cobre y el palo clavado detrás. Al romperse una varilla cae su gajo. Es el que mejor se reconoce como paraguas.',
  },
  fan: {
    letter: 'b',
    name: 'Abanico de palas',
    about: 'Cinco palas sueltas que salen de una rueda dentada, como un molinillo tumbado. Cada pala es una varilla: es el que mejor se cuenta de un vistazo. Se parece menos a un paraguas.',
  },
  hat: {
    letter: 'c',
    name: 'Sombrero',
    about: 'Un casquete con cinco lengüetas y cinta coral, puesto en la cabeza y sin palo. Es el más pequeño: tapa menos el carril de detrás y se mueve con la planta. Protege menos a la vista.',
  },
};

const CELL = 120;
const SMALL = Math.round((CELL * 320) / 900);
const query = new URLSearchParams(window.location.search);

type Register = (painter: (art: UmbrellaArt, t: number) => void) => () => void;

function LabCanvas({ width, height, paint, register, gray }: { width: number; height: number; paint: Painter; register: Register; gray?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    return register((art, t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingQuality = 'high';
      paint(ctx, art, width, height, t);
    });
  }, [width, height, paint, register]);
  return <canvas ref={ref} style={{ width, height, filter: gray ? 'grayscale(1)' : undefined }} className="gl-canvas" />;
}

function ProposalCard({ design, register }: { design: UmbrellaDesign; register: Register }) {
  const p = PROPOSALS[design];
  const showcase = useRef<Painter>((ctx, art, w, h, t) => drawUmbrellaShowcase(ctx, art, design, w, h, t)).current;
  const ribs = useRef<Painter>((ctx, art, w, h) => drawUmbrellaRibs(ctx, art, design, w, h)).current;
  return (
    <article className="gl-card">
      <h3>
        <span className="gl-letter">{p.letter}</span> {p.name}
        {design === UMBRELLA_DESIGN && ' · en el juego'}
      </h3>
      <LabCanvas width={380} height={330} paint={showcase} register={register} />
      <p>{p.about}</p>
      <LabCanvas width={380} height={112} paint={ribs} register={register} />
      <div className="gl-strip-labels">
        {['5 varillas', '4', '3', '2', '1'].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </article>
  );
}

function BoardRow({ design, register }: { design: UmbrellaDesign; register: Register }) {
  const board = (cell: number): Painter => (ctx, art, w, h) => drawUmbrellaBoard(ctx, art, design, cell, w, h);
  const big = useRef(board(CELL)).current;
  const small = useRef(board(SMALL)).current;
  return (
    <div>
      <LabCanvas width={CELL * 3} height={CELL * 2.95} paint={big} register={register} />
      <div className="gl-row" style={{ marginTop: 8 }}>
        <LabCanvas width={SMALL * 3} height={SMALL * 2.95} paint={small} register={register} />
        <LabCanvas width={SMALL * 3} height={SMALL * 2.95} paint={small} register={register} gray />
      </div>
    </div>
  );
}

function UmbrellaLab() {
  const [paused, setPaused] = useState(query.has('pausa'));
  const live = useRef(paused);
  live.current = paused;
  const painters = useRef(new Set<(art: UmbrellaArt, t: number) => void>());
  const register = useRef<Register>((painter) => {
    painters.current.add(painter);
    return () => void painters.current.delete(painter);
  }).current;

  useEffect(() => {
    const art = createUmbrellaArt();
    let t = Number(query.get('t') ?? 0) || 0;
    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      if (!live.current) t += Math.min(0.1, (now - last) / 1000);
      last = now;
      for (const painter of painters.current) painter(art, t);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pieces = useRef<Painter>((ctx, art, w, h) => drawUmbrellaPieces(ctx, art, CELL, w, h)).current;
  return (
    <div className="lab gl-page">
      <header className="lab-bar">
        <h1>
          El paraguas <span>la primera montura de Ada (T-119): tres propuestas, solo desarrollo</span>
        </h1>
        <div className="lab-tools">
          <button className={paused ? 'is-on' : ''} onClick={() => setPaused(!paused)}>
            {paused ? 'Seguir' : 'Pausa'}
          </button>
        </div>
      </header>
      <main className="gl-main">
        <section>
          <h2>Las tres propuestas</h2>
          <p className="gl-hint">Cae una tuerca de Dropper cada 1,2 s y se rompe una varilla. En el juego, una por cada quinto de vida perdido.</p>
          <div className="gl-cards">
            {UMBRELLA_DESIGNS.map((design) => (
              <ProposalCard key={design} design={design} register={register} />
            ))}
          </div>
        </section>
        <section>
          <h2>En el tablero</h2>
          <p className="gl-hint">
            a, b y c. A {CELL} px por casilla y, debajo, a {SMALL} (568 × 320), también en gris. La de arriba a la izquierda no lleva. Los carriles van tan juntos como los del fondo del tablero, donde más se tapan.
          </p>
          <div className="gl-cards">
            {UMBRELLA_DESIGNS.map((design) => (
              <BoardRow key={design} design={design} register={register} />
            ))}
          </div>
        </section>
        <section>
          <h2>Encima de cada pieza</h2>
          <p className="gl-hint">De izquierda a derecha: disparadora, fusionada de 3 cañones, de fuego, con escudo, atrapamoscas, ballesta y Tirachinas.</p>
          <LabCanvas width={CELL * PIECES.length} height={CELL * 4.5} paint={pieces} register={register} />
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<UmbrellaLab />);
