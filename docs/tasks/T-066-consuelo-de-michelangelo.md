# [Semillas] Regalo de consuelo al perder contra Michelangelo

- **Estado:** Completada (14 dic 2026, 0.21.1)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-056
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

Michelangelo es un jefe bastante difícil (en la simulación de T-056 ningún bot gana el brote 5). Para consolar al jugador que pierde contra él, Carmine decidió el 14 dic 2026 regalarle semillas: 500 la primera vez que pierde contra él y 800 la segunda. Después, nada más.

Hoy (comprobado el 14 dic 2026, en 0.21.0):

- Al perder solo se cobra el 25 % de lo que dieron las rondas (C-04, `SEEDS.defeatPercent`, `src/game/config/balance/match.ts:104`; `seedPayout`, `src/game/core/seeds.ts:149`).
- El cobro lo pasa al progreso permanente la escena, en una sola escritura (`settle`, `src/game/scenes/BoardScene.ts:1403`; `recordMatchEnd`, `src/game/progress.ts`).
- Los premios propios de un brote van en su entrada de `OUTBREAKS` (`victoryBonus` de Morris, T-052, `src/game/config/balance/outbreaks.ts:86`).
- Michelangelo está en el tablero desde la ronda 1, dormido, y despierta cuando sale su grupo en la ronda 5 (`release` de `stepRound`, `src/game/core/rounds.ts:573`).
- `Progress` no cuenta derrotas: hay que añadir un campo y subir `PROGRESS_VERSION` (regla 11).

## 2. Objetivos

- Que perder contra Michelangelo duela menos las dos primeras veces.
- Sin abrir una forma de sacar semillas perdiendo a propósito: solo cuenta la pelea final y solo dos veces.

## 3. Alcance

**Incluye:** el regalo en las reglas de semillas, con test; la cuenta de regalos recibidos en el progreso de cada jugador; su línea en la pantalla de derrota, en los dos idiomas; spec y task al día.

**No incluye:** regalos en otros brotes (el dato admite ponerlos, pero hoy solo lo tiene el 5), sonido ni tour propios (no es una mecánica ni un gesto: es una línea más del cobro).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CM-01 | ¿Qué derrotas cuentan como "perder contra él"? | **Cerrada (14 dic 2026):** solo las de la pelea final, con Michelangelo ya despierto (su grupo de la ronda 5 ya salió). Las de antes no regalan nada | Cerrada | **Carmine (14 dic 2026)** |
| CM-02 | ¿Cuenta también si ya lo venció antes? | **Cerrada (14 dic 2026):** sí: cuentan las dos primeras derrotas en la pelea final, haya ganado antes o no. **Cambiada en T-072 (15 dic 2026):** ya vencido, solo los 500 | Cerrada | **Carmine (14 dic 2026)** |
| CM-03 | ¿Dónde se guarda la cuenta? | **Cerrada (14 dic 2026):** en `Progress` (campo nuevo), subiendo `PROGRESS_VERSION`: lo guardado con la versión anterior se descarta (regla 11) | Cerrada | **Carmine (14 dic 2026)** |

## 5. Criterios de aceptación

### Regla

- [x] La primera derrota en la pelea final contra Michelangelo regala 500 semillas; la segunda, 800; las siguientes, nada.
- [x] Perder en el brote 5 antes de que despierte no regala nada ni gasta regalo.
- [x] El regalo se cobra entero: no le afecta el 25 % de C-04 ni el azar.
- [x] Vale igual en un brote ya vencido (CM-02).
- [x] Una partida ya cobrada que se recrea no regala otra vez.
- [x] La cuenta es de cada jugador, en su progreso (regla 13).

### Pantalla

- [x] La derrota enseña el regalo en su propia línea, en español e inglés, sumado al total.

### Calidad

- [x] Reglas en `core` con tests; los valores en `OUTBREAKS` (regla 2).
- [x] `PROGRESS_VERSION` subido.
- [x] Spec al día (`docs/specs/mecanicas/interfaz-y-progreso.md`).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (14 dic 2026, 0.21.1)

- **Reglas:** `defeatGift` e `inFinalFight` en `src/game/core/seeds.ts`; `seedPayout` y `settleSeeds` reciben los regalos ya recibidos y el cobro lleva `giftSeeds`, sumado en `total`. La pelea final empieza cuando sale el grupo del jefe en su ronda, el que despierta a Michelangelo. Tests en `seeds.test.ts` y `progress.test.ts`.
- **Dato:** `defeatGifts: [500, 800]` en la entrada de Michelangelo de `OUTBREAKS`; cualquier otro brote puede tener los suyos.
- **Progreso:** `Progress.gifts`, regalos recibidos por brote; `PROGRESS_VERSION` 6. La partida guardada no cambia (nunca guarda una partida cobrada), así que `SAVE_VERSION` sigue en 19.
- **Pantalla:** la derrota enseña "Regalo de consuelo" / "Consolation gift" en su propia línea, debajo de lo que se lleva de las rondas.
- **Sin sonido ni tour propios:** no es una mecánica ni un gesto, es una línea más del cobro.

## 6. Casos límite y riesgos

- Michelangelo cruza el jardín: la partida se pierde en la pelea final, cuenta.
- Las tropas de la escolta se llevan la última vida mientras Michelangelo sigue en pie: también es la pelea final, cuenta.
- Se vence a Michelangelo pero la partida se pierde después: no puede pasar, al caer el jefe se gana.
- **Riesgo de farmeo:** perder a propósito en la pelea final da como mucho 1300 semillas en total y una sola vez por jugador.

## 7. Objetivo final con ejemplos

- **Primera derrota en la pelea final:** 4 rondas superadas dan 260 semillas; al perder se cobran 65 y, en otra línea, "Regalo de consuelo: 500". Total, 565.
- **Segunda:** lo mismo con 800.
- **Tercera:** solo las 65.
- **Pierde en la ronda 3:** solo el 25 % de las rondas, como siempre; le siguen quedando los dos regalos.

## 8. Cómo probarlo (QA)

1. Con un jugador nuevo, jugar el brote 5 hasta que Michelangelo despierte y perder: ver la línea del regalo de 500.
2. Repetir: 800. Una tercera vez: sin regalo.
3. Con otro jugador, perder en la ronda 2 del brote 5: sin regalo.
