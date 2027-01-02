# Mecánicas: enemigos

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Las tropas, su nivel, su fuerza, la sobrecarga (brotes 4 y 8) y la inmunidad a efectos (brote 8).

### Enemigos (T-007)
- **Gusano acorazado (desde la ronda 3, T-009):** muerde como el gusano, con cuatro veces su vida y más lento.
- **Gusano escupidor (desde la ronda 4, T-009):**
  - Se para a 2,6 casillas de lo primero sembrado que tiene delante en su carril (planta o mina) y le escupe cada cierto tiempo. Nunca se para antes de pisar el césped, así que las plantas siempre le pueden dar.
  - El escupitajo vuela por el carril y quita vida a lo primero sembrado que encuentra. Si su objetivo ya no está, sigue hasta lo siguiente o sale del tablero.
  - Se para fuera del radio de detección de una mina, así que la puede reventar sin que llegue a armarse. Una mina destruida así no explota.
  - Al destruir su objetivo vuelve a avanzar hasta tener otro a tiro.
  - Ralentizado, escupe más despacio en la misma proporción en que avanza más despacio.
- Los valores están como PROVISIONAL en `ENEMIES` de `balance.ts`.
- **Por dónde salen:** por el agujero de su carril, a la derecha. En el brote 9, algunas por las puertas que se abren en el césped (T-093, `brotes-y-rondas.md`): nacen en el centro de esa casilla y desde ahí son como las demás.

### Tropas del brote 2 (T-025)
Decisiones F-01 a F-06 cerradas el 22 nov 2026 con la recomendación. Los valores están como PROVISIONAL en `ENEMIES`, `CLONE` y `VERSE` de `balance.ts`.
- **Copycat (F-01):** el brote 2 tiene su tropa normal, la que dispara y la acorazada: el Copycat, el Copycat escupidor y el Copycat acorazado. Hacen lo mismo y con los mismos números que su pareja del brote 1, pero se ven distintos (aguamarina, o amarillo el escupidor, con un disquete a la espalda; el acorazado, con casco y placas de disquete) y **al caer dejan una copia**, como Elk Cloner se copiaba a cada disquete.
  - **La copia** sale donde cayó el Copycat, de su mismo tipo y paso, y ataca igual (muerde o escupe). Es más pequeña (62 %): su hocico va más atrás, así que le dan un poco más tarde, y muerde desde más cerca, con la boca donde la pondría su tipo. Tiene el 30 % de la vida y el 50 % del daño de su tipo y nivel, da 5 monedas y no deja otra copia. No hereda la quemadura ni el frío. Si se cuela, resta una vida como cualquier otro.
  - **Su nivel:** el del Copycat que la deja, salvo en las rondas 1 a 6 del brote 2 (Carmine, 18 dic 2026), que lo sacan al azar de su propia tabla (`copyLevels`, `ENEMY_LEVELS.copyTables`), sin mirar el de su Copycat: puede salir con más nivel que él. En la ronda 7 y en los demás brotes se hereda.
    - Ronda 1: del 1 al 2 (88 y 12 %).
    - Rondas 2 y 3: del 1 al 3 (32, 57 y 11 %).
    - Ronda 4: del 1 al 3, más altos (5, 40 y 55 %).
    - Rondas 5 y 6: del 2 al 4 (20, 48 y 32 %).
  - Una explosión de mina que tumba a varios Copycat solo deja dos copias, las de los primeros que alcanza.
  - Si cae el jefe, caen todos y no sale ninguna copia.
- **Minstrel (F-02 a F-06):** la tropa nueva. Se para a 3,5 casillas de lo primero sembrado que tiene delante en su carril (nunca antes de pisar el césped, así que las disparadoras de su carril siempre le pueden dar) y recita.
  - **Aviso (F-04):** antes de cada verso se hincha tomando aire durante 0,9 s. El primero llega 1,8 s después de pararse y luego uno cada 3,6 s.
  - **El verso (F-02)** es una onda que nace en él y recorre el carril hacia la izquierda por encima de las plantas, a 2,5 casillas por segundo. Quita 21 (con su nivel y la fuerza de todos; 15 hasta T-035) a cada cosa sembrada que cruza, de delante atrás, una vez a cada una: disparadoras, minas (F-06; una mina destruida así no explota) y muros. Una planta que muere o se fusiona a su paso no la para.
  - **El escudo la para (F-05):** el primer muro o disparadora con escudo que encuentra recibe el daño y la onda se acaba ahí; lo de detrás no sufre nada (`waveReach`, T-024).
  - Sin nada sembrado delante en su carril no ataca: avanza y, si cruza el borde, resta una vida. No muerde nunca.
  - Dos Minstrel en el mismo carril sueltan cada uno su onda: cada una hace su daño por separado. Ralentizado, tarda más entre versos y en tomar aire, en la misma proporción en que avanza más despacio.

