/**
 * Variante de color de las tropas que vuelven en otro brote (T-041), sin Phaser y con test. Una tropa reclutada por un brote
 * (`Enemy.variant`, `troopVariant` en `src/game/core/variants.ts`) se pinta con las mismas texturas que en su brote de
 * origen, pasadas por el tinte de ese brote: uno por brote, igual para todas sus tropas (MT-01), para que se lean como "las
 * tropas de Morris". Se tine el dibujo de la tropa (cuerpo, cabeza, patas, armadura, disquete, gorro); la medallita, el
 * aura, las llamas, la escarcha y las rayas de velocidad no, porque son de su nivel o de su estado y tienen que seguir
 * leyendose igual (MT-05). Oculta, la silueta es la de siempre: la pinta el tinte de relleno de la vista, por encima.
 *
 * Como tine (`tintRgb`): cada pixel conserva su luz (asi se conservan el volumen, los brillos y la silueta) y cambia su color
 * por el de la rampa del tinte a esa luz, mas cuanto mas color tenia. Lo que casi no tiene color (los blancos de los ojos,
 * las pupilas, el brillo, el acero) se queda casi igual: la cara sigue siendo simpatica. Las luces verde neon de los virus
 * (`keepNeon`) no se tocan: son la marca de la corrupcion. Un tinte puede llevar vetas (`veins`, T-053: el marmol de
 * Michelangelo): lineas finas que dependen de donde cae el pixel en la textura (`marbleVein`), solo sobre lo que tiene color.
 * O rayas (`veins.pattern: 'stripes'`, T-063: la miel de Melissa): bandas anchas y horizontales, como las de una abeja
 * (`beeStripe`). O planchas (`veins.pattern: 'plates'`, T-078: el hierro de Chernobyl): juntas de chapa al tresbolillo, con
 * un remache a cada lado de cada junta (`ironPlate`). O espuma (`veins.pattern: 'foam'`, T-087: la marea de Code Red): crestas
 * claras y onduladas, como las de una ola (`foamCrest`). O verdin (`veins.pattern: 'patina'`, T-092: el cobre viejo de Nimda):
 * manchas que se juntan y chorrean hacia abajo (`verdigris`). O el borde corrido (`veins.pattern: 'offset'`, T-121: el papel carbon de Slammer): una
 * orilla clara arriba a la izquierda de cada pieza, como una copia mal calcada (`offsetEdge`). O relampagos (`veins.pattern: 'bolts'`, T-121): rayos finos
 * en zigzag, de arriba abajo (`lightningBolt`).
 *
 * Contiene el tinte de cada brote que recluta (`VARIANT_TINTS`), las propuestas de cada brote (`TROOP_TINTS`,
 * `tintsFor`: Sombra, Pizarra y Fotocopia para Morris; Marmol blanco, Piedra gris y Marmol rosado para Michelangelo,
 * T-053; Miel, Papel de sobre y Tinta para Melissa, T-063; Hierro, Oxido y Ceniza para Chernobyl, T-078; Granate, ya decidido,
 * para Code Red, T-087; Cobre viejo, Papel sepia y Tinta negra para Nimda, T-092; Papel carbon, Relampago y Tiza para Slammer, T-121), como se tine un pixel (`tintRgb`), las vetas
 * de marmol, las rayas, las planchas, la espuma y el verdin (`veins`, `marbleVein`, `beeStripe`, `ironPlate`, `foamCrest`,
 * `verdigris`, `tintRgbAt`, en unidades de arte para que no cambien con el nivel grafico) y la clave de la textura tenida (`variantKey`). La textura la pinta
 * `variantTexture` de `textures.ts` la primera vez que se pide, a partir de la de siempre.
 */
import type { OutbreakId } from '../core/outbreaks';

export type Rgb = readonly [number, number, number];

export interface TroopTint {
  readonly id: string;
  /** El brote que recluta para el que se propone (cada brote tiene sus propuestas en la galería). */
  readonly recruiter: OutbreakId;
  /** Letra y nombre en la galería de propuestas (`/proposals/variantes.html`). */
  readonly letter: string;
  readonly name: string;
  readonly idea: string;
  /**
   * Rampa de color por luz: el color de las sombras, el de los tonos medios y el de las luces. Cada píxel toma el de su luz
   * (mezclando los dos más cercanos).
   */
  readonly ramp: readonly [string, string, string];
  /** Cuánto del color de la rampa se pone (0, nada; 1, todo) en un píxel con todo el color. */
  readonly strength: number;
  /** Luz que se le quita (negativo) o se le da (positivo) a lo que tiene color, de -1 a 1: oscurece o aclara la tropa entera. */
  readonly light: number;
  /** Vetas de mármol (T-053), rayas (T-063), planchas (T-078), espuma (T-087) o verdín (T-092), si las lleva: su color y cuánto se ven (0 a 1) en un píxel con todo el color. */
  readonly veins?: TintVeins;
}

