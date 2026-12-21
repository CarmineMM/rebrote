# Brote 2: Elk Cloner

El segundo brote (T-018, ver "Brotes" en `01-mecanicas.md`): sus tropas son las del brote 2 (T-025) y su jefe, Elk Cloner, el Poeta (T-026). Trae el escudo (T-024): es el brote que enseña a usarlo. El escenario es el mismo que el del brote 1.

## Idea

Elk Cloner se copiaba en cada disquete y, de vez en cuando, enseñaba un poema. En el juego sus tropas se copian al caer y él recita: sus versos cruzan el carril por encima de las plantas y solo los para un escudo.

## Enemigos

| Tipo | Comportamiento | Aparece en |
|---|---|---|
| Copycat | Muerde como el gusano. Al caer deja una copia pequeña y débil, una sola vez. Da 15 | Ronda 1 |
| Copycat escupidor | Escupe como el escupidor y deja copia. Da 20 | Ronda 1 |
| Copycat acorazado | Como el acorazado, con placas de disquete, y deja copia. Da 25 | Ronda 1 |
| Minstrel | Se para a 3,5 casillas de lo primero sembrado y recita versos que cruzan el carril hasta el primer escudo. Da 25 | Ronda 3 |
| Elk Cloner, el Poeta (jefe) | Un bicho de pie con un disquete por cabeza y cornamenta. Avanza despacio, muerde, recita versos por su carril y, cada pocos, el poema entero por los cinco | Ronda 8 |

Las tropas tienen nivel desde la ronda 1, con las tablas de `ENEMY_LEVELS` (la `high`, del 2 al 5, desde la ronda 5). Ninguna pasa del nivel 5, el de la escolta de Elk Cloner. Escala de 0.30.18: un nivel vale dos de los de antes, con la misma fuerza (`mecanicas/enemigos.md`); las simulaciones de abajo van con los niveles de entonces. El tope de nivel de las disparadoras sigue en el 5 del brote 1 (T-035; hasta entonces subía a 10 en la ronda 1). Detalle de las tropas en "Tropas del brote 2 (T-025)" de `01-mecanicas.md`.

## Rondas

Decisiones L-01, L-07 y L-08 cerradas el 22 nov 2026 con la recomendación. Un concepto por ronda; el jugador ya sabe jugar, así que son 8 y no 10.

| Ronda | Concepto nuevo | Qué aprende el jugador |
|---|---|---|
| 1 | Los Copycat y, desde T-067, subir de nivel (hasta el 5; lo presenta Boxer y su tour empieza sembrando una disparadora, porque el tablero está vacío). Hasta T-035, también el tope de nivel a 10, que contaba Boxer | Que lo aprendido sigue, que cada Copycat deja una copia y a mejorar o sembrar otra |
| 2 | Escudo, como muro (lo presenta Patty y lo enseña Boxer). Desde T-037 la infusión llega en el brote 3 | Parar escupitajos antes de que lleguen a las disparadoras |
| 3 | Llega el Minstrel | Sus versos cruzan el carril: solo los para un escudo |
| 4 | Mezcla: acorazados, Minstrel y escupidores | Minas para unos, escudos para otros |
| 5 | Dos oleadas por los cinco carriles | Cubrir los cinco carriles |
| 6 | Elk Cloner se prepara: tropas aceleradas (+15 %) | Boxer cuenta quién fue; aguantar más deprisa |
| 7 | Aún más tropas y más rápidas (+25 %) | Llegar con un escudo en cada carril |
| 8 | Combate contra Elk Cloner y su escolta | Mantener los escudos mientras se le tumba |

### Guion (T-026, PROVISIONAL)

En las rondas del brote `elkCloner` de `OUTBREAKS` (`balance.ts`). Cada ronda empieza con 20 s de preparación que se pueden adelantar. El brote empieza con 450 monedas (`startingBalance`; 300 hasta T-086) y el tablero vacío (B-02). Desde T-086 son 7 rondas: se quitó la 5, la de las dos oleadas por los cinco carriles, y el saldo inicial sube 150 para compensar lo que daba esa ronda (50 en 0.29.1).