### Tropas del brote 3 (T-038)
Decisiones LK-02 a LK-09 cerradas por Carmine el 22 nov 2026 con la recomendación; LK-01 (qué bicho son), en la galería `/proposals/bichos.html`: el camaleón y el saltamontes. Brain es un virus de sector de arranque, no un gusano: sus tropas son bichos. Los valores están como PROVISIONAL en `ENEMIES`, `STEALTH` y `HOP` de `balance.ts`. Diseño del brote en `06-brote-3-brain.md`.
- **Lurker, Lurker escupidor y Lurker acorazado:** muerden, escupen y aguantan como el gusano, el escupidor y el acorazado del brote 1, con un 25 % menos de vida (75, 105 y 300 de base: con la del brote 1, la simulación no pasaba de la ronda 1, LK-09). Dan su misma moneda. Son camaleones regordetes, naranjas con manchas de píxel turquesa, cresta, cola enroscada y un ojo de torreta; el escupidor, con los colores al revés (turquesa con manchas naranjas) y boca de piñón; el acorazado, con casco y placas de un mapa de sectores de disco, alguno rojo y tachado (Brain marcaba sectores como defectuosos para esconderse en ellos).
- **Oculto (el rasgo del brote):** llegan ocultos. Una disparadora no dispara por un oculto: no le apunta. No es invulnerable: una bala que ya va por el carril le da si lo toca (LK-04), una mina lo detecta y estalla igual y la granada le alcanza.
  - **Se descubre** cuando tiene algo sembrado delante en su carril a 4 casillas o menos (de centro a centro; lo que ya dejó atrás no cuenta), y también al recibir daño o mientras va frenado o quemado (LK-03). Sigue descubierto 3 s después de lo último que lo descubrió y, si para entonces está lejos de lo sembrado, vuelve a ocultarse. Sembrar algo a menos de 4 casillas delante de un oculto lo descubre al instante.
  - Morder y escupir pasan siempre a menos de 4 casillas: el escupidor se para a 2,6, así que siempre se le ve antes de que ataque. En un carril sin nada sembrado cruza oculto hasta la salida.
  - **Se ve (LK-02):** una silueta morada que tiembla, con el ojo encendido en verde: el jugador siempre lo ve; las plantas no. Al descubrirse destella en verde y recupera sus colores. La ficha dice si está oculto.
- **Skipper:** un saltamontes rosa con alas plegadas y unos muslos enormes. Avanza a saltos por encima de plantas y minas sin tocarlas ni pararse: salta 2 casillas, descansa 1 s en tierra (en el último tercio se agacha: el aviso) y vuela unos 0,5 s (LK-05). De media, 1,33 casillas por segundo: sin escudo, cruza el jardín en unos 7 s. No llega oculto. 65 de vida (unos dos tercios de lo que tenía el Lurker) y 20 monedas (LK-08).
  - **En el aire** no le dan las balas ni las minas, y las plantas no le apuntan. **En tierra** es un enemigo más: le disparan y, si cae cerca de una mina, la arma (LK-06), aunque suele haber saltado antes de que explote.
  - **Solo lo para un escudo:** si hay uno en su camino (muro, disparadora con escudo o el muro de hielo) cae delante, a su alcance, y lo muerde como un gusano (`hopLanding`, T-024). Nunca cae encima ni detrás. Si se siembra el escudo mientras vuela, también lo para. Dos Skippers frente al mismo escudo lo muerden los dos. Si el escudo cae, descansa, se agacha y sigue saltando (LK-07). No muerde nada que no sea escudo.
  - **El hielo** le alarga el descanso, en la misma proporción en que frena a los demás; el vuelo no. Acelerado (rondas antes del jefe), descansa menos y vuela más rápido.
  - Al cruzar el borde izquierdo quita una vida, como cualquiera.
- **Nivel:** la misma banda que el brote 2: ninguna pasa del 9; solo la escolta del jefe lleva el 10.

