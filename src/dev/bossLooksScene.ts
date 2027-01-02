/**
 * La escena "Aspecto" de las propuestas de los jefes (`/proposals/jefes.html`), separada de `bossLabScenes.ts` en T-065. Pone
 * las de Slammer (T-123, en `slammerLooks.ts`), Blaster (T-110, en `blasterLooks.ts`), Sasser (T-101, en `sasserLooks.ts`), Nimda (T-094, en `nimdaLooks.ts`), Code Red (T-089), Chernobyl (T-080), Melissa (T-065), Michelangelo (T-056), Morris (T-042) o los jefes de antes sobre el tablero de verdad y con las vistas del
 * juego, cada una haciendo lo suyo cada poco para compararlas. Solo con `npm run dev`; sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { CODE_RED, ENEMIES, MELISSA } from '../game/config/balance';
import { enemyMaxHp, type Enemy } from '../game/core/combat';
import type { Ambience } from '../game/view/ambience';
import { BRAIN_DESIGN, BRAIN_DESIGNS, type BrainDesign } from '../game/view/brainArt';
import { BrainView } from '../game/view/brainView';
import { CHERNOBYL_DESIGN, CHERNOBYL_DESIGNS } from '../game/view/chernobylArt';
import { ChernobylView } from '../game/view/chernobylView';
import { CODE_RED_DESIGN, CODE_RED_DESIGNS } from '../game/view/codeRedArt';
import { CodeRedView } from '../game/view/codeRedView';
import { ELK_HUB, ELK_HUBS, type ElkHub } from '../game/view/elkClonerArt';
import { DEPTH, perspective } from '../game/view/layout';
import { MELISSA_DESIGN, MELISSA_DESIGNS } from '../game/view/melissaArt';
import { MelissaView } from '../game/view/melissaView';
import { STATUE_DESIGN, STATUE_DESIGNS } from '../game/view/michelangeloArt';
import { MichelangeloView } from '../game/view/michelangeloView';
import { MORRIS_DESIGN, MORRIS_DESIGNS } from '../game/view/morrisArt';
import { MorrisView } from '../game/view/morrisView';
import { QUALITY_PROFILES, type QualityProfile } from '../game/view/quality';
import { text } from '../i18n';
import { BLASTER_LOOKS, BlasterLooks } from './blasterLooks';
import { NIMDA_LOOKS, NimdaLooks } from './nimdaLooks';
import { SASSER_LOOKS, SasserLooks } from './sasserLooks';
import { SlammerLooks } from './slammerLooks';
import { BOSS_LAB_SCENES, LABEL_STYLE, bossView, hopInPlace, makeBoss, prepare, type BossLabData, type BossLookShow, type LabBossView } from './bossLabKit';

/**
 * Donde va cada uno en "Aspecto": las propuestas de Brain (T-039, BR-01) en el carril de delante, botando en su sitio y
 * ocultandose cada poco, con su rotulo a los pies; Creeper y una Elk Cloner por cada aro, en el de atras.
 */
const LOOKS = { lane: 1, creeperX: 1.35, elkX: [3.45, 5.15, 6.85, 8.55], brainLane: 3, brainX: [2.1, 4.9, 7.7], veilEveryMs: 2600 } as const;

/**
 * Donde va cada uno con las propuestas de Morris (T-042, MR-08): una por carril (0, 2 y 4), andando sin moverse de su sitio y
 * soltando un gusano cada poco, con su rotulo a la izquierda; y Creeper en el carril 3, para ver que no se confunden.
 */
const MORRIS_LOOKS = { lanes: [0, 2, 4], x: 6.1, labelX: 4.55, creeperLane: 3, creeperX: 1.6, broodEveryMs: 2600 } as const;

/**
 * Donde va cada una con las propuestas de Michelangelo (T-056, MI-14): una por carril (0, 2 y 4), dormidas, con su rotulo a la
 * izquierda; cada poco despiertan todas a la vez y vuelven a dormirse, para comparar las grietas. Creeper en el carril 3, para
 * ver el tamano.
 */
const STATUE_LOOKS = { lanes: [0, 2, 4], x: 6.5, labelX: 5.6, creeperLane: 3, creeperX: 1.6, toggleEveryMs: 4200 } as const;

