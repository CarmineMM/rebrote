/**
 * Taller de Ada (T-073, `AdaWorkshop`): las mejoras de los artilugios, pagadas con engranajes, en el Invernadero junto al
 * Laboratorio de Patty. Hoy, la ballesta con su cuerda y su virote. `upgradeStats` y `upgradeChange` dicen en una linea lo
 * que da una mejora en un paso y lo que cambia el siguiente. Desde T-081, debajo, los ingenios de Ada (la rueda dentada y los
 * abrojos), que se fabrican aqui una vez, se mejoran por niveles (0.31.0) y se llevan al brote como los inventos. La traca (T-120) no se
 * fabrica: la da Ada hecha, y su hoja sale desde entonces.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { buildCue, workshopCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { boltDamage, crossbowCost } from '../game/core/gadgets';
import { DEVICES, FIRECRACKER } from '../game/config/balance';
import { caltropsDps, caltropsDurationMs, wheelDamage } from '../game/core/devices';
import { firecrackerDamage } from '../game/core/firecracker';
import type { DeviceId } from '../game/core/powers';
import { carryLimit } from '../game/core/research';
import {
  buildBlocker,
  devicePrice,
  deviceUpgradeBlocker,
  nextDeviceLevel,
  nextUpgradeStep,
  setUpExtra,
  upgradeBlocker,
  upgradeStep,
  upgradeLevel,
  upgradeSteps,
  upgradeValue,
  workshopDevices,
  WORKSHOP_UPGRADE_IDS,
  type WorkshopUpgradeId,
  type Upgrades,
} from '../game/core/workshop';
import { EventBus, GameEvents } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { formatNumber, formatSeconds, type Dictionary } from '../i18n';
import { GearIcon } from './GearIcon';
import { BuyButton, CheerText, type Cheer } from './PattyLab';
import { PowerIcon } from './PowerPanel';
import { UmbrellaOffer } from './UmbrellaOffer';
import { useText } from './useText';

/** Lo que da la mejora `id` en el paso `step`, en una linea, con los numeros de sus reglas: la recarga o el dano. */
export function upgradeStats(t: Dictionary, id: WorkshopUpgradeId, step: number): string {
  if (id === 'cord') return t.workshop.stats.cord(formatSeconds(upgradeValue('cord', step)));
  const damage = upgradeValue('bolt', step);
  return t.workshop.stats.bolt(formatNumber(damage), formatNumber(boltDamage(1, damage)));
}

/** Lo que cambia la mejora `id` del paso `from` al `to`: "De 2,3 s a 1,8 s" o "De 95 a 110 de daño". */
export function upgradeChange(t: Dictionary, id: WorkshopUpgradeId, from: number, to: number): string {
  const [a, b] = [upgradeValue(id, from), upgradeValue(id, to)];
  return id === 'cord' ? t.workshop.next.cord(formatSeconds(a), formatSeconds(b)) : t.workshop.next.bolt(formatNumber(a), formatNumber(b));
}

/**
 * La foto de la ballesta con las mejoras del jugador, compuesta por la escena (React no pinta entidades del juego). Se pide
 * al abrir el Taller, al arrancar la escena y cada vez que cambian las mejoras.
 */
function useWorkshopArt(upgrades: Upgrades): string | null {
  const [art, setArt] = useState<string | null>(null);
  const steps = WORKSHOP_UPGRADE_IDS.map((id) => upgradeStep(upgrades, id)).join(',');
  useEffect(() => {
    const ask = () => EventBus.emit(GameEvents.workshopArtRequested);
    EventBus.on(GameEvents.workshopArt, setArt);
    EventBus.on(GameEvents.sceneReady, ask);
    ask();
    return () => {
      EventBus.off(GameEvents.workshopArt, setArt);
      EventBus.off(GameEvents.sceneReady, ask);
    };
  }, [steps]);
  return art;
}