### El Brick y la columna (T-079)
Decisiones BK-01 y BK-03 a BK-06 cerradas por Carmine el 16 dic 2026 con la recomendación; BK-02 (su aspecto), en la galería `/proposals/bichos.html`. La tropa nueva del brote 7, la primera desde el brote 3. Los valores están como PROVISIONAL en `ENEMIES.brick`, `BRICK` y `COVER` de `balance.ts`; las reglas, en `src/game/core/cover.ts`. Diseño del brote en `11-brote-7-chernobyl.md`.
- **El Brick (BK-01):** un bicho lentísimo que camina detrás de una plancha de hierro. 1000 de vida, 0,08 casillas/s (unos 2 minutos en cruzar el jardín), 20 de mordisco por segundo y 40 monedas, en el nivel 1. En el brote 7 sale siempre en el nivel 4 (3868 de vida). Muerde lo sembrado como un gusano. No se oculta, no salta y no deja copia (BK-06).
- **Su escudo (BK-05):** va delante, así que las semillas, que siempre le llegan de frente, le quitan la mitad de su daño (`BRICK.seedShare`). Lo que deja la semilla le llega entero: la de fuego lo quema y la de hielo lo frena como a cualquiera (en el brote 8, el hielo no: es inmune, T-088). El virote, la quemadura, las minas, la granada y el muro de hielo no miran el escudo. El escudo no se rompe ni se le quita.
- **Ponerse a cubierto (BK-03):** toda tropa que camina y alcanza a un Brick en su carril se queda detrás, pegada a él y a su paso, sin adelantarlo: la columna. Caben varias en fila, cada una detrás de la anterior, y otro Brick que lo alcance se queda detrás del primero. Las copias de los Copycat también, y la que nace donde cayó una que iba a cubierto ya nace en la fila. No se ponen a cubierto el Skipper, que le salta por encima, ni los jefes. La que aún no lo ha alcanzado va a su paso; la que va frenada por el hielo se queda atrás y lo alcanza luego.
- **Lo primero es el escudo:** mientras el Brick va delante, las semillas le dan a él. El virote le da entero y un tercio a cada una de las 3 siguientes, como a cualquier fila.
- **Con el Brick mordiendo (BK-04):** las de detrás se paran también, a cubierto; ninguna lo adelanta. El escupidor que va en la fila escupe por encima del escudo si tiene a tiro lo sembrado.
- **Cuando cae el Brick,** las que iban a cubierto siguen a su paso de siempre, ya sin fila.
- **No se guarda:** quién va a cubierto se sabe cada paso por dónde está cada tropa, así que la partida guardada no cambia. Sin Bricks no cambia nada: los brotes 1 a 6 dan lo mismo en `npm run sim`.
- **Se ve y se oye:** pisa pesado, con su golpe sordo y una nube de tierra, y la plancha se abolla en dos pasos con la vida (a dos tercios y a un tercio). La semilla que da en el escudo rebota hacia atrás con una chispa, un "½" que sube y un sonido de chapa; al caer, el escudo se va de bruces contra el suelo con estruendo. La tropa a cubierto va agachada detrás, y su ficha lo dice ("A cubierto tras un Brick"). La ficha del Brick cuenta su escudo, la columna y con qué se le responde: la ballesta, el fuego, las minas o la granada.

### Tropas reutilizadas (T-041)
Decisiones MT-01 a MT-05 cerradas el 23 nov 2026 con la recomendación. Desde el brote 4 los brotes reutilizan las tropas de los anteriores en vez de traer las suyas (`03-ruta-de-brotes.md`). Cómo se hace: ADR-0024.
- **Reclutar:** un brote que recluta saca en su guion tropas de los brotes anteriores. Vuelven con su nombre, sus reglas y sus valores base (MT-03): el Copycat deja su copia, el Lurker llega oculto, el Skipper salta y el Minstrel recita (MT-04). Lo que cambia es el nivel con que salen, que es cosa del guion, y su color.
- **Brote de origen:** cada tropa es del primer brote cuyo guion la saca. En su brote de origen se ve como siempre, también al rejugarlo con brotes posteriores vencidos.
- **Variante de color (MT-01):** un tinte por brote, igual para todas las tropas que recluta, para que se lean como "las tropas de Morris". Se tiñe el dibujo de la tropa; la medallita, el aura de nivel, las llamas del quemado, la escarcha del frenado y las rayas del acelerado se ven igual (MT-05). Oculta, la silueta es la de siempre. La copia de un Copycat de variante sale con la misma variante.
- **Ficha (MT-02):** el nombre no cambia ("Gusano") y una pastilla dice quién la reclutó: "Reclutado por Morris".
- El color no dice nada importante: las reglas son las mismas y la ficha lo aclara, así que quien no distingue bien los colores no pierde nada.
- El brote 4 recluta las once tropas de los brotes 1 a 3, también el Minstrel. Su tinte, a elegir en `/proposals/variantes.html`: el juego usa Sombra (cada tropa conserva su color, más hondo y oscuro) mientras Carmine no elija otro.
- El brote 7 (T-078) recluta los tres Copycat y el Skipper (B7-01), sin el Minstrel ni los Lurker. Su tinte es Hierro (B7-02, elegido por Carmine el 16 dic 2026): acero gris azulado con planchas y remaches, de la misma chapa que el escudo del Brick (T-079).
- El brote 8 (T-087) recluta el gusano, el acorazado y el Brick, nada más. Su tinte es Granate (CR-04, decidido por Carmine el 23 dic 2026): granate vino con crestas claras, como espuma. Es la primera vez que vuelve el Brick, y su plancha también se tiñe.
- El brote 9 (T-092) recluta las doce tropas de los brotes 1 a 7: es su despedida, porque en el 10 empiezan las de la ciudad. Su tinte es Tinta negra (NI-04, elegido por Carmine el 23 dic 2026): tinta de imprenta, casi negra y con brillo morado.
- El brote 12 (T-121) recluta el gusano, el acorazado, el Copycat, el Skipper y el Brick (SM-02): Slammer las ha copiado. Su tinte es Papel carbón (SM-10, elegido por Carmine el 31 dic 2026): azul de calco, con una orilla clara arriba a la izquierda de cada pieza. Dropper, que es de este brote, sale con sus colores.

