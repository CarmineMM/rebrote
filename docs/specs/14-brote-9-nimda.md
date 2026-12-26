# Brote 9: Nimda

Diseño del 23 dic 2026. Es el final de la segunda parte, "El viaje": llegan a la torre. Carmine decidió que no trae nada nuevo para sembrar ni montar y que se cierra con una cinemática. Lo que lo sostiene es el sitio: puertas que se abren en mitad del tablero. Lo construyen T-092 a T-096. Carmine aprobó el 23 dic 2026 las puertas, el jefe y la historia, y subió los niveles de las tropas. Los números son un punto de partida.

**Estado:** en el juego desde T-094 (0.33.0), que trajo al jefe y abrió el brote en la ruta al vencer a Code Red, y completo desde T-096 (0.33.3), que trajo la historia: la llegada, los comentarios y la cinemática.

## Idea

Hasta hoy todo llega por la derecha y las plantas tienen nueve columnas para pararlo. Aquí no. En cada ronda se abren **puertas** en el césped, cada vez más cerca, y de ellas salen tropas. El problema no es cuántas vienen: es que ya están encima.

Es también la despedida de las tropas de los brotes 1 a 8: salen las doce, porque desde el 10 empiezan las de la ciudad. Solo el Brick sigue.

## El original (2001)

