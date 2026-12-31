import { describe, expect, it } from 'vitest';
import { recruitingOutbreaks } from '../core/variants';
import {
  TROOP_TINTS,
  VARIANT_TINTS,
  colourAmount,
  hexToRgb,
  keepNeon,
  beeStripe,
  foamCrest,
  ironPlate,
  lightningBolt,
  marbleVein,
  offsetEdge,
  prepareTint,
  rgbToHsl,
  tintPixels,
  tintRgb,
  tintRgbAt,
  tintsFor,
  variantKey,
  variantTint,
  verdigris,
  type Rgb,
  type TroopTint,
} from './troopTint';

/**
 * Variante de color de las tropas reutilizadas (T-041): cada brote que recluta tiene su tinte, que cambia el color de las
 * once tropas que vuelven sin tocar su luz, sus blancos ni sus luces de virus.
 */

/** El color de cuerpo de cada tropa que vuelve: el tono medio de su paleta (`docs/guias/graficos/plantas.md`, seccion 10b). */
const BODIES: Record<string, string> = {
  worm: '#b48cff',
  spitter: '#ff8cc6',
  copycat: '#5fdcc4',
  copycatSpitter: '#ffd84a',
  minstrel: '#ff6b66',
  lurker: '#ff9b4e',
  lurkerSpitter: '#3fd2c4',
  skipper: '#ff8cc8',
};

const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lightness = (rgb: Rgb) => rgbToHsl(rgb)[2];

