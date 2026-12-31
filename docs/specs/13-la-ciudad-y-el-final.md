# De la ciudad al final: brotes 10 a 26

Plan general del 22 dic 2026, ampliado el 23 con lo que decidió Carmine y lo que falta por aprobar. No es el diseño de cada brote: cada uno tendrá su spec cuando le toque. De aquí ya han salido la propuesta visual de las tropas (T-091) y el brote 10 (`15-brote-10-sasser.md`, T-097 a T-102).

Lo marcado "Decidido" lo dijo Carmine. Las propuestas las aceptó en bloque el 23 dic 2026 ("lo demás, tus propuestas me gustan"), menos LC-04, que hay que rehacer. Son la dirección, no el detalle: cada una se afina al diseñar su brote.

## Los tramos (decidido)

| Tramo | Brotes | Dónde | Cierra |
|---|---|---|---|
| La ciudad | 10 a 19, el arco más largo | "La ciudad que se recupera" (T-097) | CryptoLocker (19) y la segunda torre |
| La tercera torre | 20 a 23 | Por decidir. Propuesta: "El cementerio de máquinas" (LC-01) | Stuxnet (23) |
| El final | 24, 25 y la IA | Por diseñar: no hay ningún escenario dibujado | Moira |

- La ciudad es donde la historia profundiza más.
- 24 y 25, Industroyer y Triton, son los dos guardias de Moira.

**Contra la monotonía (LC-02, decidido en lo grueso el 23 dic 2026).** Diez brotes en el mismo sitio son casi la mitad del juego. Carmine ya tenía pensado que haya jefes o lugares que obliguen a mecánicas nuevas, y el primero es la noche. El mismo dibujo con tres luces: amanecer (10 a 12), lluvia (13 a 15) y noche (16 a 19). Con cada jefe vencido se enciende un barrio más al fondo. El amanecer está en el juego desde T-097 (0.33.8); los barrios llegan con el brote 11 (TA-06).

## Los tres centros, revisados

La propuesta de `04-historia.md` (comunicaciones, datos, proceso y fábrica) sigue encajando y ahora explica más cosas:

- **Por qué Moira tarda dos brotes en enterarse** de que ha perdido la primera torre: era la de comunicaciones. Sin ella está medio sorda.
- **Por qué manda a CryptoLocker:** la ciudad guarda los datos, y él es quien los tiene bajo llave.
- **Por qué quedan jefes después de romper los datos:** los de la tercera torre y los dos guardias ya estaban fabricados. Son los que le quedan.

## Las tropas de la ciudad

### Decidido

- Tropas nuevas para esta etapa. Del viaje solo vuelve el Brick, menos en el 12 (Carmine, 28 dic 2026): ahí vuelven también las que Slammer ha copiado (`18-brote-12-slammer.md`).
- Las mecánicas se reutilizan con otro aspecto: la común, la acorazada, la que dispara y la que dispara de lejos. De momento, ni ocultas ni saltadoras.
- La acorazada es la propuesta B del Brick, el escarabajo con tapa de alcantarilla, más pequeña.
- **El nivel 1 de las nuevas vale lo que el 5 de las viejas.** El Brick sale de nivel 5 y sube cuando suben las demás.

### Los números de partida

El nivel 5 multiplica por 5,29 la base (5,82 con la fuerza de todos). La base nueva es la vieja por 5,29, redondeada por Carmine el 23 dic 2026 (CT-01, en el juego desde T-098):

| Tropa | Sale de | Vida base | Daño base | Con la fuerza de todos |
|---|---|---|---|---|
| Común (Capper) | Gusano | 530 | 265 | 583 de vida |
| Acorazada (Lid) | Gusano acorazado | 2120 | 265 | 2332 |
| La que dispara (Sprayer) | Escupidor | 740 | 130 | 814 |
| Brick, nivel 5 | El mismo Brick | 1000 | 20 | 5822 |

Spotter no sale de ninguna: sus números son suyos (620 de vida, 130 de daño; T-108, `mecanicas/enemigos.md`).

Velocidad y moneda, las de siempre. Son base propia de cada tropa nueva en `ENEMIES`, no un multiplicador escondido: la ficha enseña la verdad.

### El Brick no sube al mismo ritmo (LC-03)

Si sube un nivel cada vez que las demás suben uno, se queda algo atrás, porque la curva no es recta:

