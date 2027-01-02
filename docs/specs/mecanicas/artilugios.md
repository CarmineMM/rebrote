# Mecánicas: artilugios

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Los artilugios de Ada (T-062), la ballesta (T-064), sus mejoras del Taller de Ada (T-073), el Tirachinas (T-111) y los ingenios de Ada (T-081). Cómo se hacen en el código: ADR-0030; el Tirachinas, ADR-0033, y las mejoras, ADR-0031.

### Artilugios (T-064)
Decidido por Carmine el 13 dic 2026: lo que fabrica Ada no son plantas sino artilugios, de madera, cuerda, muelles y latón, sin un solo chip, para que la IA no los pueda tocar. Los presenta Ada en el aviso (T-062, IN-04) y los enseña Boxer en su tour.
- **Se montan** en una casilla vacía, con el mismo gesto que se siembra una disparadora (arrastrar la carta, o tocar carta y casilla). No se montan donde no se siembra: casilla ocupada, la de la estatua de Michelangelo o fuera del césped.
- **Su carta** va en la bandeja detrás de las plantas (BA-06), con un marco de madera y latón que la distingue.
- **Como lo sembrado:** tienen vida; los enemigos los muerden, les escupen, les recitan y los aplastan como a todo lo demás.
- **Más vida investigada (T-128, Carmine, 29 dic 2026):** la pasiva "Artilugios más resistentes" da 200 de vida más por nivel, hasta 1000 (una ballesta, de 300 a 1300). El Tirachinas suma esta y la de las plantas: hasta 2000 más, de 300 a 2300. El escudo del Tirachinas dobla su vida de siempre, no lo investigado. Regla en `src/game/core/sownHp.ts`.
- **No se fusionan ni suben de nivel en la partida.** Tampoco se infunden ni les toca el nivel base del vivero, salvo al Tirachinas (abajo). Soltar fuego, hielo o escudo encima de una ballesta no hace nada y no cobra; otra carta de artilugio encima, tampoco. Su panel y su ficha dicen el nivel de cada mejora del Taller de Ada (T-073, 0.31.6).
- **Se mejoran en el Taller de Ada** (T-073) con engranajes: cada artilugio trae sus mejoras, de 5 pasos, que el jugador ve como niveles del 1 al 6 (0.31.6). Las reglas del Taller, en `interfaz-y-progreso.md`.
- **Se desmontan** (BA-04) con las reglas de arrancar (T-046): desde que arrancar está desbloqueado, el botón "Desmontar" de su panel, con dos toques, devuelve la mitad de lo que costó, redondeado hacia abajo, esté como esté de vida.
- **Se recolocan** con el invento (BA-08), como una disparadora, y llegan con la vida llena en cualquier nivel del invento (0.30.15).
- **Viajan hacia atrás** como todo lo desbloqueado (regla 15): con su brote vencido, en los anteriores desde su ronda 1.

### La ballesta (T-064)
Decisiones BA-01 a BA-10 cerradas por Carmine el 13 dic 2026, con la recomendación. Llega en la ronda 1 del brote 6 (BA-10). Los valores están como PROVISIONAL en `CROSSBOW` (`src/game/config/balance/gadgets.ts`) y su precio en `COSTS.crossbow`.
- **Dispara un virote por su carril** cuando tiene delante un enemigo visible ya en el césped, como una disparadora: a los que ya la pasaron no les apunta, ni a los ocultos, ni a los que están en el aire o bajo tierra. A la estatua dormida, solo durante el ataque. Dispara por encima de lo propio (muros, disparadoras y bloques de hielo), como las balas.
- **El virote atraviesa (BA-01):** al primer enemigo que toca le hace su daño entero; a cada uno de los **3 siguientes** de la fila, **un tercio**. Después desaparece: el quinto no recibe nada. Cada enemigo recibe un golpe por virote, aunque haya dos en el mismo punto (cuentan los dos, uno tras otro). Si el primero muere, los de detrás reciben su tercio igual.
  - **Ocultos:** no les apunta, pero el virote que ya vuela les da, como una bala (LK-04).
  - **En el aire o bajo tierra** (el Skipper o Brain saltando, Creeper en pleno salto, Morris bajo tierra): no les da; sigue, y el siguiente se lleva el golpe que toque.
  - **Copias de los Copycat:** una que nace más adelante en su camino cuenta para la fila; las que nacen detrás de su punta, no.
