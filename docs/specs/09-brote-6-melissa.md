# Brote 6: Melissa

Diseño propuesto el 13 dic 2026, a partir de lo que pidió Carmine ese día: una inventora adolescente que aparece al caer Michelangelo y trae la ballesta, y un jefe parecido a Michelangelo pero con escudo, que se acerca por sitios al azar y abre cada ronda con un envío masivo de tropas. Lo construyen T-062 a T-065. El mismo día Carmine cerró el resto: se llama Ada, el brote tiene 8 rondas, empieza con 700 monedas (primero dijo 1200 y lo bajó al empezar T-063; desde aquí ningún brote empieza con menos) y todo lo demás va con la recomendación. Solo falta elegir los dibujos y los sonidos en sus galerías. Los números son un punto de partida y se ajustan con `npm run sim`.

## Idea

Boxer y Patty acaban de tumbar a Michelangelo, a campo abierto. Una chica que lleva tiempo peleando sola contra los virus les echa la bronca: eso fue muy peligroso. Se hacen amigos y ella les enseña lo suyo, que no son plantas: son **artilugios**, máquinas sin un solo chip. El primero, la **ballesta**, dispara un virote que atraviesa a los bichos.

En el camino les espera **Melissa, la Mensajera**: una abeja cartera escondida tras su escudo, que aparece en el tablero, se acerca ronda a ronda posándose en sitios al azar y, al empezar cada ataque, toca la corneta y manda tropas por los cinco carriles.

Es el brote de **la fila**. Las tropas del envío masivo vienen despacio y en fila por todos los carriles, y el escudo de Melissa tapa el carril donde se posa: la ballesta, que atraviesa, es la respuesta a las dos cosas.

## Antes del brote: llega la inventora (T-062)

Decidido por Carmine el 13 dic 2026: al terminar el brote 5, tras vencer a Michelangelo, aparece un personaje nuevo, una adolescente genio. Les dice que eso fue muy peligroso y que no deberían estar ahí, y que lleva tiempo peleando contra los virus y los gusanos. Se hace amiga de ellos y presenta una unidad nueva, la ballesta, que no es una planta sino un artilugio. Patty también dice que fue muy peligroso.

### Quién es (decidido el 13 dic 2026, IN-01 a IN-04 de T-062)

- **Nombre: Ada** (decidido por Carmine, IN-01). Por Ada Lovelace, que escribió el primer programa para la máquina analítica de Babbage: un ordenador hecho de engranajes, sin un solo chip. Encaja con lo que ella hace.
- **Unos 15 años.** Lista, directa, un poco mandona y con humor. Es la primera persona del juego que regaña a Boxer.
- **Aspecto (IN-02, elegido por Carmine el 13 dic 2026: la a)):** nada electrónico encima. Gafas de soldador en la frente, ropa de taller con parches y bolsillos, herramientas de mano y piezas de latón, madera y muelles. Tres propuestas en `/proposals/personajes.html`, como las de Boxer y Patty (hechas en T-062): a) peto vaquero con moños, gafas de soldador y un engranaje en la mano; b) chaqueta de taller, pelo corto y llave inglesa; c) sudadera, gorro con lupas de relojero y un muelle. Carmine eligió la a), el peto. No se toma como modelo ningún personaje de otra obra.
- **Su taller es su refugio** (H-18, abierta): no se explica más por ahora. Tono de dibujos animados: no se habla de su familia.
- **Viaja con ellos desde aquí** (IN-03): así puede comentar en los brotes del viaje y presentar los artilugios que vengan.

### Por qué artilugios y no plantas

La historia dice que la IA controla todo lo que lleva un chip, y que por eso las defensas son plantas: lo vivo no lleva chip (`04-historia.md`). Una ballesta tampoco lleva chip: madera, cuerda y muelles. Ada llegó a la misma idea que Patty por otro camino. Así la regla de la historia queda así:

- Lo del brote 1 lo da Boxer.
- Las plantas y sus piezas las crea Patty.
- **Los artilugios los fabrica Ada** (IN-04): sin chips, a mano.

Además, una segunda familia de piezas que no son plantas ayuda a que el juego se parezca menos a Plantas contra Zombies, que era una preocupación de Carmine.

### Guion (aceptado por Carmine el 13 dic 2026, IN-05 de T-062; hecho en T-062, 0.19.0)

