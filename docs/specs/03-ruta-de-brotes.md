# Ruta de brotes

Lista de virus candidatos a jefe, ordenados de menos a más peligrosos, y preguntas abiertas de la historia. Solo nombres: las mecánicas de cada jefe se diseñan cuando le toque su brote.

## Cómo está ordenada

De menos a más daño, mezclando dos cosas: lo que le hizo a los equipos y lo que supuso para la gente. El orden es una propuesta y es discutible: no hay una medida única de "peligro". No es cronológico (Stuxnet es de 2010 y va casi al final).

## Lista amplia

| # | Virus | Año | Qué fue | Nombre del jefe |
|---|---|---|---|---|
| 1 | Creeper | 1971 | Gusano experimental que saltaba de máquina en máquina | Creeper, el Escurridizo |
| 2 | Elk Cloner | 1982 | Virus de disquete que mostraba un poema | Elk Cloner, el Poeta |
| 3 | Brain | 1986 | Primer virus de PC, en el sector de arranque | Brain, el Cerebro |
| 4 | Morris | 1988 | Gusano que saturó buena parte de la internet de su época | Morris, el Imparable |
| 5 | Michelangelo | 1992 | Virus dormido que se activaba un día concreto del año | Michelangelo, el Paciente |
| 6 | Melissa | 1999 | Virus de macro que se reenviaba solo por correo | Melissa, la Mensajera |
| 7 | CIH (Chernobyl) | 1998 | Borraba el disco y podía dejar la placa inservible | Chernobyl, el Fundidor |
| 8 | Code Red | 2001 | Gusano de servidores web | Code Red, la Marea Roja |
| 9 | Nimda | 2001 | Gusano que entraba por varias vías a la vez | Nimda, el de las Mil Puertas |
| 10 | Sasser | 2004 | Gusano que reiniciaba los equipos una y otra vez | Sasser, el Reinicio |
| 11 | Blaster | 2003 | Gusano que mandaba a todos sus equipos disparar contra el mismo sitio | Blaster, el Francotirador |
| 12 | SQL Slammer | 2003 | Gusano diminuto y rapidísimo | Slammer, el Relámpago |
| 13 | ILOVEYOU | 2000 | Gusano de correo disfrazado de carta de amor | Loveletter, la Rompecorazones |
| 14 | Sobig | 2003 | Gusano de correo masivo | Sobig, la Plaga |
| 15 | MyDoom | 2004 | Gusano de correo de propagación muy rápida | MyDoom, el Heraldo |
| 16 | Storm | 2007 | Troyano que montó una red enorme de equipos zombi | Storm, la Tormenta |
| 17 | Zeus | 2007 | Troyano bancario | Zeus, el Ladrón de Bóvedas |
| 18 | Conficker | 2008 | Gusano con millones de equipos infectados | Conficker, el Enjambre |
| 19 | CryptoLocker | 2013 | Ransomware: cifraba archivos y pedía rescate | CryptoLocker, el Carcelero |
| 20 | Mirai | 2016 | Red de cámaras y routers secuestrados | Mirai, el Titiritero |
| 21 | WannaCry | 2017 | Ransomware con propagación de gusano; afectó a hospitales | WannaCry, el Secuestrador |
| 22 | NotPetya | 2017 | Destructor de datos disfrazado de ransomware | NotPetya, el Arrasador |
| 23 | Stuxnet | 2010 | Arma digital que saboteó maquinaria industrial | Stuxnet, el Saboteador |
| 24 | Industroyer | 2016 | Ataque a una red eléctrica | Industroyer, el Apagaluces |
| 25 | Triton | 2017 | Ataque a los sistemas de seguridad de una planta industrial | Triton, el Silenciador |
| Final | La IA | | La que recrea todos los anteriores | Moira (decidido el 22 dic 2026) |

## Decisiones de la ruta (21 nov 2026)

- **El brote 15 (MyDoom) abre las disparadoras de nivel 20** (Carmine, 27 dic 2026): vencerlo permite investigarlas en la mesa. Ya está puesto por su número (`level20` en `RESEARCH`); al hacer el brote, comprobar que se abre.
- **Ruta larga.** Se usan los 25 jefes de la lista, 26 con el final. La ruta corta de 10 brotes queda descartada.
- **El orden de la lista es el orden de los brotes.** Blaster se queda en el puesto 11 (H-08 cerrada). El brote 2 es Elk Cloner.
- **El escudo no espera a Blaster.** Sale en el brote 2 para no dejar al jugador sin progreso, así que Elk Cloner necesita una mecánica que lo justifique (T-026: sus versos y su poema entero, que solo para un escudo).

