# [Semillas] Regalo de consuelo de Melissa, como el de Michelangelo

- **Estado:** Completada (15 dic 2026, 0.21.7)
- **Prioridad:** Media
- **Tamaño estimado:** XS (orientativo)
- **Depende de:** T-066, T-068
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 15 dic 2026

## 1. Contexto

Carmine decidió el 15 dic 2026 que Melissa, el jefe del brote 6, también es algo difícil y que tenga la misma regla que Michelangelo (T-066): perder su pelea final regala 500 semillas la primera vez y 800 la segunda, la misma cantidad. Ese mismo día cambió CM-02 para los dos: con el jefe ya vencido solo valen los 500 de la primera derrota; los 800 son para quien aún no lo ha vencido.

Hoy (comprobado el 15 dic 2026, en 0.21.6):

- Melissa no tiene `defeatGifts` propios en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`), así que tiene el regalo general de T-068: 300 semillas la primera vez, solo si aún no se le venció.
- Michelangelo lleva `defeatGifts: [500, 800]`, y `defeatGift` (`src/game/core/seeds.ts`) ya usa la lista propia de un brote cuando la tiene, vencido o no (CM-02).
- La pelea final de Melissa (`inFinalFight`) empieza cuando sale su grupo en la ronda 8: cuando suelta el escudo.

## 2. Objetivos

- Que perder contra Melissa duela lo mismo que perder contra Michelangelo.

## 3. Alcance

**Incluye:** el dato en `OUTBREAKS`, el cambio de `defeatGift` con el brote ya vencido (CJ-03), los tests y las specs al día.

**No incluye:** cambios en la pantalla (usa la línea "Regalo de consuelo"), el progreso guardado, sonido ni tour.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CJ-02 | ¿Cuánto regala Melissa? | **Cerrada (15 dic 2026):** "la misma regla y la misma cantidad que el jefe 5": 500 y 800 | Cerrada | **Carmine (15 dic 2026)** |
| CJ-03 | ¿Valen los regalos de los brotes 5 y 6 con el jefe ya vencido? | **Cerrada (15 dic 2026):** solo los 500 de la primera derrota; los 800 solo si nunca se le ha vencido. Cambia CM-02 de T-066 | Cerrada | **Carmine (15 dic 2026)** |

## 5. Criterios de aceptación

- [x] Perder la pelea final contra Melissa regala 500 semillas la primera vez y 800 la segunda; después, nada.
- [x] Con el brote ya vencido (5 o 6), solo regala los 500 de la primera derrota; si ya los recibió, nada (CJ-03).
- [x] Perder antes de que suelte el escudo no regala nada ni gasta regalo.
- [x] Ya no tiene los 300 del regalo general.
- [x] Tests en `src/game/core/seeds.test.ts`; `npm test` y `npm run build` pasan.
- [x] Specs al día (`docs/specs/mecanicas/interfaz-y-progreso.md`, `docs/specs/08-brote-5-michelangelo.md` y `docs/specs/09-brote-6-melissa.md`).
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Progreso de antes:** quien ya recibió los 300 de Melissa (T-068) tiene un regalo contado en `Progress.gifts`, así que la próxima derrota le da 800. Aceptable en desarrollo.
- **Farmeo:** como mucho 1300 semillas por jugador y jefe, y solo antes de vencerlo; ya vencido, como mucho 500.
- **Pierde una vez (500), vence al jefe y vuelve a perder:** nada, ya recibió el primero.

## 7. Objetivo final con ejemplos

- **Pierde contra Melissa por primera vez:** el 25 % de las rondas y "Regalo de consuelo: 500".
- **Pierde otra vez:** "Regalo de consuelo: 800".
- **Pierde una tercera:** solo el 25 %.
- **Ya venció a Melissa (o a Michelangelo) y pierde por primera vez:** 500. **Pierde otra vez:** solo el 25 %.

## 8. Cómo probarlo (QA)

1. Perder la pelea final del brote 6 (Melissa sin escudo): ver la línea del regalo de 500.
2. Repetir: 800. Repetir otra vez: sin regalo.
3. Perder antes de la ronda 8: sin regalo.
4. Con un jugador que ya venció a Melissa y no ha recibido regalos suyos, perder la pelea final: 500; repetir: sin regalo.
