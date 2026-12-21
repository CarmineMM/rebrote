# Brote 7: Chernobyl

Diseño del 15 dic 2026. Carmine pidió una tropa nueva que le dé uso a la ballesta (muy lenta, con escudo, con muchísima vida y poco daño) y un jefe lento, y aceptó la propuesta de ese día: el Brick y un jefe que funde el suelo. Lo construyen T-078 a T-080. Los números son un punto de partida y se ajustan con `npm run sim`.

**Estado:** con su jefe desde T-080 (0.28.0): se abre en la ruta al vencer a Melissa y el aviso de beta sale ahora al vencer a Chernobyl. Desde T-078 (0.25.2) tiene su guion de 8 rondas, y desde T-079 (0.26.0) llega el Brick y las tropas se ponen a cubierto. La simulación con el jefe, en "Simulación (T-080)".

## Idea

Es el brote de **la columna**. Llega el Brick, un bicho lentísimo que camina detrás de una plancha de hierro, y las demás tropas se ponen a cubierto detrás de él. Las semillas le dan siempre al primero, que es el que lleva el escudo. La ballesta, que atraviesa, llega a los de detrás.

El jefe es **Chernobyl, el Fundidor**: entra en la última ronda, muy despacio, detrás de su guardia de Bricks, y la casilla que pisa queda fundida: lo sembrado se pierde y ahí no se vuelve a sembrar en lo que queda de pelea. El suelo de afuera es una placa de circuito, y él la deja inservible.

## El original (1998)

CIH lo escribió un estudiante en Taiwán. Se escondía en los huecos de los programas sin hacerlos más grandes, esperaba al día 26 de abril y entonces borraba el principio del disco e intentaba reescribir la memoria de arranque de la placa: muchos ordenadores no volvieron a encender. Lo apodaron "Chernobyl" por la fecha.

No es un gusano.

**Cuidado con el nombre.** "Chernobyl" es el apodo histórico del virus, y también una tragedia de verdad. En el juego es un fundidor: metal al rojo, escoria y fragua. Nada de radiación, símbolos nucleares ni bromas sobre el accidente (CH-01).

## Lo nuevo para el jugador

- **Una tropa nueva, el Brick** (T-079), la primera desde el brote 3.
- **Las tropas se ponen a cubierto** detrás de él: se forma la columna.
- **Un jefe que le quita casillas al tablero** (T-080).
- Nada nuevo que sembrar ni montar: el brote 6 ya trajo la ballesta, y el Taller y el Refugio llegan con él. El paraguas se guarda para el brote 9.
- Al vencerlo por primera vez llegan 2 supervivientes (T-076).

## El Brick (T-079)

Decidido por Carmine: una unidad con escudo, muy lenta, con mucha resistencia y poco daño. Un tanque más resistente que el que había. Tiene que darle uso a la ballesta.

Propuesta, aceptada en lo grueso el 15 dic 2026, y sus detalles (BK-01 y BK-03 a BK-06), por Carmine el 16 dic 2026 con la recomendación. Hecho en T-079; las reglas, en `mecanicas/enemigos.md` ("El Brick y la columna"):

| Dato | Brick | Copycat acorazado (el tanque de hoy) |
|---|---|---|
| Vida, en el nivel 1 | 1000 | 400 |
| Velocidad | 0,08 casillas/s (unos 2 minutos en cruzar) | 0,16 |
| Mordisco | 20 por segundo | 50 por segundo |
| Monedas al caer | 40 | 25 |

