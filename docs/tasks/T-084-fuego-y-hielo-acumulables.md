# [Plantas] El fuego y el hielo de las disparadoras se acumulan por semilla

- **Estado:** Completada (16 dic 2026, 0.28.3; primera versión en 0.28.1)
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
| AC-02 | ¿Y las fusionadas de 2 y 3 cañones? | **Corregida por Carmine (16 dic 2026), en 0.28.3:** cuentan los impactos que recibe el enemigo, no los cañones. El hielo frena como mucho un 30 % con los cañones que sea, y la quemadura entera es la de una de 1 cañón de su nivel. Dos plantas de 1 cañón, o una de 2, frenan un 20 % con un disparo; una de 3, el 30 %. En 0.28.1 cada fusionada llegaba a lo suyo de antes (40 y 50 %, y su quemadura) | **Carmine (16 dic 2026)** |
| AC-03 | ¿Se suma lo de plantas distintas? | Sí: cada impacto suma su tercio, venga de la planta que venga. Nunca baja: si ya tenía más (de una de más nivel o de la mina), se queda | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

- [x] Cada semilla de hielo frena un 10 % más, hasta el 30 %, venga de una planta o de varias y con los cañones que sea; la cuarta no lo pasa.
- [x] Una de fuego de 1 cañón quema un tercio, dos tercios y lo entero con 3 impactos; una de 3 cañones llega a lo mismo (lo de una de 1 cañón de su nivel) con un disparo.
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
- **Una de hielo de 3 cañones:** sus tres semillas lo dejan en el 30 % de una vez. **Dos de 1 cañón en el mismo carril:** un 20 % tras un disparo de cada una.
- **Ficha de una de fuego de 1 cañón y nivel 1:** "Quemadura: hasta 8 por segundo; 2,67 por semilla, hasta 3 semillas; dura 3 s".

## 8. Cómo probarlo (QA)

1. Una de hielo de 1 cañón: tocar al enemigo tras cada disparo y ver "Frenado un 10 %", "20 %" y "30 %".
2. Una de fuego: ver cómo sube el "Quemado" en tres impactos.
3. Una de 3 cañones de hielo: el enemigo pasa al 30 % con el primer disparo, y de ahí no pasa.
4. Mina de hielo sobre un enemigo que ya va frenado por semillas: sube al 70 % de golpe.

## 9. Simulación

`npm run sim` entero con los mismos bots y semillas. El bot infunde fuego en la primera columna y hielo en la segunda, siempre en disparadoras de 3 cañones, así que nota de lleno que ya no cuenten los cañones. Ganadas de 10, solo los escenarios que cambian:

| Brote y bot | 0.28.0 (antes) | 0.28.1 (tercio de lo suyo) | 0.28.3 (por impacto, AC-02) |
|---|---|---|---|
| 2, Elk Cloner, con escudos, nivel base 3 | 8 | 5 | 3 |
| 2, Elk Cloner, escudos, 3 cañones y ballestas | 10 | 10 | 0 |
| 3, Brain, escudos y 3 cañones, nivel base 3 | 8 | 8 | 3 |
| 3, Brain, disparadoras con escudo y 3 cañones, nivel base 3 | 9 | 9 | 4 |
| 3, Brain, solo minas, nivel base 5 | 8 | 8 | 0 |
| 4, Morris, escudos y 3 cañones, nivel base 3 | 10 | 10 | 1 |
| 4, Morris, con área y 3 cañones, nivel base 3 | 10 | 8 | 0 |
| 4, Morris, con área, 3 cañones y ballestas, nivel base 3 | 10 | 10 | 0 |
| 6, Melissa, con área y 3 cañones, nivel base 3 | 10 | 10 | 1 |
| 7, Chernobyl, nivel base 6 a 10 | 10, 10, 10, 10 | igual | igual (8 a 9 con ballestas en el 6) |

- **La disparadora de fuego de 3 cañones pierde casi toda su quemadura:** antes quemaba 3,5 veces lo de una de 1 cañón (28 por segundo en el nivel 1) y ahora lo mismo que ella (8). La de hielo de 3 cañones frenaba el 50 % y ahora el 30 %. Infundir 3 cañones sigue costando 3 fuegos o 3 hielos.
- **Seis avisos de la simulación fallan** (brote 2, tres del brote 3 y uno del brote 4), uno de ellos ya antes de esta task: "brote 3, sin mejoras casi no se le gana". Quedan así a la espera de que Carmine decida si se compensa (más quemadura entera, infundir más barato o mirar brote a brote) o se acepta que los brotes 2 a 6 cuesten más.
