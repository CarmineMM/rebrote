/**
 * Piezas comunes de las maquetas del Invernadero nuevo (T-074): el progreso de prueba, las acciones con las reglas de
 * verdad, las fotos de la disparadora y de la ballesta, el refugio de fondo y el menu.
 *
 * El progreso de prueba sale antes o despues de vencer a Melissa (galeria `/proposals/invernadero.html`).
 *
 * Todo vive solo en la pagina: nada lee ni escribe el perfil del jugador. Las fotos las compone en el juego la escena
 * (regla 3); aqui se pintan con los mismos pintores de Canvas 2D, sin Phaser (`SHOOTER.paint`, `paintCrossbow`), y el
 * refugio de fondo con los de `refugeArt.ts`, quieto, en el mismo encuadre que la camara del juego (`viewFor`). Solo
 * para desarrollo: los textos nuevos van en espanol sin `src/i18n/`.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BASE_LEVEL, OUTBREAKS } from '../game/config/balance';
import { upgradeAntiair } from '../game/core/antiairLevels';
import { upgradeUmbrella } from '../game/core/umbrellaLevels';
import { buyBaseLevel } from '../game/core/baseLevel';
import { createMatch } from '../game/core/match';
import type { OutbreakId } from '../game/core/outbreaks';
import type { DeviceId, InventionId, PowerId } from '../game/core/powers';
import { currentOutbreak } from '../game/core/route';
import { type ResearchId } from '../game/core/research';
import { buyPower, investigate, toggleCarried, upgradePower } from '../game/core/shop';
import { buildDevice, buyUpgrade, upgradeDevice, type SlingshotUpgradeId, type WorkshopUpgradeId, type Upgrades } from '../game/core/workshop';
import { buySlingshotUpgrade } from '../game/core/slingshotUpgrades';
import { addPost, collectBasket, collectBox, growRoom, moveSurvivor, seeRefuge, sendAway, type FarewellGift, type Place, type Spot, type TradeId } from '../game/core/refuge';
import { EventBus, GameEvents, type NurseryArt } from '../game/EventBus';
import { emptyProgress, type Progress } from '../game/progress';
import { SAVE_VERSION, summarizeSave, type SavedGame } from '../game/save';
import { CROSSBOW_SIZE, crossbowDesign, crossbowLook, paintCrossbow } from '../game/view/crossbowArt';
import { WORLD, viewFor, type ViewRect } from '../game/view/layout';
import {
  REFUGE,
  lightPoints,
  paintRefugeBulb,
  paintRefugeCircuits,
  paintRefugeLamp,
  paintRefugeLampGlow,
  paintRefugeOutside,
  paintRefugeRoom,
  paintRefugeStar,
  refugeRandom,
} from '../game/view/refugeArt';
import { SHOOTER } from '../game/view/shooterShape';
import { formatSavedAt } from '../i18n';
import { GearBalance } from '../ui/GearsEarned';
import { outbreakTitle } from '../ui/outbreakName';
import { SeedBalance } from '../ui/SeedsEarned';
import type { LabActions } from '../ui/useLabActions';
import { useLanguage, useText } from '../ui/useText';

// ---------------------------------------------------------------------------
// Como empieza la maqueta

/** Lo que se elige arriba de la galeria: el momento del jugador y lo que tiene. */
export interface MockSetup {
  /** Melissa vencida: el Taller de Ada y el Refugio estan abiertos (IV-02). */
  readonly melissa: boolean;
  /** Hay una partida a medias: el menu empieza por "Reanudar". */
  readonly saved: boolean;
  readonly seeds: number;
  readonly gears: number;
}

export const DEFAULT_SETUP: MockSetup = { melissa: true, saved: false, seeds: 2400, gears: 25 };

/** El nombre del jugador de prueba, para el saludo y lo que dice Patty. */
export const PLAYER_NAME = 'Carmine';