### Tropas de la ciudad (T-098)
Decisiones CT-01 a CT-03 cerradas por Carmine el 23 dic 2026; su aspecto y sus nombres, en T-091. Son para el brote 10 y los siguientes (`../13-la-ciudad-y-el-final.md`): salen desde el brote 10 (T-099), con su color, sin tinte (SS-05). Los valores están como PROVISIONAL en `ENEMIES` de `balance.ts`.
- **Su nivel 1 vale lo que el 5 de las de antes,** con números redondos en su propia base, sin multiplicador escondido: la ficha enseña lo que hay. Suben de nivel con la misma curva que las demás.

| Tropa | Se juega como | Vida base | Daño base | Con la fuerza de todos |
|---|---|---|---|---|
| Capper, hormiga con una chapa de botella | Gusano | 530 | 265 | 583 y 291,5 |
| Lid, escarabajo con una tapa de alcantarilla | Gusano acorazado | 2120 | 265 | 2332 y 291,5 |
| Sprayer, araña con un surtidor de gasolina | Gusano escupidor, a 2,6 casillas | 740 | 130 | 814 y 143 |

- **Lo demás, igual que su equivalente:** velocidad, ritmo, alcance y monedas. También se ponen a cubierto detrás de un Brick y todo les hace efecto: fuego, hielo, minas, granada, muro de hielo, rueda, abrojos y ballesta.
- **La tapa de Lid no es un escudo:** la lleva a la espalda, así que las semillas le hacen el daño entero. Se abolla al perder vida.
- **Se ve y se oye:** el chorro del Sprayer sale de la boca de su manguera, y al caer cada una pierde lo suyo (la chapa, la tapa, el surtidor). Las tres tienen sonidos propios.

### Spotter, la que dispara de lejos (T-108)
Decisiones SP-01 a SP-03 cerradas por Carmine el 26 dic 2026; su aspecto (una mantis con una farola) y su nombre, en T-091. Es la cuarta tropa de la ciudad y enseña la regla del brote 11: **si ves la línea de luz, pon un escudo delante.** Sale desde la ronda 2 del brote 11 (T-109). Sus números están como PROVISIONAL en `ENEMIES` (`CITY.spotter`).

| Vida base | Daño base | Con la fuerza de todos | Velocidad | Se para a | Apunta | Dispara cada | Monedas |
|---|---|---|---|---|---|---|---|
| 620 | 130 | 682 y 143 | 0,25 casillas/s | 5,6 casillas | 2 s | 5,5 s | 25 |

- **Se para** en cuanto pisa el césped y tiene algo sembrado a su distancia, y empieza a apuntar. Con un muro en la columna 5, eso es casi en el borde derecho. Si se queda sin nada a esa distancia, sigue andando.
- **A quién apunta (SP-01):** a lo que más daño hace por segundo de su carril, esté a la distancia que esté. Es la misma cuenta que la ficha: el nivel, los cañones y el elemento de la disparadora, y las mejoras de la ballesta. No cuentan los impulsos de un rato (recolocar, A toda marcha). Si empatan, a lo más adelantado; si nada dispara, a lo primero sembrado, también una mina, que destruye sin que explote.
- **Dispara a la casilla, no a la planta:** el blanco no cambia mientras apunta. Si al disparar está vacía (se fusionó, se recolocó o se arrancó), falla.
- **El disparo es de luz:** llega al momento y pasa por encima de lo que haya en medio. Lo para el primer escudo, que se lleva el daño: un muro, un bloque del muro de hielo o una disparadora con escudo. La estatua de Michelangelo y el escudo de Melissa no lo paran.
- **Lo que apunta, lo dispara,** aunque su carril se quede vacío. Si cae antes, no hay disparo. El hielo le alarga lo que tarda en apuntar.
- **Lo demás, como todas:** la misma curva de nivel, a cubierto detrás de un Brick, y todo le hace efecto.
- **Se ve y se oye:** una línea fina de luz va de su farola a la casilla, con una mirilla en el suelo y un aro que se cierra; no parpadea. Si un escudo la tapa, la línea acaba en él antes del disparo. Al apuntar suena un tono que sube.
- **Dónde está:** la regla, en `src/game/core/snipe.ts`; el blanco va en la partida (`Enemy.aim`, `SAVE_VERSION` 42), así que cargar a mitad de apuntar sigue donde estaba.

