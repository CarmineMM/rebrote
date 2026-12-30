/**
 * Galeria de la antiaerea (T-118): `npm run dev` y abrir `/proposals/antiaerea.html`. Las tres propuestas del pepinillo del diablo disparando a
 * una Dropper, sus caras quietas y como se leen en el tablero al lado de la disparadora, tambien a tamano de movil.
 *
 * No la ve el jugador, asi que sus textos van en espanol sin `src/i18n/`. Canvas 2D sin Phaser, con los pintores del juego
 * (`view/cucumber/`). `?t=1.2&pausa` la abre quieta en ese segundo (para capturas).
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CUCUMBER_DESIGN, CUCUMBER_DESIGNS, type CucumberDesign } from '../game/view/cucumber/designs';
import { createCucumberArt, drawCucumberBoard, drawCucumberFaces, drawCucumberShowcase, type CucumberArt } from './cucumberLabStage';
import './shooterLab.css';
import './gadgetLab.css';

type Painter = (ctx: CanvasRenderingContext2D, art: CucumberArt, width: number, height: number, t: number) => void;

const PROPOSALS: Record<CucumberDesign, { letter: string; name: string; about: string }> = {
  upright: {
    letter: 'a',
    name: 'De pie',
    about: 'Un solo pepinillo gordo, plantado boca arriba entre sus hojas. Se inclina hacia lo que vuela, se estira al tirar y se queda encogido hasta que se vuelve a llenar. Es el que más se lee en pequeño. Es el que está puesto en el juego.',
  },
  trio: {
    letter: 'b',
    name: 'Ramo de tres',
    about: 'Tres pepinillos, uno por cada carril que cubre: dispara el que mira hacia el carril de la voladora. Cuenta los tres carriles sin leer, pero puede recordar a una disparadora fusionada.',
  },
  stalk: {
    letter: 'c',
    name: 'Cuello de cisne',
    about: 'El pepinillo en lo alto de un tallo curvo, como cuelga la planta de verdad pero mirando al cielo. La silueta más distinta; el fruto queda más pequeño.',
  },
};

const CELL = 120;
const SMALL = Math.round((CELL * 320) / 900);
const query = new URLSearchParams(window.location.search);

type Register = (painter: (art: CucumberArt, t: number) => void) => () => void;

function LabCanvas({ width, height, paint, register }: { width: number; height: number; paint: Painter; register: Register }) {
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
  return <canvas ref={ref} style={{ width, height }} className="gl-canvas" />;
}

function ProposalCard({ design, register }: { design: CucumberDesign; register: Register }) {
  const p = PROPOSALS[design];
  const showcase = useRef<Painter>((ctx, art, w, h, t) => drawCucumberShowcase(ctx, art, design, w, h, t)).current;
  const faces = useRef<Painter>((ctx, art, w, h) => drawCucumberFaces(ctx, art, design, w, h)).current;
  return (
    <article className="gl-card">
      <h3>
        <span className="gl-letter">{p.letter}</span> {p.name}
        {design === CUCUMBER_DESIGN && ' · en el juego'}
      </h3>
      <LabCanvas width={380} height={330} paint={showcase} register={register} />
      <p>{p.about}</p>
      <LabCanvas width={380} height={140} paint={faces} register={register} />
    </article>
  );
}

function CucumberLab() {
  const [paused, setPaused] = useState(query.has('pausa'));
  const live = useRef(paused);
  live.current = paused;
  const painters = useRef(new Set<(art: CucumberArt, t: number) => void>());
  const register = useRef<Register>((painter) => {
    painters.current.add(painter);
    return () => void painters.current.delete(painter);
  }).current;

  useEffect(() => {
    const art = createCucumberArt();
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

  const board = useRef<Painter>((ctx, art, w, h, t) => drawCucumberBoard(ctx, art, CELL, w, h, t)).current;
  const small = useRef<Painter>((ctx, art, w, h, t) => drawCucumberBoard(ctx, art, SMALL, w, h, t)).current;
  return (
    <div className="lab gl-page">
      <header className="lab-bar">
        <h1>
          La antiaérea <span>el pepinillo del diablo (T-118): tres propuestas, solo desarrollo</span>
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
          <p className="gl-hint">Un chorro cada 1,2 s. Debajo de cada una, quieta: lista, soltando el chorro, encogida y dormida por Blaster.</p>
          <div className="gl-cards">
            {CUCUMBER_DESIGNS.map((design) => (
              <ProposalCard key={design} design={design} register={register} />
            ))}
          </div>
        </section>
        <section>
          <h2>En el tablero</h2>
          <p className="gl-hint">
            A {CELL} px por casilla y a {SMALL} (568 × 320), detrás de una disparadora. De arriba abajo: a, b y c.
          </p>
          <div className="gl-row">
            <LabCanvas width={CELL * 6} height={CELL * 3.4} paint={board} register={register} />
            <LabCanvas width={SMALL * 6} height={SMALL * 3.4} paint={small} register={register} />
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<CucumberLab />);
