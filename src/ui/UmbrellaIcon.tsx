/**
 * El paraguas de Ada en miniatura (T-119, `UmbrellaIcon`) para su carta, el panel de lo cubierto y los dibujos del tour: la copa de chapa con sus
 * gajos y remaches, y su palo con el mango de madera. Con los colores de su textura (`view/umbrella/kit.ts`).
 */
import { useId } from 'react';

export function UmbrellaIcon() {
  const tin = `${useId()}-tin`;
  const outline = '#2f3b46';
  return (
    <svg className="card-icon-umbrella" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <linearGradient id={tin} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfdff" />
          <stop offset="0.5" stopColor="#b9c6d2" />
          <stop offset="1" stopColor="#6f7f8e" />
        </linearGradient>
      </defs>
      <path d="M20 16 V33" stroke={outline} strokeWidth="4" strokeLinecap="round" />
      <path d="M20 16 V27" stroke="#dfe7ee" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 27 V33" stroke="#c98a4a" strokeWidth="2.2" strokeLinecap="round" />
      <g className="card-icon-umbrella-canopy">
        <path d="M2.4 19 Q4 5.2 20 4.6 Q36 5.2 37.6 19 Q34 15.6 30.4 18.6 Q26.8 15.2 23.6 18.6 Q20 15.2 16.4 18.6 Q13.2 15.2 9.6 18.6 Q6 15.6 2.4 19 Z" fill={`url(#${tin})`} stroke={outline} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M20 4.8 Q11 9 9.6 18.4 M20 4.8 Q16.6 10 16.4 18.4 M20 4.8 Q23.4 10 23.6 18.4 M20 4.8 Q29 9 30.4 18.4" fill="none" stroke="rgba(47, 59, 70, 0.55)" strokeWidth="1.1" />
        <path d="M6.6 13.6 Q9.4 8.4 14.6 7" fill="none" stroke="rgba(255, 255, 255, 0.9)" strokeWidth="1.6" strokeLinecap="round" />
        <g fill="#ffd56a" stroke="#8a5a10" strokeWidth="0.7">
          <circle cx="13.4" cy="12.6" r="1" />
          <circle cx="20" cy="12" r="1" />
          <circle cx="26.6" cy="12.6" r="1" />
          <circle cx="20" cy="4" r="1.9" />
        </g>
      </g>
    </svg>
  );
}
