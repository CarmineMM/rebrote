# src/ui: HUD y menús en React

React pinta el HUD y los menús encima del juego; nunca una entidad del juego (regla 3 de `CLAUDE.md` de la raíz). Guía: `docs/guias/graficos/menus.md`, con las listas "HUD o menú nuevo" y "Texto nuevo en pantalla".

- **Con el juego.** Solo por `src/game/EventBus.ts`: la escena avisa (`GameEvents`) y React manda lo que pide el jugador. Una planta o un enemigo en un menú es una imagen que compone la escena (`portrait.ts`). Un test de `src/architecture/` avisa si un archivo de aquí importa Phaser o una escena.
- **Textos.** Con `useText()` y las claves de `src/i18n/` (regla 6 y `docs/guias/idiomas.md`), nunca escritos a mano.
- **Estilos.** En `src/styles/`, un archivo por pantalla o pieza, importados en orden desde `src/styles.css`.
- **Tamaños.** Se prueba a 1600 × 900, 812 × 375 y 568 × 320 (regla 4).
- **Tours.** Lo que señala un tour lleva `data-tour`; los tours, en `tour/` (regla 9).
- **Ajustes del aparato.** Solo `useSettings.ts` usa `localStorage` (`rebrote.ajustes`); lo del jugador va en su perfil (regla 13).
