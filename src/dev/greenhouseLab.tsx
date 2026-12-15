/**
 * Galeria del Invernadero nuevo (T-074): `npm run dev` y abrir `/proposals/invernadero.html`. El Invernadero de hoy y las
 * tres propuestas (a) El plano, b) Pestañas, c) Tres tarjetas), cada una a 1600 x 900, 812 x 375 y 568 x 320.
 *
 * Cada marco es un `iframe` de ese tamano con la maqueta sola (`?solo=plan`), asi que los `@media` responden como en el
 * juego. Arriba se elige el momento del jugador: antes o despues de vencer a Melissa (IV-02), con o sin partida a medias,
 * y cuantas semillas y engranajes tiene. Se puede fabricar, mejorar y recoger: el progreso vive solo en la pagina. No la
 * ve el jugador (`npm run build` no la incluye), asi que sus textos van en espanol sin `src/i18n/`.
 */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LANGUAGES, setLanguage, type Language } from '../i18n';
import { useLanguage } from '../ui/useText';
import { setupFromParams, setupToParams, type MockSetup } from './greenhouseKit';
import { MOCKUP_IDS, Mockup, type MockupId } from './greenhouseMockups';
import '../styles.css';
import './greenhouseLab.css';
import './greenhouseMockups.css';
import './refugeMock.css';
import './greenhouseVisit.css';

const params = new URLSearchParams(location.search);
const solo = MOCKUP_IDS.find((id) => id === params.get('solo')) ?? null;
setLanguage(LANGUAGES.find((l) => l === params.get('idioma')) ?? 'es');

const INFO: Record<MockupId, { name: string; about: string[] }> = {
  today: {
    name: 'Hoy',
    about: [
      'El Invernadero del juego tal cual, con sus componentes de verdad: el menú a la derecha, Patty asomando y, a la izquierda, el Laboratorio y (con Melissa vencida) el Taller de Ada en dos pestañas. Para comparar: aquí no hay sitio para el Refugio.',
    ],
  },
  plan: {
    name: 'a) El plano',
    about: [
      'El Invernadero visto entero, como un lugar: la mesa de Patty con sus tarros y la lata del vivero, el banco de Ada con la ballesta tal como la tienes mejorada, y el rincón de los supervivientes con su semillero, su cesto y la litera. El menú, pequeño, en la esquina de arriba (la ruta, la historia y la portada, en botones pequeños).',
      'Tocar un sitio es ir allí (elegida, IV-03): la cámara se acerca, el plano se desenfoca y aparece su panel con quien lo lleva abajo a la derecha (Patty, Ada o Boxer), que dice una frase de ayuda; tocarlo dice otra. En el móvil, su retrato pequeño y la frase van en la barra de arriba. "← Invernadero" o Esc vuelve alejándose.',
      'Antes de Melissa solo está la mesa de Patty; donde irán el Taller y el Refugio hay cajas y macetas, y al vencerla aparecen. En el juego la pintaría la escena, y el viaje lo haría su cámara.',
    ],
  },
  tabs: {
    name: 'b) Pestañas',
    about: [
      'La de hoy con una pestaña más: Laboratorio, Taller y Refugio en el sitio de la izquierda, el menú a la derecha y Patty entre los dos. Es la más barata y la que menos cambia para quien ya juega.',
      'Antes de Melissa no hay pestañas, como hoy. Las nuevas llevan "¡Nuevo!" hasta que se abren, y un remache dorado si hay algo que hacer dentro.',
    ],
  },
  cards: {
    name: 'c) Tres tarjetas',
    about: [
      'El menú en fila en el centro y debajo una tarjeta por sitio, con quien lo lleva (Patty, Ada, la gente del Refugio) y su resumen: lo que tienes y lo que puedes hacer ahora. Tocar una tarjeta abre el sitio a pantalla completa, con los saldos arriba y la vuelta al Invernadero.',
      'Antes de Melissa sale una sola tarjeta, la del Laboratorio. Lo que más se lee de un vistazo; el que menos se siente un lugar.',
    ],
  },
};