interface AdaWorkshopProps {
  progress: Progress;
  /** ¿Tiene ya el paraguas (T-119)? Sin el, su chapa no sale. */
  umbrella?: boolean;
  /** Sube un nivel el paraguas; true si se pudo. */
  onUpgradeUmbrella?: () => boolean;
  /** Un paso mas de la mejora `id`; true si se pudo (con los engranajes que hay y sin estar al maximo). */
  onUpgrade: (id: WorkshopUpgradeId) => boolean;
  /** Acaba de llevar la mejora `id` al ultimo nivel (0.37.8): Ada cuenta que montar la ballesta cuesta ahora mas. */
  onMaxed: (id: WorkshopUpgradeId) => void;
  /** Fabrica el ingenio `id` (T-081); true si se pudo (con los engranajes que hay y sin tenerlo). */
  onBuild: (id: DeviceId) => boolean;
  /** Sube un nivel el ingenio `id` (0.31.0); true si se pudo (con los engranajes que hay y sin estar al maximo). */
  onUpgradeDevice: (id: DeviceId) => boolean;
}

/** Lo que hace el ingenio `id` en el nivel `level`, en una linea, con los numeros de sus reglas (T-081). */
export function deviceStats(t: Dictionary, id: DeviceId, level: number): string {
  const stats = t.workshop.devices.stats;
  if (id === 'gearWheel') return stats.gearWheel(wheelDamage(level));
  if (id === 'firecracker') return stats.firecracker(firecrackerDamage(level), FIRECRACKER.span ** 2);
  return stats.caltrops(caltropsDps(level), formatSeconds(caltropsDurationMs(level)));
}

/**
 * El Taller de Ada (T-073): un tablero de herramientas azul vaquero, como el peto de Ada, con latón en las esquinas. A la
 * izquierda, la ballesta sobre el banco, bajo su lampara, como queda con lo mejorado; a la derecha, sus dos mejoras, cada
 * una en su chapa: su nombre, su nivel con lo mejorado en ruedecitas, que hace, lo que da ahora y lo que dara el siguiente, y "Mejorar"
 * con su precio en engranajes. Al mejorar suena lo suyo (`workshopCue`) y salta "¡Nivel 3!" sobre la chapa (0.31.6).
 * Debajo, los ingenios (T-081): cada uno con su dibujo, su chapa y "Fabricar"
 * con su precio en engranajes; fabricado, sus niveles (0.31.0) en ruedecitas y "Mejorar". Las reglas son de `core/workshop.ts`; lo guarda el progreso.
 */