/**
 * Donde va cada una con las propuestas de Melissa (T-065, ML-01): una por carril (0, 2 y 4), tras su escudo, con su rotulo a la
 * izquierda; cada poco hacen todas a la vez lo siguiente de `MELISSA_CYCLE` (tocar la corneta, vaciar el escudo, soltarlo y
 * recogerlo), para comparar. Creeper en el carril 3, para ver el tamano.
 */
const MELISSA_LOOKS = { lanes: [0, 2, 4], x: 6.6, labelX: 5.5, creeperLane: 3, creeperX: 1.6, everyMs: 3200 } as const;
const MELISSA_CYCLE = ['horn', 'refill', 'wake', 'shield'] as const;

/**
 * Donde va cada uno con las propuestas de Chernobyl (T-080, CH-02): uno por carril (0, 2 y 4), andando sin moverse de su sitio,
 * con su rotulo a la izquierda; cada poco hacen todos a la vez lo siguiente de `CHERNOBYL_CYCLE` (fundir lo de delante, forjar
 * un Brick, enfurecerse y calmarse), para comparar. Creeper en el carril 3, para ver el tamano.
 */
const CHERNOBYL_LOOKS = { lanes: [0, 2, 4], x: 6.9, labelX: 5.6, meltCol: 3, meltMs: 2600, creeperLane: 3, creeperX: 1.6, everyMs: 3400 } as const;
const CHERNOBYL_CYCLE = ['melt', 'forge', 'rage', 'calm'] as const;

/**
 * Donde va cada uno con las propuestas de Code Red (T-089, CE-07): uno por carril (0, 2 y 4), andando sin moverse de su sitio, con su
 * rotulo a la izquierda; cada poco hacen todos a la vez lo siguiente de `CODE_RED_CYCLE` (sacar una oleada, dormirse con la marea
 * baja, despertar con la alta, morder, enfurecerse y calmarse), para comparar. Creeper en el carril 3, para ver el tamano.
 */
const CODE_RED_LOOKS = { lanes: [0, 2, 4], x: 6.9, labelX: 5.5, creeperLane: 3, creeperX: 1.6, everyMs: 3000 } as const;
const CODE_RED_CYCLE = ['wave', 'low', 'high', 'bite', 'rage', 'calm'] as const;

/**
 * Los dos jefes en reposo, andando sin moverse de su sitio, en el carril de delante: Creeper y Elk Cloner con cada uno de
 * los aros del disquete (`ELK_HUBS`), el que usa el juego marcado.
 */
