/**
 * El Tirachinas en miniatura (T-111, `SlingshotIcon`) para su carta, su panel y los dibujos del tour, y la hoja de Patty (`PattyLeaf`) que lleva
 * su carta en la esquina: es un artilugio de Ada, pero tambien de ella. Con los colores de su textura (`slingshotKit.ts`).
 */
import { useId } from 'react';

export function SlingshotIcon() {
  const wood = `${useId()}-fork`;
  const pod = `${useId()}-pod`;
  const outline = '#3e220a';
  return (
    <svg className="card-icon-slingshot" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <linearGradient id={wood} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c98a54" />
          <stop offset="1" stopColor="#74421a" />
        </linearGradient>
        <radialGradient id={pod} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fbffd0" />
          <stop offset="0.5" stopColor="#d9d64a" />
          <stop offset="1" stopColor="#8f8a1c" />
        </radialGradient>
      </defs>
      {/* La liana de la punta de detras. */}
      <path className="card-icon-slingshot-vine" d="M32 8.5 L9.5 17.5" stroke="#2a6b22" strokeWidth="3.6" strokeLinecap="round" />
      <path className="card-icon-slingshot-vine" d="M32 8.5 L9.5 17.5" stroke="#8fd863" strokeWidth="1.7" strokeLinecap="round" />
      {/* La horquilla. */}
      <path d="M17.6 4.6 Q18 16.5 25 21 M32.6 3.4 Q32.8 16 25 21 L25 34" fill="none" stroke={outline} strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.6 4.6 Q18 16.5 25 21 M32.6 3.4 Q32.8 16 25 21 L25 34" fill="none" stroke={`url(#${wood})`} strokeWidth="3.9" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="17.6" cy="3.9" rx="2" ry="1.2" fill="#f0d2a0" />
      <ellipse cx="32.6" cy="2.7" rx="2" ry="1.2" fill="#f0d2a0" />
      {/* La liana de delante, con sus vueltas y una hoja, y la vaina en su bolsa. */}
      <path className="card-icon-slingshot-vine" d="M18 9 L9.5 21.5" stroke="#2a6b22" strokeWidth="3.6" strokeLinecap="round" />
      <path className="card-icon-slingshot-vine" d="M18 9 L9.5 21.5" stroke="#8fd863" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M15.2 8 Q18 10.2 20.8 8.4 M30 7.4 Q32.8 9.6 35.4 7.6" fill="none" stroke="#2a6b22" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M15.2 8 Q18 10.2 20.8 8.4 M30 7.4 Q32.8 9.6 35.4 7.6" fill="none" stroke="#a5e070" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M35.2 7.4 Q36 3 39.6 2.4 Q39.4 6.6 35.2 7.4 Z" fill="#62c046" stroke="#2a6b22" strokeWidth="1" strokeLinejoin="round" />
      <g className="card-icon-slingshot-pod">
        <ellipse cx="7.6" cy="19.6" rx="6.4" ry="5.8" fill={`url(#${pod})`} stroke="#4a4a0c" strokeWidth="1.4" />
        <path d="M1.6 19.6 Q7.6 14.6 13.6 19.6 M1.6 19.6 L13.6 19.6 M1.6 19.6 Q7.6 24.8 13.6 19.6" fill="none" stroke="#6b680f" strokeWidth="0.9" />
        <path d="M2.4 23 Q7 28 12.6 23.6 Q8 25.4 2.4 23 Z" fill="#62c046" stroke="#2a6b22" strokeWidth="1.1" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** La hoja de Patty, en la esquina de la carta. */
export function PattyLeaf() {
  return (
    <svg className="card-patty-leaf" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2.5 17.5 Q1.5 5 17.5 2.5 Q17.5 16 5.5 15.5" fill="#7fd45a" stroke="#235a1c" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M2.5 17.5 Q7 10.5 13.5 6.5" fill="none" stroke="#235a1c" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