- **Atraviesa la estatua de Michelangelo** (dormida o despierta): le da entera (si es la primera) y sigue a los de detrás con su tercio. Es lo único que no pierde el carril que ella tapa (MI-04). Lo mismo con el escudo de Melissa, cuando exista (T-065).
- **Cuenta como pieza que dispara** para lo que crece la estatua al vaciarse (BA-07): un 8 % más por cada disparadora y cada ballesta sembradas.

| Dato | Ballesta (BA-02) | Para comparar |
|---|---|---|
| Precio | 150; con el virote o la cuerda al máximo, más (abajo) | Disparadora 100, escudo 150 |
| Vida | 300 | Disparadora de nivel 1: 300 |
| Daño del virote | 50 al primero; 16,7 (un tercio) a cada uno de los 3 siguientes | Bala de nivel 1: 20; de nivel 5: 75,5 |
| Recarga | 4,5 s (0.45.2, Carmine, 30 dic 2026; antes, 4 s, y 2,4 s hasta T-070) | Disparadora: 1,4 s (1,23 s en el nivel 5) |
| Velocidad del virote | 9 casillas/s | Bala: 6 |
| Desmontarla | Devuelve 75 | |

Daño por segundo (desde 0.45.2): 11,1 contra uno solo (una disparadora de nivel 1 hace 14,3; de nivel 5, 61,2 desde 0.30.21) y 22,2 con la fila llena. Por moneda, contra uno solo vale menos que una disparadora de nivel 1; su ventaja es la fila (con dos en fila ya le gana a la de nivel 1, 14,8), con el tope de BA-01, y ni con la fila llena llega a una de nivel 5. Con 4 s hacía 12,5 y 25; antes de T-070, con 2,4 s, 20,8 y 41,7.

**En la simulación (T-064, 13 dic 2026, `npm run sim`):** los brotes 1 a 5 con el bot de referencia de cada uno, con y sin ballestas (una por carril). Las rondas casi no se acortan y los combates finales, algo: Brain de 47 a 41 s y Morris de 118 a 107 s. No es "tocha". Detalle en `../09-brote-6-melissa.md` ("La ballesta").

### Las mejoras de la ballesta (T-073)
Decisiones EN-03 a EN-09 cerradas por Carmine el 15 dic 2026. Los valores están como PROVISIONAL en `WORKSHOP` (`src/game/config/balance/workshop.ts`); lo que dan en la partida lo calcula `crossbowStats` (`src/game/core/gadgets.ts`).
- **Dos mejoras independientes,** que se compran por separado y en cualquier orden: **la cuerda**, que acorta la recarga, y **el virote**, que sube el daño al primero.

| Mejora | Sin mejorar | Paso 1 | Paso 2 | Paso 3 | Paso 4 | Paso 5 |
|---|---|---|---|---|---|---|
| Cuerda (recarga) | 4,5 s | 4,05 s | 3,6 s | 3,15 s | 2,59 s | 2,03 s |
| Virote (daño al primero) | 50 | 90 | 162 | 292 | 525 | 1470 |