| Nivel de las nuevas | Nivel del Brick | Vida del Brick | La que tendría al ritmo de las demás |
|---|---|---|---|
| 1 | 5 | 5822 | 5822 |
| 2 | 6 | 8175 | 9687 |
| 3 | 7 | 11.479 | 14.578 |
| 4 | 8 | 17.275 | 20.471 |

Recomendación: dejarlo así. Es un 16 a 21 % menos, el Brick ya aguanta el doble contra las semillas y el jugador ve el mismo Brick de nivel 5 que conoció en el brote 8.

### Hasta qué nivel pueden subir (LC-04)

Simulación del 22 dic 2026 en una copia aparte del repo, en 0.31.9: el guion del brote 8 sin sobrecarga, sin inmunidad y sin jefe, con el bot de siempre y 12 partidas por caso. Las tropas llevan el nivel viejo que más se acerca.

| Nivel de las nuevas, aprox. | Nivel base 5 | 6 | 8 | 10 |
|---|---|---|---|---|
| 1 | 100 % | 100 % | 100 % | 100 % |
| 2 a 3 | 92 % | 100 % | 100 % | 100 % |
| 3 a 4 | 0 % | 42 % | 100 % | 100 % |
| 4 a 5 | 0 % | 0 % | 100 % | 100 % |
| 5 a 6 | 0 % | 0 % | 0 % | 100 % |

**Y las semillas no dan para tanto.** El brote 9, con los niveles que decidió Carmine, ya pide nivel base 6 (24.500 semillas en total). Jugando los diez brotes de la ciudad una vez cada uno, con 4 supervivientes en el semillero, salen unas 41.500 más (estimado). Son 66.000 en total: se roza el 8, que pide 68.300.

**Reabierta el 23 dic 2026.** La primera recomendación (nivel 1 en los brotes 10 y 11, y el 4 solo al final) se pensó con el brote 9 entero en el nivel 5. Con el 9 en los niveles 5 a 9, la ciudad empezaría siendo un paseo. Propuesta nueva:

| Brotes | Niveles | Nivel base que pide, aprox. |
|---|---|---|
| 10 | 1 a 3, escolta al 4 (SS-03, simulado) | 6 |
| 11 | 1 a 4, escolta al 5 (BL-02, Carmine, 26 dic 2026, simulado) | 6 a 7 |
| 12 | Las del viaje, 10 a 13, y la escolta al 14 (SM-07, Carmine, 28 dic 2026, simulado). Valen entre un 5 y un 9 de las de la ciudad | 10 a 11 |
| 13 y 14 | Por rehacer (antes, 3 y 4) | |
| 15 a 17 | Por rehacer (antes, 4) | |
| 18 y 19 | Por rehacer (antes, 4 y 5) | |

Del 13 en adelante, por simular y con otros niveles: el 12 ya pide un nivel base 10 a 11, y con los de esta tabla el 13 sería un paseo. En el 11, tras endurecerlo Carmine el 27 dic 2026, con nivel base 7 se ganan 26 de 60 y con el 8, todas (`16-brote-11-blaster.md`). **El techo está cerca:** el 5 ya vale lo que un nivel 9 a 10 de los de antes. Diez brotes no se pueden sostener subiendo niveles: la dificultad la tienen que poner las mecánicas (el reinicio, las voladoras, la noche). Para la tercera torre hará falta más: otra investigación, más semillas o las dos.

### Una familia por acto, no por virus (LC-05)

Hasta ahora, "si el virus no es un gusano, sus tropas tampoco lo son". En la ciudad las mismas tropas sirven a gusanos, troyanos y un ransomware. Propuesta: desde el brote 10 la familia es del sitio (los bichos de la ciudad), y cada jefe las tiñe de su color como ya se hace (`recruits`, ADR-0024). Los brotes 10 a 12 las sacan con su color de nacimiento.

El aspecto lo eligió Carmine en T-091 (23 dic 2026): la común, una hormiga con una chapa de botella; la acorazada, un escarabajo con una tapa de alcantarilla a la espalda; la que dispara, una araña con un surtidor de gasolina; la que dispara de lejos, una mantis farola. Se llaman *Capper* (la común), *Lid* (la acorazada), *Sprayer* (la que dispara) y *Spotter* (la que dispara de lejos).

## Lo que recibe el jugador, y cuándo

Carmine movió piezas: el brote 9 solo trae la cinemática. Tal como queda:

