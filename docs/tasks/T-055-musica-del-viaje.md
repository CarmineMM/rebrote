# [Audio] Música del viaje: la ronda del segundo acto

- **Estado:** Completada (10 dic 2026, 0.17.11)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-057
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

Carmine quiere que en el segundo acto la música normal de la ronda cambie a algo más heroico: ya tienen la esperanza de salir y derrotar a la máquina.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- Hay cuatro pistas: `menu`, `round`, `boss` y `heroic` (`MUSIC_TRACKS`, `src/game/config/music.ts:44`). Las fabrica `npm run audio` desde `MUSIC_MANIFEST` (`scripts/audio/manifest.ts`) y se oyen en `/tests/musica.html`.
- La música va por tramos: `MUSIC_STAGES` (`music.ts:95`) tiene uno solo, `defense`, para los cuatro primeros brotes, con su pista de ronda y la del jefe.
- Desde T-054 (0.17.10, ADR-0028), la música va por actos: `MUSIC_STAGES` es un `Record` por acto de `ACTS` (`src/game/core/acts.ts`) y el viaje (`journey`, desde el brote 5) ya tiene su entrada, con las pistas de la defensa. Esta task solo cambia su pista de ronda.
- La heroica suena en la cinemática de la rebelión y en las viñetas que le siguen (`STORY_MUSIC`, `music.ts:102`).

## 2. Objetivos

- Una pista de ronda nueva para el segundo acto, con esperanza y empuje.
- La pista nueva en el tramo del viaje (`MUSIC_STAGES.journey`, que existe desde T-054).
- Que se distinga de la heroica de la rebelión, aunque sean de la misma familia.

## 3. Alcance

**Incluye:** la pista nueva en el manifiesto, el tramo `journey`, propuestas para elegir de oído en `/tests/musica.html`, ADR-0022 al día.

**No incluye:** la música del menú; las viñetas.

## 4. Decisiones

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MV-01 | ¿Cuál suena? | Tres propuestas en `/tests/musica.html` | **Cerrada (10 dic 2026): la recomendada,** «Adventures in Adventureland» (Kevin MacLeod). Las otras dos se quedan como alternativas en la página de prueba | Carmine |
| MV-02 | ¿El jefe del acto tiene pista nueva? | a) Se queda la de siempre. b) Una nueva | **Cerrada (10 dic 2026): a.** Los jefes del viaje suenan con la de siempre | Carmine |
| MV-03 | ¿Suena también en la cinemática de la salida? | Sí o no | **Cerrada (10 dic 2026): sí,** la cinemática estrena el tema del acto. Se hace en T-057 (SA-03 queda cerrada con esto) | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Desde el brote 5, las rondas suenan con la pista nueva; los brotes 1 a 4, con la de siempre.
- [x] Rejugar un brote del refugio suena como antes.
- [x] El bucle no tiene salto audible y la pista pesa como las demás.

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Una pista "heroica" de ronda que se repite 15 minutos cansa más que una tranquila. Que tenga partes que bajen.

## Cómo quedó

- **La pista** (`journey` en `MUSIC_TRACKS` y `MUSIC_MANIFEST`): «Adventures in Adventureland», de Kevin MacLeod (CC BY 4.0), orquesta de aventura con marimba y metales a 135 BPM. Del mismo autor que la heroica pero en 4/4 y con la marimba de la ronda del refugio. Bucle de 72 compases (2:08, de 114,03 a 242,03 s del original) que empieza con un tramo tranquilo de unos 25 s antes de crecer: así baja de vez en cuando. 1,8 MB en OGG y en MP3, como la del menú. Su original va al repositorio (`.gitignore`).
- **El tramo:** `MUSIC_STAGES.journey` es `{ round: 'journey', boss: 'boss' }`. Va por el acto del brote que se juega (`actOf`), así que rejugar un brote del refugio suena como antes.
- **La portada** prepara la de ronda del acto al que ha llegado el jugador (`reachedAct`, nuevo `act` en `musicFor` y `useMusic`): con Morris vencido, la del viaje; si no, la de siempre.
- **Créditos:** la pista sale con «rondas del viaje» / «journey rounds».
- **Propuestas** (`/tests/musica.html`, sección «Ronda del viaje»), bajadas el 10 dic 2026 con permiso de Carmine y elegidas por su ficha: la elegida; «Grassy World Overture (8bit/Orchestral)», de Matthew Pablo (CC BY 3.0, orquesta con chiptune, 48 compases, 1:48); y «The World At Your Door», de Jonathan Shaw (CC BY 3.0, música de viaje de RPG, más tranquila; el original repite la vuelta, así que empalma justo en la muestra, 1:15). Las dos alternativas se quedan en este equipo.
- **Bucles medidos, no oídos:** cromas cada 23 ms entre compases con el tempo de la ficha, y los golpes tras el final y tras el principio del bucle coinciden (a 0 ms en la elegida, con ventana de 8 s). Dos pasadas de `npm run audio` dan los mismos archivos.
- **La página de prueba:** cada botón del motor pide su pista con la regla de verdad (antes «Historia» sonaba como la ronda).
- **Probado** en Chrome sin ventana y silenciado: portada de un jugador nuevo (prepara la de siempre), brote 5 (suena la del viaje), brote 1 (la de siempre), portada con Morris vencido (prepara la del viaje) y la partida del brote 1 reanudada con Morris vencido (la de siempre). Carmine oyó las propuestas y se quedó con la recomendada (MV-01).

## 7. Objetivo final con ejemplos

- **Ronda 3 del brote 5:** suena la del viaje.
- **Ronda 3 del brote 2:** suena la de siempre.

## 8. Cómo probarlo (QA)

1. Escuchar las propuestas en `/tests/musica.html` dos vueltas cada una.
2. Jugar una ronda del brote 5 y una del brote 1.
