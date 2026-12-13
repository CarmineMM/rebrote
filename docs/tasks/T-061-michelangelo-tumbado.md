# [Jefe] Michelangelo: premio por tumbarlo y más sitio para sembrar

- **Estado:** Completada (13 dic 2026, 0.18.5)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-056
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 13 dic 2026

## 1. Contexto

Dos cambios en el jefe del brote 5. Vaciar la estatua dormida casi no sirve: vuelve llena y suelta 25 monedas, y la ronda sigue igual. Y al despertar deja muy poco sitio: con 5 rondas llega a la columna 3 desde la salida y delante solo caben dos plantas, que no bastan para defenderse.

Hoy (comprobado el 13 dic 2026, en 0.18.4):

- La estatua aparece en `MICHELANGELO.startColumn` = 6 (la 7 contando desde la salida, `src/game/config/balance/bosses.ts:56`) y salta una columna hacia la salida en cada cambio de ronda (`chooseLanding`, `src/game/core/statue.ts:65`). Con 5 rondas despierta en la columna 2: delante quedan la 0 y la 1.
- Dormida, al vaciarse vuelve llena con un 8 % más por disparadora y suelta `MICHELANGELO.sleep.reward` (25) monedas (`refill` en `substep`, `src/game/core/combat.ts:792`; evento `statueRefilled`). No cuenta para acabar la ronda: la ronda sigue hasta que no queda nada por salir ni vivo (`stepRound`, `src/game/core/rounds.ts:599`).
- Cuando cae un jefe, caen con él los demás enemigos (`bossDown`, `combat.ts:1063`) y la ronda deja de sacar grupos (`bossFallen`, `rounds.ts:574`). Es el modelo del fin de ronda en el acto.
- Lo que da cada tropa al caer está en `ENEMIES[kind].reward` (`src/game/config/balance/enemies.ts`); lo que falta por salir, en los grupos del guion desde `RoundState.released` y en `RoundState.waiting`.
- `combat.ts` está en su tope de tamaño (1641 líneas, `SIZE_LIMITS`): lo nuevo va en un archivo propio.

## 2. Objetivos

- Que tumbar la estatua deprisa valga la pena: acaba la ronda y paga lo que quedaba por ganar, con un extra.
- Que la pelea final deje sitio para defenderse: al menos las tres primeras columnas libres delante del jefe.
- Dejar escrita la regla para los jefes que avanzan por el tablero.

## 3. Alcance

**Incluye:** la regla de tumbarla en `core` con test, su número en `balance`, la columna de aparición, la regla de las tres columnas (escrita y con test), lo que se ve y suena al tumbarla, la ficha, la simulación y la spec al día.

**No incluye:** otros cambios del brote 5 (escolta, guion, saldo inicial), ni un tour: no es una pieza ni un gesto nuevo.

## 4. Decisiones pendientes

Cerradas por Carmine el 13 dic 2026.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MT-01 | ¿Qué es «lo que le faltaría de ganar»? | **Cerrada (13 dic 2026):** la moneda de los enemigos de la ronda que aún no han salido (los del guion y los que esperan fuera), con un 30 % más, redondeado hacia arriba. Sin el goteo | Cerrada | **Carmine (13 dic 2026)** |
| MT-02 | En la ronda final, dormida (hasta que despierta), ¿qué pasa si se vacía? | **Cerrada (13 dic 2026):** como hasta ahora: vuelve llena y suelta 25 monedas. El premio y el fin de ronda solo valen en las rondas de antes | Cerrada | **Carmine (13 dic 2026)** |
| MT-03 | ¿Y los enemigos que siguen en el tablero al tumbarla? | **Cerrada (13 dic 2026):** caen todos, como cuando cae un jefe, y dan su moneda de siempre (sola o al suelo). El premio cubre solo lo que faltaba por salir | Cerrada | **Carmine (13 dic 2026)** |
| MT-04 | ¿Dónde aparece? | **Cerrada (13 dic 2026):** en las casillas más alejadas de la salida: la columna 9 contando desde la salida (la 8 desde 0). Con 5 rondas despierta en la 5 y deja libres las cuatro primeras | Cerrada | **Carmine (13 dic 2026)** |
| MT-05 | Regla para los jefes de esta clase | **Cerrada (13 dic 2026):** un jefe que avanza por el tablero ronda a ronda deja siempre al jugador al menos las tres primeras columnas para sembrar | Cerrada | **Carmine (13 dic 2026)** |

## 5. Criterios de aceptación

### Tumbarla

- [x] Dormida y durante el ataque de una ronda que no es la última, al vaciarse: vuelve llena (con su 8 % por disparadora) y la ronda se acaba en el acto.
- [x] Los enemigos del tablero caen, sin dejar copia, y dan su moneda de siempre.
- [x] Lo que faltaba por salir ya no sale, y se paga de golpe con un 30 % más (MT-01), cobrado solo.
- [x] La ronda cuenta como superada: sus semillas, su celebración y la preparación de la siguiente, con el salto de la estatua.
- [x] En la ronda final (MT-02) y en la preparación, como antes: vuelve llena y suelta 25 monedas.
- [x] Se ve y se suena: el destello de siempre, más brillo, su moneda y el rótulo del premio bajo «¡Ronda N superada!».