### Dropper, la primera que vuela (T-117)
Decisiones DR-01 a DR-04 cerradas por Carmine (DR-01, el 23 dic 2026; las demás, el 29 dic 2026). Es una libélula que carga con un saco de tres tuercas. No quiere cruzar el jardín: quiere romper lo que dispara. Sale en el brote 12 (T-121). Sus números están como PROVISIONAL en `ENEMIES.dropper`; la carga subió de 9 a 15 el 31 dic 2026 (Carmine), porque con 9 el brote 12 se pasaba sin dionea (`../18-brote-12-slammer.md`, "Simulación con las piezas de verdad").

| Vida base | Daño base por carga | Con la fuerza de todos | Velocidad | Cargas | Tarda en caer | Monedas |
|---|---|---|---|---|---|---|
| 150 | 15 | 165 y 16,5 | 0,7 casillas/s | 3 | 1,2 s | 25 |

- **Volar no es saltar.** Quien salta (Creeper, Brain, Skipper, Melissa) está arriba un momento y cae (`isAirborne`). Quien vuela vive arriba (`flies`). Son dos reglas; lo que tienen en común es que están fuera de alcance (`isOutOfReach`).
- **Solo la alcanzan la dionea (T-118, `plantas.md`), el Tirachinas, con el 40 % de su daño (T-126), y la traca de Ada (T-120, `artilugios.md`).** Si la traca no la tumba, la espanta: se va por arriba con lo que le quedaba por soltar, sin dar monedas ni quitar vidas. Derribada, gira, suelta sus tuercas por el suelo y deja su moneda. Nada más le da: ni semillas, ni virotes, ni la quemadura, ni el hielo, ni las minas, ni la granada, ni la rueda, ni los abrojos. Las disparadoras no le apuntan y lo que va a otro le pasa por debajo.
- **Nada la para:** ni muros, ni puertas, ni el muro de hielo, que tampoco la empuja. No se pone a cubierto detrás de un Brick ni da cobertura.
- **Suelta una carga** al pasar por el centro de una casilla con algo que dispara (disparadora, ballesta o Tirachinas): una por casilla y tres como mucho. Sobre minas, muros, dioneas y casillas vacías no suelta nada.
- **La carga cae en la casilla, no en la planta.** Si al llegar no hay nada (se recolocó, se arrancó o se fusionó), falla. Si hay otra cosa sembrada, le da a esa; una mina destruida así no explota. Dos cargas en la misma casilla caen las dos. La que ya va por el aire cae aunque la ronda acabe.
- **Se va sola,** por arriba, al soltar la tercera o al llegar al final. No quita vidas, no da monedas y deja de contar para la ronda: así la ronda nunca espera a alguien a quien nada derriba.
- **Cuentas:** ocupa sitio en el tope de 60 enemigos, y la sobrecarga la acelera, pero no llena su barra, porque no pisa el césped.
- **Nivel:** la misma curva que todas. En el 10, 5476 de vida y 548 por carga: tumba de una a una disparadora de un cañón del 10 (469), y una de tres cañones con la vida llena (1406) aguanta dos. En el 13, 1625 por carga: tumba también a la de tres cañones.
- **Se ve y se oye:** vuela por encima de las plantas con su sombra en el suelo de su carril, y se ve cuántas tuercas le quedan. Mientras una cae, su casilla lleva una sombra que crece y un aro de cinta de obra que se cierra, y suena un silbido que baja.
- **Dónde está:** la regla, en `src/game/core/flyers.ts`, y lo que está fuera de alcance, en `reach.ts`. Las cargas que le quedan van en `Enemy.load` y las que caen, en `MatchState.payloads` (`SAVE_VERSION` 46).

### Nivel de los enemigos (T-009; curva de T-035; escala de 0.31.5)
Decidido el 20 nov 2026 (P-04 y P-05); la curva, por Carmine el 22 nov 2026 (T-035); la escala, por Carmine el 21 dic 2026.
- Cada enemigo sale con un nivel, que multiplica su vida y su daño (mordisco, escupitajo o verso). La velocidad y la cadencia no cambian. Encima va la fuerza de T-010 (abajo).
- **La escala (0.31.5): un nivel vale dos de los de antes.** El nivel 5 tiene la fuerza que tenía el 10; el 10 tendrá la del 20. El nivel 1 no cambia. Así el nivel de los enemigos se lee al lado del de las plantas, que en los brotes 1 a 6 llegan al 5, sin cambiar la dificultad.

  | Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 |
  |---|---|---|---|---|---|---|---|---|
  | Nivel de antes con la misma fuerza | 1 | 4 | 6 | 8 | 10 | 12 | 16 | 20 |
  | Vida y daño, sin la fuerza de T-010 | ×1 | ×1,66 | ×2,50 | ×3,52 | ×5,29 | ×7,43 | ×15,7 | ×33,2 |

