/**
 * El Refugio de mentira de las maquetas del Invernadero nuevo (T-074): 5 supervivientes, sitio para 8, dos oficios
 * abiertos (el semillero, con su cesto por recoger, y los exploradores) y dos cerrados, con los numeros de la spec.
 *
 * Solo ensena como se veria el sitio: el de verdad es `src/ui/refuge/RefugePanel.tsx` (T-075; `docs/specs/10-taller-y-refugio.md`,
 * parte 3). Recoger el cesto, ampliar el sitio y montar un puesto mas cambian los saldos de la maqueta; mover a la gente
 * de oficio no se hace aqui. Los supervivientes son figuritas sin nombre ni cara propia, hechas con SVG. Solo para
 * desarrollo: textos en espanol sin `src/i18n/`.
 */
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Progress } from '../game/progress';
import { BuyButton, CheerText, type Cheer } from '../ui/PattyLab';
import { SeedIcon } from '../ui/SeedIcon';

type TradeId = 'seedbed' | 'scouts' | 'bench' | 'runners';

interface Trade {
  readonly id: TradeId;
  readonly name: string;
  readonly about: string;
  /** Lo que da con la gente de ahora, o con que se abre. */
  readonly yields: string;
  /** Supervivientes que hacen falta para abrirlo (RF-04). */
  readonly opensAt: number;
  /** Puestos que tiene; empiezan en 2 y Ada monta hasta 5 con engranajes (RF-08). */
  readonly posts: number;
  readonly workers: number;
}

/** El ejemplo de la task (T-074, fase 1): los numeros de RF-04, RF-08 y RF-11, PROVISIONALES. */
export const REFUGE_EXAMPLE = {
  survivors: 5,
  room: 8,
  /** Ampliar el sitio lo hace Patty con semillas: de 8 a 11, 3000. */
  nextRoom: { room: 11, price: 3000 },
  /** Un puesto mas en un oficio lo monta Ada con engranajes: el 3.º, 10. */
  postPrice: 10,
  basket: { now: 84, cap: 200 },
  trades: [
    {
      id: 'seedbed',
      name: 'Semillero',
      about: 'Cuidan el semillero. Lo que brota se guarda en el cesto: hay que venir a recogerlo.',
      yields: '3 semillas por superviviente en cada ronda superada',
      opensAt: 3,
      posts: 2,
      workers: 2,
    },
    {
      id: 'scouts',
      name: 'Exploradores',
      about: 'Salen fuera cuando ganas un brote. A veces vuelven con semillas.',
      yields: '30 % de encontrar algo; si sale, 10 % más de semillas',
      opensAt: 5,
      posts: 2,
      workers: 2,
    },
    { id: 'bench', name: 'Banco del taller', about: 'Le echan una mano a Ada: hacen engranajes.', yields: '', opensAt: 8, posts: 2, workers: 0 },
    { id: 'runners', name: 'Recaderos', about: 'Patty o Ada asoman en mitad del brote con monedas.', yields: '', opensAt: 11, posts: 2, workers: 0 },
  ] satisfies readonly Trade[],
} as const;

/** Lo que resume el Refugio en una tarjeta o en el plano: la gente, y si hay algo que recoger. */
export function refugeSummary(basket: number): { people: string; todo: string | null } {
  return {
    people: `${REFUGE_EXAMPLE.survivors} supervivientes · sitio para ${REFUGE_EXAMPLE.room}`,
    todo: basket > 0 ? `${basket} semillas por recoger` : null,
  };
}

/** Ropa y piel de cada figurita: ninguna igual a la de al lado. */
const LOOKS = [
  { coat: '#c8553d', skin: '#f2c9a0', hat: '#3d5a80' },
  { coat: '#4f8a5b', skin: '#8d5a3b', hat: null },
  { coat: '#e0a43a', skin: '#f6d7b8', hat: '#7a3b69' },
  { coat: '#5a7bbf', skin: '#c58c5c', hat: null },
  { coat: '#9b5fa8', skin: '#e8b48c', hat: '#c8553d' },
] as const;

