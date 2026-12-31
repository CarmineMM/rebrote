# El Taller de Ada y el Refugio

Diseño del 15 dic 2026, a partir de lo que pidió Carmine ese día: una moneda nueva para mejorar los artilugios de Ada, dos mejoras sueltas para la ballesta y, tras el brote 6, que Ada confíe en ellos y el Invernadero empiece a recibir supervivientes a los que se les dan trabajos. Es el segundo enganche del juego, junto a la historia: se va mejorando poco a poco, pide rejugar brotes y se puede llegar al final sin tenerlo todo.

Carmine cerró las decisiones el mismo día. Todos los números son PROVISIONAL.

Lo construyen T-073 a T-077 y, los ingenios de Ada, T-081.

## Cómo está hoy la economía (comprobado en 0.21.7)

- **Monedas:** las de la partida. Se gastan en sembrar y montar, y no salen de ella.
- **Semillas:** lo que el jugador se lleva. Las dan las rondas y el jefe; cada recompensa es un azar entre el 75 y el 100 % de su tope la primera vez y entre el 15 y el 25 % al repetir un brote ya vencido (desde 0.30.24, del brote 5 en adelante, el 75 % de lo de la primera vez y luego el 45 %: `REPLAY_REWARD`) (`SEEDS`, `src/game/config/balance/match.ts`). Los corazones que quedan suman un 10 % cada uno.
- **En qué se gastan:** inventos del Laboratorio de Patty (45.900 semillas todo) y el nivel base de la disparadora (20.000 del 1 al 5).
- **Cuánto da el brote 6** (cuentas a mano, con 3 corazones): unas 1200 semillas la primera vez y unas 275 al repetirlo (desde 0.30.24, unas 900 la primera repetición y unas 540 las demás).
- La regla de siempre: repetir sirve, pero no vacía el Laboratorio en una tarde.

## Parte 1: los engranajes y el Taller de Ada (T-073)

Decidido por Carmine:
- Una moneda nueva para mejorar los artilugios de Ada.
- La ballesta tiene dos mejoras, separadas: **la cuerda**, que la hace disparar más deprisa, y **el virote**, que le da más daño. No sube de nivel: son mejoras sueltas.
- Cada mejora tiene **5 pasos**. El daño sube de 50 a 65 en el primero y sigue creciendo parecido; la recarga llega a 1,8 s en el quinto (2,03 s desde 0.45.2).
- Con todo comprado, la ballesta tiene que ser muy fuerte: las plantas llegarán al nivel 10 más adelante y no debe quedarse atrás.
- Las mejoras llegan a partir del brote 6, junto con el Invernadero nuevo.

Cómo queda:

- **La moneda se llama engranajes** (en inglés, *Gears*). Ada lleva el nombre de quien programó una máquina de engranajes. "Artilugios" ya es el nombre de las piezas.
- **De dónde salen:** de ganar brotes, desde la primera victoria contra Melissa. Cada brote tiene su tope (10 más 3 por cada brote anterior: el 1 da 10 y el 6, 25). La primera victoria lo da entero; repetir da un 20 % (desde 0.30.24, el brote 6 da 18 la primera vez que se repite y 11 después). Solo al ganar, y sin azar. Más adelante, también del banco del taller (parte 3).
- **El Taller de Ada** se abre en el Invernadero al vencer a Melissa.

| Mejora | Sin mejorar | Paso 1 | Paso 2 | Paso 3 | Paso 4 | Paso 5 | Precio de cada paso |
|---|---|---|---|---|---|---|---|
| Cuerda (recarga; 0.45.2, antes de 4 a 1,8 s) | 4,5 s | 4,05 s | 3,6 s | 3,15 s | 2,59 s | 2,03 s | 15, 30, 50, 80 y 120 engranajes |
| Virote (daño al primero; 0.30.22) | 50 | 73 | 105 | 152 | 221 | 420 | 15, 30, 50, 200 y 450 engranajes (0.37.6; antes, 80 y 120 los dos últimos) |

- Los de detrás siguen llevándose un tercio del daño del virote, y sigue atravesando a 3.
- **Se cuenta en niveles (0.31.6, Carmine, 21 dic 2026):** nivel 1 sin mejorar y uno más por paso, hasta el 6. Su ficha dice "Cuerda nivel 3 · Virote nivel 2". No lleva medallita ni el premio de cada 5 niveles (regla 14). Hasta entonces se contaba en pasos (EN-08).
- **Se copia al empezar la partida,** como el nivel base.

