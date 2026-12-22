# Brote 9: Nimda

Diseño del 23 dic 2026. Es el final de la segunda parte, "El viaje": llegan a la torre. Carmine decidió que no trae nada nuevo para sembrar ni montar y que se cierra con una cinemática. Lo que lo sostiene es el sitio: puertas que se abren en mitad del tablero. Lo construyen T-092 a T-096. Lo marcado "propuesta" está por aprobar; los números son un punto de partida.

**Estado:** diseñado, sin empezar.

## Idea

Hasta hoy todo llega por la derecha y las plantas tienen nueve columnas para pararlo. Aquí no. En cada ronda se abren **puertas** en el césped, cada vez más cerca, y de ellas salen tropas. El problema no es cuántas vienen: es que ya están encima.

Es también la despedida de las tropas de los brotes 1 a 8: salen las doce, porque desde el 10 empiezan las de la ciudad. Solo el Brick sigue.

## El original (2001)

Nimda fue el gusano que no eligió. Los de antes entraban por un sitio; este, por cinco: el correo, las carpetas compartidas, las webs infectadas, los fallos de los servidores y las puertas traseras que habían dejado otros gusanos, como Code Red II (CERT, aviso CA-2001-26, <https://seclists.org/cert/2001/22>). Cinco vías, cinco carriles, cinco puertas.

**Encaja con el brote 8:** una de sus puertas se la dejó abierta un pariente del jefe anterior.

**Dos cuidados (NI-01):**

- **No destripar la cinemática.** "Nimda" es "admin" al revés, y eso se descubre al final (T-096). Ni Boxer ni la ficha del jefe lo cuentan antes.
- Salió una semana después de un atentado y hubo rumores que los unían. No se menciona la fecha exacta ni aquello.

## Las puertas (propuesta, T-093)

- **Se marcan en la preparación,** como la casilla de la estatua de Michelangelo: el jugador ve dónde se abrirán y puede prepararse.
- **Se abren al empezar el ataque** y se cierran al acabar la ronda.
- **Cada ronda, más cerca:** columna 7 en las rondas 1 y 2, 6 en la 3, 5 en la 4 y la 5, y 4 en la 6 y la 7 (contando desde la salida). El carril, al azar.
- **Sembrar delante las empuja.** Si en su casilla hay algo, la puerta se abre en la primera libre hacia la derecha. No destruye nada. Es la respuesta del jugador: gastar monedas en adelantar una planta o un muro para ganar distancia.
- Por el agujero de la derecha sigue viniendo gente.

## Tropas

Las de los brotes 1 a 7, todas de nivel 5, con su propio color (`recruits`). Nivel 5 y no más a propósito: el nivel 1 de las tropas de la ciudad vale lo mismo, y si aquí llegaran al 6 el brote 10 parecería más fácil.

## Rondas (propuesta, NI-02 y NI-03)

8 rondas y 700 monedas al empezar.

| Ronda | Lo que enseña | Tropas | Por puertas | Puertas y columna |
|---|---|---|---|---|
| 1 | Una puerta, con gusanos y Copycat | 15 | 4 | 1, en la 7 |
| 2 | Escupidores que salen ya cerca. Acorazados por la derecha | 24 | 8 | 2, en la 7 |
| 3 | Minstrel por la derecha mientras se mira a las puertas | 42 | 12 | 2, en la 6 |
| 4 | Los Lurker llegan ocultos por la derecha; las puertas distraen | 41 | 23 | 3, en la 5 |
| 5 | El Skipper salta por encima de lo adelantado | 58 | 24 | 3, en la 5 |
| 6 | Un Brick por la derecha tapa su carril; puertas en los otros cuatro | 64 | 32 | 4, en la 4 |
| 7 | **Nimda se asoma.** Las cinco puertas a la vez | 78 | 50 | 5, en la 4 |
| 8 | Escolta y Nimda | 10 | las suyas | 5, desde la 6 |

## El jefe: Nimda, el de las Mil Puertas (propuesta, T-094)

**Cinco puertas, una por carril, y hay que cerrarlas una a una.**

- Se asoma por una puerta. Solo ahí se le puede dar.
- Mientras, las demás puertas abiertas sueltan tropas.
- Aguanta 9 s y se va a otra, o antes si le quitan suficiente vida: entonces **esa puerta se cierra de golpe para siempre** y su carril descansa.
- Con cada puerta cerrada, las que quedan se abren una columna más cerca.
- Sin puertas, sale. A pie, enfadado y hacia el jardín. Si cruza, se pierde.

**En qué se distingue.** Melissa también cambia de carril, pero al azar y sin fin. Aquí cada golpe deja una marca en el tablero: el jugador ve cuántas puertas quedan sin mirar la barra.

## Simulación del borrador (23 dic 2026)

En una copia aparte del repo, en 0.31.9, con las puertas y un prototipo del jefe. El bot de siempre: área, muros y 3 cañones, sin ballestas, inventos ni ingenios. 24 partidas por caso, con carriles y tiempos al azar.

| Nivel base | Ganadas | Dónde cae | Combate final |
|---|---|---|---|
| 4 | 0 % | Rondas 2 a 6 | |
| 5 | 79 % | Con el jefe | 103 s |
| 6 | 100 % | | 60 s |
| 8 | 100 % | | 37 s |

Lo que enseña:

- **Las puertas son la dificultad, no la cantidad.** El mismo guion, sin puertas y con las mismas tropas saliendo por la derecha, se gana con nivel base 4 en 14 de 14 partidas. Con puertas, en ninguna.
- **Lo que manda es la columna.** Con las puertas en la 5 o más lejos, el nivel base 5 no pierde nunca. Pegadas a las plantas desde la ronda 1, gana 1 de 14.
- **20.000 de vida es poco para un jefe a estas alturas:** duraba 39 s con nivel base 5. Con 45.000, 103.
- **El ritmo de las puertas del jefe es la perilla fina:** una tropa cada 2 s por puerta, 79 %; cada 1,5 s y una columna más cerca, 0 %.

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

NI-02 a NI-05 en T-092, PU-01 a PU-06 en T-093, NI-01 y NI-06 a NI-10 en T-094, MO-01 a MO-04 en T-095, TV-01 a TV-07 en T-096.