- **Su escudo va delante:** las semillas le hacen la mitad de daño; lo que dejan (quemar o frenar) le llega entero. Lo ignoran el virote de la ballesta, la quemadura, las minas, la granada, el muro de hielo y lo que venga por abajo (BK-05).
- **Las tropas se ponen a cubierto:** toda tropa que camina y alcanza a un Brick en su carril se queda detrás de él y camina a su paso (BK-03). Así, lo primero que encuentran las semillas es siempre el escudo. Si el Brick se para a morder, las de detrás se paran y el escupidor escupe por encima (BK-04).
- **El virote** le da entero al Brick y un tercio a los 3 que vayan detrás.
- **No salta, no se esconde y no deja copia (BK-06).** El Skipper le pasa por encima y sigue solo; los jefes no se ponen a cubierto.
- **Su aspecto (BK-02, pendiente):** tres propuestas en `/proposals/bichos.html`, pestañas "Brick" y "Brick en el tablero": A, una cochinilla gorda que empuja una plancha remachada con franjas de aviso; B, un escarabajo que carga una tapa de alcantarilla; C, un bicho de chapa que avanza de frente como un ariete. Las tres, con cara de terco, la plancha abollándose en dos pasos con la vida y su paso pesado. El juego usa la A hasta que Carmine elija (`BRICK_DESIGN`, `brickArt.ts`).

Cuánta vida tiene según su nivel (con la fuerza de todos): 1830 en el 2, 2755 en el 3, 3868 en el 4 y 5822 en el 5 (escala de 0.31.5; eran el 4, el 6, el 8 y el 10). Contra las semillas vale el doble. B7-04 lo ponía por debajo de las demás tropas (del 4 al 7), pero el 16 dic 2026 Carmine decidió que desde el brote 7 ninguna tropa baja del 8, tampoco el Brick: sale en el 8 en todas sus rondas, que desde 0.31.5 es el 4, con la misma vida. Las simulaciones de abajo van con los niveles de entonces.

**Por qué asusta, si pega poco:** solo, no asusta. Lo que hace daño es lo que lleva detrás: un Copycat escupidor a cubierto escupe por encima del escudo sin que las semillas le lleguen.

**Con qué se le responde:** la ballesta, el fuego infundido (la quemadura no mira el escudo), las minas y la granada (la columna va apretada) y, cuando existan, los abrojos de Ada (camina tan despacio que se los come enteros).

### Simulación (T-079)

**Con las tropas del 8 al 10 y el Brick en el 8** (decidido por Carmine el 16 dic 2026, tras la primera simulación de abajo). El mismo bot, 10 partidas por caso, sin jefe:

| Nivel base | Sin ballestas: ganadas | La ronda más larga | Con ballestas: ganadas | La ronda más larga |
|---|---|---|---|---|
| 1 | 0 de 10 (cae en la ronda 1) | — | 0 de 10 (en la 1) | — |
| 3 | 0 de 10 (cae en la 2) | 151 s | 0 de 10 (en la 2) | 151 s |
| 5 | 1 de 10 (8 min de media) | 155 s | 0 de 10 (llega a la 5) | 155 s |

Un Brick de nivel 8 solo contra un carril: 79 s contra una disparadora de nivel 5 y 3 cañones, 39 s si es de fuego, 63 s con una ballesta detrás y 34 s con las dos. Ninguna ronda pasa de 4 minutos, pero con las disparadoras topadas en el nivel 5 (B7-05) el brote casi no se gana: es el aviso que pide "Las plantas siguen topadas", para que Carmine decida (subir el tope antes, bajar la vida del Brick o dejarlo así).

**Con la investigación "Disparadoras hasta el nivel 10" (T-083, 16 dic 2026):** el mismo bot, con el tope en el 10 y el nivel base del vivero que haga falta:

| Nivel base | Sin ballestas: ganadas | La ronda más larga | Con ballestas: ganadas | La ronda más larga |
|---|---|---|---|---|
| 5 | 1 de 10 | 155 s | 0 de 10 (llega a la 5) | 155 s |
| 6 | 10 de 10 (13,5 min) | 128 s | 9 de 10 (14,1 min) | 128 s |
| 7 | 10 de 10 (12,7 min) | 117 s | 10 de 10 (12,8 min) | 117 s |
| 8 | 10 de 10 (11,8 min) | 109 s | 10 de 10 (12,1 min) | 109 s |
| 10 | 10 de 10 (10,6 min) | 77 s | 10 de 10 (10,7 min) | 77 s |