- **Lo que sube el virote** (T-106, decidido por Carmine el 25 dic 2026): cada paso, un 80 % sobre el anterior, y el 5, un 180 %, en compuesto como las disparadoras (antes, un 45 % y un 90 %, hasta 420, desde 0.30.22; y 15 más por paso, hasta 125, al principio). La cadencia no cambia.
- **Precio de cada paso** (EN-05): 15, 30 y 50 engranajes los tres primeros, igual en las dos. Los dos últimos, 80 y 120 en la cuerda y 200 y 450 en el virote (0.37.6, Carmine, 26 dic 2026; antes, 80 y 120 también). 1040 todo el Taller.
- **Los de detrás** siguen llevándose un tercio del daño del virote (con el virote entero, 490), y sigue atravesando a 3. Tiene la misma vida.
- **Al máximo, montarla cuesta más** (0.37.8, Carmine, 26 dic 2026): con el virote en su último nivel, 100 monedas más (250), y con la cuerda en el suyo, 50 más (200); con las dos, 300. Los niveles de antes no la encarecen. Los números van en `WORKSHOP.setUpExtra` y el precio lo da `crossbowCost`; desmontarla devuelve la mitad de lo que costó. El Taller lo avisa en la chapa antes de comprar ese nivel ("pasará de 150 a 250 monedas") y Ada lo cuenta nada más comprarlo: esos virotes y esa cuerda son más caros.
- **Se copian a la partida al empezarla** (EN-09), también al rejugar brotes anteriores (regla 15). Con el Taller cerrado, la ballesta es la de siempre.
- **Se nota en la ballesta** (EN-07), en el tablero y en la foto de su ficha: la cuerda es más gruesa y pasa de crema a coral, trenzada desde el paso 2, y en el 5 es roja del todo, con remates de latón (0.37.8); la punta del virote crece, con aletas desde el paso 2, de latón a cobre (pasos 3 y 4) y a oro (5), con un lazo coral desde el 4 y un brillo en el 5. En el 5 el virote entero es dorado, con plumas de marfil, y al volar deja la estela de oro (0.37.8). Con las dos en el 5 cambia también de montura (0.45.1, Carmine, 30 dic 2026): pasa del trípode a la caja de herramientas, la c) de BA-09, con la misma cuerda roja y el mismo virote de oro, también los de repuesto de su cargador; con una sola al máximo, no. La carta de la ballesta y los dibujos del Taller toman los mismos colores. La cuerda se tensa durante toda la recarga, sea de 4,5 s o de 2,03 s.
- **Su panel y su ficha** dicen "Cuerda nivel 3 · Virote nivel 2" y los números de verdad (daño, lo que atraviesa y cadencia). Sin mejorar, las dos van en el nivel 1. Hasta 0.31.6 decían "Cuerda 2 de 5", que parecía que tuviera varias cuerdas o varios disparos (Carmine, 21 dic 2026).
- **La recarga** sube medio segundo desde 0.45.2 (Carmine, 30 dic 2026) y cada paso de la cuerda quita lo mismo que antes en proporción: 10, 20, 30, 42,5 y 55 % de la base.
- **Con todo comprado** hace 725,9 de daño por segundo contra un enemigo y 1452 con la fila llena (antes de 0.45.2, 816,7 y 1633): entre una disparadora de nivel 10 (447,3) y una de nivel 15 (3176). La simulación, en `../10-taller-y-refugio.md`.

