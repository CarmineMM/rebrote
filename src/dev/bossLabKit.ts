/**
 * Lo comun de las dos escenas de los jefes, la de las propuestas (`bossLooksScene.ts`) y la del catalogo (`bossLabScenes.ts`).
 * Sus nombres, lo que se le puede pedir a cada jefe en "Movimientos" (`BOSS_ACTIONS`, `DEMO`), preparar el tablero con todas las
 * propuestas pintadas, un jefe sin partida alrededor (`makeBoss`) y su vista (`bossView`). Separado en T-065. Solo con
 * `npm run dev`; sus textos van en espanol sin `src/i18n/`.
 */
import { SlammerView } from '../game/view/slammer/slammerView';
import * as Phaser from 'phaser';
import { createMatch } from '../game/core/match';
import { hopGait, spawnEnemy, statueSleepHp, type BossKind, type Enemy } from '../game/core/combat';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { BRAIN_DESIGNS, type BrainDesign } from '../game/view/brainArt';
import { BrainView } from '../game/view/brainView';
import { CHERNOBYL_DESIGN, CHERNOBYL_DESIGN_IDS, type ChernobylDesign } from '../game/view/chernobylArt';
import { registerChernobylTextures } from '../game/view/chernobylTextures';
import { ChernobylView } from '../game/view/chernobylView';
import { CODE_RED_DESIGN, CODE_RED_DESIGN_IDS, type CodeRedDesign } from '../game/view/codeRedArt';
import { registerCodeRedTextures } from '../game/view/codeRedTextures';
import { CodeRedView } from '../game/view/codeRedView';
import { CreeperView } from '../game/view/creeperView';
import { Effects } from '../game/view/effects';
import { type ElkHub } from '../game/view/elkClonerArt';
import { ElkClonerView } from '../game/view/elkClonerView';
import { MELISSA_DESIGN, MELISSA_DESIGNS, type MelissaDesign } from '../game/view/melissaArt';
import { MelissaView } from '../game/view/melissaView';
import { STATUE_DESIGN, STATUE_DESIGNS, type StatueDesign } from '../game/view/michelangeloArt';
import { MichelangeloView } from '../game/view/michelangeloView';
import { NIMDA_DESIGN_IDS } from '../game/view/nimdaArt';
import { registerNimdaTextures } from '../game/view/nimdaTextures';
import { NimdaView } from '../game/view/nimdaView';
import { SASSER_DESIGN_IDS } from '../game/view/sasserArt';
import { registerSasserTextures } from '../game/view/sasserTextures';
import { SasserView } from '../game/view/sasserView';
import { BlasterView, postOf } from '../game/view/blasterView';
import { MORRIS_DESIGN, MORRIS_DESIGNS, type MorrisDesign } from '../game/view/morrisArt';
import { MorrisView } from '../game/view/morrisView';
import type { QualityLevel, QualityProfile } from '../game/view/quality';
import { registerMelissaTextures, registerStatueTextures } from '../game/view/sleeperTextures';
import { elkHeadTexture, registerBrainTextures, registerElkHubTextures, registerMorrisTextures, registerTextures } from '../game/view/textures';
import { KIND_LOOK, type KindLook } from '../game/view/wormView';

export const BOSS_LAB_SCENES = { looks: 'blab-looks', moves: 'blab-moves' } as const;
export type BossLabView = keyof typeof BOSS_LAB_SCENES;

/** Lo que se le puede pedir a un jefe en "Movimientos". Cada jefe tiene los suyos (`BOSS_ACTIONS`). */
export type BossAction =
  | 'walk'
  | 'bite'
  | 'hit'
  | 'blast'
  | 'freeze'
  | 'burn'
  | 'verse'
  | 'poem'
  | 'jump'
  | 'hop'
  | 'hide'
  | 'rage'
  | 'talk'
  | 'brood'
  | 'overload'
  | 'retreat'
  | 'leap'
  | 'horn'
  | 'topple'
  | 'hopFight'
  | 'refill'
  | 'wake'
  | 'melt'
  | 'serpent'
  | 'forge'
  | 'spit'
  | 'rush'
  | 'tide'
  | 'wave'
  | 'slip'
  | 'slam'
  | 'afoot'
  | 'count'
  | 'cancel'
  | 'peek'
  | 'snipe'
  | 'roof'
  | 'crush'
  | 'bounce'
  | 'knock'
  | 'omen'
  | 'die'
  | 'escape'
  | 'cheer'
  | 'demo';