Cuánto pega (daño por segundo):

| Ballesta | Contra uno | Con la fila llena (4) |
|---|---|---|
| Sin mejorar | 11,1 | 22,2 |
| Solo la cuerda entera | 24,7 | 49,4 |
| Solo el virote entero | 326,7 | 653,3 |
| Las dos en el paso 3 | 92,7 | 185,4 |
| Las dos enteras | 725,9 | 1452 |
| Para comparar: disparadora de nivel 5 | 61,2 | 61,2 |
| Para comparar: disparadora de nivel 10 | 447,3 | 447,3 |
| Para comparar: disparadora de nivel 15 (T-106) | 3176 | 3176 |

Con todo comprado pega 1,6 veces lo que una disparadora de nivel 10 contra un enemigo solo, y algo menos de la cuarta parte que una de nivel 15 (T-106, Carmine, 25 dic 2026: el virote sube un 80 % por paso y un 180 % en el último; antes, un 45 % y un 90 %, 233,3 con todo).

**Ojo:** con las plantas topadas en el nivel 5, una ballesta con todo comprado pega 12 veces lo que una disparadora al máximo, y 24 veces con la fila llena, por 300 monedas (0.37.8; antes, 150) y sin gastar en subirla. Lo que la frena es el precio: todo cuesta 1040 engranajes, y con las dos al máximo montar cada una cuesta el doble. Si se nota demasiado, se suben los precios de los pasos 4 y 5, no se tocan los números; es lo que se hizo con el virote en la 0.37.6 (Carmine, 26 dic 2026: 200 y 450 engranajes; antes, 80 y 120, y 590 todo).

### Simulación (T-073)

`npm run sim`, sección "el Taller de Ada en los brotes 1 a 6": cada brote con ballestas (una por carril) y su bot de referencia, 10 partidas con el azar fijo, sin mejoras, con la cuerda y el virote en el paso 3 y con las dos al máximo. Sin mejoras, los brotes 1 a 6 dan exactamente lo mismo que antes de T-073 (comparado con `main`, 16 dic 2026).

| Brote (bot, nivel base) | Sin mejoras | Las dos en el paso 3 | Las dos al máximo |
|---|---|---|---|
| 1, Creeper (sin escudos, 1) | 9 de 10 · 15,8 min · jefe 64 s | 10 de 10 · 15,4 min · jefe 52 s | 10 de 10 · 15,1 min · jefe 43 s |
| 2, Elk Cloner (escudos y 3 cañones, 1) | 10 de 10 · 15,9 min · jefe 79 s | 10 de 10 · 15,7 min · jefe 75 s | 10 de 10 · 15,4 min · jefe 65 s |
| 3, Brain (escudos y 3 cañones, 3) | 10 de 10 · 14,7 min · jefe 45 s | 10 de 10 · 14,7 min · jefe 45 s | 10 de 10 · 14,7 min · jefe 48 s |
| 4, Morris (área y 3 cañones, 3) | 10 de 10 · 17,1 min · jefe 111 s | 10 de 10 · 16,8 min · jefe 100 s | 10 de 10 · 16,5 min · jefe 86 s |
| 5, Michelangelo (esquivando la casilla, 3) | 0 de 10 · 9,3 min · jefe 121 s | 0 de 10 · 9,1 min · jefe 121 s | 0 de 10 · 9,0 min · jefe 127 s |
| 6, Melissa (esquivando casilla y sombra, 3) | 0 de 10 · 12,2 min · jefe 115 s | 2 de 10 · 12,1 min · jefe 111 s | 3 de 10 · 11,7 min · jefe 109 s |

Lo que dice:
- **Las rondas apenas se acortan** (como mucho, 0,7 minutos en un brote de 15 a 17): lo que cambia es el combate final, hasta un tercio más corto con todo (Creeper, de 64 a 43 s; Morris, de 111 a 86 s). No es un paseo: una ballesta por carril no sustituye a las disparadoras.
- **En el brote 6 ayuda de verdad:** el bot que monta ballestas pierde siempre sin mejoras (ya pasaba en T-065: las ballestas le quitan sitio y monedas a las disparadoras) y con todo gana 3 de 10, con casi una vida de media.
- **El brote 5 no cambia:** este bot pierde igual con o sin mejoras (también sin ballestas, T-064); la estatua no se vacía antes de forma que se note.
- **No hace falta subir los precios** de los pasos 4 y 5 por ahora (sección 6 de la task): ningún brote se rompe.

