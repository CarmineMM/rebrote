# El Tirachinas

Diseño del 26 dic 2026, a partir de lo que decidió Carmine el 15 y el 23 dic 2026. La pieza de esta fase: una horquilla de Ada con una liana de Patty que lanza vainas por encima de los escudos. Lo construyen T-111 a T-113. Todos los números son PROVISIONAL.

**Estado:** hechas la pieza (T-111, 0.39.0), con el aspecto de la rama en la caja de herramientas (TI-05), y elegir las cartas (T-112, 0.40.0). Conseguirlo y mejorarlo en la mesa (T-113, 0.41.0), hecho.

## Lo decidido

- **Es de las dos** (15 dic 2026): la horquilla, de Ada; la liana, de Patty. Hacerlo cuesta engranajes y semillas.
- **Lanza en arco** sobre el primer enemigo de su carril, por encima de los escudos, y revienta en una zona pequeña. No dispara a lo que tiene pegado.
- **Se infunde. No sube de nivel en la partida:** se mejora por pasos, la horquilla con engranajes y la liana con semillas.
- **Mucho daño, y ningún brote lo exige.**
- **Sin presentación** (23 dic 2026): se descubre en la mesa de investigación al vencer a Sasser, con un "¡Nuevo!" (LC-12).
- **El nivel base del vivero vale también para él** (LC-13).
- **Supera a la disparadora a media y larga distancia, y no da a lo pegado** (LC-14). Que la jubile el jugador, no la regla.
- **Alcanza a lo que vuela** (Carmine, 28 dic 2026; antes, no, SL-11), con el 40 % de su daño (TI-10, 2 ene 2027, T-126). A los que saltan, no (TI-11). En el brote 12 no se puede elegir hasta vencer a Slammer (PZ-06, T-122).
- **Con él son 6 cartas y caben 5** (LC-06). El jugador lleva las que quiera, de 1 a 5 (26 dic 2026).

No se confunde con el paraguas, que llega en el brote 12 y es una montura.

## Cómo pelea (T-111)

| Dato | Tirachinas | Para comparar |
|---|---|---|
| Precio en la partida | 250 (200 hasta 0.39.1) | Disparadora 100, ballesta 150 |
| Vida | 300 | Ballesta 300 |
| Daño de la vaina con nivel base 1 | 150; crece con el nivel base como el de la disparadora | Semilla: 20 |
| Recarga | 4 s (0.45.2; antes, 3,2 s) | Disparadora 1,4 s, ballesta 4,5 s |
| No alcanza a | Lo que está a menos de 2 casillas | |
| Vuelo | 0,9 s | |
| Zona | 0,9 casillas en su carril: el primero, todo; los demás, la mitad | Mina de fuego: también los carriles de al lado |

- **La vaina sigue a su blanco** mientras vuela. Si el blanco cae antes, revienta donde estaba.
- **Por encima del Brick:** le hace el daño entero, y alcanza a quien va a cubierto detrás si está en la zona.
- **Va detrás.** No tiene alcance corto y aguanta poco: necesita algo delante.

Daño por segundo contra uno, frente a una disparadora de 3 cañones del mismo nivel (desde 0.45.2; antes, un 25 % más):

| Nivel base | Disparadora de 3 cañones (300 monedas) | Tirachinas recién hecho (250) | Tirachinas con todo |
|---|---|---|---|
| 1 | 50 | 38 | 120 |
| 5 | 214 | 142 | 453 |
| 6 | 281 | 181 | 580 |
| 8 | 485 | 297 | 950 |
| 10 | 1566 | 893 | 2858 |

La disparadora, además, sube de nivel en la partida. El Tirachinas no: nace en el nivel base y ahí se queda. Es lo que hace que el vivero le importe más.

## Las mejoras (T-113)

Precios cerrados por Carmine el 26 dic 2026 (TI-06 y TI-07), PROVISIONAL. Cinco pasos cada una, que el jugador ve como niveles del 1 al 6, igual que las de la ballesta.

| | Sin mejorar | Paso 1 | Paso 2 | Paso 3 | Paso 4 | Paso 5 |
|---|---|---|---|---|---|---|
| Horquilla: daño con nivel base 1 | 150 | 172 | 195 | 225 | 255 | 300 |
| Precio, en engranajes | | 120 | 200 | 300 | 440 | 640 |
| Liana: recarga | 4 s | 3,63 s | 3,38 s | 3,13 s | 2,88 s | 2,5 s |
| Precio, en semillas | | 6000 | 10.000 | 16.000 | 24.000 | 34.000 |