Nimda fue el gusano que no eligió. Los de antes entraban por un sitio; este, por cinco: el correo, las carpetas compartidas, las webs infectadas, los fallos de los servidores y las puertas traseras que habían dejado otros gusanos, como Code Red II (CERT, aviso CA-2001-26, <https://seclists.org/cert/2001/22>). Cinco vías, cinco carriles, cinco puertas.

**Encaja con el brote 8:** una de sus puertas se la dejó abierta un pariente del jefe anterior.

**Dos cuidados (NI-01):**

- **No destripar la cinemática.** "Nimda" es "admin" al revés, y eso se descubre al final (T-096). Ni Boxer ni la ficha del jefe lo cuentan antes.
- Salió una semana después de un atentado y hubo rumores que los unían. No se menciona la fecha exacta ni aquello.

## Las puertas (T-093)

- **Se marcan en la preparación,** como la casilla de la estatua de Michelangelo: el jugador ve dónde se abrirán y puede prepararse.
- **Se abren al empezar el ataque** y se cierran al acabar la ronda.
- **Cada pocas rondas, más cerca:** columna 7 en las rondas 1 a 3, 6 en la 4 y la 5, y 5 en la 6 y la 7 (la 1 es la más cercana al jardín). El carril, al azar.
- **Sembrar delante las empuja.** Si en su casilla hay algo, la puerta se abre en la primera libre hacia la derecha. No destruye nada. Es la respuesta del jugador: gastar monedas en adelantar una planta o un muro para ganar distancia.
- **Recolocar encima la cierra** lo que queda de ronda (PU-05): lo que le falte por soltar llega por la derecha.
- Por el agujero de la derecha sigue viniendo gente. Los Lurker, los Skipper, el Minstrel y el Brick salen siempre por ahí.

Las reglas enteras, en `mecanicas/brotes-y-rondas.md` ("Puertas en el césped").

**Cómo son (PU-06, cerrada por Carmine el 23 dic 2026):** la A, la puerta de pie. Se eligió entre tres propuestas en `/proposals/bichos.html`, pestaña "Puertas". A, una puerta de pie, bajita, de tablas y con arco de piedra; B, una trampilla con su escalera; C, una puerta de coche oxidada. Las tres, en la tinta de Nimda y con la misma luz lila. La casilla marcada es común: un marco de tiza lila con el ojo de una cerradura. La del juego la dice `DOOR_DESIGN` en `src/game/view/doorArt.ts`.

## Tropas

Las de los brotes 1 a 7, con su propio color (`recruits`): Tinta negra (NI-04, elegido por Carmine el 23 dic 2026).

**Niveles (decidido por Carmine el 23 dic 2026):** del 5 al 8, y 9 para la escolta del jefe, para que la batalla sea dura. Van subiendo a lo largo del brote. A cambio salen menos tropas que en el primer borrador y las puertas se abren una columna más lejos: con las cantidades de antes, el nivel base 6 perdía siempre y el 7 ganaba, como mucho, una de cada tres.

## Rondas (NI-02 y NI-03)

8 rondas y 700 monedas al empezar.

| Ronda | Lo que enseña | Tropas | Nivel | Por puertas | Puertas y columna |
|---|---|---|---|---|---|
| 1 | Una puerta, con gusanos y Copycat | 15 | 5 | 4 | 1, en la 7 |
| 2 | Escupidores que salen ya cerca. Acorazados por la derecha | 24 | 5 | 8 | 2, en la 7 |
| 3 | Minstrel por la derecha mientras se mira a las puertas | 28 | 5 y algún 6 | 8 | 2, en la 7 |
| 4 | Los Lurker llegan ocultos por la derecha; las puertas distraen | 27 | 5 y 6 | 15 | 3, en la 6 |
| 5 | El Skipper salta por encima de lo adelantado | 29 | 5, 6 y algún 7 | 12 | 3, en la 6 |
| 6 | Un Brick por la derecha tapa su carril; puertas en los otros cuatro | 32 | 5 a 7 | 16 | 4, en la 5 |
| 7 | **Nimda se asoma.** Las cinco puertas a la vez | 39 | 5 a 8 | 25 | 5, en la 5 |
| 8 | Escolta, dos Bricks y Nimda | 11 (9 hasta la 0.41.3) | **9**; los Bricks, 8; las que sueltan sus puertas, 5 a 8 | las suyas | 5, desde la 7 |

Son las cantidades del juego (`NIMDA_PLAN`, T-092). Quién sale en cada una, en el mismo archivo: cada ronda dice por separado lo de las puertas y lo de la derecha. Las copias de los Copycat son del 2 al 4 (NI-05).

## Simulación sin puertas (T-092, 23 dic 2026)

La línea de base para medir T-093 (`npm run sim`, `nimda.sim.ts`): el guion del juego, con todo saliendo por la derecha y sin jefe. El bot de siempre, 24 partidas por caso, con los carriles y los tiempos movidos un poco.

| Nivel base | Ganadas | Dónde cae | Duración media | Vidas al acabar |
|---|---|---|---|---|
| 4 | 9 de 24 | 6 en la ronda 6, 7 en la 7 y 2 en la 8 | 11,9 min | 0,9 |
| 5 | 24 de 24 | | 11,2 min | 3 |
| 6 | 24 de 24 | | 10,8 min | 3 |
| 7 | 24 de 24 | | 10,7 min | 3 |
| 8 | 24 de 24 | | 10,6 min | 3 |

- **Sin puertas es fácil, como se esperaba:** con el nivel base 5 no se pierde ni una vida. Lo que T-093 suba de aquí será de las puertas.
- **Con el 4 cuesta desde la ronda 6,** por los niveles 6 y 7. Con todas en el 5, el borrador ganaba siempre con ese nivel base.

## Simulación con puertas (T-093, 23 dic 2026)

El guion del juego con sus puertas, todavía sin jefe. 24 partidas por caso. Dos bots: el de siempre, el mismo que en la tabla de arriba, y uno que, con su primera columna ya montada, siembra en la preparación una mina de fuego en la casilla marcada para alejar la puerta.

| Bot | Nivel base | Ganadas | Llegan a la 8 | Duración media | Vidas al acabar |
|---|---|---|---|---|---|
| El de siempre | 4 | 0 de 24 | 2 | 7,6 min | 0 |
| El de siempre | 5 | 24 de 24 | 24 | 11,6 min | 2,9 |
| El de siempre | 6 | 24 de 24 | 24 | 11,3 min | 3 |
| El de siempre | 7 | 24 de 24 | 24 | 11 min | 3 |
| El de siempre | 8 | 24 de 24 | 24 | 10,7 min | 3 |
| El que empuja | 4 | 0 de 24 | 0 | 7,2 min | 0 |
| El que empuja | 5 | 24 de 24 | 24 | 11,7 min | 2,8 |
| El que empuja | 6 | 24 de 24 | 24 | 11,2 min | 3 |
| El que empuja | 7 | 24 de 24 | 24 | 10,8 min | 3 |
| El que empuja | 8 | 24 de 24 | 24 | 10,6 min | 3 |

- **Objetivo cumplido:** con el nivel base 5 llegan a la ronda 8 todas (se pedían 9 de cada 10). La derrota tendrá que ponerla el jefe.
- **Las puertas se notan con el 4:** de 9 ganadas a ninguna. Cae pronto, en la 2 y la 3 (11 de 24), cuando los escupidores salen ya cerca y aún no hay defensa, y en la 5 y la 6.
- **Con el 5 y más apenas se notan:** unas décimas de vida y medio minuto más. Si en la mano parecen flojas, la perilla es la columna, no la cantidad.
- **Empujarlas no le sirve al bot,** que tiene una defensa hecha de antemano y gasta en minas lo que le falta para ella: con el 4 llega algo menos lejos. No dice cuánto le vale a una persona, que elige cuándo.

## El jefe: Nimda, el de las Mil Puertas (T-094)

**Cinco puertas, una por carril, y hay que cerrarlas una a una.**

- Se asoma por una puerta. Solo ahí se le puede dar.
- Mientras, las demás puertas abiertas sueltan tropas.
- Aguanta 9 s y se va a otra, o antes si le quitan suficiente vida: entonces **esa puerta se cierra de golpe para siempre** y su carril descansa.
- Con cada puerta cerrada, las que quedan se abren una columna más cerca.
- Sin puertas, sale. A pie, enfadado y hacia el jardín. Si cruza, se pierde.

**Sus números (NI-08 y NI-09, PROVISIONAL).** 44.000 de vida, 48.400 con la fuerza de todos (0.35.1; antes, 55.000). Cada puerta cuesta 6.880 (7.568) y los últimos 9.600 (10.560) son a pie. Las puertas en las que no está sueltan una tropa cada 3,11 s (T-107; antes, 2,8 s), del nivel 5 al 8, por turnos: Copycat, escupidor, Copycat, acorazado. Las reglas enteras, en `mecanicas/jefes.md`.

**Más difícil que los demás (Carmine, 23 dic 2026).** Es el jefe que cierra la segunda parte: con nivel base 6 se tiene que ganar un 40 %. El objetivo de antes era de 6 a 8 de cada 10, con 45.000 de vida, 7.000 por puerta y 10.000 a pie. Desde 0.35.1 es más fácil: ver "Un 20 % más fácil" y "Un 10 % menos de tropas".

**Cómo es (NI-10):** un ciempiés portero, con gorra, librea, guantes blancos y las llaves de todas las puertas. Sin decirlo, un portero es quien administra la casa. En la ronda 7 se asoma un momento por una puerta y luego por otra.

**En qué se distingue.** Melissa también cambia de carril, pero al azar y sin fin. Aquí cada golpe deja una marca en el tablero: el jugador ve cuántas puertas quedan sin mirar la barra.

## Simulación con el jefe (T-094, 23 dic 2026)

El guion del juego entero, con los números de T-094 (55.000 de vida). Cuatro bots y 24 partidas por caso (`npm run sim`, `nimda.sim.ts`). Todos llegan a la ronda 8 en todas; lo que se pierde, se pierde en la pelea.

| Bot | Base 5 | Base 6 | Base 7 | Base 8 |
|---|---|---|---|---|
| El de siempre (muros, 3 cañones, minas) | 0 | 18 | 24 | 24 |
| El que empuja puertas | 0 | 9 | 23 | 24 |
| Con ballestas sin mejorar | 0 | 10 | 22 | 22 |
| Con ballestas y 3 mejoras del virote | 0 | 9 | 22 | 24 |
| **Los cuatro** | **0 de 96** | **46 de 96 (48 %)** | **91 de 96 (95 %)** | **94 de 96 (98 %)** |
| Pelea ganada | | 93 a 104 s | 64 a 69 s | 48 a 53 s |

- **El 40 % del nivel base 6 sale de una muestra mayor:** 256 peleas repetidas (64 por bot, solo la ronda 8) dan un 39 % con estos números. Las 96 partidas de la tabla dan 48 %, con un margen de unos 10 puntos arriba o abajo.
- **Cómo se ajustó,** con esa misma muestra y nivel base 6: 54.000 de vida, 42 %; 55.000, 39 % (la elegida); 56.000, 36 %.
- **Qué sueltan las puertas pesa más que la vida:** sin ningún acorazado, el nivel base 6 ganaba casi siempre; con uno de cada cuatro, 4 de cada 10.
- **El salto entre niveles es brusco:** nada con el 5 y casi todo con el 7. Con el 5, cuando pierden, al jefe le queda entre el 70 y el 79 % de la vida. Por eso el regalo de consuelo es el grande (NI-11).
- **Las ballestas no ayudan al bot en esta pelea:** gana menos con ellas. No está medido por qué; lo más probable es que el virote atraviese a menos gente, porque las tropas salen repartidas por los carriles.

Límites: los bots no usan la granada, la rueda ni recolocar, y no cambian de plan según la puerta en la que esté. Falta la mano de una persona.

## Un 20 % más fácil (0.35.1, 24 dic 2026)

Carmine encontró la última oleada demasiado difícil y pidió bajarla alrededor de un 20 %, solo ahí. Nimda tiene un 20 % menos de vida, igual en cada puerta que a pie. Las rondas 1 a 7, la escolta y lo que sueltan las puertas no cambian.

Se eligió repitiendo solo la pelea, 384 veces por caso (96 por bot, con otros dados cada vez) y nivel base 6:

| Cambio | Ganadas | Pelea ganada |
|---|---|---|
| Ninguno | 44 % | 98 s |
| Vida, 10 % menos | 57 % | 90 s |
| **Vida, 20 % menos (la elegida)** | **56 %** | **80 s** |
| Puertas un 25 % más lentas | 73 % | 95 s |
| Las dos: vida, 20 % menos, y puertas un 25 % más lentas | 85 % | 77 s |

Con `npm run sim`, partidas enteras, 24 por bot:

| Bot | Base 5 | Base 6 | Base 7 | Base 8 |
|---|---|---|---|---|
| El de siempre | 0 | 17 | 22 | 24 |
| El que empuja puertas | 0 | 11 | 22 | 24 |
| Con ballestas sin mejorar | 0 | 17 | 21 | 24 |
| Con ballestas y 3 mejoras del virote | 0 | 11 | 22 | 24 |
| **Los cuatro** | **0 de 96** | **56 de 96 (58 %)** | **87 de 96 (91 %)** | **96 de 96** |

- **Con nivel base 5 los bots siguen sin ganar.** Con la vida un 20 % menor y las puertas un 25 % más lentas, ganan el 9 % de las peleas.
- **Si sigue siendo difícil,** la siguiente perilla es cada cuánto sueltan tropa las puertas (`NIMDA.troopEveryMs`): pesa más que la vida.

## Un 10 % menos de tropas (T-107, 25 dic 2026)

Carmine encontró que en la última ronda salían muchas y pidió un 10 % menos. Se quita en las dos cosas que traen tropas: la escolta, de 10 a 9 (un acorazado menos), y las puertas, que sueltan una cada 3,11 s en vez de 2,8 s. La vida de Nimda y las rondas 1 a 7 no cambian.

La pelea sola, 384 veces por caso (96 por bot), nivel base 6:

| Cambio | Ganadas |
|---|---|
| Ninguno | 45 % |
| Solo la escolta | 46 % |
| Solo las puertas | 67 % |
| **Las dos (lo elegido)** | **66 %** |

Con `npm run sim`, partidas enteras, 24 por bot:

| Bot | Base 5 | Base 6 | Base 7 | Base 8 |
|---|---|---|---|---|
| El de siempre | 4 | 21 | 24 | 24 |
| El que empuja puertas | 0 | 14 | 22 | 24 |
| Con ballestas sin mejorar | 0 | 14 | 23 | 24 |
| Con ballestas y 3 mejoras del virote | 0 | 20 | 24 | 24 |
| **Los cuatro** | **4 de 96** | **69 de 96 (72 %)** | **93 de 96 (97 %)** | **96 de 96** |

Justo antes del cambio, los cuatro ganaban 0, 57 (59 %), 85 (89 %) y 96.

## Dos Bricks en la final (0.41.3, 27 dic 2026)

Carmine pidió dos Bricks de nivel 8 en la última ronda. Salen a los 8 s por los carriles 2 y 4, y los dos acorazados de los 18 s van detrás. Con `npm run sim`, 24 partidas por bot:

| Bot | Base 5 | Base 6 | Base 7 | Base 8 |
|---|---|---|---|---|
| El de siempre | 0 | 20 | 24 | 24 |
| El que empuja puertas | 0 | 14 | 23 | 24 |
| Con ballestas sin mejorar | 0 | 17 | 24 | 24 |
| Con ballestas y 3 mejoras del virote | 0 | 13 | 24 | 24 |
| **Los cuatro** | **0 de 96** | **64 de 96 (67 %)** | **95 de 96 (99 %)** | **96 de 96** |

Con el 5 ya no se gana ninguna (antes, 4). Del 6 en adelante la diferencia entra en el margen de la muestra.

## Simulación del borrador (23 dic 2026)

En una copia aparte del repo, en 0.31.9, con las puertas y un prototipo del jefe. El bot de siempre: área, muros y 3 cañones, sin ballestas, inventos ni ingenios. 24 partidas por caso, con carriles y tiempos al azar.

**Con los niveles de Carmine (del 5 al 8, escolta al 9):**

| Nivel base | Ganadas | Dónde cae | Combate final |
|---|---|---|---|
| 5 | 0 % | Con el jefe, las 24 | |
| 6 | 75 % | Con el jefe | 113 s |
| 7 | 100 % | | 51 s |
| 8 | 100 % | | 38 s |

- **Es el primer brote que pide nivel base 6.** Subir del 5 al 6 cuesta 10.300 semillas. Quien llegue con el 5 jugará siete rondas y caerá siempre en la última: hay que probar que no parezca un muro (NI-11).
- **Lo que decide es la escolta y lo que sueltan las puertas del jefe,** no las siete rondas de antes.
- **Con las cantidades y las columnas del borrador anterior** y estos niveles, el 6 perdía siempre y el 7 ganaba entre 0 y 5 de 14, según el reparto. Por eso se han recortado.

**El primer borrador, con todas en el nivel 5:** nivel base 4, 0 %; 5, 79 % (103 s de combate); 6, 100 %. Lo que enseñó sigue valiendo:

- **Las puertas son la dificultad, no la cantidad.** El mismo guion, sin puertas y con las mismas tropas saliendo por la derecha, se gana con nivel base 4 en 14 de 14 partidas. Con puertas, en ninguna.
- **Lo que manda es la columna.** Pegadas a las plantas desde la ronda 1, el nivel base 5 ganaba 1 de 14. Una columna más lejos cambia más que quitar tropas.
- **20.000 de vida es poco para un jefe a estas alturas:** duraba 39 s con nivel base 5. Con 45.000, 103.
- **El ritmo de las puertas del jefe es la perilla fina.** Con los niveles nuevos y nivel base 6: una tropa por puerta cada 2,3 s y las puertas pegadas, del 7 al 14 %; cada 2,8 s y una columna más lejos, 75 %.

Límites: el bot no adelanta plantas para empujar puertas, que es justo lo que hará una persona, y no usa ballestas. Es una guía para empezar.

## Historia

- **Al empezar:** las viñetas de la llegada (T-096).
- **Durante:** tres comentarios y lo que Boxer cuenta de Nimda en la ronda 7.
- **Al vencer:** la cinemática "La torre vacía": los planos, las tres torres, el nombre de Moira y la ciudad. Guion en `04-historia.md`.
- El escenario no cambia: siguen en el campo (decidido).

## Riesgos de diseño

- **Que una puerta parezca injusta.** Se marca con toda la preparación por delante y nunca destruye nada. Si aun así molesta, la primera perilla es la columna, no la cantidad.
- **Que el césped se llene de cosas:** puertas, marcas y tropas de ocho tipos a la vez. En la ronda 7 hay que mirarlo en el móvil pequeño.
- **Que el jefe se parezca a Melissa.** Lo separan las puertas que se cierran y el final a pie.

## Decisiones

Todas las NI, las PU, las TV y las MO están cerradas (23 dic 2026).