Viñetas al vencer a Michelangelo por primera vez, antes del aviso de beta: Ada les echa la bronca, Patty le da la razón, Boxer le pregunta quién es, Ada se presenta y se une al viaje prometiendo enseñarles su ballesta, que llega en la ronda 1 del brote 6 (T-064). Las seis frases, en español y en inglés, y sus notas están en `04-historia.md` ("Llega Ada"), con el resto de la historia.

## La ballesta (T-064)

Decidido por Carmine el 13 dic 2026: no es una planta sino un artilugio. Dispara un proyectil que atraviesa a los enemigos: hace daño al primero y luego un porcentaje reducido a los que estén detrás. Hay que balancearla para que no sea demasiado fuerte. De momento no se puede infundir ni subir de nivel.

### Qué hace (decidido el 13 dic 2026 con la recomendación, BA-01 a BA-10 de T-064)

- **Se monta en una casilla vacía,** como se siembra una disparadora. Tiene vida y los enemigos la muerden, le escupen y le recitan como a todo lo sembrado.
- **Dispara un virote por su carril** cuando tiene delante un enemigo visible y ya en el césped, igual que una disparadora, y solo durante el ataque.
- **El virote atraviesa:** al primer enemigo que toca le hace su daño entero; a cada uno de los **3 siguientes** de la fila, un tercio. Después desaparece. Cada enemigo recibe un golpe por virote.
- **No se infunde, no se fusiona, no sube de nivel** y el nivel base del vivero no le toca. Se ve en su ficha: "Sin nivel (de momento)".
- **Se puede desmontar** (arrancar) y devuelve la mitad, y se puede recolocar con el invento.

### Números de partida (PROVISIONAL)

| Dato | Ballesta | Para comparar |
|---|---|---|
| Precio | 150 | Disparadora 100, escudo 150 |
| Vida | 300 | Disparadora de nivel 1: 300 |
| Daño del virote | 50 al primero | Bala de nivel 1: 20; de nivel 5: 34 |
| A los de detrás | 1/3 (17) a cada uno de los 3 siguientes | |
| Recarga | 4 s (2,4 s hasta T-070) | Disparadora: 1,4 s (1,23 s en el nivel 5) |
| Velocidad del virote | 9 casillas/s | Bala: 6 |

Daño por segundo (desde T-070, 14 dic 2026, con la recarga de 4 s): 12,5 contra uno solo (una disparadora de nivel 1 hace 14,3; de nivel 3, 19,2; de nivel 5, 27,7). Con la fila llena, 4 enemigos: 25. Por moneda, contra uno solo vale menos que una disparadora de nivel 1 (8,3 por cada 100 frente a 14,3); su ventaja es la fila: gana a una de nivel 1 con 2 enemigos en fila y a una de nivel 3 con 3, y nunca llega a una de nivel 5. Con la recarga de 2,4 s de T-064 eran 20,8 y 41,7, y Carmine la vio disparar demasiado para lo que pega cada virote.

### Con lo que ya existe

Regla 15: llega con el brote 6 y, con el brote 6 vencido, también al rejugar los brotes 1 a 5. Tiene que portarse bien con todo:

| Con | Qué pasa |
|---|---|
| La estatua de Michelangelo (dormida) | El virote le da entero y sigue a los de detrás con su tercio. Es lo único que no pierde el carril que ella tapa (MI-04). Decidido: "incluso podría atravesar a Michelangelo" |
| El escudo de Melissa | Igual que con la estatua |
| Muros, disparadoras con escudo y bloques de hielo propios | Lo mismo que hagan las balas |
| Tropas ocultas (Lurker, Brain) | No les apunta, como una disparadora; el virote que ya vuela les da, como una bala (LK-04) |
| En el aire (Skipper, Brain, Creeper saltando) o bajo tierra (Morris) | No les da; sigue |
| Copias de los Copycat | Una más en la fila |
| Aplastar (Michelangelo, Melissa si aplasta) | Se aplasta como lo demás |
| Lo que crece la estatua al vaciarse (8 % por disparadora) | La ballesta cuenta, como pieza que dispara (BA-07) |

### En la simulación (T-064, 13 dic 2026)

El bot de referencia de cada brote, con y sin ballestas (`npm run sim`, "la ballesta en los brotes 1 a 5"), 10 partidas cada uno. Con `crossbows` trae la ballesta desde la ronda 1, como al rejugar con el brote 6 vencido, y monta una por carril en cuanto la primera columna tiene sus cañones: detrás de sus columnas o, si usa muros, justo delante de ellos, que no se mueven de su sitio.

