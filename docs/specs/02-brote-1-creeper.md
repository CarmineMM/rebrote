# Brote 1: Creeper

Un brote es una campaña que termina en un jefe (T-018, ver "Brotes" en `01-mecanicas.md`). Este es el primero: sus tropas son gusanos y su jefe, Creeper. Hasta T-018 se llamaba "Mundo 1: Gusanos"; "gusanos" dejó de ser el nombre porque habrá más jefes gusano con tropas modificadas, y "mundo" queda reservado para el futuro.

## Idea

Los gusanos informáticos se copian solos de máquina en máquina. En el juego son bichos literales que avanzan por los carriles.

## Enemigos

| Tipo | Comportamiento | Aparece en |
|---|---|---|
| Gusano | Avanza y muerde la planta que encuentra. Da 15 | Ronda 1 |
| Gusano acorazado | Igual, con mucha más vida y más lento. Lleva casco y placas que se le caen al perder vida. Da 25 | Ronda 2 |
| Gusano escupidor | Se detiene a distancia y escupe. Puede destruir minas antes de que exploten. Da 20 | Ronda 3 |
| Creeper (jefe) | Gusano gigante con cabeza de monitor. Llega con escolta, salta de carril al perder vida y deja copias suyas | Ronda 6 |

Desde la ronda 2 los enemigos tienen nivel (T-009): más vida y más daño, cada vez más alto, pero nunca por encima del 3 (T-082, B6-03: `troopLevelCap`). Solo la escolta de Creeper es de nivel 5; las copias que deja al saltar, de nivel 2 o 3. Escala de 0.31.5: un nivel vale dos de los de antes, con la misma fuerza (`mecanicas/enemigos.md`): eran 5, 10 y 5. Desde T-010 todos, también Creeper, son un 10 % más fuertes. Detalle en `01-mecanicas.md`.

## Rondas

Una cosa nueva por ronda, salvo la 2, con las dos minas (T-082, B6-01: se aprenden con el mismo gesto).

| Ronda | Concepto nuevo | Qué aprende el jugador |
|---|---|---|
| 1 | Disparadora y gusano | Sembrar y defender un carril, y cubrir más de uno |
| 2 | Minas de fuego y de hielo, llega el acorazado, enemigos con nivel | La mina y su conteo de 2 s; frenar para ganar tiempo |
| 3 | Infundir (carta o mina arrastrada), llega el escupidor | El daño progresivo y el frenado en cada disparo |
| 4 | Fusionar | Concentrar poder |
| 5 | Creeper se prepara: tropas aceleradas y más numerosas | Llegar fuerte al jefe |
| 6 | Combate contra Creeper y su escolta | Repartir las defensas por los cinco carriles |

Con T-082 (16 dic 2026) el brote pasa de 9 rondas a 6, porque los jugadores lo encontraban muy largo: la ronda 2 (sin nada nuevo) se quitó y sus parejas de gusanos pasaron al final de la 1; las dos minas van juntas en la 2; Creeper se prepara solo en una ronda (la que antes era la 7). Para que se gane con facilidad, Creeper tiene un 30 % menos de vida (2800) y las tropas, también sus copias, no pasan del nivel 5; la escolta sigue en el 10. Para no perder semillas, la primera victoria lleva un premio especial de Creeper (B6-02). Hasta entonces:

| Ronda (9) | Concepto nuevo |
|---|---|
| 1 | Disparadora y gusano |
| 2 | Nada nuevo (hasta T-067, subir de nivel hasta el 5) |
| 3 | Mina de fuego, llega el acorazado, enemigos con nivel |
| 4 | Mina de hielo, llega el escupidor |
| 5 | Infundir |
| 6 | Fusionar |
| 7 y 8 | Creeper se prepara (+25 % y +35 % de velocidad) |
| 9 | Combate contra Creeper |

Hasta T-047 (24 nov 2026) eran 10 rondas: la 7 era de repaso, sin nada nuevo y con los tres tipos a la vez (28 gusanos, 8 acorazados y 7 escupidores), y Creeper se preparaba en la 8 y la 9. Se quitó para acortar la partida (R9-01). Para no perder semillas, la ronda 1 da un premio de estreno con el doble (R9-05, en "Semillas" de `01-mecanicas.md`).

### Guion (T-007, T-008, T-009, T-047 y T-082, PROVISIONAL)

Borrador en las rondas del brote `creeper` de `OUTBREAKS` (`creeperRounds.ts`), para afinar jugando. Cada ronda empieza con 20 s de preparación que se pueden adelantar. El brote empieza con 250 monedas (`startingBalance`).