export function AdaWorkshop({ progress, umbrella = false, onUpgradeUmbrella, onUpgrade, onMaxed, onBuild, onUpgradeDevice }: AdaWorkshopProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<WorkshopUpgradeId | DeviceId> | null>(null);
  const art = useWorkshopArt(progress.upgrades);

  const act = (id: WorkshopUpgradeId) => {
    const next = nextUpgradeStep(progress, id);
    if (!next || upgradeBlocker(progress, id) !== null || !onUpgrade(id)) return;
    sfx.play(workshopCue(next.step, upgradeSteps(id)).id);
    setCheer({ id, text: t.workshop.upgraded(upgradeLevel(next.step)), key: Date.now() });
    if (next.step === upgradeSteps(id)) onMaxed(id);
  };

  const actDevice = (id: DeviceId) => {
    const next = nextDeviceLevel(progress, id);
    if (next) {
      if (deviceUpgradeBlocker(progress, id) !== null || !onUpgradeDevice(id)) return;
      sfx.play(workshopCue(next.level, DEVICES.maxLevel).id);
      setCheer({ id, text: t.shop.upgraded(next.level), key: Date.now() });
      return;
    }
    if (buildBlocker(progress, id) !== null || !onBuild(id)) return;
    sfx.play(buildCue().id);
    setCheer({ id, text: t.workshop.devices.built, key: Date.now() });
  };

  return (
    <section className="plab wshop" aria-label={t.workshop.title}>
      <h2 className="plab-title">{t.workshop.title}</h2>
      <p className="plab-hint">{t.workshop.hint}</p>
      <div className="wshop-body">
        <div className="wshop-bench" aria-hidden="true">
          <span className="wshop-lamp" />
          {/* La clave cambia con la foto: la ballesta mejorada entra con un salto. */}
          {art && <img key={art} className="wshop-photo" src={art} alt="" width={200} height={200} draggable={false} />}
          <span className="wshop-table" />
          <span className="wshop-tag">{t.workshop.gadget}</span>
        </div>
        <ul className="wshop-upgrades">
          {WORKSHOP_UPGRADE_IDS.map((id, i) => (
            <UpgradeOffer key={id} id={id} index={i} progress={progress} cheer={cheer?.id === id ? (cheer as Cheer<WorkshopUpgradeId>) : null} onAct={() => act(id)} />
          ))}
        </ul>
      </div>
      {umbrella && onUpgradeUmbrella && <UmbrellaOffer progress={progress} onUpgrade={onUpgradeUmbrella} />}
      <h3 className="plab-group wshop-group">{t.workshop.devices.title}</h3>
      <p className="plab-hint wshop-devices-hint">{t.workshop.devices.hint(carryLimit(progress.research))}</p>
      <ul className="wshop-devices">
        {workshopDevices(progress.devices).map((id, i) => (
          <DeviceOffer key={id} id={id} index={i + 2} progress={progress} cheer={cheer?.id === id ? cheer : null} onAct={() => actDevice(id)} />
        ))}
      </ul>
    </section>
  );
}

/** Los pasos de una mejora, tambien los de la horquilla del Tirachinas (T-113), o los niveles de un ingenio, en ruedecitas: los que tiene, de acero azulado; los que faltan, en sombra. */
export function StepCogs({ step, max, label }: { step: number; max: number; label: string }) {
  return (
    <p className="wshop-steps" aria-label={label} title={label}>
      {Array.from({ length: max }, (_, i) => (
        <GearIcon key={i} className={i < step ? 'is-on' : 'is-off'} />
      ))}
    </p>
  );
}

/** Rollo de cuerda: una espiral que se abre desde el centro y una punta suelta que sube. */
const ROPE = 'M18 23 A3 3 0 0 1 24 23 A6 5 0 0 1 12 23 A9 7.5 0 0 1 30 23 A12 10 0 0 1 6 23 C4 14 7 8 12 4';

/** Dibujo de cada mejora: la cuerda, un rollo; el virote, su punta. Iconos del menu, no la ballesta del juego. */
function UpgradeIcon({ id }: { id: WorkshopUpgradeId }) {
  if (id === 'cord') {
    return (
      <svg className="wshop-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path className="wshop-icon-rope-edge" d={ROPE} />
        <path className="wshop-icon-rope" d={ROPE} />
      </svg>
    );
  }
  return (
    <svg className="wshop-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="wshop-icon-shaft" d="M4 31 L22 18" />
      <path className="wshop-icon-fletch" d="M4 31 L2 24 L9 27 Z M4 31 L11 33 L8 26 Z" />
      <path className="wshop-icon-head" d="M20 14 L37 4 L27 21 L26 15 Z" />
    </svg>
  );
}

interface UpgradeOfferProps {
  id: WorkshopUpgradeId;
  index: number;
  progress: Progress;
  cheer: Cheer<WorkshopUpgradeId> | null;
  onAct: () => void;
}

/**
 * El sobrecoste del ultimo nivel (0.37.8): antes de comprarlo, a cuanto pasara montar la ballesta; ya comprado, cuanto mas cuesta por el. En
 * los demas niveles no sale. Se queda tambien en el movil, donde lo que dara el siguiente nivel no cabe.
 */