- **Cómo se calcula:** la curva sigue siendo compuesta y por pasos, un 18,5 % en cada paso y un 27 % en los que tienen premio (5, 10...). Cada nivel desde el 2 vale dos pasos (`ENEMY_LEVELS.stepsPerLevel`).
- **El mismo número no es la misma fuerza.** Una disparadora de nivel 5 hace unas 4,3 veces el daño por segundo de una de nivel 1 (con la curva de 0.30.21), y un enemigo de nivel 5 tiene 5,3 veces la vida. En el nivel 10 casi se igualan: 31 veces frente a 33.
- **Nivel máximo:** en los brotes 1 a 7 ninguna tropa pasa del 5. En los brotes 2 a 7, las escoltas de los jefes llevan el 5; en el brote 1, también. Para los brotes siguientes, el nivel de los enemigos se pregunta a Carmine antes de escribir sus tablas.
- **Brote 1 (T-082, B6-03):** ninguna tropa al azar pasa del nivel 3 (`troopLevelCap` del brote); las copias de Creeper, tampoco (2 o 3).
- El nivel sale al azar con los pesos de su ronda. Cada tabla da la misma fuerza media que tenía con los niveles de antes (entre paréntesis), con menos de un 1 % de diferencia; un test lo comprueba:
  - Ronda 1 del brote 1: siempre nivel 1.
  - `early`: 1 o 2 (69 y 31 %; antes, del 1 al 4). Rondas 2 y 3 del brote 1, 1 del brote 2, y 1 y 2 de los brotes 3 y 4.
  - `mid`: del 1 al 4 (26, 48, 23 y 3 %; antes, del 1 al 7). Rondas 2 y 3 del brote 2, 3 y 4 del brote 3, y 3 a 5 del brote 4.
  - `late`: del 1 al 5 (2, 21, 40, 33 y 4 %; antes, del 3 al 9). Ronda 4 del brote 2, 5 del brote 3, y 6 y 7 del brote 4.
  - `high`: del 2 al 5 (6, 37, 50 y 7 %; antes, del 5 al 9). Las últimas rondas de los brotes 2 a 6 (también los gusanos que suelta Morris).
  - `firstMid` y `firstLate` (T-082): solo el brote 1. `firstMid`, del 1 al 3 (30, 59 y 11 %; antes, del 1 al 5), en la ronda 4; `firstLate`, del 1 al 3 (17, 67 y 16 %; antes, del 2 al 5), en la 5 y la 6.