| Brote | Qué llega | Estado |
|---|---|---|
| 9 | Nada que sembrar. La cinemática | Decidido |
| 11 | El Tirachinas, que se investiga tras vencer a Sasser (10). Con él son 6 cartas: aquí se empieza a elegir 5 | Decidido el 23 dic 2026. Diseñado el 26 (`17-tirachinas.md`) |
| 12 | Tras la derrota: la planta antiaérea y el paraguas, puestas y con candado hasta vencer a Slammer | Decidido (28 dic 2026). Diseñado en `19-piezas-del-aire.md` |
| 12, al vencerlo | La traca de Ada, un ingenio que da a tierra y aire. En la revancha va prestada | Decidido el 28 dic 2026 |
| 16 | Lo que da luz | Decidido el 23 dic 2026; cuál y cuándo, por aprobar (LC-09 a LC-11) |

### El Tirachinas (lo hablado hasta el 23 dic 2026)

El diseño, los números y la simulación, en `17-tirachinas.md` (26 dic 2026).

- **15 dic 2026:** una horquilla de Ada con una liana de Patty que lanza vainas en arco. Caen sobre el primer enemigo de su carril, por encima de los escudos, y revientan en una zona pequeña. No dispara a lo que tiene pegado. Se infunde. No sube de nivel: se mejora por pasos, la horquilla con engranajes y la liana con semillas. Fabricarla cuesta las dos cosas. Mucho daño, y ningún brote la exige.
- **23 dic 2026 (Carmine):** no tiene presentación. El jugador la descubre en la mesa de investigación. Es la que, en teoría, reemplazará a la disparadora, con muchas mejoras. Sustituye a "Patty dice que tiene una planta nueva" al vencer al brote 10.

Lo que hay que resolver al diseñarla, con el brote 10:

| # | Problema | Propuesta |
|---|---|---|
| LC-12 | **Si nadie lo dice, mucha gente no la verá.** Es la pieza más importante de la segunda mitad | En la mesa ya hay una ficha a oscuras (IN-07, T-083): al vencer a Sasser se destapa. Sin viñetas ni aviso, pero con un "¡Nuevo!" en la mesa de investigación, como el del Refugio, hasta que se abra |
| LC-13 | **Si reemplaza a la disparadora, ¿qué pasa con lo invertido?** Subir el nivel base al 10 cuesta 79.800 semillas (183.400 antes de T-106) | Que el nivel base valga para las dos. Las mejoras propias del Tirachinas van aparte |
| LC-14 | **Reemplazar del todo mata decisiones:** infundir, fusionar y colocar giran alrededor de la disparadora | Que la supere a media y larga distancia y siga sin dar a lo pegado: la disparadora se queda delante. Que la jubile el jugador, no la regla |

## Las voladoras (decidido en lo grueso)

El diseño, en `19-piezas-del-aire.md` (28 dic 2026). La tropa se llama Dropper (propuesta).

- Llegan en el brote 12, con Slammer.
- No cruzan el jardín: su objetivo es destruir plantas.
- Hay una disparadora solo para derribarlas y el paraguas defiende de lo que cae de arriba. También para la gota de metal que escupe Chernobyl enfurecido (CH-11, T-085), que es lo que Carmine recordaba: vuela en arco, brilla 3 s en una casilla y la funde.

### Lo que hay que cerrar antes de hacerlas

| # | Problema | Propuesta |
|---|---|---|
| SL-01 | **Si no cruzan y no se las derriba, la ronda no acaba nunca** | Cada una suelta 3 cargas y se va. Si no queda nada sembrado, se va antes. Irse no quita vidas ni da monedas |
| SL-02 | **Si solo las para una carta, olvidarla es perder.** Va contra la norma de que ningún brote exige una pieza | **Decidido (23 dic 2026):** un poder nuevo que da a tierra y a aire. La granada y la rueda dentada no las alcanzan. Las semillas, la ballesta, las minas y los muros, tampoco |
| SL-03 | **La antiaérea no hace nada donde no hay voladoras** (brotes 1 a 11, y muchas rondas después) | Es el precio de elegirla. Que cubra su carril y los dos de al lado, para que basten dos |
| SL-04 | **Qué planta es** | El pepinillo del diablo: una planta de verdad, mediterránea, que dispara sus semillas a presión. Ni cactus, ni diente de león, ni planta carnívora: suenan a Plantas contra Zombies. **Cambiada por Carmine (31 dic 2026):** es el cepo, una atrapamoscas que dispara las espinas de su borde (T-118, sección 9). El pepinillo se prestaba a dobles sentidos por su forma |
| SL-05 | **Dos piezas y una tropa nuevas a la vez** | En la revancha, la antiaérea en la ronda 1 y el paraguas en la 3 |

