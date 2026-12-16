/**
 * Los supervivientes del Refugio en SVG (T-075, SV-01), y el dibujo de cada oficio. Son figuritas redondas, todas
 * parecidas y sin cara propia (dos puntos de ojos), cada una con su ropa y, si trabaja, con algo de su oficio en la mano: un
 * cesto con un brote (semillero), un catalejo (exploradores), una llave inglesa (banco del taller) o una bolsa (recaderos).
 * Quien descansa cierra los ojos. Quien esta de camino (T-076) lleva su hatillo al hombro, como quien se va a otro refugio.
 * No son entidades del juego (regla 3): son iconos de un menu, como los de los inventos.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { Spot, TradeId } from '../../game/core/refuge';

/** Ropa, piel y gorro de cada figurita: ninguna igual a la de al lado. */
const LOOKS = [
  { coat: '#c8553d', skin: '#f2c9a0', hat: '#3d5a80' },
  { coat: '#4f8a5b', skin: '#8d5a3b', hat: null },
  { coat: '#e0a43a', skin: '#f6d7b8', hat: '#7a3b69' },
  { coat: '#5a7bbf', skin: '#c58c5c', hat: null },
  { coat: '#9b5fa8', skin: '#e8b48c', hat: '#c8553d' },
  { coat: '#3f8f8a', skin: '#f0c08e', hat: null },
  { coat: '#b8644a', skin: '#6e4630', hat: '#e0a43a' },
] as const;

const INK = '#2a1a10';

/** Lo que lleva en la mano quien trabaja en cada oficio (en la caja de 24 x 32 de la figurita). */
const TOOLS: Record<TradeId, ReactNode> = {
  seedbed: (
    <>
      <path d="M14.5 22.5 H22.5 L21.3 28 H15.7 Z" fill="#b07d4b" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d="M18.5 22.5 C18.5 20 18.5 19 18.5 18" stroke="#3f7d2a" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M18.5 19.6 C16.4 19.6 15.6 18.2 15.6 17 C17.4 17 18.5 18 18.5 19.6 Z" fill="#9be564" stroke="#1f4d16" strokeWidth="0.7" />
    </>
  ),
  scouts: (
    <>
      <path d="M15.5 10.4 L22.6 7.6" stroke="#3b4a5c" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M22.4 7.7 L23.4 7.3" stroke="#9ad4f0" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  bench: (
    <>
      <path d="M16.5 28 L20.6 19.6" stroke="#8a95a5" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M19.4 18.6 A2.4 2.4 0 1 1 22.6 20.2" fill="none" stroke="#8a95a5" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  runners: (
    <>
      <path d="M7 18.5 L17.5 25" stroke="#6b4320" strokeWidth="1.2" />
      <rect x="15" y="24" width="7.5" height="6" rx="1.6" fill="#c9945e" stroke={INK} strokeWidth="1" />
    </>
  ),
};

/** El hatillo de quien va de camino (T-076): un palo al hombro con un fardo de tela a la espalda. */
const BINDLE: ReactNode = (
  <>
    <path d="M16.5 22 L2.5 12.5" stroke="#6b4320" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M1 9.6 C-0.6 12 0.8 15.6 3.8 15.2 C6.4 14.8 6.6 11.2 4.6 9.6 C3.4 8.7 2 8.6 1 9.6 Z" fill="#d9a441" stroke={INK} strokeWidth="1" />
    <path d="M2.4 10.4 L4.4 13.2" stroke="#a8321c" strokeWidth="0.8" strokeLinecap="round" />
  </>
);

/**
 * Una figurita (caja de 24 x 32) con la ropa `look` y, segun donde este, lo de su oficio, los ojos cerrados o, de camino,
 * su hatillo.
 */
export function SurvivorBody({ look = 0, place }: { look?: number; place?: Spot }) {
  const { coat, skin, hat } = LOOKS[((look % LOOKS.length) + LOOKS.length) % LOOKS.length];
  const asleep = place === 'rest';
  return (
    <>
      <ellipse className="refuge-person-shadow" cx="12" cy="30.5" rx="8" ry="1.6" />
      <path d="M4 30 C4 20 7 17 12 17 C17 17 20 20 20 30 Z" fill={coat} stroke={INK} strokeWidth="1.2" />
      <path d="M8 19 L12 23 L16 19" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="11" r="6" fill={skin} stroke={INK} strokeWidth="1.2" />
      {asleep ? (
        <path d="M9 11.6 Q10 12.6 11 11.6 M13 11.6 Q14 12.6 15 11.6" fill="none" stroke={INK} strokeWidth="0.8" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="10" cy="11.5" r="0.9" fill={INK} />
          <circle cx="14" cy="11.5" r="0.9" fill={INK} />
        </>
      )}
      {hat && <path d="M5.6 9.6 C6 4 18 4 18.4 9.6 Z" fill={hat} stroke={INK} strokeWidth="1.1" />}
      {place === 'waiting' && BINDLE}
      {place && place !== 'rest' && place !== 'waiting' && TOOLS[place]}
    </>
  );
}