/**
 * Dibujo que se pinta encima del tinte: vetas de mármol (`marbleVein`, el de siempre), rayas de abeja (`beeStripe`), planchas
 * de hierro con remaches (`ironPlate`), crestas de espuma (`foamCrest`), manchas de verdín (`verdigris`), el borde corrido de una copia
 * (`offsetEdge`) o relámpagos (`lightningBolt`).
 */
export type TintPattern = 'marble' | 'stripes' | 'plates' | 'foam' | 'patina' | 'offset' | 'bolts';

export interface TintVeins {
  readonly color: string;
  readonly strength: number;
  /** Sin decirlo, vetas de mármol. */
  readonly pattern?: TintPattern;
}

/**
 * Propuestas de tinte de cada brote que recluta, en `/proposals/variantes.html`, tres por brote (letras A, B y C).
 *
 * Las de Morris (T-041, MT-01). Tienen que distinguir de su original a las once tropas que vuelven, que entre todas ya usan
 * casi todos los colores (morado, rosa, aguamarina, amarillo, rojo, naranja y turquesa); el azul se confunde con el frenado
 * y el verde, con las plantas y el césped. Por eso no basta con cambiar el tono: un tinte de un solo color (se probó un ámbar
 * de terminal) deja igual a la tropa que ya era de ese color, el Lurker. Las tres cambian la luz o el color entero.
 *
 * Las de Michelangelo (T-053, B5-02): que se lean como mármol, el de la estatua, y que no se confundan con Sombra, el tinte
 * de Morris (oscuro). Las tres cambian el color entero por el de una piedra, con sus vetas.
 *
 * Las de Melissa (T-063, B6-02): la abeja cartera. Vuelven la familia del correo (los Copycat, el Minstrel y el Skipper), y el
 * Copycat escupidor ya es amarillo: un ámbar sin más lo dejaría igual. Por eso la miel oscurece y lleva rayas, que es lo que
 * se lee como abeja. Ninguna puede parecerse al mármol de Michelangelo ni a la Sombra de Morris.
 *
 * Las de Chernobyl (T-078, B7-02): el Fundidor, con metal, escoria y fragua. Vuelven los tres Copycat y el Skipper (B7-01).
 * Ninguna en naranja o rojo vivo, que son del quemado, ni en azul de hielo, que es del frenado. Un gris oscuro sin más se
 * confunde con la Sombra de Morris (se midió: el Copycat quedaba a 39 de ella, y el test pide 70), así que el Hierro es acero
 * de tono medio y lleva planchas con remaches, que es lo que se lee como hierro.
 *
 * La de Code Red (T-087, CR-04) es una sola, porque Carmine la decidió sin galería: granate vino con cresta clara, como espuma.
 * El rojo del nombre no vale, que es del quemado: es un vino oscuro y tirando a morado, y la espuma, lo que se lee de lejos.
 *
 * Las de Nimda (T-092, NI-04): el de las Mil Puertas. Vuelven las doce tropas, así que ninguna puede dejar igual a nadie. El
 * cobre, más rosado que el de verdad: naranja se confundía con la Miel de Melissa y con el quemado. Su verdín es un azul verdoso
 * apagado, lejos del verde neón de los virus (`keepNeon`) y del de las plantas.
 *
 * Las de Slammer (T-121, SM-10): el que se copiaba más rápido que ninguno. Vuelven el gusano, el acorazado, el Copycat, el Skipper y el Brick. El
 * azul del papel carbón es hondo y fuerte, para que no sea el celeste del frenado ni el gris del Hierro de Chernobyl.
 */