const COMMON: ReadonlyArray<readonly [BossAction, string]> = [
  ['walk', 'Andar'],
  ['bite', 'Morder'],
  ['hit', 'Golpe'],
  ['blast', 'Explosión'],
  ['freeze', 'Hielo'],
  ['burn', 'Fuego'],
];
const ENDINGS: ReadonlyArray<readonly [BossAction, string]> = [
  ['omen', 'Prepararse'],
  ['die', 'Caer'],
  ['escape', 'Escaparse'],
  ['cheer', 'Celebrar'],
];

export const BOSS_ACTIONS: Record<BossKind, ReadonlyArray<readonly [BossAction, string]>> = {
  creeper: [...COMMON, ['jump', 'Saltar de carril'], ['rage', 'Fase 2'], ['talk', 'Hablar'], ...ENDINGS],
  elkCloner: [...COMMON, ['verse', 'Verso'], ['poem', 'Poema entero'], ...ENDINGS],
  // Brain (T-039): "Andar" es botar sin parar en su sitio; "Saltar", un salto; "Ocultarse", alternar oculto y descubierto.
  brain: [...COMMON, ['hop', 'Saltar'], ['hide', 'Ocultarse / descubrirse'], ['rage', 'Fase 2'], ['talk', 'Hablar'], ...ENDINGS],
  // Morris (T-042): "Morder" es el mordisco al paso, sin pararse (MR-06); "Soltar gusano" (MR-07) y la sobrecarga, encender y apagar.
  // La retirada (T-051): pide perdon, se da la vuelta, retrocede y sale de la tierra en otro carril, con prisa.
  morris: [...COMMON, ['brood', 'Soltar gusano'], ['overload', 'Sobrecarga'], ['retreat', 'Retirada'], ['talk', 'Hablar'], ...ENDINGS],
  // Michelangelo (T-056): dormido salta de casilla, se vacia y vuelve llena y lo resiste todo; al despertar anda y muerde al paso.
  // No se prepara a la derecha: esta en el tablero desde la ronda 1.
  michelangelo: [
    ['leap', 'Saltar de casilla'],
    ['refill', 'Vaciarse y volver llena'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['wake', 'Despertar / dormir'],
    ['walk', 'Andar (despierto)'],
    ['bite', 'Morder (despierto)'],
    ['talk', 'Hablar'],
    ['die', 'Caer'],
    ['escape', 'Escaparse'],
    ['cheer', 'Celebrar'],
  ],
  // Melissa (T-065): tras su escudo vuela de casilla, toca la corneta, encaja los golpes, se vacia (o la tumban) y lo suelta;
  // sin el, salta con su sombra. Tampoco se prepara a la derecha: llega volando a su casilla.
  melissa: [
    ['leap', 'Volar a otra casilla'],
    ['horn', 'Tocar la corneta'],
    ['hit', 'Golpe al escudo'],
    ['blast', 'Explosión'],
    ['refill', 'Vaciar el escudo'],
    ['topple', 'Tumbarla'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['wake', 'Soltar / recoger el escudo'],
    ['hopFight', 'Saltar (pelea)'],
    ['talk', 'Hablar'],
    ['die', 'Caer'],
    ['escape', 'Escaparse'],
    ['cheer', 'Celebrar'],
  ],
  // Chernobyl (T-080): no muerde; funde con su chorro lo que para a su fila (CH-09), serpentea al carril de al lado (CH-04) y forja
  // los Bricks de su guardia (CH-05). Se prepara a la derecha, avivando el horno, como los de antes. Desde T-085 escupe metal
  // fundido (CH-11; en la partida, solo enfurecido) y se pone al rojo vivo (CH-10).
  chernobyl: [
    ['walk', 'Andar'],
    ['melt', 'Fundir'],
    ['serpent', 'Cambiar de carril'],
    ['forge', 'Forjar un Brick'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['rage', 'Fase 2'],
    ['spit', 'Escupir metal'],
    ['rush', 'Al rojo vivo'],
    ['talk', 'Hablar'],
    ...ENDINGS,
  ],
  // Code Red (T-089): avisa y cambia la marea (CE-04), saca una oleada y, en su fase 2 (CE-06), la marea alta trae mas acorazados.
  // Con la marea baja duerme: ni anda ni muerde. Desde la ronda 4 se asoma a la derecha.
  codeRed: [
    ['walk', 'Andar'],
    ['tide', 'Cambiar la marea'],
    ['wave', 'Sacar una oleada'],
    ['bite', 'Morder'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['rage', 'Fase 2'],
    ['talk', 'Hablar'],
    ...ENDINGS,
  ],
  // Nimda (T-094): asomado a sus puertas, se va a otra o le cierran la suya de un portazo; sin ellas sale a pie, anda y muerde.
  nimda: [
    ['slip', 'Irse a otra puerta'],
    ['slam', 'Cerrarle la puerta'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['afoot', 'Salir a pie / volver'],
    ['walk', 'Andar (a pie)'],
    ['bite', 'Morder (a pie)'],
    ['talk', 'Hablar'],
    // No se prepara a la derecha: en la ronda 7 se asoma por dos puertas.
    ['omen', 'Asomarse (ronda 7)'],
    ...ENDINGS.filter(([action]) => action !== 'omen'),
  ],
  // Sasser (T-101): cuenta con sus ocho luces y reinicia, o se le cancela y se queda bizco. En su fase 2 cuenta mas seguido. Desde la ronda 5
  // se asoma a la derecha.
  sasser: [
    ['walk', 'Andar'],
    ['count', 'Contar'],
    ['cancel', 'Cancelarle la cuenta'],
    ['bite', 'Morder'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['rage', 'Fase 2'],
    ['talk', 'Hablar'],
    ...ENDINGS,
  ],
  // Blaster (T-110): no anda ni muerde. Se asoma por una azotea, apunta, dispara y se esconde; en su fase 2 apunta a dos.
  blaster: [
    ['peek', 'Asomarse / esconderse'],
    ['snipe', 'Apuntar y disparar'],
    ['roof', 'Cambiar de azotea'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['rage', 'Fase 2'],
    ['talk', 'Hablar'],
    ...ENDINGS,
  ],
  // Slammer (T-123): da vueltas arriba y se lanza en picado. Aplasta lo que no lleva paraguas, y deja una copia, o rebota y queda mareado.
  slammer: [
    ['crush', 'Aplastar una planta'],
    ['bounce', 'Rebotar en un paraguas'],
    ['knock', 'Tumbarlo con la traca'],
    ['hit', 'Golpe'],
    ['blast', 'Explosión'],
    ['freeze', 'Hielo'],
    ['burn', 'Fuego'],
    ['rage', 'Fase 2'],
    ['talk', 'Hablar'],
    ...ENDINGS,
  ],
};

/** Lo que hace "Ver todo seguido": cada accion y cuanto se espera despues. */
export const DEMO: Record<BossKind, ReadonlyArray<readonly [BossAction, number]>> = {
  creeper: [['bite', 1200], ['hit', 700], ['jump', 2600], ['rage', 2200], ['jump', 2200], ['freeze', 2400], ['burn', 2400], ['rage', 1500], ['talk', 2400], ['die', 2400], ['omen', 11000], ['cheer', 3000]],
  elkCloner: [['verse', 3000], ['bite', 1200], ['hit', 700], ['verse', 3200], ['poem', 7800], ['freeze', 2400], ['burn', 2400], ['blast', 1500], ['die', 2400], ['omen', 11000], ['escape', 2600]],
  brain: [['hop', 4200], ['hide', 1800], ['hop', 4200], ['hide', 1600], ['bite', 1400], ['hit', 700], ['talk', 2600], ['rage', 2600], ['hop', 3600], ['freeze', 2400], ['burn', 2400], ['die', 2400], ['omen', 11000], ['cheer', 3000]],
  morris: [['walk', 1600], ['brood', 1400], ['bite', 1400], ['brood', 1200], ['hit', 700], ['overload', 2600], ['brood', 900], ['brood', 1400], ['overload', 1200], ['freeze', 2400], ['burn', 2400], ['talk', 2600], ['retreat', 5600], ['walk', 400], ['die', 2400], ['omen', 11000], ['escape', 2600]],
  michelangelo: [['hit', 700], ['hit', 700], ['refill', 1600], ['leap', 2600], ['leap', 2600], ['burn', 2200], ['wake', 2600], ['walk', 1800], ['bite', 1400], ['freeze', 2400], ['talk', 2600], ['walk', 600], ['die', 2600], ['cheer', 3000]],
  chernobyl: [['walk', 2600], ['walk', 300], ['melt', 3400], ['serpent', 1800], ['forge', 2200], ['hit', 700], ['rage', 2600], ['spit', 4400], ['serpent', 1600], ['melt', 3400], ['rush', 2400], ['walk', 2600], ['walk', 300], ['spit', 4400], ['freeze', 2400], ['burn', 2400], ['talk', 2600], ['die', 2800], ['omen', 11000], ['cheer', 3000]],
  codeRed: [['walk', 1800], ['wave', 1400], ['bite', 1400], ['hit', 700], ['tide', 4600], ['freeze', 2400], ['tide', 3400], ['rage', 2800], ['wave', 1200], ['wave', 1400], ['burn', 2400], ['tide', 4200], ['tide', 2600], ['talk', 2600], ['die', 2800], ['omen', 11000], ['cheer', 3000]],
  nimda: [['hit', 700], ['slip', 3200], ['burn', 2200], ['slam', 3400], ['slip', 3200], ['freeze', 2400], ['talk', 2600], ['afoot', 2800], ['walk', 2400], ['bite', 1200], ['bite', 1400], ['hit', 700], ['walk', 600], ['die', 2800], ['omen', 13000], ['cheer', 3000]],
  sasser: [['walk', 2400], ['bite', 1400], ['hit', 700], ['count', 4600], ['cancel', 4800], ['freeze', 2400], ['burn', 2400], ['count', 10_400], ['rage', 2600], ['talk', 2600], ['die', 3000], ['omen', 13_000], ['cheer', 3000]],
  blaster: [['snipe', 6200], ['roof', 2200], ['hit', 700], ['hit', 900], ['peek', 1400], ['peek', 1600], ['freeze', 2400], ['burn', 2400], ['rage', 2600], ['snipe', 6200], ['talk', 2600], ['die', 3400], ['omen', 19_000], ['cheer', 3000]],
  slammer: [['crush', 3600], ['hit', 900], ['bounce', 2200], ['hit', 500], ['burn', 1900], ['freeze', 3200], ['knock', 6600], ['rage', 2600], ['crush', 3200], ['talk', 2600], ['die', 3600], ['omen', 9_000], ['cheer', 3000]],
  melissa: [['horn', 2800], ['hit', 500], ['hit', 500], ['refill', 1800], ['leap', 3600], ['topple', 3000], ['wake', 3000], ['hopFight', 4200], ['hopFight', 4200], ['burn', 2000], ['talk', 2600], ['die', 2600], ['cheer', 3000]],
};

export const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 7 };

export interface BossLabData {
  quality: QualityLevel;
  /** Camara acercada a los jefes. */
  zoom: boolean;
}

/**
 * Lo que ensena "Aspecto": las propuestas de Slammer (T-123, SM-11), las de Blaster (T-110, BL-09), las de Sasser (T-101, SS-10), las de Nimda (T-094, NI-10), las de Code Red (T-089, CE-07), las de Chernobyl (T-080, CH-02), las de Melissa (T-065, ML-01), las de Michelangelo (T-056,
 * MI-14), las de Morris (T-042, MR-08) o las de los jefes de antes.
 */
export type BossLookShow = 'slammer' | 'blaster' | 'sasser' | 'nimda' | 'codeRed' | 'chernobyl' | 'melissa' | 'michelangelo' | 'morris' | 'earlier';

/** Camara acercada: cuanto y a donde mira (en pantalla). */
interface Zoom {
  x: number;
  y: number;
  factor: number;
}

export function prepare(scene: Phaser.Scene, quality: QualityProfile, zoomAt: Zoom | null): { ambience: Ambience; fx: Effects } {
  registerTextures(scene, quality.renderScale);
  registerElkHubTextures(scene);
  registerBrainTextures(scene, BRAIN_DESIGNS.map((d) => d.id));
  registerMorrisTextures(scene, MORRIS_DESIGNS.map((d) => d.id));
  registerStatueTextures(scene, STATUE_DESIGNS.map((d) => d.id));
  registerMelissaTextures(scene, MELISSA_DESIGNS.map((d) => d.id));
  registerChernobylTextures(scene, CHERNOBYL_DESIGN_IDS);
  registerCodeRedTextures(scene, CODE_RED_DESIGN_IDS);
  registerNimdaTextures(scene, NIMDA_DESIGN_IDS);
  registerSasserTextures(scene, SASSER_DESIGN_IDS);
  const fit = () => {
    fitCamera(scene, quality.renderScale);
    if (zoomAt) {
      const camera = scene.cameras.main;
      camera.setZoom(camera.zoom * zoomAt.factor).centerOn(zoomAt.x, zoomAt.y);
    }
  };
  fit();
  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, fit));
  const ambience = createAmbience(scene, quality);
  applyPostFx(scene, quality);
  return { ambience, fx: new Effects(scene, quality) };
}

/** Un enemigo del estado de combate, sin partida alrededor: solo para pintarlo. */
export function makeBoss(kind: BossKind, lane: number, x: number): Enemy {
  const state = spawnEnemy(createMatch(), kind, lane, x);
  const boss = state.enemies[state.enemies.length - 1];
  // Michelangelo (T-056) empieza dormido, como en su brote: una estatua; Melissa (T-065), tras su escudo.
  if (boss.kind === 'michelangelo' || boss.kind === 'melissa') {
    const hp = statueSleepHp(boss.kind);
    return { ...boss, hp, statue: { awake: false, maxHp: hp, refills: 0, flight: null } };
  }
  // Elk Cloner sin reloj de versos: aqui recita cuando se le pide.
  return boss.recital ? { ...boss, recital: { ms: Infinity, sung: 0, poemMs: null } } : boss;
}

/** El aspecto de Elk Cloner con el aro `hub` del disquete. */
export function elkLook(hub: ElkHub): KindLook {
  const head = (mood: Parameters<typeof elkHeadTexture>[0]) => elkHeadTexture(mood, hub);
  return {
    ...KIND_LOOK.elkCloner,
    head: { idle: head('idle'), attack: head('bite'), hurt: head('hurt'), release: head('recite'), inhale: head('inhale'), poem: head('poem') },
  };
}

export type LabBossView = SlammerView | CreeperView | ElkClonerView | BrainView | MorrisView | MichelangeloView | MelissaView | ChernobylView | CodeRedView | NimdaView | SasserView | BlasterView;

export function bossView(
  scene: Phaser.Scene,
  fx: Effects,
  enemy: Enemy,
  hub: ElkHub,
  design: BrainDesign,
  emerge: boolean,
  delayMs = 0,
  morris: MorrisDesign = MORRIS_DESIGN,
  statue: StatueDesign = STATUE_DESIGN,
  melissa: MelissaDesign = MELISSA_DESIGN,
  chernobyl: ChernobylDesign = CHERNOBYL_DESIGN,
  codeRed: CodeRedDesign = CODE_RED_DESIGN,
): LabBossView {
  if (enemy.kind === 'slammer') return new SlammerView(scene, fx, enemy, emerge);
  if (enemy.kind === 'blaster') return new BlasterView(scene, fx, postOf(enemy));
  if (enemy.kind === 'sasser') return new SasserView(scene, fx, enemy, emerge, delayMs);
  if (enemy.kind === 'nimda') return new NimdaView(scene, fx, enemy, emerge, delayMs);
  if (enemy.kind === 'codeRed') return new CodeRedView(scene, fx, enemy, emerge, delayMs, codeRed);
  if (enemy.kind === 'chernobyl') return new ChernobylView(scene, fx, enemy, emerge, delayMs, chernobyl);
  if (enemy.kind === 'michelangelo') return new MichelangeloView(scene, fx, enemy, emerge, delayMs, statue);
  if (enemy.kind === 'melissa') return new MelissaView(scene, fx, enemy, emerge, delayMs, melissa);
  if (enemy.kind === 'brain') return new BrainView(scene, fx, enemy, emerge, delayMs, design);
  if (enemy.kind === 'morris') return new MorrisView(scene, fx, enemy, emerge, delayMs, morris);
  return enemy.kind === 'creeper' ? new CreeperView(scene, fx, enemy, emerge, delayMs) : new ElkClonerView(scene, fx, enemy, emerge, delayMs, elkLook(hub));
}

/**
 * Salto en su sitio de Brain (T-039), como en `stepHop` de `combat.ts` pero sin avanzar: descansa (y se agacha al final),
 * vuela `hopGait` casillas y vuelve a su sitio al caer, asi que se pinta en `x + stride` sin moverse. `again`: si sigue
 * botando al caer o se queda quieto. Devuelve el enemigo y lo que hay que sumarle al pintarlo.
 */
export function hopInPlace(enemy: Enemy, anchor: number, delta: number, again: boolean, onTakeoff: () => void): { enemy: Enemy; stride: number } {
  const hop = enemy.hop;
  if (!hop) return { enemy, stride: 0 };
  const gait = hopGait(enemy);
  if (hop.stage === 'rest') {
    if (!Number.isFinite(hop.ms)) return { enemy: { ...enemy, x: anchor }, stride: 0 };
    const ms = hop.ms - delta * (enemy.slow ? 1 - enemy.slow.amount : 1);
    if (ms > 0) return { enemy: { ...enemy, x: anchor, hop: { ...hop, ms } }, stride: 0 };
    onTakeoff();
    return { enemy: { ...enemy, x: anchor, hop: { stage: 'air', ms: 0, from: anchor, to: anchor - gait.length } }, stride: 0 };
  }
  const x = enemy.x - (gait.length / gait.airMs) * delta;
  if (x > hop.to) return { enemy: { ...enemy, x }, stride: anchor - x };
  return { enemy: { ...enemy, x: anchor, hop: { stage: 'rest', ms: again ? gait.restMs : Infinity, from: anchor, to: anchor } }, stride: 0 };
}