export function setupFromParams(params: URLSearchParams): MockSetup {
  const number = (key: string, fallback: number) => {
    const value = Number(params.get(key));
    return params.has(key) && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
  };
  return {
    melissa: params.get('melissa') !== '0',
    saved: params.get('partida') === '1',
    seeds: number('semillas', DEFAULT_SETUP.seeds),
    gears: number('engranajes', DEFAULT_SETUP.gears),
  };
}

export function setupToParams(setup: MockSetup): string {
  return `melissa=${setup.melissa ? 1 : 0}&partida=${setup.saved ? 1 : 0}&semillas=${setup.seeds}&engranajes=${setup.gears}`;
}

/**
 * El progreso de prueba: antes de Melissa, con los cinco primeros jefes vencidos (el siguiente es ella); despues, con los
 * seis. Con dos inventos fabricados y el nivel base en el 3, como alguien que ya ha jugado.
 */
export function mockProgress(setup: MockSetup): Progress {
  const ids = OUTBREAKS.map((outbreak) => outbreak.id);
  const last = ids.indexOf(setup.melissa ? 'melissa' : 'michelangelo');
  return {
    ...emptyProgress(),
    defeated: ids.slice(0, last + 1),
    story: ['opening', 'creeperDown', 'lore:creeper', 'pattyGreenhouse', 'leaving', 'michelangeloDown'],
    seeds: setup.seeds,
    powers: { grenade: 3, iceWall: 1 },
    carried: ['grenade', 'iceWall'],
    baseLevel: 3,
    gears: setup.melissa ? setup.gears : 0,
  };
}

/** La partida a medias de prueba: la del siguiente brote, en la ronda 5, guardada hace tres horas. */
export function mockSaved(setup: MockSetup, progress: Progress): SavedGame | null {
  if (!setup.saved) return null;
  const outbreak: OutbreakId = currentOutbreak(progress.defeated) ?? 'melissa';
  return { version: SAVE_VERSION, savedAt: Date.now() - 3 * 3600_000, match: createMatch(undefined, 4, outbreak), pendingUnlock: null };
}

// ---------------------------------------------------------------------------
// El Laboratorio y el Taller, con las reglas de verdad

/** La ultima foto de la ballesta que se pidio: el Taller la pide al abrirse y al cambiar las mejoras (`useWorkshopArt`). */
let shownUpgrades: Upgrades = {};

/**
 * Lo que se hace en el Laboratorio y el Taller (`LabActions`, las mismas que usa el juego) sobre el progreso de prueba.
 * Cada accion lee el progreso al momento, asi que dos clics seguidos nunca cobran dos veces.
 */
export function useMockLab(setup: MockSetup): { progress: Progress; lab: LabActions; adjust: (seeds: number, gears: number) => boolean } {
  const [progress, setProgress] = useState(() => mockProgress(setup));
  const latest = useRef(progress);
  // El Taller pide la foto en un efecto suyo, que corre antes que los de aqui: se apunta al pintar.
  shownUpgrades = progress.upgrades;
  const actions = useMemo(() => {
    const apply = (change: (p: Progress) => Progress) => {
      const next = change(latest.current);
      if (next === latest.current) return false;
      latest.current = next;
      setProgress(next);
      return true;
    };
    const lab: LabActions = {
      buyPower: (id: InventionId) => apply((p) => buyPower(p, id)),
      upgradePower: (id: InventionId) => apply((p) => upgradePower(p, id)),
      buyBaseLevel: () => apply((p) => buyBaseLevel(p)),
      upgradeAntiair: () => apply((p) => upgradeAntiair(p)),
      toggleCarried: (id: PowerId) => void apply((p) => toggleCarried(p, id)),
      buyUpgrade: (id: WorkshopUpgradeId) => apply((p) => buyUpgrade(p, id)),
      buildDevice: (id: DeviceId) => apply((p) => buildDevice(p, id)),
      upgradeDevice: (id: DeviceId) => apply((p) => upgradeDevice(p, id)),
      upgradeUmbrella: () => apply((p) => upgradeUmbrella(p)),
      doResearch: (id: ResearchId) => apply((p) => investigate(p, id)),
      upgradeSlingshot: (id: SlingshotUpgradeId) => apply((p) => buySlingshotUpgrade(p, id)),
      // El Refugio de verdad (T-075); las maquetas ensenan el de mentira (`refugeMock.tsx`).
      growRoom: () => apply((p) => growRoom(p)),
      addPost: (id: TradeId) => apply((p) => addPost(p, id)),
      moveSurvivor: (from: Place, to: Place) => apply((p) => (p.refuge ? { ...p, refuge: moveSurvivor(p.refuge, from, to) } : p)),
      collectBasket: () => apply((p) => collectBasket(p)),
      collectBox: () => apply((p) => collectBox(p)),
      // Lo de T-076: ver lo nuevo y enviar a alguien a otro refugio.
      seeRefuge: () => void apply((p) => (p.refuge && seeRefuge(p.refuge) !== p.refuge ? { ...p, refuge: seeRefuge(p.refuge) } : p)),
      sendAway: (spot: Spot, gift: FarewellGift, seen: number) => apply((p) => sendAway(p, spot, gift, seen)),
    };
    /** Suma (o gasta, en negativo) semillas y engranajes; lo que no alcanza no cambia nada (el Refugio de mentira). */
    const adjust = (seeds: number, gears: number) =>
      apply((p) => (p.seeds + seeds < 0 || p.gears + gears < 0 ? p : { ...p, seeds: p.seeds + seeds, gears: p.gears + gears }));
    return { lab, adjust };
  }, []);
  return { progress, ...actions };
}

