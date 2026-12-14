/**
 * Galeria de los injertos (T-071): `npm run dev` y abrir `/proposals/injertos.html`. Tres propuestas para las piezas de
 * Patty, chatarra sin chips con una planta dentro que hace de motor (regadera, tuberia y carcasa), al lado de lo de hoy y
 * de la ballesta de Ada, para que Carmine responda IJ-06 viendolas. No la ve el jugador (`npm run build` no la incluye), asi
 * que sus textos van en español sin `src/i18n/`, y los botones llaman directamente a sus escenas.
 *
 * Vistas: vitrina, minas y muros, tablero (refugio o afuera), familia (de quien es cada pieza) y silueta. "Pantalla" mete
 * el juego en el movil en horizontal (812 x 375 y 568 x 320) y el nivel grafico se cambia como en el juego.
 */
import * as Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { viewFor } from '../game/view/layout';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { GraftArsenalScene, GraftBoardScene, GraftFamilyScene, type BoardScenery } from './graftLabBoard';
import { GRAFT_SCENES, LAB_ROWS, type GraftView } from './graftLabArt';
import { GraftShowcaseScene, GraftSilhouetteScene, type ShowcaseLook } from './graftLabShowcase';
import './shooterLab.css';
import './graftLab.css';

/** Que es cada propuesta y que mirar, para Carmine. */
const ABOUT: Record<string, string> = {
  can: 'Regadera de zinc abollada. Cada cañón es un caño que le sale del cuerpo con un capullo en la boca; la planta asoma por la boca de llenar y por un roto de la chapa, y una enredadera abraza el asa. Mina: una lata con tapa; muro: un barreño boca abajo.',
  pipes: 'Codos de tubería de hierro, nunca un tubo recto con la planta arriba (riesgo de la task). Cada cañón es una bajante con su codo y un capullo en la boca; la planta sale por el extremo abierto y trepa por los tubos. Mina: una bola remachada; muro: tres bocas de tubo atadas con un fleje.',
  casing: 'Carcasa de un aparato vaciado: sin chips, sin luces ni pantallas, con los agujeros de los tornillos vacíos. Cada cañón es un conducto corrugado con su abrazadera; la planta sale por arriba y por el hueco de la placa. Mina: una cajita con tapa de bisagra; muro: la caja grande.',
  today: 'Lo del juego desde T-016 y T-024: "Brote" con su cara, la mina que cierra los ojos y los abre en la cuenta atrás, y el muro de corteza al que se le nota el apuro.',
};

const TABS: ReadonlyArray<readonly [GraftView, string]> = [
  ['showcase', 'Vitrina'],
  ['arsenal', 'Minas y muros'],
  ['board', 'Tablero'],
  ['family', 'Familia'],
  ['silhouette', 'Silueta'],
];

const LOOKS: Array<{ id: ShowcaseLook; label: string }> = [
  { id: 'normal', label: 'Normal' },
  { id: 'wilted', label: 'Marchita (muro casi roto)' },
  { id: 'dimmed', label: 'Oscurecida' },
  { id: 'lifted', label: 'Levantada' },
];

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };

/** Tamaño del juego: el de la ventana o el de un movil en horizontal (ADR-0011). */
const SCREENS = {
  fit: { label: 'Pantalla: ajustada', size: null },
  phone: { label: 'Móvil 812 × 375', size: { width: 812, height: 375 } },
  small: { label: 'Móvil 568 × 320', size: { width: 568, height: 320 } },
} as const;
type ScreenId = keyof typeof SCREENS;