/**
 * Un superviviente suelto, en su icono, que respira (cada uno a su ritmo, `index`). Vacio: el hueco de un puesto o de una
 * cama, en sombra.
 */
export function Survivor({ look, place, empty = false, index = 0 }: { look?: number; place?: Spot; empty?: boolean; index?: number }) {
  if (empty) {
    return (
      <svg className="refuge-person is-empty" viewBox="0 0 24 32" aria-hidden="true" focusable="false">
        <path d="M4 30 C4 20 7 17 12 17 C17 17 20 20 20 30 Z M12 5 A6 6 0 1 1 11.99 5 Z" />
      </svg>
    );
  }
  return (
    <svg className="refuge-person" viewBox="0 0 24 32" aria-hidden="true" focusable="false" style={{ '--i': index } as CSSProperties}>
      <SurvivorBody look={look} place={place} />
    </svg>
  );
}

/** El dibujo de cada oficio: el semillero (un brote en su bandeja), los exploradores (prismaticos), el banco y los recaderos. */
const TRADE_ART: Record<TradeId, ReactNode> = {
  seedbed: (
    <>
      <path d="M5 26 H35 L32 34 H8 Z" fill="#8a5a32" stroke="#3a2210" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 26 C20 18 20 15 20 12" stroke="#3f7d2a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M20 17 C14 17 11 13 11 9 C16 9 20 12 20 17 Z" fill="#9be564" stroke="#1f4d16" strokeWidth="1.3" />
      <path d="M20 14 C25 14 29 11 29 6 C24 6 20 9 20 14 Z" fill="#74cc48" stroke="#1f4d16" strokeWidth="1.3" />
    </>
  ),
  scouts: (
    <>
      <circle cx="12" cy="24" r="7" fill="#3b4a5c" stroke="#18222e" strokeWidth="1.6" />
      <circle cx="28" cy="24" r="7" fill="#3b4a5c" stroke="#18222e" strokeWidth="1.6" />
      <circle cx="12" cy="24" r="3.6" fill="#9ad4f0" />
      <circle cx="28" cy="24" r="3.6" fill="#9ad4f0" />
      <path d="M16 15 H24 V22 H16 Z" fill="#5a6b7e" stroke="#18222e" strokeWidth="1.4" />
    </>
  ),
  bench: (
    <>
      <path d="M6 30 H34" stroke="#6b4320" strokeWidth="4" strokeLinecap="round" />
      <circle cx="16" cy="18" r="8" fill="#8eaed8" stroke="#22385a" strokeWidth="1.6" strokeDasharray="3.2 1.6" />
      <circle cx="16" cy="18" r="2.6" fill="#1b2a40" />
      <path d="M26 26 L32 10" stroke="#c9945e" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  runners: (
    <>
      <path d="M9 16 H31 L33 33 H7 Z" fill="#b07d4b" stroke="#3a2210" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 16 C14 9 26 9 26 16" fill="none" stroke="#3a2210" strokeWidth="2" />
      <circle cx="20" cy="25" r="4.5" fill="#ffd23f" stroke="#8a5a10" strokeWidth="1.3" />
    </>
  ),
};

/** El icono de enviar a alguien a otro refugio (T-076): el hatillo, solo: el palo y el fardo atado con sus dos orejas. */
export function BindleIcon() {
  return (
    <svg className="refuge-bindle" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M2.5 22 L15 8" stroke="#6b4320" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11.5 10.5 C8.5 13 9 20.5 15.5 20.5 C22 20.5 23 13.5 19.5 10.5 Z" fill="#d9a441" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13 10.5 L11.2 6.4 L15.4 8.6 L19.6 6.2 L18.2 10.5 Z" fill="#c8553d" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M12.6 15 L14 16.4 M17.4 13.8 L18.4 15.4 M15.4 18 L16.8 18.2" stroke="#a8321c" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export function TradeIcon({ id }: { id: TradeId }) {
  return (
    <svg className="refuge-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {TRADE_ART[id]}
    </svg>
  );
}