// ---------------------------------------------------------------------------
// Las fotos: la disparadora del vivero y la ballesta del Taller

function canvasUrl(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx);
  return canvas.toDataURL();
}

/** La disparadora en su lata, igual en todos los niveles base (en el juego lleva su medallita y su brote). */
export function useNurseryArt(): NurseryArt {
  return useMemo(() => {
    const { width, height } = SHOOTER.size;
    const url = canvasUrl(400, 400, (ctx) => {
      const k = Math.min(360 / width, 360 / height);
      ctx.translate((400 - width * k) / 2, 400 - height * k);
      ctx.scale(k, k);
      SHOOTER.paint(ctx, 1, 'normal');
    });
    return Object.fromEntries(Array.from({ length: BASE_LEVEL.max }, (_, i) => [i + 1, url]));
  }, []);
}

const crossbowPhotos = new Map<string, string>();

/** La ballesta tensa y cargada, con las mejoras que se ven (EN-07), en un cuadro de 200 x 200 como la foto del juego. */
export function crossbowPhoto(upgrades: Upgrades): string {
  const look = crossbowLook(upgrades);
  const key = `${look.cord},${look.bolt}`;
  const cached = crossbowPhotos.get(key);
  if (cached) return cached;
  const { width, height } = CROSSBOW_SIZE;
  const url = canvasUrl(400, 400, (ctx) => {
    const k = Math.min(380 / width, 380 / height);
    ctx.translate((400 - width * k) / 2, 400 - height * k);
    ctx.scale(k, k);
    paintCrossbow(ctx, crossbowDesign(look), { draw: 1, loaded: true }, look);
  });
  crossbowPhotos.set(key, url);
  return url;
}

// El Taller pide su foto a la escena; aqui contesta la galeria, con la ultima mejora apuntada.
EventBus.on(GameEvents.workshopArtRequested, () => EventBus.emit(GameEvents.workshopArt, crossbowPhoto(shownUpgrades)));

// ---------------------------------------------------------------------------
// El refugio de fondo y el encuadre de la camara