| Ronda | Gusanos | Acorazados | Escupidores | Último grupo | Niveles | Idea del guion |
|---|---|---|---|---|---|---|
| 1 | 12 | 0 | 0 | 69 s | 1 | Uno por carril, de uno en uno: hay que cubrir los cinco. Al final, una pareja en el mismo carril |
| 2 | 19 | 1 | 0 | 66 s | Del 1 al 2 | Grupos juntos y en carriles vecinos: donde una mina rinde. Primer acorazado |
| 3 | 12 | 5 | 2 | 72 s | Del 1 al 2 | Un acorazado por carril cada poco, con gusanos que distraen y los dos primeros escupidores |
| 4 | 13 | 5 | 5 | 82 s | Del 1 al 3 | Escupidores que revientan minas y desgastan la primera planta |
| 5 | 50 | 12 | 12 | 92 s | Del 1 al 3 | Todo un 25 % más rápido. Oleadas por los cinco carriles |
| 6 | 0 | 5 | 0 | 5,5 s | Escolta de nivel 5 | Escolta de cinco acorazados de nivel 5 y Creeper detrás, por el centro (más sus copias, de nivel 2 o 3) |

Simulado con una defensa sólida (tres columnas de disparadoras), las 7 primeras rondas duran unos 11 minutos con las preparaciones enteras. Un bot que siembra por columnas, sube de nivel e infunde supera las 10 sin perder vidas en unos 13 minutos sin contar las preparaciones (unos 16 con ellas).

Con T-009 (20 nov 2026), el mismo tipo de bot (hasta 4 columnas, sube siempre la más baja hasta el tope, fuego en la primera columna y hielo en la segunda) llega a Creeper sin perder vidas en 6 partidas de 6 y le gana en 5. Cada partida dura unos 17 minutos con las preparaciones enteras.

Con T-010 (20 nov 2026) y la fuerza a 15, 25 y 40 %, ese bot perdía las 6 partidas, casi siempre en las rondas 9 y 10. Lo que más pesaba era la fuerza: con las reglas de T-009 y solo la fuerza y los tramos, ya perdía las 6. Quitar el goteo de la preparación lo baja de 4 victorias a 3, y el tope 5 no le cambia nada (nunca llega a subirlo todo al 5). Con la fuerza rebajada a 10, 20 y 40 % (el mismo día) sigue perdiendo las 6, pero siempre llega a la ronda 10. Un bot que fusiona antes de subir de nivel (3 o 4 columnas de disparadoras de dos cañones) gana 12 partidas de 12 sin perder vidas con las dos fuerzas: ahora subir de nivel sin fusionar no basta.

Con T-047 (24 nov 2026), el brote pasa de 10 rondas a 9. `npm run sim`, 10 partidas con el bot que fusiona a dos cañones en 3 columnas, sin escudos:

| Nivel base | Con 10 rondas (antes) | Con 9 rondas (T-047) |
|---|---|---|
| 1 (sin comprar) | 9 de 10 · 17,7 min · combate final 61 s | 9 de 10 · 15,9 min · combate final 63 s |
| 3 | 9 de 10 · 17 min · 52 s | 10 de 10 · 15,2 min · 52 s |
| 5 | 10 de 10 · 16,6 min · 45 s | 10 de 10 · 14,7 min · 45 s |

La partida dura casi 2 minutos menos y no sale más difícil: la única que pierde con nivel base 1 la pierde contra Creeper, como antes, y el combate final dura casi lo mismo. Por eso no se ajusta nada (R9-03).

Con T-067 (14 dic 2026), en el brote 1 ya no se sube de nivel: llega en la ronda 1 del brote 2. Con el mismo bot, nivel base 1: 9 de 10 · 16,1 min · combate final 72 s (antes 63 s); nivel base 3: 10 de 10 · 15,2 min · 56 s (antes 52 s); nivel base 5, igual que antes (ya nacían en el tope). Se gana lo mismo y solo cuesta unos segundos más tumbar a Creeper, así que no se ajusta nada. Detalle en la task T-067.

Con T-082 (16 dic 2026), el brote pasa de 9 rondas a 6. `npm run sim`, el mismo bot (fusiona a dos cañones en 3 columnas, sin escudos), 10 partidas:

| Nivel base | Con 9 rondas (antes, T-067) | Con 6, escolta y copias de nivel 10 | Con 6, copias de nivel 5 (lo elegido) |
|---|---|---|---|
| 1 (sin comprar) | 9 de 10 · 16,1 min · combate final 72 s | 6 de 10 · 10,2 min · 60 s | 8 de 10 · 10,1 min · 56 s |
| 3 | 10 de 10 · 15,2 min · 56 s | 8 de 10 · 9,8 min · 49 s | 10 de 10 · 9,7 min · 44 s |
| 5 | 10 de 10 · 14,7 min · 45 s | 10 de 10 · 9,4 min · 38 s | 10 de 10 · 9,4 min · 34 s |