| Ronda | Copycat | Escupidores | Acorazados | Minstrel | Último grupo | Niveles | Idea del guion |
|---|---|---|---|---|---|---|---|
| 1 | 15 | 3 | 3 | 0 | 74 s | 1 a 2 | De uno en uno al principio, como en el brote 1, pero ya con nivel y con copias |
| 2 | 10 | 12 | 5 | 0 | 76 s | 1 a 4 | Muchos escupidores: el muro les para los escupitajos |
| 3 | 18 | 6 | 8 | 8 | 80 s | 1 a 4 | Los primeros Minstrel, de uno en uno y luego en grupo |
| 4 | 19 | 5 | 10 | 7 | 84 s | 1 a 5 | Mezcla: acorazados que piden minas, Minstrel que piden escudos |
| 5 | 33 | 12 | 13 | 10 | 90 s | 2 a 5 | Elk Cloner se prepara: todo un 15 % más rápido |
| 6 | 40 | 12 | 20 | 15 | 94 s | 2 a 5 | Todo un 25 % más rápido, con Minstrel por los cinco carriles |
| 7 | 5 | 0 | 10 | 14 | 116 s | 2 a 5 | Escolta: un acorazado de nivel 5 por carril y dos Minstrel de nivel 5; Elk Cloner por el centro y refuerzos mientras vive |

**Dificultad.** Lo dura que es cada ronda se mide con `roundThreat` (`rounds.ts`): la vida que saca el guion por segundo de ataque, con la fuerza media de sus niveles, las copias de los Copycat y lo que la acelera. Con la curva de T-035 sube de ronda en ronda (71, 149, 217, 345, 659 y 937 hasta el combate desde 0.30.9, que bajó el nivel de las copias; 73, 153, 222, 362, 681 y 967 desde T-086, que quitó la de 468; antes, 69, 136, 187, 271, 352, 540 y 764) y la ronda 1 ya es más dura que la 1 del brote 1 (18); las rondas 6 y 7 pasan a la 9 del brote 1 (660), la última antes de Creeper. Un test lo comprueba (`elkCloner.test.ts`).

**Refuerzos del combate final.** Mientras Elk Cloner vive, la ronda 7 (la 8 hasta T-086) sigue sacando grupos (Minstrel, acorazados y Copycat); cuando cae, los que faltan ya no salen y la ronda queda despejada (`stepRound`).

## Jefe: Elk Cloner

**El original (1982).** Uno de los primeros virus que salió de un laboratorio. Viajaba en disquetes de Apple II: se copiaba en cada disquete que pasaba por un equipo infectado y, cada 50 arranques, enseñaba un poema. No rompía nada: era una broma de un estudiante. No se reproduce su poema: los versos del jefe se inventan para el juego.