| Brote | Sin ballestas | Con ballestas |
|---|---|---|
| 1, Creeper | 9 de 10, 15,9 min | 9 de 10, 15,7 min |
| 2, Elk Cloner | 10 de 10, 15,7 min | 10 de 10, 15,8 min |
| 3, Brain | 9 de 10, 14,9 min | 10 de 10, 14,7 min |
| 4, Morris | 9 de 10, 17,2 min | 10 de 10, 17 min |
| 5, Michelangelo | 0 de 10 | 0 de 10 |

Ayuda poco y no rompe nada: es lo que se buscaba ("que no sea demasiado fuerte"). Donde se monta sí importa: con los muros un paso más adelante para dejarle sitio detrás, el bot ganaba a Brain 5 de 10. El brote 5 lo pierden los bots también sin ella (`08-brote-5-michelangelo.md`, "Dificultad"): no preparan el carril de la estatua para la pelea final.

## El original (1999)

Melissa era un virus de macro: vivía en un documento de Word. Llegaba en un correo que decía, más o menos, "aquí tienes el documento que me pediste, no se lo enseñes a nadie" y, al abrirlo, se reenviaba sola a los primeros 50 contactos de la libreta de direcciones. En marzo de 1999 saturó los servidores de correo de muchas empresas, que tuvieron que apagarlos.

**No es un gusano** según la regla de la ruta: es un virus de macro que se mandaba por correo.

Su nombre, en griego, quiere decir **abeja**. De ahí su aspecto.

Aviso: la historia del origen del nombre del virus no se cuenta en el juego, ni en la ficha.

## Lo nuevo para el jugador

- **La ballesta,** el primer artilugio, desde la ronda 1 (T-064).
- **Ada,** que presenta la ballesta y, desde aquí, comenta en el viaje (T-062).
- **El envío masivo:** cada ataque empieza con un toque de corneta y una tropa por carril, despacio (T-065).
- **Regalo de consuelo (T-072, 15 dic 2026).** Como con Michelangelo: perder la pelea final contra Melissa regala 500 semillas la primera vez y 800 la segunda, esta solo si aún no se le ha vencido; después, nada (regla en `mecanicas/interfaz-y-progreso.md`, "Semillas").
- **700 monedas al empezar** (decidido por Carmine, B6-03): cien más que los brotes 4 y 5, sin que nadie lo explique en la historia. Primero fueron 1200, el doble; Carmine lo bajó a 700 el 13 dic 2026, al empezar T-063. Desde el brote 6, ningún brote empieza con menos: es la regla de inicio desde aquí (`STARTING_BALANCE_FLOOR`, con su test).
- El tope de nivel de las plantas sigue en 5; lo decide Carmine con la simulación de T-065 (B6-05 de T-063; resultados en "Simulación (T-065)").

## Tropas (decidido el 13 dic 2026 con la recomendación, B6-01 y B6-02 de T-063)

Sin tropas nuevas: vuelven tropas de brotes anteriores con el color de Melissa (`recruits`, ADR-0024). Los gusanos no, porque Melissa no es un gusano.

**La familia del correo.** Los Copycat (las tres clases), que al caer dejan su copia, como un correo reenviado; el Minstrel, que suelta versos, como mensajes que cruzan el carril, y el Skipper. Sin los Lurker: el brote 5 ya fue el de las tropas ocultas, y así este se nota distinto aunque las piezas se repitan.

Color: **Miel**, ámbar con rayas oscuras, como la abeja. Se comprueba en `/proposals/variantes.html` junto a las otras dos propuestas (papel de sobre con sello rojo y tinta azul).

## El jefe: Melissa, la Mensajera (T-065)

Decidido por Carmine el 13 dic 2026:
- Parecido a Michelangelo, pero en vez de estatua, con un escudo.
- Sale de una vez en el tablero, ya colocada, y se va acercando por sitios al azar.
- Si se le baja toda la vida (la del escudo), se acaba la ronda, como con Michelangelo desde T-061.
- Cada ronda empieza mandando tropas al 50 % de velocidad por todos los carriles. La tropa es la más básica en las primeras rondas y llega a los tanques, de nivel 5 (el 10 de antes de 0.30.18), en la final.
- Mandarlas suena a una trompeta durante un segundo y medio, como la señal de ataque.

