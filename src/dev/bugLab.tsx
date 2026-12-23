/**
 * Galeria de las tropas que son bichos: `npm run dev` y abrir `/proposals/bichos.html`. Tres propuestas para los Lurker y tres
 * para el Skipper del brote 3 (T-038, LK-01), con la vista del juego (`BugView`): "Aspecto" las pone lado a lado; "Tablero"
 * las suelta con las reglas de verdad. Desde T-079, las tres del Brick del brote 7 (BK-02, `brickLabScenes.ts`): "Brick" y
 * "Brick en el tablero". Desde T-093, las tres puertas en el cesped del brote 9 (PU-06, `doorLabScenes.ts`): "Puertas". No la ve el jugador (`npm run build` no la incluye), asi que sus textos van en espanol sin `src/i18n/`.
 *
 * Botones para morder, golpe, hielo, fuego, ocultar y caer. `BugView` acepta otras propuestas (`BugDesigns`); `BrickView`, otra
 * propuesta del Brick.
 */
import * as Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LURKER_DESIGN, LURKER_DESIGNS, SKIPPER_DESIGN, SKIPPER_DESIGNS, type LurkerDesign } from '../game/view/bugArt';
import { viewFor } from '../game/view/layout';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { BRICK_DESIGN, BRICK_DESIGNS } from '../game/view/brickArt';
import { DOOR_DESIGN, DOOR_DESIGNS } from '../game/view/doorArt';
import { BRICK_ACTIONS, BRICK_LAB_SCENES, BrickBoardScene, BrickLooksScene, type BrickAction } from './brickLabScenes';
import { DOOR_ACTIONS, DOOR_LAB_SCENE, DoorLabScene, type DoorAction } from './doorLabScenes';
import { BUG_ACTIONS, BUG_LAB_SCENES, BugBoardScene, BugLooksScene, type BugAction } from './bugLabScenes';
import './shooterLab.css';

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };

/** Todas las escenas de la galeria: las de los bichos del brote 3, las del Brick (T-079) y la de las puertas (T-093). */
const SCENES = { ...BUG_LAB_SCENES, ...BRICK_LAB_SCENES, doors: DOOR_LAB_SCENE } as const;
type BugLabView = keyof typeof SCENES;

const TABS: ReadonlyArray<readonly [BugLabView, string]> = [
  ['looks', 'Aspecto'],
  ['board', 'Tablero'],
  ['brick', 'Brick'],
  ['brickBoard', 'Brick en el tablero'],
  ['doors', 'Puertas'],
];

function BugLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [view, setView] = useState<BugLabView>(() => (new URLSearchParams(window.location.search).get('ver') === 'puertas' ? 'doors' : 'looks'));
  const [quality, setQuality] = useState<QualityLevel>('high');
  const [lurker, setLurker] = useState<LurkerDesign>(LURKER_DESIGN);

  // El juego se crea con su nivel grafico; cambiarlo lo vuelve a crear, como en el juego.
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
    created.scene.add(BUG_LAB_SCENES.looks, BugLooksScene, view === 'looks', { quality });
    created.scene.add(BUG_LAB_SCENES.board, BugBoardScene, view === 'board', { quality, lurker });
    created.scene.add(BRICK_LAB_SCENES.brick, BrickLooksScene, view === 'brick', { quality });
    created.scene.add(BRICK_LAB_SCENES.brickBoard, BrickBoardScene, view === 'brickBoard', { quality });
    created.scene.add(DOOR_LAB_SCENE, DoorLabScene, view === 'doors', { quality });
    game.current = created;
    (window as unknown as { __bugLab?: Phaser.Game }).__bugLab = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo al cambiar la calidad: lo demas cambia de escena sin recrear el juego.
  }, [quality]);

  const start = (next: BugLabView, data: { lurker?: LurkerDesign } = {}) => {
    const g = game.current;
    if (!g) return;
    for (const key of Object.values(SCENES)) if (g.scene.isActive(key)) g.scene.stop(key);
    g.scene.start(SCENES[next], { quality, lurker, ...data });
  };

  const act = (action: BugAction) => {
    const scene = game.current?.scene.getScene(BUG_LAB_SCENES.looks) as BugLooksScene | undefined;
    scene?.act(action);
  };
  const actBrick = (action: BrickAction) => {
    const scene = game.current?.scene.getScene(BRICK_LAB_SCENES.brick) as BrickLooksScene | undefined;
    scene?.act(action);
  };
  const actDoors = (action: DoorAction) => (game.current?.scene.getScene(DOOR_LAB_SCENE) as DoorLabScene | undefined)?.act(action);

  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          Bichos <span>Lurker y Skipper (brote 3), el Brick (brote 7) y las puertas (brote 9), solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          {TABS.map(([id, name]) => (
            <button
              key={id}
              className={view === id ? 'is-on' : ''}
              onClick={() => {
                setView(id);
                start(id);
              }}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="lab-tools">
          {view === 'board' && (
            <select
              value={lurker}
              title="Propuesta de Lurker en los carriles de abajo"
              onChange={(event) => {
                const next = event.target.value as LurkerDesign;
                setLurker(next);
                start('board', { lurker: next });
              }}
            >
              {LURKER_DESIGNS.map((option) => (
                <option key={option.id} value={option.id}>
                  Lurker {option.letter} · {option.name}
                </option>
              ))}
            </select>
          )}
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
        {view === 'looks' && (
          <div className="lab-actions">
            {BUG_ACTIONS.map(([id, name]) => (
              <button key={id} onClick={() => act(id)}>
                {name}
              </button>
            ))}
          </div>
        )}
        {view === 'brick' && (
          <div className="lab-actions">
            {BRICK_ACTIONS.map(([id, name]) => (
              <button key={id} onClick={() => actBrick(id)}>
                {name}
              </button>
            ))}
          </div>
        )}
        {view === 'doors' && (
          <div className="lab-actions">
            {DOOR_ACTIONS.map(([id, name]) => (
              <button key={id} onClick={() => actDoors(id)}>
                {name}
              </button>
            ))}
          </div>
        )}
      </header>
      <div className="lab-stage" ref={host} />
      {/* Las notas de la pestana que se ve: todas juntas encogian el lienzo. */}
      {view === 'doors' ? (
        <footer className="lab-notes">
          <p>
            <b>Puertas en el césped</b> (brote 9, T-093): se marcan en la preparación, se levantan al empezar el ataque y se abren un segundo antes de la primera tropa.
          </p>
          {DOOR_DESIGNS.map((option) => (
            <p key={option.id}>
              <b>
                {option.letter} · {option.name}
                {option.id === DOOR_DESIGN ? ' (la del juego)' : ''}.
              </b>{' '}
              {option.about}
            </p>
          ))}
          <p className="lab-ask">PU-06: Carmine eligió la A. La casilla marcada es la misma en las tres. Lo cambia `DOOR_DESIGN` en `src/game/view/doorArt.ts`.</p>
        </footer>
      ) : view === 'brick' || view === 'brickBoard' ? (
        <footer className="lab-notes">
          <p>
            <b>Brick</b> (brote 7, T-079: lento, con escudo, y las demás tropas se ponen a cubierto detrás):
          </p>
          {BRICK_DESIGNS.map((option) => (
            <p key={option.id}>
              <b>
                {option.letter} · {option.name}
                {option.id === BRICK_DESIGN ? ' (en el juego, hasta que elijas)' : ''}.
              </b>{' '}
              {option.about}
            </p>
          ))}
          <p className="lab-ask">
            BK-02: elige el aspecto del Brick. Mientras, el juego usa la A; lo cambia `BRICK_DESIGN` en `src/game/view/brickArt.ts`.
          </p>
        </footer>
      ) : (
        <footer className="lab-notes">
          <p>
            <b>Lurker</b> (base, escupidor y acorazado; llegan ocultos):
          </p>
          {LURKER_DESIGNS.map((option) => (
            <p key={option.id}>
              <b>
                {option.letter} · {option.name}
                {option.id === LURKER_DESIGN ? ' (en el juego)' : ''}.
              </b>{' '}
              {option.about}
            </p>
          ))}
          <p>
            <b>Skipper</b> (salta por encima de todo lo que no sea escudo):
          </p>
          {SKIPPER_DESIGNS.map((option) => (
            <p key={option.id}>
              <b>
                {option.letter} · {option.name}
                {option.id === SKIPPER_DESIGN ? ' (en el juego)' : ''}.
              </b>{' '}
              {option.about}
            </p>
          ))}
          <p className="lab-ask">
            LK-01: Carmine eligió el camaleón (B) y el saltamontes (A) el 22 nov 2026; las otras se quedan como referencia. El carril «Oculto» enseña la silueta que
            tiembla de LK-02. El juego usa los que digan `LURKER_DESIGN` y `SKIPPER_DESIGN` en `src/game/view/bugArt.ts`.
          </p>
        </footer>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<BugLab />);