### El poder que da a todos (SL-10)

**Cambiado por Carmine el 28 dic 2026:** la traca es el premio de vencer a Slammer, no algo que se fabrica desde el brote 11. Cómo queda, en `19-piezas-del-aire.md`.

**La traca de Ada.** Una ristra de petardos que se enciende en una casilla, sube, revienta y cae en chispas. Da a todo lo que haya en 3 × 3, arriba y abajo.

- **Pólvora y mecha, ni un chip:** es de Ada, se fabrica con engranajes y sube de nivel como sus otros ingenios.
- **No jubila a la granada:** a tierra hace más o menos la mitad que ella. Su gracia es el aire.
- **Los poderes no gastan carta:** quien no lleve la antiaérea tiene una salida, y quien la lleve, un apoyo.
- **Ojo con el número de cosas nuevas:** en el 12 ya llegan voladoras, antiaérea y paraguas. Se propuso que se pudiera fabricar desde el 11; desde el 28 dic 2026, llega al vencer al 12.

En el código, lo que está en el aire queda hoy fuera de todo (`isOutOfReach`, `src/game/core/combat.ts:508`): es la base para las voladoras, y la traca y la antiaérea serían las primeras en saltársela. Al Skipper en pleno salto le da la traca; la antiaérea, no (AE-04, propuesta), para no tocar los brotes de antes.

**Y el Tirachinas, ¿les da? (SL-11)** **Cambiada por Carmine el 28 dic 2026: sí,** pero en el brote 12 no se puede elegir hasta vencer a Slammer (T-122 y T-126). El 23 dic se había cerrado que no: si la pieza que va a reemplazar a la disparadora también alcanza el aire, la antiaérea no la llevaría nadie. Medido, con la mitad de daño arriba no la jubila (`19-piezas-del-aire.md`).

El paraguas sigue siendo una montura (15 dic 2026): va encima de una planta o de la ballesta, sin gastar casilla ni elemento. Para lo que cae, no los mordiscos.

## Brote 12: la derrota obligada (decidido)

El brote entero, con sus rondas, el jefe y la simulación, en `18-brote-12-slammer.md` (28 dic 2026).

- Es el primer jefe con el que se pierde la primera vez, sí o sí.
- Boxer manda retirarse. Ada y Patty piensan cómo vencerlo e inventan el paraguas y el arma antiaérea. Luego se le puede volver a enfrentar.
- En esa derrota no sale el menú de derrota y no se gana nada.
- Desde aquí sube un poco la dificultad.