**En el juego (T-026, decisiones L-02 a L-09 cerradas el 21 y 22 nov 2026).**
- **Avanza despacio (L-05):** 0,15 casillas/s (0,1 hasta T-035), algo menos que Creeper, sin pararse. Muerde lo que toca, también un muro. Si cruza el jardín se pierde la partida, queden las vidas que queden.
- **Versos (L-02):** mientras pisa el césped, cada 3,5 s toma aire (1 s, como el Minstrel) y suelta un verso por su carril: una onda que quita 75 (55 hasta T-035) a todo lo que cruza hasta el primer escudo, que lo recibe y lo para. Ralentizado, tarda más entre versos.
- **Poema entero (L-03):** tras 2 versos, en vez del tercero anuncia el poema entero: se queda quieto (no avanza ni muerde) durante un aviso largo de 5 s, con un pentagrama dorado que se va encendiendo en los cinco carriles y la cuenta atrás. El aviso no va más lento aunque esté frenado. Luego suelta una onda dorada por cada carril, todas desde él, que quitan 412 (558 hasta 0.30.10 y 385 hasta T-035) a cada cosa que cruzan, hasta el primer escudo de su carril.
- **No borra el tablero (L-04):** lo que tenía la vida entera se queda al menos con el 25 % de su vida; lo ya dañado no se salva.
- **Escolta (L-06):** un Copycat acorazado de nivel 5 por carril y dos Minstrel de nivel 5, antes que él; luego refuerzos. Al mandarla grita "¡Copycat, en formación: que empiece la función!".
- **Al caer:** caen todos con él, ningún Copycat deja copia y los versos en vuelo se deshacen. Se gana el brote, queda vencido en el progreso permanente (T-017) y da sus semillas (T-020). Abre el brote 3 cuando exista.
- **No tiene nivel:** 10.890 de vida (9900 de base, con la fuerza de todos de T-010; 9900 hasta T-035), mordisco de 143 cada 1,2 s (110 hasta T-035).
- **Se prepara (rondas 5 y 6, y la preparación de la 7; 6, 7 y 8 hasta T-086):** de pie sobre el suelo corrupto, a la derecha, escribiendo su poema en un pergamino que se llena de tinta; a cada tropa acelerada le manda una nota. En la ronda 6 Boxer cuenta qué fue el virus de verdad (T-032).
- **Habla rimando,** en un bocadillo de pergamino: al llegar, al anunciar cada poema, una de cada tres veces que recita, al escapar y al ganar.
- **Aspecto (L-09):** de pie, para no parecerse a Creeper, que va tumbado: cuatro cuentas granate con bandas de oro, una gorguera blanca de poeta, un disquete azul de 5¼ por cabeza con la cara dibujada en la etiqueta y la boca en la ventana de lectura, y una cornamenta dorada (el alce de su nombre) con una pluma de escribir. El aro del centro del disquete parecía un tercer ojo (Carmine, 22 nov 2026): hay cuatro propuestas (de metal, tenue, mate o sin aro) en `/proposals/jefes.html` y Carmine eligió la mate (C), que es la que usa el juego.

Las reglas están en `docs/specs/01-mecanicas.md` ("Jefe: Elk Cloner") y los valores, como PROVISIONAL en `ENEMIES.elkCloner` y `ELK_CLONER` de `balance.ts`.

## Simulación con bots

Con `npm run sim` (`src/game/sim/`): cada bot juega el brote entero 10 veces con azar fijo y las preparaciones enteras. El bot es el de T-009 y T-010 que fusiona antes de subir de nivel: cubre los cinco carriles, monta 3 columnas de disparadoras de 2 cañones (fuego en la primera y hielo en la segunda) y con lo que sobra sube de nivel la más baja. El que usa escudos, además, pone un muro delante de sus disparadoras en cuanto un carril tiene algo que ataca de lejos, cubre los cinco en cuanto tiene la primera columna montada, repone los que se rompen y siembra donde falten si el jefe anuncia el poema.

Resultado del 22 nov 2026:

| Bot | Victorias | Partida | Combate final |
|---|---|---|---|
| Sin escudos | 0 de 10 (pierde siempre en la ronda 8) | 16 min | 93 s |
| Sin escudos, con disparadoras de 3 cañones | 0 de 10 | 16 min | 109 s |
| Con escudos | 10 de 10, sin perder vidas | 16 min | 91 s |
| Sin escudos hasta oír el poema (y con moneda guardada para cinco muros) | 0 de 10 | 16 min | 101 s |
| Brote 1 con el mismo bot, como referencia | 9 de 10 | 17 min | 57 s |