function SetUpExtra({ id, upgrades }: { id: WorkshopUpgradeId; upgrades: Upgrades }) {
  const t = useText();
  const max = upgradeSteps(id);
  const step = upgradeStep(upgrades, id);
  if (step < max - 1) return null;
  const line = step === max ? t.workshop.setUp.now(setUpExtra(id, max)) : t.workshop.setUp.soon(crossbowCost(upgrades), crossbowCost({ ...upgrades, [id]: max }));
  return (
    <p className={`wshop-extra${step === max ? ' is-paid' : ''}`}>
      <span className="coin coin-small" aria-hidden="true" />
      <span>{line}</span>
    </p>
  );
}

/** Una mejora: su dibujo y su chapa de latón con el boton. */
function UpgradeOffer({ id, index, progress, cheer, onAct }: UpgradeOfferProps) {
  const t = useText();
  const step = upgradeStep(progress.upgrades, id);
  const max = upgradeSteps(id);
  const next = nextUpgradeStep(progress, id);
  const name = t.workshop.names[id];
  return (
    <li className={`wshop-offer upgrade-${id}${step > 0 ? ' is-owned' : ''}${step === max ? ' is-maxed' : ''}`} style={{ '--i': index } as CSSProperties}>
      <UpgradeIcon id={id} />
      <div className="wshop-plate">
        <div className="wshop-head">
          <h4 className="plab-name">{name}</h4>
          <StepCogs step={step} max={max} label={t.workshop.level(upgradeLevel(step), upgradeLevel(max))} />
        </div>
        <p className="plab-about">{t.workshop.about[id]}</p>
        <p className="plab-stats">{upgradeStats(t, id, step)}</p>
        {next && (
          <p className="plab-next">
            <strong>{t.workshop.level(upgradeLevel(next.step), upgradeLevel(max))}:</strong> {upgradeChange(t, id, step, next.step)}
          </p>
        )}
        <SetUpExtra id={id} upgrades={progress.upgrades} />
        <BuyButton name={name} action={t.workshop.upgrade} price={next?.cost ?? null} blocker={upgradeBlocker(progress, id)} maxedText={t.workshop.maxed} onClick={onAct} currency="gears" />
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}

interface DeviceOfferProps {
  id: DeviceId;
  index: number;
  progress: Progress;
  cheer: Cheer<WorkshopUpgradeId | DeviceId> | null;
  onAct: () => void;
}

/** Un ingenio (T-081): su dibujo, el del panel de la partida, y su chapa de laton con "Fabricar" o, si ya es tuyo, "Mejorar". */
function DeviceOffer({ id, index, progress, cheer, onAct }: DeviceOfferProps) {
  const t = useText();
  const level = progress.devices[id];
  const owned = level !== undefined;
  const next = nextDeviceLevel(progress, id);
  const max = DEVICES.maxLevel;
  const name = t.hud.powers.names[id];
  return (
    <li className={`wshop-offer wshop-device power-${id}${owned ? ' is-owned' : ''}`} style={{ '--i': index } as CSSProperties}>
      <span className="wshop-device-art" aria-hidden="true">
        <PowerIcon power={id} />
      </span>
      <div className="wshop-plate">
        <div className="wshop-head">
          <h4 className="plab-name">{name}</h4>
          {owned && <StepCogs step={level} max={max} label={t.shop.level(level, max)} />}
        </div>
        <p className="plab-about">{t.workshop.devices.about[id]}</p>
        <p className="plab-stats">{deviceStats(t, id, level ?? 1)}</p>
        {next && (
          <p className="plab-next">
            <strong>{t.shop.next(next.level)}</strong> {deviceStats(t, id, next.level)}
          </p>
        )}
        <BuyButton
          name={name}
          action={owned ? t.workshop.upgrade : t.workshop.devices.build}
          price={owned ? (next?.cost ?? null) : devicePrice(id)}
          blocker={owned ? deviceUpgradeBlocker(progress, id) : buildBlocker(progress, id)}
          maxedText={t.workshop.maxed}
          onClick={onAct}
          currency="gears"
        />
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}
