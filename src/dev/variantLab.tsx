/**
 * Galeria de las variantes de color (T-041, MT-01 y MT-05; T-053, B5-02; T-063, B6-02; T-078, B7-02; T-087, CR-04; T-092, NI-04; T-121, SM-10): `npm run dev` y
 * abrir `/proposals/variantes.html`. Arriba se elige el brote que recluta: el 12 (Slammer, el ultimo, al abrirla), el 9 (Nimda), el 8 (Code Red), el 7 (Chernobyl), el 6 (Melissa),
 * el 5 (Michelangelo) o el 4 (Morris). Sus tropas que vuelven, cada una al lado de su original y de cada propuesta de tinte del brote
 * (`tintsFor`), con la vista del juego y sus botones: andar, atacar, golpe, hielo, fuego, ocultar y caer. Despues se elige de que brote vienen y su nivel (el 5 y el 10
 * llevan aura de plata y de oro, MT-05). Debajo, las fotos de la ficha de todas, por propuesta, y una fila con el tinte de
 * los otros brotes que reclutan, para comparar. Con `?brote=morris` se abre en ese brote. No la ve el jugador
 * (`npm run build` no la incluye), asi que sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { EnemyKind } from '../game/core/combat';
import { outbreakNumber, outbreaksBefore, type OutbreakId } from '../game/core/outbreaks';
import { recruitingOutbreaks, troopHome, troopVariant } from '../game/core/variants';
import { viewFor } from '../game/view/layout';
import { portraitUrl } from '../game/view/portrait';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { VARIANT_TINTS, tintsFor, type TroopTint, type TroopTintId } from '../game/view/troopTint';
import { setLanguage, text } from '../i18n';
import { usePhotoScene } from './catalog/kit';
import { allRosters } from './catalog/roster';
import { TROOP_ACTIONS, TROOP_STAGE, TroopStageScene, type TroopAction, type TroopStageRow } from './catalog/troopStage';
import './shooterLab.css';

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
/** Los brotes que reclutan, del ultimo al primero: el que se esta decidiendo va delante. */
const RECRUITERS: readonly OutbreakId[] = [...recruitingOutbreaks()].reverse();
/** Niveles que se pueden elegir: sin aura, aura de plata (el 5) y de oro (el 10, el de la escolta de un jefe). */
const LEVELS = [1, 5, 10] as const;

/** Lo que pide la direccion (`?brote=morris`), o el primero. */
function initialRecruiter(): OutbreakId {
  const asked = new URLSearchParams(window.location.search).get('brote');
  return RECRUITERS.find((id) => id === asked) ?? RECRUITERS[0];
}

/** Las tropas que vuelven en el brote que recluta, agrupadas por el brote de donde vienen (los que no aportan ninguna, fuera). */
function troopsByHome(recruiter: OutbreakId): Array<{ home: OutbreakId; kinds: EnemyKind[] }> {
  const recruited = allRosters()
    .find((roster) => roster.id === recruiter)
    ?.troops.map((troop) => troop.kind)
    .filter((kind) => troopVariant(kind, recruiter) !== null) ?? [];
  return outbreaksBefore(recruiter)
    .map((outbreak) => ({ home: outbreak.id, kinds: recruited.filter((kind) => troopHome(kind) === outbreak.id) }))
    .filter((group) => group.kinds.length > 0);
}

function stageRows(recruiter: OutbreakId, kinds: readonly EnemyKind[], level: number): TroopStageRow[] {
  return kinds.map((kind) => ({
    kind,
    cells: [{ level, variant: null }, ...tintsFor(recruiter).map((tint) => ({ level, variant: recruiter, tint: tint.id as TroopTintId }))],
  }));
}

const titles = (recruiter: OutbreakId) => ['Original', ...tintsFor(recruiter).map((tint) => `${tint.letter} · ${tint.name}`)];