describe('tinte de las tropas reclutadas (T-041, MT-01)', () => {
  it('cada brote que recluta tiene su tinte', () => {
    for (const outbreak of recruitingOutbreaks()) expect(variantTint(outbreak), outbreak).not.toBeNull();
    expect(Object.keys(VARIANT_TINTS).sort()).toEqual([...recruitingOutbreaks()].sort());
  });

  it('las propuestas tienen nombres distintos, y cada brote que recluta, las suyas: A, B y C (Code Red, una sola: ya estaba decidida, CR-04)', () => {
    expect(new Set(TROOP_TINTS.map((t) => t.id)).size).toBe(TROOP_TINTS.length);
    for (const outbreak of recruitingOutbreaks()) expect(tintsFor(outbreak).map((t) => t.letter), outbreak).toEqual(outbreak === 'codeRed' ? ['A'] : ['A', 'B', 'C']);
    expect(tintsFor('morris').map((t) => t.id)).toEqual(['shadow', 'slate', 'photocopy']);
    expect(tintsFor('michelangelo').map((t) => t.id)).toEqual(['marble', 'stone', 'roseMarble']);
    expect(tintsFor('melissa').map((t) => t.id)).toEqual(['honey', 'envelope', 'ink']);
    expect(tintsFor('chernobyl').map((t) => t.id)).toEqual(['iron', 'rust', 'ash']);
    expect(tintsFor('codeRed').map((t) => t.id)).toEqual(['garnet']);
    expect(tintsFor('nimda').map((t) => t.id)).toEqual(['copper', 'sepia', 'blackInk']);
    expect(tintsFor('slammer').map((t) => t.id)).toEqual(['carbon', 'lightning', 'chalk']);
  });

  it('el tinte de cada brote es una de sus propuestas', () => {
    for (const outbreak of recruitingOutbreaks()) expect(tintsFor(outbreak).map((t) => t.id), outbreak).toContain(VARIANT_TINTS[outbreak]);
  });

  it('las tropas de Michelangelo no se confunden con las de Morris (B5-02): cada cuerpo queda lejos del de Sombra', () => {
    const morris = prepareTint(variantTint('morris') as TroopTint);
    for (const tint of tintsFor('michelangelo')) {
      const prepared = prepareTint(tint);
      for (const [kind, hex] of Object.entries(BODIES)) {
        const body = hexToRgb(hex);
        expect(distance(tintRgb(body, prepared), tintRgb(body, morris)), `${tint.id} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('las tropas de Melissa (B6-02, Miel) no se confunden con las de Morris ni con las de Michelangelo', () => {
    const honey = prepareTint(variantTint('melissa') as TroopTint);
    expect(variantTint('melissa')?.id).toBe('honey');
    for (const other of ['morris', 'michelangelo'] as const) {
      const tint = prepareTint(variantTint(other) as TroopTint);
      for (const [kind, hex] of Object.entries(BODIES)) {
        const body = hexToRgb(hex);
        expect(distance(tintRgb(body, honey), tintRgb(body, tint)), `${other} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('las tropas de Chernobyl (B7-02) no se confunden con las de Morris, las de Michelangelo ni las de Melissa', () => {
    const chernobyl = prepareTint(variantTint('chernobyl') as TroopTint);
    expect(variantTint('chernobyl')?.id).toBe('iron');
    for (const other of ['morris', 'michelangelo', 'melissa'] as const) {
      const tint = prepareTint(variantTint(other) as TroopTint);
      for (const [kind, hex] of Object.entries(BODIES)) {
        const body = hexToRgb(hex);
        expect(distance(tintRgb(body, chernobyl), tintRgb(body, tint)), `${other} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('el tinte de Chernobyl no es naranja ni rojo vivo, que son del quemado (B7-02)', () => {
    const chernobyl = prepareTint(variantTint('chernobyl') as TroopTint);
    for (const [kind, hex] of Object.entries(BODIES)) {
      const [h, s] = rgbToHsl(tintRgb(hexToRgb(hex), chernobyl));
      const warm = h < 45 || h > 340;
      expect(warm && s > 0.5, kind).toBe(false);
    }
  });

  it('las tropas de Code Red (CR-04) no se confunden con las de Melissa, Michelangelo ni Chernobyl, ni su gusano con el de Morris', () => {
    const garnet = prepareTint(variantTint('codeRed') as TroopTint);
    for (const other of ['morris', 'michelangelo', 'melissa', 'chernobyl'] as const) {
      const tint = prepareTint(variantTint(other) as TroopTint);
      for (const [kind, hex] of Object.entries(BODIES)) {
        // Con la Sombra de Morris, que conserva algo del color, se mide el gusano, que es lo que reclutan los dos.
        if (other === 'morris' && kind !== 'worm') continue;
        const body = hexToRgb(hex);
        expect(distance(tintRgb(body, garnet), tintRgb(body, tint)), `${other} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('el granate es un vino oscuro: ni naranja ni rojo vivo, que son del quemado (CR-04)', () => {
    const garnet = prepareTint(variantTint('codeRed') as TroopTint);
    const [h, , l] = rgbToHsl(tintRgb(hexToRgb(BODIES.worm), garnet));
    expect(h).toBeGreaterThan(320);
    expect(h).toBeLessThan(345);
    expect(l).toBeLessThan(0.4);
  });

  it('las tropas de Nimda (NI-04) no se confunden con las de Michelangelo, Melissa, Chernobyl ni Code Red, ni su gusano con el de Morris', () => {
    const ink = prepareTint(variantTint('nimda') as TroopTint);
    expect(variantTint('nimda')?.id).toBe('blackInk');
    for (const other of ['morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed'] as const) {
      const tint = prepareTint(variantTint(other) as TroopTint);
      for (const [kind, hex] of Object.entries(BODIES)) {
        // La Sombra de Morris conserva algo del color de cada tropa: se mide el gusano, como con Code Red.
        if (other === 'morris' && kind !== 'worm') continue;
        const body = hexToRgb(hex);
        expect(distance(tintRgb(body, ink), tintRgb(body, tint)), `${other} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('la tinta es casi negra y tira a morado, no al azul del frenado (NI-04)', () => {
    const ink = prepareTint(variantTint('nimda') as TroopTint);
    for (const [kind, hex] of Object.entries(BODIES)) {
      const [h, , l] = rgbToHsl(tintRgb(hexToRgb(hex), ink));
      expect(l, kind).toBeLessThan(0.2);
      expect(h, kind).toBeGreaterThan(235);
      expect(h, kind).toBeLessThan(290);
    }
  });

  it('las tropas de Slammer (SM-10) no se confunden con las de Michelangelo, Melissa, Chernobyl, Code Red ni Nimda, ni su gusano con el de Morris', () => {
    const slammer = prepareTint(variantTint('slammer') as TroopTint);
    for (const other of ['morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed', 'nimda'] as const) {
      const tint = prepareTint(variantTint(other) as TroopTint);
      for (const kind of ['worm', 'copycat', 'skipper']) {
        if (other === 'morris' && kind !== 'worm') continue;
        const body = hexToRgb(BODIES[kind]);
        expect(distance(tintRgb(body, slammer), tintRgb(body, tint)), `${other} ${kind}`).toBeGreaterThan(70);
      }
    }
  });

  it('el color de Slammer no es el celeste del frenado: ninguna de sus tropas se parece a la original frenada (SM-10)', () => {
    const slammer = prepareTint(variantTint('slammer') as TroopTint);
    // El frenado multiplica por este celeste (`setTint`).
    const chill = hexToRgb('#9fd0ff');
    for (const kind of ['worm', 'copycat', 'skipper']) {
      const body = hexToRgb(BODIES[kind]);
      const frozen: Rgb = [(body[0] * chill[0]) / 255, (body[1] * chill[1]) / 255, (body[2] * chill[2]) / 255];
      expect(distance(tintRgb(body, slammer), frozen), kind).toBeGreaterThan(70);
    }
  });

  it('el borde corrido (T-121) sale solo arriba y a la izquierda de cada pieza', () => {
    // Un cuadro de 10 x 10 en un lienzo de 20 x 20.
    const data = new Uint8ClampedArray(20 * 20 * 4);
    for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) data[(y * 20 + x) * 4 + 3] = 255;
    const edge = (x: number, y: number) => offsetEdge(data, 20, y * 20 + x, 1);
    expect([edge(5, 10), edge(10, 5), edge(5, 5)]).toEqual([1, 1, 1]);
    expect([edge(10, 10), edge(14, 10), edge(10, 14), edge(14, 14)]).toEqual([0, 0, 0, 0]);
    expect(offsetEdge(data, 20, 0, 1)).toBe(1);
  });

  it('el relampago (T-121) es fino y siempre el mismo', () => {
    const points = Array.from({ length: 60 * 60 }, (_, i) => lightningBolt(i % 60, Math.floor(i / 60)));
    const share = points.filter((amount) => amount > 0.5).length / points.length;
    expect(share).toBeGreaterThan(0.04);
    expect(share).toBeLessThan(0.2);
    expect(lightningBolt(12.5, 30)).toBe(lightningBolt(12.5, 30));
  });

  it('la textura teñida lleva la variante en su clave', () => {
    expect(variantKey('worm-head', 'morris')).toBe('worm-head@morris');
  });

  for (const tint of TROOP_TINTS as readonly TroopTint[]) {
    describe(`${tint.letter} · ${tint.name}`, () => {
      const prepared = prepareTint(tint);

      it('cada tropa que vuelve se distingue de la original (su color de cuerpo cambia a la vista)', () => {
        for (const [kind, hex] of Object.entries(BODIES)) {
          const before = hexToRgb(hex);
          expect(distance(before, tintRgb(before, prepared)), kind).toBeGreaterThan(55);
        }
      });

      it('conserva el volumen: lo claro sigue mas claro que lo oscuro', () => {
        // Cabeza del gusano: luz, tono medio y sombra (`WORM_PALETTES.worm.head`).
        const ramp = ['#ead6ff', '#b48cff', '#7a4cc8'].map(hexToRgb).map((rgb) => lightness(tintRgb(rgb, prepared)));
        expect(ramp[0]).toBeGreaterThan(ramp[1]);
        expect(ramp[1]).toBeGreaterThan(ramp[2]);
      });

      it('no toca los grises (blancos de los ojos, pupilas, acero) ni las luces verde neon', () => {
        for (const grey of ['#ffffff', '#000000', '#808080']) expect(tintRgb(hexToRgb(grey), prepared)).toEqual(hexToRgb(grey));
        expect(tintRgb(hexToRgb('#39ff88'), prepared)).toEqual(hexToRgb('#39ff88'));
        // El blanco casi puro de un ojo apenas cambia.
        expect(distance(hexToRgb('#fbf8f0'), tintRgb(hexToRgb('#fbf8f0'), prepared))).toBeLessThan(12);
      });
    });
  }

  describe('vetas de marmol (T-053)', () => {
    const marble = prepareTint(tintsFor('michelangelo')[0]);
    const points = Array.from({ length: 4000 }, (_, i) => [i % 80, Math.floor(i / 80)] as const);

    it('las de Michelangelo llevan vetas; las de Morris, no', () => {
      for (const tint of tintsFor('michelangelo')) expect(tint.veins, tint.id).toBeDefined();
      for (const tint of tintsFor('morris')) expect(tint.veins, tint.id).toBeUndefined();
    });

    it('son lineas finas: hay veta en una parte pequena de la textura, y en el mismo punto, siempre la misma', () => {
      const veined = points.filter(([x, y]) => marbleVein(x, y) > 0.5).length / points.length;
      expect(veined).toBeGreaterThan(0.02);
      expect(veined).toBeLessThan(0.25);
      for (const [x, y] of points.slice(0, 50)) expect(marbleVein(x, y)).toBe(marbleVein(x, y));
      for (const [x, y] of points) expect(marbleVein(x, y)).toBeGreaterThanOrEqual(0);
    });

    it('solo van sobre lo que tiene color: ni los ojos, ni el acero, ni las luces de virus', () => {
      const [x, y] = points.reduce((best, p) => (marbleVein(p[0], p[1]) > marbleVein(best[0], best[1]) ? p : best));
      for (const hex of ['#ffffff', '#000000', '#808080', '#39ff88']) expect(tintRgbAt(hexToRgb(hex), marble, x, y)).toEqual(hexToRgb(hex));
      expect(colourAmount(hexToRgb('#fbf8f0'))).toBeLessThan(0.05);
      // En una veta, el cuerpo del gusano se oscurece hacia el color de la veta.
      const body = hexToRgb('#b48cff');
      expect(lightness(tintRgbAt(body, marble, x, y))).toBeLessThan(lightness(tintRgb(body, marble)));
    });

    it('miden lo mismo en todos los niveles graficos: el lienzo se lee en unidades de arte', () => {
      const lane = (scale: number) => {
        const width = 40 * scale;
        const data = new Uint8ClampedArray(width * 4).fill(255);
        for (let i = 0; i < width; i++) data.set([180, 140, 255, 255], i * 4);
        tintPixels(data, tintsFor('michelangelo')[0], width, scale);
        return Array.from({ length: 40 }, (_, i) => data[i * scale * 4]);
      };
      expect(lane(2)).toEqual(lane(1));
    });
  });

  describe('rayas de abeja (T-063)', () => {
    const honey = prepareTint(tintsFor('melissa')[0]);
    const heights = Array.from({ length: 400 }, (_, i) => i / 4);

    it('la Miel lleva rayas; las de mármol siguen con sus vetas', () => {
      expect(honey.veins?.pattern).toBe('stripes');
      expect(prepareTint(tintsFor('michelangelo')[0]).veins?.pattern).toBe('marble');
    });

    it('son bandas horizontales anchas: un tercio largo de la altura, iguales en toda la fila', () => {
      const striped = heights.filter((y) => beeStripe(0, y) > 0.5).length / heights.length;
      expect(striped).toBeGreaterThan(0.3);
      expect(striped).toBeLessThan(0.45);
      for (const y of heights) expect(beeStripe(37, y)).toBe(beeStripe(0, y));
      // Sin saltos bruscos: de un cuarto de unidad al siguiente, como mucho media raya.
      for (let i = 1; i < heights.length; i++) expect(Math.abs(beeStripe(0, heights[i]) - beeStripe(0, heights[i - 1]))).toBeLessThanOrEqual(0.5);
    });

    it('oscurecen lo que tiene color y no tocan los ojos, el acero ni las luces de virus', () => {
      const y = heights.find((h) => beeStripe(0, h) === 1) as number;
      const body = hexToRgb('#ffd84a');
      expect(lightness(tintRgbAt(body, honey, 0, y))).toBeLessThan(lightness(tintRgb(body, honey)) - 0.2);
      for (const hex of ['#ffffff', '#000000', '#808080', '#39ff88']) expect(tintRgbAt(hexToRgb(hex), honey, 0, y)).toEqual(hexToRgb(hex));
    });
  });

  describe('planchas de hierro (T-078)', () => {
    const iron = prepareTint(tintsFor('chernobyl')[0]);
    const points = Array.from({ length: 6400 }, (_, i) => [(i % 80) / 2, Math.floor(i / 80) / 2] as const);

    it('el Hierro lleva planchas; el Oxido y la Ceniza, nada', () => {
      expect(iron.veins?.pattern).toBe('plates');
      expect(tintsFor('chernobyl')[1].veins).toBeUndefined();
      expect(tintsFor('chernobyl')[2].veins).toBeUndefined();
    });

    it('son juntas finas con remaches: poca parte de la textura, y en el mismo punto, siempre lo mismo', () => {
      const seamed = points.filter(([x, y]) => ironPlate(x, y) > 0.5).length / points.length;
      expect(seamed).toBeGreaterThan(0.05);
      expect(seamed).toBeLessThan(0.25);
      for (const [x, y] of points) {
        expect(ironPlate(x, y)).toBeGreaterThanOrEqual(0);
        expect(ironPlate(x, y)).toBeLessThanOrEqual(1);
      }
      for (const [x, y] of points.slice(0, 50)) expect(ironPlate(x, y)).toBe(ironPlate(x, y));
    });

    it('las filas van al tresbolillo: la junta vertical de una fila cae en medio de la plancha de la siguiente', () => {
      // Fila 0, junta vertical en x = 0; en la fila 1, ahí está el centro de una plancha.
      expect(ironPlate(0, 8.5)).toBe(1);
      expect(ironPlate(0, 17 + 8.5)).toBe(0);
      expect(ironPlate(12.5, 17 + 8.5)).toBe(1);
      // Lo mismo por debajo de 0: las texturas tienen su origen arriba, pero la regla no se rompe.
      expect(ironPlate(12.5, -8.5)).toBe(1);
    });

    it('oscurecen lo que tiene color y no tocan los ojos, el acero ni las luces de virus', () => {
      const body = hexToRgb('#5fdcc4');
      expect(lightness(tintRgbAt(body, iron, 0, 8.5))).toBeLessThan(lightness(tintRgb(body, iron)) - 0.15);
      expect(tintRgbAt(body, iron, 12.5, 8.5)).toEqual(tintRgb(body, iron));
      for (const hex of ['#ffffff', '#000000', '#808080', '#39ff88']) expect(tintRgbAt(hexToRgb(hex), iron, 0, 8.5)).toEqual(hexToRgb(hex));
    });
  });

  describe('espuma (T-087)', () => {
    const garnet = prepareTint(tintsFor('codeRed')[0]);
    const points = Array.from({ length: 10_000 }, (_, i) => [i % 100, Math.floor(i / 100)] as const);

    it('son crestas finas: poca parte de la textura, entre 0 y 1', () => {
      const values = points.map(([x, y]) => foamCrest(x, y));
      const crest = values.filter((v) => v > 0.6).length / values.length;
      expect(crest).toBeGreaterThan(0.05);
      expect(crest).toBeLessThan(0.25);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...values)).toBe(1);
    });

    it('aclaran lo que tiene color y no tocan los ojos, el acero ni las luces de virus', () => {
      const body = hexToRgb(BODIES.worm);
      const [x, y] = points.find(([px, py]) => foamCrest(px, py) === 1) as readonly [number, number];
      expect(lightness(tintRgbAt(body, garnet, x, y))).toBeGreaterThan(lightness(tintRgb(body, garnet)) + 0.3);
      for (const hex of ['#ffffff', '#000000', '#808080', '#39ff88']) expect(tintRgbAt(hexToRgb(hex), garnet, x, y)).toEqual(hexToRgb(hex));
    });
  });

  describe('verdin (T-092)', () => {
    const copper = prepareTint(tintsFor('nimda')[0]);
    const points = Array.from({ length: 10_000 }, (_, i) => [i % 100, Math.floor(i / 100)] as const);

    it('son manchas: entre una decima parte y un tercio de la textura, entre 0 y 1', () => {
      const values = points.map(([x, y]) => verdigris(x, y));
      const stained = values.filter((v) => v > 0.5).length / values.length;
      expect(stained).toBeGreaterThan(0.1);
      expect(stained).toBeLessThan(0.34);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...values)).toBe(1);
    });

    it('no se confunde con el verde neon de los virus: azulado y apagado', () => {
      const [h, s, l] = rgbToHsl(copper.veins?.color as Rgb);
      expect(keepNeon(h, s, l)).toBe(false);
      expect(h).toBeGreaterThan(160);
      expect(s).toBeLessThan(0.35);
    });

    it('mancha lo que tiene color y no toca los ojos, el acero ni las luces de virus', () => {
      const [x, y] = points.find(([px, py]) => verdigris(px, py) === 1) as readonly [number, number];
      const [h] = rgbToHsl(tintRgbAt(hexToRgb(BODIES.worm), copper, x, y));
      expect(h).toBeGreaterThan(140);
      for (const hex of ['#ffffff', '#000000', '#808080', '#39ff88']) expect(tintRgbAt(hexToRgb(hex), copper, x, y)).toEqual(hexToRgb(hex));
    });
  });

  it('reconoce las luces de virus y no otros verdes', () => {
    expect(keepNeon(...rgbToHsl(hexToRgb('#39ff88')))).toBe(true);
    expect(keepNeon(...rgbToHsl(hexToRgb('#80d153')))).toBe(false); // la planta
    expect(keepNeon(...rgbToHsl(hexToRgb('#5fdcc4')))).toBe(false); // el Copycat
  });

  it('tiñe un lienzo sin tocar su transparencia', () => {
    const data = new Uint8ClampedArray([180, 140, 255, 255, 180, 140, 255, 0, 180, 140, 255, 128]);
    tintPixels(data, TROOP_TINTS[0]);
    expect([data[3], data[7], data[11]]).toEqual([255, 0, 128]);
    expect([data[0], data[1], data[2]]).not.toEqual([180, 140, 255]);
    // Lo transparente del todo no se toca.
    expect([data[4], data[5], data[6]]).toEqual([180, 140, 255]);
  });
});