export class BossLooksScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private zoom = false;
  private show: BossLookShow = 'slammer';
  /** Las galerias con archivo propio (Slammer, Blaster, Sasser y Nimda): se mueven solas. */
  private own: SlammerLooks | BlasterLooks | SasserLooks | NimdaLooks | null = null;
  private ambience?: Ambience;
  private walkers: Array<{ enemy: Enemy; view: LabBossView; stride: number; anchor: number }> = [];
  private veilMs = 0;
  private broodMs = 0;

  constructor() {
    super(BOSS_LAB_SCENES.looks);
  }

  init(data: Partial<BossLabData & { show: BossLookShow }>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.zoom = data.zoom ?? false;
    this.show = data.show ?? 'slammer';
    this.own = null;
    this.walkers = [];
    this.veilMs = 0;
    this.broodMs = 0;
    this.statueMs = 0;
    this.melissaMs = 0;
    this.melissaStep = 0;
    this.chernobylMs = 0;
    this.chernobylStep = 0;
    this.codeRedMs = 0;
    this.codeRedStep = 0;
  }

  private statueMs = 0;
  private melissaMs = 0;
  private melissaStep = 0;
  private chernobylMs = 0;
  private chernobylStep = 0;
  private codeRedMs = 0;
  private codeRedStep = 0;

  create(): void {
    if (this.show === 'slammer' || this.show === 'blaster' || this.show === 'sasser' || this.show === 'nimda') {
      const focusX = { slammer: 4.2, blaster: BLASTER_LOOKS.x - 0.6, sasser: SASSER_LOOKS.spots[0].x + 1.6, nimda: NIMDA_LOOKS.x }[this.show];
      const focus = perspective.toScreen({ x: focusX, y: 2.2 });
      const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
      this.ambience = ambience;
      const Looks = { slammer: SlammerLooks, blaster: BlasterLooks, sasser: SasserLooks, nimda: NimdaLooks }[this.show];
      this.own = new Looks(this, fx, this.quality.renderScale);
      return;
    }
    if (this.show === 'codeRed') {
      this.createCodeReds();
      return;
    }
    if (this.show === 'chernobyl') {
      this.createChernobyls();
      return;
    }
    if (this.show === 'melissa') {
      this.createMelissas();
      return;
    }
    if (this.show === 'michelangelo') {
      this.createStatues();
      return;
    }
    if (this.show === 'morris') {
      this.createMorris();
      return;
    }
    const focus = perspective.toScreen({ x: 4.95, y: LOOKS.brainLane - 0.6 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.45 } : null);
    this.ambience = ambience;
    /** Rotulo encima (los del carril de atras) o, `below`, a los pies (los de Brain, delante). */
    const label = (x: number, title: string, chosen: boolean, below = false) => {
      const at = perspective.toScreen({ x, y: below ? LOOKS.brainLane + 0.95 : LOOKS.lane - 2.05 });
      this.add
        .text(at.x, at.y, chosen ? `★ ${title}\nen el juego` : title, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'center',
          resolution: this.quality.renderScale,
        })
        .setOrigin(0.5, below ? 0 : 1)
        .setDepth(DEPTH.floatText);
    };
    const add = (enemy: Enemy, hub: ElkHub, design: BrainDesign = BRAIN_DESIGN) => {
      const view = bossView(this, fx, enemy, hub, design, false);
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
    };
    add(makeBoss('creeper', LOOKS.lane, LOOKS.creeperX), ELK_HUB);
    label(LOOKS.creeperX, 'Creeper', false);
    ELK_HUBS.forEach((hub, i) => {
      add(makeBoss('elkCloner', LOOKS.lane, LOOKS.elkX[i]), hub.id);
      label(LOOKS.elkX[i], `${hub.letter} · ${hub.name}`, hub.id === ELK_HUB);
    });
    BRAIN_DESIGNS.forEach((proposal, i) => {
      const brain = makeBoss('brain', LOOKS.brainLane, LOOKS.brainX[i]);
      // Cada una bota a su ritmo, y empiezan descubiertas.
      add({ ...brain, revealMs: Infinity, hop: brain.hop && { ...brain.hop, ms: 700 + i * 900 } }, ELK_HUB, proposal.id);
      label(LOOKS.brainX[i], `Brain ${proposal.letter} · ${proposal.short}`, proposal.id === BRAIN_DESIGN, true);
    });
  }

  /** Las tres propuestas de Michelangelo (MI-14), una por carril, dormidas, y Creeper al lado para comparar el tamano. */
  private createStatues(): void {
    const focus = perspective.toScreen({ x: STATUE_LOOKS.x, y: 2.2 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
    this.ambience = ambience;
    STATUE_DESIGNS.forEach((proposal, i) => {
      const lane = STATUE_LOOKS.lanes[i];
      const enemy = makeBoss('michelangelo', lane, STATUE_LOOKS.x);
      const view = bossView(this, fx, enemy, ELK_HUB, BRAIN_DESIGN, false, 0, MORRIS_DESIGN, proposal.id);
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
      const at = perspective.toScreen({ x: STATUE_LOOKS.labelX, y: lane + 0.25 });
      const chosen = proposal.id === STATUE_DESIGN;
      this.add
        .text(at.x, at.y, chosen ? `★ Michelangelo ${proposal.letter} · ${proposal.short}\nen el juego` : `Michelangelo ${proposal.letter} · ${proposal.short}`, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution: this.quality.renderScale,
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.floatText);
    });
    const creeper = makeBoss('creeper', STATUE_LOOKS.creeperLane, STATUE_LOOKS.creeperX);
    const view = bossView(this, fx, creeper, ELK_HUB, BRAIN_DESIGN, false);
    view.voiced = false;
    this.walkers.push({ enemy: creeper, view, stride: 0, anchor: creeper.x });
    const at = perspective.toScreen({ x: STATUE_LOOKS.creeperX, y: STATUE_LOOKS.creeperLane + 0.95 });
    this.add
      .text(at.x, at.y, 'Creeper, para comparar', { ...LABEL_STYLE, fontSize: '18px', resolution: this.quality.renderScale })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.floatText);
  }

  /** Las tres propuestas de Code Red (CE-07), una por carril, andando, y Creeper al lado para comparar el tamano. */
  private createCodeReds(): void {
    const focus = perspective.toScreen({ x: CODE_RED_LOOKS.x, y: 2.2 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
    this.ambience = ambience;
    const add = (enemy: Enemy, view: LabBossView) => {
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
    };
    const label = (x: number, y: number, title: string, chosen: boolean, originX: number) => {
      const at = perspective.toScreen({ x, y });
      this.add
        .text(at.x, at.y, chosen ? `★ ${title}\nen el juego` : title, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution: this.quality.renderScale,
        })
        .setOrigin(originX, 0.5)
        .setDepth(DEPTH.floatText);
    };
    CODE_RED_DESIGNS.forEach((proposal, i) => {
      const lane = CODE_RED_LOOKS.lanes[i];
      const enemy = makeBoss('codeRed', lane, CODE_RED_LOOKS.x);
      add(enemy, new CodeRedView(this, fx, enemy, false, 0, proposal.id));
      label(CODE_RED_LOOKS.labelX, lane + 0.25, `Code Red ${proposal.letter} · ${proposal.short}`, proposal.id === CODE_RED_DESIGN, 1);
    });
    const creeper = makeBoss('creeper', CODE_RED_LOOKS.creeperLane, CODE_RED_LOOKS.creeperX);
    add(creeper, bossView(this, fx, creeper, ELK_HUB, BRAIN_DESIGN, false));
    label(CODE_RED_LOOKS.creeperX, CODE_RED_LOOKS.creeperLane + 1.1, 'Creeper, para comparar', false, 0.5);
  }

  /** Lo siguiente de `CODE_RED_CYCLE`, todos a la vez. Dormidos, no andan. */
  private stepCodeReds(): void {
    const step = CODE_RED_CYCLE[this.codeRedStep++ % CODE_RED_CYCLE.length];
    for (const walker of this.walkers) {
      const { view } = walker;
      if (!(view instanceof CodeRedView)) continue;
      if (step === 'wave') view.called();
      else if (step === 'low' || step === 'high') view.turn(step);
      else if (step === 'bite') view.chomp();
      else {
        const full = enemyMaxHp('codeRed');
        walker.enemy = { ...walker.enemy, hp: step === 'rage' ? full * CODE_RED.enragedBelow * 0.8 : full };
        if (step === 'rage') view.enraged();
      }
    }
  }

  /** Las tres propuestas de Chernobyl (CH-02), una por carril, andando, y Creeper al lado para comparar el tamano. */
  private createChernobyls(): void {
    const focus = perspective.toScreen({ x: CHERNOBYL_LOOKS.x, y: 2.2 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
    this.ambience = ambience;
    CHERNOBYL_DESIGNS.forEach((proposal, i) => {
      const lane = CHERNOBYL_LOOKS.lanes[i];
      const enemy = makeBoss('chernobyl', lane, CHERNOBYL_LOOKS.x);
      const view = bossView(this, fx, enemy, ELK_HUB, BRAIN_DESIGN, false, 0, MORRIS_DESIGN, STATUE_DESIGN, undefined, proposal.id);
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
      const at = perspective.toScreen({ x: CHERNOBYL_LOOKS.labelX, y: lane + 0.25 });
      const chosen = proposal.id === CHERNOBYL_DESIGN;
      const title = `Chernobyl ${proposal.letter} · ${proposal.short}`;
      this.add
        .text(at.x, at.y, chosen ? `★ ${title}\nen el juego` : title, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution: this.quality.renderScale,
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.floatText);
    });
    const creeper = makeBoss('creeper', CHERNOBYL_LOOKS.creeperLane, CHERNOBYL_LOOKS.creeperX);
    const view = bossView(this, fx, creeper, ELK_HUB, BRAIN_DESIGN, false);
    view.voiced = false;
    this.walkers.push({ enemy: creeper, view, stride: 0, anchor: creeper.x });
    const at = perspective.toScreen({ x: CHERNOBYL_LOOKS.creeperX, y: CHERNOBYL_LOOKS.creeperLane + 0.95 });
    this.add
      .text(at.x, at.y, 'Creeper, para comparar', { ...LABEL_STYLE, fontSize: '18px', resolution: this.quality.renderScale })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.floatText);
  }

  /** Lo siguiente de `CHERNOBYL_CYCLE`, todos a la vez. Mientras funden, no andan. */
  private stepChernobyls(): void {
    const step = CHERNOBYL_CYCLE[this.chernobylStep++ % CHERNOBYL_CYCLE.length];
    for (const walker of this.walkers) {
      const { view } = walker;
      const smelter = walker.enemy.smelter;
      if (!(view instanceof ChernobylView) || !smelter) continue;
      if (step === 'melt') {
        walker.enemy = { ...walker.enemy, smelter: { ...smelter, melting: { lane: walker.enemy.lane, col: CHERNOBYL_LOOKS.meltCol } } };
        view.meltStarted();
        this.time.delayedCall(CHERNOBYL_LOOKS.meltMs, () => {
          const now = walker.enemy.smelter;
          if (now) walker.enemy = { ...walker.enemy, smelter: { ...now, melting: null } };
          view.cellMolten(false);
        });
      } else if (step === 'forge') view.forged();
      else if (step === 'rage') {
        walker.enemy = { ...walker.enemy, smelter: { ...smelter, enraged: true } };
        view.enraged();
      } else walker.enemy = { ...walker.enemy, smelter: { ...smelter, enraged: false } };
    }
  }

  /** Las tres propuestas de Melissa (ML-01), una por carril, tras su escudo, y Creeper al lado para comparar el tamano. */
  private createMelissas(): void {
    const focus = perspective.toScreen({ x: MELISSA_LOOKS.x, y: 2.2 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
    this.ambience = ambience;
    MELISSA_DESIGNS.forEach((proposal, i) => {
      const lane = MELISSA_LOOKS.lanes[i];
      const enemy = makeBoss('melissa', lane, MELISSA_LOOKS.x);
      const view = bossView(this, fx, enemy, ELK_HUB, BRAIN_DESIGN, false, 0, MORRIS_DESIGN, STATUE_DESIGN, proposal.id);
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
      const at = perspective.toScreen({ x: MELISSA_LOOKS.labelX, y: lane + 0.25 });
      const chosen = proposal.id === MELISSA_DESIGN;
      this.add
        .text(at.x, at.y, chosen ? `★ Melissa ${proposal.letter} · ${proposal.short}\nen el juego` : `Melissa ${proposal.letter} · ${proposal.short}`, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution: this.quality.renderScale,
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.floatText);
    });
    const creeper = makeBoss('creeper', MELISSA_LOOKS.creeperLane, MELISSA_LOOKS.creeperX);
    const view = bossView(this, fx, creeper, ELK_HUB, BRAIN_DESIGN, false);
    view.voiced = false;
    this.walkers.push({ enemy: creeper, view, stride: 0, anchor: creeper.x });
    const at = perspective.toScreen({ x: MELISSA_LOOKS.creeperX, y: MELISSA_LOOKS.creeperLane + 0.95 });
    this.add
      .text(at.x, at.y, 'Creeper, para comparar', { ...LABEL_STYLE, fontSize: '18px', resolution: this.quality.renderScale })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.floatText);
  }

  /** Lo siguiente de `MELISSA_CYCLE`, todas a la vez. */
  private stepMelissas(): void {
    const step = MELISSA_CYCLE[this.melissaStep++ % MELISSA_CYCLE.length];
    for (const walker of this.walkers) {
      const { view } = walker;
      const statue = walker.enemy.statue;
      if (!(view instanceof MelissaView) || !statue) continue;
      if (step === 'horn') view.horn(text().melissa.shouts.mail, MELISSA.send.hornMs);
      else if (step === 'refill') view.refilled(true);
      else if (step === 'wake') {
        walker.enemy = { ...walker.enemy, statue: { ...statue, awake: true } };
        view.woke();
      } else {
        walker.enemy = { ...walker.enemy, statue: { ...statue, awake: false } };
        view.shieldUp();
      }
    }
  }

  /** Las tres propuestas de Morris (MR-08), una por carril, y Creeper al lado para comparar. */
  private createMorris(): void {
    const focus = perspective.toScreen({ x: MORRIS_LOOKS.x, y: 2.2 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.3 } : null);
    this.ambience = ambience;
    const label = (x: number, lane: number, title: string, chosen: boolean) => {
      const at = perspective.toScreen({ x, y: lane + 0.25 });
      this.add
        .text(at.x, at.y, chosen ? `★ ${title}\nen el juego` : title, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution: this.quality.renderScale,
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.floatText);
    };
    MORRIS_DESIGNS.forEach((proposal, i) => {
      const lane = MORRIS_LOOKS.lanes[i];
      const enemy = makeBoss('morris', lane, MORRIS_LOOKS.x);
      const view = bossView(this, fx, enemy, ELK_HUB, BRAIN_DESIGN, false, 0, proposal.id);
      view.voiced = false;
      this.walkers.push({ enemy, view, stride: 0, anchor: enemy.x });
      label(MORRIS_LOOKS.labelX, lane, `Morris ${proposal.letter} · ${proposal.short}`, proposal.id === MORRIS_DESIGN);
    });
    const creeper = makeBoss('creeper', MORRIS_LOOKS.creeperLane, MORRIS_LOOKS.creeperX);
    const view = bossView(this, fx, creeper, ELK_HUB, BRAIN_DESIGN, false);
    view.voiced = false;
    this.walkers.push({ enemy: creeper, view, stride: 0, anchor: creeper.x });
    const at = perspective.toScreen({ x: MORRIS_LOOKS.creeperX, y: MORRIS_LOOKS.creeperLane + 0.95 });
    this.add
      .text(at.x, at.y, 'Creeper, para comparar', { ...LABEL_STYLE, fontSize: '18px', resolution: this.quality.renderScale })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.floatText);
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    this.own?.update(delta);
    // Los de Chernobyl hacen a la vez lo siguiente de su ciclo cada poco.
    if (this.show === 'chernobyl') {
      this.chernobylMs += delta;
      if (this.chernobylMs >= CHERNOBYL_LOOKS.everyMs) {
        this.chernobylMs -= CHERNOBYL_LOOKS.everyMs;
        this.stepChernobyls();
      }
    }
    // Las de Code Red, lo suyo.
    if (this.show === 'codeRed') {
      this.codeRedMs += delta;
      if (this.codeRedMs >= CODE_RED_LOOKS.everyMs) {
        this.codeRedMs -= CODE_RED_LOOKS.everyMs;
        this.stepCodeReds();
      }
    }
    // Las de Melissa hacen a la vez lo siguiente de su ciclo cada poco.
    if (this.show === 'melissa') {
      this.melissaMs += delta;
      if (this.melissaMs >= MELISSA_LOOKS.everyMs) {
        this.melissaMs -= MELISSA_LOOKS.everyMs;
        this.stepMelissas();
      }
    }
    // Las de Michelangelo despiertan y se vuelven a dormir a la vez cada poco, para comparar las grietas.
    this.statueMs += delta;
    if (this.statueMs >= STATUE_LOOKS.toggleEveryMs) {
      this.statueMs -= STATUE_LOOKS.toggleEveryMs;
      for (const walker of this.walkers) {
        const statue = walker.enemy.statue;
        if (!statue || !(walker.view instanceof MichelangeloView)) continue;
        walker.enemy = { ...walker.enemy, statue: { ...statue, awake: !statue.awake } };
        if (statue.awake) walker.view.sleep();
        else walker.view.woke();
      }
    }
    // Las de Morris sueltan un gusano cada poco, por turnos.
    this.broodMs += delta;
    if (this.broodMs >= MORRIS_LOOKS.broodEveryMs) {
      this.broodMs -= MORRIS_LOOKS.broodEveryMs;
      const morrises = this.walkers.filter((w) => w.view instanceof MorrisView);
      morrises.forEach((walker, i) =>
        this.time.delayedCall(i * 500, () => walker.view instanceof MorrisView && walker.view.brooded((walker.enemy.lane + 1 + i) % 5)),
      );
    }
    // Las de Brain se ocultan y se descubren a la vez cada poco, para comparar las siluetas.
    this.veilMs += delta;
    const veiled = Math.floor(this.veilMs / LOOKS.veilEveryMs) % 2 === 1;
    for (const walker of this.walkers) {
      if (walker.enemy.kind === 'brain') {
        const view = walker.view;
        const step = hopInPlace(walker.enemy, walker.anchor, delta, true, () => view instanceof BrainView && view.hopped());
        walker.enemy = { ...step.enemy, revealMs: veiled ? 0 : Infinity };
        walker.view.sync(walker.enemy, step.stride);
        continue;
      }
      // Chernobyl (T-080) anda lentisimo: aqui, al triple, para que se le vean los pasos; fundiendo, quieto.
      // Code Red (T-089), con la marea baja, duerme.
      const asleep = walker.enemy.kind === 'codeRed' && CODE_RED_CYCLE[(this.codeRedStep - 1) % CODE_RED_CYCLE.length] === 'low';
      const pace = asleep ? 0 : walker.enemy.kind === 'chernobyl' ? (walker.enemy.smelter?.melting ? 0 : 3) : 1;
      walker.stride += (ENEMIES[walker.enemy.kind].speed * pace * delta) / 1000;
      walker.view.sync(walker.enemy, walker.stride);
    }
  }
}