- **La recarga (0.45.2, Carmine, 30 dic 2026):** de 3,2 a 4 s sin mejorar. Cada paso de la liana quita el mismo porcentaje de la base que antes, hasta un 37,5 %.
- **Hacerlo:** 17.000 semillas y 425 engranajes (0.45.0, Carmine, 29 dic 2026; antes, 12.000 y 300), porque recibe las dos investigaciones de vida: la de plantas y la de artilugios (T-128).
- **Las dos mejoras enteras:** 1700 engranajes y 90.000 semillas. Para comparar, llevar el vivero del 5 al 10 cuesta unas 65.600.
- **Cuánto se tarda (estimado):** repetir el brote 10, con 4 supervivientes en el semillero y 4 en el banco, da unas 3300 semillas y 100 engranajes. Hacerlo son unas 5 victorias; hacerlo y tenerlo entero, unas 32.

## Simulación (26 dic 2026)

En la copia de la spec 16, contra el brote 11 con nivel base 6 y 60 partidas por caso, a 200 monedas. Con Tirachinas, el bot monta 2 columnas de disparadoras y uno por carril desde la ronda 4, en el sitio de la tercera columna.

| Qué lleva | Ganadas |
|---|---|
| 3 columnas de disparadoras, sin Tirachinas | 33 de 60 |
| Tirachinas recién hecho | 26 de 60 |
| Un paso en cada mejora | 49 de 60 |
| Dos pasos | 57 de 60 |
| Dos pasos, sin zona | 35 de 60 |
| Todo | 60 de 60 |

- **Recién hecho rinde como lo que sustituye; con un paso ya lo pasa.** Es "la que reemplazará a la disparadora, con muchas mejoras".
- **La zona es la mitad de su gracia.** Sin ella no merece el hueco.
- **En el brote 10 no lo revienta:** con nivel base 5, 43 de 60 recién hecho y 54 de 60 con todo, frente a 45 de 60 sin él.
- **Comprado demasiado pronto, hunde la partida.** Si el bot ahorra para él desde la ronda 1, gana 4 de 60 y cae casi siempre en la 3. Es para cuando ya hay algo delante.

### Con la pieza hecha (T-111, 26 dic 2026)

`npm run sim`, `src/game/sim/slingshot.sim.ts`: el bot de referencia de cada brote con sus 3 columnas de disparadoras o, en el sitio de la tercera y desde la ronda 4, ballestas o Tirachinas. 20 partidas por caso. Entre paréntesis, lo que dura la pelea ganada con el jefe.

| Brote (nivel base) | Disparadoras | Ballesta sin mejorar | Ballesta entera | Tirachinas recién hecho | Un paso en cada mejora | Tirachinas entero |
|---|---|---|---|---|---|---|
| 1, Creeper (1) | 18 (55 s) | 18 (60 s) | 19 (61 s) | 19 (61 s) | 19 (61 s) | 19 (61 s) |
| 2, Elk Cloner (1) | 13 (92 s) | 0 | 20 (19 s) | 19 (81 s) | 20 (73 s) | 20 (51 s) |
| 3, Brain (3) | 20 (30 s) | 18 (41 s) | 20 (18 s) | 20 (34 s) | 20 (33 s) | 20 (28 s) |
| 4, Morris (3) | 20 (72 s) | 20 (68 s) | 20 (28 s) | 20 (59 s) | 20 (56 s) | 20 (45 s) |
| 5, Michelangelo (3) | 0 | 0 | 9 (66 s) | 0 | 10 (131 s) | 12 (127 s) |
| 6, Melissa (3) | 20 (86 s) | 18 (100 s) | 20 (58 s) | 20 (94 s) | 20 (91 s) | 20 (78 s) |
| 7, Chernobyl (5) | 20 (92 s) | 20 (106 s) | 20 (69 s) | 20 (90 s) | 20 (91 s) | 20 (78 s) |
| 8, Code Red (5) | 11 (136 s) | 0 | 20 (56 s) | 20 (118 s) | 20 (102 s) | 20 (66 s) |
| 9, Nimda (6) | 17 (97 s) | 6 (143 s) | 20 (73 s) | 11 (117 s) | 8 (106 s) | 17 (94 s) |
| 10, Sasser (5) | 15 (168 s) | 2 (233 s) | 11 (104 s) | 12 (173 s) | 14 (161 s) | 14 (110 s) |
| 11, Blaster (6) | 6 (169 s) | 0 | 1 (163 s) | 1 (171 s) | 4 (196 s) | 6 (71 s) |