## Primer tramo: la defensa del refugio

| Brote | Jefe | Estado | Qué aporta |
|---|---|---|---|
| 1 | Creeper, el Escurridizo | Hecho | Disparadora, fuego, hielo, infundir y fusionar (subir de nivel, hasta T-067) |
| 2 | Elk Cloner, el Poeta | Hecho (T-024 a T-026; `05-brote-2-elk-cloner.md`) | Subir de nivel (T-067) y escudo. Sus versos son ondas que cruzan el carril y solo un escudo las para; cada pocos versos, el poema entero por los cinco carriles |
| 3 | Brain, el Cerebro | Hecho (T-037 a T-039; `06-brote-3-brain.md`) | Infundir el escudo, que en el brote 2 solo se siembra como muro. Tropas ocultas, el Skipper que salta y un jefe que avanza oculto y a saltos: solo lo para un escudo |
| 4 | Morris, el Imparable | Hecho (T-041 y T-042, 0.16.0; falta su historia, T-043; `07-brote-4-morris.md`) | Nada nuevo para el jugador. Vuelven las tropas de los brotes 1 a 3 en masa y con otro color, la sobrecarga castiga el tablero lleno y el jefe no para de copiarse. Cierra la defensa: aquí se decide pasar al ataque |

Después de estos cuatro brotes, la historia pasa de la defensa al ataque y cambia el escenario (decidido el 21 nov 2026, ver `04-historia.md`). Por eso los cuatro tienen que dejar al jugador con todas las piezas básicas en la mano.

Los cuatro comparten la música de ronda y la del jefe (T-015, `MUSIC_STAGES`) y el escenario, el jardín del refugio. Desde T-054 (ADR-0028), la música y el escenario van por actos (`ACTS`, `src/game/core/acts.ts`): desde el brote 5, el viaje se juega afuera, en el campo abierto con la placa reconquistada, con su música de ronda, más heroica (T-055), y desde el brote 10, la ciudad, con la suya (T-097).

**Nivel de las plantas (T-035, decidido por Carmine el 22 nov 2026).** Durante los cuatro brotes de la defensa el tope de nivel de las disparadoras se queda en 5. Se decidió que en el brote 5, el primero del ataque, Patty contara que las plantas ya pueden llegar al nivel 10; el 9 dic 2026 Carmine lo dejó en suspenso: el tope sigue en 5, también en el brote 5, hasta que diga el nuevo máximo. Cuando lo diga, se pone `levelCap` en la ronda que toque y su presentador (`presenter`). **Desde T-083 (Carmine, 16 dic 2026)** el tope sube al 10 con una investigación, "Disparadoras hasta el nivel 10", en la mesa de investigación del Invernadero: 5000 semillas (3000 hasta 0.31.8), abierta al vencer a Melissa, y vale en todos los brotes (sustituye a B7-05, que lo subía al acabar el brote 8). El nivel de los enemigos de los brotes 3 en adelante se pregunta a Carmine antes de escribir sus tablas (en los brotes 1 y 2, como mucho el 9, y el 10 solo los aliados de los jefes).

Las ideas de los brotes 3 y 4 no están decididas: son un punto de partida para cuando les toque.

## Segundo tramo: el viaje

Desde el brote 5 el jugador está fuera del refugio (decidido el 9 dic 2026). El segundo acto tiene su propio escenario (la placa de circuito reconquistada por las plantas, T-054), su música de ronda más heroica (T-055) y su tramo en la ruta, al otro lado de la puerta del refugio (T-058).