- **Brote 5 (T-056, MI-11) y rondas 1 a 4 del 6:** ninguna tropa baja del nivel 2 y, de ahí, sube ronda a ronda: `from2to3` (60 y 40 %; antes, del 4 al 6) en la ronda 1 del brote 5, `from2to4` (38, 54 y 8 %; antes, del 4 al 7) en la 2, y `from2to4Strong` (21, 50 y 29 %; antes, del 4 al 8) en la 3; luego, `high`. El brote 6 usa `from2to4` en las rondas 1 y 2 y `from2to4Strong` en la 3 y la 4.
- **Brote 7 (Carmine, 16 y 21 dic 2026):** todas las tropas son de nivel 4 o 5 (`from4to5`, 66 y 34 %), la fuerza que tenían del 8 al 10. El Brick, siempre el 4. La escolta de Chernobyl, el 5. Entre 0.30.20 (19 dic) y 0.31.5 llevó los niveles del brote 6; Carmine eligió volver a subirlo con las dos medidas delante (`../11-brote-7-chernobyl.md`, "Simulación (0.31.5)").
- **Brote 8 (Carmine, 22 dic 2026):** todas las tropas son de nivel 5 desde la ronda 1, con el nivel fijo en cada grupo del guion, sin tabla.
- **Brote 9 (NI-03, Carmine, 23 dic 2026):** del 5 al 8, subiendo a lo largo del brote, y la escolta del jefe, el 9, con dos Bricks del 8 (27 dic 2026). Pesos por ronda: 1 y 2, todas del 5; 3, dos del 5 por cada 6; 4, mitad 5 y mitad 6; 5, dos del 5 y dos del 6 por cada 7; 6, dos del 6 por cada 5 y cada 7; 7, dos del 5 y dos del 6 por cada 7 y cada 8. Las tablas van en su guion (`nimdaRounds.ts`). Las copias de los Copycat, del 2 al 4 en todas las rondas (`copyTables.from2to4`, NI-05).
- **Brote 10 (SS-03, Carmine, 23 dic 2026):** las tropas de la ciudad, del 1 al 3, y los Lid de la última ronda, el 4, también los de los refuerzos (0.44.6). Pesos por ronda: 1, todas del 1; 2, dos del 1 por cada 2; 3, mitad 1 y mitad 2; 4, todas del 2; 5, dos del 2 por cada 3; 6, mitad 2 y mitad 3; 7 y 8, todas del 3. El Brick va cuatro por encima de la tropa de más nivel de su ronda: 6 en la 4 y 7 en la 6 y la 7. Las tablas van en su guion (`sasserRounds.ts`).
- **Brote 11 (BL-02, Carmine, 26 dic 2026):** las tropas de la ciudad, del 1 al 4, y el 5 solo en la escolta de la última ronda (5 Capper, 3 Lid y 2 Spotter). Pesos por ronda: 1, todas del 1; 2, dos del 1 por cada 2; 3, dos del 2 por cada 1; 4, todas del 2; 5, todas del 3; 6, tres del 3 por cada 4; 7, dos del 3 por cada 4; 8, mitad 3 y mitad 4 (los refuerzos, T-110). El Brick va cuatro por encima: 6 en la 4 y 8 en la 6, la 7 y la final, donde salen siete, uno de ellos en el 9 (Carmine, 27 dic 2026).
- **Brote 12 (SM-07, Carmine, 28 dic 2026):** del 10 al 13, y el 14 solo en la escolta de la última ronda (5 gusanos, 1 acorazado y 2 Copycat). Pesos por ronda: 1, todas del 10; 2, mitad 10 y mitad 11; 3, todas del 11; 4, mitad 12 y mitad 13; 5, mitad 11 y mitad 12 (los refuerzos, T-123). El Brick lleva su nivel escrito, no cuatro por encima: 11 en la 3 y 13 en la 4 y la 5, y corre un 50 % más (SM-04, Carmine, 31 dic 2026). Las copias de los Copycat, el nivel de quien las deja. Las tablas van en su guion (`slammerRounds.ts`).
- **Desde el brote 12, el siguiente a Blaster (Carmine, 27 dic 2026):** ningún Brick baja del nivel 10. Es un mínimo para todos los brotes que vengan. En el 12, además, 13 es su tope (SM-07). Ojo al diseñarlos: uno de nivel 10 tiene 36.508 de vida, casi la de Blaster, y las semillas le hacen la mitad (simulación en `../16-brote-11-blaster.md`). Las tablas van en su guion (`blasterRounds.ts`).
- No tienen nivel los jefes.
- **Simulación de la escala (0.31.5, 21 dic 2026):** unas 90 partidas por brote con el mismo bot y las mismas semillas, con los niveles de antes y con los nuevos, y con las disparadoras de antes de 0.30.21. Misma ronda media, misma duración y mismo combate final (2 s de diferencia como mucho).

  | Brote | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
  |---|---|---|---|---|---|---|---|
  | Ganadas, antes | 63 % | 54 % | 77 % | 29 % | 90 % | 100 % | 100 % |
  | Ganadas, ahora | 70 % | 57 % | 76 % | 29 % | 86 % | 100 % | 100 % |
- Lo que da cada enemigo no cambia con el nivel.
- Desde el nivel 2 llevan en la nuca la misma medallita que las disparadoras y son un poco más grandes.
- **Aura (T-030, Z-01 a Z-04, 21 nov 2026):** desde el nivel 5, su primer premio, llevan un aura muy suave del color de su medallita que sube del suelo por detrás: plata del 5 al 9, oro del 10 al 14, rubí del 15 al 19 y cristal en el 20. También las copias de Creeper; los jefes (Creeper y Elk Cloner) no. Sale en el tablero, la portada y la foto de la ficha. En gráficos Bajo no se ve, y en Medio va sin motas.
- Los valores están como PROVISIONAL en `ENEMY_LEVELS` de `balance.ts`; cada ronda dice su tabla en `levels` de su guion en `OUTBREAKS`.

### Fuerza de los enemigos (T-010)
Decidida el 20 nov 2026 (A-07) y bajada ese mismo día (de 15, 25 y 40 % a 10, 20 y 40 %). Vale para todos los enemigos, también Creeper, Elk Cloner y los que vengan en otros brotes.
- **Todos:** un 10 % más de vida y de daño (mordisco, escupitajo, verso, el golpe de Creeper al aterrizar y el poema de Elk Cloner). La velocidad no cambia.
- **Por tramo de nivel (hasta T-035):** del 5 al 9 llevaban un 20 % más y desde el 10 un 40 %. Desde T-035 no hay tramo: lo sustituye el premio de cada 5 pasos de su curva.
- Se multiplica todo: vida o daño = base de su tipo × nivel × 1,10. Un nivel 5 tiene 1,185⁷ × 1,27² × 1,10 = 5,82 veces la base. Ningún nivel es más débil que el anterior.

  | Nivel | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Vida de un gusano | 110 | 183 | 275 | 387 | 582 |

