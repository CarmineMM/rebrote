/**
 * Barra del jefe (T-008): nombre, estado y vida, con su cara. La de Creeper, un monitor, con su fase y una marca en cada
 * umbral en el que salta de carril (las que ya gasto, apagadas); en la fase 2 se pone roja y late. La de Elk Cloner (T-026),
 * un disquete, con una nota por verso hasta el poema entero (L-03), que se encienden segun recita; mientras anuncia el
 * poema se pone dorada y late. La de Brain (T-039), un cerebro bajo su cupula, dice si esta oculto o descubierto (oculta, se
 * apaga en el morado de la silueta, con los ojos en verde) y marca donde entra en su fase 2. La de Morris (T-042), un ovillo de
 * gusanos, dice cada cuanto suelta uno (MR-07) o, mientras muerde algo sin pararse (MR-06), que va a media marcha; marca donde se
 * retira (T-051) y, mientras lo hace, late y lo dice (bajo tierra, se apaga); al salir curado (RT-06), la barra destella en verde, y
 * despues dice que va con prisa y cuanto. La de Michelangelo (T-056), una placa de marmol: dormido dice que se recupera (no se le
 * puede vencer: al vaciarse vuelve llena) y se ve gris y quieta; despierto se le encienden las grietas y late, y mientras muerde
 * sin pararse lo dice como Morris. La de Melissa (T-065), un sobre con su lacre: tras su escudo, como la de Michelangelo dormido;
 * en la pelea dice que va a saltos y, mientras vuela, que esta en el aire. La de Chernobyl (T-080), un lingote al rojo sobre carbon,
 * marca donde se enfurece y donde se pone al rojo vivo (T-085), y dice si esta fundiendo o brilla el metal que escupio (y entonces
 * late), si forja un Brick o, al rojo vivo, cuanto acelera (y se pone mas roja). La de Code Red (T-089), agua granate con espuma, lleva
 * debajo la marea: un canal de olas que se vacia mientras esta alta y se vuelve a llenar mientras esta baja (`TideGauge`), y late justo
 * antes de cambiar. La de Nimda (T-094), un portero con sus llaves, lleva debajo sus cinco puertas, cada una bajo el tramo de vida que cuesta
 * cerrarla, que se van tachando de derecha a izquierda, y al final unas huellas: lo que le queda a pie (`DoorRow`). La de Sasser (T-101), la noche con un
 * farolillo, lleva debajo lo que falta para cancelarle el reinicio (`CancelMeter`): solo se enciende y se llena mientras cuenta, y marca donde
 * empieza a contar mas seguido. La de Blaster (T-110), un tejado con su catalejo, dice si esta escondido (y entonces se apaga: no le llega nada) o a
 * la vista; mientras apunta lleva debajo su linea de luz, y marca desde donde apunta a dos. La de Slammer (T-123), un cielo de tarde con sus
 * gafas, dice si esta arriba, cae o esta en el suelo, lleva debajo lo que le queda ahi (`DizzyMeter`) y marca donde se enfurece. Lo que pierde se ve primero
 * en claro y luego se va; derrotado, lo dice cada uno a su manera. React solo pinta: la vida vive en core y llega por
 * EventBus.
 */
import { useRef, type CSSProperties } from 'react';
import { BLASTER } from '../game/config/balance';
import type { BossInfo } from '../game/EventBus';
import { formatPercent, formatSeconds } from '../i18n';
import { useBehindBubble } from './useBehindBubble';
import { useText } from './useText';

interface BossBarProps {
  boss: BossInfo;
}

/**
 * La marea de Code Red (T-089), sin numeros: el agua llega hasta donde esta la marea. Alta, baja poco a poco hasta vaciarse; baja, sube
 * hasta llenarse. El punto del borde es el jefe: despierto en lo alto y dormido abajo. Lo que dice, en el rotulo de al lado.
 */
function TideGauge({ tide }: { readonly tide: NonNullable<BossInfo['tide']> }) {
  const level = tide.stage === 'high' ? tide.left : 1 - tide.left;
  const style = { '--tide': `${level * 100}%`, '--tide-step': `${tide.stepMs}ms` } as CSSProperties;
  return (
    <div className="boss-tide" style={style} aria-hidden="true">
      <span className="boss-tide-water" />
      <span className="boss-tide-buoy" />
    </div>
  );
}

/**
 * Las cinco puertas de Nimda (T-094), sin numeros: cada una bajo su tramo de vida, de derecha a izquierda, como se vacia la barra. Las que
 * perdio, tachadas con dos tablas; por la que se asoma, encendida. A la izquierda, el tramo que le queda a pie, con dos huellas.
 */
