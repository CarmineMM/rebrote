# [Brote] Brote 9, Nimda, en preparación: la despedida de las tropas de siempre

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-089 (el brote 8 cerrado)
- **Bloquea a:** T-093, T-094 y T-096
- **Origen:** conversación de diseño del 23 dic 2026; diseño en `docs/specs/14-brote-9-nimda.md`

## 1. Contexto

El brote 9 entra primero en preparación, con sus rondas y sin jefe, como los brotes 5 a 8. Todavía sin puertas: las tropas que saldrán por ellas salen por la derecha, y T-093 las mueve.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Los brotes están en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) y sus identificadores en `OutbreakId` (`src/game/core/outbreaks.ts:23`). Con `boss: null`, el brote está en preparación y se juega con `?brote=9`.
- El guion que más tropas mezcla es el de Morris (`morrisRounds.ts`), con las de los brotes 1 a 3. El Brick llegó en el 7 (`chernobylRounds.ts`).
- Cada brote que recluta necesita su color en `VARIANT_TINTS` (`src/game/view/troopTint.ts:215`). Usados: sombra, mármol, miel, hierro y, con T-087, granate.
- El nivel fijo de un grupo es `RoundGroup.level`. Las copias de los Copycat llevan su propia tabla (`copyLevels`); sin ella, heredan el nivel de quien las deja.

## 2. Objetivos

- **El brote 9 se juega entero** con `?brote=9`, sin jefe y sin puertas.
- **Es una despedida:** salen todas las familias de los brotes 1 a 7.
- **Deja el guion listo para las puertas:** cada grupo que saldrá por una ya está separado de los demás.

## 3. Alcance

**Incluye:** `nimda` en `OutbreakId` y en `OUTBREAKS`; su guion de 8 rondas en un archivo propio; su color, con tres propuestas en la galería; los avisos de ronda y lo que cuenta Boxer, en español e inglés; su bloque de simulación; las docs.

**No incluye:** las puertas (T-093); el jefe y abrir el brote en la ruta (T-094); las viñetas, los comentarios y la cinemática (T-096); tropas nuevas.

## 4. Decisiones pendientes

Cerrado por Carmine (22 y 23 dic 2026): los niveles, del 5 al 8 y 9 para la escolta; el brote 9 no trae nada nuevo para sembrar ni montar; mismo escenario del viaje; acaba con la cinemática.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| NI-02 | ¿Cuántas rondas? | **Cerrada (23 dic 2026):** a) 8, como los brotes 6 a 8 | Cerrada | **Carmine (23 dic 2026)** |
| NI-03 | ¿Qué nivel llevan las tropas? (regla 14) | **Cerrada (23 dic 2026):** del 5 al 8, y 9 para la escolta del jefe, "para que la batalla sea dura". El reparto por rondas, en la spec 14; el peso de cada nivel, PROVISIONAL: ronda 1 y 2, todas 5; 3, dos del 5 por cada 6; 4, mitad y mitad; 5, dos del 5 y dos del 6 por cada 7; 6, dos del 6 por cada 5 y cada 7; 7, dos del 5 y dos del 6 por cada 7 y cada 8 | Cerrada | **Carmine (23 dic 2026)** |
| NI-04 | El color | Tres propuestas en `/proposals/variantes.html`: a) cobre viejo con verdín, como un picaporte antiguo; b) papel sepia; c) tinta, casi negro con brillo morado | a), comprobando que el verdín no se confunda con el verde neón de los virus | Carmine |
| NI-05 | El nivel de las copias de los Copycat | **Cerrada (23 dic 2026):** a) del 2 al 4 (`from2to4`), como en el brote 7 | Cerrada | **Carmine (23 dic 2026)** |

## 5. Criterios de aceptación

### Rondas

- [ ] `?brote=9` abre el brote 9 con 700 monedas y las rondas de NI-02. En la ruta sale en preparación, detrás de Code Red.
- [ ] En el guion salen las tropas de la tabla de la spec 14, con un margen de un 10 % en las cantidades.
- [ ] Los niveles son los de NI-03: ninguna pasa del 8 en las rondas 1 a 7 y las diez de la escolta son del 9 (`RoundGroup.level`).
- [ ] Todas llevan el color de NI-04 y su nombre de siempre; la ficha dice "Reclutado por Nimda".
- [ ] Ninguna ronda acelera a las tropas.
- [ ] En la ronda 6, el Brick llega por un carril sin puerta.

### Se cuenta

- [ ] Los ocho avisos en `round.notices.nimda`. Los que hablan de puertas se escriben en T-093.
- [ ] `story.lore.nimda`. Propuesta de frase: "¡Ojo, que viene Nimda! En 2001 no entraba por una puerta: entraba por cinco. Y una se la había dejado abierta un pariente de Code Red." Sin decir que es "admin" al revés (NI-01).

### Calidad

- [ ] Números en `balance`, PROVISIONAL (regla 2).
- [ ] Bloque de simulación con nivel base 4 a 8. Sin puertas tiene que salir fácil (en el borrador, 9 de 14 con nivel base 4 y todas con el 5): es la línea de base para medir T-093.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Doce tipos de tropa en el mismo brote** cargan más texturas teñidas que nunca (`troopPretint.ts`). Mirar lo que tarda en cargar en un móvil.
- **El Minstrel, los Lurker y el Skipper con el mismo color:** comprobar que se distinguen entre ellos.
- **Una tropa de nivel 8 suelta en la ronda 7** aguanta tres veces lo que una de nivel 5. Que la medallita se vea desde lejos.
- **Rejugar los brotes 1 a 8 con el 9 vencido:** nada cambia; este brote no desbloquea nada.

## 7. Objetivo final con ejemplos

- **Ronda 1:** 15 tropas entre gusanos y Copycat, color cobre, de nivel 5.
- **Ronda 7:** 39 tropas de ocho tipos, del nivel 5 al 8.
- **Ronda 8:** ocho acorazados y dos Copycat de nivel 9.
- **Error a evitar:** un Lurker que no se distingue de un gusano por el color.

## 8. Cómo probarlo (QA)

1. `?brote=9&nivelbase=6` y jugar las 8 rondas.
2. Tocar una tropa de cada tipo y leer su ficha.
3. `/proposals/variantes.html`, comparar los tres colores con las tropas quemadas y frenadas.