/** Lo que se pide al pie de cada brote: la decision y por que se recomienda la que usa el juego. */
const ASKS: Partial<Record<OutbreakId, string>> = {
  morris:
    'MT-01: un tinte por brote, igual para las once tropas. Se recomienda A (Sombra): cada tropa conserva su color y se reconoce, todas cambian, y el aura de nivel se lee mejor que en la original. Un tinte de un solo color (se probó un ámbar de terminal) deja casi igual a la tropa que ya era de ese color.',
  michelangelo:
    'B5-02: un tinte por brote, igual para las ocho tropas que vuelven (las de los virus de arranque, B5-01). Carmine eligió A (Mármol blanco): es el que más se lee como la estatua, todas cambian igual de bien y es lo contrario de Sombra, así que no se confunden con las de Morris (la última fila de fotos).',
  melissa:
    'B6-02: un tinte por brote, igual para las cinco tropas que vuelven (la familia del correo: los tres Copycat, el Minstrel y el Skipper, B6-01). Carmine eligió A (Miel): las rayas la leen como la abeja y separan al Copycat escupidor, que ya era amarillo, de su original y del quemado (naranja, con «Fuego»). B se confunde con el Mármol blanco y C, con la Sombra (las últimas filas de fotos).',
  chernobyl:
    'B7-02: un tinte por brote, igual para las cuatro tropas que vuelven (los tres Copycat y el Skipper, B7-01). Carmine eligió A (Hierro): las planchas con remaches la leen como metal forjado, de la misma chapa que el escudo del Brick (T-079), y es la que más se aleja de los otros brotes (las últimas filas de fotos). B se acerca al quemado (naranja, con «Fuego») y C, al Mármol blanco. Con «Hielo», mira que el azul del frenado se sigue leyendo sobre el Hierro.',
  codeRed:
    'CR-04: un tinte por brote, igual para las tres tropas que vuelven (el gusano, el acorazado y el Brick). Carmine lo decidió sin propuestas: granate vino con cresta clara, como espuma. Con «Fuego», mira que el quemado (naranja) se sigue leyendo encima.',
  nimda:
    'NI-04: un tinte por brote, igual para las doce tropas que vuelven. Carmine eligió C (Tinta negra): es la que más cambia a todas y la que más se aleja de los otros brotes (las últimas filas de fotos). Con «Fuego» y «Hielo», mira que el quemado y el frenado se siguen leyendo encima de un cuerpo casi negro. A era la recomendada, por lo de las puertas, y B es la más sosa.',
  slammer:
    'SM-10: un tinte por brote, igual para las cinco tropas que vuelven (el gusano, el acorazado, el Copycat, el Skipper y el Brick). Carmine eligió A (Papel carbón): cuenta que son copias, y es la que más se aleja de los otros brotes (las últimas filas de fotos). Con «Hielo», el cuerpo cambia poco: el frenado se lee por los cristales y el copo.',
};

function VariantLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [quality, setQuality] = useState<QualityLevel>('high');
  const [recruiter, setRecruiter] = useState<OutbreakId>(initialRecruiter);
  const groups = useMemo(() => troopsByHome(recruiter), [recruiter]);
  const [home, setHome] = useState<OutbreakId>(() => troopsByHome(initialRecruiter())[0].home);
  const [level, setLevel] = useState<number>(LEVELS[0]);
  const photos = usePhotoScene();
  const kindsOf = (by: OutbreakId, id: OutbreakId) => troopsByHome(by).find((group) => group.home === id)?.kinds ?? [];
  const tints = tintsFor(recruiter);
  const chosen = VARIANT_TINTS[recruiter];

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
    created.scene.add(TROOP_STAGE, TroopStageScene, true, { quality, rows: stageRows(recruiter, kindsOf(recruiter, home), level), titles: titles(recruiter) });
    game.current = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo al cambiar la calidad: lo demas reinicia la escena sin recrear el juego.
  }, [quality]);

  const show = (nextRecruiter: OutbreakId, nextHome: OutbreakId, nextLevel: number) => {
    setRecruiter(nextRecruiter);
    setHome(nextHome);
    setLevel(nextLevel);
    const rows = stageRows(nextRecruiter, kindsOf(nextRecruiter, nextHome), nextLevel);
    game.current?.scene.getScene(TROOP_STAGE)?.scene.restart({ quality, rows, titles: titles(nextRecruiter) });
  };
  const pickRecruiter = (next: OutbreakId) => show(next, troopsByHome(next)[0].home, level);
  const act = (action: TroopAction) => (game.current?.scene.getScene(TROOP_STAGE) as TroopStageScene | undefined)?.act(action);
  const names = text().info.enemy.names;
  const all = groups.flatMap((group) => group.kinds);
  const photo = (kind: EnemyKind, tint: TroopTint | null) =>
    portraitUrl(photos as Phaser.Scene, {
      kind: 'enemy',
      enemy: kind,
      level,
      enraged: false,
      hasted: false,
      variant: tint ? tint.recruiter : null,
      ...(tint ? { tint: tint.id as TroopTintId } : {}),
    });
  // Debajo de las propuestas, el tinte que usan los otros brotes que reclutan, para ver que no se confunden.
  const others = RECRUITERS.filter((id) => id !== recruiter)
    .map((id) => tintsFor(id).find((tint) => tint.id === VARIANT_TINTS[id]))
    .filter((tint): tint is TroopTint => tint !== undefined);
  const sheet: Array<{ label: string; tint: TroopTint | null }> = [
    { label: 'Original', tint: null },
    ...tints.map((tint) => ({ label: tint.letter, tint })),
    ...others.map((tint) => ({ label: `${tint.name} (brote ${outbreakNumber(tint.recruiter)})`, tint })),
  ];

  return (
    <div className="lab variant-lab">
      <header className="lab-bar">
        <h1>
          Variantes de color <span>tropas que vuelven en el brote {outbreakNumber(recruiter)}, solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          {RECRUITERS.map((id) => (
            <button key={id} className={id === recruiter ? 'is-on' : ''} onClick={() => pickRecruiter(id)}>
              Brote {outbreakNumber(id)}
            </button>
          ))}
        </nav>
        <nav className="lab-tabs">
          {groups.map((group) => (
            <button key={group.home} className={group.home === home ? 'is-on' : ''} onClick={() => show(recruiter, group.home, level)}>
              Del brote {outbreakNumber(group.home)}
            </button>
          ))}
        </nav>
        <nav className="lab-tabs">
          {LEVELS.map((l) => (
            <button key={l} className={l === level ? 'is-on' : ''} onClick={() => show(recruiter, home, l)}>
              Nivel {l}
            </button>
          ))}
        </nav>
        <div className="lab-tools">
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
        <div className="lab-actions">
          {TROOP_ACTIONS.map(([id, name]) => (
            <button key={id} onClick={() => act(id)}>
              {name}
            </button>
          ))}
        </div>
      </header>
      <div className="lab-stage" ref={host} />
      <footer className="lab-notes variant-notes">
        {tints.map((tint) => (
          <p key={tint.id}>
            <b>
              {tint.letter} · {tint.name}
              {tint.id === chosen ? ' (en el juego)' : ''}.
            </b>{' '}
            {tint.idea}
          </p>
        ))}
        <div className="variant-sheet">
          {sheet.map(({ label, tint }) => (
            <div key={tint?.id ?? 'original'} className="variant-row">
              <span className="variant-label">{label}</span>
              {all.map((kind) => (
                photos ? <img key={kind} src={photo(kind, tint)} alt={names[kind]} title={names[kind]} width={72} height={72} /> : <span key={kind} className="variant-wait" />
              ))}
            </div>
          ))}
        </div>
        <p className="lab-ask">
          {ASKS[recruiter]} MT-05: con «Nivel 5» y «Nivel 10» se ve el aura de plata y de oro; «Hielo», «Fuego» y «Ocultar» enseñan que los estados se siguen
          leyendo. El juego usa el que diga `VARIANT_TINTS` en `src/game/view/troopTint.ts`.
        </p>
      </footer>
    </div>
  );
}

setLanguage('es');
createRoot(document.getElementById('root')!).render(<VariantLab />);