/** Lo que se ve del mundo en esta ventana, como la camara del juego (ADR-0007): el diseno entero y el decorado que sobre. */
export function useDesignView(): ViewRect {
  const read = () => viewFor(window.innerWidth / window.innerHeight);
  const [view, setView] = useState(read);
  useEffect(() => {
    const onResize = () => setView(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return view;
}

/** Un punto o una caja del mundo, como posicion en la pantalla (en % de la ventana). */
export function placeAt(view: ViewRect, x: number, y: number, width?: number, height?: number): CSSProperties {
  const style: CSSProperties = { left: `${((x - view.x) / view.width) * 100}%`, top: `${((y - view.y) / view.height) * 100}%` };
  if (width !== undefined) style.width = `${(width / view.width) * 100}%`;
  if (height !== undefined) style.height = `${(height / view.height) * 100}%`;
  return style;
}

/** Una pieza pequena del refugio (bombilla, estrella, lampara) pintada aparte, para ponerla encima. */
function piece(width: number, height: number, paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, tint?: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  paint(ctx, width, height);
  if (tint !== undefined) {
    // El tinte de Phaser multiplica el color: se hace igual y se recorta con la forma.
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `#${tint.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-in';
    paint(ctx, width, height);
  }
  return canvas;
}

let refugeWorld: HTMLCanvasElement | null = null;

/** El refugio del juego, quieto, pintado una vez para todo el mundo: fuera, circuitos, sala, guirnaldas y lampara. */
function paintRefugeWorld(): HTMLCanvasElement {
  if (refugeWorld) return refugeWorld;
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');
  refugeWorld = canvas;
  if (!ctx) return canvas;
  ctx.translate(-WORLD.left, -WORLD.top);
  ctx.save();
  paintRefugeOutside(ctx);
  ctx.restore();
  const rand = refugeRandom(7);
  const star = piece(16, 16, paintRefugeStar);
  for (let i = 0; i < 60; i++) {
    const size = 16 * (0.3 + rand() * 0.5);
    ctx.globalAlpha = 0.4 + rand() * 0.5;
    ctx.drawImage(star, WORLD.left + rand() * WORLD.width - size / 2, WORLD.top + rand() * (330 - WORLD.top) - size / 2, size, size);
  }
  ctx.globalAlpha = 0.75;
  ctx.save();
  ctx.translate(WORLD.left, REFUGE.circuits.top);
  paintRefugeCircuits(ctx);
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.save();
  paintRefugeRoom(ctx);
  ctx.restore();
  for (const string of REFUGE.lights) {
    lightPoints(string).forEach((p, i) => {
      const bulb = piece(16, 28, (c, w) => paintRefugeBulb(c, w), string.colors[i % string.colors.length]);
      ctx.drawImage(bulb, p.x - 8, p.y);
    });
  }
  const { x, cord, glow } = REFUGE.lamp;
  const lamp = piece(140, cord + 64, (c, w) => paintRefugeLamp(c, w));
  ctx.drawImage(lamp, x - 70, REFUGE.beam.y + 10);
  const light = piece(256, 256, paintRefugeLampGlow);
  ctx.globalAlpha = 0.92;
  ctx.drawImage(light, glow.x - glow.width / 2, glow.y - glow.height / 2, glow.width, glow.height);
  ctx.globalAlpha = 1;
  return canvas;
}

/** El refugio de fondo, a pantalla completa, con el encuadre del juego. En el juego lo pinta la escena. */
export function RefugeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const view = useDesignView();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    const scale = canvas.width / view.width;
    ctx.setTransform(scale, 0, 0, scale, (WORLD.left - view.x) * scale, (WORLD.top - view.y) * scale);
    ctx.drawImage(paintRefugeWorld(), 0, 0);
  }, [view]);
  return <canvas ref={ref} className="ghk-backdrop" aria-hidden="true" />;
}

/** El encuadre del diseno en el mundo, para dibujar encima del refugio en sus coordenadas (`viewBox`). */
export function viewBoxOf(view: ViewRect): string {
  return `${view.x} ${view.y} ${view.width} ${view.height}`;
}

// ---------------------------------------------------------------------------
// El menu y los saldos

/** Las semillas y, con el Taller abierto, los engranajes: cada saldo con su icono (T-020, T-073). */
export function Wallet({ progress, melissa }: { progress: Progress; melissa: boolean }) {
  return (
    <div className="greenhouse-wallet">
      <SeedBalance balance={progress.seeds} />
      {melissa && <GearBalance balance={progress.gears} />}
    </div>
  );
}

/**
 * Los botones del menu del Invernadero (los del juego, sin hacer nada): reanudar si hay partida a medias, el siguiente
 * brote (con candado si no hay), la ruta y la historia. `row` los pone en fila; `compact` deja la ruta, la historia y la
 * vuelta a la portada en una fila de botones pequeños (el plano).
 */
export function MenuButtons({ progress, saved, row = false, compact = false }: { progress: Progress; saved: SavedGame | null; row?: boolean; compact?: boolean }) {
  const t = useText();
  const language = useLanguage();
  const summary = saved ? summarizeSave(saved) : null;
  const next = currentOutbreak(progress.defeated);
  return (
    <div className={`pause-actions title-actions${row ? ' ghk-row' : ''}`}>
      {summary && (
        <button type="button" className="btn btn-primary has-detail">
          <span className="btn-line">
            <span aria-hidden="true">▶</span> {t.greenhouse.resume}
          </span>
          <small className="btn-detail">{t.greenhouse.resumeDetail(outbreakTitle(t, summary.outbreak), summary.round, summary.total)}</small>
          {!row && <small className="btn-detail is-soft">{t.title.savedAt(formatSavedAt(summary.savedAt, Date.now(), language))}</small>}
        </button>
      )}
      {next ? (
        <button type="button" className={`btn has-detail${summary ? '' : ' btn-primary'}`}>
          <span className="btn-line">
            <span aria-hidden="true">❀</span> {t.greenhouse.next}
          </span>
          <small className="btn-detail">{outbreakTitle(t, next)}</small>
        </button>
      ) : (
        <button type="button" className="btn is-locked has-detail" aria-disabled="true">
          <span className="btn-line">
            <span className="lock-icon" aria-hidden="true" /> {t.greenhouse.next}
          </span>
          <small className="btn-detail">{t.common.soon}</small>
        </button>
      )}
      {compact ? (
        <div className="ghk-mini-row">
          <button type="button" className="btn" title={t.greenhouse.routeDetail(progress.defeated.length)}>
            <span aria-hidden="true">⚑</span> {t.greenhouse.route}
          </button>
          <button type="button" className="btn" aria-label={t.story.replay} title={t.story.replay}>
            <span aria-hidden="true">✎</span>
          </button>
          <button type="button" className="btn" aria-label={t.greenhouse.back} title={t.greenhouse.back}>
            <span aria-hidden="true">⌂</span>
          </button>
        </div>
      ) : (
        <>
          <button type="button" className="btn has-detail">
            <span className="btn-line">
              <span aria-hidden="true">⚑</span> {t.greenhouse.route}
            </span>
            <small className="btn-detail">{t.greenhouse.routeDetail(progress.defeated.length)}</small>
          </button>
          <button type="button" className="btn">
            <span aria-hidden="true">✎</span> {t.story.replay}
          </button>
        </>
      )}
    </div>
  );
}

/** "Volver a la portada", como en el juego. */
export function HomeButton({ className = '' }: { className?: string }) {
  const t = useText();
  return (
    <button type="button" className={`btn greenhouse-home ${className}`}>
      <span aria-hidden="true">⌂</span> <span className="greenhouse-home-text">{t.greenhouse.back}</span>
    </button>
  );
}

/** Esc cierra lo abierto (un panel de la maqueta), como en el juego. */
export function useEscape(onEscape: (() => void) | null): void {
  useEffect(() => {
    if (!onEscape) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.repeat) onEscape();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEscape]);
}

/** Un parpadeo cada pocos segundos, para los bustos quietos. */
export function useBlink(everyMs = 3600): boolean {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    let reopen = 0;
    const timer = window.setInterval(() => {
      setBlink(true);
      reopen = window.setTimeout(() => setBlink(false), 140);
    }, everyMs + Math.random() * 800);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(reopen);
    };
  }, [everyMs]);
  return blink;
}

/** Un rotulo de sitio (de madera, de vaquero o de lona), con el punto dorado si hay algo que hacer dentro. */
export function SiteSign({ tone, children, dot = false }: { tone: 'lab' | 'workshop' | 'refuge'; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`ghk-sign is-${tone}`}>
      {children}
      {dot && <span className="site-sign-dot" aria-hidden="true" />}
    </span>
  );
}