| Brote | Jefe | Estado | Qué aporta |
|---|---|---|---|
| 5 | Michelangelo, el Paciente | Con su jefe desde T-056 (0.18.0): 600 monedas, 5 rondas con las tropas de los virus de arranque desde el nivel 2; el tope de nivel sigue en 5. El escenario (T-054), la música (T-055), la cinemática (T-057) y su tramo en la ruta (T-058) ya están (`08-brote-5-michelangelo.md`) | Una estatua que aparece en la ronda 1, duerme, lo resiste todo y, en cada cambio de ronda, avanza una casilla y cambia de carril aplastando lo que encuentra. Despierta al final de la última ronda |
| 6 | Melissa, la Mensajera | Con su jefe desde T-065 (0.21.0): se abre en la ruta al vencer a Michelangelo, y el aviso de beta sale ahora al vencerla a ella. Diseñado el 13 dic 2026 (T-062 a T-065, `09-brote-6-melissa.md`): 8 rondas, 700 monedas al empezar y la ballesta de Ada; el tope de nivel sigue en 5 hasta que Carmine decida B6-05 con la simulación | Antes del brote, al caer Michelangelo, llega Ada, la inventora, con el primer artilugio: la ballesta, cuyo virote atraviesa la fila de enemigos. El jefe espera tras su escudo desde la ronda 1, se acerca posándose en otro carril al azar cada ronda (y una columna en las rondas pares), tumbarla acaba la ronda (como Michelangelo desde T-061) y abre cada ataque con una corneta y una tropa por carril, despacio. La pelea final, a saltos por el tablero |
| 7 | Chernobyl, el Fundidor | Con su jefe desde T-080 (0.28.0): se abre en la ruta al vencer a Melissa, y el aviso de beta sale ahora al vencerlo a él. Diseñado el 15 dic 2026 (T-078 a T-080, `11-brote-7-chernobyl.md`): 8 rondas y 700 monedas al empezar, presentado por Ada; vuelven los tres Copycat y el Skipper, en Hierro, de nivel 4 y 5, y el tope de nivel sube al 10 con la investigación de T-083 | Llega el Brick, la primera tropa nueva desde el brote 3: muy lento, con escudo y muchísima vida, y las demás tropas se ponen a cubierto detrás de él (T-079). El jefe entra en la última ronda tras su guardia de Bricks y deja fundidas las casillas que pisa (T-080) |
| 8 | Code Red, la Marea Roja | En el juego desde T-089 (0.32.0; `12-brote-8-code-red.md`): 8 rondas y 700 monedas al empezar. Gusanos, acorazados y Bricks, en Granate, todos de nivel 5 (decidido), y la sobrecarga del brote 4, que aquí se llena con 14 | La inmunidad a la ralentización (T-088): el hielo no frena. El jefe se asoma en la ronda 4, acelera a sus tropas, más en las dos últimas, y pelea con la marea: con la baja duerme y el hielo vuelve a frenar |
| 9 | Nimda, el de las Mil Puertas | En el juego desde T-094 (0.33.0; `14-brote-9-nimda.md`): 8 rondas y 700 monedas al empezar, con sus puertas (T-093) y la llegada a la torre (T-096, 0.33.3). Las tropas de los brotes 1 a 7, por última vez, en Tinta negra, del nivel 5 al 8 y la escolta al 9 (decidido). Cierra el segundo acto | Nada nuevo para sembrar ni montar (decidido). Puertas que se abren en mitad del césped, cada ronda más cerca, y un jefe al que se vence cerrándole las cinco. Al caer, la cinemática de la torre vacía |

**Saldo inicial desde el brote 6 (decidido por Carmine el 13 dic 2026).** El brote 6 empieza con 700 monedas, cien más que los brotes 4 y 5, sin explicarlo en la historia: es para dar más margen al jugador. Primero fueron 1200; Carmine lo bajó a 700 al empezar T-063. Desde el brote 6, ningún brote empieza con menos de 700 (el 7 empieza también con 700, B7-03): es la regla de inicio desde aquí (`STARTING_BALANCE_FLOOR` en `src/game/config/balance/outbreaks.ts`, vigilada por un test).

## Tercer tramo y siguientes (decidido en lo grueso el 22 dic 2026)

| Tramo | Brotes | Escenario |
|---|---|---|
| La ciudad, el arco más largo | 10 a 19 | "La ciudad que se recupera", al amanecer (T-097, 0.33.8) |
| La tercera torre | 20 a 23 | Por decidir |
| El final | 24 y 25, los dos guardias, y Moira | Por diseñar |

Desde el brote 10 hay tropas nuevas; de las de antes solo vuelve el Brick, menos en el 12, donde vuelven también el gusano, el acorazado, el Copycat y el Skipper, copiados por Slammer (Carmine, 28 dic 2026). En el 12 llegan las voladoras y se pierde la primera vez, sí o sí. Desde el 19, los jefes son humanoides. El plan entero, con lo decidido y lo propuesto, en `13-la-ciudad-y-el-final.md`.