El tope solo no basta: con nivel base 5 el bot cae en las primeras rondas, antes de poder subir de nivel en la partida. Desde el nivel base 6 (10.300 semillas más tras el 5) se gana casi siempre. Para que Carmine lo mire: entre la investigación (3000 entonces; 5000 desde 0.31.8) y el nivel base del 2 al 6 (24.500 con los precios nuevos), unas 27.500 semillas.

**Primera simulación, con las tropas del 5 al 9 y el Brick del 4 al 7** (B7-04, como se hizo T-079):

`npm run sim`, el bot con área y 3 cañones, 10 partidas por caso, sin jefe (la ronda 8, como las demás). Responde a cada columna antes de seguir montando: con ballestas, una en ese carril; si no, o si ya la tiene, fuego en la disparadora más adelantada (`columnAnswer`, `bot.ts`). Sus ballestas no llevan mejoras del Taller.

| Nivel base | Sin ballestas: ganadas | La ronda más larga | Con ballestas: ganadas | La ronda más larga |
|---|---|---|---|---|
| 1 | 0 de 10 (cae entre la ronda 1 y la 6) | 144 s | 0 de 10 (entre la 1 y la 4) | 143 s |
| 3 | 3 de 10 (13 min de media) | 131 s | 0 de 10 (llega a la 5, 6 o 7) | 130 s |
| 5 | 10 de 10 (12 min) | 96 s | 10 de 10 (13 min) | 103 s |

Ninguna ronda pasa de 4 minutos. Sin el Brick, el mismo guion se ganaba 7 de 10 veces con nivel base 1 y siempre con el 3: el Brick y su columna son el salto de dificultad del brote. Con nivel base 3 gana menos que el brote 6 (9 de 10): queda para revisarlo con Carmine, que decide (riesgo "Las plantas siguen topadas").

Un Brick de nivel 6 solo contra un carril armado (desde que pisa el césped hasta que cae; el de nivel 8, arriba):

| Defensa | Cae en |
|---|---|
| Una disparadora de nivel 5 y 3 cañones | 57 s |
| La misma, de fuego | 28 s |
| La normal y una ballesta detrás | 45 s |
| La de fuego y una ballesta detrás | 25 s |

El fuego y la ballesta lo resuelven claramente antes ("Un muro de vida aburrido"). La ballesta, además, les llega a los de detrás. El bot con ballestas no gana más porque gasta en ellas lo que no pone en disparadoras, y la suya no lleva mejoras.

### Simulación (0.31.5, todas de nivel 4 y 5)

El mismo bot (área y 3 cañones, sin ballestas ni investigación), 44 partidas por caso, con las disparadoras de 0.30.21. Se comparan los niveles del brote 6 en la escala nueva (tropas del 2 al 5 según la ronda, Brick del 2 al 4) con todas las tropas de nivel 4 y 5 y el Brick en el 4, lo que eligió Carmine el 21 dic 2026:

| Nivel base | Niveles del brote 6 | Todas de nivel 4 y 5 (la de ahora) |
|---|---|---|
| 1 | 0 %, llega a la ronda 4 | 0 %, cae en la 1 |
| 3 | 9 %, llega a la ronda 8 | 0 %, cae en la 2 |
| 5 | 100 % | 100 % |

El brote pide llegar con las disparadoras bien subidas en el vivero: es lo primero que se mira si resulta demasiado duro.

### Simulación (0.30.20, niveles del brote 6)

`npm run sim`, `-t "brote 7"`, el mismo bot (área y 3 cañones, sin ballestas), 10 partidas por caso, antes (tropas del 8 al 10) y después (los niveles del brote 6, 19 dic 2026):

| Nivel base | Antes | Después |
|---|---|---|
| 1 | 0 de 10 (cae en la ronda 1) | 0 de 10 (llega a la 5 o la 6) |
| 3 | 0 de 10 (cae en la 1 o la 2) | 0 de 10 (llega a la 6, la 7 o la 8; 4 llegan al jefe) |
| 5 | 10 de 10 (14,4 min) | 10 de 10 (11,9 min) |