### Antes de la pelea: el escudo (decidido el 13 dic 2026, ML-02 a ML-07 y ML-15)

- **Aparece** al empezar el ataque de la ronda 1 en la columna más alejada de la salida (la 9 contando desde la salida) y en un carril al azar, como Michelangelo desde T-061.
- **Escondida tras su escudo:** su barra es la del escudo, 5000 de vida (5500 con la fuerza de todos; la estatua tiene 4000). Lo bajan las balas, los virotes, la quemadura, la granada y las minas. Al vaciarse vuelve lleno y crece un 8 % por cada pieza que dispara en el tablero, pero sobre su vida de partida y nunca más del triple (16.500; ML-16). La estatua crece sobre lo que ya tenía; con tantas rondas, el escudo se dispararía.
- **Vaciarlo acaba la ronda** en las rondas de antes de la final, con la regla de T-061 tal cual: caen las tropas del tablero con su moneda, y lo que faltaba por salir se paga con un 30 % más. En la ronda final, hasta que despega, suelta 25 monedas.
- **Tapa su carril:** las balas chocan con el escudo, como con la estatua. El virote de la ballesta lo atraviesa.
- **Ocupa su casilla:** no se siembra ni se recoloca ahí. Las tropas pasan sin pararse. Las minas no la detectan.
- **En cada cambio de ronda vuela a otro sitio:** a **cualquier otro carril**, al azar (Michelangelo solo va al de al lado), y **una columna más cerca de la salida en las rondas pares** (ML-03, ajustada a las 8 rondas: avanzando una por ronda llegaría casi a la salida). La casilla se marca durante la preparación: su sombra en el suelo.
- **Se posa solo en casillas libres** (ML-04): de las casillas vacías de la columna, una al azar. Si la columna está llena, aplasta lo de la casilla elegida, como Michelangelo. Así no es otra estatua que aplasta: su amenaza es el envío y el escudo.
- **Al posarse dice:** "Aquí tienes el documento que pediste. ¡No se lo enseñes a nadie!" (ML-12).

### El envío masivo y la corneta (decidido el 13 dic 2026, ML-08 y ML-09)

- Al empezar el ataque de cada ronda, tras posarse, Melissa levanta su corneta de posta y toca **1,5 s**. Grita "¡Correo para todos!".
- Al acabar el toque sale **una tropa por cada carril, los cinco a la vez, a la mitad de su velocidad**, por los agujeros de siempre, a la derecha.
- En el guion es un grupo más: los cinco carriles, al 50 % (`haste`), con su nivel fijo y su grito. Casi todo son datos.
- Las copias de un Copycat del envío heredan lo lento.

| Ronda | Tropa del envío | Nivel (B6-04) | Vida de cada una | Las cinco juntas |
|---|---|---|---|---|
| 1 y 2 | Copycat | 6 | 275 | 1375 |
| 3 y 4 | Copycat | 7 | 326 | 1630 |
| 5 y 6 | Copycat escupidor | 8 | 542 | 2710 |
| 7 | Copycat escupidor | 9 | 642 | 3210 |
| 8 | Copycat acorazado | 10 (decidido) | 2329 | 11.645 |

Ojo con la ronda 8: los cinco acorazados de nivel 5 suman casi la vida de Michelangelo despierto (11.880), muerden 291 (una disparadora de nivel 5 tiene 375) y, al 50 %, tardan unos dos minutos en cruzar. Estarán en el césped toda la pelea final. Es lo que pidió Carmine y puede funcionar, pero hay que medirlo.

### La pelea final (decidido el 13 dic 2026: b, ML-10)

Las tres opciones que se valoraron:

- **a) Vuelo recto:** al final de la ronda 8, tras su escolta, suelta el escudo y vuela despacio y recto hacia la salida, picando al paso lo que toca, como Michelangelo despierto. Lo más barato: casi todo existe.
- **b) A saltos por sitios al azar (la elegida):** suelta el escudo y sigue haciendo lo suyo, pero deprisa: cada 12 s vuela una columna más cerca de la salida, a otro carril al azar, a una casilla libre, con su sombra marcada 2 s antes. Entre salto y salto se le dispara. Si salta desde la columna de la salida, se va y se pierde la partida. Vida de partida: 8000 (8800 con la fuerza), unos 60 s para tumbarla. Es la idea de Carmine ("se va acercando por sitios al azar") convertida en la pelea, y premia la defensa repartida y la ballesta.
- **c) Con el escudo delante:** como a), pero con el escudo como primera barra, que no vuelve.