**Con el virote de T-106 (25 dic 2026, 0.36.0),** el mismo bloque. Los brotes también han cambiado desde diciembre, así que se compara cada fila consigo misma:

| Brote (bot, nivel base) | Sin mejoras | Las dos en el paso 3 | Las dos al máximo |
|---|---|---|---|
| 1, Creeper (sin escudos, 1) | 9 de 10 · 10,2 min · jefe 61 s | 10 de 10 · 9,7 min · jefe 34 s | 10 de 10 · 9,3 min · jefe 10 s |
| 2, Elk Cloner (escudos y 3 cañones, 1) | 0 de 10 · 14,2 min · jefe 106 s | 10 de 10 · 13,3 min · jefe 70 s | 10 de 10 · 12,3 min · jefe 19 s |
| 3, Brain (escudos y 3 cañones, 3) | 3 de 10 · 12,5 min · jefe 38 s | 1 de 10 · 12,5 min · jefe 40 s | 3 de 10 · 12,5 min · jefe 38 s |
| 4, Morris (área y 3 cañones, 3) | 10 de 10 · 16,4 min · jefe 80 s | 10 de 10 · 15,8 min · jefe 53 s | 10 de 10 · 15,3 min · jefe 26 s |
| 5, Michelangelo (esquivando la casilla, 3) | 0 de 10 · 8,4 min · jefe 117 s | 5 de 10 · 7,5 min · jefe 120 s | 9 de 10 · 7,0 min · jefe 105 s |
| 6, Melissa (esquivando casilla y sombra, 3) | 10 de 10 · 10,6 min · jefe 90 s | 10 de 10 · 9,8 min · jefe 86 s | 10 de 10 · 8,2 min · jefe 80 s |

Ahora la ballesta entera decide peleas: al rejugar, Creeper cae en 10 s, Elk Cloner en 19 y Morris en 26, y Michelangelo pasa de 0 a 9 de 10. Las rondas siguen casi igual de largas.

**Con la ballesta más cara al máximo (26 dic 2026, 0.37.8),** el mismo bloque con las dos al máximo, 300 monedas en vez de 150. Sin mejoras y en el paso 3 da lo mismo que antes. Los brotes 2, 3 y 5, con 40 partidas; el resto, con 10:

| Brote (bot, nivel base) | A 150 monedas | A 300 monedas |
|---|---|---|
| 1, Creeper (1) | 10 de 10 · jefe 10 s | 9 de 10 · jefe 57 s |
| 2, Elk Cloner (1) | 40 de 40 · jefe 19 s | 36 de 40 · jefe 43 s |
| 3, Brain (3) | 11 de 40 · jefe 38 s | 37 de 40 · jefe 31 s |
| 4, Morris (3) | 10 de 10 · jefe 26 s | 10 de 10 · jefe 28 s |
| 5, Michelangelo (3) | 36 de 40 · jefe 107 s | 11 de 40 · jefe 122 s |
| 6, Melissa (3) | 10 de 10 · jefe 80 s | 10 de 10 · jefe 84 s |

El bot monta siempre una ballesta por carril en cuanto puede, cueste lo que cueste. En el brote 5, corto de monedas, eso lo deja con menos disparadoras y gana mucho menos; en el 3 le pasa al revés, porque gasta antes en disparadoras. Un jugador elige cuándo montarla.

## Parte 2: Ada confía (historia; T-075)

Decidido por Carmine: después del brote 6, Ada les dice algo como "Vaya, ustedes van en serio. Creo que puedo confiar en ustedes". A partir de ahí se abre el Invernadero nuevo, con las mejoras de la ballesta y los supervivientes.

Aceptado por Carmine el 15 dic 2026:

- **Qué significa que confíe.** Ada ya viaja con ellos y ya les dio la ballesta, así que la frase abre algo más: **no estaba sola.** En su taller escondía a gente, y no pensaba contárselo a dos desconocidos. Eso contesta a H-18 (de dónde sale Ada) sin hablar de su familia.
- **Adónde va esa gente:** al Invernadero. El camino hasta allí ya está limpio: lo acaban de limpiar ellos al vencer a Michelangelo y a Melissa. Eso contesta a H-17: el Invernadero es la casa a la que vuelven entre brotes, y desde aquí crece.
- **Guion** (viñetas al vencer a Melissa por primera vez; Ada habla español de España, así que "ustedes" pasa a "vosotros"):

