# [Plantas] El fuego y el hielo de las disparadoras se acumulan por semilla

- **Estado:** Completada (16 dic 2026, 0.28.1)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 16 dic 2026, al cerrar T-080

## 1. Contexto

Carmine pidió el 16 dic 2026 que el frenado de las semillas de hielo se acumule por disparo, "un 10 % por disparo y un máximo de 30 %", para que tenga más sentido poner varios cañones de hielo. Con el fuego, lo mismo: dividir la quemadura entre 3, que se acumule por disparo y que con 3 se llegue a la de hoy.

Hoy (comprobado el 16 dic 2026, en 0.28.0):

- Cada semilla de fuego deja la quemadura del disparo entero (`FIRE.burnDps * damageMultiplier`, 3 s), y cada semilla de hielo frena según los cañones de su planta (`ICE.bulletSlowByCannons`: 30, 40 y 50 %, 2,5 s).
- Ninguna se acumula (`refreshBurn`, `refreshSlow` en `combat.ts`): se queda la más fuerte y un impacto igual o más fuerte reinicia la duración. Una de 1 cañón ya frena el 30 % con la primera semilla.

## 2. Objetivos

- Que cada semilla sume: poner más cañones (fusionados o en el mismo carril) quema y frena antes.
- Que lo más que se llega a quemar o frenar no cambie.

## 3. Alcance

**Incluye:** la regla (`src/game/core/infusion.ts`, sacado de `combat.ts`), sus tests, la ficha de la disparadora (lo que quema o frena, "hasta" y cuánto por semilla), las specs y la simulación comparada.

**No incluye:** la mina de hielo, que sigue frenando de golpe; dibujos, sonidos ni tour (la mecánica de infundir es la misma, solo cambia cuánto deja cada semilla).

## 4. Decisiones

| # | Pregunta | Respuesta | Decide |
|---|---|---|---|
| AC-01 | ¿Cuánto suma cada semilla? | Un tercio de lo de hoy, hasta lo de hoy: con 1 cañón, un 10 % por semilla hasta el 30 %; la quemadura, un tercio por semilla | **Carmine (16 dic 2026)** |
| AC-02 | ¿Y las fusionadas de 2 y 3 cañones? | Lo mismo con lo suyo: un tercio de su 40 o 50 % por semilla, y un tercio de su quemadura. Como cada disparo suelta una semilla por cañón, la de 3 llega a lo suyo con un solo disparo | Recomendación aplicada (Carmine pidió "lo mismo"; se puede cambiar) |
| AC-03 | ¿Se suma lo de plantas distintas? | Sí, en el mismo enemigo: cada impacto sube un tercio de lo suyo, sin pasar de lo suyo. Nunca baja: si ya tenía más (de una más fuerte o de la mina), se queda | Recomendación aplicada |

## 5. Criterios de aceptación

- [x] Una de hielo de 1 cañón frena un 10 % con la primera semilla, un 20 % con la segunda y un 30 % con la tercera; la cuarta no lo pasa.
- [x] Una de fuego de 1 cañón quema un tercio, dos tercios y lo entero con 3 impactos; una de 3 cañones llega a lo suyo con un disparo.
- [x] Cada impacto reinicia la duración. Una semilla no baja, ni acorta ni alarga lo que frena una mina; la mina sigue frenando de golpe.
- [x] La ficha de la disparadora dice hasta cuánto quema o frena y cuánto suma cada semilla, en español y en inglés.
- [x] Tests en `src/game/core/infusion.test.ts` (y los de `combat.test.ts` y `cover.test.ts` al día); `npm test` y `npm run build` pasan.
- [x] Simulación comparada con 0.28.0 (abajo).
- [x] Specs al día (`docs/specs/mecanicas/plantas.md` e `historial.md`).
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El primer disparo pega menos:** un enemigo que cruza deprisa por delante de una sola de fuego se lleva menos quemadura que antes; la mina y el jefe no cambian.
- **Los decimales:** tres tercios suman justo lo entero (la última semilla llega al tope sin quedarse en 29,99 %).
- **Partidas guardadas:** la quemadura y lo que frena se guardan igual que antes (`dps`, `amount`, `ms`): no cambia `SAVE_VERSION`.

## 7. Objetivo final con ejemplos

- **Una de hielo de 1 cañón dispara a un gusano:** "Frenado un 10 %", luego un 20 % y, al tercer disparo, un 30 %, que se mantiene mientras le siga dando.
- **Una de hielo de 3 cañones:** sus tres semillas lo dejan en el 50 % de una vez.
- **Ficha de una de fuego de 1 cañón y nivel 1:** "Quemadura: hasta 8 por segundo; 2,67 por semilla, hasta 3 semillas; dura 3 s".

## 8. Cómo probarlo (QA)

1. Una de hielo de 1 cañón: tocar al enemigo tras cada disparo y ver "Frenado un 10 %", "20 %" y "30 %".
2. Una de fuego: ver cómo sube el "Quemado" en tres impactos.
3. Una de 3 cañones de hielo: el enemigo pasa al 50 % con el primer disparo.
4. Mina de hielo sobre un enemigo que ya va frenado por semillas: sube al 70 % de golpe.

## 9. Simulación

`npm run sim` entero, comparado con 0.28.0 (el commit de T-080), los mismos bots y semillas. Solo cambia lo que usa fuego o hielo infundidos. Ganadas de 10:

| Brote y bot | 0.28.0 | 0.28.1 |
|---|---|---|
| 2, Elk Cloner, con escudos y nivel base 3 | 8 (pelea final 93 s) | **5** (104 s) |
| 2, Elk Cloner, con escudos y 3 cañones | 10 | 10 |
| 1, Creeper, sin escudos | 8 | 9 |
| 3, Brain, con escudos y nivel base 3 | 1 | 0 |
| 4, Morris, con área y 3 cañones, nivel base 3 | 10 | **8** |
| 4, Morris, con área y 2 cañones, nivel base 5 | 4 | **0** |
| 5 y 6, Michelangelo y Melissa | igual | igual |
| 7, Chernobyl, nivel base 6 a 10 (con y sin ballestas) | 10, 10, 10, 10 (8 con ballestas en el 6) | igual; la pelea con él, ±8 s |

- **Lo que más nota el cambio son los enjambres:** contra muchos enemigos que llegan de uno en uno (los clones de Elk Cloner, las tropas de Morris), cada uno empieza sin quemar ni frenar, y una disparadora de 1 o 2 cañones tarda 3 disparos en dejarlo como antes. Con 3 cañones no cambia nada.
- **Un aviso de la simulación falla por esto:** "brote 2, con escudos y 2 cañones, con nivel base 3 se gana la mayoría" da 5 de 10 (pedía más de 5). Queda así a la espera de que Carmine decida si se compensa el brote 2 o se acepta.
- **Otro aviso ya fallaba antes de esta task** (también en 0.27.0, antes de T-080): "brote 3, sin mejoras casi no se le gana" da 3 de 10 con escudos y 3 cañones (pedía 2 o menos). No lo cambia T-084.