/** Un superviviente en SVG (caja de 24 x 32): una figurita redonda, sin cara propia (dos puntos de ojos), con su ropa. */
export function SurvivorBody({ look = 0 }: { look?: number }) {
  const { coat, skin, hat } = LOOKS[look % LOOKS.length];
  return (
    <>
      <ellipse className="rfg-person-shadow" cx="12" cy="30.5" rx="8" ry="1.6" />
      <path d="M4 30 C4 20 7 17 12 17 C17 17 20 20 20 30 Z" fill={coat} stroke="#2a1a10" strokeWidth="1.2" />
      <path d="M8 19 L12 23 L16 19" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="11" r="6" fill={skin} stroke="#2a1a10" strokeWidth="1.2" />
      <circle cx="10" cy="11.5" r="0.9" fill="#2a1a10" />
      <circle cx="14" cy="11.5" r="0.9" fill="#2a1a10" />
      {hat && <path d="M5.6 9.6 C6 4 18 4 18.4 9.6 Z" fill={hat} stroke="#2a1a10" strokeWidth="1.1" />}
    </>
  );
}

/** Un superviviente suelto, en su icono. Vacio: el hueco de su cama, en sombra. */
export function Survivor({ look, empty = false, index = 0 }: { look?: number; empty?: boolean; index?: number }) {
  if (empty) {
    return (
      <svg className="rfg-person is-empty" viewBox="0 0 24 32" aria-hidden="true">
        <path d="M4 30 C4 20 7 17 12 17 C17 17 20 20 20 30 Z M12 5 A6 6 0 1 1 11.99 5 Z" />
      </svg>
    );
  }
  return (
    <svg className="rfg-person" viewBox="0 0 24 32" aria-hidden="true" style={{ '--i': index } as CSSProperties}>
      <SurvivorBody look={look} />
    </svg>
  );
}

