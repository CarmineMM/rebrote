/**
 * Galeria de las tropas que son bichos: `npm run dev` y abrir `/proposals/bichos.html`. Tres propuestas para los Lurker y tres
 * para el Skipper del brote 3 (T-038, LK-01), con la vista del juego (`BugView`): "Aspecto" las pone lado a lado; "Tablero"
 * las suelta con las reglas de verdad. Desde T-079, las tres del Brick del brote 7 (BK-02, `brickLabScenes.ts`): "Brick" y
 * "Brick en el tablero". Desde T-093, las tres puertas en el cesped del brote 9 (PU-06, `doorLabScenes.ts`): "Puertas". Desde T-091,
 * las once propuestas de las tropas de la ciudad (`cityLabScenes.ts` y `cityLabBoard.ts`; mandos y notas en
 * `cityLabPanel.tsx`): "Ciudad: vitrina", "silueta" y "tablero". Desde T-117, las tres de Dropper, la que vuela (`flyerLabScenes.ts`):
 * "Dropper" y "Dropper en el tablero". No la ve el jugador (`npm run build` no la incluye), asi que
 * sus textos van en espanol sin `src/i18n/`.
 *
 * En la direccion: `?ver=` (ciudad, silueta, oleada, puertas, dropper, dropper-tablero), `&calidad=`, `&pantalla=` y, en la ciudad, `&luz=`.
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
import type { CityRole } from '../game/view/cityTroops/design';
import { DOOR_DESIGN, DOOR_DESIGNS } from '../game/view/doorArt';
import { DROPPER_DESIGN, FLYER_DESIGNS } from '../game/view/flyers/catalog';
import { BRICK_ACTIONS, BRICK_LAB_SCENES, BrickBoardScene, BrickLooksScene, type BrickAction } from './brickLabScenes';
import { DOOR_ACTIONS, DOOR_LAB_SCENE, DoorLabScene, type DoorAction } from './doorLabScenes';
import { BUG_ACTIONS, BUG_LAB_SCENES, BugBoardScene, BugLooksScene, type BugAction } from './bugLabScenes';
import { CityBoardScene } from './cityLabBoard';
import { CITY_LAB_DEFAULTS, CITY_LAB_SCENES, CITY_LIGHTS, type CityLabOptions } from './cityLabKit';
import { CityLabActions, CityLabNotes, CityLabTools, isCityTab } from './cityLabPanel';
import { CityShowScene, CitySilhouetteScene } from './cityLabScenes';
import { FLYER_ACTIONS, FLYER_LAB_SCENES, FlyerBoardScene, FlyerLooksScene, type FlyerAction } from './flyerLabScenes';
import './shooterLab.css';
import './graftLab.css';
import './cityLab.css';

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };

/** Todas las escenas de la galeria: las de los bichos del brote 3, las del Brick (T-079), la de las puertas (T-093), las de la ciudad (T-091) y las de Dropper (T-117). */
const SCENES = { ...CITY_LAB_SCENES, ...BUG_LAB_SCENES, ...BRICK_LAB_SCENES, ...FLYER_LAB_SCENES, doors: DOOR_LAB_SCENE } as const;
type BugLabView = keyof typeof SCENES;

const TABS: ReadonlyArray<readonly [BugLabView, string]> = [
  ['flyers', 'Dropper'],
  ['flyerBoard', 'Dropper en el tablero'],
  ['cityShow', 'Ciudad: vitrina'],
  ['citySilhouette', 'Ciudad: silueta'],
  ['cityBoard', 'Ciudad: tablero'],
  ['looks', 'Aspecto'],
  ['board', 'Tablero'],
  ['brick', 'Brick'],
  ['brickBoard', 'Brick en el tablero'],
  ['doors', 'Puertas'],
];

/** La pestana de cada `?ver=`. Sin nada, la ultima que se anadio. */
const LINKS: Readonly<Record<string, BugLabView>> = { ciudad: 'cityShow', silueta: 'citySilhouette', oleada: 'cityBoard', puertas: 'doors', aspecto: 'looks', brick: 'brick', dropper: 'flyers', 'dropper-tablero': 'flyerBoard' };

type ScreenId = 'fit' | 'phone' | 'small';
const SCREENS: Readonly<Record<ScreenId, { label: string; size: { width: number; height: number } | null }>> = {
  fit: { label: 'Toda la ventana', size: null },
  phone: { label: 'Móvil 812 × 375', size: { width: 812, height: 375 } },
  small: { label: 'Móvil 568 × 320', size: { width: 568, height: 320 } },
};

const query = new URLSearchParams(window.location.search);
const firstQuality = QUALITY_LEVELS.find((level) => level === query.get('calidad')) ?? 'high';
const firstScreen = (Object.keys(SCREENS) as ScreenId[]).find((id) => id === query.get('pantalla')) ?? 'fit';
const firstCity: CityLabOptions = { ...CITY_LAB_DEFAULTS, light: CITY_LIGHTS.find(([id]) => id === query.get('luz'))?.[0] ?? CITY_LAB_DEFAULTS.light };

function BugLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [view, setView] = useState<BugLabView>(LINKS[query.get('ver') ?? ''] ?? 'flyers');
  const [quality, setQuality] = useState<QualityLevel>(firstQuality);
  const [screen, setScreen] = useState<ScreenId>(firstScreen);
  const [city, setCity] = useState<CityLabOptions>(firstCity);
  const [cityRow, setCityRow] = useState<CityRole | null>(null);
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
    created.scene.add(CITY_LAB_SCENES.cityShow, CityShowScene, view === 'cityShow', { quality, city });
    created.scene.add(CITY_LAB_SCENES.citySilhouette, CitySilhouetteScene, view === 'citySilhouette', { quality, city });
    created.scene.add(CITY_LAB_SCENES.cityBoard, CityBoardScene, view === 'cityBoard', { quality, city });
    created.scene.add(BUG_LAB_SCENES.looks, BugLooksScene, view === 'looks', { quality });
    created.scene.add(BUG_LAB_SCENES.board, BugBoardScene, view === 'board', { quality, lurker });
    created.scene.add(BRICK_LAB_SCENES.brick, BrickLooksScene, view === 'brick', { quality });
    created.scene.add(BRICK_LAB_SCENES.brickBoard, BrickBoardScene, view === 'brickBoard', { quality });
    created.scene.add(FLYER_LAB_SCENES.flyers, FlyerLooksScene, view === 'flyers', { quality });
    created.scene.add(FLYER_LAB_SCENES.flyerBoard, FlyerBoardScene, view === 'flyerBoard', { quality });
    created.scene.add(DOOR_LAB_SCENE, DoorLabScene, view === 'doors', { quality });
    game.current = created;
    (window as unknown as { __bugLab?: Phaser.Game }).__bugLab = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo al cambiar la calidad o la pantalla: lo demas cambia de escena sin recrear el juego.
  }, [quality, screen]);

  const start = (next: BugLabView, data: { lurker?: LurkerDesign; city?: CityLabOptions } = {}) => {
    const g = game.current;
    if (!g) return;
    for (const key of Object.values(SCENES)) if (g.scene.isActive(key)) g.scene.stop(key);
    g.scene.start(SCENES[next], { quality, lurker, city, ...data });
  };

  const cityShow = () => game.current?.scene.getScene(CITY_LAB_SCENES.cityShow) as CityShowScene | undefined;
  const changeCity = (patch: Partial<CityLabOptions>) => {
    const next = { ...city, ...patch };
    setCity(next);
    start(view, { city: next });
  };
  const phone = SCREENS[screen].size;

  const act = (action: BugAction) => {
    const scene = game.current?.scene.getScene(BUG_LAB_SCENES.looks) as BugLooksScene | undefined;
    scene?.act(action);
  };
  const actBrick = (action: BrickAction) => {
    const scene = game.current?.scene.getScene(BRICK_LAB_SCENES.brick) as BrickLooksScene | undefined;
    scene?.act(action);
  };
  const actFlyers = (action: FlyerAction) => (game.current?.scene.getScene(FLYER_LAB_SCENES.flyers) as FlyerLooksScene | undefined)?.act(action);
  const actDoors = (action: DoorAction) => (game.current?.scene.getScene(DOOR_LAB_SCENE) as DoorLabScene | undefined)?.act(action);

  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          Bichos <span>las tropas de la ciudad (T-091), Lurker y Skipper (brote 3), el Brick (brote 7), las puertas (brote 9) y Dropper (T-117), solo desarrollo</span>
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
          {isCityTab(view) && (
            <CityLabTools
              view={view}
              options={city}
              row={cityRow}
              onChange={changeCity}
              onRow={(next) => {
                setCityRow(next);
                cityShow()?.showRow(next);
              }}
            />
          )}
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
        {view === 'cityShow' && <CityLabActions onAct={(action) => cityShow()?.act(action)} onPlay={() => cityShow()?.play()} />}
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
        {view === 'flyers' && (
          <div className="lab-actions">
            {FLYER_ACTIONS.map(([id, name]) => (
              <button key={id} onClick={() => actFlyers(id)}>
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
      <div className={`graft-stage-frame${phone ? ' is-phone' : ''}`}>
        <div key={screen} className="lab-stage" ref={host} style={phone ? { width: phone.width, height: phone.height } : undefined} />
      </div>
      {/* Las notas de la pestana que se ve: todas juntas encogian el lienzo. En la silueta darian pistas. */}
      {view === 'citySilhouette' || (isCityTab(view) && phone) ? null : view === 'cityShow' || view === 'cityBoard' ? (
        <CityLabNotes row={view === 'cityShow' ? cityRow : null} />
      ) : view === 'doors' ? (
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
      ) : view === 'flyers' || view === 'flyerBoard' ? (
        <footer className="lab-notes">
          <p>
            <b>Dropper</b> (T-117: vuela por encima de todo, suelta tres cargas sobre lo que dispara y se va):
          </p>
          {FLYER_DESIGNS.map((option) => (
            <p key={option.id}>
              <b>
                {option.letter} · {option.name}
                {option.id === DROPPER_DESIGN ? ' (la del juego)' : ''}.
              </b>{' '}
              {option.about}
            </p>
          ))}
          <p className="lab-ask">DR-03: Carmine eligió la B el 29 dic 2026; las otras se quedan como referencia. La cambia `DROPPER_DESIGN` en `src/game/view/flyers/catalog.ts`.</p>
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