- **La ballesta entera merece su hueco:** con las mismas victorias, tumba al jefe bastante antes que el Tirachinas entero en los brotes 2, 3, 4, 6 y 8 (Elk Cloner, 19 s frente a 51; Morris, 28 frente a 45), y algo antes en el 7. En Nimda gana más y más rápido. No se baja la zona.
- **El precio, de 200 a 250** (Carmine, 26 dic 2026), porque recién hecho ya ganaba a la tercera columna de disparadoras. Con 60 partidas:

| Brote | Disparadoras | Recién hecho, a 200 | Recién hecho, a 250 | Entero, a 200 | Entero, a 250 |
|---|---|---|---|---|---|
| 8, Code Red | 33 | 60 | 60 | | |
| 9, Nimda | 50 | 36 | 32 | 47 | 43 |
| 10, Sasser | 42 | 47 | 39 | 50 | 48 |
| 11, Blaster | 25 | 38 | 15 | 54 | 23 |

- **En Blaster, a 250, ni entero gana más que las disparadoras** (23 frente a 25): el bot cae antes del jefe en 37 de 60, ahorrando para montarlos; si llega, lo tumba en 71 s en vez de 181. Puede que a un jugador que espere a tener algo delante se le note menos (sin medir). Carmine lo deja en 250, confirmado al cerrar T-113. En Code Red el precio no cambia nada: ahí gana, probablemente, porque pasa por encima de lo que se cubre.
- **Infundirlo apenas se nota.** Con todo e infundido con fuego, hielo o escudo gana casi lo mismo que sin infundir (en Nimda, con 60 partidas, 41 con cualquiera frente a 43): infundir los cinco son 750 monedas que el bot no gasta en otra cosa. Dos motivos probables, sin medir por separado: la quemadura es pequeña al lado del daño de la vaina, y el bot ya lleva fuego y hielo en las disparadoras de ese carril.

**Lo que no se ha medido:** los niveles 11 a 15, y un jugador que infunda el Tirachinas en vez de sus disparadoras.

### Con la recarga de 0.45.2 (30 dic 2026)

Las mismas partidas (20 por caso) con la recarga de antes y con la de ahora. Los números de antes ya no son los de la tabla de arriba en los brotes 9 a 11, que han cambiado de niveles desde entonces. Donde no hay flecha, sale igual.

| Brote (nivel base) | Ballesta sin mejorar | Ballesta entera | Tirachinas recién hecho | Un paso en cada mejora | Tirachinas entero |
|---|---|---|---|---|---|
| 1, Creeper (1) | 18 (60 s) | 19 (61 s) | 19 (61 s) | 19 (61 s) | 19 (61 s) |
| 2, Elk Cloner (1) | 0 | 20 (19 s) → 20 (21 s) | 19 (81 s) → 13 (94 s) | 20 (73 s) → 17 (82 s) | 20 (51 s) → 20 (55 s) |
| 3, Brain (3) | 18 (41 s) → 16 (42 s) | 20 (18 s) | 20 (34 s) → 20 (35 s) | 20 (33 s) → 20 (34 s) | 20 (28 s) |
| 4, Morris (3) | 20 (68 s) | 20 (28 s) → 20 (29 s) | 20 (59 s) → 20 (60 s) | 20 (56 s) → 20 (59 s) | 20 (45 s) → 20 (48 s) |
| 5, Michelangelo (3) | 0 | 9 (66 s) → 9 (67 s) | 0 | 10 (131 s) → 3 (129 s) | 12 (127 s) → 12 (128 s) |
| 6, Melissa (3) | 18 (100 s) → 17 (101 s) | 20 (58 s) → 20 (59 s) | 20 (94 s) → 20 (96 s) | 20 (91 s) → 20 (94 s) | 20 (78 s) → 20 (80 s) |
| 7, Chernobyl (5) | 20 (106 s) → 20 (109 s) | 20 (69 s) → 20 (70 s) | 20 (90 s) → 20 (93 s) | 20 (91 s) → 20 (93 s) | 20 (78 s) → 20 (83 s) |
| 8, Code Red (5) | 0 | 20 (56 s) → 20 (59 s) | 20 (118 s) → 13 (140 s) | 20 (102 s) → 20 (120 s) | 20 (66 s) → 20 (72 s) |
| 9, Nimda (6) | 0 → 1 (119 s) | 19 (77 s) → 19 (78 s) | 8 (124 s) → 5 (123 s) | 10 (110 s) → 9 (113 s) | 15 (94 s) → 15 (100 s) |
| 10, Sasser (5) | 0 | 5 (71 s) → 4 (79 s) | 0 | 0 | 10 (103 s) → 10 (128 s) |
| 11, Blaster (6) | 0 | 0 | 0 | 0 | 4 (79 s) → 1 (99 s) |