/** El dibujo de cada oficio: el semillero (brote en su bandeja), los exploradores (prismaticos), el banco y los recaderos. */
function TradeIcon({ id }: { id: TradeId }) {
  const art: Record<TradeId, ReactNode> = {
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
  return (
    <svg className="rfg-icon" viewBox="0 0 40 40" aria-hidden="true">
      {art[id]}
    </svg>
  );
}

interface RefugePanelProps {
  progress: Progress;
  /** Suma o gasta semillas y engranajes de la maqueta; false si no alcanza. */
  adjust: (seeds: number, gears: number) => boolean;
  /** Lo que queda en el cesto del semillero, y como cambia al recogerlo (lo comparten la tarjeta y el plano). */
  basket: number;
  onCollect: () => void;
}

/**
 * El Refugio (de mentira): una lona verde oliva con remiendos y costuras, como una tienda de campaña. Arriba, la gente
 * en sus camas (las vacias, en sombra) y ampliar el sitio; abajo, los cuatro oficios, cada uno en su remiendo, con sus
 * puestos, lo que da y, el semillero, su cesto. Los cerrados dicen cuanta gente falta, sin mas.
 */
export function RefugePanel({ progress, adjust, basket, onCollect }: RefugePanelProps) {
  const [extra, setExtra] = useState<Partial<Record<TradeId, number>>>({});
  const [room, setRoom] = useState<number>(REFUGE_EXAMPLE.room);
  const [cheer, setCheer] = useState<Cheer<TradeId | 'room'> | null>(null);
  const { survivors, nextRoom, postPrice, basket: cap } = REFUGE_EXAMPLE;
  const canGrow = room < nextRoom.room;
  const resting = survivors - REFUGE_EXAMPLE.trades.reduce((sum, trade) => sum + trade.workers, 0);

  const grow = () => {
    if (!canGrow || !adjust(-nextRoom.price, 0)) return;
    setRoom(nextRoom.room);
    setCheer({ id: 'room', text: '¡Más sitio!', key: Date.now() });
  };
  const addPost = (id: TradeId) => {
    if (!adjust(0, -postPrice)) return;
    setExtra((e) => ({ ...e, [id]: (e[id] ?? 0) + 1 }));
    setCheer({ id, text: '¡Un puesto más!', key: Date.now() });
  };
  const collect = () => {
    if (basket <= 0 || !adjust(basket, 0)) return;
    setCheer({ id: 'seedbed', text: `+${basket}`, key: Date.now() });
    onCollect();
  };

  return (
    <section className="plab rfg" aria-label="Refugio">
      <h2 className="plab-title">Refugio</h2>
      <p className="plab-hint">La gente que escondía Ada. Dales un oficio: lo que hacen llega al acabar cada brote.</p>
      <div className="rfg-home">
        <div className="rfg-beds" aria-label={`${survivors} supervivientes, sitio para ${room}`}>
          {Array.from({ length: room }, (_, i) => (
            <span key={i} className={`rfg-bed${i < survivors ? ' is-taken' : ''}`}>
              {i < survivors ? <Survivor look={i} index={i} /> : <Survivor empty />}
            </span>
          ))}
        </div>
        <div className="rfg-home-label">
          <p className="rfg-count">
            <strong>{survivors}</strong> supervivientes · sitio para {room}
          </p>
          <p className="plab-about">{resting === 1 ? '1 descansa: no tiene oficio.' : `${resting} descansan.`} Patty amplía el sitio.</p>
          <BuyButton
            name="Sitio"
            action={canGrow ? `Sitio para ${nextRoom.room}` : 'Sitio'}
            price={canGrow ? nextRoom.price : null}
            blocker={!canGrow ? 'max-level' : progress.seeds < nextRoom.price ? 'seeds' : null}
            maxedText="Ampliado"
            onClick={grow}
          />
        </div>
        <CheerText cheer={cheer?.id === 'room' ? cheer : null} />
      </div>
      <ul className="rfg-trades">
        {REFUGE_EXAMPLE.trades.map((trade, i) => {
          const open = survivors >= trade.opensAt;
          const posts = trade.posts + (extra[trade.id] ?? 0);
          return (
            <li key={trade.id} className={`rfg-trade is-${trade.id}${open ? '' : ' is-closed'}`} style={{ '--i': i } as CSSProperties}>
              <div className="rfg-trade-head">
                <TradeIcon id={trade.id} />
                <h4 className="plab-name">{trade.name}</h4>
              </div>
              <p className="plab-about">{trade.about}</p>
              {open ? (
                <>
                  <p className="rfg-posts" aria-label={`${trade.workers} de ${posts} puestos`}>
                    {Array.from({ length: posts }, (_, j) => (j < trade.workers ? <Survivor key={j} look={j + i * 2} index={j} /> : <Survivor key={j} empty />))}
                    <span className="rfg-posts-text">
                      {trade.workers} de {posts} puestos
                    </span>
                  </p>
                  <p className="plab-stats">{trade.yields}</p>
                  {trade.id === 'seedbed' && (
                    <div className="rfg-basket">
                      <span className="rfg-basket-bar" style={{ '--fill': basket / cap.cap } as CSSProperties} aria-hidden="true" />
                      <button type="button" className={`btn btn-primary rfg-collect${basket > 0 ? '' : ' is-off'}`} aria-disabled={basket <= 0} data-silent onClick={collect}>
                        {basket > 0 ? (
                          <>
                            Recoger <SeedIcon /> {basket}
                          </>
                        ) : (
                          'Cesto vacío'
                        )}
                      </button>
                    </div>
                  )}
                  <BuyButton
                    name={`Un puesto más en ${trade.name}`}
                    action="Un puesto más"
                    price={posts < 5 ? postPrice : null}
                    blocker={posts >= 5 ? 'max-step' : progress.gears < postPrice ? 'gears' : null}
                    maxedText="5 puestos"
                    currency="gears"
                    onClick={() => addPost(trade.id)}
                  />
                </>
              ) : (
                <p className="rfg-locked">
                  <span className="lock-icon" aria-hidden="true" /> Se abre con {trade.opensAt} supervivientes
                </p>
              )}
              <CheerText cheer={cheer?.id === trade.id ? cheer : null} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