### El Tirachinas (T-111)
La horquilla de Ada con la liana de Patty. Decisiones TI-01 a TI-05 cerradas por Carmine el 26 dic 2026; su aspecto es el de la rama clavada en la caja de herramientas (TI-05). Reglas en `src/game/core/slingshot.ts` y `pods.ts`; los valores, como PROVISIONAL en `SLINGSHOT` (`src/game/config/balance/gadgets.ts`). Diseño en `../17-tirachinas.md`. Se hace en la mesa de investigación desde que se vence a Sasser (T-113).
- **Lanza una vaina en arco** al primer enemigo de su carril que esté a 2 casillas o más, a la vista y en el césped. Pasa por encima de todo: del escudo del Brick, de la estatua y de lo propio.
- **Alcanza a lo que vuela (T-126, TI-10 y TI-11, Carmine, 2 ene 2027),** con el **40 %** de su daño (`SLINGSHOT.airShare`, PROVISIONAL), sea su blanco o esté en la zona, y sin quemarlo ni frenarlo: a Dropper, a Slammer mientras no está en el suelo y a sus copias. Apunta al primero de su carril, vaya por el suelo o volando, así que una voladora lo puede distraer. Si la que sigue cambia de carril, como Slammer, la vaina va detrás. A quien está a mitad de un salto, no.
- **No alcanza a lo que tiene pegado.** Lo que está a menos de 2 casillas no cuenta: salta al siguiente, y si no hay otro, espera con la liana floja. La distancia solo cuenta al apuntar.
- **La vaina sigue a su blanco** los 0,9 s que vuela. Si cae, salta, se entierra o se esconde antes, revienta donde estaba.
- **Revienta en una zona de su carril,** 0,9 casillas a cada lado: el blanco se lleva todo el daño y los demás, la mitad. A los otros carriles no les llega nada. Si perdió a su blanco, todo el daño va al más adelantado de los del suelo. Alcanza a los ocultos y a quien va a cubierto; no, a quien está a mitad de un salto o bajo tierra. A Brain no lo descubre.
- **A la estatua dormida y al escudo de Melissa,** solo si no hay nadie más en el carril y durante el ataque (TI-03).
- **Nace en el nivel base** de la partida y su daño crece con él como el de la disparadora. No sube de nivel.
- **Se infunde una vez** (TI-02) con la carta o arrastrando lo sembrado: 150 monedas con cualquier elemento; al arrastrar se paga lo que falta. **Fuego** y **hielo:** la vaina se abre en tres semillas y quema o frena a todos los de la zona, lo mismo que una disparadora de su nivel, entero y de una vez; el daño de la vaina no cambia. **Escudo:** el doble de vida y para lo que va a lo de detrás.
- **Se desmonta** por la mitad de lo gastado, con la infusión, y se recoloca. Le valen el impulso y A toda marcha, cuenta para lo que crece la estatua (BA-07) y Blaster lo duerme: infundirlo o recolocarlo lo despierta.

| Dato (TI-01) | Tirachinas | Para comparar |
|---|---|---|
| Precio | 250 (0.39.1, Carmine, 26 dic 2026; antes, 200) | Disparadora 100, ballesta 150 |
| Vida | 300; con escudo, 600 | Ballesta 300 |
| Daño de la vaina con nivel base 1 | 150 | Semilla 20, virote 50 |
| Recarga | 4 s (0.45.2, Carmine, 30 dic 2026; antes, 3,2 s) | Disparadora 1,4 s, ballesta 4,5 s |

**Hacerlo y mejorarlo (T-113, TI-06 a TI-09, Carmine, 26 dic 2026).** En su hoja de la mesa (`interfaz-y-progreso.md`): hacerlo cuesta 17.000 semillas y 425 engranajes (0.45.0, Carmine, 29 dic 2026; antes, 12.000 y 300). Hecho, su carta sale para elegir antes de cualquier brote, también al rejugar los de antes. Sus dos mejoras tienen seis niveles, se compran en cualquier orden y se copian a la partida al empezarla. Reglas en `src/game/core/slingshotUpgrades.ts`; precios, PROVISIONAL, en `RESEARCH.slingshot` y `SLINGSHOT_UPGRADES`.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Horquilla: daño con nivel base 1 | 150 | 172 | 195 | 225 | 255 | 300 |
| Precio, en engranajes (1700) | | 120 | 200 | 300 | 440 | 640 |
| Liana: recarga | 4 s | 3,63 s | 3,38 s | 3,13 s | 2,88 s | 2,5 s |
| Precio, en semillas (90.000) | | 6000 | 10.000 | 16.000 | 24.000 | 34.000 |

- **Se notan en la pieza:** la horquilla gana refuerzos de latón y la liana, vueltas, hojas y, al máximo, flores.
- **Tour** (`slingshot`): en la primera preparación en que se lleva, montarlo detrás de algo y ver desde dónde alcanza. Sin el aviso "¡YA LO TIENES!".
- **Sonido:** montarlo (`slingSetUp`), la liana que se tensa, una vez por recarga y bajo (`slingStretch`), soltarla (`slingRelease`) y la vaina que revienta (`podBurst`, más la semilla de su elemento). Desmontarlo y romperse, como la ballesta.
- **En la simulación:** `../17-tirachinas.md`.

### El paraguas (T-119)

De chapa, de Ada. Es una **montura** (ADR-0035): va encima de lo que dispara, sin gastar casilla ni elemento. Cuesta 75 monedas. Lo enseña el brote 12 en su ronda 3 (T-121), que aún está en preparación.