| Brote | Jefe | Estado | Qué aporta |
|---|---|---|---|
| 10 | Sasser, el Reinicio | En el juego desde T-101 (0.34.0; `15-brote-10-sasser.md`): 8 rondas (T-099, 0.33.7) y 700 monedas al empezar, presentado por Ada, con sus reinicios (T-100, 0.33.10) y su jefe, y la llegada a la ciudad (T-102, 0.34.2). El escenario, la música y el tramo de la ruta ya están (T-097, 0.33.8). Las tropas de la ciudad, con su color, del nivel 1 al 3, la escolta en el 4 y el Brick cuatro por encima (decidido) | La ciudad, las tropas nuevas y el reinicio: lo que cae mientras Sasser cuenta se levanta. Al vencerlo se destapa el Tirachinas en la mesa de investigación |
| 11 | Blaster, el Francotirador | En el juego desde T-110 (0.38.0; `16-brote-11-blaster.md`): 8 rondas (T-109, 0.37.5) y 700 monedas al empezar, presentado por Ada, con su tropa nueva, Spotter (T-108), su jefe, las fotos de la azotea (T-114, 0.39.3) y la cinemática del encargo (T-115, 0.40.1). Las tropas de la ciudad, del nivel 1 al 4, y la escolta final en el 5 (decidido). No baja al jardín: se asoma en el carril de la mejor planta y, si acierta, la duerme | Spotter, la que dispara de lejos, y las plantas dormidas. Al vencerlo, la cinemática "Mientras tanto..." |
| 12 | Slammer, el Relámpago | En el juego con su jefe desde T-123 (`18-brote-12-slammer.md`, T-116 a T-126), sin su derrota obligada (T-124) ni su historia (T-125). 5 rondas, porque se juega dos veces, y 2000 monedas al empezar más 200 que regala Boxer, presentado por Ada. La primera vez se pierde, sí o sí, en la ronda 3. Tropas del viaje y Brick del nivel 10 al 13, el Brick más rápido, y la escolta en el 14 (decidido) | Dropper, la primera que vuela; la antiaérea, el paraguas (la primera montura) y la traca de Ada (`19-piezas-del-aire.md`). Las piezas van puestas y con candado hasta vencerlo, y el Tirachinas no se puede llevar |

## Lo desbloqueado vale hacia atrás (norma, decidida el 22 nov 2026)

Lo que el jugador desbloqueó en un brote vencido lo puede usar al rejugar los brotes anteriores, desde su ronda 1 (ES-03, T-037). Así, al rejugar el brote 1 con el brote 2 vencido hay escudo, y al rejugar el brote 2 con el brote 3 vencido se puede infundir el escudo. Cada brote nuevo se diseña sabiendo que sus piezas llegarán también a los de antes: sus jefes y sus tropas tienen que portarse bien con ellas. Detalle en "Brotes (T-018)" de `01-mecanicas.md`.

## Reutilizar tropas (decidido el 22 nov 2026, cambiado el 23)

- **Brotes 1 a 3:** cada brote trae tropas propias, para que el jugador siempre note algo nuevo. Siguen el mismo guion: una base, una de distancia, un tanque y una especial.
- **Desde el brote 4:** se reutilizan tropas de brotes anteriores, con más nivel y un cambio de color (T-041). Conservan su nombre, para que la ficha no confunda. Un brote que reutiliza lo dice en su guion (`recruits`) y tiene su tinte (`VARIANT_TINTS`): ADR-0024. El brote 4 iba a traer las suyas, pero ya lleva mucha historia y Carmine prefirió no cargarlo más (23 nov 2026).
- **El brote 5** es donde se innova: es el primero del ataque.
- **Desde el brote 10** (decidido el 22 dic 2026): tropas nuevas, las de la ciudad, con las mismas reglas y otro aspecto. Su nivel 1 vale lo que el 5 de las de antes. Solo vuelve el Brick, de nivel 5. Propuesta visual en T-091.
- **El Minstrel** fue exclusivo del brote 2 hasta el brote 4, donde vuelve con todas las demás.
- **Si el virus no es un gusano, sus tropas tampoco lo son.** Brain y Elk Cloner son virus de sector de arranque: bichos propios.

Recomendación para los brotes que reutilicen: que cada uno junte tropas que nunca coincidieron (por ejemplo, Copycat con Skipper). Así el problema es nuevo aunque las piezas no lo sean.

## Lo que se guardaba para Blaster (brote 11)

Blaster iba a ser el brote 2. De aquel diseño, el 26 dic 2026 Carmine se quedó con el francotirador que apunta a la planta más valiosa y con las tropas que apuntan a la mejor de su carril. La cuenta atrás no: ya es de Sasser. El diseño de hoy, en `16-brote-11-blaster.md`.

## Avisos

