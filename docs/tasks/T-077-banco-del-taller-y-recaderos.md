# [Refugio] El banco del taller y los recaderos

- **Estado:** Completada (16 dic 2026, 0.25.0)
- **Prioridad:** Baja (sus oficios piden 8 y 11 supervivientes: hacen falta los brotes 7 y 8)
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-076
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` (parte 3)

## 1. Contexto

Los dos últimos oficios del Refugio. El banco del taller produce engranajes, como el semillero produce semillas. Los recaderos hacen que, durante un brote, Patty o Ada asomen a la izquierda con un "¡Hemos conseguido esto!" y le den monedas al jugador para sembrar.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- El semillero (T-075) ya produce por ronda superada y guarda en un cesto que se recoge. El banco es lo mismo con otra moneda: su producción puede ir en el cobro como la del semillero (`seedbedHarvest` y `SeedPayout.seedbed` en `src/game/core/`), y su caja y "Recoger", como el cesto de `src/ui/refuge/RefugePanel.tsx`. El reparto con que empezó la partida, también para los recaderos, es `MatchState.jobs`.
- Los comentarios que no paran el juego son `REMARKS` (`src/ui/story/remarks.ts`): una frase de un personaje en la preparación de una ronda, en un bocadillo pequeño que se va solo. Los pone `useRemark` (`src/ui/story/useRemark.ts`), que espera si hay algo encima (una viñeta, un tour, un aviso, la pausa). Hoy son solo de la historia, con su ronda fija.
- Las monedas de la partida son `MatchState.balance`. Las reglas de la partida son puras y la partida guardada es el `MatchState` entero (reglas 1 y 8).
- La dificultad de cada brote se mide con `npm run sim`, sin nada del Invernadero salvo el nivel base.
- Lo que dejó T-076 (0.24.0): el cobro recibe lo del jugador en un objeto (`SettleContext` en `src/game/core/seeds.ts`: regalos, Taller y Refugio), y lo que da cada oficio en su ficha es `tradeYield(t, language, id, count)` (`RefugePanel.tsx`), que dice algo del semillero y de los exploradores. En el móvil pequeño (568 × 320), el Refugio coloca los oficios según cuántos hay abiertos (`data-open` de `.refuge-trades` en `src/styles/refuge.css`): hay diseño para 1 y 2; con 3 o 4 abiertos hay que darles el suyo.

## 2. Objetivos

- **El banco del taller:** engranajes por ronda superada, en una caja que hay que ir a recoger.
- **Los recaderos:** un regalo de monedas durante el brote, con su posibilidad y su tope.
- **Que no rompa la dificultad:** el regalo es pequeño, se ve venir y los brotes se siguen midiendo sin él.

## 3. Alcance

**Incluye:** los dos oficios en `core` con test y sus números en `balance`; la caja del banco y recogerla; el regalo dentro de la partida, con su bocadillo, su sonido y sus monedas; textos en los dos idiomas; la spec 10 al día.

**No incluye:** otros regalos (plantas, inventos); que los recaderos traigan semillas o engranajes; cambiar los comentarios de la historia.

## 4. Decisiones pendientes

RC-01 a RC-04, cerradas por Carmine el 16 dic 2026 con la recomendación: a), aceptar, a) y a).

Cerradas por Carmine el 15 dic 2026 (spec 10): los números de los dos oficios (RF-11), que el banco se abre con 8 supervivientes y los recaderos con 11 (RF-04), que se produce por rondas superadas (RF-02) y que la dificultad no cuenta con el Refugio (RF-09).

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RC-01 | ¿Quién asoma? | a) Patty y Ada, alternando; b) siempre Ada; c) al azar | a) | **Carmine (16 dic 2026): a)** |
| RC-02 | ¿Qué dicen? | Dos o tres frases cada una, por ejemplo: Patty, "¡Hemos conseguido esto! Úsalo bien."; Ada, "Los recaderos han vuelto. Toma, [nombre]." | Aceptar o cambiar | **Carmine (16 dic 2026): Aceptada** |
| RC-03 | ¿En qué rondas puede salir? | a) En cualquier preparación menos la de la ronda 1 (se acaba de empezar con el saldo entero); b) en todas | a) | **Carmine (16 dic 2026): a)** |
| RC-04 | ¿Y si esa preparación ya tiene un comentario de la historia? | a) El regalo sale después de él, no encima; b) se pierde | a) | **Carmine (16 dic 2026): a)** |

## 5. Criterios de aceptación

### El banco del taller

- [x] Se abre con 8 supervivientes, y se avisa.
- [x] Al acabar una partida, la caja suma 1 engranaje por cada superviviente del banco y por cada 3 rondas superadas, hacia abajo.
- [x] La caja guarda hasta 20. Llena, no suma más.
- [x] "Recoger" pasa lo de la caja al saldo de engranajes. La pantalla de fin de partida dice lo que fue a la caja.

### Los recaderos

- [x] Se abren con 11 supervivientes, y se avisa.
- [x] Al empezar la preparación de una ronda (RC-03), con n supervivientes en los recaderos al empezar el brote: 10 % de posibilidades por cada uno, hasta el 40 %.
- [x] Si sale: Patty o Ada (RC-01) asoman a la izquierda con su frase y el jugador recibe 25 monedas por cada recadero, hasta 100, que puede gastar en esa misma preparación.
- [x] Como mucho 2 regalos por brote.
- [x] El bocadillo no para el juego, espera si hay algo encima y no tapa a un comentario de la historia (RC-04). Las monedas se ven llegar al marcador.
- [x] La tirada y los regalos dados quedan en la partida: cargar una partida guardada no vuelve a tirar la misma preparación.
- [x] Sin nadie en los recaderos, nunca sale.

### Calidad

- [x] Reglas en `core`, puras y con test, con el azar por parámetro; números en `balance`, PROVISIONAL.
- [x] Sube `SAVE_VERSION` y, si hace falta, `PROGRESS_VERSION` (reglas 8 y 11).
- [x] La simulación da lo mismo que antes: el bot juega sin recaderos.
- [x] Sonidos con alternativas (regla 10): el regalo de los recaderos y recoger engranajes.
- [x] Textos en español e inglés (regla 6). La frase con el nombre del jugador va sin él si no lo tiene.
- [x] El bocadillo y el marcador se leen a 568 × 320.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Regalo y partida guardada:** recargar la página en mitad de una preparación no da otro regalo ni quita el dado.
- **Regalo en la última ronda:** vale; es cuando más falta hace.
- **A ×2 de velocidad:** el bocadillo dura lo que tarda en leerse, como los comentarios.
- **Riesgo para la dificultad:** hasta 200 monedas por brote, cuando el brote 6 empieza con 700. Se revisa cuando existan los brotes 7 y 8, que es cuando se podrá llegar a 11 supervivientes.
- **Riesgo de que no se pueda probar jugando:** hoy no se llega a 8 supervivientes. Hace falta un atajo de desarrollo para abrir los oficios, anotado en `guias/desarrollo.md`.

## 7. Objetivo final con ejemplos

- **4 en el banco, brote de 8 rondas acabado:** 7 rondas superadas, 2 grupos de 3: 8 engranajes a la caja.
- **3 recaderos, preparación de la ronda 4:** 30 % de posibilidades; si sale, Patty asoma, "¡Hemos conseguido esto!", y entran 75 monedas.
- **Tercer regalo del mismo brote:** no sale.
- **Error a evitar:** que el regalo llegue en mitad del ataque, o con una viñeta en pantalla.

## 8. Cómo probarlo (QA)

1. Con el atajo de desarrollo, abrir un Refugio con 11 supervivientes.
2. Poner gente en el banco, acabar un brote y recoger la caja.
3. Poner gente en los recaderos y jugar un brote: ver el regalo en alguna preparación y las monedas en el marcador.
4. Recargar en mitad de esa preparación: no se repite.
5. Pasar `npm run sim`: los resultados no cambian.

## 9. Cómo quedó (16 dic 2026, 0.25.0)

- **El banco** es como el semillero con otra moneda: `benchHarvest` y `collectBox` en `src/game/core/refuge.ts`, la caja en `Refuge.box` (`PROGRESS_VERSION` 10) y lo de cada partida en su cobro (`SeedPayout.bench`). En el Refugio, el cesto y la caja son el mismo componente (`Store`, en `RefugePanel.tsx`), y la victoria y la derrota dicen los dos (`SeedbedEarned`).
- **Los recaderos** están en `src/game/core/runners.ts`: `stepRound` tira al empezar cada preparación (sin recaderos no gasta azar, así que `npm run sim` da las mismas tablas que antes) y el regalo espera en `MatchState.runners` (`SAVE_VERSION` 23) hasta que se ve. En pantalla: `BoardRemarks` junta los comentarios de la historia y el regalo (`useRunnerGift`, `RunnerBubble`), que reutiliza el bocadillo de los comentarios (`RemarkBubble`, ahora con `side`) abajo a la izquierda, al lado del panel de inventos si lo hay. Las monedas vuelan al marcador y la escena las cobra con `runnerGiftClaimed`.
- **Si el ataque empieza antes de que se vea el regalo,** sigue esperando a la preparación siguiente (no se tira otro mientras tanto); si la partida acaba, se pierde. No lo decía la task: es lo que pide "nunca en mitad de un ataque".
- **Móvil pequeño:** con 3 o 4 oficios abiertos, los cuatro van en una fila; "Un puesto más" se queda en "+" con su precio y el cesto y la caja, sin su barra. Con sitio para 8 o más, las camas, en una fila.
- **Atajo:** `?refugio=N` (`guias/desarrollo.md`).
- **De paso:** `BoardScene.ts` registra sus oyentes del `EventBus` con una lista, para no pasar de su tope de líneas; `App.tsx` deja los comentarios a `BoardRemarks`.
- **`npm run sim`** ya fallaba antes de esta task en una comprobación del brote 3 (`brain` con `SHIELDED_STRONG`, `outbreaks.sim.ts:141`): sale igual antes y después.
