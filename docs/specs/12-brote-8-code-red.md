# Brote 8: Code Red

Diseño del 22 dic 2026. Carmine pidió reutilizar la sobrecarga del brote 4, estrenar la inmunidad a efectos (aquí, a la ralentización), usar solo gusanos, acorazados y Bricks, todos de nivel 5, y que el jefe se asome a la derecha desde la ronda 4 acelerando a sus tropas, un 50 % más en las dos últimas. Lo construyen T-087 a T-090. Lo marcado "propuesta" está por aprobar; los números son un punto de partida y se ajustan con `npm run sim`.

**Estado:** en el juego desde T-089 (0.32.0), que trajo a su jefe y lo abrió en la ruta. Sus 8 rondas llegaron con T-087 (0.31.10) y la inmunidad a la ralentización, con T-088 (0.31.11). Los comentarios de Boxer y Ada, con T-090 (0.32.1).

## Idea

Es el brote de **la marea**. Llegan pocos tipos de tropa, pero en oleadas, deprisa y sin que nada las frene. La sobrecarga castiga el césped lleno, como con Morris, y el hielo, que es con lo que el jugador compra tiempo, aquí no hace nada. La respuesta es daño: fuego, tres cañones, la ballesta para la columna del Brick, minas y granada.

## El original (2001)

