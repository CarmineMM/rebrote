# [Audio] Música del viaje: la ronda del segundo acto

- **Estado:** Pendiente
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

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MV-01 | ¿Cuál suena? | Tres propuestas en `/tests/musica.html` | Carmine elige de oído, como en T-015 | Carmine |
| MV-02 | ¿El jefe del acto tiene pista nueva? | a) Se queda la de siempre. b) Una nueva | a) Por ahora. Una pista por task: menos que elegir de oído | Carmine |
| MV-03 | ¿Suena también en la cinemática de la salida? | Sí o no | Sí: la cinemática estrena el tema del acto (T-057) | Carmine |

## 5. Criterios de aceptación

### Regla

- [ ] Desde el brote 5, las rondas suenan con la pista nueva; los brotes 1 a 4, con la de siempre.
- [ ] Rejugar un brote del refugio suena como antes.
- [ ] El bucle no tiene salto audible y la pista pesa como las demás.

### Calidad

- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Una pista "heroica" de ronda que se repite 15 minutos cansa más que una tranquila. Que tenga partes que bajen.

## 7. Objetivo final con ejemplos

- **Ronda 3 del brote 5:** suena la del viaje.
- **Ronda 3 del brote 2:** suena la de siempre.

## 8. Cómo probarlo (QA)

1. Escuchar las propuestas en `/tests/musica.html` dos vueltas cada una.
2. Jugar una ronda del brote 5 y una del brote 1.