export const TROOP_TINTS = [
  {
    id: 'shadow',
    recruiter: 'morris',
    letter: 'A',
    name: 'Sombra',
    idea: 'Cada tropa conserva sus colores, pero más hondos y oscuros, como un equipo que se queda sin recursos. Se reconoce cada una y el aura de nivel brilla más que nunca detrás.',
    ramp: ['#120a1c', '#4a3a5c', '#d8cce6'],
    strength: 0.3,
    light: -0.16,
  },
  {
    id: 'slate',
    recruiter: 'morris',
    letter: 'B',
    name: 'Pizarra',
    idea: 'Gris de máquina con un recuerdo de su color y las luces de virus en verde: chatarra de ordenador. Ninguna original es gris, así que todas cambian igual de bien.',
    ramp: ['#1b2230', '#6f7d93', '#eef2f8'],
    strength: 0.7,
    light: -0.08,
  },
  {
    id: 'photocopy',
    recruiter: 'morris',
    letter: 'C',
    name: 'Fotocopia',
    idea: 'Morris se copiaba sin parar: sus tropas son copias de copias, pálidas como una fotocopia gastada. Ojo: se pueden confundir con las copias de los Copycat.',
    ramp: ['#3b3530', '#b3a690', '#fffaf0'],
    strength: 0.62,
    light: 0.12,
  },
  {
    id: 'marble',
    recruiter: 'michelangelo',
    letter: 'A',
    name: 'Mármol blanco',
    idea: 'El mármol de Carrara de la estatua: blanco roto con vetas grises. Las tropas parecen esculpidas por ella. Es lo contrario de Sombra, así que no hay forma de confundirlas con las de Morris.',
    ramp: ['#3b3631', '#cbc5ba', '#fdfbf7'],
    strength: 0.9,
    light: 0.04,
    veins: { color: '#6f6a64', strength: 0.75 },
  },
  {
    id: 'stone',
    recruiter: 'michelangelo',
    letter: 'B',
    name: 'Piedra gris',
    idea: 'Piedra sin pulir, como un bloque antes de tallarlo. Sobria y con poco brillo; se parece algo a Pizarra, la propuesta de Morris que no se eligió.',
    ramp: ['#2c2a27', '#8a847a', '#e0dbd0'],
    strength: 0.78,
    light: -0.02,
    veins: { color: '#3d3a36', strength: 0.5 },
  },
  {
    id: 'roseMarble',
    recruiter: 'michelangelo',
    letter: 'C',
    name: 'Mármol rosado',
    idea: 'Mármol rosa con vetas granate: más cálido y más alegre, y se distingue mejor del suelo gris de la placa. Pero el Skipper y el escupidor ya son rosas, y cambian menos.',
    ramp: ['#4f2e2e', '#d8a39a', '#fff0ea'],
    strength: 0.86,
    light: 0.03,
    veins: { color: '#8c4f4c', strength: 0.7 },
  },
  {
    id: 'honey',
    recruiter: 'melissa',
    letter: 'A',
    name: 'Miel',
    idea: 'Ámbar de miel con rayas oscuras, como la abeja cartera. Las rayas son lo que se lee de lejos: sin ellas, el Copycat escupidor, que ya es amarillo, apenas cambiaría. Ojo con el quemado, que es naranja: las rayas lo separan.',
    ramp: ['#2a1402', '#c9800f', '#ffe7a3'],
    strength: 0.92,
    light: -0.1,
    veins: { color: '#2b1806', strength: 0.82, pattern: 'stripes' },
  },
  {
    id: 'envelope',
    recruiter: 'melissa',
    letter: 'B',
    name: 'Papel de sobre',
    idea: 'El papel de estraza de un sobre, marrón claro y mate, con las líneas de la dirección. Se lee como correo, pero es apagado y claro, y de lejos se confunde con el Mármol blanco de Michelangelo.',
    ramp: ['#33261a', '#b39270', '#f6ead6'],
    strength: 0.85,
    light: 0,
    veins: { color: '#7a3b2a', strength: 0.5, pattern: 'stripes' },
  },
  {
    id: 'ink',
    recruiter: 'melissa',
    letter: 'C',
    name: 'Tinta',
    idea: 'Tinta de pluma, azul violeta y oscura, como la dirección escrita en un sobre. Es la que más cambia a todas, pero se confunde con la Sombra de Morris y el azul se acerca al frenado.',
    ramp: ['#0d0b2a', '#3f3a9c', '#c9c6ff'],
    strength: 0.8,
    light: -0.12,
  },
  {
    id: 'iron',
    recruiter: 'chernobyl',
    letter: 'A',
    name: 'Hierro',
    idea: 'Acero de fragua, gris azulado, con planchas y remaches: tropas forjadas por el Fundidor, de la misma chapa que el escudo del Brick. Las planchas son lo que se lee de lejos. Más claro que un hierro de verdad, porque un gris oscuro se confundía con la Sombra de Morris; ojo con el frenado, que también es azul.',
    ramp: ['#151c28', '#62789a', '#e6edf6'],
    strength: 0.95,
    light: 0,
    veins: { color: '#1c2430', strength: 0.62, pattern: 'plates' },
  },
  {
    id: 'rust',
    recruiter: 'chernobyl',
    letter: 'B',
    name: 'Óxido',
    idea: 'Hierro viejo y oxidado, marrón rojizo y mate: chatarra que el Fundidor no ha vuelto a fundir. Es la más cálida y se distingue bien del suelo gris de la placa, pero se acerca al naranja del quemado y, en el Copycat escupidor, a la Sombra de Morris.',
    ramp: ['#220e07', '#7e3b22', '#dca084'],
    strength: 0.88,
    light: -0.1,
  },
  {
    id: 'ash',
    recruiter: 'chernobyl',
    letter: 'C',
    name: 'Ceniza',
    idea: 'El gris de la ceniza y la escoria que deja la fragua, cálido y apagado. Cambia mucho a todas, pero es la más sosa y, de lejos, se confunde con el Mármol blanco de Michelangelo.',
    ramp: ['#282523', '#8c8782', '#dfdbd5'],
    strength: 0.88,
    light: -0.02,
  },
  {
    id: 'garnet',
    recruiter: 'codeRed',
    letter: 'A',
    name: 'Granate',
    idea: 'Granate vino, oscuro y tirando a morado, con crestas claras de espuma: la marea roja. Las crestas son lo que se lee de lejos y lo que lo separa del quemado, que es naranja, y de la Sombra de Morris.',
    ramp: ['#22060f', '#7c2245', '#f3d6d9'],
    strength: 0.95,
    light: -0.18,
    veins: { color: '#f6dfe0', strength: 0.78, pattern: 'foam' },
  },
  {
    id: 'copper',
    recruiter: 'nimda',
    letter: 'A',
    name: 'Cobre viejo',
    idea: 'El cobre de un picaporte antiguo, gastado y con manchas de verdín: las tropas del que abre todas las puertas. El verdín es lo que se lee de lejos y lo que lo separa de la Miel, del Granate y del quemado. Es apagado a propósito, para que no se confunda con el verde neón de los virus.',
    ramp: ['#21100f', '#a9635c', '#f7d9cf'],
    strength: 0.94,
    light: -0.06,
    veins: { color: '#6fae9f', strength: 0.85, pattern: 'patina' },
  },
  {
    id: 'sepia',
    recruiter: 'nimda',
    letter: 'B',
    name: 'Papel sepia',
    idea: 'El papel viejo de los archivos de la torre, tostado y mate. Es una pista de la cinemática, donde todo está impreso, pero es la más sosa y se acerca al Mármol blanco de Michelangelo.',
    ramp: ['#3a2814', '#b08d5a', '#f3e2bd'],
    strength: 0.94,
    light: -0.04,
  },
  {
    id: 'blackInk',
    recruiter: 'nimda',
    letter: 'C',
    name: 'Tinta negra',
    idea: 'Tinta de imprenta, casi negra y con brillo morado. Es la que más cambia a todas y se ve muy bien sobre el césped, pero a oscuras se pierde el dibujo de cada una, cuesta más distinguirlas entre ellas y recuerda a la Sombra de Morris.',
    ramp: ['#07050d', '#1f1830', '#b79cf0'],
    strength: 0.96,
    light: -0.2,
  },
  {
    id: 'carbon',
    recruiter: 'slammer',
    letter: 'A',
    name: 'Papel carbón',
    idea: 'El azul del papel de calco, con el borde corrido: cada pieza lleva una orilla de papel claro, como una copia mal calcada. Cuenta lo que son, copias hechas con prisa. Ojo con el frenado, que también es azul: el suyo es celeste y claro, y este, hondo y fuerte.',
    ramp: ['#08103a', '#2440c0', '#a8bcff'],
    strength: 0.96,
    light: -0.12,
    veins: { color: '#eef0ff', strength: 0.85, pattern: 'offset' },
  },
  {
    id: 'lightning',
    recruiter: 'slammer',
    letter: 'B',
    name: 'Relámpago',
    idea: 'Amarillo pálido con rayos morados en zigzag: el más rápido de todos. Es la más alegre y la que más se ve de lejos, pero no cuenta que son copias, y el amarillo ya es el de las semillas y la Miel de Melissa.',
    ramp: ['#524609', '#ecdb58', '#fffbc6'],
    strength: 0.95,
    light: 0.06,
    veins: { color: '#5a3fa0', strength: 0.85, pattern: 'bolts' },
  },
  {
    id: 'chalk',
    recruiter: 'slammer',
    letter: 'C',
    name: 'Tiza',
    idea: 'Blanco azulado y mate, como un dibujo de tiza hecho deprisa. Cambia a todas, pero es la más sosa: de lejos se confunde con el Mármol blanco de Michelangelo, y con una tropa frenada por el hielo.',
    ramp: ['#1e3058', '#8fb0e0', '#e6f0ff'],
    strength: 0.9,
    light: 0,
  },
] as const satisfies readonly TroopTint[];

