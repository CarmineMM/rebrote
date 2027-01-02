/**
 * Propuestas de los jefes (T-026): `npm run dev` y abrir `/proposals/jefes.html`. Abre con las tres propuestas de Blaster (T-110, BL-09); tambien las de Sasser (T-101, SS-10), Nimda (T-094, NI-10), Code Red (T-089, CE-07) tambien las de Chernobyl (T-080,
 * CH-02, `CHERNOBYL_DESIGNS`), una por carril andando, que funden lo de delante, forjan un Brick, se enfurecen y se calman cada
 * poco, con Creeper al lado. "Melissa (brote 6)" pone las tres de Melissa (T-065, ML-01, `MELISSA_DESIGNS`), una por carril tras
 * su escudo, que tocan la corneta, vacian el escudo, lo sueltan y lo recogen. "Michelangelo (brote 5)" pone las tres de Michelangelo
 * (T-056, MI-14, `STATUE_DESIGNS`), una estatua por carril que despierta y se vuelve a dormir cada poco, con Creeper al lado para
 * comparar el tamano. "Morris (brote 4)" pone las tres de Morris (T-042, MR-08, `MORRIS_DESIGNS`), una por carril y soltando
 * gusanos, con Creeper al lado para comparar. "Jefes de antes"
 * pone a Creeper y a Elk Cloner lado a lado, Elk Cloner con cada propuesta del aro del disquete (`ELK_HUBS`), y detras las
 * tres propuestas de Brain (T-039, BR-01, `BRAIN_DESIGNS`). Debajo, solo las notas de las que se ven. Usa las vistas del juego, asi que se ve como en una partida. Lo que hace cada jefe en su combate
 * ("Movimientos") esta en el catalogo, `/catalog/jefes.html` (T-040). No la ve el jugador (`npm run build` no la
 * incluye), asi que sus textos van en espanol sin `src/i18n/`.
 *
 * `WormView` y `ElkClonerView` aceptan otro aspecto (`KindLook`) para pintar las propuestas; las cabezas de Elk Cloner
 * salen de `registerElkHubTextures`. Su escena "Movimientos" (`BossMovesScene`) la usa el catalogo de jefes.
 */
import * as Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ELK_HUB, ELK_HUBS } from '../game/view/elkClonerArt';
import { BRAIN_DESIGN, BRAIN_DESIGNS } from '../game/view/brainArt';
import { MORRIS_DESIGN, MORRIS_DESIGNS } from '../game/view/morrisArt';
import { STATUE_DESIGN, STATUE_DESIGNS } from '../game/view/michelangeloArt';
import { MELISSA_DESIGN, MELISSA_DESIGNS } from '../game/view/melissaArt';
import { CHERNOBYL_DESIGN, CHERNOBYL_DESIGNS } from '../game/view/chernobylArt';
import { CODE_RED_DESIGN, CODE_RED_DESIGNS } from '../game/view/codeRedArt';
import { BLASTER_DESIGN, BLASTER_DESIGNS } from '../game/view/blasterArt';
import { NIMDA_DESIGN, NIMDA_DESIGNS } from '../game/view/nimdaArt';
import { SASSER_DESIGN, SASSER_DESIGNS } from '../game/view/sasserArt';
import { viewFor } from '../game/view/layout';
import { SLAMMER_DESIGN, SLAMMER_DESIGNS } from '../game/view/slammer/catalog';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { BOSS_LAB_SCENES, type BossLookShow } from './bossLabKit';
import { BossLooksScene } from './bossLooksScene';
import './shooterLab.css';

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };

function BossLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [quality, setQuality] = useState<QualityLevel>('high');
  const [zoom, setZoom] = useState(false);
  const [show, setShow] = useState<BossLookShow>('slammer');
  const restart = (next: Partial<{ zoom: boolean; show: BossLookShow }>) =>
    game.current?.scene.getScene(BOSS_LAB_SCENES.looks)?.scene.restart({ quality, zoom, show, ...next });

  // El juego se crea con su nivel grafico; cambiarlo lo vuelve a crear, como en el juego.
  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const { renderScale } = QUALITY_PROFILES[quality];
    const bounds = parent.getBoundingClientRect();
    const fit = viewFor(bounds.width / bounds.height);
    const created = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: Math.max(1, Math.round(fit.width * renderScale)),
      height: Math.max(1, Math.round(fit.height * renderScale)),
      backgroundColor: '#1d2b1f',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { powerPreference: 'high-performance' },
      audio: { noAudio: true },
    });
    created.scene.add(BOSS_LAB_SCENES.looks, BossLooksScene, true, { quality, zoom, show });
    game.current = created;
    (window as unknown as { __bossLab?: Phaser.Game }).__bossLab = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo al cambiar la calidad: acercar reinicia la escena sin recrear el juego.
  }, [quality]);

  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          Jefes <span>propuestas de aspecto, solo desarrollo · <a href="/catalog/jefes.html">sus movimientos, en el catálogo</a></span>
        </h1>
        <div className="lab-tools">
          <select
            value={show}
            onChange={(event) => {
              const next = event.target.value as BossLookShow;
              setShow(next);
              restart({ show: next });
            }}
            title="Qué jefes"
          >
            <option value="slammer">Slammer (brote 12)</option>
            <option value="blaster">Blaster (brote 11)</option>
            <option value="sasser">Sasser (brote 10)</option>
            <option value="nimda">Nimda (brote 9)</option>
            <option value="codeRed">Code Red (brote 8)</option>
            <option value="chernobyl">Chernobyl (brote 7)</option>
            <option value="melissa">Melissa (brote 6)</option>
            <option value="michelangelo">Michelangelo (brote 5)</option>
            <option value="morris">Morris (brote 4)</option>
            <option value="earlier">Jefes de antes</option>
          </select>
          <label className="lab-check">
            <input
              type="checkbox"
              checked={zoom}
              onChange={(event) => {
                setZoom(event.target.checked);
                restart({ zoom: event.target.checked });
              }}
            />
            Acercar
          </label>
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
      </header>
      <div className="lab-stage" ref={host} />
      <footer className="lab-notes">
        {/* Solo las notas de lo que se ve: con todas, la escena se quedaba sin sitio. */}
        {show === 'slammer' && (
          <>
            {SLAMMER_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Slammer {option.letter} · {option.name}
                  {option === SLAMMER_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              SM-11 (T-123, cerrada): el aspecto de Slammer, el Relámpago. Es el jefe más pequeño del juego: el Brick del carril de al lado es la medida. Los tres hacen a la vez lo
              mismo: dan vueltas, aplastan una planta y dejan una copia pálida, rebotan en un paraguas y se quedan mareados, encajan golpes y se enfurecen; la copia se rompe contra
              el paraguas. El juego usa el que diga `SLAMMER_DESIGN` en `src/game/view/slammer/catalog.ts` (la A, elegida por Carmine).
            </p>
          </>
        )}
        {show === 'blaster' && (
          <>
            {BLASTER_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Blaster {option.letter} · {option.name}
                  {option.id === BLASTER_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              BL-09 (T-110): ¿qué aspecto tiene Blaster, el Francotirador? Los tres son el mismo gusano azul cobalto y ninguno lleva un arma de verdad: apuntan con trastos que se
              encuentran en un tejado. Hacen a la vez lo mismo: brilla el catalejo, se asoman, apuntan con la línea de luz, disparan, se quedan un momento a la vista, se
              esconden, encajan golpes y se enfurecen. En la partida hay una azotea como la elegida en cada carril, detrás de los agujeros. El juego usa la que diga
              `BLASTER_DESIGN` en `src/game/view/blasterArt.ts` (la A, elegida por Carmine).
            </p>
          </>
        )}
        {show === 'sasser' && (
          <>
            {SASSER_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Sasser {option.letter} · {option.name}
                  {option.id === SASSER_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              SS-10 (T-101): ¿qué aspecto tiene Sasser, el Reinicio? Los tres son un gusano de noche con ocho luces ámbar, que se encienden al pararse a contar y se
              apagan una por segundo. Hacen a la vez lo mismo: andar, morder, contar hasta que se lo cancelan (las luces revientan y se quedan bizcos), contar otra vez
              hasta el final y enfurecerse. El juego usa la que diga `SASSER_DESIGN` en `src/game/view/sasserArt.ts` (de momento, la A, los farolillos) y las otras se
              quedan como referencia. Su pelea de verdad está en la partida (`?brote=10`, ronda 8).
            </p>
          </>
        )}
        {show === 'nimda' && (
          <>
            {NIMDA_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Nimda {option.letter} · {option.name}
                  {option.id === NIMDA_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              NI-10 (T-094): ¿qué aspecto tiene Nimda, el de las Mil Puertas? Carmine eligió la A, el portero (23 dic 2026). Los tres llevan la tinta de sus tropas y de sus puertas: casi negro con brillo morado,
              luz lila y latón. Hacen a la vez lo mismo: asomarse, encajar golpes, irse a la otra puerta (los ojos avisan), perderla de un portazo y salir a pie. El
              juego usa la que diga `NIMDA_DESIGN` en `src/game/view/nimdaArt.ts` y las otras se quedan como referencia.
            </p>
          </>
        )}
        {show === 'codeRed' && (
          <>
            {CODE_RED_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Code Red {option.letter} · {option.name}
                  {option.id === CODE_RED_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              CE-07 (T-089): ¿qué aspecto tiene Code Red, la Marea Roja? Los tres se levantan con la marea alta y se tumban a dormir con la baja, y ninguno es rojo
              puro: granate, rosa de espuma y agua oscura, para que no se confundan con lo que quema. Cada poco hacen a la vez lo siguiente: sacar una oleada,
              dormirse, despertar, morder, enfurecerse y calmarse. El juego usa la que diga `CODE_RED_DESIGN` en `src/game/view/codeRedArt.ts` (de momento, la A, la
              ola) y las otras se quedan como referencia. Su pelea de verdad, con la orilla y las oleadas, está en la partida (`?brote=8`).
            </p>
          </>
        )}
        {show === 'chernobyl' && (
          <>
            {CHERNOBYL_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Chernobyl {option.letter} · {option.name}
                  {option.id === CHERNOBYL_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              CH-02 (T-080): ¿qué aspecto tiene Chernobyl, el Fundidor? Los tres son un fundidor de metal al rojo, con escoria y forja, sin radiación ni símbolos
              nucleares: lo que cambia es el bicho (un escarabajo con su crisol, una babosa de metal fundido o un herrero con cucharón). Cada poco hacen a la vez lo
              siguiente: fundir lo de delante con su chorro, forjar un Brick, enfurecerse y calmarse. Carmine eligió la A, el escarabajo (16 dic 2026); el juego usa
              la que diga `CHERNOBYL_DESIGN` en `src/game/view/chernobylArt.ts` y las otras se quedan como referencia. Lo que hace en su combate (fundir con la casilla al rojo, la escoria, serpentear y forjar) está en el
              catálogo, sin su guardia; con ella, en la partida (`?brote=7`).
            </p>
          </>
        )}
        {show === 'melissa' && (
          <>
            {MELISSA_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Melissa {option.letter} · {option.name}
                  {option.id === MELISSA_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              ML-01 (T-065): ¿qué aspecto tiene Melissa? Las tres son la misma abeja cartera (gorra, saca de cuero con cartas y corneta de posta) y cambia el escudo:
              un sobre gigante con lacre, un panal o un buzón, sin logotipos de correos reales ni de programas. Cada poco hacen a la vez lo siguiente: tocar la corneta,
              vaciar el escudo, soltarlo y recogerlo. Hasta que Carmine elija, el juego usa la A, el sobre (`MELISSA_DESIGN` en `src/game/view/melissaArt.ts`). Lo que hace
              en su combate (volar de casilla, el envío masivo, la pelea a saltos con su sombra) está en el catálogo.
            </p>
          </>
        )}
        {show === 'michelangelo' && (
          <>
            {STATUE_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Michelangelo {option.letter} · {option.name}
                  {option.id === STATUE_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              MI-14 (T-056): ¿qué aspecto tiene Michelangelo? Las tres son una estatua de mármol blanco con forma de bicho (no una persona ni una postura
              famosa), dormida y con cara tierna; cada poco despiertan a la vez: se les encienden las grietas y los ojos. Carmine eligió la A, el pedestal (10 dic 2026); el juego usa la que diga `STATUE_DESIGN` (`src/game/view/michelangeloArt.ts`) y las otras se quedan como referencia. Lo que hace en su combate (saltar de
              casilla, vaciarse y volver llena, despertar y morder al paso) está en el catálogo.
            </p>
          </>
        )}
        {show === 'morris' && (
          <>
            {MORRIS_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Morris {option.letter} · {option.name}
                  {option.id === MORRIS_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              MR-08 (T-042): ¿qué aspecto tiene Morris? Las tres son un gusano enorme que pide perdón todo el rato (sudor, cejas de apuro, bocadillo de consola ámbar), sin
              pantalla, para no confundirse con Creeper, que está al lado. Carmine eligió la A, el enjambre (23 nov 2026); el juego usa la que diga
              `MORRIS_DESIGN` en `src/game/view/morrisArt.ts`. Lo que hace en su combate (morder sin pararse, soltar gusanos, la sobrecarga) está en el catálogo.
            </p>
          </>
        )}
        {show === 'earlier' && (
          <>
            {BRAIN_DESIGNS.map((option) => (
              <p key={option.id}>
                <b>
                  Brain {option.letter} · {option.name}
                  {option.id === BRAIN_DESIGN ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              BR-01 (T-039): las tres van de pie y sin disquete, para no parecerse a Creeper ni a Elk Cloner. Carmine eligió la cúpula (A, 23 nov 2026); las otras se
              quedan como referencia. Botan en su sitio y se ocultan a la vez cada poco (la silueta morada de los Lurker); lo que hace en su combate está en el
              catálogo. El juego usa la que diga `BRAIN_DESIGN` en `src/game/view/brainArt.ts`.
            </p>
            {ELK_HUBS.map((option) => (
              <p key={option.id}>
                <b>
                  {option.letter} · {option.name}
                  {option.id === ELK_HUB ? ' (en el juego)' : ''}.
                </b>{' '}
                {option.about}
              </p>
            ))}
            <p className="lab-ask">
              El aro del centro del disquete de Elk Cloner parecía un tercer ojo. Carmine eligió el mate (C, 22 nov 2026); el juego usa el que diga `ELK_HUB` en
              `src/game/view/elkClonerArt.ts`.
            </p>
          </>
        )}
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<BossLab />);
