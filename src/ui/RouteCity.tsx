/**
 * La ciudad en la ruta de brotes (T-097): lo que se ve en su tramo (los edificios tras el horizonte y los adornos de su
 * calle), la barrera que la separa del viaje, con su puerta, y las torres de la IA. El resto del decorado, en
 * `RouteScenery.tsx`. Todo es SVG y CSS quieto, como alli: solo laten los ojos de las torres encendidas.
 */
import type { RoutePoint } from './routeLayout';
import { fenceX } from './routeLayout';

/** Tras el horizonte, la ciudad del tablero en pequeno: una fila palida de edificios con alguna ventana verde. */
export function FarCity({ width, horizon, size, fill }: { width: number; horizon: number; size: number; fill: string }) {
  const tall = Math.max(16, Math.min(52, size * 0.38));
  let walls = '';
  let windows = '';
  let trees = '';
  for (let x = 0, k = 0; x < width; k++) {
    const wide = tall * (0.42 + ((k * 7) % 5) * 0.08);
    const high = tall * (0.5 + ((k * 13) % 7) * 0.08);
    const top = horizon - high;
    walls += ` M ${x.toFixed(1)} ${horizon + 10} V ${top.toFixed(1)} h ${wide.toFixed(1)} V ${horizon + 10} Z`;
    if (k % 2 === 0) windows += ` M ${(x + wide * 0.3).toFixed(1)} ${(top + high * 0.28).toFixed(1)} h 0.01 M ${(x + wide * 0.7).toFixed(1)} ${(top + high * 0.5).toFixed(1)} h 0.01`;
    if (k % 3 === 1) {
      const r = tall * 0.12;
      trees += ` M ${(x + wide * 0.5 - r).toFixed(1)} ${top.toFixed(1)} a ${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(2 * r).toFixed(1)} 0 Z`;
    }
    x += wide + tall * (0.1 + ((k * 5) % 3) * 0.1);
  }
  return (
    <g className="route-far">
      <path d={walls} fill={fill} />
      <path className="route-far-trees" d={trees} />
      <path className="route-city-windows" d={windows} />
    </g>
  );
}

/** Un adorno de la calle: una grieta con su matita o un trozo de raiz que asoma. */
export function CityBit({ x, y, k }: { x: number; y: number; k: number }) {
  if (k % 3 === 0) return <path className="route-city-root" d={`M ${x - 14} ${y} q 7 -9 14 -2 t 15 0`} />;
  return (
    <g>
      <path className="route-city-crack" d={`M ${x - 13} ${y} l 7 -3 l 5 4 l 8 -4 l 6 2`} />
      {k % 3 === 1 && <path className="route-moss" d={`M ${x - 5} ${y - 1} q 1 -8 4 -1 q 2 -9 4 0`} />}
    </g>
  );
}

/**
 * La barrera que corta el mapa antes de la ciudad: bloques de hormigon en fila, mas grandes cuanto mas cerca, con el mismo
 * sesgo que la valla del refugio (`fenceX`). Se interrumpe donde esta la puerta.
 */
export function CityBarrier({ gate, top, bottom, healed }: { gate: RoutePoint; top: number; bottom: number; healed: number }) {
  const near = Math.max(8, Math.min(18, gate.size * 0.13));
  const hole = { from: gate.y - gate.size * 0.86, to: gate.y + gate.size * 0.22 };
  const scale = (y: number) => 0.7 + (0.9 * (y - top)) / Math.max(1, bottom - top);
  let blocks = '';
  let stripes = '';
  for (let y = top + near * 0.6, k = 0; y < bottom + near; y += near * 0.95 * scale(y), k++) {
    const tall = near * scale(y);
    if (y > hole.from && y - tall < hole.to) continue;
    const half = tall * 0.62;
    const x = fenceX(gate, y);
    blocks += ` M ${(x - half).toFixed(1)} ${y.toFixed(1)} L ${(x - half * 0.62).toFixed(1)} ${(y - tall * 0.8).toFixed(1)} H ${(x + half * 0.62).toFixed(1)} L ${(x + half).toFixed(1)} ${y.toFixed(1)} Z`;
    if (k % 2 === 0) stripes += ` M ${(x - half * 0.5).toFixed(1)} ${(y - tall * 0.42).toFixed(1)} h ${half.toFixed(1)}`;
  }
  return (
    <g className={`route-barrier${gate.x > healed ? ' is-dim' : ''}`}>
      <path className="route-barrier-block" d={blocks} />
      <path className="route-barrier-stripe" d={stripes} style={{ strokeWidth: Math.max(1.4, near * 0.16) }} />
    </g>
  );
}