Con ballestas y nivel base 5, de 4 a 5 de 10. Con nivel base 3 lo que queda duro es la pelea con Chernobyl, que no cambia.

Con la disparadora y la quemadura de 0.30.21 (y la ballesta sin mejorar), nivel base 3 sigue en 0 de 10 y nivel base 5 gana 10 de 10 también con ballestas.

### Simulación (T-080)

`npm run sim`, bloque "brote 7: Chernobyl, el Fundidor (T-080)" (`-t Fundidor`): el bot del brote (área, muros y 3 cañones) con la investigación del nivel 10, 10 partidas por caso. Contra el jefe no siembra en la escoria ni en lo que va a fundir, y lo de la casilla que brilla lo arranca o lo deja fundir un segundo antes de que llegue la fila, según le convenga (`smelterBot.ts`: arranca si lo que devuelve, en muros, aguantaría más que la pieza; así los muros se quedan, que compran tiempo, y las ballestas y lo recién sembrado se arrancan). Sus ballestas, sin mejorar o con las 5 de la cuerda y las 5 del virote (T-073).

La pelea cuenta desde que sale por el agujero hasta que cae o se pierde; tarda unos 50 s en pisar la primera columna. Las casillas fundidas y la columna a la que llega son la media de las partidas que llegan a él (el tablero va de la columna 8 a la 0; el bot tiene disparadoras en la 0 a la 2, la de fusionar en la 3, muros en la 4 y la ballesta en la 5). "Cruza toda la defensa": su fila llega al final del jardín.

| Nivel base | Ballestas | Ganadas | Partida | Pelea con él (la más larga) | Casillas fundidas | Llega a la columna | Cruza toda la defensa | Perdidas: en su pelea / antes |
|---|---|---|---|---|---|---|---|---|
| 6 | Sin ballestas | 10 de 10 | 14,8 min | 130 s (152 s) | 4,3 | 4,7 | 0 de 10 | 0 / 0 |
| 6 | Sin mejorar | 8 de 10 | 15,6 min | 152 s (203 s) | 5,4 | 3,6 | 1 de 9 | 1 / 1 |
| 6 | Al máximo | 8 de 10 | 14,5 min | 146 s (176 s) | 4,8 | 4,2 | 0 de 8 | 0 / 2 |
| 8 | Sin ballestas | 10 de 10 | 12,5 min | 87 s (87 s) | 2 | 7 | 0 de 10 | 0 / 0 |
| 8 | Sin mejorar | 10 de 10 | 13 min | 100 s (110 s) | 2,7 | 6,3 | 0 de 10 | 0 / 0 |
| 8 | Al máximo | 10 de 10 | 13,2 min | 128 s (146 s) | 4,1 | 4,9 | 0 de 10 | 0 / 0 |
| 10 | Sin ballestas | 10 de 10 | 11 min | 73 s (73 s) | 2 | 7 | 0 de 10 | 0 / 0 |
| 10 | Sin mejorar | 10 de 10 | 11,4 min | 86 s (105 s) | 2,1 | 6,9 | 0 de 10 | 0 / 0 |
| 10 | Al máximo | 10 de 10 | 11 min | 73 s (77 s) | 1,5 | 7,5 | 0 de 10 | 0 / 0 |

Lo que piden los riesgos de la task:

- **Con nivel base 6 se gana:** 10 de 10 sin ballestas y 8 de 10 con ellas; de las 4 perdidas, 3 caen en la ronda 7, antes del jefe.
- **Su rastro cruza toda la defensa en 1 partida de 10 como mucho** (nivel base 6 con la ballesta sin mejorar: el jefe se quedó al 2 % y un Brick salió del jardín). No hace falta que cambie de carril menos veces.
- **La pelea no pasa de 3 minutos de media:** 152 s la más larga de media; solo dos peleas pasan (192 s y 203 s), las dos con nivel base 6 y la ballesta sin mejorar.
- **Para Carmine: el jefe es flojo con nivel base 8 o más.** Muere en la columna 7, sin llegar a la defensa ni fundir casi nada. Solo con nivel base 6 llega a los muros y la ballesta (columnas 4 y 5).
- **Con ballestas la pelea dura más que sin ellas:** el virote le da entero a la guardia y solo un tercio a él, y el bot gasta en ballestas lo que no pone en disparadoras.
- **Para Carmine, menor:** como arrancar devuelve lo mismo esté como esté la pieza (AR-06), arrancar justo antes de que acabe de fundirse da la parada de la fila y, además, la mitad de lo gastado. El bot no lo hace.