const FRAMES = [
  { w: 1600, h: 900, s: 0.5 },
  { w: 812, h: 375, s: 1 },
  { w: 568, h: 320, s: 1 },
] as const;

const SEED_OPTIONS = [2400, 0, 99_999] as const;
const GEAR_OPTIONS = [
  { label: '25 (la primera victoria)', value: 25 },
  { label: '0', value: 0 },
  { label: '590 (todo el Taller)', value: 590 },
] as const;

function Gallery() {
  const [tab, setTab] = useState<MockupId>(() => MOCKUP_IDS.find((id) => id === params.get('propuesta')) ?? 'plan');
  const [setup, setSetup] = useState<MockSetup>(() => setupFromParams(params));
  const [round, setRound] = useState(0);
  const language = useLanguage();
  const change = (patch: Partial<MockSetup>) => setSetup((s) => ({ ...s, ...patch }));
  const src = `/proposals/invernadero.html?solo=${tab}&${setupToParams(setup)}&idioma=${language}`;
  return (
    <div className="ghl">
      <header className="ghl-bar">
        <h1>
          Invernadero nuevo <span>T-074</span>
        </h1>
        <nav className="ghl-tabs">
          {MOCKUP_IDS.map((id) => (
            <button key={id} type="button" className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>
              {INFO[id].name}
            </button>
          ))}
        </nav>
        <div className="ghl-tools">
          <button type="button" className={setup.melissa ? '' : 'is-on'} onClick={() => change({ melissa: false })}>
            Antes de Melissa
          </button>
          <button type="button" className={setup.melissa ? 'is-on' : ''} onClick={() => change({ melissa: true })}>
            Después de Melissa
          </button>
          <button type="button" className={setup.saved ? 'is-on' : ''} onClick={() => change({ saved: !setup.saved })}>
            Partida a medias
          </button>
          <select value={setup.seeds} onChange={(e) => change({ seeds: Number(e.target.value) })} aria-label="Semillas">
            {SEED_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value.toLocaleString('es')} semillas
              </option>
            ))}
          </select>
          <select value={setup.gears} onChange={(e) => change({ gears: Number(e.target.value) })} aria-label="Engranajes" disabled={!setup.melissa}>
            {GEAR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label} engranajes
              </option>
            ))}
          </select>
          {LANGUAGES.map((l: Language) => (
            <button key={l} type="button" className={language === l ? 'is-on' : ''} onClick={() => setLanguage(l)}>
              {l.toUpperCase()}
            </button>
          ))}
          <button type="button" onClick={() => setRound((r) => r + 1)}>
            Volver a empezar
          </button>
        </div>
      </header>
      <main className="ghl-main">
        <section className="ghl-about">
          <h2>{INFO[tab].name}</h2>
          {INFO[tab].about.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <a href={src} target="_blank" rel="noreferrer">
            Abrir a pantalla completa ↗
          </a>
        </section>
        <div className="ghl-frames">
          {FRAMES.map(({ w, h, s }) => (
            <figure key={w} className="ghl-frame">
              <figcaption>
                {w} × {h}
                {s !== 1 && <small> (al {Math.round(s * 100)} %)</small>}
              </figcaption>
              <div className="ghl-screen" style={{ width: w * s, height: h * s }}>
                <iframe key={`${src}:${round}`} title={`${INFO[tab].name} a ${w} × ${h}`} src={src} style={{ width: w, height: h, transform: `scale(${s})` }} />
              </div>
            </figure>
          ))}
        </div>
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
if (solo) {
  document.documentElement.classList.add('ghl-solo');
  root.render(<Mockup id={solo} setup={setupFromParams(params)} />);
} else {
  root.render(<Gallery />);
}