### Cómo se ve y se oye (ML-01 y ML-13)

- **Aspecto:** una abeja cartera. Tres propuestas en `/proposals/jefes.html`, con a) por delante: a) con saca de cartas y el escudo como un sobre gigante con lacre; b) con el escudo de panal, hexágonos de cera; c) con un escudo-buzón. Lleva una corneta de posta a la espalda. Sin logotipos de correos reales ni de programas.
- **Sonidos nuevos:** la corneta (1,5 s), posarse (zumbido y golpe), el escudo que se vacía y vuelve, despegar y su voz (un zumbido corto). La corneta tiene tres alternativas para elegir de oído: una receta de metal sintetizado, una de chiptune y una grabación libre (CC0). Ninguna imita el aviso de correo de ningún programa conocido.
- **Barra:** "Escudo · se recupera" antes de la pelea; su vida en la pelea.

### Lo que la distingue de Michelangelo

| | Michelangelo | Melissa |
|---|---|---|
| Entre rondas | Al carril de al lado, una columna cada ronda | A cualquier carril, una columna en las rondas pares |
| Al caer | Aplasta lo que haya | Busca una casilla libre |
| Su amenaza | Lo que aplasta | El envío masivo y el carril tapado |
| La pelea | Camina recto mordiendo | A saltos por el tablero |
| Lo que la contrarresta | Sembrar lejos de su camino | La ballesta y la defensa repartida |

### Hecho en T-065 (14 dic 2026)

Lo que no decían ML-01 a ML-16 y se decidió al hacerlo; las reglas enteras están en `mecanicas/jefes.md`:
- **La casilla marcada es la definitiva.** Se elige al empezar la preparación entre las libres de la columna; si después el jugador siembra en ella, al posarse la aplasta. La sombra avisa.
- **En la pelea ocupa su casilla mientras está posada** (no se siembra ahí), como tras el escudo. En el aire, no.
- **El vuelo de la pelea dura 0,9 s** (`MELISSA.fight.airMs`, PROVISIONAL). El hielo alarga su descanso (los 12 s), no el aviso ni el vuelo, como el salto de Creeper.
- **La escolta no grita:** el único grito del brote es el de la corneta. La corneta sale de su campana con el grito escrito, sin tapar la frase de posarse en su bocadillo.
- **El sonido de soltar el escudo** es el mismo que el del escudo que se vacía (`melissaShield`): un sobre que se rasga.
- **Una partida que empieza más tarde** (en desarrollo, `?brote=6` con otra ronda) la pone donde le tocaría tras sus vuelos.
- **Aspecto:** las tres propuestas (sobre, panal y buzón) en `/proposals/jefes.html`; el juego usa el sobre (`MELISSA_DESIGN`) hasta que Carmine elija. La corneta, con tres alternativas de 1,5 s en `/tests/sonidos.html`: metal sintetizado (la del juego), chiptune de cuatro notas y un saxo grabado (Kenney, CC0).

## Rondas (decidido el 13 dic 2026, T-063 y T-065)

8 rondas (Carmine; primero pidió 9 y luego bajó a 8). Columna de Melissa contando desde la salida: aparece en la 9, avanza una en las rondas pares y empieza la ronda 8 en la columna 5, con las cuatro primeras libres (regla de T-061: al menos tres). Cambia de carril en cada ronda.

| Ronda | Melissa | Envío masivo | Lo demás | Niveles (B6-04) |
|---|---|---|---|---|
| 1 | Aparece en la 9 | 5 Copycat, nivel 3 | Copycat, pocos a la vez; la ballesta y su tour | Del 2 al 4 |
| 2 | Vuela a la 8 | 5 Copycat, nivel 3 | Copycat más seguidos; llega el Minstrel | Del 2 al 4 |
| 3 | Otro carril, en la 8 | 5 Copycat, niveles 3 y 4 | Copycat escupidor y Minstrel | Del 2 al 4, más altos |
| 4 | Vuela a la 7 | 5 Copycat, niveles 3 y 4 | Llega el Skipper | Del 2 al 4, más altos |
| 5 | Otro carril, en la 7 | 5 Copycat escupidor, nivel 4 | Llega el Copycat acorazado | Del 2 al 5 |
| 6 | Vuela a la 6 | 5 Copycat escupidor, nivel 4 | Todo mezclado | Del 2 al 5 |
| 7 | Otro carril, en la 6 | 5 Copycat escupidor, niveles 4 y 5 | Todo mezclado; Boxer cuenta quién fue la de verdad | Del 2 al 5 |
| 8 | Vuela a la 5 | 5 Copycat acorazado, nivel 5 | Escolta de nivel 5 y la pelea a saltos (ML-10) | Del 2 al 5 |

