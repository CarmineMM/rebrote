/**
 * El atrapamoscas en miniatura (T-118, `FlytrapIcon`) para su carta, su panel y los dibujos del tour: el cepo abierto hacia el cielo, con sus
 * espinas, que se cierra de golpe y las suelta. Con los colores de sus texturas (`view/antiair/flytrap.ts`).
 */
import { useId } from 'react';

const SPINES = [-72, -42, -14, 14, 42, 72];

export function FlytrapIcon() {
  const id = useId();
  const [skin, inside] = [`${id}-skin`, `${id}-inside`];
  const outline = '#1f5130';
  return (
    <svg className="card-icon-flytrap" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <linearGradient id={skin} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9f58c" />
          <stop offset="0.5" stopColor="#86c94a" />
          <stop offset="1" stopColor="#3b8c3c" />
        </linearGradient>
        <radialGradient id={inside} cx="0.5" cy="0.95" r="0.95">
          <stop offset="0.1" stopColor="#5c0f3c" />
          <stop offset="0.5" stopColor="#c92f62" />
          <stop offset="0.8" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ffe07a" />
        </radialGradient>
      </defs>
      {/* Las espinas del borde, en abanico: son las que salen. */}
      <g className="card-icon-flytrap-spines">
        {SPINES.map((angle) => (
          <path key={angle} d="M18.2 7.6 L20 0.4 L21.8 7.6 Z" fill="#ffd98a" stroke="#7a3a12" strokeWidth="1" strokeLinejoin="round" transform={`rotate(${angle} 20 18)`} />
        ))}
      </g>
      {/* La valva de atras, partida en dos lobulos. */}
      <path className="card-icon-flytrap-lobe" d="M8 20 Q5.6 7.4 14.6 6.4 Q18 6.2 20 9 Q22 6.2 25.4 6.4 Q34.4 7.4 32 20 Q20 28 8 20 Z" fill={`url(#${inside})`} stroke={outline} strokeWidth="1.6" strokeLinejoin="round" />
      {/* Hojas de los lados. */}
      <path d="M17 33 Q7 34 2.4 27.6 Q10.4 25 17 30 Z" fill="#4fa53c" stroke={outline} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M23 33 Q33 34 37.6 27.6 Q29.6 25 23 30 Z" fill="#4fa53c" stroke={outline} strokeWidth="1.3" strokeLinejoin="round" />
      {/* El cuenco de delante, con sus ojos. */}
      <path d="M7 18.6 Q20 25.4 33 18.6 Q33.6 33.4 20 33.4 Q6.4 33.4 7 18.6 Z" fill={`url(#${skin})`} stroke={outline} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 20.4 Q20 26.6 31 20.4" fill="none" stroke="#fff2a0" strokeWidth="1.3" strokeLinecap="round" />
      <g fill="#ffffff" stroke={outline} strokeWidth="0.8">
        <ellipse cx="16.2" cy="27.4" rx="2.3" ry="2.7" />
        <ellipse cx="23.8" cy="27.4" rx="2.3" ry="2.7" />
      </g>
      <circle cx="16.3" cy="26.6" r="1.3" fill="#16241a" />
      <circle cx="23.9" cy="26.6" r="1.3" fill="#16241a" />
    </svg>
  );
}
