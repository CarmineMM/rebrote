/**
 * Panel izquierdo de los poderes (T-021): un boton por poder, con su dibujo y sus cargas. Se usa como una carta: se pulsa
 * y se arrastra al tablero, o se pulsa y se toca despues una casilla. Pulsar el elegido lo suelta sin gastarlo. Sin
 * cargas se ve apagado; la granada y el muro, en la preparacion, en espera (solo van en el ataque, O-07). React solo avisa
 * a Phaser por EventBus: las reglas son de la escena.
 *
 * Cada boton lleva su dibujo en SVG (`PowerIcon`, T-021).
 */
import { useId, type PointerEvent as ReactPointerEvent } from 'react';
import { GRENADE } from '../game/config/balance';
import { caltropsDps, caltropsDurationMs, wheelDamage } from '../game/core/devices';
import { firecrackerDamage } from '../game/core/firecracker';
import { iceWallAt, relocateAt, type PowerId } from '../game/core/powers';
import { EventBus, GameEvents, type PagePoint, type PowerInfo } from '../game/EventBus';
import { fullThrottleAt } from '../game/core/throttle';
import { formatPercent, formatSeconds, type Dictionary } from '../i18n';
import { useText } from './useText';

interface PowerPanelProps {
  /** Poderes de la partida, con sus cargas y si se pueden usar ahora (`powersChanged`). Sin ninguno, no hay panel. */
  powers: PowerInfo[];
  selected: PowerId | null;
}

const toPagePoint = (event: PointerEvent): PagePoint => ({ pageX: event.pageX, pageY: event.pageY });

export function PowerPanel({ powers, selected }: PowerPanelProps) {
  const t = useText();
  if (powers.length === 0) return null;
  return (
    <div className="power-panel" role="group" aria-label={t.hud.powers.label} data-silent>
      {powers.map((power) => (
        <PowerButton key={power.id} power={power} selected={selected === power.id} />
      ))}
    </div>
  );
}

/** El impulso que da recolocar en el nivel `level` (T-105), con los numeros de sus reglas; null si aun no da. */
export function boostText(t: Dictionary, level: number): string | null {
  const { boost } = relocateAt(level);
  if (!boost) return null;
  return t.shop.stats.boost(formatPercent(boost.fireRate), boost.damage > 0 ? formatPercent(boost.damage) : null, formatSeconds(boost.ms));
}

/** Lo que da A toda marcha en el nivel `level` (T-106): dano y cadencia de mas, y lo que dura. */
export function throttleText(t: Dictionary, level: number): string {
  const { damage, fireRate, ms } = fullThrottleAt(level);
  // Con espacio duro: en la hoja estrecha de la mesa, el numero no se separa de su signo.
  return t.research.throttle.effect(formatPercent(damage), formatPercent(fireRate), formatSeconds(ms)).replace(/(\d) (%|s)/g, '$1\u00a0$2');
}

