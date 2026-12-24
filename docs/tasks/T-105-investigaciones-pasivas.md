# [Invernadero] Investigaciones pasivas: fusionar e infundir curan, y Recolocar impulsa

- **Estado:** Completada (24 dic 2026, 0.35.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-083 (la mesa de investigación), T-081 (los ingenios de Ada)
- **Bloquea a:** ninguna
- **Origen:** pedido de Carmine del 24 dic 2026

## 1. Contexto

La mesa de Patty y Ada solo tiene una investigación, `level10`. Carmine pide dos nuevas, "pasivas" (no se equipan: investigadas, valen en todas las partidas), que hagan que fusionar e infundir curen. Además, Recolocar gana un premio en los niveles 5 y 10, y los dos ingenios de Ada suben su valor base.

Hoy (comprobado el 24 dic 2026, en 0.34.2):

- `RESEARCH` solo tiene `level10` (`src/game/config/balance/shop.ts:44`).
- Fusionar suma la vida de las dos plantas (`fusedPlant`, `src/game/core/match.ts:590`) e infundir conserva la proporción (`infusedPlant`, `:365`): ninguna cura.
- Recolocar da un uso por nivel y cura del todo; no tiene premio en el 5 ni en el 10 (`hasPowerBonus`, `src/game/core/powers.ts:102`).
- La rueda dentada hace 375 de daño en el nivel 1 y los abrojos duran 45 s en todos sus niveles (`src/game/config/balance/devices.ts`).

## 2. Objetivos

- Dos investigaciones de dos niveles: fusionar cura e infundir cura.
- El impulso de Recolocar: cadencia desde el nivel 5, y también daño en el 10.
- Los abrojos y la rueda dentada, con sus valores nuevos.

## 3. Alcance

**Incluye:** las reglas, la mesa con sus dos hojas nuevas, el impulso en el tablero (cómo se ve, cómo suena y su ficha), los textos en los dos idiomas y la documentación.

**No incluye:** un tour nuevo: no hay gesto nuevo (se fusiona, se infunde y se recoloca como siempre) ni `Feature` de ronda; lo cuentan la hoja de la mesa y la etiqueta del invento.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IP-01 | Niveles y precios | **Cerrada (24 dic 2026):** cada una, nivel 1 por 10.000 semillas (cura el 50 %) y nivel 2 por 15.000 (cura el 100 %), desde que se abre la mesa | Cerrada | Carmine |
| IP-02 | El impulso de Recolocar | **Cerrada (24 dic 2026):** +40 % de cadencia desde el nivel 5 y, en el 10, además +80 % de daño, 60 s; solo para lo que dispara | Cerrada | Carmine |
| IP-03 | ¿Cuándo corren los 60 s? | **Cerrada (24 dic 2026):** a) solo en el ataque; b) siempre. Carmine: a) | Cerrada | Carmine |
| IP-04 | ¿Cómo crece la duración de los abrojos? | **Cerrada (24 dic 2026):** a) como el daño (65, 94, 124, 153 y 215 s); b) más suave; c) no crece. Carmine: a) | Cerrada | Carmine |
| IP-05 | Rueda dentada | **Cerrada (24 dic 2026):** 675 en el nivel 1 y la misma proporción por nivel | Cerrada | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Cada investigación tiene dos niveles, el 2 pide el 1, se pagan 10.000 y 15.000 semillas y dos clics seguidos no cobran dos veces.
- [x] Fusionar e infundir (con la carta, una mina o un muro) curan el 50 % o el 100 % de la vida entera de la planta que queda, sin pasarse.
- [x] Recolocar en el nivel 5 da +40 % de cadencia durante 60 s de ataque; en el 10, además +80 % de daño. Vale para disparadoras y ballestas.
- [x] La rueda hace 675, 979, 1283, 1586 y 2228; los abrojos duran 65, 94, 124, 153 y 215 s.
- [x] El impulso va en la partida guardada (`SAVE_VERSION` 40).

### Aspecto y sonido

- [x] Las dos hojas en la mesa, con su dibujo, sus dos niveles y su precio, a 1600 × 900, 812 × 375 y 568 × 320.
- [x] Lo que se cura sube en verde; lo impulsado se ve mientras dura y su ficha lo dice.
- [x] Curar al fusionar o infundir y el impulso tienen su sonido.

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.
