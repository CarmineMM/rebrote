import { BARROW, EXIT, HER_ON_TOWER, barrowLandings } from './leavingArt';
import type { Cinematic } from './shots';

/**
 * La cinematica de la salida del refugio (T-057, guion en `docs/tasks/T-057-cinematica-salida.md`): abre el segundo acto
 * al empezar el brote 5 por primera vez. Dos escenas, como un tebeo: "Antes del alba" (Patty carga la carretilla en el
 * Invernadero de noche; Boxer abre la puerta y entra la luz) y "Afuera" (el cielo abierto con la torre y ella a lo lejos;
 * el camino con la estatua dormida; y el rotulo "Segunda parte: el viaje" mientras se van). Un plano por paso de
 * `STORIES.leaving`, en el mismo orden; su texto es el de ese paso.
 *
 * Avanza sola (`autoAdvance`): sin tocar nada dura menos de 40 s (un test lo comprueba), y un toque sigue pasando antes.
 * Los planos de afuera comparten capas: el mismo cielo, la misma torre y el mismo camino, vistos desde otro sitio. Las nubes
 * van a la deriva con un vaiven muy lento (`sway`): en lo que dura un plano solo se ve que se mueven hacia un lado.
 */
export const LEAVING: Cinematic = {
  scenes: ['dawn', 'outside'],
  autoAdvance: { holdMs: 3000, captionMs: 3800 },
  shots: [
    // 1 · El Invernadero de noche: Patty llena la carretilla mientras lo dice.
    {
      id: 'packing',
      scene: 0,
      camera: { from: { x: 0, y: 8, zoom: 1 }, to: { x: 24, y: -10, zoom: 1.06 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'room', art: 'refugeRoom', depth: 0.15 },
        { id: 'lights', art: 'refugeLights', depth: 0.15 },
        { id: 'barrow', art: 'barrowPacking', depth: 0.5 },
        { id: 'motes', art: 'motes', depth: 0.6, decor: 'particles' },
        { id: 'patty', art: 'pattyPacking', depth: 0.72, tweens: [{ at: 200, ms: 900, from: { x: -620 }, to: { x: 0 }, ease: 'back' }], sway: { y: 3, periodMs: 3600 } },
      ],
      beats: barrowLandings().map((at) => ({ at, beat: 'clink' as const })),
    },
    // 2 · Boxer abre la puerta del refugio y entra la luz de la manana.
    {
      id: 'door',
      scene: 0,
      camera: { from: { x: -30, y: 0, zoom: 1.02 }, to: { x: 50, y: -14, zoom: 1.1 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'room', art: 'exitRoom', depth: 0.15 },
        { id: 'lights', art: 'refugeLights', depth: 0.15 },
        { id: 'door', art: 'exitDoor', depth: 0.15 },
        { id: 'barrow', art: 'barrowLoaded', depth: 0.35 },
        { id: 'dust', art: 'beamDust', depth: 0.45, decor: 'particles' },
        { id: 'wash', art: 'doorWash', depth: 0.45, decor: 'glows' },
        { id: 'boxer', art: 'boxerDoor', depth: 0.72, tweens: [{ at: 150, ms: 900, from: { x: -620 }, to: { x: 0 }, ease: 'back' }], sway: { y: 3, periodMs: 3900 } },
      ],
      beats: [{ at: EXIT.openAt, beat: 'doorOpen' }],
    },
    // 3 · Afuera: el cielo abierto; a lo lejos, lo corrupto y la torre, donde se encienden sus ojos.
    {
      id: 'sky',
      scene: 1,
      camera: { from: { x: -40, y: 24, zoom: 1 }, to: { x: 70, y: -24, zoom: 1.1 }, ms: 10000, ease: 'out' },
      layers: [
        { id: 'sky', art: 'daySky', depth: 0.03 },
        { id: 'clouds', art: 'clouds', depth: 0.06, sway: { x: 60, periodMs: 48000 } },
        { id: 'birds', art: 'birds', depth: 0.1, decor: 'life' },
        { id: 'far', art: 'farLand', depth: 0.12 },
        { id: 'tower', art: 'farTower', depth: 0.12 },
        { id: 'her', art: 'towerEyes', depth: 0.12 },
        { id: 'meadow', art: 'meadow', depth: 0.35 },
        { id: 'patty', art: 'pattySky', depth: 0.62, tweens: [{ at: 100, ms: 1000, from: { y: 220 }, to: { y: 0 }, ease: 'out' }], sway: { y: 3, periodMs: 3600 } },
        { id: 'grass', art: 'nearGrass', depth: 0.85, sway: { x: 4, periodMs: 5200 } },
      ],
      beats: [{ at: HER_ON_TOWER.eyesAt, beat: 'charge' }],
    },
    // 4 · El camino por delante, hasta la torre; en medio del campo, la estatua dormida.
    {
      id: 'road',
      scene: 1,
      camera: { from: { x: 0, y: 16, zoom: 1.02 }, to: { x: 40, y: -12, zoom: 1.1 }, ms: 10000, ease: 'out' },
      layers: [
        { id: 'sky', art: 'daySky', depth: 0.03 },
        { id: 'clouds', art: 'clouds', depth: 0.06, sway: { x: 60, periodMs: 48000, phase: 0.1 } },
        { id: 'far', art: 'farLand', depth: 0.12 },
        { id: 'tower', art: 'farTower', depth: 0.12 },
        { id: 'her', art: 'towerWatching', depth: 0.12 },
        { id: 'field', art: 'roadField', depth: 0.3 },
        { id: 'statue', art: 'statue', depth: 0.3 },
        { id: 'boxer', art: 'boxerRoad', depth: 0.62, tweens: [{ at: 150, ms: 900, from: { x: -620 }, to: { x: 0 }, ease: 'back' }], sway: { y: 3, periodMs: 3900 } },
        { id: 'grass', art: 'nearGrass', depth: 0.85, sway: { x: 4, periodMs: 5200, phase: 0.3 } },
      ],
      beats: [],
    },
    // 5 · El rotulo sobre el camino, mientras Boxer y Patty se van por el con la carretilla.
    {
      id: 'title',
      scene: 1,
      camera: { from: { x: 0, y: -40, zoom: 1.12 }, to: { x: 0, y: 6, zoom: 1.02 }, ms: 9000, ease: 'inOut' },
      layers: [
        { id: 'sky', art: 'daySky', depth: 0.03 },
        { id: 'clouds', art: 'clouds', depth: 0.06, sway: { x: 60, periodMs: 48000, phase: 0.2 } },
        { id: 'far', art: 'farLand', depth: 0.12 },
        { id: 'tower', art: 'farTower', depth: 0.12 },
        { id: 'her', art: 'towerWatching', depth: 0.12 },
        { id: 'field', art: 'roadField', depth: 0.3 },
        { id: 'statue', art: 'statue', depth: 0.3 },
        { id: 'travelers', art: 'travelers', depth: 0.3 },
        { id: 'grass', art: 'nearGrass', depth: 0.85, sway: { x: 4, periodMs: 5200, phase: 0.6 } },
      ],
      beats: [{ at: 700, beat: 'stamp' }],
      caption: { at: 700 },
    },
  ],
};

/** Lo que dura la carretilla cargandose: la ultima cosa cae antes de que el plano pase solo (un test lo comprueba). */
export const PACKING_DONE_MS = Math.max(...BARROW.loads.map((load) => load.at)) + BARROW.fallMs;