function PowerButton({ power, selected }: { power: PowerInfo; selected: boolean }) {
  const t = useText();
  const { id, level, charges, blocker, secondsLeft } = power;
  const usable = blocker === null;
  const waiting = blocker === 'attack-only';
  const help = t.hud.powers.help;
  const about =
    id === 'grenade'
      ? help.grenade(formatSeconds(GRENADE.fuseMs))
      : id === 'iceWall'
        ? help.iceWall(iceWallAt(level).span, formatSeconds(iceWallAt(level).durationMs))
        : id === 'gearWheel'
          ? help.gearWheel(wheelDamage(level))
          : id === 'caltrops'
            ? help.caltrops(caltropsDps(level), formatSeconds(caltropsDurationMs(level)))
            : id === 'firecracker'
              ? help.firecracker(firecrackerDamage(level))
              : id === 'fullThrottle'
                ? help.fullThrottle(throttleText(t, level))
                : help.relocate(boostText(t, level));
  // En marcha (A toda marcha, T-106): el boton brilla y cuenta los segundos que quedan, en lugar de las cargas.
  const running = secondsLeft !== null;
  const state = running ? t.hud.powers.running(secondsLeft) : waiting ? t.hud.powers.attackOnly : !usable ? t.hud.powers.noCharges : t.hud.powers.charges(charges);
  // Con nivel (T-022), tambien lo dice la ayuda y una pastilla verde abajo.
  const levelText = level > 1 ? t.hud.powers.level(level) : null;
  const title = [about, levelText, state].filter(Boolean).join(' · ');

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    // El elegido se suelta al volver a pulsarlo; uno que no se puede usar ni se elige.
    if (selected) {
      EventBus.emit(GameEvents.powerPicked, id);
      return;
    }
    if (!usable) return;
    EventBus.emit(GameEvents.powerPicked, id);

    // Se escucha en window para seguir el arrastre aunque el puntero salga del boton y entre en el canvas.
    const { pointerId } = event;
    const onMove = (e: PointerEvent) => {
      if (e.pointerId === pointerId) EventBus.emit(GameEvents.cardDragged, toPagePoint(e));
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      EventBus.emit(GameEvents.cardDropped, toPagePoint(e));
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

  return (
    <button
      type="button"
      className={`power power-${id}${running ? ' is-running' : waiting ? ' is-waiting' : ''}`}
      aria-pressed={selected}
      aria-disabled={!usable}
      aria-label={`${t.hud.powers.names[id]}${levelText ? ` (${levelText})` : ''}: ${state}`}
      title={title}
      data-tour={`power-${id}`}
      onPointerDown={onPointerDown}
    >
      <PowerIcon power={id} />
      {/* La clave cambia con las cargas: el numero salta al gastarse. */}
      <span key={running ? 'running' : charges} className={`power-charges${running ? ' is-time' : charges === 0 ? ' is-empty' : ''}`} aria-hidden="true">
        {running ? secondsLeft : charges}
      </span>
      {waiting && !running && <span className="power-wait" aria-hidden="true" />}
      {level > 1 && (
        <span className="power-level" aria-hidden="true">
          {level}
        </span>
      )}
    </button>
  );
}

/**
 * Dibujo de cada poder (T-021), en SVG con los colores de su arte del tablero (`powerArt.ts`): un brote que salta de un
 * monton de tierra a otro (recolocar), la granada con su corona, su anilla y la mecha encendida, y tres bloques de hielo
 * apilados (el muro). Los ingenios de Ada (T-081, `deviceArt.ts`): el engranaje de laton con su lazo coral y tres estrellas
 * de chapa en el suelo; la traca (T-120), petardos de papel atados a una cuerda con el lazo y la mecha encendida. A toda marcha (T-106): un girasol de luz con dos flechas que suben. Tambien en los dibujos de los tours y en el Taller de Ada.
 */
export function PowerIcon({ power }: { power: PowerId }) {
  if (power === 'grenade') return <GrenadeIcon />;
  if (power === 'iceWall') return <IceWallIcon />;
  if (power === 'gearWheel') return <GearWheelIcon />;
  if (power === 'caltrops') return <CaltropsIcon />;
  if (power === 'firecracker') return <FirecrackerIcon />;
  if (power === 'fullThrottle') return <FullThrottleIcon />;
  return <RelocateIcon />;
}

function FullThrottleIcon() {
  const petal = `${useId()}-petal`;
  const heart = `${useId()}-heart`;
  const outline = '#8a4200';
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <defs>
        <linearGradient id={petal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3a8" />
          <stop offset="1" stopColor="#ffa01f" />
        </linearGradient>
        <radialGradient id={heart} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#8fe06a" />
          <stop offset="1" stopColor="#2f8a2a" />
        </radialGradient>
      </defs>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M20 1.6 Q24.4 7 20 12.4 Q15.6 7 20 1.6 Z" fill={`url(#${petal})`} stroke={outline} strokeWidth="1.1" strokeLinejoin="round" transform={`rotate(${i * 30} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="10.4" fill={`url(#${heart})`} stroke="#174d14" strokeWidth="1.5" />
      {[0, 6].map((dy) => (
        <path key={dy} d={`M14.6 ${20.4 + dy} L20 ${14.6 + dy} L25.4 ${20.4 + dy}`} fill="none" stroke="#174d14" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {[0, 6].map((dy) => (
        <path key={dy} d={`M14.6 ${20.4 + dy} L20 ${14.6 + dy} L25.4 ${20.4 + dy}`} fill="none" stroke="#fffbe0" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** Puntos de un engranaje de `teeth` dientes alrededor de (20, 20), de la raiz `root` a la punta `tip`, para un `<polygon>`. */
function gearPoints(teeth: number, root: number, tip: number): string {
  const step = (Math.PI * 2) / teeth;
  const points: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    for (const [da, r] of [
      [-0.3, root],
      [-0.18, tip],
      [0.18, tip],
      [0.3, root],
    ]) {
      points.push(`${(20 + Math.cos(a + da * step) * r).toFixed(2)},${(20 + Math.sin(a + da * step) * r).toFixed(2)}`);
    }
  }
  return points.join(' ');
}

const GEAR_POINTS = gearPoints(12, 14.5, 18);

function GearWheelIcon() {
  const fill = `${useId()}-brass`;
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <defs>
        <radialGradient id={fill} cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fff2c0" />
          <stop offset="0.5" stopColor="#e0b04a" />
          <stop offset="1" stopColor="#9a6a1c" />
        </radialGradient>
      </defs>
      <polygon points={GEAR_POINTS} fill={`url(#${fill})`} stroke="#5a3a0c" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="11.5" fill="none" stroke="rgba(90, 58, 12, 0.55)" strokeWidth="1" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2 + Math.PI / 5;
        return <ellipse key={i} cx={20 + Math.cos(a) * 7.2} cy={20 + Math.sin(a) * 7.2} rx="2.6" ry="2" fill="#3a2608" />;
      })}
      <circle cx="20" cy="20" r="3.6" fill="#9aaabb" stroke="#26303c" strokeWidth="1.2" />
      {/* El lazo coral de Ada, en el radio de arriba. */}
      <path d="M20 10.6 Q16.4 7.4 15.6 10.8 Q17.6 12.2 20 10.6 Z M20 10.6 Q23.6 7.4 24.4 10.8 Q22.4 12.2 20 10.6 Z" fill="#f2735a" stroke="#8a3524" strokeWidth="0.9" />
    </svg>
  );
}

/** Una estrella de chapa tumbada, con una punta hacia arriba y su remache, en `(x, y)`. */
function caltropStar(x: number, y: number, key: number) {
  return (
    <g key={key} transform={`translate(${x} ${y})`}>
      <path d="M0 0 L9 1.6 L1.4 2.6 L-6.4 5.2 L-1 1.4 L-7.6 -2.2 L0.6 -0.8 Z" fill="#b9c4d0" stroke="#2f3946" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M-1.6 0.4 L0.8 -8 L2 0.6 Z" fill="#f1f5fa" stroke="#2f3946" strokeWidth="1.1" strokeLinejoin="round" />
      <ellipse cx="0" cy="0.6" rx="1.6" ry="1.1" fill="#e0b04a" stroke="#5a3a0c" strokeWidth="0.6" />
    </g>
  );
}

function CaltropsIcon() {
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      {/* El suelo, y tres estrellas de chapa tiradas encima. */}
      <ellipse cx="20" cy="30" rx="18" ry="6.5" fill="rgba(90, 60, 30, 0.3)" />
      <g transform="translate(20 26) scale(1.4) translate(-20 -26)">
        {caltropStar(12, 27, 0)}
        {caltropStar(28, 29.5, 1)}
        {caltropStar(20, 22, 2)}
      </g>
    </svg>
  );
}

/** Los petardos que cuelgan del farolillo de la traca: donde, y su papel, su franja y su contorno. */
const CRACKERS = [
  [9.4, 29.2, '#f0785e', '#fff1d6', '#5e1c10'],
  [16.4, 31.6, '#f6bd3a', '#e8604a', '#5a3806'],
  [23.6, 31.6, '#3dbcae', '#fff1d6', '#0c423e'],
  [30.6, 29.2, '#fff0cc', '#3dbcae', '#5a3c14'],
] as const;

/** La traca (T-120): el farolillo de papel con sus petardos colgando (TK-06). */
function FirecrackerIcon() {
  const outline = '#7a2616';
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      {CRACKERS.map(([x, y, paper, stripe, line]) => (
        <g key={x} stroke={line} strokeLinejoin="round">
          <path d={`M${20 + (x - 20) * 0.6} 23 L${x} ${y - 4}`} fill="none" stroke="#8a6326" strokeWidth="1.4" />
          <path d={`M${x - 1.2} ${y - 3.4} L${x - 2.6} ${y - 6} H${x + 2.6} L${x + 1.2} ${y - 3.4} Z M${x - 1.2} ${y + 3.4} L${x - 2.6} ${y + 6} H${x + 2.6} L${x + 1.2} ${y + 3.4} Z`} fill={paper} strokeWidth="0.9" />
          <rect x={x - 2.6} y={y - 4} width="5.2" height="8" rx="1.6" fill={paper} strokeWidth="1.1" />
          <path d={`M${x - 2} ${y - 0.6} L${x + 2} ${y - 2.2} V${y + 0.4} L${x - 2} ${y + 2} Z`} fill={stripe} stroke="none" />
        </g>
      ))}
      {/* Los gajos de papel, coral y crema, entre dos tablillas. */}
      <ellipse cx="20" cy="15" rx="15" ry="10" fill="#f0785e" />
      <path d="M12.6 6.3 Q4.6 15 12.6 23.7 L16.6 24.7 Q12.4 15 16.6 5.3 Z M23.4 5.3 Q27.6 15 23.4 24.7 L27.4 23.7 Q35.4 15 27.4 6.3 Z" fill="#fff1d6" />
      <ellipse cx="12.4" cy="10.8" rx="3.6" ry="1.7" fill="#ffffff" opacity="0.6" transform="rotate(-28 12.4 10.8)" />
      <ellipse cx="20" cy="15" rx="15" ry="10" fill="none" stroke={outline} strokeWidth="1.5" />
      <rect x="14" y="3.8" width="12" height="3" rx="1.2" fill="#c98d4c" stroke="#4e2f14" strokeWidth="1.1" />
      <rect x="14" y="23" width="12" height="3" rx="1.2" fill="#c98d4c" stroke="#4e2f14" strokeWidth="1.1" />
      {/* El lazo coral de Ada. */}
      <path d="M20 3.6 Q14.6 -1 14 3 Q15.4 6.6 20 3.6 Z M20 3.6 Q25.4 -1 26 3 Q24.6 6.6 20 3.6 Z" fill="#f2735a" stroke="#8a3524" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

function RelocateIcon() {
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      {/* Flecha dorada en arco, de un sitio al otro. */}
      <path d="M8 22 Q20 2 32 18" fill="none" stroke="#5a3d00" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 6.5" />
      <path d="M8 22 Q20 2 32 18" fill="none" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 6.5" />
      <path d="M27.5 16.5 L33.5 19.5 L33 12.8 Z" fill="#ffd23f" stroke="#5a3d00" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Monton de tierra vacio a la izquierda y brote sobre el de la derecha. */}
      <ellipse cx="9" cy="33" rx="7" ry="3.2" fill="#6e4628" stroke="#3a2412" strokeWidth="1.2" />
      <ellipse cx="29" cy="34" rx="8" ry="3.4" fill="#8a5a34" stroke="#3a2412" strokeWidth="1.2" />
      <path d="M29 33 Q28.6 28 29.4 24" fill="none" stroke="#2a6b22" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M29 33 Q28.6 28 29.4 24" fill="none" stroke="#7fd45a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M29.4 25.5 Q24 24.5 22.6 20 Q27.6 20.4 29.4 25.5 Z" fill="#62c046" stroke="#2a6b22" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M29.6 25 Q33.8 22.2 36.4 23.2 Q33.6 27 29.6 25 Z" fill="#62c046" stroke="#2a6b22" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function GrenadeIcon() {
  const fill = `${useId()}-skin`;
  const outline = '#6a0b1c';
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <defs>
        <radialGradient id={fill} cx="0.36" cy="0.34" r="0.78">
          <stop offset="0" stopColor="#ffd9cf" />
          <stop offset="0.45" stopColor="#ff5a6a" />
          <stop offset="1" stopColor="#b3122f" />
        </radialGradient>
      </defs>
      {/* Mecha y su chispa. */}
      <path d="M20 12 Q18 6 25 3.5" fill="none" stroke={outline} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M20 12 Q18 6 25 3.5" fill="none" stroke="#a07040" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="26" cy="3.4" r="3.2" fill="#ffd650" />
      <circle cx="26" cy="3.4" r="1.5" fill="#fffbe0" />
      {/* Cuerpo y corona. */}
      <circle cx="20" cy="25" r="12.5" fill={`url(#${fill})`} stroke={outline} strokeWidth="1.8" />
      <path d="M15.4 14.6 L14.6 10 L17.2 12.4 L20 9 L22.8 12.4 L25.4 10 L24.6 14.6 Z" fill="#c8293d" stroke={outline} strokeWidth="1.4" strokeLinejoin="round" />
      {/* Anilla dorada. */}
      <circle cx="28.6" cy="15.4" r="3" fill="none" stroke={outline} strokeWidth="2.6" />
      <circle cx="28.6" cy="15.4" r="3" fill="none" stroke="#ffc23a" strokeWidth="1.3" />
      {/* Cara. */}
      <ellipse cx="16" cy="24" rx="2.8" ry="3.2" fill="#ffffff" stroke={outline} strokeWidth="0.9" />
      <ellipse cx="24.4" cy="24" rx="2.8" ry="3.2" fill="#ffffff" stroke={outline} strokeWidth="0.9" />
      <circle cx="16.9" cy="24.5" r="1.4" fill="#1d0a12" />
      <circle cx="25.3" cy="24.5" r="1.4" fill="#1d0a12" />
      <path d="M16.5 30 Q20.4 33 24.2 29.6" fill="none" stroke={outline} strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="14.2" cy="19.6" rx="3.2" ry="1.8" fill="rgba(255, 255, 255, 0.5)" transform="rotate(-35 14.2 19.6)" />
    </svg>
  );
}

function IceWallIcon() {
  const fill = `${useId()}-ice`;
  const outline = '#1f5a8a';
  const block = (y: number) => (
    <g key={y}>
      <rect x="9" y={y} width="22" height="10" rx="3" fill={`url(#${fill})`} stroke={outline} strokeWidth="1.5" />
      <path d={`M13 ${y + 8.4} L17 ${y + 1.6}`} stroke="rgba(255, 255, 255, 0.75)" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className="power-icon" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#effbff" />
          <stop offset="0.5" stopColor="#a8e4ff" />
          <stop offset="1" stopColor="#5cb2e6" />
        </linearGradient>
      </defs>
      {block(5)}
      {block(16)}
      {block(27)}
      {/* Nieve en lo alto y dos ojos decididos en el del medio. */}
      <path d="M9.6 7.4 Q12 3.2 17 4.6 Q20 2.6 23 4.4 Q28 3 30.4 7.4 Q26 6.4 23 7.6 Q20 6.2 17 7.6 Q13 6.2 9.6 7.4 Z" fill="#ffffff" stroke="rgba(63, 143, 200, 0.9)" strokeWidth="1" />
      <circle cx="17.6" cy="21" r="1.7" fill="#0f2a44" />
      <circle cx="23.6" cy="21" r="1.7" fill="#0f2a44" />
    </svg>
  );
}