| # | Quién (cara) | Frase |
|---|---|---|
| 1 | Ada (normal) | "Vaya. Vais en serio." |
| 2 | Ada (dudosa) | "Creo que puedo confiar en vosotros. Hay algo que no os conté." |
| 3 | Ada (normal) | "No estaba sola en el taller. Escondo a gente. Poca, y cansada de esconderse." |
| 4 | Patty (contenta) | "En el Invernadero hay sitio. Y el camino hasta allí ya está limpio." |
| 5 | Boxer (normal) | "Más manos. Nos hacen falta." |
| 6 | Ada (contenta) | "Entonces os los mando. Buscadles algo que hacer, que se aburren enseguida." |

- Después se abre **el Refugio** en el Invernadero, con los 3 primeros supervivientes.
- **Hecho en T-075** (16 dic 2026): las viñetas son `adaTrusts` (`STORY_AFTER_BOSS.melissa`); al acabarlas o saltarlas, el progreso las apunta y abre el Refugio en la misma escritura, y sale "¡Refugio abierto!" antes del aviso de beta. Guion y notas en `04-historia.md` ("Ada confía").

## Parte 3: el Refugio (T-075 a T-077)

Decidido por Carmine:
- El Invernadero recibe **supervivientes** (se llaman así; "vecinos" se descartó). Ada trae a los primeros.
- Hay que ampliar cuánta gente cabe.
- A la gente se le dan trabajos, asignándola a lugares.
- Los trabajos dan cuatro cosas: mejorar la recompensa al ganar un brote (solo al ganar; como mucho un 25 % más y como mucho un 60 % de posibilidades), producir semillas que hay que ir a recoger, producir engranajes en un taller, y que Ada o Patty aparezcan a la izquierda durante un brote con un "Conseguimos esto" y monedas para sembrar.
- No se da todo al principio: se mejora a lo largo de los brotes, pide rejugar y se puede llegar al final sin el 60 o 70 % de las mejoras.
- Los árboles que se compran, se plantan y se riegan se descartan: se parecen demasiado a otro juego.
- De dónde llega la gente: 2 supervivientes por brote a partir del brote 7, y solo un 20 % de posibilidades de encontrar uno nuevo a partir del brote 5, que es cuando salen al exterior.

### Supervivientes, sitio y oficios

- **Supervivientes:** la gente del Refugio. No tienen nombre ni cara propia: se ven como figuritas en su sitio de trabajo.
- **Sitio:** cuántos caben. Empieza en 3, justo los que trae Ada. Se amplía con semillas: lo hace Patty. Quien no cabe espera "de camino" y no se pierde.
- **Oficios:** cuatro lugares. Cada superviviente trabaja en uno o descansa. Cada oficio empieza con 2 puestos y Ada le monta más con engranajes, hasta 5.

| Oficio | Qué da | Con n supervivientes | Tope |
|---|---|---|---|
| Semillero | Semillas, que se guardan en un cesto y hay que ir a recogerlas | 95 semillas por superviviente por cada ronda superada (0.31.9; 115 desde 0.31.2, 200 desde 0.30.18 y, al principio, 3) | Cesto de 8000 (antes, 200); lleno, no produce más |
| Exploradores | Al ganar un brote, quizá encuentran algo: más semillas | 15 % de posibilidades por superviviente; si sale, un 5 % más por superviviente | 60 % de posibilidades y un 25 % más |
| Banco del taller | Engranajes, que se guardan en una caja y hay que ir a recogerlos | 3 engranajes por superviviente por cada ronda superada (0.31.9; antes, 1 por cada 3 rondas) | Caja de 200 (antes, 20) |
| Recaderos | Durante un brote, Patty o Ada asoman a la izquierda con un "¡Hemos conseguido esto!" y monedas | 10 % de posibilidades por superviviente en cada preparación; 25 monedas por superviviente | 40 %, 100 monedas y 2 veces por brote |

### Cuatro reglas que cambian la idea original (aceptadas el 15 dic 2026)