- **Cubrir:** se arrastra la carta sobre una disparadora, una dionea, una ballesta o un Tirachinas, en la preparación o en el ataque. Las que valen se marcan. Encima de otra cosa, o de un paraguas entero, la carta vuelve sin gastar.
- **Sobre uno gastado,** cuesta lo mismo y queda nuevo.
- **Para lo que cae de arriba,** y la pieza no recibe nada: las cargas de Dropper, la gota de Chernobyl (la casilla no se funde) y a los jefes que caen encima. No para mordiscos, escupitajos, versos ni disparos: para eso está el escudo.
- **Michelangelo y Melissa rebotan** y vuelven a la casilla de la que salieron. Si no venían de ninguna (ronda 1), caen en la más cercana sin paraguas de esa columna; con la columna entera cubierta, en la de al lado.
- **Tiene vida.** El golpe que lo rompe también lo para entero; el siguiente ya da a la pieza.

| Qué le cae | Vida que le quita |
|---|---|
| Carga de Dropper | La que le quitaría a la planta: 548 la de nivel 10, 1625 la de nivel 13 |
| Michelangelo, Melissa | 2950: lo rompen al segundo golpe en los niveles 1 a 3 |
| Creeper | 3500 |
| Gota de Chernobyl | 20.000: rompe el de cualquier nivel |

- **Cinco niveles, permanentes,** en el Taller de Ada: 3000, 4200, 5880, 8232 y 16.464 de vida. Subir cuesta 120, 200, 300 y 440 engranajes (1060 en total). Su chapa solo sale si el jugador tiene la carta. La partida lleva el nivel con que empezó.
- **"Artilugios más resistentes" (T-128)** le suma su vida: 200 por nivel, hasta 1000.
- **Va con su pieza.** Se recoloca con ella y sigue ahí si se infunde o sube de nivel. Al fusionar dos, queda el que tenga más vida. Si se arranca, se desmonta o la destruyen, se pierde sin devolver nada; el panel lo avisa.
- **Se ve lo que le queda sin números:** cinco varillas, y se rompe una por cada quinto de vida perdido. El panel y la ficha dicen el nivel y la vida.
- **Sonido:** abrirse (`umbrellaOpen`), parar (`umbrellaHit`) y romperse (`umbrellaBreak`).
- **Números PROVISIONALES,** en `balance/umbrella.ts`. La simulación está en `../19-piezas-del-aire.md`.

### Los ingenios de Ada (T-081)
Decisiones IG-01 (15 dic 2026) e IG-02 a IG-09 cerradas por Carmine el 17 dic 2026 con la recomendación. Reglas en `src/game/core/devices.ts`; los valores, como PROVISIONAL en `GEAR_WHEEL`, `CALTROPS` y `DEVICES` (`src/game/config/balance/devices.ts`). Diseño en `../10-taller-y-refugio.md` ("Parte 4").
- **Qué son (IG-03):** especiales de un uso de Ada, de madera, cuerda y metal, como los inventos de Patty pero suyos. No son artilugios: no se montan en una casilla. En el juego se dicen "ingenios" (*devices*).
- **Se fabrican en el Taller de Ada** con engranajes, una vez y para siempre, desde que se vence a Melissa (el Taller se abre entonces). Debajo de las mejoras de la ballesta, cada uno en su chapa: dibujo, nombre, qué hace, sus números y "Fabricar" con su precio; fabricado, sus niveles y "Mejorar". No se devuelven y dos clics seguidos no cobran dos veces. Recién fabricado va a lo que se lleva si cabe, como un invento.
- **Niveles (0.31.0, Carmine, 19 dic 2026; hasta entonces, sin niveles, IG-08):** del 1 al 5, los dos igual. Se fabrican en el 1 y se mejoran en el Taller con engranajes. Desde T-106 (Carmine, 25 dic 2026), el daño de cada nivel es un 80 % más que el del anterior y el del 5, un 180 % más, en compuesto como el virote (`DEVICES.damagePerLevel` y `damagePerMilestone`, `wheelDamage` y `caltropsDps`); antes, un 45 % del de nivel 1 y un 95 %, sumando. Lo que duran los abrojos sigue como en T-105: un 45 % de lo del nivel 1 por nivel y un 95 % en el 5, sumando (`durationPerLevel`, `caltropsDurationMs`, al segundo). Lo demás no cambia: siguen trayendo 1 carga por partida, con el mismo alcance. Los precios de cada nivel son PROVISIONAL: los de los pasos 2 a 5 de la ballesta, 280 engranajes cada ingenio. El Taller enseña los niveles en ruedecitas, lo que da el siguiente y "Mejorar"; en el nivel 5, "Al máximo".

