/**
 * Las tropas del brote 3 que son bichos y no gusanos (`BUG_KINDS`, T-038), las propuestas con que se pintan (`GAME_BUGS`)
 * y sus piezas con el color de la tropa (`bugPieces`), las que tine la variante de color (T-041). Las usan `BugView` y el
 * tenido durante la carga (`troopPretint.ts`, T-060).
 */
import type { EnemyKind } from '../core/combat';
import { LURKER_DESIGN, SKIPPER_DESIGN, type LurkerDesign, type LurkerVariant, type SkipperDesign } from './bugArt';
import { BUG_TEX } from './textures';

/** Las tropas del brote 3 (T-038): bichos, no gusanos. Las pinta `BugView`. */
export const BUG_KINDS = ['lurker', 'lurkerSpitter', 'lurkerArmored', 'skipper'] as const;
export type BugKind = (typeof BUG_KINDS)[number];
export type LurkerKind = Exclude<BugKind, 'skipper'>;

export function isBugKind(kind: EnemyKind): kind is BugKind {
  return (BUG_KINDS as readonly EnemyKind[]).includes(kind);
}

/** Que Lurker es cada tropa oculta: la base, la que escupe o la acorazada. */
export const LURKER_VARIANT: Record<LurkerKind, LurkerVariant> = { lurker: 'base', lurkerSpitter: 'spitter', lurkerArmored: 'armored' };

/** Las propuestas con que se pinta: las del juego, u otras en la galeria `/proposals/bichos.html`. */
export interface BugDesigns {
  readonly lurker: LurkerDesign;
  readonly skipper: SkipperDesign;
}

export const GAME_BUGS: BugDesigns = { lurker: LURKER_DESIGN, skipper: SKIPPER_DESIGN };

/** Las texturas de un bicho con el color de su tropa, sin tenir: las que tine la variante de color (T-041). */
export interface BugPieces {
  body: string;
  leg: string;
  faces: Record<'idle' | 'attack' | 'hurt' | 'ready' | 'air', string>;
  /** Casco y placas del acorazado. */
  helmet: string | null;
  plates: string[];
  /** Muslo y espinilla de las patas de saltar del Skipper. */
  jump: { thigh: string; shin: string } | null;
}

/**
 * Las piezas de color de un bicho de `kind` con las propuestas `designs`. Las usa su vista y, para tenirlas durante la
 * carga, `pretintOutbreak` (T-060): una pieza nueva con el color de la tropa va aqui.
 */
export function bugPieces(kind: BugKind, designs: BugDesigns = GAME_BUGS): BugPieces {
  if (kind === 'skipper') {
    const d = designs.skipper;
    return {
      body: BUG_TEX.skipperBody(d),
      leg: BUG_TEX.skipperLeg(d),
      faces: {
        idle: BUG_TEX.skipperHead(d, 'idle'),
        attack: BUG_TEX.skipperHead(d, 'bite'),
        hurt: BUG_TEX.skipperHead(d, 'hurt'),
        ready: BUG_TEX.skipperHead(d, 'ready'),
        air: BUG_TEX.skipperHead(d, 'air'),
      },
      helmet: null,
      plates: [],
      jump: { thigh: BUG_TEX.skipperThigh(d), shin: BUG_TEX.skipperShin(d) },
    };
  }
  const d = designs.lurker;
  const variant = LURKER_VARIANT[kind];
  const face = (mood: 'idle' | 'attack' | 'hurt') => BUG_TEX.lurkerHead(d, variant, mood);
  const armored = variant === 'armored';
  return {
    body: BUG_TEX.lurkerBody(d, variant),
    leg: BUG_TEX.lurkerLeg(d, variant),
    faces: { idle: face('idle'), attack: face('attack'), hurt: face('hurt'), ready: face('attack'), air: face('idle') },
    helmet: armored ? BUG_TEX.lurkerHelmet(d) : null,
    // La de detras primero: se pintan en este orden.
    plates: armored ? ([1, 0] as const).map((part) => BUG_TEX.lurkerPlate(d, part)) : [],
    jump: null,
  };
}

/** Todas las texturas de color de un bicho (`bugPieces`), sin repetir. */
export function bugPieceKeys(kind: BugKind, designs: BugDesigns = GAME_BUGS): string[] {
  const pieces = bugPieces(kind, designs);
  const keys = [pieces.body, pieces.leg, ...Object.values(pieces.faces), ...(pieces.helmet ? [pieces.helmet] : []), ...pieces.plates];
  if (pieces.jump) keys.push(pieces.jump.thigh, pieces.jump.shin);
  return [...new Set(keys)];
}