1. **Se produce por rondas superadas, no por tiempo** (RF-02). Sin servidor, el tiempo se puede engañar: dejar la pestaña abierta toda la noche o adelantar el reloj. Lo producido se apunta al acabar la partida, como las semillas.
2. **Lo asignado se fija al empezar el brote** (RF-05). En el Invernadero se cambia a los supervivientes de oficio cuando se quiera y gratis, pero un brote usa el reparto con el que empezó.
3. **El azar se enseña.** Si los exploradores encuentran algo, la victoria lo dice con su línea. Si no, también.
4. **El regalo de los recaderos llega en la preparación,** nunca en mitad de un ataque ni con una viñeta en pantalla. Usa el comentario que no para el juego.

### De dónde llega la gente (RF-03, decidido por Carmine)

| De dónde | Cuántos | Cuándo |
|---|---|---|
| Ada | 3 | Con las viñetas de "Ada confía", al vencer a Melissa |
| Cada brote desde el 7 | 2 | La primera vez que se vence |
| Cada brote desde el 5 (el exterior) | 1 cada vez que sale | Un 20 % de posibilidades en cada victoria, también al repetir |

Los brotes 1 a 4 no esconden a nadie: están dentro del refugio.

**Tope (RF-12, cerrada):** cada brote del exterior esconde como mucho a 2 de los que se encuentran por azar; sin tope, repitiendo el brote 5 se llenaría el Refugio entero. Con los 6 brotes de hoy: 3 de Ada y hasta 4 encontrados, 7 supervivientes.

### Enviar a alguien a otro refugio (decidido por Carmine el 15 dic 2026; T-076)

Cuando sobre gente, el jugador puede "dejar ir" a un superviviente a otro sitio, y este deja semillas o engranajes al irse. No se dice "vender" ni "despedir": se le envía a otro refugio, a echar una mano, y deja un regalo de despedida.

- El jugador elige el regalo: 150 semillas u 8 engranajes.
- No se deshace, así que pide confirmar.
- El tope de 2 encontrados por brote cuenta los encontrados alguna vez: enviar a uno no deja volver a encontrarlo. Así no hay forma de fabricar monedas enviando y encontrando a los mismos.
- Un oficio abierto se queda abierto aunque queden menos supervivientes.

### No todo a la vez (RF-04)

Los oficios se abren según cuántos supervivientes hay:

| Supervivientes | Se abre | Con el juego de hoy |
|---|---|---|
| 3 (al llegar) | El semillero | Al vencer a Melissa |
| 5 | Los exploradores | Encontrando a 2 en los brotes 5 y 6: unas 10 victorias |
| 8 | El banco del taller | Hace falta el brote 7 |
| 11 | Los recaderos | Hace falta el brote 8 |

### En qué se gasta (RF-08)

| Qué | Con qué | Precio |
|---|---|---|
| Sitio: de 3 a 5, a 8, a 11, a 15 y a 20 | Semillas y, los dos últimos, engranajes | 880, 1760, 3300, 5500 + 170 engranajes y 8800 + 260 engranajes (0.42.1; antes, 800, 1600, 3000 y 5000 hasta 15) |
| Un puesto más en un oficio (del 3.º al 5.º; en el semillero y el banco, al 6.º) | Engranajes | 20, 40, 80 y 140 (0.44.0; antes, 10, 20 y 40 hasta el 5.º) |

Al diseñarlo, el semillero con 4 supervivientes daba unas 84 semillas por brote de 8 rondas, un tercio de lo que da repetir el brote 6. Desde 0.31.2 (Carmine, 19 dic 2026) da 3220 (5600 desde 0.30.18).

### La dificultad no cuenta con el Refugio (RF-09)

Los brotes se siguen midiendo con la simulación sin Refugio, como pasa con el nivel base. Lo máximo que pueden dar los recaderos son 200 monedas por brote, cuando el brote 6 empieza con 700.

### El Invernadero nuevo (RF-07; T-074)

Hoy el Invernadero es un menú con el Laboratorio abierto a la izquierda. Con el Taller de Ada y el Refugio no cabe todo. Tres maquetas en la galería que ya existe (`/proposals/invernadero.html`), y elegir viendo, como en T-036. Tiene que caber en el móvil pequeño (568 × 320). Se abre al vencer a Melissa, con el Taller y el Refugio.

### Hecho en T-075 (16 dic 2026)