### Simulación (T-085)

Carmine pidió el 16 dic 2026 un Chernobyl más duro: forja antes (12 s y 8 s enfurecido), escupe metal fundido enfurecido (CH-11) y anda un 50 % más deprisa con un 30 % de vida o menos (CH-10). El mismo bloque (`-t "brote 7"`), con el bot que ahora arranca lo que hay bajo la gota un segundo antes de que funda (`smelterBot.ts`). Se midió con el fuego y el hielo por impacto de T-084 (0.28.3), que contra Chernobyl casi no cambiaban nada; la tabla de arriba es de 0.28.0.

| Nivel base | Ballestas | Ganadas (antes) | Partida | Pelea con él (la más larga) | Casillas fundidas (antes) | Llega a la columna (antes) | Cruza toda la defensa | Perdidas: en su pelea / antes |
|---|---|---|---|---|---|---|---|---|
| 6 | Sin ballestas | 5 de 10 (10) | 15,8 min | 167 s (232 s) | 11,7 (4,3) | 0,2 (4,7) | 8 de 10 | 5 / 0 |
| 6 | Sin mejorar | 2 de 10 (8) | 16,4 min | 175 s (211 s) | 10,7 (5,4) | 0 (3,6) | 9 de 10 | 8 / 0 |
| 6 | Al máximo | 2 de 10 (8) | 14,9 min | 184 s (232 s) | 12,1 (4,8) | 0 (4,2) | 7 de 7 | 5 / 3 |
| 8 | Sin ballestas | 10 de 10 (10) | 13 min | 96 s (98 s) | 5,9 (2) | 1,8 (7) | 0 de 10 | 0 / 0 |
| 8 | Sin mejorar | 9 de 10 (10) | 13,3 min | 111 s (185 s) | 7,5 (2,7) | 1,5 (6,3) | 2 de 10 | 1 / 0 |
| 8 | Al máximo | 9 de 10 (10) | 12,9 min | 113 s (193 s) | 7,6 (4,1) | 1,5 (4,9) | 1 de 10 | 1 / 0 |
| 10 | Sin ballestas | 10 de 10 (10) | 11,2 min | 78 s (79 s) | 3 (2) | 4,1 (7) | 0 de 10 | 0 / 0 |
| 10 | Sin mejorar | 10 de 10 (10) | 11,3 min | 84 s (96 s) | 4,5 (2,1) | 2,4 (6,9) | 0 de 10 | 0 / 0 |
| 10 | Al máximo | 10 de 10 (10) | 11,1 min | 79 s (95 s) | 3,6 (1,5) | 4,3 (7,5) | 0 de 10 | 0 / 0 |

- **Ya no es flojo con nivel base 8 o más:** llega a la defensa (columna 1 a 4, antes moría en la 7) y funde el doble o el triple de casillas, aunque se le sigue ganando.
- **Con nivel base 6 es muy duro:** 5 de 10 sin ballestas y 2 de 10 con ellas; las perdidas acaban con el jefe al 2–37 % de vida, casi siempre ya al rojo vivo. Para Carmine: si se quiere ganable con nivel base 6, lo primero que se toca es el rojo vivo (que empiece más abajo o acelere menos).
- **La pelea pasa de 3 minutos de media solo con nivel base 6** (167–184 s; la más larga, 232 s).
- **Del bloque del brote, sin ballestas:** nivel base 5, 0 de 10 (antes 1); 6, 5 de 10 (antes 10); 7, 10 de 10; 8, 10 de 10; 10, 10 de 10. Con ballestas: 5, 0; 6, 2; 7, 5; 8, 9; 10, 10.

