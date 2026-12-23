/**
 * Decorado de la ruta de brotes (T-019, T-058): el suelo de cada tramo, la valla del refugio, la puerta entre tramos y los
 * rotulos. Todo es SVG y CSS quieto salvo lo que ya latia (lucecitas y circuitos) y el cartel de la puerta, que se mece
 * en su propia capa: mas adornos no pueden bajar los fps de la ruta (T-058).
 *
 * `ACT_LOOK` dice como se ve el tramo de cada acto (jardin del refugio con su valla, paisaje de afuera o la ciudad): un acto
 * nuevo no compila sin el. Las piezas de la ciudad estan en `RouteCity.tsx` (T-097).
 */
import { useId, type CSSProperties } from 'react';
import { ACTS, type ActId } from '../game/core/acts';
import { outbreaksBefore } from '../game/core/outbreaks';
import type { RouteStretch } from '../game/core/route';
import type { Dictionary } from '../i18n';
import { CityBarrier, CityBit, CityGateDoor, CityGateFrame, FarCity } from './RouteCity';
import { bossName } from './outbreakName';
import { ROUTE_LOOK, fenceX, stretchAt, type RouteLayout, type RoutePoint } from './routeLayout';
import { useText } from './useText';

/** Como se ve cada tramo: el jardin del refugio, con su valla, el paisaje de afuera o la ciudad. Un acto nuevo no compila sin el. */
export type StretchLook = 'garden' | 'outside' | 'city';
export const ACT_LOOK: Readonly<Record<ActId, StretchLook>> = { defense: 'garden', journey: 'outside', city: 'city' };
const LOOKS: readonly StretchLook[] = ['garden', 'outside', 'city'];

/** Cartel de la puerta que lleva al acto `act`. El primero no tiene puerta. */
function gateSign(t: Dictionary, act: ActId): string | null {
  return act === 'defense' ? null : t.route.gates[act];
}

/** Ultimo jefe de antes del acto: el que abre su puerta. */
function gateKeeper(act: ActId) {
  const from = ACTS.find((candidate) => candidate.id === act)?.from;
  return from ? outbreaksBefore(from).at(-1)?.id ?? null : null;
}

interface GroundProps {
  layout: RouteLayout;
  stretches: readonly RouteStretch[];
  /** Hasta donde llega lo recorrido: sano dentro, placa reconquistada fuera (RS-01); corrupto despues. */
  healedX: number;
}

/** Linea del horizonte: ondas cada ~180 px. `y(x)` da su altura en cada punto. */
function horizonLine(width: number, horizon: number) {
  const waves = Math.max(2, Math.round(width / 180));
  const step = width / waves;
  const lift = (i: number) => (i % 2 === 0 ? -9 : 7);
  let d = `M 0 ${horizon.toFixed(1)}`;
  for (let i = 0; i < waves; i++) {
    const x0 = step * i;
    d += ` Q ${(x0 + step / 2).toFixed(1)} ${(horizon + lift(i)).toFixed(1)}, ${(x0 + step).toFixed(1)} ${horizon.toFixed(1)}`;
  }
  // Cada onda es una curva con el control en medio: la x avanza recta y la altura es una parabola.
  const y = (x: number) => {
    const i = Math.min(waves - 1, Math.max(0, Math.floor(x / step)));
    const t = (x - step * i) / step;
    return horizon + 2 * t * (1 - t) * lift(i);
  };
  return { d, y };
}

/**
 * Suelo del mapa: una loma ondulada con un trozo por tramo, cortados por la valla de cada puerta. En el refugio, cesped
 * con matas y flores; afuera, colinas lejanas y, en lo recorrido, la placa reconquistada del tablero del viaje (RS-01:
 * barniz verde, pistas de cobre y musgo); en la ciudad, edificios y su calle de asfalto (T-097). Pasado lo recorrido, todo
 * corrupto: morado, con lucecitas y pistas de neon.
 */
