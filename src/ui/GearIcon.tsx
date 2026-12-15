/**
 * Icono de los engranajes (T-073): una rueda dentada de acero azulado, el azul vaquero del peto de Ada, con su agujero.
 * La moneda de la partida es un disco dorado y la semilla, parda con brote verde: a tamaño pequeño no se confunden ni por
 * la forma (dientes) ni por el color. Decorativo: quien lo usa dice al lector de pantalla de que se trata.
 */
import { useId } from 'react';

/** Dientes de la rueda. */
const TEETH = 8;

/** Contorno de la rueda dentada centrada en (12, 12): dientes de `outer` de radio y valles de `inner`, algo trapezoidales. */
function cogPath(outer: number, inner: number): string {
  const points: string[] = [];
  const step = (Math.PI * 2) / TEETH;
  for (let i = 0; i < TEETH; i++) {
    const a = i * step - Math.PI / 2;
    // Cada diente: sube del valle, arriba algo mas estrecho que abajo, y baja al siguiente valle.
    for (const [da, r] of [
      [-0.32, inner],
      [-0.2, outer],
      [0.2, outer],
      [0.32, inner],
    ] as const) {
      const angle = a + da * step * 1.25;
      points.push(`${(12 + Math.cos(angle) * r).toFixed(2)} ${(12 + Math.sin(angle) * r).toFixed(2)}`);
    }
  }
  return `M${points.join(' L')} Z`;
}

const COG = cogPath(11, 8.2);

export function GearIcon({ className = '' }: { className?: string }) {
  const id = useId();
  const body = `gear-body-${id}`;
  return (
    <svg className={`gear-icon ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={body} cx="0.36" cy="0.34" r="0.8">
          <stop offset="0" stopColor="#eef4fc" />
          <stop offset="0.45" stopColor="#8eaed8" />
          <stop offset="1" stopColor="#3f5f8e" />
        </radialGradient>
      </defs>
      <path className="gear-icon-body" fill={`url(#${body})`} d={COG} />
      <circle className="gear-icon-rim" cx="12" cy="12" r="5.6" />
      <circle className="gear-icon-hole" cx="12" cy="12" r="2.7" />
    </svg>
  );
}