function DoorRow({ doors }: { readonly doors: NonNullable<BossInfo['doors']> }) {
  const { stage, closed, at } = doors;
  const place = (from: number, to: number) => ({ left: `${to * 100}%`, width: `${(from - to) * 100}%` });
  return (
    <div className="boss-doors" aria-hidden="true">
      {at.map((to, i) => (
        <span key={to} className={`boss-door${i < closed ? ' is-shut' : i === closed && stage === 'peek' ? ' is-lit' : ''}`} style={place(i === 0 ? 1 : at[i - 1], to)}>
          <i />
        </span>
      ))}
      <span className={`boss-door is-afoot${stage === 'afoot' ? ' is-lit' : ''}`} style={place(at[at.length - 1], 0)}>
        <i />
      </span>
    </div>
  );
}

/**
 * Lo que falta para cancelarle el reinicio a Sasser (T-101), sin numeros: se llena con el dano que recibe mientras cuenta y acaba en su boton
 * de encender. Entre cuentas esta apagado: pegarle entonces no cancela nada.
 */
function CancelMeter({ reboot, label }: { readonly reboot: NonNullable<BossInfo['reboot']>; readonly label: string }) {
  const { stage, cancel } = reboot;
  // Aturdido se queda lleno: se le acaba de cancelar.
  const fill = stage === 'stun' ? 1 : cancel;
  const percent = Math.round(fill * 100);
  const live = stage === 'count' ? { role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent } : { 'aria-hidden': true };
  return (
    <div className="boss-cancel" style={{ '--cancel': `${percent}%` } as CSSProperties} {...live}>
      <span className="boss-cancel-fill" />
      <span className="boss-cancel-off" />
    </div>
  );
}

/**
 * La linea de luz de Blaster (T-110), sin numeros: sale de su catalejo mientras apunta y se llena hasta que dispara. Enfurecido lleva dos.
 * Escondido, el canal esta vacio.
 */
function AimWire({ targets }: { readonly targets: number }) {
  return (
    <div className="boss-aim" aria-hidden="true">
      {Array.from({ length: Math.max(1, targets) }, (_, i) => (
        <span key={i} className={`boss-aim-wire${targets > 0 ? ' is-lit' : ''}`} style={{ '--aim': `${BLASTER.aimMs}ms` } as CSSProperties} />
      ))}
    </div>
  );
}

/**
 * Lo que le queda a Slammer en el suelo (T-123), sin numeros: se llena de golpe al tumbarlo y se vacia hasta que se levanta. Mientras vuela esta
 * apagado. Es lo mismo que el anillo que lleva debajo en el jardin.
 */
function DizzyMeter({ dive }: { readonly dive: NonNullable<BossInfo['dive']> }) {
  const style = { '--dizzy': `${dive.left * 100}%`, '--dizzy-step': `${dive.stepMs}ms` } as CSSProperties;
  return (
    <div className="boss-dizzy" style={style} aria-hidden="true">
      <span className="boss-dizzy-left" />
    </div>
  );
}