- Los valores están como PROVISIONAL en `ENEMY_POWER` de `balance.ts`.

### Sobrecarga (T-042)
Decisiones MR-02 a MR-05 cerradas por Carmine el 23 nov 2026 con la recomendación. El rasgo del brote 4 (`overload` en `OUTBREAKS`), como el sigilo lo fue del brote 3; vuelve en el 8 (T-087). Diseño y simulación en `07-brote-4-morris.md`.
- **La barra (MR-05):** sube y baja con los enemigos vivos que pisan el césped, también las copias y los ocultos. El jefe no cuenta, ni los que esperan fuera por el tope. Se llena con el umbral de su brote (`overload.fullAt` en `OUTBREAKS`; CR-03): 24 en el brote 4 y 14 en el 8.
- **Desde la ronda 1 (MR-02):** con un umbral que, jugando bien, en las primeras rondas apenas se alcanza: llega aprendida al jefe.
- **Encendida (MR-03):** al llenarse, todos los enemigos menos el jefe avanzan un 25 % más deprisa. Como el acelerado de las rondas antes del jefe, solo cambia lo que avanzan: muerden, escupen y recitan igual; el Skipper descansa menos y vuela más deprisa.
- **Se apaga al 60 % (MR-04):** encendida, sigue hasta que la barra baja del 60 %, y los enemigos vuelven a su paso. Sin ese margen parpadearía.
- **Se combina multiplicando:** con el acelerado de la ronda (+25 % en la 8 del brote 4: 1,25 × 1,25; +45 % en las dos últimas del 8: 1,45 × 1,25 = 1,81) y con lo que frena el hielo, que frena sobre todo eso (decidido al hacerla).
- **Se vacía** tumbando enemigos: una mina de fuego o la granada sobre un grupo, o el muro de hielo que los para mientras caen.
- **Al acabar la ronda se apaga:** no pasa a la preparación siguiente. En la preparación no hay enemigos, así que no cambia; en pausa, tampoco.
- **Se ve y se oye:** una barra bajo la ronda (verde, ámbar y roja, con una marca en el 60 %); encendida dice "¡Sobrecarga!", se pone roja y late, y los enemigos llevan las rayas del acelerado. Suena una alarma al encenderse y un respiro al apagarse. Debajo, durante la ronda 1 y unos segundos la primera vez que se llena, una línea: "Si la barra se llena, todos corren más. ¡Limpia el césped!". La ficha de un enemigo acelerado por ella lo dice.
- Solo la tienen los brotes 4 y 8: en los demás, la barra no sale y no cambia nada.
- Los valores están como PROVISIONAL en `OVERLOAD` de `balance.ts`; el umbral de cada brote, en `OUTBREAKS`.

### Inmunidad a efectos (T-088)
Decisiones IE-01 a IE-05 cerradas por Carmine el 23 dic 2026 con la recomendación. Lo nuevo del brote 8. Diseño y simulación en `../12-brote-8-code-red.md`.
- **Qué es:** un brote dice en su guion a qué efectos son inmunes sus enemigos (`immuneTo` en `OUTBREAKS`, una lista: `slow`, la ralentización, y `burn`, la quemadura). Hoy solo la usa el 8, con `slow`; la quemadura está preparada y probada con test, pero ningún brote la usa.
- **Quién (IE-01):** todos los enemigos del brote, desde la ronda 1. Se pregunta a la partida (`immunitiesOf`, `src/game/core/immunity.ts`), no a la tropa, para que un jefe pueda quitarla un rato: Code Red lo hace con la marea baja (T-089), y entonces el hielo frena a todos y la carta pierde su copo tachado.
- **Qué cambia:** la semilla de hielo hace su daño y no frena; la mina de hielo se puede sembrar, estalla, deja la casilla libre y no frena a nadie (IE-02). La quemadura funciona igual.
- **El muro de hielo sigue parando (IE-03):** es una pared, no un efecto.
- **Se ve y se oye (IE-04):** la primera vez que cada enemigo lo resiste, un copo se rompe contra él, sale la palabra "Inmune" y suena un rebote corto. No se repite con ese enemigo (`Enemy.resisted`). El tinte azul del frenado no sale nunca.
- **La carta de hielo avisa (IE-05):** un copo tachado en la esquina durante todo el brote y, con ella cogida, la línea "Aquí el hielo no frena". También lo dicen el aviso de la ronda 1 y las fichas del enemigo, de la disparadora de hielo y de la mina de hielo.
- **Los brotes 1 a 7 no cambian,** tampoco al rejugarlos con el 8 vencido.
