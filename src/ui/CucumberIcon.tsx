/**
 * El pepinillo del diablo en miniatura (T-118, `CucumberIcon`) para su carta, su panel y los dibujos del tour: el fruto con sus verruguitas y su
 * cuello amarillo, que mira al cielo y suelta tres semillas. Con los colores de sus texturas (`cucumber/kit.ts`).
 */
import { useId } from 'react';

export function CucumberIcon() {
  const skin = `${useId()}-cucumber`;
  const outline = '#1f5a22';
  return (
    <svg className="card-icon-cucumber" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <linearGradient id={skin} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b6ec7c" />
          <stop offset="0.45" stopColor="#66b84a" />
          <stop offset="1" stopColor="#2f7d34" />
        </linearGradient>
      </defs>
      {/* Las semillas, por encima de la boca. */}
      <g className="card-icon-cucumber-seeds">
        <ellipse cx="25.4" cy="2.4" rx="1.5" ry="2.3" fill="#fff3c0" stroke="#7a5a14" strokeWidth="0.9" transform="rotate(16 25.4 2.4)" />
        <ellipse cx="20.6" cy="1.8" rx="1.4" ry="2.1" fill="#fff3c0" stroke="#7a5a14" strokeWidth="0.9" transform="rotate(-8 20.6 1.8)" />
        <ellipse cx="29.6" cy="5" rx="1.3" ry="2" fill="#fff3c0" stroke="#7a5a14" strokeWidth="0.9" transform="rotate(34 29.6 5)" />
      </g>
      {/* Hojas de detras. */}
      <path d="M17 31 Q6 30 3.4 21.4 Q12.6 20.4 17.6 28 Z" fill="#4fa53c" stroke={outline} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M21 31 Q32.6 31 36.4 22.6 Q27.6 20.6 21.6 28 Z" fill="#4fa53c" stroke={outline} strokeWidth="1.4" strokeLinejoin="round" />
      <g className="card-icon-cucumber-fruit">
        <path d="M14 27.6 Q10.4 18 15.8 11.6 Q18 8.8 21.6 9 Q25.6 9.6 26.4 13 Q28 21 23.4 28 Q18.4 31.6 14 27.6 Z" fill={`url(#${skin})`} stroke={outline} strokeWidth="1.7" strokeLinejoin="round" />
        {/* Cuello amarillo, por donde sale el chorro. */}
        <path d="M17.2 10.8 Q18.4 6.2 23 6.2 Q26.4 7 26 11.8 Q21.4 9.2 17.2 10.8 Z" fill="#ffe14a" stroke="#8a6408" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M16.6 14.4 Q14.6 19 15.8 24" fill="none" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="1.5" strokeLinecap="round" />
        <g fill="#e9f7b0" stroke={outline} strokeWidth="0.7">
          <circle cx="20.4" cy="14.6" r="1.1" />
          <circle cx="23.8" cy="17.4" r="1.1" />
          <circle cx="19.6" cy="19.6" r="1.1" />
          <circle cx="22.8" cy="22.6" r="1.1" />
          <circle cx="18.6" cy="25" r="1" />
        </g>
      </g>
      <path d="M10 32.6 Q19 27.4 29.6 32.6 Q19.4 36.4 10 32.6 Z" fill="#78c94e" stroke={outline} strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}
