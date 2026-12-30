/**
 * Carta del HUD. Al pulsarla queda elegida; se juega arrastrandola hasta una casilla
 * o haciendo clic despues en la casilla. Pulsar otra vez la elegida la suelta, y soltarla arrastrada donde no se puede
 * jugar, tambien (T-045). React solo avisa a Phaser por EventBus.
 * Una carta de elemento sobre una disparadora de N canones muestra lo que costaria infundirla ("x3 = 225"),
 * en rojo si no alcanza (D-04).
 * En un brote inmune a la ralentizacion (T-088, IE-05), la de hielo lleva un copo tachado en la esquina y, mientras esta cogida,
 * una linea debajo: "Aqui el hielo no frena".
 */
import { useId, type PointerEvent as ReactPointerEvent } from 'react';
import { canAfford, cardCost, type CardId } from '../game/core/match';
import { NO_UPGRADES, WORKSHOP_UPGRADE_IDS, setUpExtra, upgradeStep, type Upgrades } from '../game/core/workshop';
import { EventBus, GameEvents, type CardPreview, type PagePoint } from '../game/EventBus';
import type { Dictionary } from '../i18n';
import { CucumberIcon } from './CucumberIcon';
import { PattyLeaf, SlingshotIcon } from './SlingshotIcon';
import { UmbrellaIcon } from './UmbrellaIcon';
import { useText } from './useText';

interface CardProps {
  card: CardId;
  label: string;
  balance: number | null;
  selected: boolean;
  /** Precio de infundir la planta a la que apunta la carta (D-04), o null. */
  preview?: CardPreview | null;
  /** Si el elemento ya se puede infundir en esta ronda (T-007): el fuego se siembra solo una ronda antes. */
  canInfuse?: boolean;
  /** Las mejoras del Taller de la partida: con una al maximo (0.37.8) la ballesta cuesta mas y su dibujo cambia de color. */
  upgrades?: Upgrades;
  /** El hielo no frena en este brote (T-088): solo cambia la carta de hielo. */
  noSlow?: boolean;
}

const toPagePoint = (event: PointerEvent): PagePoint => ({ pageX: event.pageX, pageY: event.pageY });
const inside = (box: DOMRect, event: PointerEvent) =>
  event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;

export function Card({ card, label, balance, selected, preview = null, canInfuse = false, upgrades = NO_UPGRADES, noSlow = false }: CardProps) {
  const cost = cardCost(card, upgrades);
  const maxed = card === 'crossbow' ? WORKSHOP_UPGRADE_IDS.filter((id) => setUpExtra(id, upgradeStep(upgrades, id)) > 0) : [];
  const disabled = balance === null || !canAfford(balance, cost);
  const multiplied = preview !== null && preview.multiplier > 1;
  // Espacio duro tras el "=": si en el HUD compacto no cabe en una linea, parte en "×3" y "= 225" (T-010).
  const shownCost = multiplied ? `×${preview.multiplier} =\u00a0${preview.cost}` : String(cost);
  const short = preview !== null && !preview.affordable;
  const t = useText();
  const useless = noSlow && card === 'ice';
  const help = useless ? `${cardTitle(t, card, canInfuse)}. ${t.hud.iceNoSlow}` : cardTitle(t, card, canInfuse);

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    // Una carta sin moneda no se elige, pero si es la elegida se puede soltar.
    if ((disabled && !selected) || event.button !== 0) return;
    event.preventDefault();
    // La escena suelta la elegida al volver a pulsarla (SC-03): sin arrastre.
    EventBus.emit(GameEvents.cardPicked, card);
    if (selected) return;

    // Se escucha en window para seguir el arrastre aunque el puntero salga de la carta y entre en el canvas.
    // Solo cuenta como arrastre si el puntero sale de la carta: un toque (aunque el dedo se mueva un poco) la deja
    // elegida, porque soltar fuera de una casilla valida la suelta (SC-04).
    const { pointerId } = event;
    const box = event.currentTarget.getBoundingClientRect();
    let dragged = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (!dragged && !inside(box, e)) dragged = true;
      if (dragged) EventBus.emit(GameEvents.cardDragged, toPagePoint(e));
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      if (dragged || !inside(box, e)) EventBus.emit(GameEvents.cardDropped, toPagePoint(e));
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerId === pointerId) stop();
    };
    function stop() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  const button = (
    <button
      type="button"
      className={['card', `card-${card}`, ...maxed.map((id) => `is-max-${id}`)].join(' ')}
      aria-pressed={selected}
      aria-disabled={disabled}
      title={disabled ? t.hud.noFunds : help}
      onPointerDown={onPointerDown}
    >
      <CardIcon card={card} />
      <span className="card-label">{label}</span>
      {/* La clave cambia con el precio: la animacion de salto vuelve a empezar. */}
      <span key={shownCost} className={`card-cost${multiplied ? ' is-multiplied' : ''}${short ? ' is-short' : ''}`}>
        {shownCost}
      </span>
      {useless && <NoSlowMark />}
      {card === 'slingshot' && <PattyLeaf />}
    </button>
  );
  if (!useless) return button;
  return (
    <>
      {button}
      {selected && (
        <p className="card-note" role="status">
          {t.hud.iceNoSlow}
        </p>
      )}
    </>
  );
}