Todas las derrotas son contra Creeper; cuando gana, el bot no pierde vidas. Con 3 rondas menos llega al jefe con menos monedas y menos plantas, y la escolta y las copias de nivel 10 pesaban más que su vida: bajarla a 2000 solo daba 7 de 10; empezar con 550 monedas, 8; la escolta de nivel 5, 8; escolta y copias de nivel 5, 10 de 10. Carmine eligió las copias de nivel 5 y la escolta en el 10: 8 de 10 (B6-03).

Con 0.37.4 (26 dic 2026), Creeper tiene un 15 % menos de vida: de 2800 a 2380 de base. Lo pidió Carmine porque a los jugadores nuevos les costaba bastante. Su escolta, sus copias, sus golpes y las demás rondas no cambian. `npm run sim`, el mismo bot y el mismo azar, 10 partidas:

| Nivel base | Con 2800 | Con 2380 |
|---|---|---|
| 1 (sin comprar) | 8 de 10 · combate final 62 s | 9 de 10 · 57 s |
| 3 | 10 de 10 · 39 s | 10 de 10 · 37 s |
| 5 | 10 de 10 · 22 s | 10 de 10 · 18 s |

El bot ya sabe jugar: estos números no miden a alguien que empieza.

## Jefe: Creeper

**El original (1971).** Programa experimental que se movía de una máquina a otra por ARPANET y mostraba un mensaje retando a que lo atraparan. Se considera el primer gusano.

**En el juego (T-008, decidido el 20 nov 2026).**
- Castiga al jugador que fusionó todo en una sola fila y obliga a repartir defensas.
- **Se prepara (ronda 5 desde T-082; la 7 y la 8 hasta entonces, y la 8 y la 9 hasta T-047):** se le ve enroscado sobre el suelo corrupto, a la derecha, con "CARGANDO" en su pantalla y una barra que se llena. Acelera a los gusanos: cada uno que sale recibe un chispazo suyo.
- **Sale (ronda 6 desde T-082; la 9 hasta entonces y la 10 hasta T-047):** primero grita "¡ADELANTE, MIS ACORAZADOS!" y manda a su escolta, un acorazado de nivel 10 por carril a su paso (T-009; nivel 10 desde T-010). Luego salta al agujero del carril del centro y dice "SOY CREEPER: ¡ATRÁPAME SI PUEDES!", como el original.
- **Salto de carril (J-01, J-02):** al perder cada 20 % de vida se agacha, marca el carril de destino durante 1 s y salta a él. El destino es al azar, nunca su carril. En el aire no le dan las balas ni las minas.
- **Copias (J-03):** al despegar deja un gusano acelerado en el carril que abandona. Las copias son de nivel 5 desde T-082 (de nivel 10 desde T-009) y en la fase 2 pueden ser acorazados o escupidores. Muerde 117,5, lo que un gusano de nivel 10 en T-009; con la fuerza de T-010, 129,25. Tiene 2380 de vida de base, 2618 con la fuerza (0.37.4; 2800 y 3080 desde T-082, B6-04; antes 4000 y 4400). Su escolta sigue de nivel 10 y sus copias bajan al 5 (B6-03). Desde 0.31.5, en la escala nueva y con la misma fuerza: la escolta, nivel 5; las copias, 2 o 3.
- **Aterrizaje (J-05):** golpea a lo primero sembrado que tiene delante.
- **Fase 2 (J-04):** por debajo del 50 % la pantalla se le pone roja, se enfada y salta cada 10 %, avisa solo 0,6 s y deja dos copias.
- **Fin:** si cruza el borde izquierdo se pierde la partida. Al derrotarlo sus copias se desconectan y el brote 1 está superado: queda vencido para siempre en el progreso permanente (T-017) y abre el brote 2 (T-018, B-04).
- **Aspecto:** un gusano gigante hecho de ordenador antiguo: cabeza de monitor de carcasa crema con la cara en fósforo verde y una antena con luz roja, y anillos de carcasa con rejilla y lucecitas.

Las reglas están en `docs/specs/01-mecanicas.md` y los valores, como PROVISIONAL en `ENEMIES.creeper` y `CREEPER` de `balance.ts`.

## Mundos futuros (solo ideas, no se diseñan aún)

La palabra "mundo" queda para esto: familias de virus que podrían agrupar varios brotes.

- Troyanos: llegan con pinta inofensiva y sueltan enemigos al morir.
- Ransomware: ponen un candado a una planta hasta que pagues.