Los supervivientes, el sitio, los oficios con sus puestos, el reparto y el semillero, con los números de arriba (`REFUGE`, `src/game/config/balance/refuge.ts`) y las reglas en `src/game/core/refuge.ts`. Cómo se juega y cómo se ve: `mecanicas/interfaz-y-progreso.md` ("Refugio"). Lo que decidió Carmine el 16 dic 2026, con la recomendación:
- **SV-01:** los supervivientes son figuritas parecidas, sin nombre ni cara propia, con algo de su oficio en la mano.
- **SV-02:** los recibe Boxer, que lleva el sitio del Refugio en el plano y lo explica con sus frases de ayuda.
- **SV-03:** quien llega va al primer oficio abierto con puesto libre; si no hay, descansa. Con los 3 de Ada: 2 al semillero y 1 descansa.
- **SV-04:** la ronda del jefe no produce: cuentan las mismas rondas que dan semillas.

El reparto de cada partida va en `MatchState.jobs` (`SAVE_VERSION` 21) y lo que echa el semillero, en su cobro (`SeedPayout.seedbed`), así que se paga una sola vez. El Refugio entero va en el progreso del jugador (`Progress.refuge`, `PROGRESS_VERSION` 8). La simulación (`npm run sim`) da exactamente lo mismo que antes: juega sin Refugio (RF-09). Los oficios cerrados (exploradores, banco del taller y recaderos) se ven con su umbral y llegan con T-076 y T-077.

### Hecho en T-076 (16 dic 2026)

Encontrar supervivientes, los exploradores y enviar a alguien a otro refugio, con los números de arriba (`REFUGE.finds`, `REFUGE.scouts` y `REFUGE.farewell`). Lo que se encuentra fuera está en `src/game/core/finds.ts` y enviar a alguien, en `src/game/core/refuge.ts` (`sendAway`). Cómo se juega y cómo se ve: `mecanicas/interfaz-y-progreso.md` ("Refugio"). Lo que decidió Carmine el 16 dic 2026, con la recomendación:
- **EX-01:** los exploradores calculan su % sobre todo lo cobrado en la victoria, corazones incluidos: un solo número que el jugador ya ve.
- **EX-02:** el 20 % de encontrar a alguien vale en toda victoria en el exterior, también la primera.
- **EX-03:** los 2 de cada brote desde el 7 llegan al vencerlo por primera vez con el Refugio abierto (aún no hay brote 7: se prueba con uno de mentira).
- **MR-01:** se dice "Enviar a otro refugio" (*Send to another shelter*): se va a echar una mano a otro sitio y deja un regalo de despedida.
- **MR-02:** el jugador elige el regalo: 150 semillas u 8 engranajes.
- **MR-03:** se puede enviar a cualquiera, también a los de camino, con una confirmación porque no se deshace. Se hace en un modo enviar: se toca a quien se va.
- **MR-04:** un oficio abierto se queda abierto aunque quede menos gente.

Todo el azar (la gente y los exploradores) se tira al cobrar la partida, después del jefe, y solo si hace falta: queda en el cobro (`SeedPayout.survivors` y `SeedPayout.scouts`) y una partida que se recrea no vuelve a tirar. Sin Refugio el cobro da lo mismo que antes y la simulación, que no cobra partidas, no cambia. El Refugio guarda los encontrados de cada brote (`found`) y quién es nuevo (`fresh` y `unseen`): `PROGRESS_VERSION` 9. La partida guardada no cambia de forma (el cobro nunca se guarda a medias).

### Hecho en T-077 (16 dic 2026)

El banco del taller y los recaderos, con los números de arriba (`REFUGE.bench` y `REFUGE.runners`). El banco está en `src/game/core/refuge.ts` (`benchHarvest`, `collectBox`) y los recaderos, en `src/game/core/runners.ts`. Cómo se juega y cómo se ve: `mecanicas/interfaz-y-progreso.md` ("Refugio"). Lo que decidió Carmine el 16 dic 2026, con la recomendación:
- **RC-01:** el regalo lo traen Patty y Ada por turnos: el primero del brote, Patty.
- **RC-02:** tres frases cada una, como "¡Hemos conseguido esto! Úsalo bien." y "Los recaderos han vuelto. Toma, [nombre]." (sin el nombre si no lo hay).
- **RC-03:** se tira en cada preparación menos la de la ronda 1, que empieza con el saldo entero.
- **RC-04:** si esa preparación tiene un comentario de la historia, el regalo sale después de él, no encima.