Code Red era un gusano que entraba solo en servidores web. El 19 de julio de 2001 infectó más de 359.000 equipos en menos de 14 horas (CAIDA, <https://www.caida.org/archive/code-red/coderedv2_analysis/>). Tenía dos rarezas que sirven para el juego:

- **Vivía por calendario:** del 1 al 19 de cada mes se propagaba, luego atacaba todos a la vez a un mismo sitio y al final del mes dormía.
- **Solo vivía en la memoria:** reiniciar el equipo lo limpiaba, aunque se podía volver a infectar.

**Es un gusano,** así que los gusanos del brote 1 le pegan.

**Cuidado con tres cosas (CE-01):** el nombre viene de un refresco, así que nada de latas, logotipos ni su rojo de marca; el mensaje que dejaba culpaba a un país, y no se cita; y tampoco se nombra a quién atacaba.

## Lo nuevo para el jugador

- **Inmunidad a la ralentización** (T-088). Es lo único nuevo.
- La sobrecarga vuelve, ya conocida del brote 4, con su propio umbral.
- Nada que sembrar, montar ni investigar. El paraguas de Ada llega en el brote 12.

## Tropas (decidido por Carmine, 22 dic 2026)

Gusano, gusano acorazado y Brick, todos de nivel 5 desde la ronda 1, con el color de Code Red (`recruits`).

El nivel 5 de hoy no es el de hace una semana: desde 0.31.5 tiene la fuerza del 10 de antes.

| Tropa | Vida en el nivel 5 | Cruza hasta morder, normal | Con +25 % | Con +45 % | Con +45 % y sobrecarga |
|---|---|---|---|---|---|
| Gusano | 582 | 35 s | 28 s | 24 s | 19 s |
| Acorazado | 2328 | 54 s | 43 s | 37 s | 30 s |
| Brick | 5822 (el doble contra las semillas) | 108 s | 86 s | 75 s | 60 s |

El gusano y el acorazado de nivel 5 muerden 291 por segundo: una disparadora de un cañón y nivel 5 (375 de vida) dura poco más de un segundo. No pueden llegar.

**Color (CR-04):** el rojo no vale, aunque lo pida el nombre: es el del quemado, y Chernobyl ya lo descartó por eso. Decidido el 23 dic 2026: granate vino con cresta clara, como espuma.

## La sobrecarga, con su umbral (decidido el 23 dic 2026, CR-03)

En el brote 4 la barra se llena con 24 enemigos. Con la curva de disparadoras de 0.30.21, quien llega aquí con nivel base 5 limpia tan deprisa que casi nunca la vería encendida. Desde T-087 cada brote dice su umbral en su guion (`overload.fullAt` en `OUTBREAKS`), y este usa **14**. El brote 4 no cambia.

## La aceleración del jefe

Carmine pidió "el mismo porcentaje que hacen los demás" y un 50 % más en las dos últimas, suponiendo que fuera un 30 %. Lo que hay en el código (22 dic 2026, 0.31.9):

| Brote | Primera ronda en que el jefe se prepara | Siguiente | Ronda de su combate |
|---|---|---|---|
| 1 | +25 % | no hay | sin acelerar |
| 2, 3 y 4 | +15 % | +25 % | sin acelerar |
| 5, 6 y 7 | sin acelerar | no hay | sin acelerar |

Así que el "mismo porcentaje" es **+25 %**, no 30. Decidido el 23 dic 2026 (CR-02): +25 % en las rondas 4 a 6 y **+45 %** en la 7 y la 8, que es la cifra que Carmine tenía en la cabeza. La cuenta exacta (25 más la mitad) daría +37,5 %. En la simulación las dos dan lo mismo.

Se multiplica con la sobrecarga: 1,45 × 1,25 = 1,81 veces la velocidad normal.

## Rondas (8, decidido el 23 dic 2026, CR-01)

8 rondas, como los brotes 6 y 7, y 700 monedas al empezar. Tres para aprender, tres con el jefe asomado y dos de marea alta.

| Ronda | Lo que llega | Gusanos | Acorazados | Bricks | Aceleración |
|---|---|---|---|---|---|
| 1 | Gusanos sueltos: se ve que el hielo no los frena | 17 | 0 | 0 | |
| 2 | Los primeros acorazados | 19 | 5 | 0 | |
| 3 | El primer Brick, por el centro, con gusanos a cubierto | 36 | 4 | 1 | |
| 4 | **Code Red se asoma.** Oleadas de cinco carriles | 50 | 9 | 0 | +25 % |
| 5 | Dos Bricks y oleadas dobles | 75 | 8 | 2 | +25 % |
| 6 | Bricks por fuera y por el centro | 95 | 24 | 3 | +25 % |
| 7 | La marea sube: oleadas triples | 115 | 36 | 4 | +45 % |
| 8 | Escolta y, a los 16 s, Code Red | 15 | 5 | 2 | +45 % |

Son las cantidades del juego (`CODE_RED_ROUNDS`, T-087). En la ronda 8, desde que entra Code Red, todo lo saca él con la marea (T-089); hasta entonces eran 68 gusanos, 20 acorazados y dos Bricks, y así se midió en las simulaciones de T-087 y T-088. El borrador tenía 52, 96 y 117 gusanos en las rondas 4, 6 y 7: ahora son oleadas enteras de cinco carriles.

**La entrada es suave a propósito.** Con 30 gusanos de nivel 5 en la ronda 1, quien venga con nivel base 4 cae ahí mismo en 7 de cada 10 partidas, sin entender por qué. Con 17 juega varias rondas y ve lo que le falta. A quien trae el 5 o más no le cambia nada.

**Más tropas no es siempre más difícil.** Cada gusano da 15 monedas: una marea que el jugador limpia lo hace más rico. Por eso la cantidad sube tarde, cuando ya hay sobrecarga y aceleración.

## Simulación del borrador (22 dic 2026)

Hecha en una copia aparte del repo en 0.31.9, con el bot de siempre (`bot.ts`: área, muros y 3 cañones, sin ballestas ni inventos ni ingenios), 20 partidas por caso, con los carriles y los tiempos movidos un poco en cada una. **Sin jefe:** la ronda 8 son solo sus tropas. El guion de la tabla de arriba, umbral 14, +25 % y +45 %.

| Nivel base | Ganadas | Dónde cae | Sobrecarga encendida, rondas 5, 6 y 7 |
|---|---|---|---|
| 4 | 0 % | Rondas 4 a 6 | 48 % en la 5, 70 % en la 6 |
| 5 | 100 % | | 14, 38 y 46 % del ataque |
| 6 | 100 % | | 2, 8 y 28 % |
| 8 | 100 % | | 0, 0 y 1 % |

Lo que enseña:

- **Hay un escalón entre el nivel base 4 y el 5.** El brote 7 se gana con nivel base 4 en 24 de 30 partidas del mismo bot; este, en ninguna. Es el premio del nivel 5 de las disparadoras (+80 %) contra tropas todas de nivel 5. Llegar al nivel base 5 cuesta 14.200 semillas en total.
- **Con nivel base 5 o más, las tropas solas no ganan al jugador.** Aprietan, pero la dificultad de verdad tiene que ponerla el jefe (T-089).
- **El umbral importa más que la velocidad.** Con 24, la sobrecarga sale un 3 % de la ronda 7; con 14, un 46 %. En cambio, quitar la aceleración del jefe o subirla a +45 % no cambió quién gana; solo se notó con +80 %.
- **La inmunidad casi no cambia el resultado del bot:** uno que infunde solo hielo gana 16 de 16 con las tropas inmunes y 15 de 16 sin serlo. Frenar un 30 % ya pesaba poco. No es un defecto: es una lección que se entiende sin castigar. Pero no hay que contar con ella para la dificultad.

Límites: el bot no usa ballestas, granada ni muro de hielo, y no hay jefe. Es una guía para empezar, no el balance final.

## Simulación (T-087, 23 dic 2026)

Con el guion que está en el juego (`npm run sim`, bloque "brote 8: Code Red, la marea"), el mismo bot del borrador y 20 partidas por caso, con los carriles y los tiempos movidos un poco en cada una. **Sin jefe.**

| Nivel base | Ganadas | Dónde cae | Duración media | Sobrecarga encendida, rondas 5, 6, 7 y 8 |
|---|---|---|---|---|
| 4 | 0 de 20 | 11 en la ronda 5 y 9 en la 6 | 9,3 min | 45 % en la 5 |
| 5 | 20 de 20 | | 11,4 min | 20, 23, 51 y 13 % del ataque |
| 6 | 20 de 20 | | 11,1 min | 6, 14, 22 y 4 % |
| 8 | 20 de 20 | | 10,9 min | 1, 3, 1 y 0 % |

- **Confirma el borrador:** el mismo escalón entre el nivel base 4 y el 5, y las tropas solas no ganan a quien trae el 5. Con el 5 la ronda 6 aprieta algo menos que en el borrador (23 % contra 38) y la 7, algo más (51 contra 46).
- **La entrada es suave:** con nivel base 4 se pasan siempre las rondas 1 a 4. Con el 5, la barra no pasa del 41 % en la ronda 1.
- **Las oleadas van más juntas que en la primera versión del guion.** Con las mismas tropas más repartidas, la sobrecarga casi no salía con nivel base 5 (1, 4 y 21 % en las rondas 5, 6 y 7). Importa más cuánto se juntan que cuántas son.
- **Los brotes 1 a 7 dan lo mismo que antes** en la simulación: el umbral por brote no los toca.

## Simulación de la inmunidad (T-088, 23 dic 2026)

Bloque "brote 8: hielo contra fuego" de `npm run sim`: el mismo bot, que aquí infunde todo fuego o todo hielo en sus dos primeras columnas en cuanto cada planta tiene sus 3 cañones. 20 partidas por caso, sin jefe.

| Nivel base | Todo fuego | Todo hielo, tropas inmunes | Todo hielo, si el hielo frenara |
|---|---|---|---|
| 4 | 0 de 20 | 0 de 20 | 0 de 20 |
| 5 | 20 de 20 (2,9 vidas) | 12 de 20 (1,8 vidas) | 7 de 20 (1 vida) |
| 6 | 20 de 20 | 20 de 20 | 20 de 20 |

- **Con nivel base 5, el fuego gana al hielo con claridad.** Es lo que cuenta el brote: aquí la respuesta es daño. Con el 6 o más da igual lo que se infunda.
- **La inmunidad no hace el brote más difícil para el bot.** Sin ella gana menos partidas, no más, aunque con 20 por caso 12 contra 7 no basta para asegurarlo. Una explicación posible, sin comprobar: las tropas frenadas pasan más rato en el césped y la barra de sobrecarga se llena antes.
- **Matiza el borrador,** que daba 16 de 16 y 15 de 16 al bot de hielo: allí no se dice cuándo infundía. El bot de siempre infunde al final, con todas sus columnas montadas, y así fuego y hielo salen casi iguales.
- **Las cifras de T-087 no cambian** con la inmunidad puesta.
- Límites: el bot usa minas de fuego en todos los casos, y no usa ballestas, granada ni muro de hielo.

## El jefe: Code Red, la Marea Roja (T-089)

Decisiones CE-01 a CE-07 de Carmine, del 22 y el 23 dic 2026. Las reglas, en `mecanicas/jefes.md` y `src/game/core/tide.ts`; los números, como PROVISIONAL en `CODE_RED` y `ENEMIES.codeRed`.

| | En calma | Enfurecido (menos de la mitad de la vida) |
|---|---|---|
| **Pleamar:** anda, muerde y saca oleadas; nadie frena con hielo y todos van a +45 % | 16 s | 20 s |
| Una oleada de cinco, una por carril, todas de nivel 5 | Cada 3,5 s: gusanos, gusanos, acorazados | Cada 2,25 s: tres de acorazados y una de gusanos |
| **Bajamar:** duerme; nadie es inmune ni va acelerado y no sale nadie | 6 s | 5 s |

45.000 de vida (49.500 con la fuerza de todos), 0,07 casillas/s y el mordisco de un acorazado de nivel 5.

- **Ahí el hielo vuelve a servir.** Es el giro del brote: durante siete rondas el hielo no vale y en la última, guardado para el momento justo, frena a toda la marea a la vez.
- **En qué se distingue de Morris:** Morris no para nunca y cada vez va más deprisa; es una carrera. Code Red va y viene; es cuestión de ritmo.
- **De qué no se habla (CE-01):** ni la bebida de la que sale su nombre, ni el mensaje que dejaba, ni el país ni la víctima.

### Prototipo (23 dic 2026)

Con 20.000 de vida, la primera propuesta, caía en 60 s con nivel base 5 y en 23 con el 8: casi sin ver la bajamar. Con 45.000, 103 y 43 s. Pero la vida solo lo alarga; lo que cambia quién gana son las oleadas de acorazados.

### Simulación (T-089, 23 dic 2026)

`npm run sim`, bloque "brote 8: Code Red, la Marea Roja": el bot de siempre (muros, 3 cañones, minas de fuego), 20 partidas por caso con el guion movido un poco. Carmine pidió ajustar **solo las oleadas** hasta que, con nivel base 5, gane entre 4 y 7 de cada 10. En calma quedaron como en la propuesta; enfurecido, de una cada 2,5 s pasaron a cada 2,25 s, con tres de cada cuatro de acorazados.

| Nivel base | Sin ballestas | Guarda hielo para la bajamar | Ballestas sin mejorar | Ballestas al máximo |
|---|---|---|---|---|
| 4 | 0 de 20 | 0 de 20 | 0 de 20 | 0 de 20 (llega al jefe y lo deja al 20 %) |
| 5 | **13 de 20** (pelea de 121 s) | 9 de 20 (130 s) | 1 de 20 | 20 de 20 (58 s) |
| 6 | 20 de 20 (70 s) | 20 de 20 | 20 de 20 | 20 de 20 (50 s) |
| 8 | 20 de 20 (36 s) | 20 de 20 | 20 de 20 | 20 de 20 (30 s) |

Con otras 60 partidas de nivel base 5, 38 ganadas (63 %).

**El jugador que Carmine espera aquí** (23 dic 2026): disparadoras de nivel 5 y 2 o 3 mejoras del virote. Con la cuerda sin mejorar, 20 partidas por caso:

| Nivel base | 2 mejoras del virote | 3 mejoras del virote |
|---|---|---|
| 4 | 0 de 20 | 0 de 20 |
| 5 | **14 de 20** (121 s) | **20 de 20** (118 s) |
| 6 | 20 de 20 (64 s) | 20 de 20 (62 s) |

Carmine da por buena la diferencia que marcan las ballestas: no se tocan.

- **Con nivel base 5 cumple el objetivo,** pero el escalón sigue ahí: con el 4 no se llega ni al jefe y con el 6 se gana siempre.
- **Las mejoras de la ballesta deciden.** Sin mejorar, le quita al bot el sitio y el dinero de una columna de disparadoras; al máximo, gana siempre.
- **Guardar hielo no ayuda al bot,** que gasta en minas de hielo lo que no gasta en daño. Un jugador puede hacerlo mejor: el bot no elige dónde se juntan.
- **Es muy sensible al ritmo de las oleadas:** unas centésimas entre una y otra mueven varias partidas de cada 20.
- **Nunca cruza el jardín:** se pierde por la tropa, no por el jefe. Con nivel base 5, la pelea ganada dura 2 minutos de media: no se hace eterna.
- El prototipo decía que con una oleada de acorazados de cada dos, cada 3 s, no se ganaba nunca: con el juego entero no se cumple.
- Límites: el bot no usa granada, muro de hielo ni ingenios.

**Fuego o hielo, con el jefe puesto** (bloque "brote 8: hielo contra fuego", el bot que infunde lo mismo en sus dos primeras columnas en cuanto tiene los 3 cañones; 20 partidas por caso):

| Nivel base | Todo fuego | Todo hielo | Todo hielo, si el hielo frenara siempre |
|---|---|---|---|
| 4 | 0 de 20 | 0 de 20 | 0 de 20 |
| 5 | 19 de 20 (pelea de 115 s) | 0 de 20 (12 caen en la pelea, con el jefe al 9 %) | 5 de 20 |
| 6 | 20 de 20 (63 s) | 20 de 20 (72 s) | 20 de 20 (75 s) |

- **El jefe agranda la diferencia:** con nivel base 5, sin él, el de hielo ganaba 12 de 20; con él, ninguna. La respuesta del brote es el daño, y el hielo es para la bajamar.
- **Infundir fuego pronto vale mucho:** el mismo bot, que infunde al final, gana 13 de 20 con nivel base 5.
## Historia

En `04-historia.md` ("Se acerca la torre"), y la construye T-090. En resumen: Boxer y Ada van notando que la torre está cada vez más cerca en los brotes 7 y 8; en el brote 9 llegan. Boxer cuenta quién fue Code Red en la ronda 4, porque es la primera en que se le ve (`bossFirstSeenRound`).

## Riesgos de diseño

- **Que el jugador siga echando hielo sin saber por qué falla.** Es el riesgo principal. Se avisa en la ronda 1, en el enemigo, en la carta y en la ficha (T-088).
- **Que el escalón del nivel base frustre.** Se confirma con el jefe puesto (T-089): con el 4 no se llega a él. Carmine espera que se llegue con el 5, así que se queda así; un "nivel recomendado" en la ruta, descartado por Carmine (23 dic 2026). El 5 es la referencia interna de las simulaciones.
- **Que se sienta un Morris repetido.** Lo separan el Brick, la inmunidad, tres tipos de tropa en vez de once y el vaivén del jefe.
- **El tope de 60 enemigos a la vez** (`CROWD.max`): en la ronda 7, con el jugador desbordado, se llega a él y las tropas esperan fuera. La ronda se alarga, no se rompe.

## Decisiones

CR-01 a CR-05 en T-087, IE-01 a IE-05 en T-088, CE-01 a CE-07 en T-089 y HV-01 a HV-03 en T-090.