export type TroopTintId = (typeof TROOP_TINTS)[number]['id'];

/** El tinte de cada brote que recluta tropas (`OutbreakScript.recruits`). Un test vigila que ninguno se quede sin él. */
export const VARIANT_TINTS: Partial<Record<OutbreakId, TroopTintId>> = {
  // MT-01: propuesta recomendada hasta que Carmine elija en `/proposals/variantes.html`.
  morris: 'shadow',
  // B5-02: elegido por Carmine el 9 dic 2026 en `/proposals/variantes.html`.
  michelangelo: 'marble',
  // B6-02: elegido por Carmine el 13 dic 2026 (A, Miel), comprobado en `/proposals/variantes.html`.
  melissa: 'honey',
  // B7-02: elegido por Carmine el 16 dic 2026 (A, Hierro), comprobado en `/proposals/variantes.html`.
  chernobyl: 'iron',
  // CR-04: decidido por Carmine el 23 dic 2026, granate vino con cresta clara.
  codeRed: 'garnet',
  // NI-04: elegido por Carmine el 23 dic 2026 (C, Tinta negra) en `/proposals/variantes.html`.
  nimda: 'blackInk',
  // SM-10: elegido por Carmine el 31 dic 2026 (A, Papel carbón) en `/proposals/variantes.html`.
  slammer: 'carbon',
};