- Las rondas 1 a 7 duran de 85 a 115 s de ataque; con las preparaciones, el brote ronda los 16 minutos, como el brote 1.
- **Sin escudos se pierde:** el poema entero cada pocos segundos acaba con lo que ya estaba dañado. Con más cañones tampoco basta: antes de los ajustes (con 6600 de vida y el poema cada 3 versos) un bot sin escudos y con 3 cañones le ganaba 6 de 6, porque lo tumbaba antes del segundo poema; por eso se subió su vida y el poema llega cada 2 versos y hace más daño.
- **Con escudos se gana,** también con baterías más pequeñas (2 columnas de 2 cañones: 5 de 6) o más grandes (4 de 2 o 3 de 3: 6 de 6, en 63 a 77 s). Con disparadoras de un solo cañón no se llega al jefe: se pierde en la ronda 6.
- **Reaccionar al aviso no basta si se llega sin escudos:** el aviso da tiempo a sembrar (5 s), pero hacen falta cinco muros (750 monedas) y el bot solo pone los que puede pagar, empezando por los carriles más amenazados, que no siempre son el del jefe. Con 3 cañones por disparadora sí gana reaccionando tarde (6 de 6).
- **Un muro por carril no lo resuelve todo:** el poema quita 385 a cada muro, así que aguantan tres poemas (desde T-035 quita 558: aguantan dos); Elk Cloner sigue avanzando y muerde el de su carril, y la escolta y los refuerzos desgastan los demás. Hay que reponerlos y tumbarlo a tiempo.

### Tras la curva de niveles de T-035 (22 nov 2026)

T-035 cambió el crecimiento por nivel (compuesto, `01-mecanicas.md`), dejó el tope de las disparadoras en 5, bajó el nivel máximo de las tropas al 9 y subió a Elk Cloner (vida +10 %, mordisco +30 %, verso a 75, poema +45 % y 0,15 casillas/s) y al Minstrel (+40 % de vida y de daño). Con `npm run sim`, 10 partidas por bot:

| Bot | Sin mejoras | Nivel base 3 | Nivel base 5 |
|---|---|---|---|
| Con escudos, 2 cañones | 0 de 10 (cae en la ronda 8, a veces en la 7) | 8 de 10 (jefe en 85 s) | 10 de 10 (69 s) |
| Con escudos, 3 cañones | 10 de 10 (jefe en 71 s) | 10 de 10 (60 s) | 10 de 10 (46 s) |
| Sin escudos, 2 cañones | 0 de 10 | 0 de 10 | 10 de 10 (68 s) |
| Sin escudos, 3 cañones | 0 de 10 | 4 de 10 | 10 de 10 (46 s) |
| Brote 1, sin escudos, 2 cañones (referencia) | 9 de 10 (jefe en 60 s) | 9 de 10 | 10 de 10 |

- **Sin comprar nada, el brote 2 pide escudos y fusionar a 3 cañones.** Con 2 cañones el combate final se pierde; con algo de nivel base ya se gana.
- **Con el nivel base 5 comprado, los escudos dejan de ser obligatorios.** Es el premio de haberlo comprado todo; si se quiere que el escudo siga haciendo falta, la palanca es el poema.
- **El brote 1 queda como estaba:** 9 de 10 sin mejoras, con las rondas unos segundos más largas (la 9, de 113 a 121 s).

### Tras el escudo en dos pasos de T-037 (22 nov 2026)

Desde T-037 el escudo solo se siembra como muro en el brote 2; la infusión llega en el brote 3. Con `npm run sim`, la tabla del brote 2 (y la del brote 1) sale **idéntica** a la de T-035, partida a partida: el bot con escudos ya solo sembraba muros y nunca infundía escudo. No hace falta tocar valores. Las victorias del bot con escudos no cambian: 10 de 10 con 3 cañones, 0 de 10 con 2 sin mejoras y 8 de 10 con 2 y el nivel base 3.

### En 7 rondas (T-086, 16 dic 2026)

Carmine quitó una ronda (la 5, la de las dos oleadas) y subió el saldo inicial de 300 a 350; al ver la simulación, el 17 dic 2026 lo subió a 450. `npm run sim -- -t "brote 2: Elk"`, 10 partidas por bot, con el fuego y el hielo por impacto de T-084 (0.28.3) antes y después:

| Bot | 8 rondas, 300 | 7 rondas, 350 | 7 rondas, 450 (la de ahora) | 7 rondas, 650 (prueba) | 7 rondas, 900 (prueba) |
|---|---|---|---|---|---|
| Escudos y 3 cañones | 10 de 10 (16 min, jefe en 80 s) | 0 de 10 (14,6 min; pierde contra él, 116 s) | 1 de 10 (14,4 min, 117 s) | 0 de 10 | 3 de 10 |
| Escudos, 2 cañones, nivel base 3 | 3 de 10 | 0 de 10 | 0 de 10 | 0 de 10 | 0 de 10 |
| Sin escudos | 0 de 10 | 0 de 10 | 0 de 10 | 0 de 10 | 0 de 10 |