export function BossBar({ boss }: BossBarProps) {
  const { kind, name, hp, maxHp, enraged, jumpAt, poem, hidden, brood, statue, smelter, tide, doors, reboot, roof, dive } = boss;
  const ref = useRef<HTMLDivElement>(null);
  // En el movil, lo que dice el jefe puede caer detras de su barra: mientras dura, se aclara.
  const behind = useBehindBubble(ref);
  const fraction = Math.max(0, Math.min(1, hp / maxHp));
  const down = hp <= 0;
  const reciting = poem?.warning ?? false;
  const veiled = !down && hidden === true;
  const chewing = !down && (brood?.chewing === true || statue?.chewing === true);
  // Michelangelo (T-056): dormido, la barra se apaga en gris; despierto, sus grietas laten.
  const asleep = !down && statue?.awake === false;
  const awake = !down && statue?.awake === true;
  // Morris (T-051): a mitad de su retirada late en ambar; bajo tierra, ademas, se apaga.
  const retreating = !down && brood?.retreat != null;
  const buried = !down && brood?.retreat === 'buried';
  // Hecha la retirada, sale curado (RT-06) por encima de su marca: la marca sigue gastada y la barra destella en verde.
  const retreated = brood != null && brood.rush !== null;
  const retreatUsed = retreating || retreated;
  const state =
    (down ? ' is-down' : enraged ? ' is-enraged' : reciting ? ' is-reciting' : retreating ? ' is-retreating' : chewing ? ' is-chewing' : '') +
    (veiled ? ' is-hidden' : buried ? ' is-buried' : '') +
    (asleep ? ' is-asleep' : awake ? ' is-awake' : '') +
    (!down && statue?.flying === true ? ' is-flying' : '') +
    (!down && (smelter?.melting === true || smelter?.spitting === true) ? ' is-melting' : '') +
    (!down && smelter?.rush ? ' is-red-hot' : '') +
    (!down && tide ? ` is-${tide.stage}-tide${tide.turning ? ' is-turning' : ''}` : '') +
    // Nimda (T-094): entre puerta y puerta la barra se apaga: no se le puede dar.
    (!down && doors ? ` is-door-${doors.stage}` : '') +
    // Sasser (T-101): contando, sus luces laten; aturdido, se apagan.
    (!down && reboot ? ` is-reboot-${reboot.stage}` : '') +
    // Blaster (T-110): escondido, la barra se apaga; apuntando, late en rojo.
    (!down && roof ? ` is-roof-${roof.stage}` : '') +
    // Slammer (T-123): arriba se apaga un poco; tumbado en el suelo, se enciende: es el momento de pegarle.
    (!down && dive ? ` is-dive-${dive.stage}${dive.dazed ? ' is-dazed' : ''}` : '');
  const t = useText();
  // Michelangelo (T-056): dormido se recupera; despierto, si muerde sin pararse, lo dice como Morris.
  // Melissa (T-065): tras su escudo se recupera; en la pelea, a saltos o en el aire.
  const statueStatus =
    statue && kind === 'melissa'
      ? !statue.awake
        ? t.boss.shield
        : statue.flying
          ? t.boss.flying
          : t.boss.hopping
      : statue
        ? !statue.awake
          ? t.boss.asleep
          : statue.chewing
            ? t.boss.chewing
            : t.boss.awake
        : null;
  const status = down
    ? t.boss.caught[kind]
    : poem
      ? poem.warning
        ? t.boss.poemNow
        : t.boss.poemIn(poem.every - poem.sung)
      : statueStatus !== null
        ? statueStatus
        : hidden !== null
          ? hidden
            ? t.boss.hidden(enraged)
            : t.boss.revealed(enraged)
          : brood
            ? brood.retreat === 'buried'
              ? t.boss.burrowed
              : brood.retreat === 'back'
                ? t.boss.retreating
                : brood.chewing
                  ? t.boss.chewing
                  : brood.rush !== null
                    ? t.boss.rushing(formatPercent(brood.rush - 1))
                    : t.boss.brood(formatSeconds(brood.everyMs))
            : doors
              ? doors.stage === 'peek'
                ? t.boss.atDoor
                : doors.stage === 'away'
                  ? t.boss.behindDoor
                  : t.boss.afoot
            : reboot
              ? reboot.stage === 'count'
                ? t.boss.counting
                : reboot.stage === 'stun'
                  ? t.boss.stunned
                  : t.boss.charging(enraged)
            : roof
              ? roof.stage === 'hidden'
                ? t.boss.behindRoof(enraged)
                : roof.stage === 'aiming'
                  ? t.boss.aiming(roof.targets > 1)
                  : t.boss.inSight
            : dive
              ? dive.stage === 'down'
                ? t.boss.grounded(dive.dazed)
                : dive.stage === 'diving'
                  ? t.boss.diving
                  : t.boss.circling(enraged)
            : tide
              ? tide.stage === 'low'
                ? t.boss.lowTide
                : t.boss.highTide(enraged)
            : smelter?.spitting
              ? t.boss.spitting
              : smelter?.melting
                ? t.boss.smelting(enraged)
                : smelter?.forging
                  ? t.boss.forging(enraged)
                  : smelter?.rush
                    ? t.boss.redHot(formatPercent(smelter.rush - 1))
                    : enraged
                      ? t.boss.phase2
                      : t.boss.phase1;
  const width = { '--boss-hp': `${fraction * 100}%` } as CSSProperties;

  return (
    <div ref={ref} className={`boss-bar is-${kind}${state}${behind ? ' is-behind' : ''}`}>
      <span className="boss-face" aria-hidden="true" />
      <div className="boss-body">
        <div className="boss-label">
          <strong>{name}</strong>
          {/* La clave cambia con el estado: el rotulo salta. */}
          <span key={status} className="boss-phase">
            {status}
          </span>
        </div>
        <div
          className="boss-track"
          style={width}
          role="progressbar"
          aria-label={t.boss.health(name)}
          aria-valuemin={0}
          aria-valuemax={maxHp}
          aria-valuenow={hp}
        >
          <span className="boss-trail" />
          <span className="boss-fill" />
          {retreated && !down && <span className="boss-heal" />}
          {jumpAt.map((threshold) => (
            <span
              key={threshold}
              className={`boss-tick${fraction <= threshold || retreatUsed ? ' is-spent' : ''}`}
              style={{ left: `${threshold * 100}%` }}
            />
          ))}
        </div>
        {tide && !down && <TideGauge tide={tide} />}
        {doors && <DoorRow doors={doors} />}
        {reboot && !down && <CancelMeter reboot={reboot} label={t.boss.cancelMeter} />}
        {roof && !down && <AimWire targets={roof.stage === 'aiming' ? roof.targets : 0} />}
        {dive && !down && <DizzyMeter dive={dive} />}
        {poem && !down && (
          <div className="boss-verses" aria-hidden="true">
            {Array.from({ length: poem.every }, (_, i) => (
              <span key={i} className={`boss-verse${poem.warning || i < poem.sung ? ' is-sung' : ''}`} />
            ))}
            <span className={`boss-verse is-poem${poem.warning ? ' is-sung' : ''}`} />
          </div>
        )}
      </div>
    </div>
  );
}