**Por qué Slammer es el jefe perfecto para esto.** Fue el gusano más rápido de la historia: se duplicaba cada 8,5 segundos y en 10 minutos había infectado más del 90 % de los equipos vulnerables (CAIDA, <https://www.caida.org/catalog/papers/2003_sapphire/>). Y era minúsculo, 376 bytes. El jefe que te gana es el más pequeño del juego.

### Cómo hacer que sea justo (propuesta)

Una derrota obligada enfada si parece trampa o si hace perder el tiempo. Cuatro reglas:

1. **No es invencible: vuela.** Nada de lo que lleva el jugador llega hasta él. No hace falta trucar la vida. Es la razón por la que se inventa la antiaérea (SL-06).
2. **Llega pronto.** En la ronda 3 de su primera vez, no en la última: unos 4 minutos, no 12 (SL-07).
3. **Se corta antes de que duela.** A los 25 s, o al perder 6 plantas, Boxer grita "¡No le llegamos! ¡Recojan, nos vamos!" y funde a negro (SL-08).
4. **No se gana nada, pero tampoco se pierde.** Vuelven los usos de inventos e ingenios gastados. No cuenta como derrota en ningún sitio (SL-09).

Casos que hay que cuidar:

- **El regalo de consuelo** (T-068) saldría solo: es una primera derrota ante un jefe sin vencer. Aquí no.
- **Quien pierda antes de que llegue Slammer** pierde de verdad, con su menú, y la derrota obligada sigue pendiente.
- **Solo pasa una vez por perfil.** Es dato permanente: va en `Progress` (regla 11).
- **La traca** (SL-10) ya no puede alcanzarlo esa primera vez: se consigue al vencerlo.
- **Quien cierre el juego a mitad** sigue donde estaba.

## La noche (decidido en lo grueso el 23 dic 2026)

Lo que dijo Carmine: un modo noche; las plantas solo ven una casilla por delante; una planta o un artilugio nuevo que da luz y revela parte del mapa, para ver lo que se acerca; y que esa luz descubra también a las tropas ocultas, que hasta hoy no se veían hasta tenerlas cerca.

**El doble uso funciona ya.** Los Lurker solo se descubren a 4 casillas de lo sembrado (`STEALTH.revealRadius`). Con luz, las plantas les dispararían desde lejos, también al rejugar los brotes 3 a 5 (regla 15).

### El problema: esto ya existe

Plantas contra Zombies tiene niveles de niebla y una planta farol, Plantern, que alumbra una zona y además descubre a los zombis invisibles (<https://plantsvszombies.wiki.gg/wiki/Plantern>). Son los dos usos a la vez. Y tiene un minijuego de noche de tormenta. Quienes probaron Rebrote ya dicen que se le parece (T-071), así que la idea es buena, pero una planta que alumbra a su alrededor es lo único que no se puede hacer.

### El giro (propuesta)

- **LC-09. No es niebla: es que las plantas no ven.** El jugador ve siempre las siluetas y los ojos de neón de lo que viene. Lo que cambia es que sus plantas no disparan a lo que no está alumbrado, salvo a una casilla. El problema es dónde pones la luz, no adivinar.
- **LC-10. El foco de Ada.** Un farol de carburo con un espejo, sin chip. Se monta en una casilla y echa un **haz en cono** hacia la derecha: estrecho cerca, tres carriles a lo lejos. Un toque lo gira arriba, al centro o abajo. Es una luz que se maneja, no un círculo.
- **LC-11. El fuego también alumbra.** Lo que está ardiendo se ve desde cualquier sitio. La disparadora de fuego y la quemadura ganan un uso nuevo, y se puede pasar la noche sin el foco: ningún brote lo exige.
- **Empieza en el 16, con Storm.** La tormenta tira la luz de la ciudad. Es también el que "vuelve a poner las máquinas en su contra".

### Lo que hay que vigilar

- **Se tiene que ver en un móvil al sol.** La noche es azul, no negra, y las siluetas llevan borde.
- **Con una casilla de alcance, el daño se hunde.** Hay que simularlo antes de poner números: es la mecánica que más cambia el equilibrio de todas las previstas.
- **Demasiadas cartas para 5 huecos.** Con el foco son 9. Propuesta (LC-15): una investigación que suba a 6 desde el brote 16.

## Las cinemáticas

### Al vencer al brote 9: los planos (decidido)

Descubren documentos que enseñan cómo está repartida la IA y deciden que la siguiente parada es la ciudad. Episodio nuevo y escenario nuevo. Guion en `04-historia.md` ("La torre vacía"). En el juego desde T-096 (0.33.3).

### Al vencer al brote 11: el encargo (decidido)

La IA le dice a CryptoLocker que alguien ha destruido su primera base y que averigüe quién. A CryptoLocker no se le ve. Industroyer y Triton salen a los lados de ella.

Guion aprobado el 26 dic 2026 y en el juego desde T-115 (0.40.1); cómo quedó, en `04-historia.md` ("El encargo"). Es la primera escena sin los protagonistas y la primera vez que ella habla:

| Plano | Imagen | Quién | Texto |
|---|---|---|---|
| 1 | Negro. Rótulo de tebeo | | "Mientras tanto..." |
| 2 | La tercera torre. Moira de espaldas, el pelo hasta el suelo en tres mechones. Uno está apagado | Moira | "He perdido un hilo." |
| 3 | A los lados, quietas, dos siluetas humanas: una con un tridente, otra con una pértiga larga de apagar faroles | | |
| 4 | En primer plano, solo una mano y un manojo de llaves | Moira | "Alguien ha destruido mi primera torre. Averigua quién." |
| 5 | Las llaves se cierran en el puño | CryptoLocker | "¿Y cuando lo encuentre?" |
| 6 | Media cara de Moira; un ojo se enciende | Moira | "Ciérrale todas las puertas." |

- **Triton e Industroyer se fijan aquí,** trece brotes antes de pelear con ellos. Por eso van en silueta: basta con el tridente, la pértiga y la postura.

## Los jefes desde el 19 (decidido)

- Desde el 19 dejan de ser gusanos o bichos y tienen forma humanoide, mezclada con animales o bichos.
- El 22 y el 23, humanos con algo de un mamífero.
- El 24 y el 25, humanos del todo. Triton, con tridente.
- Moira, mujer.

Propuestas de aspecto. Cada animal sale de lo que hacía el virus de verdad:

| # | Jefe | Propuesta | Por qué |
|---|---|---|---|
| 19 | CryptoLocker, el Carcelero | Carcelero con caparazón de escarabajo que se cierra como una caja fuerte. Manojo de llaves | Cifraba los archivos y pedía rescate por la llave |
| 20 | Mirai, el Titiritero | Titiritero con brazos de araña; de los hilos cuelgan cámaras y routers | Manejaba miles de cámaras y routers ajenos |
| 21 | WannaCry, el Secuestrador | Ladrón con cabeza y capa de urraca, y una lágrima pintada | La urraca roba lo que brilla; la lágrima, por el nombre |
| 22 | NotPetya, el Arrasador | Hombre lobo con piel de cordero | Parecía un ransomware y solo quería destruir |
| 23 | Stuxnet, el Saboteador | Hombre topo, con gafas y herramientas de mina | Se infiltraba en máquinas aisladas. "Topo" es también el infiltrado, y en inglés igual, *mole* |
| 24 | Industroyer, el Apagaluces | Humano. Un farolero al revés: levita, chistera y una pértiga con la que apaga | Dejó a oscuras parte de una ciudad |
| 25 | Triton, el Silenciador | Humano. Tridente, casco de buzo antiguo. Donde clava el tridente no se oye nada | Atacaba los sistemas que avisan del peligro |

**Encaja solo:** la lista ya traía un Zeus (17) y un Tritón (25), y son nombres de los virus de verdad. Con Moira, el final tiene aire griego sin forzarlo.

**Tres cuidados:**

- **Disparar a humanos cambia el tono y puede subir la edad recomendada.** Propuesta (LC-07): se ve que son cuerpos fabricados (una costura, un cable en la nuca) y al caer se deshacen en papel y cable, sin sangre ni gesto de dolor. Es coherente: ella los imprime.
- **Son ataques recientes, con víctimas.** La norma de siempre: ni país, ni empresa, ni a quién le pasó.
- **Mirai** es también nombre propio y de otras obras. Que el dibujo no recuerde a ninguna.

## Moira

Decidido: se llama Moira. Mujer, con el pelo larguísimo como hoy. Se concreta un poco más la cara, con un hilo de luz fino en la mejilla, como una costura (MO-03, 23 dic 2026), que es también la marca de los cuerpos que imprime. El pelo, suelto en tres mechones hasta el suelo, uno por torre (MO-01); la cara, solo con rasgos de luz (MO-02); el vestido, con mangas abullonadas antiguas, y las manos estrechas, de dedos largos acabados en punta (MO-04). Se ve en `/proposals/cinematica.html` (T-095). Propuesta:

- **El pelo, en tres mechones:** Cloto, Láquesis y Átropos, uno por torre. Cuando cae una torre, su mechón se apaga. Es el marcador de la historia sin escribir nada. El primero ya lo está: de espaldas, el de la izquierda (T-115).
- **La cara, por etapas:** un boceto en los documentos del brote 9, media cara en la cinemática del 11, entera en el final. Serena, adulta, sin rasgos de máquina salvo los ojos y un hilo de luz fino, como una costura.
- **Las manos:** siempre con un hilo entre los dedos.
- **Para el combate final:** en el mito, la tercera hermana corta el hilo. Aquí se lo corta el jugador. Encaja con "cortarle las raíces".

## La historia de la ciudad (LC-08)

**Decidido (23 dic 2026):** Boxer estuvo en el equipo que creó a Moira. Se descubre al vencer a CryptoLocker, en el brote 19, y explica por qué se calla en el 9 (H-15). El resto de la tabla es propuesta.

Diez brotes necesitan un hilo. El que mejor paga lo ya sembrado es Boxer, que se queda callado al leer el nombre en el brote 9:

| Brote | Qué se cuenta |
|---|---|
| 10 | Llegan. Hay luces amarillas en algunas ventanas: queda gente |
| 11 | Un francotirador los vigilaba. Al caer, "Mientras tanto..." |
| 12 | La derrota. La primera vez que dudan |
| 13 | Loveletter: llega una carta para Boxer, de alguien a quien conocía. Es una trampa, pero la letra es de verdad |
| 14 y 15 | La gente de la ciudad ayuda. MyDoom, el Heraldo, anuncia que alguien los busca |
| 16 | Storm tira la luz: empieza la noche, y las máquinas vuelven a ponerse en su contra |
| 17 | Zeus roba en el Invernadero |
| 18 | Patty le pregunta a Boxer. Él no contesta |
| 19 | CryptoLocker cae y sus archivos se abren: Boxer estuvo en el equipo que hizo a Moira. Él le puso el nombre |

## Lo que falta

- **El brote 13, Loveletter,** y rehacer antes la escala de niveles de la ciudad (LC-04). El 12 está diseñado (`18-brote-12-slammer.md` y `19-piezas-del-aire.md`, T-116 a T-126).
- **El escenario del final** (Carmine: se piensa más adelante).
- **La economía** de los brotes 20 a 26.

## Decisiones

| # | Pregunta | Recomendación | Decide |
|---|---|---|---|
| LC-01 | ¿Dónde está la tercera torre? | **Cerrada (23 dic 2026):** el cementerio de máquinas, ya dibujado (T-054, B) | **Carmine (23 dic 2026)** |
| LC-02 | ¿La ciudad cambia de luz? | **Cerrada en lo grueso (23 dic 2026):** sí, y la noche trae mecánica propia | Carmine |
| LC-03 | ¿El Brick sube un nivel por cada uno de las demás? | **Cerrada (23 dic 2026):** sí, aunque quede un 16 a 21 % por debajo | **Carmine (23 dic 2026)** |
| LC-04 | ¿Hasta qué nivel suben las nuevas en la ciudad? | **Reabierta (23 dic 2026)** al subir el brote 9: del 1 al 5, como en la tabla. Se pregunta en cada brote (regla 14). El 11, cerrado el 26 dic 2026: del 1 al 5, y el 5 solo en la escolta final. El 12, el 28 dic 2026: tropas del viaje del 10 al 13 y la escolta al 14. Del 13 en adelante, por rehacer | Carmine |
| LC-05 | ¿La familia de tropas es del sitio? | **Cerrada (23 dic 2026):** sí, desde el brote 10 | **Carmine (23 dic 2026)** |
| LC-06 | ¿El arma del brote 11 es el Tirachinas? | **Cerrada (23 dic 2026):** sí, sin presentación: se descubre en la mesa de investigación. Ahí se empiezan a elegir 5 cartas | **Carmine (23 dic 2026)** |
| LC-07 | ¿Los jefes humanos se ven fabricados? | **Cerrada (23 dic 2026):** sí | **Carmine (23 dic 2026)** |
| LC-08 | El hilo de la ciudad y el secreto de Boxer (H-15) | **Cerrada (23 dic 2026):** como en la tabla | **Carmine (23 dic 2026)** |
| LC-09 a LC-11 | La noche, el foco de Ada y el fuego que alumbra | **Cerradas (23 dic 2026):** como arriba, con el foco que se gira | **Carmine (23 dic 2026)** |
| LC-12 a LC-14 | El Tirachinas: que se encuentre, el nivel base y hasta dónde reemplaza | **Cerradas (23 dic 2026):** como arriba | **Carmine (23 dic 2026)** |
| LC-15 | ¿Una sexta carta desde el brote 16? | **Cerrada (23 dic 2026):** sí, con una investigación | **Carmine (23 dic 2026)** |
| SL-01 y SL-03 a SL-05 | Las voladoras, la antiaérea y el paraguas | **Cerradas (23 dic 2026):** como arriba | **Carmine (23 dic 2026)** |
| SL-02 | ¿Quién alcanza a las voladoras? | **Cerrada (23 dic 2026):** la antiaérea y un poder nuevo; la granada y la rueda, no | Carmine |
| SL-10 y SL-11 | Qué poder es, cuándo llega y si el Tirachinas les da | **Cerradas (23 dic 2026):** la traca de Ada. **Cambiadas el 28 dic 2026:** llega al vencer a Slammer, y el Tirachinas también les da | **Carmine (28 dic 2026)** |
| SL-06 a SL-09 | La derrota obligada | **Cerradas (23 dic 2026):** como arriba | **Carmine (23 dic 2026)** |
