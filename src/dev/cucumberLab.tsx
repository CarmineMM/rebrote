/**
 * Galeria de la antiaerea (T-118): `npm run dev` y abrir `/proposals/antiaerea.html`. Las tres propuestas nuevas (el cepo, la flor radar y la
 * jarra) tirando a una Dropper, sus momentos quietos, en el tablero junto a la disparadora, a tamano de movil y en silueta; abajo, las tres del
 * pepinillo del diablo, que Carmine descarto.
 *
 * No la ve el jugador, asi que sus textos van en espanol sin `src/i18n/`. Canvas 2D sin Phaser, con los pintores del juego
 * (`view/antiair/` y `view/cucumber/`). `?t=1.2&pausa` la abre quieta en ese segundo (para capturas).
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ANTIAIR_LOOKS, type AntiairLook } from '../game/view/antiair/catalog';
import { CUCUMBER_DESIGN, CUCUMBER_DESIGNS, type CucumberDesign } from '../game/view/cucumber/designs';
import { ANTIAIR_MOMENTS, createAntiairArt, drawAntiairBoard, drawAntiairMoments, drawAntiairShowcase, drawAntiairSilhouettes, type AntiairArt } from './antiairLabStage';
import { createCucumberArt, drawCucumberFaces, drawCucumberShowcase } from './cucumberLabStage';
import './shooterLab.css';
import './gadgetLab.css';

type Painter = (ctx: CanvasRenderingContext2D, art: AntiairArt, width: number, height: number, t: number) => void;

interface About {
  readonly letter: string;
  readonly name: string;
  readonly about: string;
}

const LOOKS: Record<AntiairLook, About & { readonly later: string }> = {
  flytrap: {
    letter: 'd',
    name: 'El cepo',
    about: 'Tu idea tal cual: una planta carnívora que dispara espinas. Una atrapamoscas abierta hacia el cielo. Tiene nueve espinas, tres por carril: salen las del lado de su blanco, el cepo se cierra de golpe y se abre mientras le vuelven a crecer.',
    later: 'Red: las espinas llevan un hilo y la voladora queda enredada.',
  },
  radar: {
    letter: 'e',
    name: 'La flor radar',
    about: 'Libertad creativa: una pasionaria abierta como una antena parabólica. Barre el cielo, suelta ondas y lanza bolas de polen. Sus tres estigmas son sus tres carriles: se enciende y tira el que mira al de su blanco.',
    later: 'Alcance: detecta antes a la que llega, o marca a una para que todas le hagan más daño.',
  },
  pitcher: {
    letter: 'f',
    name: 'La jarra',
    about: 'Tu idea con mi criterio: carnívora, pero de las que son un jarro con tapa. Se hincha mientras recarga; al tirar, la tapa salta y escupe un goterón pegajoso. No muerde: se aleja de la de Plantas contra Zombies.',
    later: 'Veneno: el jugo sigue haciendo daño después del golpe.',
  },
};

const PROPOSALS: Record<CucumberDesign, About> = {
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

type Register = (painter: (art: AntiairArt, t: number) => void) => () => void;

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
  const showcase = useRef<Painter>((ctx, art, w, h, t) => drawCucumberShowcase(ctx, art.cucumber, design, w, h, t)).current;
  const faces = useRef<Painter>((ctx, art, w, h) => drawCucumberFaces(ctx, art.cucumber, design, w, h)).current;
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

function LookCard({ look, register }: { look: AntiairLook; register: Register }) {
  const p = LOOKS[look];
  const showcase = useRef<Painter>((ctx, art, w, h, t) => drawAntiairShowcase(ctx, art, look, w, h, t)).current;
  const moments = useRef<Painter>((ctx, art, w, h) => drawAntiairMoments(ctx, art, look, w, h)).current;
  return (
    <article className="gl-card">
      <h3>
        <span className="gl-letter">{p.letter}</span> {p.name}
      </h3>
      <LabCanvas width={380} height={330} paint={showcase} register={register} />
      <p>{p.about}</p>
      <p>
        <b>Mejora que le pega más adelante.</b> {p.later}
      </p>
      <LabCanvas width={380} height={110} paint={moments} register={register} />
      <div className="gl-strip-labels">
        {ANTIAIR_MOMENTS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </article>
  );
}

function CucumberLab() {
  const [paused, setPaused] = useState(query.has('pausa'));
  const live = useRef(paused);
  live.current = paused;
  const painters = useRef(new Set<(art: AntiairArt, t: number) => void>());
  const register = useRef<Register>((painter) => {
    painters.current.add(painter);
    return () => void painters.current.delete(painter);
  }).current;

  useEffect(() => {
    const art = createAntiairArt(createCucumberArt());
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

  const board = useRef<Painter>((ctx, art, w, h, t) => drawAntiairBoard(ctx, art, CELL, w, h, t)).current;
  const small = useRef<Painter>((ctx, art, w, h, t) => drawAntiairBoard(ctx, art, SMALL, w, h, t)).current;
  const shapes = useRef<Painter>((ctx, art, w, h) => drawAntiairSilhouettes(ctx, art, CELL, w, h)).current;
  return (
    <div className="lab gl-page">
      <header className="lab-bar">
        <h1>
          La antiaérea <span>propuestas (T-118), solo desarrollo</span>
        </h1>
        <div className="lab-tools">
          <button className={paused ? 'is-on' : ''} onClick={() => setPaused(!paused)}>
            {paused ? 'Seguir' : 'Pausa'}
          </button>
        </div>
      </header>
      <main className="gl-main">
        <section>
          <h2>Tres propuestas nuevas</h2>
          <p className="gl-hint">Un tiro cada 1,2 s, como en el juego. Debajo de cada una, quieta en cinco momentos.</p>
          <div className="gl-cards">
            {ANTIAIR_LOOKS.map((look) => (
              <LookCard key={look} look={look} register={register} />
            ))}
          </div>
        </section>
        <section>
          <h2>En el tablero</h2>
          <p className="gl-hint">
            A {CELL} px por casilla y a {SMALL} (568 × 320), detrás de una disparadora. De arriba abajo: d, e y f.
          </p>
          <div className="gl-row">
            <LabCanvas width={CELL * 6} height={CELL * 3.4} paint={board} register={register} />
            <LabCanvas width={SMALL * 6} height={SMALL * 3.4} paint={small} register={register} />
          </div>
        </section>
        <section>
          <h2>En silueta</h2>
          <p className="gl-hint">La disparadora, d, e, f y, al final, el pepinillo que hay hoy en el juego.</p>
          <LabCanvas width={CELL * 6} height={CELL * 1.25} paint={shapes} register={register} />
        </section>
        <section>
          <h2>Las de antes, descartadas</h2>
          <p className="gl-hint">El pepinillo del diablo. El juego sigue con la a) hasta que se elija otra.</p>
          <div className="gl-cards">
            {CUCUMBER_DESIGNS.map((design) => (
              <ProposalCard key={design} design={design} register={register} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<CucumberLab />);