/** Las propuestas de tinte para el brote `recruiter`, en orden (A, B, C). */
export function tintsFor(recruiter: OutbreakId): readonly TroopTint[] {
  return (TROOP_TINTS as readonly TroopTint[]).filter((tint) => tint.recruiter === recruiter);
}

export function tintById(id: TroopTintId): TroopTint {
  return TROOP_TINTS.find((tint) => tint.id === id) as TroopTint;
}

/** El tinte de las tropas reclutadas por `outbreak`, o null si no recluta. */
export function variantTint(outbreak: OutbreakId): TroopTint | null {
  const id = VARIANT_TINTS[outbreak];
  return id ? tintById(id) : null;
}

/** Clave de la textura `key` teñida con la variante del brote `variant`. */
export function variantKey(key: string, variant: OutbreakId): string {
  return `${key}@${variant}`;
}

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Tono (0 a 360), saturacion y luz (0 a 1). */
export function rgbToHsl([r, g, b]: Rgb): readonly [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, s, l];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Color de la rampa a la luz `l` (0 a 1): sombras en 0, tonos medios en 0,5 y luces en 1. */
export function rampAt(ramp: readonly [Rgb, Rgb, Rgb], l: number): Rgb {
  const t = clamp01(l) * 2;
  const [from, to, k] = t <= 1 ? [ramp[0], ramp[1], t] : [ramp[1], ramp[2], t - 1];
  return [mix(from[0], to[0], k), mix(from[1], to[1], k), mix(from[2], to[2], k)];
}

/** Las luces verde neón de los virus (`#39ff88` y sus brillos): muy saturadas y en ese tono. No se tiñen. */
export function keepNeon(h: number, s: number, l: number): boolean {
  return h >= 128 && h <= 162 && s >= 0.8 && l >= 0.45;
}