Las tablas de "Simulación (T-079)" se midieron sin el jefe; desde T-080 su ronda 8 lo trae, y sus bloques de la simulación también. Con la investigación del nivel 10 y sin ballestas quedan así: nivel base 5, 1 de 10 (la ronda más larga, 173 s); 6, 10 de 10 (14,8 min, 166 s); 7, 10 de 10 (13,7 min, 141 s); 8, 10 de 10 (12,5 min, 109 s); 10, 10 de 10 (11 min, 87 s). Ninguna ronda pasa de 4 minutos.

## Tropas (T-078)

El Brick es nuevo. Las demás vuelven de brotes anteriores con el color de Chernobyl (`recruits`): los tres Copycat y el Skipper. Sin los Lurker ni el Minstrel: la columna ya es bastante que aprender.

Color: **Hierro** (B7-02, elegido por Carmine el 16 dic 2026 en `/proposals/variantes.html`): acero gris azulado con planchas y remaches, de la misma chapa que el escudo del Brick. Se propuso gris oscuro, pero así se confundía con la Sombra de Morris, y quedó de tono medio. El naranja y el rojo no, que son del quemado; el azul del frenado se sigue leyendo encima (probado en la galería). Las otras dos propuestas, Óxido y Ceniza, siguen en la galería. Con el Hierro, el Copycat y el escupidor quedan casi del mismo color, como con la Miel: se distinguen por la forma.

## El jefe: Chernobyl, el Fundidor (T-080)

Decidido por Carmine: un jefe lento. Aceptado el 15 dic 2026: entra en la última ronda, muy lento, detrás de una fila de Bricks; la casilla que pisa queda fundida, destruye lo sembrado y no se puede volver a sembrar ahí en lo que queda de pelea; no está en el tablero desde la ronda 1, como Michelangelo y Melissa. Lo construyó T-080 con CH-01 y CH-03 a CH-09 cerradas por Carmine el 16 dic 2026 (todas con la recomendación); sus reglas, en `src/game/core/smelter.ts`, y los detalles, en `mecanicas/jefes.md`.

Cómo queda:

