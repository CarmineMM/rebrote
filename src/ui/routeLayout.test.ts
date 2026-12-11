import { describe, expect, it } from 'vitest';
import { ROUTE_LOOK, fenceX, layoutRoute, routeSegment, stretchAt, type RouteLayout } from './routeLayout';

/** Mapas de la ruta tal como quedan en pantalla: escritorio, movil en horizontal y el movil mas pequeno. */
const DESKTOP = { width: 1040, height: 330 };
const PHONE = { width: 760, height: 190 };
const SMALL = { width: 520, height: 150 };

function expectInside(layout: RouteLayout) {
  // Encima de cada lugar (menos el destino final, que nunca toca) cabe la flecha del que toca, bajo la franja de los
  // rotulos de los tramos (T-058).
  for (const p of layout.points.slice(0, -1)) expect(p.y - p.size * (0.5 + ROUTE_LOOK.headroom)).toBeGreaterThanOrEqual(ROUTE_LOOK.banner);
  for (const p of layout.points) {
    expect(p.x - p.size / 2).toBeGreaterThanOrEqual(0);
    expect(p.x + p.size / 2).toBeLessThanOrEqual(layout.width);
    expect(p.y - p.size / 2).toBeGreaterThanOrEqual(ROUTE_LOOK.banner);
    // El nombre de debajo cabe.
    expect(p.y + p.size / 2 + ROUTE_LOOK.caption).toBeLessThanOrEqual(layout.height + 0.001);
  }
}

describe('colocar los lugares de la ruta (T-019)', () => {
  it('con los tres lugares de hoy caben sin desplazarse, en todos los tamanos', () => {
    for (const box of [DESKTOP, PHONE, SMALL]) {
      const layout = layoutRoute(3, box);
      expect(layout.scrolls).toBe(false);
      expect(layout.width).toBe(box.width);
      expectInside(layout);
    }
  });

  it('con pocos lugares se juntan en el centro: el mismo margen a cada lado', () => {
    const { points, width } = layoutRoute(3, DESKTOP);
    const first = points[0];
    const last = points[2];
    expect(first.x).toBeCloseTo(width - last.x);
    expect(last.x - first.x).toBeLessThan(width * 0.8);
  });

  it('ningun lugar pisa al de al lado', () => {
    for (const box of [DESKTOP, PHONE, SMALL]) {
      for (const count of [2, 3, 5, 12]) {
        const { points } = layoutRoute(count, box);
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1];
          const b = points[i];
          expect(Math.hypot(b.x - a.x, b.y - a.y), `${count} en ${box.width}`).toBeGreaterThan((a.size + b.size) / 2);
        }
      }
    }
  });

  it('con muchos lugares el mapa se hace mas ancho y se desplaza, sin salirse de su alto', () => {
    const layout = layoutRoute(12, SMALL);
    expect(layout.scrolls).toBe(true);
    expect(layout.width).toBeGreaterThan(SMALL.width);
    expect(layout.height).toBe(SMALL.height);
    expectInside(layout);
  });

  it('el camino sube y baja, y el destino final queda mas pequeno y mas alto, a lo lejos', () => {
    const { points } = layoutRoute(4, DESKTOP);
    expect(points[0].y).not.toBe(points[1].y);
    const final = points[3];
    expect(final.size).toBeLessThan(points[2].size);
    for (const p of points.slice(0, 3)) expect(final.y).toBeLessThan(p.y);
  });

  it('una caja sin medir (o vacia) no da numeros raros', () => {
    for (const box of [
      { width: 0, height: 0 },
      { width: -5, height: 40 },
    ]) {
      const layout = layoutRoute(3, box);
      for (const p of layout.points) {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
        expect(p.size).toBeGreaterThan(0);
      }
    }
  });
});

describe('la puerta entre tramos (T-058)', () => {
  it('sin tramos no hay puerta y los lugares van como siempre', () => {
    expect(layoutRoute(7, PHONE).gates).toEqual([]);
    expect(layoutRoute(7, PHONE, []).points).toEqual(layoutRoute(7, PHONE).points);
  });

  it('va a mitad de camino entre sus dos lugares, con mas sitio que los demas huecos', () => {
    for (const box of [DESKTOP, PHONE, SMALL]) {
      const layout = layoutRoute(7, box, [4]);
      const { points, gates } = layout;
      expect(gates).toHaveLength(1);
      const [gate] = gates;
      expect(gate.x).toBeCloseTo((points[3].x + points[4].x) / 2);
      expect(gate.y).toBeCloseTo((points[3].y + points[4].y) / 2);
      const gaps = points.slice(1).map((p, i) => p.x - points[i].x);
      expect(gaps[3]).toBeCloseTo(gaps[0] + gate.size * ROUTE_LOOK.gate);
      // Entre la puerta y cada lugar de al lado queda sitio para ella y su cartel.
      expect(gate.x - points[3].x - points[3].size / 2).toBeGreaterThanOrEqual(gate.size * 0.6);
      expect(points[4].x - points[4].size / 2 - gate.x).toBeGreaterThanOrEqual(gate.size * 0.6);
      expectInside(layout);
    }
  });

  it('con pocos lugares (un jugador nuevo: Creeper, Elk Cloner y el destino final) cabe sin desplazar el mapa', () => {
    const layout = layoutRoute(3, DESKTOP, [2]);
    expect(layout.scrolls).toBe(false);
    expect(layout.points[0].x).toBeCloseTo(layout.width - layout.points[2].x);
  });

  it('la valla cruza la puerta y deja cada lugar en su tramo, tambien con su nombre y su flecha', () => {
    for (const box of [DESKTOP, PHONE, SMALL]) {
      const { points, gates } = layoutRoute(7, box, [4]);
      const [gate] = gates;
      expect(fenceX(gate, gate.y)).toBeCloseTo(gate.x);
      // Hacia el fondo (arriba) se aleja a la derecha.
      expect(fenceX(gate, gate.y - 50)).toBeGreaterThan(gate.x);
      points.forEach((p, i) => {
        const side = i < 4 ? 0 : 1;
        for (const [dx, dy] of [[-0.5, 0], [0.5, 0], [0, -0.5 - ROUTE_LOOK.headroom], [0, 0.5]]) {
          expect(stretchAt(gates, p.x + dx * p.size, p.y + dy * p.size), `${i} en ${box.width}`).toBe(side);
        }
      });
    }
  });

  it('una puerta fuera de la ruta (antes del primero o tras el ultimo) no cuenta', () => {
    expect(layoutRoute(3, PHONE, [0, 3, 9]).gates).toEqual([]);
  });
});

describe('tramos del camino (T-019)', () => {
  it('cada tramo es una curva de un lugar al siguiente', () => {
    expect(routeSegment({ x: 10, y: 50, size: 40 }, { x: 110, y: 20, size: 40 })).toBe('M 10 50 C 60 50, 60 20, 110 20');
  });
});
