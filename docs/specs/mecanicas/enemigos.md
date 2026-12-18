# Mecánicas: enemigos

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Las tropas, su nivel, su fuerza y la sobrecarga del brote 4.

### Enemigos (T-007)
- **Gusano acorazado (desde la ronda 3, T-009):** muerde como el gusano, con cuatro veces su vida y más lento.
- **Gusano escupidor (desde la ronda 4, T-009):**
  - Se para a 2,6 casillas de lo primero sembrado que tiene delante en su carril (planta o mina) y le escupe cada cierto tiempo. Nunca se para antes de pisar el césped, así que las plantas siempre le pueden dar.
  - El escupitajo vuela por el carril y quita vida a lo primero sembrado que encuentra. Si su objetivo ya no está, sigue hasta lo siguiente o sale del tablero.
  - Se para fuera del radio de detección de una mina, así que la puede reventar sin que llegue a armarse. Una mina destruida así no explota.
  - Al destruir su objetivo vuelve a avanzar hasta tener otro a tiro.
  - Ralentizado, escupe más despacio en la misma proporción en que avanza más despacio.
- Los valores están como PROVISIONAL en `ENEMIES` de `balance.ts`.

### Tropas del brote 2 (T-025)
Decisiones F-01 a F-06 cerradas el 22 nov 2026 con la recomendación. Los valores están como PROVISIONAL en `ENEMIES`, `CLONE` y `VERSE` de `balance.ts`.
- **Copycat (F-01):** el brote 2 tiene su tropa normal, la que dispara y la acorazada: el Copycat, el Copycat escupidor y el Copycat acorazado. Hacen lo mismo y con los mismos números que su pareja del brote 1, pero se ven distintos (aguamarina, o amarillo el escupidor, con un disquete a la espalda; el acorazado, con casco y placas de disquete) y **al caer dejan una copia**, como Elk Cloner se copiaba a cada disquete.
  - **La copia** sale donde cayó el Copycat, de su mismo tipo y paso, y ataca igual (muerde o escupe). Es más pequeña (62 %): su hocico va más atrás, así que le dan un poco más tarde, y muerde desde más cerca, con la boca donde la pondría su tipo. Tiene el 30 % de la vida y el 50 % del daño de su tipo y nivel, da 5 monedas y no deja otra copia. No hereda la quemadura ni el frío. Si se cuela, resta una vida como cualquier otro.
  - **Su nivel:** el del Copycat que la deja, salvo en las rondas 1 a 6 del brote 2 (Carmine, 18 dic 2026), que lo sacan al azar de su propia tabla (`copyLevels`, `ENEMY_LEVELS.copyTables`), sin mirar el de su Copycat: puede salir con más nivel que él. En la ronda 7 y en los demás brotes se hereda.
    - Ronda 1: del 1 al 2 (57 y 43 %).
    - Rondas 2 y 3: del 1 al 5 (10, 17, 24, 29 y 20 %).
    - Ronda 4: del 3 al 6 (12, 20, 29 y 39 %).
    - Rondas 5 y 6: del 4 al 8 (12, 18, 25, 25 y 20 %).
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
- **El Brick (BK-01):** un bicho lentísimo que camina detrás de una plancha de hierro. 1000 de vida, 0,08 casillas/s (unos 2 minutos en cruzar el jardín), 20 de mordisco por segundo y 40 monedas, en el nivel 1. En el brote 7 sale siempre en el nivel 8 (3868 de vida). Muerde lo sembrado como un gusano. No se oculta, no salta y no deja copia (BK-06).
- **Su escudo (BK-05):** va delante, así que las semillas, que siempre le llegan de frente, le quitan la mitad de su daño (`BRICK.seedShare`). Lo que deja la semilla le llega entero: la de fuego lo quema y la de hielo lo frena como a cualquiera. El virote, la quemadura, las minas, la granada y el muro de hielo no miran el escudo. El escudo no se rompe ni se le quita.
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

