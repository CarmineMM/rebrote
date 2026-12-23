# [Brote] Brote 8, Code Red, en preparación: la marea y la aceleración desde la ronda 4

- **Estado:** Completada (23 dic 2026, 0.31.10)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-088, T-089 y la mitad de T-090
- **Origen:** conversación de diseño del 22 dic 2026; diseño en `docs/specs/12-brote-8-code-red.md`

## 1. Contexto

El brote 8 entra primero en preparación, con sus rondas y sin jefe, como los brotes 5, 6 y 7 (T-053, T-063 y T-078). Reutiliza la sobrecarga del brote 4 y tres tropas que ya existen.

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- Los brotes están en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`), hasta `chernobyl`; `OutbreakId`, en `src/game/core/outbreaks.ts:23`. Un brote con `boss: null` está en preparación y se juega con `?brote=8`.
- La sobrecarga la enciende `overload: true` (`hasOverload`, `outbreaks.ts:130`). Su umbral es uno para todos: `OVERLOAD.fullAt`, 24 (`balance/enemies.ts:417`), y lo leen `overloadFill` (`combat.ts:561`) y la barra.
- La velocidad de una ronda es `haste` en su `RoundScript` (`rounds.ts:127`). Los brotes 1 a 4 aceleran cuando el jefe se prepara (+15 y +25 %); los 5 a 7, no. **Ningún brote acelera la ronda del combate.**
- `release` (`rounds.ts`, en `stepRound`) le pasa a todo lo que sale la velocidad de la ronda si su grupo no dice otra: también se la pasaría al jefe.
- `isBossPreparing` y `bossFirstSeenRound` (`rounds.ts:434` a `455`) salen de `bossPreparing`. Hasta ahora, una ronda o dos por brote; aquí serán cuatro.
- El nivel 5 de un enemigo vale ×5,82 desde 0.31.5 (`ENEMY_LEVELS`).
- `combat.ts` está en su tope de líneas (`SIZE_LIMITS`): lo que se le añada tiene que salir de otro sitio.

## 2. Objetivos

- **El brote 8 se juega entero** con `?brote=8`, sin jefe.
- **La marea sube:** pocas tropas al principio, muchas y rápidas al final.
- **La sobrecarga vuelve a verse,** con un umbral propio del brote.
- **El jefe se nota desde la ronda 4,** aunque aún no pelee.

## 3. Alcance

**Incluye:** `codeRed` en `OutbreakId` y en `OUTBREAKS`; su guion de 8 rondas en un archivo propio; el umbral de sobrecarga por brote; su color, granate, en la galería; los avisos de sus rondas y lo que cuenta Boxer, en español e inglés; el bloque de simulación del brote; las docs (`03-ruta-de-brotes.md`, `mecanicas/brotes-y-rondas.md`, `mecanicas/enemigos.md` y la spec 12).

**No incluye:** la inmunidad (T-088); el jefe, su dibujo y abrir el brote en la ruta (T-089); los comentarios de Boxer y Ada (T-090); tropas nuevas; cambiar el umbral del brote 4.

## 4. Decisiones pendientes

Todas cerradas: se puede empezar. Cerrado por Carmine el 22 dic 2026: gusanos, acorazados y Bricks, nada más; todos de nivel 5; la sobrecarga del brote 4; el jefe se asoma en la ronda 4 y acelera como los demás; en las dos últimas acelera un 50 % más; el mismo escenario del viaje.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CR-01 | ¿Cuántas rondas? | **Cerrada (23 dic 2026):** a) 8: 3 para aprender, 3 con el jefe asomado y 2 de marea alta | Cerrada | **Carmine (23 dic 2026)** |
| CR-02 | La aceleración | **Cerrada (23 dic 2026):** a) +25 % en las rondas 4 a 6 y +45 % en la 7 y la 8 | Cerrada | **Carmine (23 dic 2026)** |
| CR-03 | El umbral de la sobrecarga | **Cerrada (23 dic 2026):** a) 14, solo en este brote | Cerrada | **Carmine (23 dic 2026)** |
| CR-04 | El color de sus tropas | **Cerrada (23 dic 2026):** a) granate vino con cresta clara, como espuma. Se comprueba en `/proposals/variantes.html` con el quemado encima | Cerrada | **Carmine (23 dic 2026)** |
| CR-05 | Si alguien entra con nivel base 4 | **Cerrada (23 dic 2026), con la recomendación:** a) entrada suave (17 y 19 gusanos en las rondas 1 y 2). "Nivel recomendado: 5" en la ruta, descartado al cerrar T-089: al jugador no se le dice nada "recomendado" | Cerrada | **Carmine (23 dic 2026)** |

## 5. Criterios de aceptación

### Rondas

- [x] `?brote=8` abre el brote 8 con 700 monedas y las rondas de CR-01. En la ruta sale en preparación, detrás de Chernobyl.
- [x] Solo salen gusanos, acorazados y Bricks, todos de nivel 5, con el color de CR-04 y su nombre de siempre. La ficha dice "Reclutado por Code Red".
- [x] Las cantidades siguen la tabla de rondas de la spec 12, con un margen de un 10 %.
- [x] En la ronda 3 el primer Brick llega por el centro y los gusanos que salen después por su carril se ponen a cubierto.
- [x] Las rondas 1 a 3 van a velocidad normal; las siguientes, con la de CR-02. La ficha de un enemigo dice cuánto va acelerado.

### Sobrecarga

- [x] La barra sale desde la ronda 1 y se llena con el umbral de CR-03. Se apaga al 60 % de ese umbral.
- [x] En el brote 4 se sigue llenando con 24 (hay test).
- [x] La aceleración de la ronda y la de la sobrecarga se multiplican (1,45 × 1,25 = 1,81; hay test).

### Se cuenta

- [x] Los ocho avisos de ronda en `round.notices.codeRed`. El de la 1 dice que vuelve la barra; el de la 4, que Code Red se asoma y todo va más rápido; el de la 7, que la marea sube.
- [x] `story.lore.codeRed`, frase y ficha, sin marca, país ni víctima (CE-01, spec 12). Propuesta de frase: "¡Ojo, que viene Code Red! En 2001 infectó más de 300.000 servidores en menos de un día. Y ni siquiera tocaba el disco."

### Calidad

- [x] Números en `balance`, PROVISIONAL (regla 2). El umbral por brote va en su guion, no en una condición por nombre.
- [x] `outbreaks.sim.ts` tiene el bloque del brote 8 con nivel base 4, 5, 6 y 8. El resultado se anota en la spec 12 junto al del borrador.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El jefe, acelerado sin querer:** al llegar T-089, su grupo tiene que decir su propia velocidad, o saldría con el +45 % de la ronda 8. Conviene dejarlo escrito en la cabecera del guion.
- **Cuatro rondas de jefe asomado:** sin jefe todavía, no se pinta nadie a la derecha. Comprobar que `bossPreparing` con `boss: null` no rompe la vista.
- **La frase de Boxer sale en la ronda 4,** la primera con el jefe a la vista: a mitad de brote, no al final como en los otros. Que no choque con un comentario de T-090.
- **La columna del Brick corre menos que la marea:** los gusanos de su carril se quedan detrás de él y llenan la barra. Es buscado, pero hay que ver que la barra no se quede encendida solo por un Brick.
- **El tope de 60 a la vez:** se roza en la ronda 7 si el jugador va perdiendo.
- **Una tabla de niveles nueva rompe un test:** `enemyLevels.test.ts` exige que las tablas de `ENEMY_LEVELS` sean justo las que tenían equivalente antes de 0.31.5. Con todo en el nivel 5 basta el nivel fijo de cada grupo (`RoundGroup.level`), sin tabla.

## 7. Objetivo final con ejemplos

- **Ronda 1, con nivel base 5:** 17 gusanos en un minuto. La barra no pasa de la mitad.
- **Ronda 7, con nivel base 5:** oleadas de cinco gusanos cada 2 segundos. La barra se llena, todos corren a 1,81 veces su paso y un gusano cruza en 19 s en vez de en 35.
- **Ronda 7, con nivel base 8:** la barra casi no se llena.
- **Error a evitar:** que la barra diga "Sobrecarga" con 14 enemigos en el brote 4.

## 8. Cómo probarlo (QA)

1. `?brote=8&nivelbase=5` y jugar las rondas 1 a 3: velocidad normal.
2. Llegar a la 4: aviso, frase de Boxer y tropas más rápidas.
3. Dejar llenar el césped en la 7 y ver encenderse y apagarse la barra.
4. `?brote=4`: la barra se llena como siempre.
5. `?brote=8&nivelbase=4`: comprobar que da tiempo a jugar varias rondas.