Lo del banco va en el cobro de la partida (`SeedPayout.bench`) y su caja, en el Refugio (`Refuge.box`, `PROGRESS_VERSION` 10). El regalo se tira al empezar la preparación (`stepRound`) y espera en la partida hasta que se ve (`MatchState.runners`, `SAVE_VERSION` 23): sus monedas llegan entonces. Sin nadie en los recaderos no se tira azar, así que la simulación (`npm run sim`) da lo mismo que antes (RF-09). Como hoy no se llega a 8 supervivientes, el atajo `?refugio=11` (`guias/desarrollo.md`) abre el Refugio con los que se digan. El riesgo para la dificultad (hasta 200 monedas por brote) se revisa cuando existan los brotes 7 y 8.

## Parte 4: los ingenios de Ada (T-081)

Decidido por Carmine en lo grueso: especiales nuevos, como la granada, el muro de hielo o recolocar, pero de Ada y pagados con engranajes. Se podrán conseguir una vez superado el brote 6. Dos ideas:

- **Un carrito o una moto** que recorre un carril y hace daño a los enemigos por los que pasa.
- **Un camino de púas,** como los que usa la policía para parar coches: se coloca como el muro de hielo y hace un daño moderado a los enemigos que pasan por encima. Dura algo más que el muro de hielo (que dura 30 s).

Carmine aceptó la rueda dentada el 15 dic 2026 y el 17 dic 2026, con la recomendación, todo lo demás (IG-02 a IG-09 en T-081, con sus números). Hecho en T-081 (0.30.0); reglas en `mecanicas/artilugios.md` ("Los ingenios de Ada").

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IG-01 | El carrito se parece a algo muy conocido de otro juego: el cortacésped que barre un carril | **Cerrada (15 dic 2026):** una rueda dentada gigante que Ada echa a rodar por el carril que elige el jugador. La lanza el jugador cuando quiere, hace daño al pasar sin matar de golpe y no parece un vehículo | Cerrada | **Carmine (15 dic 2026)** |
| IG-02 | Las púas también tienen un pariente en otro juego: una planta de pinchos que daña a quien la pisa | **Cerrada (17 dic 2026):** a) abrojos de chatarra, sin nada vivo, que se gastan con el tiempo y no se siembran como planta | a) | **Carmine (17 dic 2026)** |
| IG-03 | ¿Cómo se llaman estos especiales? | **Cerrada (17 dic 2026):** a) ingenios (los de Ada); los de Patty siguen siendo inventos | a) | **Carmine (17 dic 2026)** |
| IG-04 | ¿Cuántos se llevan a un brote? | **Cerrada (17 dic 2026):** a) los 2 de siempre, a elegir entre inventos e ingenios | a) | **Carmine (17 dic 2026)** |
| IG-05 | ¿A quién no afectan? | **Cerrada (17 dic 2026):** ninguno de los dos toca a lo que va por el aire o bajo tierra; a los ocultos y a los jefes, sí | La propuesta | **Carmine (17 dic 2026)** |

Desde 0.31.0 (Carmine, 19 dic 2026) los dos tienen 5 niveles: números en `mecanicas/artilugios.md`. IG-06 a IG-09 (los números de la rueda y los abrojos, sin niveles entonces, y su aspecto: las a), elegidas por Carmine el 17 dic 2026 en `/proposals/artilugios.html`) están en T-081. Simulación en `mecanicas/artilugios.md`.

**La traca (T-120)** es el tercer ingenio y no se fabrica: se gana al vencer a Slammer. Ada la regala hecha, en el nivel 1, y desde entonces su hoja sale junto a las otras dos y se sube con engranajes (30, 50, 80 y 120). Números y reglas en `mecanicas/artilugios.md`.

## Para más adelante (solo anotado)

- **Modo supervivencia** u otra forma de jugar aparte de la historia. Sería un buen sitio para ganar engranajes y encontrar supervivientes. Sin diseño ni task.
- **Más artilugios de Ada,** cada uno con sus mejoras en el Taller. El siguiente previsto: el paraguas, hacia el brote 9 (`03-ruta-de-brotes.md`).
- **Elegir qué se lleva.** Con la sexta carta, el jugador tendrá que elegir 5 antes del brote (regla anotada desde el principio).
- **Si los injertos salen adelante** (T-071, IJ-06), la chatarra sin chips podría ser lo que buscan los exploradores.

## Riesgos

