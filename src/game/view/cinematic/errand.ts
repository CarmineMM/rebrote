/**
 * La cinematica del encargo (T-115, guion en `docs/tasks/T-115-el-encargo.md`): sale al vencer a Blaster por primera vez,
 * detras de las fotos de la azotea. Dos escenas: el rotulo "Mientras tanto..." sobre negro y la tercera torre, donde Moira
 * nota que ha perdido un hilo y manda a CryptoLocker averiguar quien fue. Un plano por paso de `STORIES.errand`.
 *
 * Es la primera sin los protagonistas y va sin musica (`STORY_MUSIC`, EG-03): el zumbido de la torre (`hum`) hasta el ultimo
 * plano, y las llaves. Avanza sola: sin tocar nada dura menos de 40 s (un test lo comprueba).
 */
import { THREAD_DIES } from './errandArt';
import { EYE_LIGHTS, FIST_CLOSES } from './errandCloseArt';
import type { Cinematic } from './shots';

/** Cuando se planta "Mientras tanto...": tras un momento de negro. */
const CARD_AT = 700;

export const ERRAND: Cinematic = {
  // El negro no lleva titulo de escena: su rotulo ya lo es.
  scenes: [null, 'thirdTower'],
  autoAdvance: { holdMs: 2400, captionMs: 2500 },
  busts: [],
  shots: [
    // 1 · Negro, con la trama de un tebeo que casi no se ve. "Mientras tanto..."
    {
      id: 'meanwhile',
      scene: 0,
      hum: true,
      camera: { from: { x: 0, y: 0, zoom: 1 }, to: { x: 0, y: 0, zoom: 1.06 }, ms: 7000, ease: 'linear' },
      layers: [
        { id: 'black', art: 'errandBlack', depth: 0 },
        { id: 'dots', art: 'errandDots', depth: 0.5, sway: { x: 10, periodMs: 21000 } },
        { id: 'edge', art: 'errandEdge', depth: 1 },
      ],
      beats: [{ at: CARD_AT, beat: 'stamp' }],
      caption: { at: CARD_AT, centered: true },
    },
    // 2 · La tercera torre: Moira de espaldas ante el ventanal. De sus tres mechones, el de la izquierda se apaga.
    {
      id: 'thread',
      scene: 1,
      hum: true,
      sayAt: THREAD_DIES.at + THREAD_DIES.ms + 350,
      camera: { from: { x: 0, y: 26, zoom: 1 }, to: { x: 0, y: -10, zoom: 1.1 }, ms: 10000, ease: 'out' },
      layers: [
        { id: 'yard', art: 'spireYardClose', depth: 0.05 },
        { id: 'beacons', art: 'spireBeaconsClose', depth: 0.05, decor: 'life' },
        { id: 'hall', art: 'spireHallClose', depth: 0.25 },
        { id: 'moira', art: 'moiraBackClose', depth: 0.4 },
        {
          id: 'lit',
          art: 'lockLitClose',
          depth: 0.4,
          // Parpadea dos veces antes de rendirse.
          tweens: [
            { at: THREAD_DIES.at, ms: 110, from: { alpha: 1 }, to: { alpha: 0.35 } },
            { at: THREAD_DIES.at + 150, ms: 120, to: { alpha: 0.95 } },
            { at: THREAD_DIES.at + 330, ms: 130, to: { alpha: 0.2 } },
            { at: THREAD_DIES.at + 500, ms: 120, to: { alpha: 0.75 } },
            { at: THREAD_DIES.at + 660, ms: THREAD_DIES.ms - 660, to: { alpha: 0 }, ease: 'out' },
          ],
        },
        { id: 'spark', art: 'lockSparkClose', depth: 0.4 },
        { id: 'dust', art: 'spireDust', depth: 0.8, decor: 'particles' },
      ],
      beats: [{ at: THREAD_DIES.at, beat: 'thread' }],
    },
    // 3 · Se abre el plano: a sus lados hay dos guardias, quietos. Uno, con una pertiga de apagar faroles; otro, con un tridente.
    {
      id: 'guards',
      scene: 1,
      hum: true,
      holdMs: 4400,
      camera: { from: { x: 0, y: -6, zoom: 1.12 }, to: { x: 0, y: 0, zoom: 1 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'yard', art: 'spireYard', depth: 0.05 },
        { id: 'beacons', art: 'spireBeacons', depth: 0.05, decor: 'life' },
        { id: 'hall', art: 'spireHall', depth: 0.25 },
        { id: 'moira', art: 'moiraBack', depth: 0.4 },
        { id: 'lamps', art: 'guardLamps', depth: 0.7 },
        { id: 'smoke', art: 'lampSmoke', depth: 0.7, decor: 'particles' },
        { id: 'snuffer', art: 'guardSnuffer', depth: 0.85 },
        { id: 'trident', art: 'guardTrident', depth: 0.85 },
        { id: 'dust', art: 'spireDust', depth: 1, decor: 'particles' },
      ],
      beats: [],
    },
    // 4 · Una mano enguantada y un manojo de llaves que cuelga de ella. De quien es, no se ve.
    {
      id: 'keys',
      scene: 1,
      hum: true,
      camera: { from: { x: 0, y: 24, zoom: 1.02 }, to: { x: 0, y: -8, zoom: 1.1 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'dark', art: 'closeDark', depth: 0.05 },
        { id: 'blur', art: 'closeBlur', depth: 0.25, sway: { x: 6, periodMs: 9000 } },
        { id: 'keys', art: 'hangingKeys', depth: 0.7 },
        { id: 'hand', art: 'hangingHand', depth: 0.7 },
        { id: 'edge', art: 'errandEdge', depth: 1 },
      ],
      beats: [
        { at: 420, beat: 'keys' },
      ],
    },
    // 5 · Las llaves en la palma, y el puño que se cierra sobre ellas.
    {
      id: 'fist',
      scene: 1,
      hum: true,
      sayAt: FIST_CLOSES.at + FIST_CLOSES.ms + 450,
      camera: { from: { x: 0, y: 10, zoom: 1.02 }, to: { x: 0, y: -4, zoom: 1.12 }, ms: 8000, ease: 'out' },
      layers: [
        { id: 'dark', art: 'closeDark', depth: 0.05 },
        { id: 'blur', art: 'closeBlur', depth: 0.25, sway: { x: 6, periodMs: 9000 } },
        { id: 'fist', art: 'closingFist', depth: 0.7 },
        { id: 'edge', art: 'errandEdge', depth: 1 },
      ],
      beats: [{ at: FIST_CLOSES.at + FIST_CLOSES.ms * 0.55, beat: 'fist' }],
    },
    // 6 · Media cara de Moira. Se le enciende un ojo, una vez. El zumbido ya no esta.
    {
      id: 'eye',
      scene: 1,
      sayAt: EYE_LIGHTS.at + EYE_LIGHTS.ms + 350,
      holdMs: 3200,
      camera: { from: { x: 0, y: 0, zoom: 1 }, to: { x: 14, y: 6, zoom: 1.1 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'dark', art: 'faceDark', depth: 0 },
        { id: 'asleep', art: 'halfFaceAsleep', depth: 0.8 },
        { id: 'awake', art: 'halfFaceAwake', depth: 0.8, tweens: [{ at: EYE_LIGHTS.at, ms: EYE_LIGHTS.ms, from: { alpha: 0 }, to: { alpha: 1 }, ease: 'inOut' }] },
        { id: 'edge', art: 'errandEdge', depth: 1 },
      ],
      beats: [{ at: EYE_LIGHTS.at, beat: 'charge' }],
    },
  ],
};