### Más sitio

- [x] Aparece en la columna más alejada (MT-04) y despierta con cuatro columnas libres delante.
- [x] La regla de las tres columnas (MT-05) está en `docs/specs/mecanicas/jefes.md` y un test la vigila para todo jefe que duerme en el tablero.

### Calidad

- [x] Reglas en `core` con test; números en `balance`.
- [x] Textos en español e inglés (rótulo y ficha).
- [x] Simulación del brote 5 pasada y anotada en la spec.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12; es un ajuste del jefe: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (13 dic 2026, 0.18.5)

- **Reglas:** `src/game/core/statueTopple.ts` (cuándo la tumba, lo que faltaba por salir, lo que paga y la ronda cortada), con 12 tests en `statueTopple.test.ts`. `stepCombat` la usa al vaciarse la estatua: si la tumba, caen los demás como al caer un jefe (sin copias, se deshacen los versos) y la ronda queda sin nada por salir; `stepRound` la da por superada en su paso siguiente. El evento `statueRefilled` lleva `toppled`. `combat.ts` encoge (pasa a `statueTopple.ts` lo de rellenar la estatua) y su tope baja a 1632 líneas. `MatchState` no cambia: sin subir `SAVE_VERSION`.
- **Números:** `MICHELANGELO.startColumn` 8 y `MICHELANGELO.sleep.toppleBonusPercent` 30; la regla de las tres columnas, `BOSS_FREE_COLUMNS`, con un test que recorre los saltos de todo jefe que duerme en el tablero.
- **Lo que se ve:** al tumbarla, la estatua destella más y suelta esquirlas; la moneda sale de ella, siempre cobrada sola (nunca al suelo, para no perder un premio grande), y el rótulo «¡Premio por rapidez! +N» va en la celebración del centro, en la línea del premio de estreno y en el dorado de la moneda. Encima de la estatua lo tapaba en 568 × 320 el aviso de la ronda siguiente. Comprobado en pantalla a 1600 × 900 y 568 × 320.
- **Lo que suena:** el destello de siempre (`statueRefill`); los que caen con ella no suenan aparte, como con un jefe, y luego suena la ronda superada. Sin sonido nuevo.
- **Ficha:** una fila más con la estatua dormida, «Si la vacías · Acaba la ronda», y su descripción lo cuenta. Sin tour: no es una pieza ni un gesto nuevo.
- **Simulación** (en `08-brote-5-michelangelo.md`, «Simulación (T-061)»): el bot la tumba de 1,3 a 3,1 veces por partida según el nivel base (unas 260 a 340 monedas cada vez), los ataques de las rondas 2 a 4 bajan de 102-159 s a 30-88 s y la pelea final ya se gana con dos disparadoras normales de nivel 5 (70 s; con hielo y fuego, 49 s). Una partida ganada con nivel base 5, la primera del brote; los bots siguen perdiendo las vidas con las tropas de la ronda 5.

## 6. Casos límite y riesgos

- Tumbarla cuando ya salió todo el guion: el premio es 0 y la ronda acaba igual; los del tablero caen con su moneda.
- Que se vacíe dos veces en el mismo fotograma (mucho daño de golpe): la segunda ya no tiene nada por salir y paga 0.
- Una quemadura que la vacía en la preparación: no la tumba (no hay ronda en marcha que acabar).
- Versos en vuelo al tumbarla: se deshacen, como al caer un jefe. Un escupitajo ya lanzado acaba su vuelo, también como al caer un jefe.
- Riesgo de balance: con cuatro columnas delante la pelea final es más fácil. Se mide con `npm run sim`.

## 7. Objetivo final con ejemplos

- **Ronda 1, con dos Copycat fuera** (comprobado en pantalla): faltan por salir 360 monedas de tropas. El jugador vacía la estatua: los dos Copycat caen con sus +15, de la estatua sale +468 (360 × 1,3) y en el centro «¡Ronda 1 superada!», sus semillas y «¡Premio por rapidez! +468». Empieza la preparación de la ronda 2 con la casilla del salto marcada.
- **Ronda 5, a los 30 s:** el jugador la vacía antes de que despierte: vuelve llena, suelta 25 y la ronda sigue.
- **Ronda 1:** la casilla marcada está en la columna más alejada; en la ronda 5 despierta en la 5 desde la salida.

## 8. Cómo probarlo (QA)

1. Jugar el brote 5 en desarrollo (`?brote=5`) y vaciar la estatua en la ronda 1 o 2: la ronda acaba, sale el premio y empieza la preparación siguiente.
2. Vaciarla en la ronda 5 antes de que despierte: vuelve llena y la ronda sigue.
3. Llegar a la ronda 5 y ver que despierta con cuatro casillas delante.
