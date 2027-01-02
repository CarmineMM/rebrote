# Brote 12: Slammer

Diseño del 28 dic 2026, acortado esa misma noche por Carmine. El jefe más pequeño y más rápido del juego: la primera vez te gana. Lo construyen T-116 a T-126. Las piezas que se inventan para vencerlo, en `19-piezas-del-aire.md`. Lo marcado "propuesta" está por aprobar; todos los números son PROVISIONAL.

**Estado:** sus cinco rondas están desde T-121 (0.48.1) y Slammer, desde T-123 (0.49.0). Lo que se lleva (T-122, 0.48.2) y la derrota obligada (T-124, 0.50.0) también: jugando se pasa del primer intento a la revancha. Falta la historia (T-125).

## Idea

Hasta hoy todo viene por el suelo y de frente. Aquí el peligro cae de arriba: **un muro ya no sirve de nada.**

El brote se cuenta en tres pasos:

1. **La primera vez se pierde, sí o sí.** Slammer llega en la ronda 3 y nada de lo que lleva el jugador lo alcanza.
2. **Se inventan las piezas.** Ada y Patty hacen la antiaérea y el paraguas, y Ada presta su traca.
3. **La revancha.** El brote entero, con las piezas puestas.

**Es un brote corto, de 5 rondas (Carmine, 28 dic 2026),** porque se juega dos veces. Como el de Michelangelo. El primer intento dura unos 4 minutos y la revancha, unos 8: juntos, como un brote de 8 rondas.

## El original (2003)