/** Copo tachado (T-088, IE-05): en la esquina de la carta de hielo cuando en el brote no frena a nadie. */
function NoSlowMark() {
  return (
    <svg className="card-no-slow" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#24384a" stroke="#ff6b6b" strokeWidth="2.4" />
      <path d="M12 5.4v13.2M6.3 8.7l11.4 6.6M17.7 8.7 6.3 15.3" stroke="#e6f6ff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M4.8 19.2 19.2 4.8" stroke="#ff6b6b" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Lo que hace la carta. Antes de poder infundir (T-007), el elemento solo se siembra como mina, y el escudo (T-037), solo
 * como muro.
 */
function cardTitle(t: Dictionary, card: CardId, canInfuse: boolean): string {
  const help = t.hud.cardHelp;
  if (card === 'shooter') return help.shooter;
  if (card === 'crossbow' || card === 'slingshot' || card === 'antiair' || card === 'umbrella') return help[card];
  if (card === 'shield') return canInfuse ? help.shieldInfuse : help.shield;
  if (card === 'fire') return canInfuse ? help.fireInfuse : help.fire;
  return canInfuse ? help.iceInfuse : help.ice;
}

/**
 * Dibujo de la carta: la disparadora (un "Brote" en miniatura, en SVG, T-016), una llama o un copo sobre un montoncito
 * de tierra (en CSS), un escudo de corteza con musgo (SVG, T-024), un artilugio (SVG, T-064 y T-111) , el pepinillo del diablo (SVG, T-118) o el paraguas (SVG, T-119). Tambien en el aviso de desbloqueo (T-009) y en los
 * dibujos de los tours (T-013).
 */
export function CardIcon({ card }: { card: CardId }) {
  if (card === 'crossbow' || card === 'slingshot' || card === 'antiair' || card === 'umbrella') {
    return (
      <span className="card-icon" aria-hidden="true">
        {card === 'crossbow' ? <CrossbowIcon /> : card === 'slingshot' ? <SlingshotIcon /> : card === 'umbrella' ? <UmbrellaIcon /> : <CucumberIcon />}
      </span>
    );
  }
  if (card === 'shield') {
    return (
      <span className="card-icon" aria-hidden="true">
        <span className="card-icon-mound" />
        <ShieldIcon />
      </span>
    );
  }
  if (card === 'fire') {
    return (
      <span className="card-icon" aria-hidden="true">
        <span className="card-icon-mound" />
        <span className="card-icon-flame" />
      </span>
    );
  }
  if (card === 'ice') {
    return (
      <span className="card-icon" aria-hidden="true">
        <span className="card-icon-mound" />
        <span className="card-icon-flake">
          <span />
        </span>
      </span>
    );
  }
  return (
    <span className="card-icon" aria-hidden="true">
      <ShooterIcon />
    </span>
  );
}

/**
 * Escudo en miniatura (T-024): una placa de corteza con dos filas de escamas, un gorro de musgo y una hojita, con los
 * colores del muro (`wallArt.ts`).
 */
function ShieldIcon() {
  const fill = `${useId()}-bark`;
  const outline = '#4a2c12';
  return (
    <svg className="card-icon-shield" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <radialGradient id={fill} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f6e3bc" />
          <stop offset="0.5" stopColor="#c9945a" />
          <stop offset="1" stopColor="#8a5a2e" />
        </radialGradient>
      </defs>
      <path d="M20 5 Q28.5 6.5 31.5 9.5 Q31.5 22.5 20 31.5 Q8.5 22.5 8.5 9.5 Q11.5 6.5 20 5 Z" fill={`url(#${fill})`} stroke={outline} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10.5 14.5 Q15 17.5 20 14.5 Q25 17.5 29.5 14.5 M12.5 21 Q16.2 24 20 21 Q23.8 24 27.5 21" fill="none" stroke="rgba(255, 233, 190, 0.85)" strokeWidth="1.2" />
      <path d="M10.5 15.4 Q15 18.4 20 15.4 Q25 18.4 29.5 15.4 M12.5 21.9 Q16.2 24.9 20 21.9 Q23.8 24.9 27.5 21.9" fill="none" stroke="rgba(74, 44, 18, 0.55)" strokeWidth="1.2" />
      <path d="M9.5 9.6 Q14 5.2 20 5.4 Q26 5.2 30.5 9.6 Q25.5 11.6 20 10.6 Q14.5 11.6 9.5 9.6 Z" fill="#8fcf5a" stroke="#3f6a1e" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M20 5.6 Q17 2.2 13.6 1.6 Q15.6 5 20 5.6 Z" fill="#62c046" stroke="#3f6a1e" strokeWidth="1" strokeLinejoin="round" />
      <path d="M20 5.6 Q23.4 2 26.8 2 Q24.4 5.4 20 5.6 Z" fill="#62c046" stroke="#3f6a1e" strokeWidth="1" strokeLinejoin="round" />
      <ellipse cx="14.5" cy="13" rx="2.6" ry="1.5" fill="rgba(255, 255, 255, 0.45)" transform="rotate(-30 14.5 13)" />
    </svg>
  );
}

/**
 * Ballesta de Ada en miniatura (T-064): la cureña de madera con el virote cargado, el arco con puntas de latón y la cuerda
 * tensa, mirando a la derecha, con los colores de su textura (`crossbowKit.ts`). Sin montura: vale para las tres propuestas.
 */
function CrossbowIcon() {
  const wood = `${useId()}-wood`;
  const outline = '#3e220a';
  return (
    <svg className="card-icon-crossbow" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0bf86" />
          <stop offset="0.55" stopColor="#b8763a" />
          <stop offset="1" stopColor="#74421a" />
        </linearGradient>
      </defs>
      {/* Arco: madera oscura curvada hacia delante, con puntas de laton; la cuerda tensa va hasta la nuez. */}
      <path className="card-icon-crossbow-string" d="M26.5 4.5 L13.5 19 L26.5 33.5" fill="none" stroke="#f4e6c4" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M26.5 4.5 Q33.5 19 26.5 33.5" fill="none" stroke={outline} strokeWidth="4.6" strokeLinecap="round" />
      <path d="M26.5 4.5 Q33.5 19 26.5 33.5" fill="none" stroke="#a86a34" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26.5" cy="4.5" r="2" fill="#ffd56a" stroke="#8a5a10" strokeWidth="1" />
      <circle cx="26.5" cy="33.5" r="2" fill="#ffd56a" stroke="#8a5a10" strokeWidth="1" />
      {/* Cureña: la viga por la que corre el virote, con su culata y una abrazadera de laton. */}
      <path d="M2.5 17.5 Q2.5 15.5 5 15.5 L33 16.5 Q34.5 17.5 33 19 L6 22.5 Q2.5 23 2.5 20.5 Z" fill={`url(#${wood})`} stroke={outline} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="22" y="15.6" width="3" height="5.4" rx="1" fill="#ffd56a" stroke="#8a5a10" strokeWidth="0.9" />
      {/* Virote cargado: asta clara, plumas y punta de laton. */}
      <path d="M12 15 L35 15" stroke="#5a3a14" strokeWidth="2.6" strokeLinecap="round" />
      <path className="card-icon-crossbow-shaft" d="M12 15 L35 15" stroke="#ecc890" strokeWidth="1.3" strokeLinecap="round" />
      <path className="card-icon-crossbow-fletch" d="M11 12.4 L15 15 L11 17.6 Z" fill="#ff8a7a" stroke="#7a2a20" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M34.5 12.6 L39 15 L34.5 17.4 Z" fill="#ffd56a" stroke="#8a5a10" strokeWidth="0.9" strokeLinejoin="round" />
      <ellipse cx="9" cy="17.6" rx="3" ry="1" fill="rgba(255, 255, 255, 0.4)" />
    </svg>
  );
}

/**
 * "Brote" en miniatura, con los colores de su textura (`shooters/bulb.ts`): bulbo con ojo y sonrisa, hojas en la punta
 * y un brote-canon que sale del hombro y termina en un capullo abierto mirando a la derecha.
 */
function ShooterIcon() {
  const fill = `${useId()}-bulb`;
  const outline = '#2a6b22';
  return (
    <svg className="card-icon-shooter" viewBox="0 0 40 36" width="40" height="36">
      <defs>
        <radialGradient id={fill} cx="0.35" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#d0f59a" />
          <stop offset="0.45" stopColor="#80d153" />
          <stop offset="1" stopColor="#4aa236" />
        </radialGradient>
      </defs>
      {/* Brote-canon: tallito que sube del hombro y se dobla, con su capullo abierto. */}
      <path d="M20 21 Q22 9.5 30 9.5" fill="none" stroke={outline} strokeWidth="5.6" strokeLinecap="round" />
      <path d="M20 21 Q22 9.5 30 9.5" fill="none" stroke="#7fd45a" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M28 7.5 Q32.5 4.2 36.6 3.8 L36.6 15.2 Q32.5 14.8 28 11.5 Z" fill="#8fd863" stroke={outline} strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="36.6" cy="9.5" rx="2.1" ry="5.2" fill="#6cc24a" stroke={outline} strokeWidth="1.3" />
      <ellipse cx="37.2" cy="9.5" rx="1.1" ry="3.1" fill="#1c3d15" />
      {/* Bulbo: barriga ancha, cuello que se afila y hojas en la punta. */}
      <path d="M8 31.5 Q3 26 4.5 21 Q6.5 15 13 12 Q16.5 10 17 7 Q17.6 10 21 12 Q27.5 15 29.5 21 Q31 26 26 31.5 Q17 34.5 8 31.5 Z" fill={`url(#${fill})`} stroke={outline} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11 30 Q8.5 22 15.5 13.5 M23 30 Q25.5 22 18.5 13.5" fill="none" stroke="rgba(42, 107, 34, 0.32)" strokeWidth="1" />
      <path d="M17 7.5 Q12.5 5.5 11.5 1.5 Q15.8 2.8 17 7.5 Z" fill="#62c046" stroke={outline} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M17 7.5 Q20.5 3.5 24 2.6 Q21.6 6.6 17 7.5 Z" fill="#62c046" stroke={outline} strokeWidth="1.1" strokeLinejoin="round" />
      {/* Cara: ojo mirando a la derecha, sonrisa y mejilla. */}
      <ellipse cx="16.6" cy="20.5" rx="4.3" ry="4.9" fill="#ffffff" stroke={outline} strokeWidth="1.1" />
      <circle cx="18.2" cy="21.1" r="2.3" fill="#1a2614" />
      <circle cx="18.9" cy="19.9" r="0.8" fill="#ffffff" />
      <path d="M16.4 27.6 Q18.8 29.6 21.2 27.3" fill="none" stroke={outline} strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="11.6" cy="27" rx="2.4" ry="1.4" fill="rgba(255, 130, 130, 0.45)" />
      <ellipse cx="11.2" cy="16.4" rx="2.8" ry="1.6" fill="rgba(255, 255, 255, 0.4)" transform="rotate(-35 11.2 16.4)" />
    </svg>
  );
}