- **La partida dura unos 2 minutos menos** (de 16 a 14,6 min con escudos y 3 cañones).
- **Ni las 50 monedas ni las 150 compensan la ronda quitada.** Esa ronda daba unas 1100 monedas en recompensas y 250 de goteo; sin ella el bot llega al combate final con menos defensa y pierde contra Elk Cloner. Ni con 900 de saldo vuelve a ganar como antes: lo que se pierde es lo que crecía la defensa durante una ronda entera, no el dinero del principio.
- **Para Carmine:** si el brote 2 tiene que seguir ganándose sin mejoras, lo que hay que tocar es el combate final (su escolta o sus refuerzos) o las rondas 5 y 6, no el saldo inicial. Desde este cambio fallan dos guardianes más de la simulación del brote 2: el de escudos y 3 cañones y el del aviso del poema.

### Copias con su propio nivel (0.30.9, 18 dic 2026)

Carmine dio a las copias de los Copycat su propio nivel en las rondas 1 a 6 (tablas en `mecanicas/enemigos.md`, "Copycat"); en la 7 lo siguen heredando. `npm run sim -- -t "brote 2: Elk"`, 10 partidas por bot, antes (0.30.8) y después:

| Bot | Antes | Después |
|---|---|---|
| Escudos y 3 cañones | 1 de 10 (pierde contra el jefe) | 0 de 10 (pierde contra el jefe) |
| Escudos, 2 cañones | 0 de 10 (cae en la ronda 6, una vez en la 5) | 0 de 10 (cae siempre en la ronda 6) |
| Escudos, 2 cañones, nivel base 3 | 0 de 10 (pierde contra el jefe) | 0 de 10 (pierde contra el jefe) |
| Escudos solo al oír el poema | 0 de 10 (cae en la 5 tres veces y en la 6 siete) | 0 de 10 (cae siempre en la ronda 6) |

- **Apenas se nota en los bots:** la dureza de las rondas baja entre un 2 y un 5 %, porque una copia solo tiene el 30 % de la vida. Los que se quedaban en la ronda 5 llegan ahora a la 6. Quien decide el brote sigue siendo el combate final, que no cambia; los guardianes de la simulación que fallaban desde T-086 siguen fallando.

### Poema más flojo (0.30.10, 18 dic 2026)

Carmine pidió que se gane una media de 4 de cada 10 partidas. Se mide con los dos bots que usan escudos y llegan al jefe, con sus niveles de copias de 0.30.9. De las opciones simuladas eligió bajar el poema de 558 a 412 (`ELK_CLONER.poemDamage`, 375 sin la fuerza):

| Bot | Poema de 558 | Poema de 412 |
|---|---|---|
| Escudos y 3 cañones | 7 de 140 | 122 de 260 (4,7 de 10) |
| Escudos, 2 cañones, nivel base 3 | 13 de 140 | 101 de 260 (3,9 de 10) |
| Sin escudos, 3 cañones | — | 0 de 40 |
| Escudos, 2 cañones, sin mejoras | — | 0 de 40 (no llega al jefe) |

- **En la última tanda, de 100 partidas por bot, la media es justo 4 de 10** (43 y 37). De una tanda a otra cambia bastante, y las 10 semillas de `npm run sim` salen algo por encima (6 y 5 de 10).
- **El combate final está muy al filo:** un nivel menos en la escolta (9 en vez de 10) ya da 6,7 y 9,5 de 10. Suavizar las rondas 5 y 6 casi no mueve nada.
- Los guardianes de `npm run sim` de esos dos bots piden ahora de 2 a 7 de 10, en vez de la mayoría. El de reaccionar al aviso del poema sigue fallando desde T-086: ese bot cae en la ronda 6.
- Los bots no usan el muro de hielo, así que sus 700 de vida (0.30.11) no entran en estas cifras.