- **Es un juego dentro del juego.** Tres pantallas nuevas, una moneda, cuatro oficios y un rediseño, con 6 brotes hechos de 26. Por eso va en trozos, y cada task vale sola.
- **Tres monedas.** Monedas, semillas y engranajes. Las monedas son de la partida, las semillas son de Patty y los engranajes, de Ada.
- **Rejugar por obligación.** Encontrar un superviviente es un 20 % por victoria: de media, 5 victorias cada uno. Si aburre, se sube la posibilidad antes que bajar los umbrales.
- **La ballesta mejorada en los brotes viejos** y con las plantas topadas en el 5 (ver el aviso de la parte 1).
- **Cada cambio del progreso guardado borra el de quien ya juega** mientras el juego esté en desarrollo (regla 11). Estas tasks lo cambian varias veces; conviene juntarlas antes de enseñar una beta nueva.
- **Tono.** La gente escondida es un tema serio en un juego de dibujos animados: supervivientes con humor, que "se aburren enseguida", y nada de contar qué les pasó.

## Decisiones

De la parte 1, en T-073 (EN-01 a EN-09, cerradas). De las partes 2 y 3:

| # | Pregunta | Decisión | Decide |
|---|---|---|---|
| RF-01 | ¿Cómo se llama la gente? | **Cerrada (15 dic 2026):** supervivientes. "Vecinos", descartado | **Carmine (15 dic 2026)** |
| RF-02 | ¿Cómo producen el semillero y el taller? | **Cerrada (15 dic 2026):** por rondas superadas | **Carmine (15 dic 2026)** |
| RF-03 | ¿De dónde llega la gente? | **Cerrada (15 dic 2026):** Ada trae 3; cada brote desde el 7 da 2 la primera vez que se vence; cada victoria en un brote desde el 5 tiene un 20 % de posibilidades de encontrar a uno | **Carmine (15 dic 2026)** |
| RF-04 | ¿Cómo se abren los oficios? | **Cerrada (15 dic 2026):** según cuántos supervivientes hay (3, 5, 8 y 11) | **Carmine (15 dic 2026)** |
| RF-05 | ¿Cuándo se cambia a alguien de oficio? | **Cerrada (15 dic 2026):** en el Invernadero, cuando se quiera y gratis; el brote usa el reparto con el que empezó | **Carmine (15 dic 2026)** |
| RF-06 | ¿Qué mejoran los exploradores? | **Cerrada (15 dic 2026):** solo las semillas | **Carmine (15 dic 2026)** |
| RF-07 | ¿Cómo se rediseña el Invernadero? | **Cerrada (15 dic 2026):** tres maquetas en la galería y elegir | **Carmine (15 dic 2026)** |
| RF-08 | ¿Con qué se paga cada cosa? | **Cerrada (15 dic 2026):** el sitio con semillas y los puestos con engranajes | **Carmine (15 dic 2026)** |
| RF-09 | ¿La dificultad cuenta con el Refugio? | **Cerrada (15 dic 2026):** no | **Carmine (15 dic 2026)** |
| RF-10 | ¿Árboles que se plantan y se riegan? | **Cerrada (15 dic 2026):** descartados | **Carmine (15 dic 2026)** |
| RF-11 | Los números de los oficios | **Cerrada (15 dic 2026):** los de la tabla, PROVISIONAL | **Carmine (15 dic 2026)** |
| RF-12 | ¿Cuántos supervivientes se pueden encontrar por azar en cada brote? | **Cerrada (15 dic 2026):** como mucho 2 por brote | **Carmine (15 dic 2026)** |
| RF-13 | ¿Se puede dejar ir a un superviviente? | **Cerrada (15 dic 2026):** sí: se le envía a otro refugio y deja semillas o engranajes. Detalle en T-076 (MR-01 a MR-04) | **Carmine (15 dic 2026)** |

## Tasks

| Task | Qué |
|---|---|
| T-073 | Los engranajes, el Taller de Ada y las dos mejoras de la ballesta |
| T-074 | El Invernadero nuevo: maquetas y la elegida |
| T-075 | "Ada confía": las viñetas y el Refugio con supervivientes, sitio y el semillero |
| T-076 | Encontrar supervivientes, los exploradores y enviar a alguien a otro refugio |
| T-077 | El banco del taller y los recaderos (hecha el 16 dic 2026, 0.25.0) |
| T-081 | Los ingenios de Ada: la rueda dentada y los abrojos (hecha el 17 dic 2026, 0.30.0) |