const shuffled = (count: number) => {
  const order = Array.from({ length: count }, (_v, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

const query = new URLSearchParams(window.location.search);
const firstView = (TABS.find(([id]) => id === query.get('vista'))?.[0] ?? 'showcase') as GraftView;
const firstQuality = (QUALITY_LEVELS.find((level) => level === query.get('calidad')) ?? 'high') as QualityLevel;
const firstScreen = (Object.keys(SCREENS).find((id) => id === query.get('pantalla')) ?? 'fit') as ScreenId;

function GraftLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [view, setView] = useState<GraftView>(firstView);
  const [quality, setQuality] = useState<QualityLevel>(firstQuality);
  const [screen, setScreen] = useState<ScreenId>(firstScreen);
  const [scenery, setScenery] = useState<BoardScenery>('garden');
  const [familyRow, setFamilyRow] = useState<string>(LAB_ROWS[0].id);
  const [owners, setOwners] = useState(false);
  const [firing, setFiring] = useState(true);
  const [look, setLook] = useState<ShowcaseLook>('normal');
  const [level, setLevel] = useState(1);
  const [names, setNames] = useState(false);
  const [order, setOrder] = useState(() => shuffled(LAB_ROWS.length));

  /** Lo que necesita cada vista para empezar. */
  const dataFor = (next: GraftView, extra: object = {}) => {
    const base = { quality };
    if (next === 'board') return { ...base, scenery, ...extra };
    if (next === 'family') return { ...base, row: familyRow, owners, ...extra };
    if (next === 'silhouette') return { ...base, names, order, ...extra };
    return { ...base, ...extra };
  };

  // El juego se crea con su nivel grafico y su pantalla; cambiar cualquiera de los dos lo vuelve a crear, como en el juego.
  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const { renderScale } = QUALITY_PROFILES[quality];
    const bounds = parent.getBoundingClientRect();
    const fit = viewFor(bounds.width / bounds.height);
    const created = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: Math.max(1, Math.round(fit.width * renderScale)),
      height: Math.max(1, Math.round(fit.height * renderScale)),
      backgroundColor: '#1d2b1f',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { powerPreference: 'high-performance' },
      audio: { noAudio: true },
    });
    created.scene.add(GRAFT_SCENES.showcase, GraftShowcaseScene, view === 'showcase', dataFor('showcase'));
    created.scene.add(GRAFT_SCENES.arsenal, GraftArsenalScene, view === 'arsenal', dataFor('arsenal'));
    created.scene.add(GRAFT_SCENES.board, GraftBoardScene, view === 'board', dataFor('board'));
    created.scene.add(GRAFT_SCENES.family, GraftFamilyScene, view === 'family', dataFor('family'));
    created.scene.add(GRAFT_SCENES.silhouette, GraftSilhouetteScene, view === 'silhouette', dataFor('silhouette'));
    game.current = created;
    (window as unknown as { __lab?: Phaser.Game }).__lab = created;
    setLevel(1);
    setLook('normal');
    setFiring(true);
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo al cambiar la calidad o la pantalla: lo demas cambia de escena sin recrear el juego.
  }, [quality, screen]);

  const start = (next: GraftView, extra: object = {}) => {
    const g = game.current;
    if (!g) return;
    for (const key of Object.values(GRAFT_SCENES)) if (g.scene.isActive(key)) g.scene.stop(key);
    g.scene.start(GRAFT_SCENES[next], dataFor(next, extra));
  };

  const scene = <T,>(id: GraftView) => game.current?.scene.getScene(GRAFT_SCENES[id]) as T | undefined;
  const showcase = () => scene<GraftShowcaseScene>('showcase');

  const pickView = (next: GraftView) => {
    setView(next);
    setLevel(1);
    setLook('normal');
    setFiring(true);
    start(next);
  };

  const replay = (mode: 'sprout' | 'grow') => {
    showcase()?.replay(mode);
    setLevel(1);
    setLook('normal');
    setFiring(true);
  };

  const phone = SCREENS[screen].size;

  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          Injertos · las piezas de Patty <span>T-071, solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          {TABS.map(([id, label]) => (
            <button key={id} className={view === id ? 'is-on' : ''} onClick={() => pickView(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="lab-tools">
          {view === 'showcase' && (
            <>
              <button onClick={() => replay('sprout')}>Sembrar</button>
              <button onClick={() => replay('grow')}>Fusionar 1 → 2 → 3</button>
              <button onClick={() => setLevel(showcase()?.nextLevel() ?? 1)}>Nivel {level} → siguiente</button>
              <button
                className={firing ? 'is-on' : ''}
                onClick={() => {
                  showcase()?.setFiring(!firing);
                  setFiring(!firing);
                }}
              >
                Disparar
              </button>
              <select
                value={look}
                onChange={(event) => {
                  const next = event.target.value as ShowcaseLook;
                  showcase()?.setLook(next);
                  setLook(next);
                }}
              >
                {LOOKS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </>
          )}
          {view === 'arsenal' && (
            <>
              <button onClick={() => scene<GraftArsenalScene>('arsenal')?.armAll()}>Armar minas</button>
              <button onClick={() => scene<GraftArsenalScene>('arsenal')?.wearWalls()}>Gastar muros</button>
              <span className="lab-hint">Clic en un muro: lo muerde</span>
            </>
          )}
          {view === 'board' && (
            <>
              <select
                value={scenery}
                onChange={(event) => {
                  const next = event.target.value as BoardScenery;
                  setScenery(next);
                  start('board', { scenery: next });
                }}
              >
                <option value="garden">Césped del refugio</option>
                <option value="outside">Afuera</option>
              </select>
              <button onClick={() => scene<GraftBoardScene>('board')?.armAll()}>Armar minas</button>
              <span className="lab-hint">Clic en una planta: dispara</span>
            </>
          )}
          {view === 'family' && (
            <>
              <select
                value={familyRow}
                onChange={(event) => {
                  setFamilyRow(event.target.value);
                  start('family', { row: event.target.value });
                }}
              >
                {LAB_ROWS.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.name}
                  </option>
                ))}
              </select>
              <button
                className={owners ? 'is-on' : ''}
                onClick={() => {
                  setOwners(!owners);
                  start('family', { owners: !owners });
                }}
              >
                ¿De quién?
              </button>
            </>
          )}
          {view === 'silhouette' && (
            <>
              <button
                className={names ? 'is-on' : ''}
                onClick={() => {
                  setNames(!names);
                  start('silhouette', { names: !names });
                }}
              >
                Mostrar nombres
              </button>
              <button
                onClick={() => {
                  const next = shuffled(LAB_ROWS.length);
                  setOrder(next);
                  start('silhouette', { order: next });
                }}
              >
                Barajar
              </button>
            </>
          )}
          <select value={screen} onChange={(event) => setScreen(event.target.value as ScreenId)} title="Pantalla">
            {(Object.keys(SCREENS) as ScreenId[]).map((id) => (
              <option key={id} value={id}>
                {SCREENS[id].label}
              </option>
            ))}
          </select>
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
      </header>
      <div className={`graft-stage-frame${phone ? ' is-phone' : ''}`}>
        <div key={screen} className="lab-stage" ref={host} style={phone ? { width: phone.width, height: phone.height } : undefined} />
      </div>
      {/* En la silueta, las notas darian pistas; en el movil, le quitan sitio al juego. */}
      <footer className="lab-notes" hidden={view === 'silhouette' || phone !== null}>
        {LAB_ROWS.map((row) => (
          <p key={row.id}>
            <b>{row.name}.</b> {ABOUT[row.id]}
          </p>
        ))}
        <p className="lab-ask">
          IJ-06, tras verlas y hacer la prueba de la silueta a personas ajenas al proyecto: a) sí, con una de las tres; b) sí, mezclando piezas;
          c) solo quitar las caras a las plantas de hoy; d) no, se quedan como están.
        </p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<GraftLab />);