/** Un tinte listo para teñir muchos píxeles: la rampa ya en números. */
export interface PreparedTint {
  readonly ramp: readonly [Rgb, Rgb, Rgb];
  readonly strength: number;
  readonly light: number;
  readonly veins: { readonly color: Rgb; readonly strength: number; readonly pattern: TintPattern } | null;
}

export function prepareTint(tint: TroopTint): PreparedTint {
  return {
    ramp: tint.ramp.map(hexToRgb) as unknown as [Rgb, Rgb, Rgb],
    strength: tint.strength,
    light: tint.light,
    veins: tint.veins ? { color: hexToRgb(tint.veins.color), strength: tint.veins.strength, pattern: tint.veins.pattern ?? 'marble' } : null,
  };
}

/** Ruido de valor en [0, 1) de un punto de la rejilla: un número fijo para cada (x, y). */
function lattice(x: number, y: number): number {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Ruido suave en [0, 1): el de la rejilla, interpolado entre sus cuatro esquinas. */
function smoothNoise(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const top = mix(lattice(x0, y0), lattice(x0 + 1, y0), u);
  const bottom = mix(lattice(x0, y0 + 1), lattice(x0 + 1, y0 + 1), u);
  return mix(top, bottom, v);
}

/** Medidas de las vetas, en unidades de arte (las de `artInv()`): su inclinacion, su separacion y lo que serpentean. */
const VEIN = { slopeX: 0.045, slopeY: 0.075, wobble: 2.6, noiseScale: 0.05, width: 0.15 } as const;

/**
 * Cuánta veta de mármol hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-053). Líneas finas,
 * inclinadas y que serpentean, como las del mármol: siempre las mismas en el mismo punto, así que una tropa tiene sus vetas
 * fijas y no bailan al andar.
 */
export function marbleVein(x: number, y: number): number {
  const turbulence = smoothNoise(x * VEIN.noiseScale, y * VEIN.noiseScale) + 0.5 * smoothNoise(x * VEIN.noiseScale * 2.3, y * VEIN.noiseScale * 2.3);
  const phase = x * VEIN.slopeX + y * VEIN.slopeY + turbulence * VEIN.wobble;
  // Distancia a la línea más cercana (en 0 la veta, en 0,5 lo más lejos), y de ahí una línea fina de bordes suaves.
  const d = Math.abs(phase - Math.round(phase));
  return clamp01(1 - d / VEIN.width) ** 2;
}

/** Medidas de las rayas, en unidades de arte: cada cuanto se repiten, que parte es raya y lo suave de su borde. */
const STRIPE = { period: 22, dark: 0.38, edge: 0.08 } as const;

/**
 * Cuánta raya hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-063): bandas horizontales anchas, como
 * las de una abeja, de borde suave. Solo dependen de la altura: siempre las mismas en el mismo punto.
 */
export function beeStripe(_x: number, y: number): number {
  const t = (((y / STRIPE.period) % 1) + 1) % 1;
  // Distancia al borde de la raya (dentro, positiva), y de ahí un borde suave.
  const inside = t <= STRIPE.dark ? Math.min(t, STRIPE.dark - t) : -Math.min(t - STRIPE.dark, 1 - t);
  return clamp01(0.5 + inside / STRIPE.edge);
}

/**
 * Medidas de las planchas, en unidades de arte: alto y ancho de cada una, grosor de la junta, lo suave de su borde, radio del
 * remache y a cuánto de la junta va.
 */
const PLATE = { height: 17, width: 25, seam: 1, edge: 0.7, rivet: 1.25, inset: 3.6 } as const;

/**
 * Cuánta junta o remache hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-078): planchas de chapa
 * puestas al tresbolillo, como los ladrillos, con una junta fina entre ellas y un remache a cada lado de cada junta vertical,
 * a media altura. Siempre lo mismo en el mismo punto: las planchas no bailan al andar.
 */
export function ironPlate(x: number, y: number): number {
  const row = Math.floor(y / PLATE.height);
  const ty = y - row * PLATE.height;
  // Una fila de cada dos va media plancha corrida.
  const shift = (((row % 2) + 2) % 2) * (PLATE.width / 2);
  const px = x + shift;
  const tx = px - Math.floor(px / PLATE.width) * PLATE.width;
  const toSeam = Math.min(ty, PLATE.height - ty, tx, PLATE.width - tx);
  const seam = clamp01(1 - (toSeam - PLATE.seam / 2) / PLATE.edge);
  const midY = ty - PLATE.height / 2;
  const toRivet = Math.min(Math.hypot(tx - PLATE.inset, midY), Math.hypot(tx - (PLATE.width - PLATE.inset), midY));
  const rivet = clamp01(1 - (toRivet - PLATE.rivet) / PLATE.edge);
  return Math.max(seam, rivet);
}

/**
 * Medidas de la espuma, en unidades de arte: cada cuánto se repite una cresta hacia abajo, lo que ondula (alto y ancho de cada
 * onda), su grosor, lo suave de su borde de arriba y lo que se deshace por debajo.
 */
const FOAM = { period: 25, height: 4, width: 15, crest: 2, edge: 0.8, fade: 5 } as const;

/**
 * Cuánta espuma hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-087): crestas claras en ondas, con el
 * borde de arriba limpio y deshaciéndose hacia abajo, como las de una ola. Una fila de cada dos va media onda corrida. Siempre
 * lo mismo en el mismo punto: la espuma no baila al andar.
 */
export function foamCrest(x: number, y: number): number {
  const row = Math.floor(y / FOAM.period);
  const shift = (((row % 2) + 2) % 2) * (FOAM.width / 2);
  // Lo que baja el borde de la cresta en este punto de la onda: 0 en lo alto y `height` donde se juntan dos.
  const dip = FOAM.height * (1 - Math.abs(Math.sin((Math.PI * (x + shift)) / FOAM.width)));
  const below = y - row * FOAM.period - FOAM.edge - dip;
  if (below < 0) return clamp01(1 + below / FOAM.edge);
  return below <= FOAM.crest ? 1 : 0.6 * clamp01(1 - (below - FOAM.crest) / FOAM.fade);
}

/** Medidas del verdín, en unidades de arte: lo ancha y lo alta que es una mancha, desde dónde hay y lo suave de su borde. */
const PATINA = { width: 11, height: 17, from: 0.56, edge: 0.1 } as const;

/**
 * Cuánto verdín hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-092): manchas sueltas de borde
 * irregular, más altas que anchas, como si chorrearan. Siempre lo mismo en el mismo punto: no bailan al andar.
 */
export function verdigris(x: number, y: number): number {
  const blot = 0.75 * smoothNoise(x / PATINA.width, y / PATINA.height) + 0.25 * smoothNoise((x * 3) / PATINA.width, (y * 2) / PATINA.height);
  return clamp01((blot - PATINA.from) / PATINA.edge);
}

/** Lo que se corre la copia (T-121), en unidades de arte: a la derecha y hacia abajo. La orilla clara queda al otro lado. */
const OFFSET = { x: 1.7, y: 2.1 } as const;

/**
 * ¿Está el píxel `p` en la orilla de su pieza (T-121)? Lo está si, lo que se corre la copia más arriba y a la izquierda, ya no hay pieza. Es el
 * único dibujo que mira la forma: los demás solo miran dónde cae el punto. `data`, los píxeles RGBA de un lienzo de `width` de ancho.
 */
export function offsetEdge(data: Uint8ClampedArray, width: number, p: number, scale: number): number {
  const x = (p % width) - Math.round(OFFSET.x * scale);
  const y = Math.floor(p / width) - Math.round(OFFSET.y * scale);
  if (x < 0 || y < 0) return 1;
  return 1 - data[(y * width + x) * 4 + 3] / 255;
}

/** Medidas de los relámpagos, en unidades de arte: cada cuánto baja uno, lo que mide cada tramo, lo que se va a los lados, su grosor y lo suave de su borde. */
const BOLT = { gap: 26, leg: 9, sway: 4.5, width: 1.1, edge: 0.7 } as const;

/**
 * Cuánto relámpago hay en el punto (x, y) de una textura, en unidades de arte, de 0 a 1 (T-121): rayos en zigzag de arriba abajo, uno junto a
 * otro. Siempre lo mismo en el mismo punto: no bailan al andar.
 */
export function lightningBolt(x: number, y: number): number {
  // Diente de sierra: a la derecha despacio y de vuelta de golpe, como un rayo de tebeo.
  const t = (((y / BOLT.leg) % 1) + 1) % 1;
  const centre = BOLT.sway * (t < 0.7 ? t / 0.7 : (1 - t) / 0.3);
  const shifted = x - centre;
  const toBolt = Math.abs(shifted - Math.round(shifted / BOLT.gap) * BOLT.gap);
  return clamp01(1 - (toBolt - BOLT.width) / BOLT.edge);
}

/** Cuánto dibujo hay en (x, y) según el patrón del tinte. `edge`, lo que tiene de orilla, para el que mira la forma. */
function patternAt(pattern: TintPattern, x: number, y: number, edge: number): number {
  if (pattern === 'offset') return edge;
  if (pattern === 'bolts') return lightningBolt(x, y);
  if (pattern === 'stripes') return beeStripe(x, y);
  if (pattern === 'plates') return ironPlate(x, y);
  if (pattern === 'foam') return foamCrest(x, y);
  if (pattern === 'patina') return verdigris(x, y);
  return marbleVein(x, y);
}

/**
 * Un píxel teñido con su dibujo (T-053, T-063, T-078, T-087, T-092, T-121): el tinte (`tintRgb`) y, encima, la veta, la raya, la junta, la espuma, el verdín, el rayo
 * o la orilla (`edge`, de 0 a 1) del punto, solo sobre lo que tenía color.
 */
export function tintRgbAt(rgb: Rgb, tint: PreparedTint, x: number, y: number, edge = 0): Rgb {
  const tinted = tintRgb(rgb, tint);
  if (!tint.veins) return tinted;
  const amount = patternAt(tint.veins.pattern, x, y, edge);
  const k = tint.veins.strength * colourAmount(rgb) * amount;
  if (k <= 0) return tinted;
  const [vr, vg, vb] = tint.veins.color;
  return [Math.round(mix(tinted[0], vr, k)), Math.round(mix(tinted[1], vg, k)), Math.round(mix(tinted[2], vb, k))];
}

/**
 * Un píxel teñido. Conserva la luz (movida por `light`, más cuanto más color tiene) y pone el color de la rampa a esa luz,
 * en la parte que dice `strength` por lo que tenía de color: lo gris se queda casi igual.
 */
/**
 * Cuánto se tiñe un píxel, de 0 a 1: lo que tiene de color (su croma: del canal más alto al más bajo), suavizado. El acero y
 * los blancos casi puros (poco color) apenas cambian, y lo gris y las luces de virus, nada. La saturación no sirve para
 * esto: un blanco roto la tiene alta.
 */
export function colourAmount(rgb: Rgb): number {
  const [h, s, l] = rgbToHsl(rgb);
  if (s === 0 || keepNeon(h, s, l)) return 0;
  const chroma = (Math.max(...rgb) - Math.min(...rgb)) / 255;
  return clamp01((chroma - 0.06) / 0.3);
}

export function tintRgb(rgb: Rgb, tint: PreparedTint): Rgb {
  const [h, s, l] = rgbToHsl(rgb);
  if (s === 0 || keepNeon(h, s, l)) return rgb;
  const colour = colourAmount(rgb);
  const lit = clamp01(l + tint.light * colour * (tint.light < 0 ? l : 1 - l) * 2);
  const ramp = rampAt(tint.ramp, lit);
  // Sin rampa entera, la luz nueva sobre el color de siempre: el original algo mas oscuro o mas claro.
  const scale = l > 0 ? lit / l : 1;
  const shaded: Rgb = [rgb[0] * scale, rgb[1] * scale, rgb[2] * scale];
  const k = tint.strength * colour;
  return [
    Math.round(clamp255(mix(shaded[0], ramp[0], k))),
    Math.round(clamp255(mix(shaded[1], ramp[1], k))),
    Math.round(clamp255(mix(shaded[2], ramp[2], k))),
  ];
}

const clamp255 = (v: number) => Math.min(255, Math.max(0, v));

/**
 * Tiñe en su sitio los píxeles RGBA de un lienzo (`ImageData.data`) de `width` píxeles de ancho, pintado a `scale` píxeles
 * por unidad de arte (así las vetas miden lo mismo en todos los niveles gráficos). La transparencia no cambia.
 */
export function tintPixels(data: Uint8ClampedArray, tint: TroopTint, width = 1, scale = 1): void {
  const prepared = prepareTint(tint);
  const w = Math.max(1, Math.round(width));
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const p = i / 4;
    const edge = prepared.veins?.pattern === 'offset' ? offsetEdge(data, w, p, scale) : 0;
    const [r, g, b] = tintRgbAt([data[i], data[i + 1], data[i + 2]], prepared, (p % w) / scale, Math.floor(p / w) / scale, edge);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}