- **Con todo mejorado casi no se nota:** gana lo mismo en nueve brotes. Baja de 5 a 4 la ballesta en Sasser y de 4 a 1 el Tirachinas en Blaster.
- **Recién hecho, el Tirachinas sí pierde:** en Elk Cloner y en Code Red baja de 19 y 20 a 13, y con un paso en Michelangelo, de 10 a 3.
- No se ha retocado ningún brote por esto: lo decide Carmine.

### Contra lo que vuela (T-126, 2 ene 2027)

El brote 12 ya vencido, sin dionea, con paraguas y el Tirachinas entero, 60 partidas por caso (`slammer.sim.ts`). Con dionea y sin Tirachinas se ganan las 60. El bot lleva dos columnas: con tres ahorra para las disparadoras y no llega a montarlo.

Para elegir la parte (TI-10), antes de que la vaina siguiera a Slammer de carril en carril. Con 40 partidas donde se dice:

| Parte del daño que le llega a lo que vuela | Base 10 | Base 11 |
|---|---|---|
| Nada | 0 | 3 |
| **40 % (elegida)** | 7 de 40 | 13 de 40 |
| La mitad | 8 | 33 |
| 60 % | 37 de 40 | 25 de 40 |
| Todo | 53 | 40 |

Como está en el juego, con el 40 % y siguiendo a Slammer:

| Qué lleva | Base 10 | Base 11 |
|---|---|---|
| Tirachinas entero y paraguas, sin dionea | 21 | 27 |
| Tirachinas entero y dionea, sin paraguas | 30 | 52 |
| Tirachinas entero, sin dionea ni paraguas | 0 | 7 |
| Los tres | 60 | 60 |

- **La dionea sigue mereciendo su hueco:** sin ella se gana menos de la mitad. Con el nivel base 11 va justo; si sube algún número del Tirachinas, hay que repetirlo.
- **El paraguas pierde peso al rejugarlo.** Con dionea y sin Tirachinas, sin él no se gana ninguna; con el Tirachinas entero, la mitad o más. Si a Slammer, arriba, le hiciera un tercio de eso, como la dionea (SM-16), serían 15 y 41. Sin decidir.
- **Los brotes 1 a 11 dan lo mismo que antes:** ahí no vuela nada.

## Elegir las cartas (T-112)

Hecho en la 0.40.0; cómo quedó, en `mecanicas/interfaz-y-progreso.md` y en la ADR-0034. Hasta el Tirachinas hay 5 cartas y se llevan todas. Con él son 6 y caben 5; desde el brote 12, 8. Antes de empezar un brote, el jugador elige.

- **Libertad total** (EC-01, Carmine, 26 dic 2026): de 1 a 5 cartas, las que quiera. Ninguna es obligatoria, tampoco la disparadora.
- **En el panel que ya existe,** el de los inventos ("Poderes del brote", `Loadout`), encima de ellos.
- **Se recuerda lo elegido,** en su propio hueco del perfil (EC-03), y vale en todos los brotes, también al rejugar los ya vencidos (EC-04).
- **La primera vez** salen marcadas las 5 de siempre y el Tirachinas dice "¡Nuevo!". Un tour enseña a quitar una carta y a poner otra (EC-05).
- **Al rejugar un brote con su jefe vencido,** todo lo que enseña está desde la ronda 1 (EC-06).
- **Lo que no se lleva no está:** sin la carta de fuego no hay mina de fuego ni se infunde fuego.
- **No se aconseja nada.** "Nada recomendado" (`guias/idiomas.md`): el panel no dice qué carta conviene en cada brote.

## Riesgos

- **Se parece a las plantas catapulta de Plantas contra Zombies,** que también lanzan por encima de los escudos, y con el hielo infundido más todavía. Quien prueba Rebrote ya dice que se le parece (T-071). Lo que lo separa: es un trasto de madera y no una planta con cara, no da a lo pegado, y lo que lanza son vainas, nunca verduras ni frutas.
- **Que deje sin sitio a la ballesta.** La ballesta atraviesa la fila entera, da a lo pegado, cuesta 100 menos y no depende del vivero. Si en T-111 una ballesta entera no compite con un Tirachinas entero, se baja la zona, no el daño.
- **Con el nivel base 15 se dispara:** unos 22.500 de daño por segundo con todo. Los jefes de los brotes 20 en adelante tienen que contar con ello.
- **Sin presentación, puede que nadie lo vea.** El "¡Nuevo!" de la mesa es lo único que lo dice. Si en las pruebas la gente no entra, Ada lo menciona en un comentario del brote 11.

## Decisiones

TI-01 a TI-05 en T-111, EC-01 a EC-06 en T-112, TI-06 a TI-09 en T-113, TI-10 y TI-11 en T-126 (cerradas).
