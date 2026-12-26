# Brote 11: Blaster

Diseño del 26 dic 2026. Un francotirador que no baja al jardín y duerme tu mejor planta. Lo construyen T-108 a T-110, y la historia, T-114 y T-115. Lo marcado "propuesta" está por aprobar; todos los números son PROVISIONAL.

**Estado:** T-108 (0.37.2) trajo a Spotter, T-109 (0.37.5), sus 8 rondas, y T-110 (0.38.0), a Blaster, que abre el brote en la ruta. T-114 (0.39.3), los comentarios y las fotos de la azotea. T-115 (0.40.1), la cinemática del encargo: el brote está entero. Las reglas como están en el juego, en `mecanicas/jefes.md` y `mecanicas/plantas.md`.

## Idea

Desde el brote 1, tener una planta mucho mejor que las demás solo tiene ventajas. Aquí tiene un precio: **Blaster se asoma en el carril de la que más vale y le dispara.** No la mata: la duerme veinte segundos.

Así el jugador decide por dónde sale el jefe. La mejor planta es el cebo.

## El original (2003)

Blaster entraba solo por la red, y el equipo avisaba de que se iba a apagar en un minuto. Todos los equipos infectados llevaban una orden: disparar peticiones, a partir del mismo día, contra el sitio que repartía el arreglo (<https://en.wikipedia.org/wiki/Blaster_(computer_worm)>).

De ahí sale el jefe: **todos apuntando a lo que más vale.** La cuenta atrás no se usa, porque ya es de Sasser.

**Qué no se cuenta (BL-01, cerrada por Carmine el 26 dic 2026):** quién lo hizo, su país, a qué empresa apuntaba ni a quién afectó.

## Lo que trae

| Qué | Dónde |
|---|---|
| Spotter, la mantis farola: apunta con una línea de luz y dispara de lejos | T-108 (hecha, 0.37.2; reglas en `mecanicas/enemigos.md`) |
| Las 8 rondas | T-109 (hechas, 0.37.5) |
| Blaster y las plantas dormidas | T-110 |
| La historia del brote y la cinemática del encargo a CryptoLocker | T-114 y T-115 |

El Tirachinas llega en esta fase, pero no lo trae el brote: se descubre en la mesa de investigación al vencer a Sasser (`17-tirachinas.md`, T-111 a T-113). Ninguna ronda de aquí lo exige. El paraguas es del brote 12, tras la derrota obligada.

## Una sola regla para todo el brote

**Si ves la línea de luz, pon un escudo delante.**

El disparo va a su blanco por encima de las demás plantas. Solo lo para un escudo: un muro, un bloque del muro de hielo o una disparadora con escudo. Es lo que ya hacen los versos (`waveReach`), así que el jugador lo aprendió en el brote 2.

| | Spotter (rondas) | Blaster (jefe) |
|---|---|---|
| A quién apunta | A la planta que más vale de su carril | A la que más vale de todo el jardín |
| Aviso | 2 s de línea de luz | 4 s de línea de luz |
| Qué hace | Daño | Duerme 20 s; en la ronda final, 30 s |
| Si hay un muro | Le quita vida | Lo rompe |

"La que más vale" es la que más daño hace por segundo, con su nivel, sus cañones y sus mejoras. Cuentan la disparadora, la ballesta y el Tirachinas. La cuenta (`firePower`) y quién para el disparo (`snipeEnd`) están en `src/game/core/snipe.ts` desde T-108, para los dos.

## Tropas y niveles (BL-02)

**Decidido por Carmine (26 dic 2026):** las tropas de la ciudad van del nivel 1 al 5, y el 5 solo sale en la escolta final. El Brick sigue cuatro niveles por encima (LC-03). Desde el brote siguiente, ningún Brick baja del 10 (Carmine, 27 dic 2026).

Las de la ciudad que ya existen (Capper, Lid, Sprayer y el Brick) y una nueva, Spotter. Con su color, sin tinte.

## Rondas (BL-03, cerrada por Carmine el 26 dic 2026)

8 rondas y 700 monedas al empezar. Todo llega por la derecha. Lo presenta Ada (BL-04, cerrada).

| Ronda | Lo que enseña | Capper | Lid | Sprayer | Spotter | Brick | Niveles |
|---|---|---|---|---|---|---|---|
| 1 | Las de siempre | 17 | 3 | 3 | | | 1 |
| 2 | **Spotter**, uno solo por el centro | 17 | 3 | | 5 | | 1 y 2 |
| 3 | Las dos que disparan, a la vez | 18 | 3 | 4 | 5 | | 1 y 2 |
| 4 | Un Spotter a cubierto detrás de un Brick | 19 | 3 | 3 | 4 | 1 | 2; el Brick, 6 |
| 5 | **Blaster se asoma.** Boxer cuenta quién fue | 20 | 4 | 5 | 5 | | 3 |
| 6 | Su primer disparo, a los 30 s | 21 | 4 | 3 | 5 | 1 | 3 y 4; el Brick, 8 |
| 7 | La oleada grande. Dos disparos, a los 25 y a los 50 s | 21 | 4 | 2 | 6 | 2 | 3 y 4; los Bricks, 8 |
| 8 | Tres Bricks nada más empezar, escolta, Blaster, refuerzos y, a los 40 s, otros cuatro Bricks | 5 | 3 | | 2 | 7 | La escolta, 5; los Bricks, 8 y uno de 9; el resto, 3 y 4 |

- **Pesos de los niveles:** ronda 2, dos partes de nivel 1 y una de 2; ronda 3, una y dos; ronda 6, tres partes de nivel 3 y una de 4; ronda 7, dos y una; ronda 8, mitad y mitad.
- **Los disparos de las rondas 6 y 7** son los del jefe: apunta 4 s y duerme. Ahí no se le puede hacer daño y no llega escuadra. Sirven para aprender antes de la pelea.

## El jefe: Blaster, el Francotirador (T-110)

**Decidido por Carmine (26 dic 2026), la propuesta A, "El duelo de azoteas":** no baja nunca al jardín; se asoma en el carril de la planta más valiosa; apunta 4 s y, si acierta, la duerme 10 s (20 s desde el 27 dic 2026, valor final de Carmine); solo se le puede dar mientras se asoma; enfurecido, apunta a dos.

El turno entero dura 8 s:

1. **Escondido, 3 s.** Fuera de alcance. Medio segundo antes de salir, brilla el catalejo en la azotea donde va a asomarse.
2. **Apunta, 4 s.** Se asoma y sale la línea de luz hasta su blanco. Desde ya se le puede dar.
3. **Dispara** y sigue a la vista 1 s más.

- **Se le puede dar 5 de cada 8 segundos,** y solo desde el carril en el que está.
- **Nunca dos veces seguidas el mismo carril,** mientras haya otro con algo que dispare. No repite planta y se mueve.
- **Apunta a la casilla, no a la planta.** Si cuando dispara ya no hay nada, falla. Recolocar o fusionar la planta con otra es esquivar.
- **El muro que para el disparo se rompe.** Si aguantara, bastaría con un muro por carril para que el jefe no hiciera nada. Cada disparo cuesta un muro (150) o una siesta.
- **Dormida:** no dispara. Se la puede seguir mordiendo. Se despierta a los 20 s (30 s en la ronda final), o antes si se la fusiona, se la infunde, se la recoloca o se la sube de nivel (BL-07).
- **Enfurecido** (un tercio de la vida o menos): dos líneas a la vez, a dos carriles.
- **Refuerzos:** mientras siga en pie sale una tropa cada 8 s, por turnos entre los cinco carriles (iban a ser cada 3 s; ver "Simulación con Blaster"). Él no puede cruzar, así que sin refuerzos la pelea no se podría perder.

### Lo que cambia respecto a la propuesta A: la escuadra (BL-08, decidida por Carmine el 26 dic 2026)

**Cuando acierta, por ese carril entra una escuadra:** un Lid y dos Cappers. Si el disparo da en un muro o falla, no entra nadie.

No estaba en la propuesta A. Se añadió porque, tal cual, **dormir una planta no cambiaba nada.** Medido con nivel base 6, 60 partidas, y sin los disparos de las rondas 6 y 7 (con ellos, 32 en vez de 33):

| Prueba | Ganadas |
|---|---|
| Blaster duerme, sin escuadra | 39 de 60 |
| Lo mismo, sin responder nunca a la línea de luz | 39 de 60 |
| Blaster no duerme, sin escuadra | 39 de 60 |
| Con escuadra, el disparo no duerme | 39 de 60 |
| **Con escuadra y dormida** | **33 de 60** |
| Con escuadra y dormida, sin responder nunca a la línea de luz | **18 de 60** |

Con la escuadra, poner el muro a tiempo casi dobla las victorias. Sin ella daba igual hacerlo. Además se entiende: él abre el hueco y los suyos entran por ahí.

### En qué se distingue

- **De Nimda,** que también se esconde: ella sale por una puerta al azar; a Blaster lo traes tú.
- **De Sasser:** él deshace lo que ya hiciste; Blaster te quita lo que estás usando.
- **Es el primer jefe que no se puede perder porque cruce.** Se pierde por las vidas, como en una ronda.

## Simulación del prototipo (26 dic 2026)

Es la del diseño, con un refuerzo cada 3 s. La de lo que hay en el juego, en "Simulación con Blaster". En una copia aparte del repo, en 0.37.1, con un prototipo de Spotter, de Blaster y de los disparos de las rondas 6 y 7. El bot de los brotes 4 a 10: muros, 3 cañones y minas de fuego, y aquí, además, un muro delante cuando ve la línea y le llega la moneda. Sin ballestas, inventos, ingenios ni A toda marcha. 60 partidas por caso.

| Nivel base | Ganadas | Dónde cae | Combate final | Disparos parados y acertados |
|---|---|---|---|---|
| 5 | **0 de 60** | Rondas 6 y 7 | | |
| 6 | 32 de 60 | Rondas 7 y 8 | 182 s | 10,6 y 16,6 |
| 7 | 60 de 60 | | 87 s | 7,9 y 5,6 |
| 8 | 60 de 60 | | 47 s | 4,8 y 2,2 |
| 10 | 60 de 60 | | 14 s | 1,8 y 0,2 |

- **Pide un nivel base más que Sasser,** que con el 5 se gana en 16 de 24 y con el 6, en 24 de 24. Es lo que preveía la spec 13 ("6 a 7").
- **El salto está entre el 5 y el 6.** Quien venció a Sasser con el 5 aquí no pasa de la ronda 7 si juega como el bot. El paso al 6 cuesta 8000 semillas y pide el nivel 10 investigado (5000). **Al jugador no se le obliga ni se le dice nada** (Carmine, 26 dic 2026): a estas alturas lo intuye él.
- **La escolta en el nivel 5 casi no se nota:** con ella en el 4, 35 de 60. Son diez tropas al principio.
- **Las perillas finas, en orden:** lo que tarda en disparar (apuntando 3 s en vez de 4, 4 de 60) y el tamaño de la escuadra (con un Sprayer más, 7 de 60). La vida del jefe mueve poco.
- **Con nivel base 10 dura un suspiro.** Se probó que se agachara al perder un 20 % por asomada: pasa de 14 a 23 s y deja de disparar. No compensa.

**Lo que no mide:** Recolocar para esquivar, usar la mejor planta como cebo, la granada guardada para cuando se asoma y las mejoras de la ballesta. Todo eso juega a favor del jugador.

## Simulación del suelo (T-109, 0.37.5)

El guion del juego, sin jefe ni sus disparos (`src/game/sim/blaster.sim.ts`): es con lo que se compara T-110. El bot de siempre, 60 partidas por caso y el guion movido hasta un segundo.

| Nivel base | Pasan la ronda 7 | Ganan (sin jefe) | Dónde cae | Vidas al acabar |
|---|---|---|---|---|
| 5 | 0 de 60 | 0 de 60 | Rondas 6 (24) y 7 (36) | 0 |
| 6 | 48 de 60 | 44 de 60 | Rondas 7 (12) y 8 (4) | 2,1 |
| 7 | 60 de 60 | 60 de 60 | | 3 |
| 8 | 60 de 60 | 60 de 60 | | 3 |

**La forma de la ronda 7 pesa más que su ritmo.** Con las mismas tropas y nivel base 6:

| Los dos Bricks | Pasan la ronda 7 |
|---|---|
| A la vez, por los carriles 2 y 4 | 29 de 60 |
| Lo mismo, con las oleadas de la 7 un 15 % más separadas | 26 de 60 |
| Uno tras otro, por carriles distintos (2 y 4) | 63 de 120 |
| **Uno tras otro, los dos por el centro (la elegida)** | **93 de 120** |
| A la vez, por los carriles de fuera | 108 de 120 |
| A mitad de ronda | 60 de 60 |

La referencia del diseño era unas 7 de cada 10. Si T-110 la deja demasiado dura o blanda, es la primera perilla.

## Simulación con Blaster (T-110)

El juego de verdad (`src/game/sim/blaster.sim.ts`), con el bot de siempre, que siembra un muro delante cuando ve la línea.

**Con la ronda final más dura (0.41.2 y 0.41.3, 27 dic 2026, Carmine),** lo que hay en el juego: siesta de 30 s en la final y siete Bricks, tres nada más empezar y cuatro a los 40 s. Son de nivel 8, menos el del centro de los tres primeros, que es de nivel 9 (0.41.3; con los siete en el 8 se ganaba lo mismo).

| Nivel base | Ganadas | Combate final |
|---|---|---|
| 5 | 0 de 60 | |
| 6 | 0 de 60 | |
| 7 (la referencia) | 26 de 60 | 135 s |
| 8 | 60 de 60 | 89 s |
| 10 | 60 de 60 | 15 s |

- **Pesan los Bricks, no la siesta:** con 30 s y sin ellos, el 7 gana 24 de 24.
- **Por qué no van en el nivel 10:** con él, el 7 no gana ninguna de 60 y el 8, una. Uno de nivel 10 tiene 36.508 de vida, y las semillas le hacen la mitad. Tampoco basta con retrasar los cuatro últimos a los 70 o a los 100 s.
- **El bot juega peor que una persona:** no usa inventos ni A toda marcha y no despierta plantas a propósito.
- Fallan dos casos de la simulación: el del 7, que pide 9 de cada 10, y el del 6, que pide que responder a la línea ayude.

**Con la siesta de 20 s (0.41.1, 27 dic 2026, valor final de Carmine),** antes de esos Bricks:

| Nivel base | Ganadas | Combate final |
|---|---|---|
| 5 | 0 de 60 | |
| 6 | 19 de 100 | 113 s |
| 6, sin responder nunca a la línea | 19 de 100 | 122 s |
| 7 (la referencia, BL-11) | 60 de 60 | 69 s |
| 8 | 60 de 60 | 50 s |
| 10 | 60 de 60 | 15 s |

Con el 7 o más no cambia nada. Con el 6 se gana menos de la mitad que antes, y al bot ya no le sirve responder a la línea: el caso de la simulación que lo pide falla (pendiente de que Carmine decida).

**Con la de 10 s (T-110, hasta 0.41.0),** y también la tabla de los refuerzos de más abajo:

| Nivel base | Ganadas | Combate final |
|---|---|---|
| 5 | 0 de 60 | |
| 6 | 42 de 100 | 170 s |
| 6, sin responder nunca a la línea | 26 de 100 | 199 s |
| 7 (la referencia, BL-11) | 60 de 60 | 77 s |
| 8 | 60 de 60 | 52 s |
| 10 | 60 de 60 | 15 s |

**El ritmo de los refuerzos es la perilla.** Con nivel base 6, partidas ganadas de cada 100 (la primera fila, de 60):

| Refuerzo | Respondiendo | Sin responder |
|---|---|---|
| Cada 3 s, con Lid | 15 de 60 | 9 de 60 |
| Cada 3 s, solo Capper | 34 | 16 |
| Cada 4,5 s, sin Lid | 36 | 25 |
| Cada 6 s, con Lid | 35 | 17 |
| Cada 6 s, sin Lid | 44 | 32 |
| Cada 7 s, con Lid | 38 | 27 |
| **Cada 8 s, con Lid (la elegida)** | **42** | **26** |
| Cada 8 s, sin Lid | 45 | 36 |
| Cada 8 s, con Lid y 30.000 de vida | 40 | 34 |
| Cada 9 s, con Lid | 42 | 29 |

- **El Lid hace que responder importe:** sin él se gana casi lo mismo sin poner un solo muro.
- **La vida del jefe apenas cambia quién gana,** como en el prototipo.

## Historia

Guion en T-114. En resumen: en la ronda 1, Boxer nota que los vigilan; en la 2, Ada dice la regla del brote; en la 5, Boxer cuenta quién fue Blaster; en la 7, Patty cae en la cuenta de que la mejor planta decide por dónde sale. Al vencerlo encuentran sus fotos, y después, la primera escena sin ellos: "Mientras tanto..." (T-115).

## Riesgos de diseño

- **Que parezca que el juego castiga mejorar.** La respuesta tiene que verse en la primera ronda en que dispara: el muro se rompe y la planta sigue despierta. Por eso los disparos de las rondas 6 y 7.
- **Que la línea no se vea.** Tiene que leerse sin color: una línea, una mirilla en la casilla y un sonido que sube. Sin parpadeos ni destellos.
- **Dormida no es congelada ni muerta.** Ojos cerrados, cabeza caída y una burbuja que se vacía con lo que le queda.
- **Dos reglas de "dormido" con el mismo nombre.** En el código `isAsleep` es de los jefes que esperan en el tablero (Michelangelo, Melissa). Lo de las plantas necesita otro nombre.
- **La edad recomendada.** Un francotirador con un fusil cambia el tono. Lo suyo es un trasto de azotea, nunca un arma que exista: el elegido, un catalejo y una antena de televisión (BL-09).

## Decisiones

BL-01 a BL-04 en T-109, BL-05 a BL-11 en T-110, SP-01 a SP-03 en T-108, BL-12 y BL-13 en T-114, EG-01 a EG-03 en T-115. Todas cerradas por Carmine el 26 dic 2026.