| Nivel | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Rueda dentada, daño a cada enemigo | 675 | 1215 | 2187 | 3937 | 11.022 |
| Abrojos, daño por segundo | 40 | 72 | 130 | 233 | 653 |
| Abrojos, lo que duran | 65 s | 94 s | 124 s | 153 s | 215 s |
| Precio de subir a él, en engranajes | — | 30 | 50 | 80 | 120 |

- **Se llevan como los inventos (IG-04):** los huecos de siempre (2 y, con la mochila, 3 o 4, T-107), a elegir entre inventos e ingenios antes del brote; lo elegido se recuerda. Van en el mismo panel izquierdo, después de los inventos, y se lanzan igual (tocar y tocar, o arrastrar). Solo en el ataque, como la granada y el muro.
- **A quién no afectan (IG-05):** a lo que va por el aire (Creeper o Melissa en pleno salto, el Skipper y Brain saltando) ni bajo tierra (Morris). A los ocultos, sí (y les quita el sigilo como cualquier daño, salvo a Brain). A los jefes, como a todos (O-06).

| Dato en el nivel 1 (IG-06, IG-07) | Rueda dentada | Abrojos | Para comparar |
|---|---|---|---|
| Precio | 40 engranajes | 30 engranajes | Una mejora de la ballesta, de 15 a 120 |
| Daño | 675 a cada enemigo que cruza, una vez (T-105, decidido por Carmine el 24 dic 2026; antes, 375 desde 0.30.19 y 150) | 40 por segundo a quien los pisa | Granada: 600 en su alcance |
| Alcance | Su carril entero, a 4 casillas/s | Tres casillas de una columna | Muro de hielo: tres casillas, 45 s |
| Dura | Lo que tarda en cruzar (unos 2,5 s) | 65 s (T-105, decidido por Carmine el 24 dic 2026; antes, 45 s) | |

- **La rueda dentada (IG-01, IG-06):** se apunta a cualquier casilla y rueda por su carril. Ada la echa a rodar desde el camino de la izquierda; recorre el carril entero hacia la derecha y sale del jardín. A cada enemigo que cruza en el suelo le quita su daño, una vez, cuando su borde de delante pasa por el centro del enemigo. No frena, no empuja ni para a nadie, y pasa por encima de lo sembrado sin hacerle nada. Nunca sale sola: solo la lanza el jugador.
  - **La copia de un Copycat** que cae bajo la rueda nace detrás de ella: no se lleva otro golpe.
  - **La estatua de Michelangelo y el escudo de Melissa:** les da su golpe y sigue (al vaciarse, vuelven llenos y pagan como siempre).
  - **El Brick:** le da entera, como la granada: su escudo para las semillas, no la rueda.
- **Los abrojos (IG-02, IG-07):** se tiran como el muro de hielo, apuntando a una casilla: la suya y las de arriba y abajo (en el carril de arriba o el de abajo se meten dentro del tablero). Las tres tienen que estar libres de lo sembrado, del jefe que espera en el tablero, de otros abrojos y de la escoria de Chernobyl; los enemigos no estorban: caen a sus pies.
  - A cada enemigo cuyo centro está en una de sus casillas, en el suelo y despierto, le quitan 40 por segundo en el nivel 1, sin pararlo ni frenarlo: una tropa normal (0,25 casillas/s) se lleva unos 160 al cruzar; un Brick (0,08), unos 500, entero, porque su escudo va delante, no debajo.
  - Nadie los muerde ni se para delante. Mientras están, en sus casillas no se siembra, no se monta, no se recoloca ni cabe el muro de hielo.
  - Se gastan a los 65 s en el nivel 1 (hasta 215 s en el 5) y dejan la casilla libre. Si Chernobyl funde su casilla, se funden con ella.
  - Tienen ficha (doble clic): cuánto pinchan, cuándo se gastan y, al final, "¡Gastándose!". No tienen vida.