export function RouteGround({ layout, stretches, healedX }: GroundProps) {
  const id = useId();
  const { width, height, points, gates } = layout;
  const final = points.at(-1);
  const horizon = final ? Math.min(height * 0.62, final.y + final.size * 0.32) : height * 0.4;
  const line = horizonLine(width, horizon);
  const ground = `${line.d} V ${height} H 0 Z`;
  const fade = 70;
  const healed = Math.max(0, Math.min(width, healedX));
  const size = points[0]?.size ?? ROUTE_LOOK.minSize;
  const looks = stretches.map((stretch) => ACT_LOOK[stretch.act]);
  const healedStop = Math.max(0, (healed - fade) / width);
  const corruptStop = Math.min(1, (healed + fade) / width);

  // Trozo de cada tramo: entre la valla de su izquierda y la de su derecha.
  const edge = (gate: RoutePoint | undefined, y: number, fallback: number) => (gate ? fenceX(gate, y) : fallback);
  const region = (i: number) =>
    [
      [edge(gates[i - 1], 0, -20), 0],
      [edge(gates[i], 0, width + 20), 0],
      [edge(gates[i], height, width + 20), height],
      [edge(gates[i - 1], height, -20), height],
    ]
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');

  // Adornos repartidos sin azar, como siempre; cada uno se pinta segun su tramo y si esta en lo recorrido.
  const bits: Array<{ x: number; y: number; look: StretchLook | null; k: number }> = [];
  const depth = Math.max(1, height - horizon - 24);
  for (let k = 0, x = 22; x < width - 10; k++, x += 34 + ((k * 37) % 29)) {
    const y = horizon + 14 + ((k * 53 + 17) % depth);
    // Nada pegado a una valla.
    if (gates.some((gate) => Math.abs(fenceX(gate, y) - x) < 14)) continue;
    bits.push({ x, y, look: x < healed - fade / 2 ? looks[stretchAt(gates, x, y)] : null, k });
  }

  return (
    <svg className="route-ground" width={width} height={height} aria-hidden="true">
      <defs>
        {LOOKS.map((look) => (
          <linearGradient key={look} id={`${id}-soil-${look}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
            <stop offset={healedStop} className={`route-soil-${look}`} />
            <stop offset={corruptStop} className="route-soil-corrupt" />
          </linearGradient>
        ))}
        <linearGradient id={`${id}-hills`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
          <stop offset={healedStop} className="route-hills-healed" />
          <stop offset={corruptStop} className="route-hills-corrupt" />
        </linearGradient>
        <linearGradient id={`${id}-walls`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
          <stop offset={healedStop} className="route-walls-healed" />
          <stop offset={corruptStop} className="route-hills-corrupt" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        {stretches.map((stretch, i) => (
          <clipPath key={stretch.first} id={`${id}-stretch-${i}`}>
            <polygon points={region(i)} />
          </clipPath>
        ))}
      </defs>
      {looks.map((look, i) =>
        look === 'garden' ? null : (
          <g key={`far-${i}`} clipPath={`url(#${id}-stretch-${i})`}>
            {look === 'city' ? (
              <FarCity width={width} horizon={horizon} size={size} fill={`url(#${id}-walls)`} />
            ) : (
              <FarLand width={width} horizon={horizon} size={size} fill={`url(#${id}-hills)`} />
            )}
          </g>
        ),
      )}
      {looks.map((look, i) => (
        <path key={`soil-${i}`} d={ground} fill={`url(#${id}-soil-${look})`} clipPath={`url(#${id}-stretch-${i})`} />
      ))}
      <path d={ground} fill={`url(#${id}-shade)`} />
      {looks.map((look, i) =>
        look === 'garden' ? (
          <BackFence
            key={`fence-${i}`}
            from={i === 0 ? 0 : edge(gates[i - 1], horizon, 0)}
            to={edge(gates[i], horizon, width)}
            size={size}
            healed={healed}
            y={line.y}
          />
        ) : null,
      )}
      {gates.map((gate, i) => {
        const Side = looks[i + 1] === 'city' ? CityBarrier : SideFence;
        return <Side key={`side-${i}`} gate={gate} top={line.y(fenceX(gate, horizon))} bottom={height} healed={healed} />;
      })}
      {bits.map(({ x, y, look, k }) => (
        <Bit key={k} x={x} y={y} look={look} k={k} />
      ))}
    </svg>
  );
}

/** Un adorno del suelo: matas y flores en el jardin; cobre y musgo en la placa; grietas en la ciudad; lucecitas en lo corrupto. */
function Bit({ x, y, look, k }: { x: number; y: number; look: StretchLook | null; k: number }) {
  if (look === 'garden' && k % 4 === 0) {
    return (
      <g className={`route-flower is-${k % 3}`}>
        <path className="route-tuft" d={`M ${x} ${y} v -9`} />
        <circle cx={x} cy={y - 11} r={3.4} />
        <circle className="route-flower-heart" cx={x} cy={y - 11} r={1.4} />
      </g>
    );
  }
  if (look === 'garden') return <path className="route-tuft" d={`M ${x - 9} ${y} q 3 -13 6 -1 q 3 -16 6 0 q 3 -12 6 1`} />;
  if (look === 'city') return <CityBit x={x} y={y} k={k} />;
  if (look === 'outside' && k % 3 === 0) {
    // Pista de cobre con su via, sin luz propia: la placa ya es de las plantas.
    return (
      <g className="route-copper">
        <path d={`M ${x - 16} ${y} h 12 l 6 -6 h 14`} />
        <circle cx={x + 18} cy={y - 6} r={2.6} />
      </g>
    );
  }
  if (look === 'outside') return <path className="route-moss" d={`M ${x - 8} ${y} q 2 -9 5 -1 q 3 -11 5 0 q 3 -8 5 1`} />;
  if (k % 3 === 0) {
    return (
      <g className="route-circuit" style={{ animationDelay: `${(k % 5) * 0.45}s` }}>
        <path d={`M ${x - 14} ${y} h 12 l 6 -6 h 14`} />
        <circle cx={x + 18} cy={y - 6} r={2.4} />
      </g>
    );
  }
  return <circle className="route-spark" cx={x} cy={y} r={1.6 + (k % 3) * 0.6} style={{ animationDelay: `${(k % 5) * 0.4}s` }} />;
}

/** Afuera, detras del horizonte: colinas lejanas con arboles y alguna torre rota, como el campo abierto del tablero. */
function FarLand({ width, horizon, size, fill }: { width: number; horizon: number; size: number; fill: string }) {
  const tall = Math.max(10, Math.min(34, size * 0.24));
  const step = 130;
  let d = `M 0 ${horizon + 6}`;
  for (let x = 0, i = 0; x < width; x += step, i++) {
    const top = horizon - tall * (i % 2 === 0 ? 0.9 : 0.55);
    d += ` Q ${(x + step / 2).toFixed(1)} ${top.toFixed(1)}, ${(x + step).toFixed(1)} ${(horizon + 2).toFixed(1)}`;
  }
  d += ` V ${horizon + 10} H 0 Z`;
  let trees = '';
  let towers = '';
  for (let x = 40, k = 0; x < width; x += 70 + ((k * 41) % 50), k++) {
    const base = horizon - tall * 0.25;
    if (k % 4 === 2) {
      // Una torre de luz vieja, con la punta rota.
      const h = tall * 1.5;
      towers += ` M ${x - 4} ${base} L ${x - 1.5} ${base - h} L ${x + 1} ${base - h + 4} L ${x + 2.5} ${base - h * 0.8} L ${x + 4} ${base} Z`;
      continue;
    }
    const r = tall * (0.2 + (k % 3) * 0.06);
    trees += ` M ${x - r} ${base} a ${r} ${r} 0 1 1 ${2 * r} 0 Z`;
  }
  return (
    <g className="route-far">
      <path d={d} fill={fill} />
      <path className="route-far-trees" d={trees} />
      <path className="route-far-tower" d={towers} />
    </g>
  );
}

interface BackFenceProps {
  from: number;
  to: number;
  size: number;
  healed: number;
  y: (x: number) => number;
}

/** La valla del fondo del refugio: estacas blancas con dos travesanos, sobre el horizonte. Pasado lo recorrido, apagada. */
function BackFence({ from, to, size, healed, y }: BackFenceProps) {
  const tall = Math.max(9, Math.min(20, size * 0.15));
  const wide = tall * 0.36;
  const step = tall * 0.62;
  let healthy = '';
  let dim = '';
  let rails = '';
  for (let x = from + step / 2; x < to - wide; x += step) {
    const base = y(x) + tall * 0.35;
    const stake = ` M ${(x - wide / 2).toFixed(1)} ${base.toFixed(1)} V ${(base - tall + wide / 2).toFixed(1)} L ${x.toFixed(1)} ${(base - tall).toFixed(1)} L ${(x + wide / 2).toFixed(1)} ${(base - tall + wide / 2).toFixed(1)} V ${base.toFixed(1)} Z`;
    if (x < healed) healthy += stake;
    else dim += stake;
  }
  for (const height of [0.3, 0.68]) {
    rails += ` M ${from.toFixed(1)} ${(y(from) + tall * (0.35 - height)).toFixed(1)}`;
    for (let x = from + 12; x < to; x += 12) rails += ` L ${x.toFixed(1)} ${(y(x) + tall * (0.35 - height)).toFixed(1)}`;
    rails += ` L ${to.toFixed(1)} ${(y(to) + tall * (0.35 - height)).toFixed(1)}`;
  }
  return (
    <g className="route-fence">
      <path className="route-fence-rail" d={rails} style={{ strokeWidth: Math.max(1.6, wide * 0.42) }} />
      <path className="route-fence-stake" d={healthy} />
      <path className="route-fence-stake is-dim" d={dim} />
    </g>
  );
}

/**
 * La valla que corta el mapa en una puerta: baja del horizonte hasta abajo, inclinada como si se alejara, con las estacas
 * mas grandes cuanto mas cerca. Se interrumpe donde esta la puerta.
 */
function SideFence({ gate, top, bottom, healed }: { gate: RoutePoint; top: number; bottom: number; healed: number }) {
  const near = Math.max(9, Math.min(20, gate.size * 0.15));
  const hole = { from: gate.y - gate.size * 0.86, to: gate.y + gate.size * 0.22 };
  let stakes = '';
  let rails = '';
  const scale = (y: number) => 0.7 + (0.9 * (y - top)) / Math.max(1, bottom - top);
  for (let y = top + near * 0.6; y < bottom + near; y += near * 0.55 * scale(y)) {
    const tall = near * scale(y);
    if (y > hole.from && y - tall < hole.to) continue;
    const wide = tall * 0.36;
    const x = fenceX(gate, y);
    stakes += ` M ${(x - wide / 2).toFixed(1)} ${y.toFixed(1)} V ${(y - tall + wide / 2).toFixed(1)} L ${x.toFixed(1)} ${(y - tall).toFixed(1)} L ${(x + wide / 2).toFixed(1)} ${(y - tall + wide / 2).toFixed(1)} V ${y.toFixed(1)} Z`;
  }
  for (const [from, to] of [
    [top, hole.from],
    [hole.to + near, bottom],
  ]) {
    if (to <= from) continue;
    for (const lift of [0.3, 0.68]) {
      rails += ` M ${(fenceX(gate, from) - 0.5).toFixed(1)} ${(from - near * lift).toFixed(1)} L ${(fenceX(gate, to) - 0.5).toFixed(1)} ${(to - near * lift * scale(to)).toFixed(1)}`;
    }
  }
  return (
    <g className={`route-fence${gate.x > healed ? ' is-dim' : ''}`}>
      <path className="route-fence-rail" d={rails} style={{ strokeWidth: Math.max(1.6, near * 0.15) }} />
      <path className="route-fence-stake" d={stakes} />
    </g>
  );
}

/**
 * La puerta del refugio (T-058): un arco de madera con hiedra y rosas, dos hojas de valla y el cartel colgado. Cerrada y
 * con candado hasta vencer al ultimo jefe de dentro (RS-03); abierta, sus hojas se abren al entrar en la ruta. La de la
 * ciudad (T-097) es un portico de carretera con barreras de obra, y funciona igual.
 */
export function RouteGate({ gate, stretch }: { gate: RoutePoint; stretch: RouteStretch }) {
  const t = useText();
  const sign = gateSign(t, stretch.act);
  if (!sign) return null;
  const keeper = gateKeeper(stretch.act);
  const state = stretch.reached ? t.route.gateOpen : keeper ? t.route.gateClosed(bossName(t, keeper)) : t.route.gateOpen;
  const style = { left: gate.x, top: gate.y, '--size': `${gate.size}px` } as CSSProperties;
  const city = ACT_LOOK[stretch.act] === 'city';
  const Door = city ? CityGateDoor : GateDoor;
  return (
    <div className={`route-gate${city ? ' is-city' : ''}${stretch.reached ? ' is-open' : ''}`} style={style} role="img" aria-label={`${sign} · ${state}`} title={state}>
      {city ? <CityGateFrame /> : <RefugeGateFrame />}
      <span className="route-gate-doors" aria-hidden="true">
        <Door side="left" />
        <Door side="right" />
        {!stretch.reached && <span className="lock-icon route-gate-lock" />}
      </span>
      <span className="route-gate-sign" aria-hidden="true">
        {sign}
      </span>
    </div>
  );
}

/** El marco de la puerta del refugio: el arco de madera con su hiedra y sus rosas. */
function RefugeGateFrame() {
  return (
    <svg className="route-gate-frame" viewBox="0 0 100 105" aria-hidden="true">
      <path className="route-gate-arch-edge" d="M 12 23 Q 50 -5 88 23" />
      <path className="route-gate-arch" d="M 12 23 Q 50 -5 88 23" />
      <path className="route-gate-cord" d="M 33 13 V 29 M 67 13 V 29" />
      <rect className="route-gate-post" x="7" y="20" width="10" height="82" rx="2" />
      <rect className="route-gate-post" x="83" y="20" width="10" height="82" rx="2" />
      <circle className="route-gate-cap" cx="12" cy="19" r="5.5" />
      <circle className="route-gate-cap" cx="88" cy="19" r="5.5" />
      <path className="route-gate-ivy" d={IVY} />
      {ROSES.map(([x, y], i) => (
        <circle key={i} className={`route-gate-rose is-${i % 2}`} cx={x} cy={y} r={3.2} />
      ))}
    </svg>
  );
}

/** Punto del arco (curva de (12, 23) a (88, 23) con el control en (50, -5)) en `t`, de 0 a 1. */
const archAt = (t: number): [number, number] => [12 + 76 * t, (1 - t) * (1 - t) * 23 + 2 * (1 - t) * t * -5 + t * t * 23];

/** Hojas de hiedra por el arco y bajando por los postes. */
const IVY = (() => {
  const leaf = (x: number, y: number, r: number, turn: number) => {
    const dx = Math.cos(turn) * r;
    const dy = Math.sin(turn) * r;
    return ` M ${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} Q ${(x - dy).toFixed(1)} ${(y + dx).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)} Q ${(x + dy).toFixed(1)} ${(y - dx).toFixed(1)} ${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} Z`;
  };
  let d = '';
  for (let i = 0; i <= 12; i++) {
    const [x, y] = archAt(i / 12);
    d += leaf(x, y + (i % 2 === 0 ? -2.5 : 2.5), 4.2, i * 0.9);
  }
  for (let y = 30; y < 70; y += 9) {
    d += leaf(9 + (y % 2), y, 3.6, y * 0.3);
    d += leaf(91 - (y % 2), y + 4, 3.6, y * 0.4);
  }
  return d;
})();

const ROSES: ReadonlyArray<[number, number]> = [archAt(0.18), archAt(0.5), archAt(0.8), [10, 46], [90, 58]];

/** Una hoja de la puerta: estacas con punta, dos travesanos y la tabla en diagonal. */
function GateDoor({ side }: { side: 'left' | 'right' }) {
  return (
    <span className={`route-gate-door is-${side}`}>
      <svg viewBox="0 0 34 46" preserveAspectRatio="none">
        <path className="route-gate-board" d="M 3 14 H 33 M 3 36 H 33 M 4 36 L 31 14" />
        <path className="route-fence-stake" d="M 2 46 V 8 L 5 4 L 8 8 V 46 Z M 10 46 V 8 L 13 4 L 16 8 V 46 Z M 18 46 V 8 L 21 4 L 24 8 V 46 Z M 26 46 V 8 L 29 4 L 32 8 V 46 Z" />
      </svg>
    </span>
  );
}

/**
 * Rotulos de los tramos (T-058, RS-02) en la franja de arriba del mapa, que ningun lugar pisa. Cada uno va al principio de
 * su tramo y, al desplazar el mapa, se queda a la vista mientras su tramo lo este.
 */
export function RouteActs({ layout, stretches }: { layout: RouteLayout; stretches: readonly RouteStretch[] }) {
  const t = useText();
  const { gates, width } = layout;
  return (
    <div className="route-acts">
      {stretches.map((stretch, i) => {
        const left = i === 0 ? 0 : gates[i - 1].x + gates[i - 1].size * 0.55;
        const right = i === stretches.length - 1 ? width : gates[i].x - gates[i].size * 0.55;
        return (
          <div key={stretch.first} className="route-act" style={{ left, width: Math.max(0, right - left) }}>
            <span className={`route-act-label is-${ACT_LOOK[stretch.act]}`}>{t.route.acts[stretch.act]}</span>
          </div>
        );
      })}
    </div>
  );
}