/** El marco de la puerta de la ciudad: un portico de carretera con hiedra, de donde cuelga el cartel. */
export function CityGateFrame() {
  return (
    <svg className="route-gate-frame is-city" viewBox="0 0 100 105" aria-hidden="true">
      <path className="route-gantry" d="M 7 102 V 14 H 17 V 102 Z M 83 102 V 14 H 93 V 102 Z M 4 8 H 96 V 17 H 4 Z" />
      <path className="route-gantry-brace" d="M 17 17 L 28 8 L 39 17 L 50 8 L 61 17 L 72 8 L 83 17" />
      <path className="route-gate-cord" d="M 33 17 V 29 M 67 17 V 29" />
      <path className="route-gate-ivy" d="M 6 60 q -5 -5 1 -9 q 7 3 -1 9 M 13 50 q 7 -4 3 -10 q -8 2 -3 10 M 7 41 q -6 -4 0 -9 q 7 3 0 9 M 13 31 q 7 -4 2 -9 q -7 2 -2 9 M 94 72 q 6 -4 0 -10 q -7 4 0 10 M 87 61 q -7 -3 -2 -9 q 7 2 2 9" />
    </svg>
  );
}

/** Una hoja de la puerta de la ciudad: media barrera de obra, con sus rayas y sus patas. */
export function CityGateDoor({ side }: { side: 'left' | 'right' }) {
  return (
    <span className={`route-gate-door is-${side}`}>
      <svg viewBox="0 0 34 46" preserveAspectRatio="none">
        <path className="route-barrier-leg" d="M 5 8 V 46 M 29 8 V 46" />
        <path className="route-barrier-board" d="M 1 11 H 33 V 20 H 1 Z M 1 26 H 33 V 35 H 1 Z" />
        <path className="route-barrier-paint" d="M 4 20 L 10 11 H 16 L 10 20 Z M 18 20 L 24 11 H 30 L 24 20 Z M 4 35 L 10 26 H 16 L 10 35 Z M 18 35 L 24 26 H 30 L 24 35 Z" />
      </svg>
    </span>
  );
}

/** El cuerpo de una torre de la IA, en su cuadro de 64 x 64. */
function Spire({ x = 0, scale = 1, lit }: { x?: number; scale?: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${62 - 62 * scale}) scale(${scale})`}>
      <path className="route-spire-body" d="M26 56 L28.5 24 L32 10 L35.5 24 L38 56 Z" />
      <path className="route-spire-arm" d="M21 42 H43 M23.5 32 H40.5" />
      {lit ? <circle className="route-spire-eye" cx="32" cy="22" r="3.2" /> : <path className="route-spire-shut" d="M28.8 22 H35.2" />}
    </g>
  );
}

/**
 * El destino final, a lo lejos: una torre oscura sobre suelo corrupto con un ojo neon que parpadea y bits que flotan. Es el
 * lugar, no el jefe (H-03). Vencida la primera, las que quedan (T-097, TA-04): la mas cercana, grande, y la otra detras.
 */
export function FinalSpire({ towers }: { towers: number }) {
  return (
    <svg className="route-spire" viewBox="0 0 64 64" aria-hidden="true">
      <path className="route-spire-hill" d="M-2 66 C8 50 56 50 66 66 Z" />
      {towers > 1 && <Spire x={24} scale={0.66} lit />}
      <Spire x={towers > 1 ? -9 : 0} lit />
      <rect className="route-spire-bit is-a" x={towers > 1 ? 6 : 12} y="26" width="4" height="4" />
      <rect className="route-spire-bit is-b" x="47" y={towers > 1 ? 10 : 16} width="3" height="3" />
      {towers <= 1 && <rect className="route-spire-bit is-c" x="45" y="36" width="5" height="5" />}
    </svg>
  );
}

/** Una torre ya vencida, en su sitio del camino: el ojo cerrado, sin neon, y la hiedra que empieza a subir. */
export function FallenSpire() {
  return (
    <svg className="route-spire is-down" viewBox="0 0 64 64" aria-hidden="true">
      <path className="route-spire-hill" d="M-2 66 C8 50 56 50 66 66 Z" />
      <Spire lit={false} />
      <path className="route-gate-ivy" d="M27 55 q -6 -3 -2 -8 q 6 2 2 8 M36 50 q 6 -3 2 -8 q -6 2 -2 8 M29 43 q -6 -2 -2 -7 q 5 2 2 7 M35 37 q 5 -2 2 -6 q -5 1 -2 6 M22 58 q -5 -2 -2 -6 q 5 1 2 6 M42 58 q 5 -2 2 -6 q -5 1 -2 6" />
    </svg>
  );
}