## Historia del brote (decidido el 13 dic 2026 con la recomendación)

- **Al vencer a Michelangelo:** las viñetas de Ada (arriba).
- **Ronda 1 del brote 6:** el aviso de la ballesta lo presenta Ada: "¡Mi ballesta! El virote atraviesa: al primero le da entero y a los de detrás, un poco." Boxer enseña a montarla en el tour.
- **Ronda 2, comentario de Ada:** "Las balas chocan con su escudo. Mis virotes, no." Es una pista de juego, no solo historia.
- **Ronda 3, comentario de Patty:** "Me gusta tenerla cerca. Aunque sea un poco mandona."
- **Ronda 7:** Boxer cuenta quién fue Melissa (`story.lore.melissa`), como con todos los jefes.
- **Al vencer a Melissa:** sin viñetas de momento; después, el aviso de beta si sigue siendo el último brote.

## Dificultad

- Melissa no pide potencia: pide repartir. Su carril cambia cada ronda y el envío llega por los cinco.
- La ballesta no es obligatoria, pero sin ella el carril de Melissa se queda sin defensa de lo que viene detrás.
- Se mide con `npm run sim`: el bot ya monta ballestas (T-064, "En la simulación"); el brote 6, en "Simulación (T-065)".

## Simulación (T-065, 14 dic 2026)

Con `npm run sim` (`src/game/sim/outbreaks.sim.ts`, "brote 6"): el bot del brote 5 que usa área y disparadoras de 3 cañones y esquiva la casilla marcada (y, en la pelea, la sombra de Melissa), con y sin ballestas, con nivel base 1, 3 y 5; 10 partidas de cada, con azar fijo. Para las perdidas por mala suerte, cada combate final perdido se vuelve a jugar 10 veces desde que empezó, con el mismo tablero y las mismas tropas y otros dados del combate (sobre todo, los vuelos): si gana la mitad o más de las repeticiones, se perdió por mala suerte (`replayBossFight`).

| Bot | Nivel base | Ganadas | Llegan a la ronda 8 | Pierden la pelea final | Por mala suerte | Partida | Pelea final |
|---|---|---|---|---|---|---|---|
| Sin ballestas | 1 | 1 de 10 | 8 | 7 | 0 | 11,3 min | 116 s |
| Sin ballestas | 3 | 9 de 10 | 10 | 1 | 1 (7 de 10 repeticiones ganadas) | 11,6 min | 98 s |
| Sin ballestas | 5 | 10 de 10 | 10 | 0 | 0 | 9,8 min | 80 s |
| Con ballestas | 1 | 0 de 10 | 9 | 9 | 0 | 11,8 min | 102 s |
| Con ballestas | 3 | 1 de 10 | 10 | 9 | 1 (6 de 10) | 12,2 min | 113 s |
| Con ballestas | 5 | 10 de 10 | 10 | 0 | 0 | 10,5 min | 80 s |

- **Mala suerte con los vuelos: 2 de las 26 peleas finales perdidas.** Las demás se pierden porque el tablero no da: Melissa salta desde la columna de la salida con el 4 al 56 % de la vida (o las tropas se llevan las vidas antes), y con otros dados tampoco se gana (0 de 10 repeticiones en casi todas).
- **Nunca aplasta nada** en las 60 partidas: siempre hay casilla libre y el bot no siembra en la marcada. Su amenaza es el envío y el escudo, como se quería (ML-04).
- **En las partidas que llegan a la ronda 8 la tumban de 3 a 7 veces,** y el premio suma de 585 a 2153 monedas; con nivel base 5, 6 o 7 veces.
- **Con nivel base 1 se puede perder la ronda 1** (1 de 10, la misma partida con y sin ballestas): el envío de cinco Copycat de nivel 6 llega con los de la ronda.
- **Con ballestas el bot gana menos con nivel base 3** (1 de 10 frente a 9 de 10): monta una en cada carril al que vuela Melissa antes que nada, 150 cada una, y llega a la pelea con las disparadoras más bajas. Es cosa de cómo juega el bot más que de la ballesta: en los brotes 1 a 5 no cambiaba casi nada (T-064). Un jugador que la monta solo donde le hace falta no tiene por qué perder.
- **Los brotes 1 a 5 dan lo mismo que antes de T-065** (comparado con `main`).