### Nivel de los enemigos (T-009; curva de T-035)
Decidido el 20 nov 2026 (P-04 y P-05); la curva y el nivel máximo, por Carmine el 22 nov 2026 (T-035).
- Cada enemigo sale con un nivel. Su vida y su daño (mordisco, escupitajo o verso) crecen en compuesto: cada nivel, un 18,5 % sobre los del nivel anterior, y en cada nivel con premio (5, 10...), un 27 %. La velocidad y la cadencia no cambian. Encima va la fuerza de T-010 (abajo).
- **Brote 1 (T-082, B6-03, decidido por Carmine el 16 dic 2026):** ninguna tropa al azar pasa del nivel 5 (`troopLevelCap` del brote); las copias de Creeper tampoco (bajan del 10 al 5); su escolta sigue en el 10.
- **Nivel máximo (T-035):** en los brotes 1 y 2 (y en el 3 y el 4: T-039 y MR-01, T-042) ninguna tropa al azar pasa del nivel 9. Solo los aliados de los jefes llevan el 10: las escoltas (y las copias de Creeper hasta T-082, que las bajó al 5). Para los brotes siguientes, el nivel de los enemigos se pregunta a Carmine antes de escribir sus tablas.
- El nivel sale al azar con los pesos de su ronda:
  - Ronda 1 del brote 1: siempre nivel 1.
  - `early`: del 1 al 4, más probable cuanto más bajo (40, 30, 20 y 10 %). Rondas 2 y 3 del brote 1, ronda 1 del brote 2, rondas 1 y 2 del brote 3 y rondas 1 y 2 del brote 4.
  - `mid`: del 1 al 7, con el pico en el 4 (24 %); menos el 1 (8 %) y aún menos el 7 (6 %). Rondas 2 y 3 del brote 2, 3 y 4 del brote 3, y 3 a 5 del brote 4.
  - `late`: del 3 al 9 (6, 10, 15, 20, 22, 15 y 12 %), con el pico en el 7. Rondas 4 y 5 del brote 2, 5 y 6 del brote 3, y 6 y 7 del brote 4. Hasta T-035 llegaba al 10 (4 %).
  - `firstMid` y `firstLate` (T-082): solo el brote 1, por debajo de su tope. `firstMid`, del 1 al 5 (8, 16, 28, 28 y 20 %), en la ronda 4; `firstLate`, del 2 al 5 (10, 25, 35 y 30 %), en la 5 y la 6.
  - `high`: del 5 al 9 (12, 18, 25, 25 y 20 %), con el pico en el 7 y el 8. Rondas 6 a 8 del brote 2, 7 y 8 del brote 3 (que va un tramo por detrás: el sigilo ya hace sus tropas más duras, T-039), y 8 y 9 del brote 4 (también los gusanos que suelta Morris). Hasta T-035 iba del 5 al 12.
- **Brote 5 (T-056, MI-11, decidido por Carmine el 10 dic 2026):** ninguna tropa baja del nivel 4 y, de ahí, sube ronda a ronda con sus propias tablas: `from4to6` (del 4 al 6, más probable cuanto más bajo: 45, 33 y 22 %) en la ronda 1, `from4to7` (24, 30, 28 y 18 %) en la 2, `from4to8` (12, 20, 26, 24 y 18 %) en la 3 y `high` (del 5 al 9) en la 4 y la 5. Ninguna al azar pasa del 9.
- **Desde el brote 7 (Carmine, 16 dic 2026):** ninguna tropa baja del nivel 8, tampoco el Brick, y las de al azar llegan al 10 con `from8to10` (8, 9 y 10; 45, 33 y 22 %, más probable cuanto más bajo). Vale para el brote 7 y los que vengan después. El Brick sale en el 8 en todas sus rondas (B7-04 lo ponía del 4 al 7). Hasta el brote 6, el tope de las tropas al azar sigue en el 9.
- No cuentan para estas tablas Creeper, Elk Cloner, Brain, Morris y Michelangelo (no tienen nivel), las copias de Creeper (nivel 5 desde T-082; antes, 10) ni las escoltas (nivel 10 desde T-010; la de Elk Cloner, sus acorazados y sus dos primeros Minstrel; la de Morris, sus acorazados y dos Minstrel; la de Michelangelo, tres Lurker acorazados y dos Minstrel).
- Lo que da cada enemigo no cambia con el nivel.
- Desde el nivel 2 llevan en la nuca la misma medallita que las disparadoras y son un poco más grandes.
- **Aura (T-030, Z-01 a Z-04, 21 nov 2026):** desde el nivel 5, su primer premio, llevan un aura muy suave del color de su medallita que sube del suelo por detrás: plata del 5 al 9, oro del 10 al 14, rubí del 15 al 19 y cristal en el 20. También las copias de Creeper; los jefes (Creeper y Elk Cloner) no. Sale en el tablero, la portada y la foto de la ficha. En gráficos Bajo no se ve, y en Medio va sin motas.
- Los valores están como PROVISIONAL en `ENEMY_LEVELS` de `balance.ts`; cada ronda dice su tabla en `levels` de su guion en `OUTBREAKS`.