- **Su nombre (CH-01):** "Chernobyl, el Fundidor". Es un fundidor: metal al rojo, escoria y forja. Sin radiación, sin símbolos nucleares y sin bromas con el accidente.
- **Su aspecto (CH-02):** un escarabajo de forja con su crisol a la espalda (la A), elegido por Carmine el 16 dic 2026 (`CHERNOBYL_DESIGN`, `chernobylArt.ts`). Las otras dos propuestas, una babosa de metal fundido y un herrero con cucharón, siguen en `/proposals/jefes.html`.
- **Entra por la derecha** en la ronda 8, tras su escolta de Copycat de nivel 5 (CH-08), como los jefes de los brotes 1 a 4: sale del agujero detrás de sus dos Bricks, uno tras otro, y dice su frase al asomar. En la ronda 7 se prepara a la derecha avivando el horno.
- **Camina muy despacio (CH-03):** 0,05 casillas/s (Michelangelo despierto va a 0,06).
- **Mucha vida (CH-03):** 14.000 (15.400 con la fuerza de todos).
- **Su guardia (CH-05):** dos Bricks de nivel 4 delante de él, en su carril; cambian de carril con él. Si cae uno, forja otro a los 12 s en su sitio (20 s hasta T-085). Las semillas le dan a la guardia; el virote le llega con su tercio.
- **Funde lo que tiene delante (CH-09):** cuando el primero de la fila toca algo sembrado, se para la fila entera y él lo derrite por encima de su guardia (200 por segundo, 220 con la fuerza de todos: una disparadora dura un par de segundos; un muro, bastante más). No muerde, y los Bricks de su guardia tampoco. Una mina estalla al llegar la fila, como con cualquiera.
- **La casilla en la que entra queda fundida (CH-07):** escoria, una por columna, la de su camino. Lo que hubiera ahí se pierde sin devolver nada. No se siembra, no se monta ahí ni cabe el muro de hielo, hasta que acaba la partida o se repara con recolocar (0.31.4, regla en `mecanicas/jefes.md`); la granada sí, que no ocupa nada.
- **Serpentea (CH-04):** cada 2 columnas se pasa en diagonal al carril de al lado, al azar (en los bordes, hacia dentro). La casilla siguiente de su camino brilla al rojo desde que se decide, y más fuerte en los últimos 4 s, con una gota flotando encima que la señala por encima de su guardia, así que da tiempo a arrancar o recolocar lo que haya: se puede hasta que se funde.
- **Enfurecido (CH-06)** por debajo de la mitad de la vida: cambia de carril en cada columna y forja a su guardia en 8 s (12 s hasta T-085).
- **Escupe metal fundido (CH-11, T-085)** enfurecido: a los 2 s de enfurecerse y luego cada 9 s, una gota a una casilla de su camino 2 o 3 columnas por delante del primero de su fila, mejor donde hay algo sembrado (si no, al azar entre las dos). La casilla brilla al rojo 3 s con su gota encima, como la que va a pisar, y luego se funde: lo que haya se pierde sin devolver nada y queda escoria hasta el final de la partida. Da tiempo a arrancar o recolocar lo de ahí. Una gota cada vez; nunca a una casilla ya fundida.
- **Al rojo vivo (CH-10, T-085)** con un 30 % de vida o menos: anda un 50 % más deprisa, él y su guardia. Su barra marca dónde pasa y se pone más clara.
- **Frases:** al entrar, "Hoy toca borrarlo todo."; al fundir una casilla, "Esta ya no arranca."; al forjar un Brick, "Otro ladrillo."; al escupir, a veces, "¡Ahí va, recién fundido!"; al ponerse al rojo vivo, "¡Al rojo vivo!"; al caer, "Me... enfrío..."
- **Al vencerlo** caen todos con él y se gana el brote. Si cruza el jardín, se pierde la partida; un Brick de su guardia que cruza resta una vida, como cualquier tropa.

### Lo que lo distingue de los anteriores

| | Michelangelo | Melissa | Chernobyl |
|---|---|---|---|
| Dónde está | En el tablero desde la ronda 1 | En el tablero desde la ronda 1 | Entra en la última ronda |
| Qué le hace al tablero | Aplasta una casilla entre rondas | Tapa un carril | Deja un rastro de casillas fundidas durante la pelea |
| Lo sembrado se recupera | Sí, se vuelve a sembrar | Sí | No: la casilla se pierde |
| Qué lo contrarresta | Sembrar lejos de su camino | La ballesta y repartir | Los muros (lo paran un rato), la ballesta (pasa a su guardia) y arrancar a tiempo |

## Rondas (niveles decididos por Carmine el 15 dic 2026, B7-04, subidos al 8 como mínimo el 16 dic 2026 bajados a los del brote 6 el 19 dic 2026 y todos 4 y 5 desde el 21 dic 2026; rondas y saldo, B7-03, el 16 dic 2026)

8 rondas y 700 monedas al empezar, como el brote 6. Lo presenta Ada (B7-06): no desbloquea nada, pero el Brick pide su ballesta.

Desde T-078 el guion es provisional (`chernobylRounds.ts`): las tropas que vuelven llegan como dice la tabla, de nivel 4 y 5 desde 0.31.5 (Carmine, 21 dic 2026): la fuerza que tenían del 8 al 10, por encima de los niveles del brote 6 que llevó del 19 al 21, con menos grupos que en el brote 6 para dejar sitio al Brick, que alarga las rondas. Desde T-079, el Brick llega como dice la tabla: en la ronda 1, solo en el carril del centro; desde la 2, las tropas que salen unos 10 s después por su carril lo alcanzan y se ponen a cubierto. La ronda 7 trae tres (dos por fuera y uno por el centro, más tarde). La ronda 8 trae su escolta y el jefe con su guardia desde T-080.