La pelea a saltos sola, sin tropas: Melissa despierta donde despierta contra disparadoras de 3 cañones (fuego en la primera columna y hielo en la segunda); 30 peleas de cada, donde lo único al azar son sus vuelos.

| Tablero | Nivel 1 | Nivel 3 | Nivel 5 |
|---|---|---|---|
| Lleno: tres columnas en cada carril | Cae en 30 de 30 (52 s) | 30 de 30 (38 s) | 30 de 30 (27 s) |
| Desigual: tres columnas en los carriles 1, 3 y 5 y una en el 2 y el 4 | 17 de 30 (57 s) | 30 de 30 (48 s) | 30 de 30 (30 s) |
| Corto: una columna en cada carril | 0 de 30 | 0 de 30 | 0 de 30 |

Lo que decide es repartir: con un carril flojo de nivel 1 el azar decide casi la mitad; de nivel 3, ya no. Con una sola columna por carril no cae nunca, ni de nivel 5.

**Para B6-05 (el tope de nivel de las plantas, lo decide Carmine):** con el tope en 5, el bot gana el brote con nivel base 3 (sin ballestas) o 5, y con nivel base 1 casi nunca. Subir el tope no hace falta para poder ganarlo; sí lo acortaría (con nivel base 5, la pelea final dura 80 s frente a 98 s con nivel base 3).

## Riesgos de diseño

- **Que Melissa parezca Michelangelo con otro dibujo.** Dos jefes seguidos que duermen en el tablero y se acercan ronda a ronda. Lo que la separa es el envío, el carril al azar, posarse sin aplastar y la pelea a saltos (ML-04 y ML-10, cerradas así).
- **El escudo podía crecer sin freno.** En 8 rondas se puede tumbar hasta 7 veces, y con el crecimiento de la estatua (compuesto, un 8 % por pieza) diez piezas lo multiplicarían por 1,8 en cada vaciado: más de sesenta veces al final. Por eso crece sobre su vida de partida y con tope (ML-16, cerrada).
- **El azar puede ser injusto.** Que se pose delante de la mejor defensa o que, en la pelea, salte dos veces al carril sin nada. Lo compensan la sombra marcada antes, que nunca repite carril, recolocar y la ballesta. En la simulación de T-065, 2 de 26 peleas finales perdidas fueron mala suerte ("Simulación (T-065)").
- **La ronda 8 puede ser demasiado.** Cinco acorazados de nivel 10, lentos, más la escolta y la pelea. Si la simulación lo dice, el envío de la 8 puede ser de 3 carriles en vez de 5, o de nivel 9.
- **Un brote largo.** 8 rondas, una menos que el de Morris. Con 700 monedas al empezar (cien más que el brote 5) y el premio por tumbarla, debería ir algo más deprisa que el brote 5; se mira en la simulación.
- **Tropas repetidas por tercera vez.** Copycat ya salió en los brotes 2, 4 y 5. Lo nuevo del brote está en el envío y en la ballesta; las tropas nuevas llegan hacia el brote 10.
- **Nivel de las plantas.** Las tropas ya llegan al 9 y al 10 y las plantas siguen topadas en 5. La ballesta tampoco sube. Cada brote abre más esa distancia (B6-05).
- **Una quinta carta.** La bandeja pasa de 4 cartas a 5. En el móvil pequeño (568 × 320) hay que comprobar que cabe sin tapar el césped (T-064).
- **Ada es menor.** Tono de dibujos animados: valiente, lista, nunca en peligro real en pantalla, sin bromas sobre ella que no se harían con una adolescente.

## Decisiones

Están en sus tasks. Cerradas por Carmine el 13 dic 2026: IN-01 a IN-06 (T-062), B6-01 a B6-06 (T-063), BA-01 a BA-10 (T-064) y ML-01 a ML-16 (T-065). Lo de la historia que queda abierto, en `04-historia.md` (H-18).
