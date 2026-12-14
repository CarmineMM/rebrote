# [Semillas] Regalo de consuelo de los jefes

- **Estado:** Completada (14 dic 2026, 0.21.3)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-066
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

T-066 trajo el regalo de consuelo de Michelangelo (500 y 800 semillas). Carmine decidió el 14 dic 2026 extenderlo a los demás jefes: la primera vez que se pierde contra un jefe se ganan 300 semillas de consuelo, solo si aún no se le ha vencido. Michelangelo, el jefe del brote 5, sigue con su propia regla. El jefe del brote 1, Creeper, no regala nada: aún no hay Invernadero en el que gastarlas.

Hoy (comprobado el 14 dic 2026, en 0.21.2):

- El regalo se calcula en `defeatGift` y `seedPayout` (`src/game/core/seeds.ts`), solo en la pelea final (`inFinalFight`, CM-01).
- Los regalos recibidos ya se cuentan por brote en `Progress.gifts` y la escena los pasa al cobro (`settle`, `src/game/scenes/BoardScene.ts`): no hace falta cambiar la forma del progreso.
- Si el brote ya estaba vencido al empezar la partida lo dice `MatchState.seeds.replay` (C-03).

## 2. Objetivos

- Que perder la primera vez contra un jefe nuevo duela menos.
- Sin abrir una forma de sacar semillas perdiendo a propósito: una vez por jefe y solo antes de vencerlo.

## 3. Alcance

**Incluye:** la regla en `core`, con test; el valor en `SEEDS`; spec y task al día.

**No incluye:** cambios en la pantalla (usa la línea "Regalo de consuelo" de T-066), en el progreso guardado, sonido ni tour (no es una mecánica ni un gesto).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CJ-01 | ¿Qué es "perder contra un jefe"? | **Cerrada (14 dic 2026):** como CM-01: perder la pelea final, con el grupo del jefe ya fuera | Cerrada | Carmine (CM-01, aplicada igual) |

## 5. Criterios de aceptación

### Regla

- [x] La primera derrota en la pelea final contra Elk Cloner, Brain, Morris o Melissa regala 300 semillas; las siguientes, nada.
- [x] No regala si el brote ya estaba vencido al empezar la partida.
- [x] Perder antes de que salga el jefe no regala nada ni gasta regalo.
- [x] Creeper (brote 1) no regala nada.
- [x] Michelangelo sigue con sus 500 y 800 (T-066), sin los 300.
- [x] Un brote nuevo sin `defeatGifts` propios tiene el regalo sin tocar nada.

### Calidad

- [x] Reglas en `core` con tests; el valor en `SEEDS` (regla 2).
- [x] Spec al día (`docs/specs/mecanicas/interfaz-y-progreso.md`).
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (14 dic 2026, 0.21.3)

- **Dato:** `SEEDS.firstDefeatGift: 300` (`src/game/config/balance/match.ts`). Creeper lleva `defeatGifts: []` en `OUTBREAKS`: una lista propia vacía, sin regalo.
- **Regla:** `defeatGift(outbreak, given, replay)`: con `defeatGifts` propios, el que toque de la lista (vencido o no, CM-02); sin ellos, `firstDefeatGift` si `given` es 0 y el brote no está vencido.
- **Progreso:** sin cambios; cuenta en `Progress.gifts` como el de Michelangelo. `PROGRESS_VERSION` y `SAVE_VERSION` siguen igual.

## 6. Casos límite y riesgos

- Pierde contra un jefe (300), luego lo vence: ya no hay más regalo, aunque vuelva a perder.
- Jugadores con el progreso de antes: quien ya perdió contra un jefe antes de 0.21.3 recibe el regalo la próxima vez que pierda contra él, si aún no lo ha vencido. Aceptable en desarrollo.
- **Farmeo:** como mucho 300 semillas por jefe y jugador, una sola vez.

## 7. Objetivo final con ejemplos

- **Pierde contra Brain por primera vez, sin haberlo vencido:** el 25 % de las rondas y, en otra línea, "Regalo de consuelo: 300".
- **Pierde otra vez:** solo el 25 %.
- **Pierde contra Elk Cloner después de haberlo vencido:** solo el 25 %.
- **Pierde contra Creeper:** solo el 25 %.

## 8. Cómo probarlo (QA)

1. Con un jugador que ya venció a Creeper, perder la pelea final del brote 2: ver la línea del regalo de 300.
2. Repetir: sin regalo.
3. Perder la pelea final del brote 1 con un jugador nuevo: sin regalo.
