/**
 * La cinematica de la torre vacia (T-096, guion en `docs/tasks/T-096-la-torre-vacia.md`): cierra el segundo acto al vencer a
 * Nimda por primera vez. Dos escenas: "La torre" (ella ante el ventanal; la carcasa hueca; los cajones llenos de papel) y
 * "Los planos" (las tres torres, el nombre y la ciudad, con el rotulo "Tercera parte: la ciudad"). Un plano por paso de
 * `STORIES.emptyTower`, en el mismo orden; su texto es el de ese paso.
 *
 * Avanza sola (`autoAdvance`): sin tocar nada dura menos de 40 s (un test lo comprueba), y un toque sigue pasando antes.
 */
import { CROSS_OUT, PAPER_TURN, districtWakesAt } from './emptyPlansArt';
import { DRAWER_OUT, SHELL_TURN } from './emptyTowerArt';
import type { Cinematic } from './shots';

/** Cuando se planta "Tercera parte: la ciudad": con la frase de Patty ya dicha y la ciudad despierta. */
const CITY_CARD_AT = 4000;

export const EMPTY_TOWER: Cinematic = {
  scenes: ['tower', 'plans'],
  autoAdvance: { holdMs: 2600, captionMs: 3400 },
  busts: ['ada:doubtful', 'ada:normal', 'boxer', 'boxer:doubtful', 'boxer:normal', 'patty:doubtful', 'patty:normal'],
  shots: [
    // 1 · Lo alto de la torre, de noche: ella, de espaldas, ante el ventanal.
    {
      id: 'there',
      scene: 0,
      camera: { from: { x: -36, y: 20, zoom: 1 }, to: { x: 16, y: -12, zoom: 1.12 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'sky', art: 'hallSky', depth: 0.05 },
        { id: 'clouds', art: 'hallClouds', depth: 0.08, sway: { x: 70, periodMs: 42000 } },
        { id: 'hall', art: 'hall', depth: 0.2 },
        { id: 'her', art: 'herAtWindow', depth: 0.3 },
        { id: 'dust', art: 'hallDust', depth: 0.5, decor: 'particles' },
        { id: 'crew', art: 'crewArrived', depth: 0.8, tweens: [{ at: 100, ms: 1300, from: { x: -300, y: 30 }, to: { x: 0, y: 0 }, ease: 'out' }], sway: { y: 2, periodMs: 3800 } },
        { id: 'pillars', art: 'hallPillars', depth: 1 },
      ],
      beats: [{ at: 300, beat: 'doorOpen' }],
    },
    // 2 · Ada le da la vuelta: una carcasa sin nada dentro.
    {
      id: 'hollow',
      scene: 0,
      sayAt: SHELL_TURN.at + SHELL_TURN.ms + 230,
      camera: { from: { x: 30, y: 0, zoom: 1.02 }, to: { x: 40, y: 6, zoom: 1.12 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'window', art: 'closeWindow', depth: 0.1 },
        { id: 'back', art: 'shellBack', depth: 0.45, tweens: [{ at: 640, ms: SHELL_TURN.at - 640, from: { turn: 1 }, to: { turn: 0 }, ease: 'in' }] },
        { id: 'front', art: 'shellFront', depth: 0.45, tweens: [{ at: SHELL_TURN.at, ms: SHELL_TURN.ms, from: { turn: 0 }, to: { turn: 1 }, ease: 'out' }] },
        { id: 'cables', art: 'shellCables', depth: 0.45 },
        { id: 'ada', art: 'adaTurning', depth: 0.7, tweens: [{ at: 100, ms: 800, from: { x: -620 }, to: { x: 0 }, ease: 'back' }], sway: { y: 3, periodMs: 3700 } },
        { id: 'dust', art: 'hallDust', depth: 0.9, decor: 'particles' },
      ],
      beats: [
        { at: SHELL_TURN.at, beat: 'print' },
        { at: SHELL_TURN.at + 750, beat: 'glitch' },
      ],
    },
    // 3 · Cajones hasta el techo: tira de uno y salen volando hojas.
    {
      id: 'paper',
      scene: 0,
      camera: { from: { x: 0, y: 40, zoom: 1.02 }, to: { x: 30, y: -30, zoom: 1.1 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'archive', art: 'archive', depth: 0.15 },
        { id: 'sheets', art: 'sheets', depth: 0.4 },
        { id: 'ada', art: 'adaDrawer', depth: 0.6, sway: { y: 3, periodMs: 3700 } },
        { id: 'piles', art: 'paperPiles', depth: 0.8 },
        { id: 'near', art: 'sheetsNear', depth: 1 },
      ],
      beats: [{ at: DRAWER_OUT.at, beat: 'papers' }],
    },
    // 4 · De rodillas sobre un plano enorme: tres torres unidas por raices. Boxer tacha la primera.
    {
      id: 'plan',
      scene: 1,
      camera: { from: { x: 0, y: -16, zoom: 1.02 }, to: { x: -10, y: 14, zoom: 1.09 }, ms: 10000, ease: 'out' },
      layers: [
        { id: 'room', art: 'planRoom', depth: 0.12 },
        { id: 'crew', art: 'planCrew', depth: 0.4, sway: { y: 2, periodMs: 3900 } },
        { id: 'sheet', art: 'planSheet', depth: 0.5 },
        { id: 'roots', art: 'planRoots', depth: 0.5 },
        { id: 'cross', art: 'crossOut', depth: 0.5 },
        { id: 'front', art: 'planFront', depth: 0.8 },
      ],
      beats: CROSS_OUT.at.map((at) => ({ at, beat: 'cross' as const })),
    },
    // 5 · Una hoja a contraluz: NIMDA. Le dan la vuelta: ADMIN, su cara y su nombre. Al fondo, Boxer deja de sonreir.
    {
      id: 'name',
      scene: 1,
      sayAt: PAPER_TURN.at + PAPER_TURN.ms + 250,
      holdMs: 3000,
      camera: { from: { x: -10, y: 6, zoom: 1.02 }, to: { x: 40, y: -6, zoom: 1.1 }, ms: 9000, ease: 'inOut' },
      layers: [
        { id: 'room', art: 'nameRoom', depth: 0.12 },
        { id: 'boxer', art: 'boxerNotices', depth: 0.3, sway: { y: 2, periodMs: 3900 } },
        { id: 'shade', art: 'noticeShade', depth: 0.3, tweens: [{ at: 3500, ms: 1600, from: { alpha: 0.35 }, to: { alpha: 1 } }] },
        { id: 'desk', art: 'nameDesk', depth: 0.38 },
        { id: 'lamp', art: 'nameLamp', depth: 0.45, decor: 'glows' },
        { id: 'back', art: 'sheetBack', depth: 0.6, tweens: [{ at: PAPER_TURN.at, ms: PAPER_TURN.ms / 2, from: { turn: 1 }, to: { turn: 0 }, ease: 'in' }] },
        { id: 'front', art: 'sheetFront', depth: 0.6, tweens: [{ at: PAPER_TURN.at + PAPER_TURN.ms / 2, ms: PAPER_TURN.ms / 2, from: { turn: 0 }, to: { turn: 1 }, ease: 'out' }] },
        { id: 'hand', art: 'pattyHand', depth: 0.6 },
        { id: 'patty', art: 'pattyReading', depth: 0.72, sway: { y: 3, periodMs: 3600 } },
      ],
      beats: [{ at: PAPER_TURN.at, beat: 'turn' }],
    },
    // 6 · La ciudad desde el ventanal: el verde se apaga por barrios y vuelve algo de luz. Detras de la frase, el rotulo.
    {
      id: 'city',
      scene: 1,
      camera: { from: { x: -50, y: 10, zoom: 1.1 }, to: { x: 36, y: -10, zoom: 1.02 }, ms: 9000, ease: 'out' },
      layers: [
        { id: 'sky', art: 'nightSky', depth: 0.04 },
        { id: 'haze', art: 'cityHaze', depth: 0.1, decor: 'glows' },
        { id: 'tower', art: 'tower', depth: 0.12 },
        { id: 'eye', art: 'towerEye', depth: 0.12 },
        { id: 'far', art: 'cityFar', depth: 0.12 },
        { id: 'farLights', art: 'cityFarWaking', depth: 0.12 },
        { id: 'near', art: 'cityNear', depth: 0.2 },
        { id: 'nearLights', art: 'cityNearWaking', depth: 0.2 },
        { id: 'window', art: 'cityWindow', depth: 0.5 },
        { id: 'crew', art: 'crewAtWindow', depth: 0.8, sway: { y: 2, periodMs: 3800 } },
      ],
      beats: [
        ...[80, 500, 880].map((x) => ({ at: districtWakesAt(x) ?? 0, beat: 'lights' as const })),
        { at: CITY_CARD_AT, beat: 'stamp' },
      ],
      caption: { at: CITY_CARD_AT },
    },
  ],
};