- **Son 26 brotes.** A unos 15 minutos por brote son más de 6 horas de juego, y cada jefe necesita una mecánica propia para que no se sienta relleno. Conviene planificarlos por tramos de 4 o 5 y aceptar que algunos brotes sean más cortos que otros.
- **Familias.** Virus de arranque: 2, 3, 5, 7. Virus de macro: 6 (Melissa se mandaba por correo, como los gusanos de correo 13 a 15, pero no es un gusano). Gusanos: 1, 4, 8 a 15, 18. Troyanos: 16, 17. Ransomware: 19, 21, 22. Armas industriales: 23 a 25. Cada familia puede traer su mecánica de tropas y su escenario.
- **Lo que viene (ideas de Carmine del 15 dic 2026, sin diseño cerrado ni task).**
  - **Brote 7, Chernobyl** (diseñado el 15 dic 2026: `11-brote-7-chernobyl.md`, T-078 a T-080): llega una tropa nueva, la primera desde el brote 3, el Brick: muy lento, con escudo, con muchísima vida y poco daño, y las demás tropas se ponen a cubierto detrás de él; pensado para darle uso a la ballesta. El jefe entra en la última ronda, muy lento, tras su guardia de Bricks, y deja fundidas las casillas que pisa: ahí no se vuelve a sembrar en esa pelea.
  - **Brote 8, Code Red** (en el juego desde T-089: `12-brote-8-code-red.md`, T-087 a T-090): la sobrecarga otra vez y, como novedad, tropas inmunes a la ralentización. Lo que iba a pasar aquí, que Patty subiera el tope de nivel de 5 a 10, lo hace desde T-083 una investigación abierta al vencer a Melissa.
  - **El paraguas, del brote 9 al 12** (cambiado por Carmine el 22 dic 2026): el artilugio nuevo de Ada, que dura para siempre. Se inventa tras la derrota obligada ante Slammer, junto con una disparadora solo para las tropas voladoras. Para lo que cae de arriba: lo que sueltan las voladoras y la gota de metal de Chernobyl. **Es una montura** (decidido por Carmine el 15 dic 2026): un artilugio que se monta encima de una planta o de la ballesta, sin ocupar casilla ni el hueco del elemento. Carmine lo quiere también como escudo; propuesta: que pare lo que llega por el aire (lo de la catapulta y lo que escupen), y no los mordiscos, que son cosa del escudo de Patty. Así Ada tiene tres familias: piezas (la ballesta), monturas (el paraguas) e ingenios (la rueda y los abrojos). Diseño en `19-piezas-del-aire.md` (T-119): para lo que cae de arriba y aguanta 5 golpes; ni los mordiscos ni lo que escupen (PG-07, Carmine, 28 dic 2026).
  - **El Tirachinas, tras el brote 10** (cambiado por Carmine el 23 dic 2026): no tiene presentación, se descubre en la mesa de investigación, y es la pieza que en teoría reemplazará a la disparadora, con muchas mejoras. Hasta entonces: una híbrida de Ada y Patty (15 dic 2026), una horquilla con una liana elástica que lanza vainas en arco por encima de los escudos; se infunde, se mejora por pasos y ningún brote la exige. Lo que faltaba por resolver (que se encuentre, el nivel base y hasta dónde reemplaza) se cerró el 23 dic 2026. Diseño y simulación en `17-tirachinas.md` (T-111 a T-113). Alcanza también a lo que vuela (Carmine, 28 dic 2026; T-126).
  - **La noche** (Carmine, 23 dic 2026): en `13-la-ciudad-y-el-final.md`. El poder para tierra y aire es la traca de Ada: se gana al vencer a Slammer (`19-piezas-del-aire.md`).
  - **Elegir qué se lleva** (decidido): el jugador solo puede llevar 5 cartas. Sin el paraguas en el brote 9, siguen siendo 5 hasta el Tirachinas. Se empieza a elegir con el Tirachinas, que es la sexta (LC-06, T-112); desde el 12, con la antiaérea y el paraguas, son 8. Mientras no se vence a Slammer, en su brote esas dos van puestas y no se quitan, y el Tirachinas no se puede elegir (Carmine, 28 dic 2026).
  - **Los ingenios de Ada** (una rueda dentada que recorre un carril y unos abrojos en el suelo), pagados con engranajes y disponibles tras el brote 6: en `10-taller-y-refugio.md`, parte 4, y T-081.
- **El orden por peligro es discutible** en los puestos intermedios. Si al diseñar un brote conviene intercambiar dos vecinos, se intercambian.
- Son nombres de sucesos históricos. Antes de monetizar, revisar el uso de nombres y no usar logotipos ni material de nadie.

## Historia

La historia, los personajes y sus preguntas están en `04-historia.md`.

**Por qué el orden va de menos a más.** La IA está aprendiendo. Empieza recreando los virus más antiguos e inofensivos, que son los más fáciles de fabricar, y con cada brote se atreve con uno peor.