- **Viajan hacia atrás** (regla 15): fabricados, se llevan a cualquier brote, también a los de antes de Melissa.
- **Sonido:** echar a rodar la rueda (`wheelRoll`), cada golpe (`wheelHit`), tirar los abrojos (`caltropsDrop`) y cada enemigo que empieza a pisarlos (`caltropsStep`); fabricarlos en el Taller suena como mejorar (`buildCue`).
- **Tours:** uno por ingenio (`gearWheel` y `caltrops`), en la primera preparación en que se llevan, como los inventos: el carril o las tres casillas, el gesto y "Siguiente", porque en la preparación no se pueden usar.
- **En la simulación** (17 dic 2026, `npm run sim`, "los ingenios de Ada en los brotes 1 a 7"): el bot de referencia de cada brote, sin y con los dos (rueda al carril con 4 o más enemigos o al del jefe; abrojos delante de un Brick o de un grupo de 5), en el nivel 1. El 25 dic 2026 (0.36.0) ayudan un poco: Creeper, de 8 a 10 de 10; Elk Cloner, de 7 a 9; los demás, igual. Lo que hacen en el nivel 5 no lo mide la simulación. Si los abrojos resultan la respuesta a todo lo lento, se baja su daño por segundo.

### La traca de Ada (T-120)

El tercer ingenio, y el primero que alcanza a lo que vuela. Un farolillo de papel con petardos colgando (TK-06, Carmine, 31 dic 2026) que se enciende en una casilla, sube, revienta y cae en chispas. En inglés, *Firecracker string*. Hoy el jugador no la consigue: será el premio de vencer a Slammer (T-125). En desarrollo, `?traca=N` y `?poderes=traca:N`.

| Nivel | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Daño a cada enemigo (PROVISIONAL, TK-03) | 300 | 540 | 972 | 1750 | 4899 |
| Subir a ese nivel, en engranajes | Regalada | 30 | 50 | 80 | 120 |

- **Se lanza** desde el panel izquierdo, solo en el ataque, a cualquier casilla, también encima de algo sembrado: no lo toca ni ocupa su sitio. 1 carga por partida.
- **Alcanza 3 × 3** alrededor de la casilla, solo dentro del jardín: 4 casillas en una esquina.
- **A los 0,8 s revienta arriba** y da a lo que vuela y a quien está en pleno salto (TK-05). **A los 1,2 s caen las chispas** y dan a todo lo demás, también a ocultos y a jefes. A cada enemigo le da una vez.
- **Espanta a lo que vuela** (TK-02): lo que sigue vivo tras el golpe se va por arriba sin soltar lo que le quedaba, sin dar monedas ni quitar vidas. Lo que ya soltó, cae. La que muere por el daño sí da su moneda. Por eso sirve en el nivel 1 contra tropas de cualquier nivel.
- **No da** a quien está bajo tierra, entre puerta y puerta o tras una azotea (`isSheltered`) y no descubre a Brain, como los otros ingenios.
- **No se fabrica** (TK-04): Ada la regala hecha, en el nivel 1 (`giveDevice`). Su hoja sale en el Taller desde que es del jugador y ahí se mejora.
- **En el código:** `core/firecracker.ts` y `FIRECRACKER` (`balance/devices.ts`). Eventos `firecrackerBurst`, `firecrackerSparks` y `flewOff` con `scared`.
- **Sonido:** encenderla (`firecrackerLight`), el reventón (`firecrackerBurst`) y las chispas (`firecrackerSparks`).
- **En la simulación** no la usa ningún bot.
