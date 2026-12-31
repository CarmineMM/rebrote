/**
 * Dibujo animado del bocadillo de un tour (T-013): una escena pequena en bucle que cuenta el paso sin palabras (la carta
 * vuela y brota la planta, las semillas van por su carril, el gusano suelta su moneda...). Las plantas, minas y gusanos
 * son imagenes que compone la escena con sus texturas (regla 3); el resto (cartas, monedas, corazones, ondas) es HUD.
 */
import type { CSSProperties, ReactNode } from 'react';
import { COSTS, ENEMIES } from '../../game/config/balance';
import type { CardId } from '../../game/core/match';
import { refundOf } from '../../game/core/sownActions';
import type { TourArt, TourArtKey } from '../../game/EventBus';
import { CardIcon } from '../Card';
import { HEART_PATH } from '../Lives';
import { PowerIcon } from '../PowerPanel';
import type { PictureId } from './tours';

interface TourPictureProps {
  id: PictureId;
  /** Dibujos compuestos por la escena con las texturas del tablero; mientras no llegan, la carta del HUD. */
  art: TourArt | null;
}

export function TourPicture({ id, art }: TourPictureProps) {
  const pic = (key: TourArtKey, className: string, fallback: ReactNode = null) =>
    art ? <img className={`pic-art ${className}`} src={art[key]} alt="" draggable={false} /> : <span className={`pic-art ${className}`}>{fallback}</span>;
  const plant = (className: string, key: TourArtKey = 'shooter') => pic(key, className, <CardIcon card="shooter" />);
  const worm = (className: string) => pic('worm', className, <span className="pic-worm-fallback" />);
  const card = (kind: CardId, className: string) => (
    <span className={`pic-card is-${kind} ${className}`}>
      <CardIcon card={kind} />
    </span>
  );

  let scene: ReactNode;
  switch (id) {
    case 'sow':
    case 'fireSow':
    case 'iceSow': {
      const kind = id === 'sow' ? 'shooter' : id === 'fireSow' ? 'fire' : 'ice';
      const sprout = id === 'sow' ? plant('pic-at-mound pic-pop') : pic(id === 'fireSow' ? 'fireMine' : 'iceMine', 'pic-at-mound pic-pop is-mine', <CardIcon card={kind} />);
      scene = (
        <>
          {card(kind, 'pic-fly')}
          <span className="pic-mound" />
          {sprout}
        </>
      );
      break;
    }
    case 'lane':
      scene = (
        <>
          <span className="pic-lane" />
          {plant('pic-left')}
          <span className="pic-seed" />
          <span className="pic-seed is-b" />
          <span className="pic-seed is-c" />
          {worm('pic-right pic-flinch')}
        </>
      );
      break;
    case 'coins':
      scene = (
        <>
          {worm('pic-left-mid pic-poof')}
          <span className="coin pic-coin" />
          <span className="pic-balance">
            <span className="coin coin-small" />+{ENEMIES.worm.reward}
          </span>
        </>
      );
      break;
    case 'lives':
      scene = (
        <>
          <span className="pic-edge" />
          {worm('pic-crawl')}
          <span className="pic-hearts">
            {[0, 1, 2].map((i) => (
              <svg key={i} viewBox="0 0 24 24" className={i === 2 ? 'is-lost' : ''}>
                <path d={HEART_PATH} />
              </svg>
            ))}
          </span>
        </>
      );
      break;
    case 'info':
      scene = (
        <>
          {plant('pic-left')}
          <span className="pic-ripple is-on-plant" />
          <span className="pic-ripple is-on-plant is-second" />
          <span className="pic-photo">{plant('pic-photo-art')}</span>
        </>
      );
      break;
    case 'go':
      scene = (
        <>
          <span className="pic-hole" />
          {worm('pic-peek')}
          <span className="pic-alert">!</span>
          {plant('pic-left is-small')}
        </>
      );
      break;
    case 'pick':
      scene = (
        <>
          <span className="pic-tile" />
          {plant('pic-center pic-hop')}
          <span className="pic-ripple is-center" />
        </>
      );
      break;
    case 'levelUp':
      scene = (
        <>
          {plant('pic-center pic-stretch')}
          <span className="medal medal-tier-0 pic-medal">2</span>
          <span className="pic-up" />
          <span className="pic-up is-b" />
        </>
      );
      break;
    case 'fireBoom':
    case 'iceFreeze': {
      const fire = id === 'fireBoom';
      scene = (
        <>
          {pic(fire ? 'fireMineArmed' : 'iceMineArmed', 'pic-left pic-tremble is-mine', <CardIcon card={fire ? 'fire' : 'ice'} />)}
          <span className={`pic-count is-${fire ? 'fire' : 'ice'}`}>2</span>
          <span className={`pic-count is-b is-${fire ? 'fire' : 'ice'}`}>1</span>
          <span className={`pic-blast ${fire ? 'is-fire' : 'is-ice'}`} />
          {worm(`pic-right ${fire ? 'pic-blasted' : 'pic-frozen'}`)}
        </>
      );
      break;
    }
    case 'infuseCard':
      scene = (
        <>
          {card('fire', 'pic-drop')}
          {plant('pic-center pic-swap-a')}
          {plant('pic-center pic-swap-b', 'shooterFire')}
          <span className="pic-glow is-fire" />
        </>
      );
      break;
    case 'infuseMine':
      scene = (
        <>
          {plant('pic-center pic-swap-a')}
          {plant('pic-center pic-swap-b', 'shooterIce')}
          {pic('iceMine', 'pic-slide-in is-mine', <CardIcon card="ice" />)}
          <span className="pic-glow is-ice" />
        </>
      );
      break;
    case 'fuse':
      scene = (
        <>
          {plant('pic-merge-from')}
          {plant('pic-merge-to')}
          {plant('pic-merged', 'shooter2')}
          <span className="pic-ring" />
        </>
      );
      break;
    // Escudo (T-024): el muro brota de la tierra, para los escupitajos que iban a la planta de detras, y la carta sobre
    // una disparadora la vuelve de corteza.
    case 'wallSow':
      scene = (
        <>
          {card('shield', 'pic-fly')}
          <span className="pic-mound" />
          {pic('wall', 'pic-at-mound pic-pop is-wall', <CardIcon card="shield" />)}
        </>
      );
      break;
    case 'wallBlock':
      scene = (
        <>
          {plant('pic-behind is-small')}
          {pic('wall', 'pic-wall-mid pic-brace is-wall', <CardIcon card="shield" />)}
          {pic('spitter', 'pic-spitter pic-spitting is-small', <span className="pic-worm-fallback" />)}
          <span className="pic-spit" />
          <span className="pic-splat" />
        </>
      );
      break;
    case 'shieldInfuse':
      scene = (
        <>
          {card('shield', 'pic-drop')}
          {plant('pic-center pic-swap-a')}
          {plant('pic-center pic-swap-b', 'shooterShield')}
          <span className="pic-glow is-shield" />
        </>
      );
      break;
    // T-037: un muro ya sembrado entra en la disparadora, que se vuelve de corteza (como la mina en `infuseMine`).
    case 'wallInfuse':
      scene = (
        <>
          {plant('pic-center pic-swap-a')}
          {plant('pic-center pic-swap-b', 'shooterShield')}
          {pic('wall', 'pic-slide-in is-wall', <CardIcon card="shield" />)}
          <span className="pic-glow is-shield" />
        </>
      );
      break;
    // T-046: la disparadora se agarra a su monton de tierra, sale de un tiron entre terrones y lo que devuelve vuela al saldo.
    case 'uproot':
      scene = (
        <>
          <span className="pic-mound is-center" />
          {plant('pic-center pic-yank')}
          <span className="pic-clod" />
          <span className="pic-clod is-b" />
          <span className="pic-clod is-c" />
          <span className="coin pic-coin is-uproot" />
          <span className="pic-balance">
            <span className="coin coin-small" />+{refundOf(COSTS.shooter)}
          </span>
        </>
      );
      break;
    // T-064: la carta de la ballesta vuela a la tierra y la ballesta se monta alli, como el muro.
    case 'crossbowSetUp':
      scene = (
        <>
          {card('crossbow', 'pic-fly')}
          <span className="pic-mound" />
          {pic('crossbow', 'pic-at-mound pic-pop is-crossbow', <CardIcon card="crossbow" />)}
        </>
      );
      break;
    // El virote cruza la fila: el primer gusano recibe el golpe entero y los de detras, el suyo, cada uno con su destello.
    case 'crossbowPierce':
      scene = (
        <>
          {pic('crossbow', 'pic-crossbow-left is-crossbow', <CardIcon card="crossbow" />)}
          {worm('is-row pic-row-a')}
          {worm('is-row pic-row-b')}
          {worm('is-row pic-row-c')}
          <span className="pic-bolt" />
          <span className="pic-pierce is-a" />
          <span className="pic-pierce is-b" />
          <span className="pic-pierce is-c" />
        </>
      );
      break;
    // T-111: la carta del Tirachinas vuela y se monta detras de una disparadora.
    case 'slingshotSetUp':
      scene = (
        <>
          {card('slingshot', 'pic-fly is-behind')}
          <span className="pic-mound is-behind" />
          <span className="pic-art pic-behind pic-pop is-slingshot">
            <CardIcon card="slingshot" />
          </span>
          {plant('pic-ahead')}
        </>
      );
      break;
    // La vaina pasa por encima del muro y del gusano pegado a el y revienta en los dos de detras.
    case 'slingshotLob':
      scene = (
        <>
          <span className="pic-art pic-sling-left is-slingshot">
            <CardIcon card="slingshot" />
          </span>
          {pic('wall', 'pic-sling-wall', <CardIcon card="shield" />)}
          {worm('is-lobbed pic-lob-a')}
          {worm('is-lobbed pic-lob-b')}
          <span className="pic-pod-x">
            <span className="pic-pod" />
          </span>
          <span className="pic-pod-burst" />
        </>
      );
      break;
    // T-118: la carta de la dionea vuela y brota de su monton de tierra.
    case 'antiairSow':
      scene = (
        <>
          {card('antiair', 'pic-fly')}
          <span className="pic-mound" />
          <span className="pic-art pic-at-mound pic-pop is-antiair">
            <CardIcon card="antiair" />
          </span>
        </>
      );
      break;
    // Los tres carriles que cubre; las espinas suben a la Dropper del de arriba y al gusano que pasa por el suyo ni lo miran.
    case 'antiairLanes':
      scene = (
        <>
          <span className="pic-cover is-a" />
          <span className="pic-cover is-b" />
          <span className="pic-cover is-c" />
          <span className="pic-art pic-antiair is-antiair">
            <CardIcon card="antiair" />
          </span>
          {worm('is-passing')}
          <span className="pic-jet" />
          <span className="pic-jet is-b" />
          <span className="pic-jet is-c" />
          {art?.dropper && <img className="pic-art pic-dropper" src={art.dropper} alt="" draggable={false} />}
        </>
      );
      break;
    // El paraguas (T-119): la carta va a la disparadora y se abre sobre ella, sin gastar casilla.
    case 'umbrellaCover':
      scene = (
        <>
          {card('umbrella', 'pic-fly')}
          {plant('pic-at-mound')}
          <span className="pic-art pic-umbrella is-opening">
            <CardIcon card="umbrella" />
          </span>
        </>
      );
      break;
    // Una tuerca cae sobre cada una: en la cubierta rebota; a la otra le da y se estremece.
    case 'umbrellaStop':
      scene = (
        <>
          {plant('pic-left')}
          <span className="pic-art pic-umbrella is-worn">
            <CardIcon card="umbrella" />
          </span>
          <span className="pic-nut is-stopped" />
          {plant('pic-hurt-right')}
          <span className="pic-nut is-hit" />
        </>
      );
      break;
    // Elegir las cartas (T-112): la disparadora sale de la bandeja, el Tirachinas cae en su hueco y, al final, las tres saludan.
    case 'cardOut':
    case 'cardIn':
    case 'cardsFree':
      scene = (
        <span className={`pic-tray is-${id}`}>
          <span className="pic-tray-slot">{id === 'cardOut' ? card('shooter', 'pic-tray-out') : card('slingshot', id === 'cardIn' ? 'pic-tray-in' : 'pic-tray-hop')}</span>
          <span className="pic-tray-slot">{card('fire', id === 'cardsFree' ? 'pic-tray-hop is-b' : '')}</span>
          <span className="pic-tray-slot">{card('ice', id === 'cardsFree' ? 'pic-tray-hop is-c' : '')}</span>
        </span>
      );
      break;
    // Poderes (T-021). Recolocar: la disparadora salta en curva de su monton de tierra a otro y brota alli.
    case 'relocate':
      scene = (
        <>
          <span className="pic-power">
            <PowerIcon power="relocate" />
          </span>
          <span className="pic-mound is-left" />
          <span className="pic-mound" />
          <span className="pic-arc" />
          {plant('pic-relocating')}
        </>
      );
      break;
    // Granada: la lanzan desde la izquierda, cae junto al gusano, cuenta 2 y 1 y explota.
    case 'grenade':
      scene = (
        <>
          {pic('grenade', 'pic-grenade is-mine', <PowerIcon power="grenade" />)}
          <span className="pic-count is-grenade">2</span>
          <span className="pic-count is-b is-grenade">1</span>
          <span className="pic-blast is-grenade" />
          {worm('pic-right pic-blasted')}
        </>
      );
      break;
    // Muro de hielo: tres bloques brotan en columna y el gusano que llega se para en seco ante ellos.
    case 'iceWall':
      scene = (
        <>
          {pic('iceBlock', 'pic-ice is-back', <PowerIcon power="iceWall" />)}
          {pic('iceBlock', 'pic-ice is-mid', <PowerIcon power="iceWall" />)}
          {worm('pic-bump')}
          {pic('iceBlock', 'pic-ice is-front', <PowerIcon power="iceWall" />)}
        </>
      );
      break;
    // Rueda dentada (T-081): rueda de izquierda a derecha por el carril y cada gusano de la fila da un respingo al pasarle
    // por encima. La planta del carril ni se entera.
    case 'gearWheel':
      scene = (
        <>
          {plant('pic-left pic-wheel-plant')}
          {worm('is-row pic-row-a pic-wheeled')}
          {worm('is-row pic-row-b pic-wheeled')}
          {worm('is-row pic-row-c pic-wheeled')}
          {pic('gearWheel', 'pic-wheel', <PowerIcon power="gearWheel" />)}
        </>
      );
      break;
    // Abrojos (T-081): caen al suelo con un tintineo y el gusano que los cruza da saltitos de dolor, sin pararse.
    case 'caltrops':
      scene = (
        <>
          {pic('caltrops', 'pic-caltrops', <PowerIcon power="caltrops" />)}
          {worm('pic-right pic-pricked')}
        </>
      );
      break;
    // La traca (T-120): sube, revienta donde vuela Dropper, que se va por arriba, y las chispas caen sobre el gusano.
    case 'firecracker':
      scene = (
        <>
          <span className="pic-art pic-firecracker">
            <PowerIcon power="firecracker" />
          </span>
          <span className="pic-pop-flower" />
          {[0, 1, 2].map((i) => (
            <span key={i} className={`pic-spark is-${'abc'[i]}`} />
          ))}
          {art?.dropper && <img className="pic-art pic-dropper is-scared" src={art.dropper} alt="" draggable={false} />}
          {worm('pic-sparked')}
        </>
      );
      break;
    // A toda marcha (T-106): el girasol de luz se enciende detras de la disparadora, que dispara el doble.
    case 'fullThrottle':
      scene = (
        <>
          <span className="pic-lane" />
          <span className="pic-throttle">
            <PowerIcon power="fullThrottle" />
          </span>
          {plant('pic-left')}
          <span className="pic-seed is-rushed" />
          <span className="pic-seed is-b is-rushed" />
          <span className="pic-seed is-c is-rushed" />
          {worm('pic-right pic-flinch')}
        </>
      );
      break;
  }

  return (
    <span className={`tour-pic is-${id}`} aria-hidden="true" style={art?.ground ? ({ '--pic-ground': `url(${art.ground})` } as CSSProperties) : undefined}>
      {scene}
    </span>
  );
}