| Ronda | Lo que llega | Niveles |
|---|---|---|
| 1 | Copycat, y el primer Brick, solo, para verlo llegar | Tropas, 4 y 5; Brick, nivel 4 |
| 2 | Brick con dos Copycat a cubierto | Brick, 4 |
| 3 | Brick con un Copycat escupidor detrás | Brick, 4 |
| 4 | Dos carriles con columna; llega el Skipper | Brick, 4 |
| 5 | Llega el Copycat acorazado; columnas de tres | Brick, 4 |
| 6 | Columnas por tres carriles a la vez | Brick, 4 |
| 7 | Todo mezclado; Chernobyl se prepara y Boxer cuenta quién fue el de verdad | Brick, 4 |
| 8 | Escolta de Copycat de nivel 5 y Chernobyl con su guardia, por el carril 2 (T-080) | Guardia, Brick de nivel 4 |

## Historia del brote (propuesta)

- **Ronda 1, comentario de Patty** (T-079, en `REMARKS`): "Eso no es un gusano. Es una puerta con patas."
- **Ronda 3, comentario de Ada** (T-079): "Las semillas rebotan en la plancha. Un virote, no."
- **El aviso de ronda** (T-079) presenta al Brick en la 1 ("¡Llega el Brick! Tus semillas rebotan en su plancha y los virotes la atraviesan…") y cuenta la columna en las siguientes.
- **El aviso de ronda** (T-080) dice en la 7 que Chernobyl se prepara y en la 8: "¡La última! Chernobyl funde lo que toca: mira qué casilla brilla al rojo y arranca a tiempo".
- **Ronda 7:** Boxer cuenta quién fue (`story.lore.chernobyl`, escrito en T-078): "¡Ojo, que viene Chernobyl! En 1998 borraba el principio del disco, y a más de un ordenador lo dejó sin volver a encender." No borraba el disco entero, sino su principio: con eso bastaba para perderlo todo. Su ficha cuenta lo de "El original", con el apodo "por esa fecha" y sin hablar del accidente.
- **Al vencerlo:** sin viñetas de momento; llegan 2 supervivientes y, si sigue siendo el último brote, el aviso de beta.

## Riesgos de diseño

- **Rondas eternas.** Un Brick tarda 2 minutos en cruzar y una ronda no acaba hasta que cae el último. Si las rondas se alargan demasiado, se baja su vida antes que subir su velocidad: lento es lo que lo define.
- **Un muro de vida aburrido.** Si la respuesta es "disparar más rato", falla. Tiene que notarse que la ballesta, el fuego o una mina lo resuelven mejor: se comprueba con la simulación, con y sin ballestas.
- **Las plantas siguen topadas en el nivel 5** y la ballesta mejorada pega mucho más (spec 10). Este brote es donde más se va a notar la diferencia. Carmine decidió (B7-05) que el tope sube a 10 al final del brote 8, no antes: si la simulación dice que este brote no se puede con nivel 5, se le avisa. Se le avisó (T-079) y el 16 dic 2026 lo cambió (T-083): el tope sube al 10 con una investigación de 5000 semillas (3000 hasta 0.31.8) en el Invernadero, abierta al vencer a Melissa, y el nivel base del vivero llega al 10. Lo que da en este brote, en "Simulación (T-079)".
- **Ponerse a cubierto es una regla nueva para todas las tropas** y vale también hacia atrás (regla 15): solo pasa donde hay un Brick, así que los brotes 1 a 6 no cambian.
- **Chernobyl puede dejar al jugador sin sitio.** Con mala suerte, su rastro cruza justo la defensa. Lo compensan el aviso al rojo, arrancar (devuelve la mitad) y recolocar. Se mira en la simulación cuántas casillas se pierden de media: entre 1,5 y 5,4, y cruza toda la defensa en 1 partida de 90 ("Simulación (T-080)").
- **El nombre** (ver "Cuidado con el nombre").

## Decisiones

En sus tasks: B7-01 a B7-06 (T-078), BK-01 a BK-06 (T-079), CH-01 a CH-09 (T-080) y CH-10 a CH-12 (T-085, Chernobyl más duro).