### Fuerza de los enemigos (T-010)
Decidida el 20 nov 2026 (A-07) y bajada ese mismo día (de 15, 25 y 40 % a 10, 20 y 40 %). Vale para todos los enemigos, también Creeper, Elk Cloner y los que vengan en otros brotes.
- **Todos:** un 10 % más de vida y de daño (mordisco, escupitajo, verso, el golpe de Creeper al aterrizar y el poema de Elk Cloner). La velocidad no cambia.
- **Por tramo de nivel (hasta T-035):** del 5 al 9 llevaban un 20 % más y desde el 10 un 40 %. Desde T-035 no hay tramo: lo sustituye el premio de cada 5 niveles de su curva.
- Se multiplica todo: vida o daño = base de su tipo × nivel × 1,10. Un nivel 5 tiene 1,185³ × 1,27 × 1,10 = 2,33 veces la base; un nivel 9, 4,58; un nivel 10, 5,82. Ningún nivel es más débil que el anterior.

  | Nivel | 1 | 4 | 5 | 7 | 9 | 10 |
  |---|---|---|---|---|---|---|
  | Vida de un gusano (T-010) | 110 | 160 | 211 | 251 | 290 | 362 |
  | Vida de un gusano (T-035) | 110 | 183 | 232 | 326 | 458 | 582 |

- Los valores están como PROVISIONAL en `ENEMY_POWER` de `balance.ts`.

### Sobrecarga (T-042)
Decisiones MR-02 a MR-05 cerradas por Carmine el 23 nov 2026 con la recomendación. El rasgo del brote 4 (`overload` en `OUTBREAKS`), como el sigilo lo fue del brote 3. Diseño y simulación en `07-brote-4-morris.md`.
- **La barra (MR-05):** sube y baja con los enemigos vivos que pisan el césped, también las copias y los ocultos. El jefe no cuenta, ni los que esperan fuera por el tope. Se llena con 24 (`OVERLOAD.fullAt`).
- **Desde la ronda 1 (MR-02):** con un umbral que, jugando bien, en las primeras rondas apenas se alcanza: llega aprendida al jefe.
- **Encendida (MR-03):** al llenarse, todos los enemigos menos el jefe avanzan un 25 % más deprisa. Como el acelerado de las rondas antes del jefe, solo cambia lo que avanzan: muerden, escupen y recitan igual; el Skipper descansa menos y vuela más deprisa.
- **Se apaga al 60 % (MR-04):** encendida, sigue hasta que la barra baja del 60 %, y los enemigos vuelven a su paso. Sin ese margen parpadearía.
- **Se combina multiplicando:** con el acelerado de la ronda (+25 % en la 8: 1,25 × 1,25) y con lo que frena el hielo, que frena sobre todo eso (decidido al hacerla).
- **Se vacía** tumbando enemigos: una mina de fuego o la granada sobre un grupo, o el muro de hielo que los para mientras caen.
- **Al acabar la ronda se apaga:** no pasa a la preparación siguiente. En la preparación no hay enemigos, así que no cambia; en pausa, tampoco.
- **Se ve y se oye:** una barra bajo la ronda (verde, ámbar y roja, con una marca en el 60 %); encendida dice "¡Sobrecarga!", se pone roja y late, y los enemigos llevan las rayas del acelerado. Suena una alarma al encenderse y un respiro al apagarse. Debajo, durante la ronda 1 y unos segundos la primera vez que se llena, una línea: "Si la barra se llena, todos corren más. ¡Limpia el césped!". La ficha de un enemigo acelerado por ella lo dice.
- Solo el brote 4 la tiene: en los demás, la barra no sale y no cambia nada.
- Los valores están como PROVISIONAL en `OVERLOAD` de `balance.ts`.
