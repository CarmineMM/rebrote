/**
 * Los mandos y las notas de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`. Son `CityLabTools` (luz, fila,
 * nivel, propuesta de cada tropa, 30 comunes, nombres), `CityLabActions` (los botones de la vitrina) y `CityLabNotes` (que mirar
 * en cada propuesta y las decisiones TC-02 a TC-06). Solo con `npm run dev`; sus textos van en espanol sin `src/i18n/`.
 */
import { CITY_TROOPS } from '../game/view/cityTroops/catalog';
import { CITY_ROLES, type CityDesignId, type CityRole } from '../game/view/cityTroops/design';
import { CITY_CHOSEN, CITY_LIGHTS, type CityLabOptions, type CityLight, type CityPicks } from './cityLabKit';
import { CITY_ACTIONS, type CityAction } from './cityLabScenes';

export type CityTab = 'cityShow' | 'citySilhouette' | 'cityBoard';
export const isCityTab = (view: string): view is CityTab => view === 'cityShow' || view === 'citySilhouette' || view === 'cityBoard';

/** Las tres familias: las propuestas con la misma letra. La acorazada solo tiene A y B; en la C sale la A. */
const FAMILIES: ReadonlyArray<readonly [string, CityPicks]> = ['A', 'B', 'C'].map((letter) => {
  const pick = (role: CityRole): CityDesignId => (CITY_TROOPS[role].designs.find((d) => d.letter === letter) ?? CITY_TROOPS[role].designs[0]).id;
  return [letter, { common: pick('common'), armored: pick('armored'), sprayer: pick('sprayer'), spotter: pick('spotter') }] as const;
});

interface ToolsProps {
  view: CityTab;
  options: CityLabOptions;
  row: CityRole | null;
  onChange: (patch: Partial<CityLabOptions>) => void;
  onRow: (row: CityRole | null) => void;
}

export function CityLabTools({ view, options, row, onChange, onRow }: ToolsProps) {
  const { picks } = options;
  return (
    <>
      {view === 'cityShow' && (
        <>
          <select value={row ?? ''} onChange={(event) => onRow((event.target.value || null) as CityRole | null)} title="Fila que se ve">
            <option value="">Las cuatro tropas</option>
            {CITY_ROLES.map((role) => (
              <option key={role} value={role}>
                De cerca: {CITY_TROOPS[role].title.toLowerCase()}
              </option>
            ))}
          </select>
          <select value={options.level} onChange={(event) => onChange({ level: Number(event.target.value) })} title="Nivel: medallita y aura">
            {[1, 5, 10, 20].map((level) => (
              <option key={level} value={level}>
                Nivel {level}
              </option>
            ))}
          </select>
        </>
      )}
      {view === 'citySilhouette' && (
        <button className={options.names ? 'is-on' : ''} onClick={() => onChange({ names: !options.names })}>
          Mostrar nombres
        </button>
      )}
      {view === 'cityBoard' && (
        <>
          <button className={CITY_ROLES.every((role) => picks[role] === CITY_CHOSEN[role]) ? 'is-on' : ''} onClick={() => onChange({ picks: CITY_CHOSEN })}>
            Las elegidas
          </button>
          {FAMILIES.map(([letter, family]) => (
            <button key={letter} className={CITY_ROLES.every((role) => picks[role] === family[role]) ? 'is-on' : ''} onClick={() => onChange({ picks: family })}>
              Familia {letter}
            </button>
          ))}
          {CITY_ROLES.map((role) => (
            <select key={role} value={picks[role]} title={CITY_TROOPS[role].title} onChange={(event) => onChange({ picks: { ...picks, [role]: event.target.value as CityDesignId } })}>
              {CITY_TROOPS[role].designs.map((design) => (
                <option key={design.id} value={design.id}>
                  {CITY_TROOPS[role].displayName} {design.letter}
                </option>
              ))}
            </select>
          ))}
          <button className={options.crowd ? 'is-on' : ''} onClick={() => onChange({ crowd: !options.crowd })}>
            30 comunes
          </button>
        </>
      )}
      {view !== 'citySilhouette' && (
        <select value={options.light} onChange={(event) => onChange({ light: event.target.value as CityLight })} title="Luz de la ciudad">
          {CITY_LIGHTS.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}
    </>
  );
}

export function CityLabActions({ onAct, onPlay }: { onAct: (action: CityAction) => void; onPlay: () => void }) {
  return (
    <div className="lab-actions">
      <button onClick={onPlay}>Demostración</button>
      {CITY_ACTIONS.map(([id, name]) => (
        <button key={id} onClick={() => onAct(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

export function CityLabNotes({ row }: { row: CityRole | null }) {
  const roles = row ? [row] : CITY_ROLES;
  return (
    <footer className="lab-notes city-notes">
      {roles.map((role) => {
        const troop = CITY_TROOPS[role];
        return (
          <section key={role}>
            <b>
              {troop.decision} · {troop.title} («{troop.displayName}»)
            </b>
            {troop.designs.map((design) => (
              <p key={design.id}>
                <b>
                  {design.letter} · {design.name}
                  {design.id === troop.chosen ? ' (elegida)' : ''}.
                </b>{' '}
                {design.about}
              </p>
            ))}
          </section>
        );
      })}
      <p className="lab-ask">
        Carmine eligió el 23 dic 2026 la hormiga, la tapa a la espalda, la araña y la mantis farola (`chosen` en `src/game/view/cityTroops/catalog.ts`); las otras se quedan como referencia. Los
        nombres también están cerrados (TC-06). Entran en el juego con T-098 y, la que dispara de lejos, con Blaster (brote 11).
      </p>
    </footer>
  );
}