Fue el gusano más rápido que se había visto: se duplicaba cada 8,5 segundos y en 10 minutos había llegado a más del 90 % de los equipos vulnerables. Y era minúsculo, 376 bytes (CAIDA, <https://www.caida.org/catalog/papers/2003_sapphire/>).

De ahí salen el tamaño del jefe, los 8,5 s entre picado y picado, y las copias.

**Qué no se cuenta (SM-01, Carmine, 31 dic 2026):** quién lo hizo, su país, qué programa aprovechaba ni qué servicios cayeron.

## Boxer echa una mano

**Decidido por Carmine (28 dic 2026):** nada más empezar la partida, Boxer asoma y regala 200 monedas. Es lo que ya hace contra Brain (`core/boxerHelp.ts`), en otro momento. En todas las partidas de este brote, también con él vencido (SM-15, Carmine, 31 dic 2026), y sus palabras hacen de comentario de la ronda 1, para no sacar dos bocadillos seguidos.

## La primera vez: la derrota obligada (T-124)

Decidida por Carmine el 22 y el 23 dic 2026 (SL-06 a SL-09, `13-la-ciudad-y-el-final.md`).

| Cuándo | Qué pasa |
|---|---|
| Rondas 1 y 2 | Las mismas de la revancha. Pasan las primeras voladoras: sueltan lo que llevan y se van. Nada las alcanza |
| Ronda 3, a los 15 s | Llega Slammer. Aplasta una planta cada 3 s y sube al momento (DO-06, Carmine, 2 ene 2027) |
| A los 25 s, o al perder 6 plantas | Boxer: "¡No le llegamos! ¡Recojan, nos vamos!" Fundido a negro |
| Después | Al Invernadero. Sin menú de derrota. Ada y Patty tienen una idea |

- **No se gana ni se pierde nada:** ni semillas, ni regalo de consuelo, ni cuenta para la ayuda de Patty y Boxer.
- **Una vez por jugador.** Quien pierda antes de que llegue Slammer pierde de verdad y la tiene pendiente.
- **Llegan todos a verlo desde el nivel base 7.** Medido con el juego ya hecho (T-124, 2 ene 2027, `slammer.sim.ts`), con las cargas de Dropper a 15 y sin piezas del aire, 60 partidas por caso:

| Nivel base | Llegan a la ronda 3 | Con él en el jardín | Aplasta | Hasta el corte | Vidas en el corte |
|---|---|---|---|---|---|
| 6 | 0 | | | | |
| **7** | **60** | 18 s | 6 | 4,4 min | 2,2 |
| **8** | **60** | 18 s | 6 | 4,2 min | 2,2 |
| 13 | 60 | 18 s | 6 | 3,6 min | 3 |

- **Con el 6 no llega ninguna:** pierden de verdad en las rondas 1 y 2. A Blaster se le vence con el 7 u 8, así que casi nadie debería entrar con menos.
- **Siempre corta la sexta planta,** a los 18 s. Los 25 s quedan para quien tenga menos de 6 en el jardín.

## Lo que se lleva (T-122)

**Decidido por Carmine (28 dic 2026).** Mientras no se vence a Slammer, en su brote:

| Qué | Primer intento | Revancha | Ya vencido |
|---|---|---|---|
| **Antiaérea y paraguas** | No existen | Puestas, con candado. Son 2 de las 5 cartas; el jugador elige hasta 3 más | Libres, en todos los brotes |
| **Traca** | No existe | Prestada, sin ocupar mochila | Suya, regalada |
| **Tirachinas** | No se puede elegir | No se puede elegir | Libre, también aquí |

**Por qué las dos con candado.** Es una excepción a "el jugador puede ir con lo que quiera" (EC-01), y la simulación la pide: sin el paraguas no se gana ninguna, y sin la antiaérea, 3 de 180.

**Por qué el Tirachinas fuera.** Desde ahora alcanza a lo que vuela (T-126), y entero resuelve el brote él solo. Y tiene que estar fuera **también en el primer intento**: si no, le llegaría a Slammer el día en que nada le llega.

**La excusa (PZ-05, Carmine, 1 ene 2027):** está en el taller de Ada, que le está enseñando a apuntar hacia arriba. Así quien ya lo pagó no pierde algo: lo recupera mejorado. Lo dicen el panel y su hoja de la mesa.

**Antes de vencerlo, las piezas no salen de este brote** (PZ-04, Carmine, 1 ene 2027).

## Tropas y niveles

**Decidido por Carmine (28 dic 2026):** vuelven el gusano, el acorazado, el Copycat, el Skipper y el Brick, con el color de Slammer, más una nueva, Dropper. **Del nivel 10 al 13, y la escolta final, el 14.** El Brick, también del 10 al 13 y más rápido de lo normal.

- **El color,** el de Slammer (`recruits`, ADR-0024): A, Papel carbón (SM-10, Carmine, 31 dic 2026), azul fuerte con una orilla clara arriba a la izquierda de cada pieza, como una copia mal calcada. Frenadas, el cuerpo cambia poco: el hielo se lee por los cristales y el copo.
- **Por qué vuelven, si Nimda fue su despedida (SM-03, propuesta):** Slammer copia lo que encuentra. Boxer: "A esas ya las vencimos, y alguien las volvió a copiar con prisa."
- **El Brick va un 50 % más rápido (SM-04, Carmine, 31 dic 2026).** Con el doble, el nivel base 10 baja de 47 a 2 de 60, y el 11, de 59 a 29. A su velocidad de siempre sale lo mismo que al 50 % (50 y 58).

| Nivel | Gusano | Acorazado | Brick | Dropper | Cada carga de Dropper |
|---|---|---|---|---|---|
| 10 | 3651 | 14.603 | 36.508 | 5476 | 548 |
| 11 | 5126 | 20.506 | 51.265 | 7690 | 769 |
| 12 | 7199 | 28.795 | 71.987 | 10.798 | 1080 |
| 13 | 10.834 | 43.335 | 108.337 | 16.251 | 1625 |
| 14 | 15.213 | 60.852 | | | |

Vida y daño con la fuerza de todos. Los Copycat dejan copias de su mismo nivel. Para comparar: una disparadora de nivel 10 tiene 469 de vida con un cañón y 1406 con tres. Las cargas eran un 40 % más flojas (9 de base) hasta T-121; ahora, 15.

## Rondas de la revancha (SM-05)

5 rondas (decidido). **Se empieza con 2000 monedas, más las 200 de Boxer** (los demás brotes, 700). Lo presenta Ada.

| Ronda | Lo que enseña | Gusano | Acorazado | Copycat | Skipper | Dropper | Brick | Niveles |
|---|---|---|---|---|---|---|---|---|
| 1 | **La antiaérea,** con una sola Dropper por el centro | 12 | 3 | 5 | | 1 | | 10 |
| 2 | Dos a la vez, por carriles distintos | 13 | 3 | 4 | 2 | 2 | | 10 y 11, a medias |
| 3 | **El paraguas,** con un Brick por abajo | 15 | 4 | 3 | 2 | 3 | 1 | 11 |
| 4 | La oleada grande. Boxer cuenta quién fue Slammer | 15 | 5 | 6 | 2 | 5 | 1 | 12 y 13, a medias; el Brick, 13 |
| 5 | Escolta, Slammer a los 12 s y un Brick a los 16 | 5 | 1 | 2 | | | 1 | La escolta, 14; el Brick, 13; los refuerzos, 11 y 12 |

- **Todo llega por la derecha,** sin puertas ni sobrecarga.
- **Por qué 2000 y no 700:** con 700 más las 200 de Boxer, el nivel base 10 no gana ninguna de 60 y el 11 gana 3. No da tiempo a sembrar y a comprar las piezas.
- **Las 200 de Boxer son un detalle, no una ayuda:** con ellas o sin ellas sale lo mismo (47 y 48 de 60 con el nivel base 10).

## El jefe: Slammer, el Relámpago (T-123)

**Decidido por Carmine (28 dic 2026), la propuesta A, "El picado":** vuela y cada 8,5 s se lanza sobre una planta, primero las antiaéreas, casi sin avisar. Si hay un paraguas, rebota y se queda 5 s en el suelo, donde le da todo. Si no, la aplasta y deja una copia que también se lanza.

> Con Blaster reaccionas. Con este te preparas antes.

El turno:

1. **Arriba.** Fuera de alcance de todo menos de la antiaérea y de la traca (y, al rejugarlo, del Tirachinas).
2. **Picado, a los 8,5 s.** 0,7 s de sombra en la casilla y cae. No da tiempo a responder: el paraguas ya tenía que estar.
3. **Con paraguas:** rebota, el paraguas pierde un golpe y él queda 5 s en el suelo, delante, en ese carril. Le da todo.
4. **Sin paraguas:** la aplasta, tenga la vida que tenga. Queda 1 s en el suelo, deja una copia y vuelve arriba.

- **A quién se lanza:** a una antiaérea mientras haya alguna, sin repetir casilla si hay otra. Si no queda ninguna, a cualquier cosa que dispare.
- **Las copias:** hasta 4 a la vez, con un 8 % de su vida. Se lanzan igual, quitan la mitad de la vida llena de la planta y se rompen contra un paraguas, que pierde lo mismo que con él (PG-08b). La antiaérea las derriba.
- **En el aire, la antiaérea le hace un tercio del daño** (SM-16). A las copias, todo.
- **Enfurecido** (un tercio de la vida o menos): cada 6,5 s, a cualquiera que dispare.
- **Refuerzos:** una tropa cada 10 s, por turnos entre los carriles, y una Dropper cada 20 s.
- **No cruza.** Se pierde por las vidas, y perder con él en pie es perder contra él.
- **Vida:** 105.000 (115.500 con la fuerza de todos). Es mucha porque en los 5 s del suelo le dispara el jardín entero.

Las reglas enteras, como han quedado, en `mecanicas/jefes.md`.

### En qué se distingue

- **De Blaster:** aquel avisa 4 s y se le responde con un muro. Este no da tiempo.
- **De Melissa y Creeper,** que también saltan: a ellos no hay forma de pararles el golpe.
- **Es la primera vez que el jugador elige dónde cae el jefe** antes de que se lance: el paraguas en una antiaérea lo tumba en ese carril.

## Simulación (28 dic 2026, la versión de 5 rondas)

En una copia aparte del repo, en 0.44.0, con un prototipo de Dropper, de las dos piezas y del jefe. El bot de siempre: muros, disparadoras de 3 cañones y minas de fuego. Dos antiaéreas, en los carriles 2 y 4; hasta 4 paraguas en las rondas y 8 en la final. Sin ballestas, Tirachinas, inventos ni A toda marcha. 60 partidas por caso.

| Nivel base | Ganadas | Dónde cae | Combate final | Duración |
|---|---|---|---|---|
| 8 | 0 de 60 | Rondas 1 (24) y 2 (36) | | |
| 9 | 0 de 60 | Ronda 3 (60) | | |
| 10 | 47 de 60 | Ronda 5 (13) | 98 s | 8,4 min |
| **11 (la referencia)** | **59 de 60** | Ronda 4 (1) | 60 s | 7,6 min |
| 12 | 60 de 60 | | 47 s | 7,1 min |
| 13 | 60 de 60 | | 26 s | 6,7 min |

Con los niveles base 8 y 9 tampoco gana ninguna dejando las antiaéreas para la ronda 2 o la 3: no es el orden de compra.

**Las piezas deciden el brote.** Partidas ganadas de 60:

| Prueba | Base 10 | Base 11 | Base 12 | Base 13 |
|---|---|---|---|---|
| **Con las dos** | **47** | **59** | **60** | **60** |
| Sin antiaérea | 0 | 3 | 0 | |
| Sin paraguas | 0 | 0 | 0 | |
| Sin ninguna | 0 | 0 | | 0 |
| Con paraguas que protege pero no lo tumba | 0 | 0 | | |

La última fila dice cuál es la jugada del brote: **tumbarlo**, no aguantarlo.

**Al acortar el brote, la antiaérea dejó de hacer falta,** y hubo que arreglarlo. Con las cargas de Dropper como estaban (6 de daño en el nivel 1), sin antiaérea se ganaban 53 de 60 con el nivel base 10. Con 9, ninguna. **Si alguien baja ese número, hay que repetir esta prueba.**

**La traca** gastada en tumbar a Slammer no cambia quién gana (47 y 59), pero acorta la pelea: de 98 a 79 s con el nivel base 10, y de 60 a 44 con el 11. Es un premio, no una llave.

**El Tirachinas, si se pudiera llevar** (montado desde la ronda 2, con paraguas):

| Prueba | Base 10 | Base 11 |
|---|---|---|
| Entero, da al aire con todo su daño, **sin antiaérea** | 53 | 53 |
| Entero, da al aire con la mitad, sin antiaérea | 15 | 19 |
| Entero, no da al aire, sin antiaérea | 0 | 0 |
| Recién hecho, da al aire con todo, sin antiaérea | 0 | 14 |
| Entero, da al aire con todo, con antiaérea | 48 | 60 |

Dejarlo fuera hasta vencerlo es lo correcto: entero hace el trabajo de la antiaérea. Y dice también lo que pasará después (TI-10, T-126).

**Lo que no mide:** recolocar, la granada guardada para cuando está en el suelo, la ballesta, los inventos y A toda marcha. Todo eso juega a favor del jugador.

## Simulación con las piezas de verdad (T-121, 31 dic 2026)

`src/game/sim/slammer.sim.ts`, con el guion, la dionea y el paraguas del juego, recién conseguidos (nivel 1), y sin jefe. El mismo bot, con dos dioneas en los carriles 2 y 4, sembradas antes que las columnas, y hasta 4 paraguas sobre lo que más vale. 60 partidas por caso, moviendo un poco el guion en cada una.

| Prueba | Nivel base | Pasan la ronda 4 | Ganadas | Duración |
|---|---|---|---|---|
| Con las dos piezas | 9 | 0 de 60 (caen en la 3 y la 4) | 0 | |
| Con las dos piezas | 10 | 60 | 60 | 7,2 min |
| **Con las dos piezas** | **11 (la referencia)** | **60** | **60** | 6,9 min |
| Con las dos piezas | 12 | 60 | 60 | 6,7 min |
| Sin dionea | 10 | 4 | 1 | 8,1 min |
| Sin dionea, con dos columnas de disparadoras en vez de tres | 10 | 3 | 2 | 8 min |
| Sin dionea | 11 | 30 | 18 | 8 min |
| Sin dionea, con dos columnas | 11 | 32 | 26 | 7,7 min |
| Sin paraguas | 10 y 11 | 60 | 60 | 7,3 y 6,9 min |

- **La carga de Dropper pasa de 9 a 15 (Carmine, 31 dic 2026).** Con 9, quien montaba dos columnas pasaba la ronda 4 sin dionea en 36 de 40 partidas con el nivel base 10, y la pieza sobraba. Con 12, en 21; con 15, en 2; con 18, en ninguna, ni con el nivel base 11. Con dionea, 40 de 40 con cualquiera de esos daños.
- **El prototipo lo escondía:** se midió con un solo bot, el de tres columnas. Quien aguanta mejor sin ella monta menos y antes. Por eso la prueba lleva los dos.
- **El paraguas aún no decide nada en las rondas:** las dioneas derriban casi todo antes de que suelte. Está para Slammer (T-123).
- **Con Slammer será más difícil y más largo:** esta tabla no se compara con la de arriba, que lo lleva. Repetida en T-123, abajo.
- **Nunca se llega al tope de 60 enemigos:** la ronda 4, con todas sus copias, son 40.

## Simulación con Slammer (T-123, 2 ene 2027)

`src/game/sim/slammer.sim.ts`, con el jefe del juego: 105.000 de vida y la dionea a un tercio mientras vuela (SM-16). El mismo bot, que ahora cubre antes de la ronda 5, primero las dioneas y luego lo que más vale. 60 partidas por caso.

| Prueba | Nivel base | Ganadas | Pelea con él | Rebota y aplasta, por partida | Duración |
|---|---|---|---|---|---|
| Con las dos piezas | 9 | 0 (caen en la 3 y la 4) | | | |
| Con las dos piezas | 10 | 60 | 69 s (49 a 101) | 3,7 y 2,6 | 7,4 min, y la que más, 8,1 |
| **Con las dos piezas** | **11 (la referencia)** | **60** | **61 s (41 a 92)** | 3,8 y 1,6 | 7,2 min, y la que más, 7,8 |
| Con las dos piezas | 12 | 60 | 55 s | 2,8 y 2,4 | 7,1 min |
| Con las dos piezas | 13 | 60 | 36 s | 2,2 y 0,9 | 6,7 min |
| Sin dionea | 10 y 11 | 0 y 0 | | | |
| Sin dionea, con dos columnas | 10 y 11 | 0 y 1 | | | |
| Sin paraguas | 10 y 11 | 0 y 0 | | | |
| Con un paraguas que protege y no lo tumba | 10 | 55 | 115 s | 9,2 y 4,6 | 8,2 min |
| Con un paraguas que protege y no lo tumba | 11 | 60 | 144 s | 12,7 y 4,9 | 8,6 min |

- **Cumple con el 9, el 11 y la duración.** Con el 10 se gana más de lo pedido: las 60, y se pedían de 42 a 54.
- **Las dos piezas hacen falta.** Sin dionea o sin paraguas no se gana.
- **Por qué un tercio (SM-16).** Con 130.000 de vida y la dionea entera, las dos dioneas lo vencían solas en un minuto: daba casi igual tumbarlo (54 s, y 69 sin tumbarlo) y sin paraguas se ganaban 11 de 60. Más vida o más refuerzos solo alargaban la pelea.
- **Aguantar sin tumbarlo no hace perder,** como sí pasaba en el prototipo. Cuesta más del doble de tiempo con el 11, y con el 10, 1,7 veces más y alguna derrota. Carmine lo acepta así.

## Riesgos de diseño

- **El salto desde Blaster es el más grande del juego.** A Blaster se le vence con nivel base 7 u 8, y aquí se empieza a ganar con el 10. Subir del 8 al 10 cuesta 35.100 semillas: unas 11 victorias repitiendo el brote 11 (estimado). Carmine lo acepta así (SM-06). Al jugador no se le dice qué nivel hace falta. Si jugando pesa, lo que lo mueve es el precio de los pasos al 9 y al 10 en el vivero (15.600 y 19.500); bajar tropas, no.
- **Paga menos que uno de 8 rondas.** El tope de la partida es de 1083 semillas, frente a las 1275 de Blaster, y el semillero del Refugio también suma por ronda. A cambio, dura bastante menos.
- **Quien lo rejuegue sin las piezas pierde casi siempre.** Es lo que significa "libre". El Tirachinas entero con el paraguas es la otra forma de ganarlo.
- **Del 13 en adelante las voladoras van sueltas.** Con las cartas libres, un brote que las lleve por docenas obligaría a llevar la antiaérea. La traca y el Tirachinas son la salida de quien no la lleve.
- **Muchas cosas nuevas en pocas rondas.** La voladora se ve antes de la derrota, la antiaérea llega en la ronda 1, el paraguas en la 3 y la traca no la exige nadie.
- **Que la derrota parezca trampa.** Tiene que verse que las semillas pasan por debajo de él. No es que tenga mucha vida: es que no le llegan.
- **Parecido con Plantas contra Zombies:** tiene una planta con hoja de paraguas y un cactus que tira a los globos. Aquí el paraguas es de chapa y de Ada, se pone encima y tumba al jefe; y la antiaérea no es un cactus.
- **La escala de la ciudad hay que rehacerla** del 13 en adelante (LC-04). Un nivel 10 del viaje vale entre un 5 y un 6 de la ciudad.

## Historia

Guion en T-125. Vuelven del Invernadero con un paraguas de chapa. Al vencerlo, Ada regala la traca que había prestado: la guardaba para una fiesta, y era esta.

## Decisiones

| # | Pregunta | Recomendación | Decide |
|---|---|---|---|
| SL-06 a SL-09 | La derrota obligada | **Cerradas (23 dic 2026)** | **Carmine (23 dic 2026)** |
| SM-02 | Qué tropas vuelven | **Cerrada (28 dic 2026):** gusano, acorazado, Copycat, Skipper y Brick, con el color de Slammer | **Carmine (28 dic 2026)** |
| SM-05 | Cuántas rondas y con cuántas monedas | **Cerrada:** las 5 rondas y las 200 de Boxer (28 dic 2026); la tabla y las 2000 de salida (31 dic 2026) | **Carmine (28 y 31 dic 2026)** |
| SM-06 | El salto del nivel base 8 al 10 | **Cerrada (28 dic 2026):** se queda así, y se mira jugando | **Carmine (28 dic 2026)** |
| SM-07 | Los niveles | **Cerrada (28 dic 2026):** tropas y Brick del 10 al 13, escolta 14, y el Brick más rápido (antes, ese mismo día, hasta el 14 y el 15) | **Carmine (28 dic 2026)** |
| SM-08 | Cómo pelea Slammer | **Cerrada (28 dic 2026):** la A, "El picado" | **Carmine (28 dic 2026)** |
| SM-09 y PZ-01 | Las piezas con candado hasta vencerlo | **Cerradas (28 dic 2026):** la antiaérea y el paraguas, 2 de las 5 cartas, y la traca prestada aparte | **Carmine (28 dic 2026)** |
| PZ-06 | El Tirachinas, sin poder elegirse hasta vencerlo | **Cerrada (28 dic 2026):** sí | **Carmine (28 dic 2026)** |
| SM-01 | Qué no se cuenta | **Cerrada (31 dic 2026):** autor, país, programa y servicios caídos | **Carmine (31 dic 2026)** |
| SM-03 | Por qué vuelven | Slammer las ha copiado | Carmine |
| SM-04 | Cuánto corre el Brick | **Cerrada (31 dic 2026):** un 50 % más | **Carmine (31 dic 2026)** |
| SM-15 | Cuándo regala Boxer sus 200 | **Cerrada (31 dic 2026):** en todas las partidas de este brote | **Carmine (31 dic 2026)** |
| SM-11 | Su aspecto | **Cerrada (2 ene 2027):** A, el gusano aviador | **Carmine (2 ene 2027)** |
| SM-16 | Tumbarlo no decidía la partida | **Cerrada (2 ene 2027):** la antiaérea le hace un tercio del daño mientras vuela, y su vida baja de 130.000 a 105.000 | **Carmine (2 ene 2027)** |
| SM-12 | Los números de Slammer | **Cerrada (1 ene 2027):** los de arriba, PROVISIONAL | **Carmine (1 ene 2027)** |
| SM-13 | Si se lanza antes de su ronda | **Cerrada (1 ene 2027):** no; en la ronda 4 solo cruza el cielo | **Carmine (1 ene 2027)** |
| SM-10 | El color de Slammer | **Cerrada (31 dic 2026):** A, Papel carbón | **Carmine (31 dic 2026)** |

Las del panel (PZ-02 a PZ-06), en T-122; las de la derrota (DO-01 a DO-06), en T-124; el guion (SM-14), en T-125. Las de cada pieza, en su task.
