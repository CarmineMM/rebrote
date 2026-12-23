/**
 * Punto de entrada de la aplicacion: instala los efectos de sonido (T-014) y la musica (T-015), escucha la instalacion y
 * las versiones nuevas (T-029) y monta `App` de React con `styles.css`.
 */
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { music } from './game/audio/music';
import { narration } from './game/audio/narration';
import { sfx } from './game/audio/sfx';
import { pwaInstall } from './pwa/install';
import { pwaUpdate } from './pwa/update';
import './styles.css';

// Efectos de sonido (T-014): esperan el primer gesto del jugador y se descargan cuando la portada ya se ve.
sfx.install();
// Musica de fondo (T-015): por el mismo contexto, y se descarga despues de los efectos.
music.install();
// Voces de las cinematicas (T-104): por el mismo contexto; se descargan cuando van a hacer falta.
narration.install();

// Instalable y sin conexion (T-029): el aviso de instalar llega al cargar, antes que React; el service worker, solo en el build.
pwaInstall.listen();
pwaUpdate.start();

// Sin StrictMode a proposito: el doble montaje en desarrollo crearia dos instancias de Phaser.
createRoot(document.getElementById('root')!).render(<App />);
