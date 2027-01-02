# Las piezas del aire: antiaérea, paraguas y traca

Diseño del 28 dic 2026. Lo que se inventa para vencer a Slammer (`18-brote-12-slammer.md`) y luego vale en todos los brotes. Lo construyen T-117 a T-120 y T-126. Todos los números son PROVISIONAL.

## Lo que ya estaba decidido

- **15 dic 2026:** el paraguas es una montura: va encima de una planta o de un artilugio, sin gastar casilla ni elemento.
- **23 dic 2026:** las voladoras no cruzan, sueltan 3 cargas y se van (SL-01). Les dan la antiaérea y la traca, y nada más: ni semillas, ni virotes, ni granada, ni rueda, ni minas (SL-02). El Tirachinas, desde el 28 dic (abajo). La antiaérea (primero, el pepinillo del diablo; desde el 31 dic, la dionea) cubre su carril y los dos de al lado (SL-03, SL-04). En la revancha, la antiaérea en la ronda 1 y el paraguas en la 3 (SL-05).
- **28 dic 2026:**
  - La traca pasa a ser el premio de vencer a Slammer (iba a poderse hacer desde el brote 11), y espanta a las voladoras (TK-02).
  - El paraguas para solo lo que cae de arriba (PG-07).
  - **El Tirachinas sí alcanza a lo que vuela** (cambia SL-11), pero en el brote 12 no se puede elegir hasta vencer a Slammer (PZ-06).

## Volar no es saltar

Hoy lo que está en el aire es alguien a mitad de un salto (Creeper, Brain, Skipper, Melissa) y no le da nada. Las voladoras son otra cosa: **viven arriba.**

| | Salta | Vuela |
|---|---|---|
| Quién | Creeper, Brain, Skipper, Melissa | Dropper, Slammer y sus copias |
| Semillas, virotes, granada, rueda, minas, abrojos | No, mientras salta | Nunca |
| Tirachinas | No, mientras salta | Sí, en su carril; el 40 % de su daño (TI-10) |
| Antiaérea | No (AE-04) | Sí |
| Traca | Sí | Sí |
| Lo para un muro | Al caer | Nunca |

**Por qué la antiaérea no tira a los que saltan (AE-04, cerrada el 30 dic 2026):** así no cambia nada de los brotes 1 a 11. El 2, el 3 y el 4 los decide solo Carmine (regla 21).

## Dropper, la que suelta (T-117)

Hecha el 29 dic 2026: las reglas, como han quedado, en `mecanicas/enemigos.md`.

- Cruza su carril por arriba, de derecha a izquierda, a 0,7 casillas por segundo: unos 13 segundos.
- Suelta una carga sobre cada una de las tres primeras cosas que disparan que encuentra en su carril. Luego se va.
- La carga tarda 1,2 s en caer, con su sombra en la casilla. Cae en la casilla, no en la planta: si ya no hay nada, falla.
- Si llega al final sin haberlas soltado, se va igual. **Irse no quita vidas ni da monedas.** Derribarla da 25.
- Los números: 150 de vida y 15 de daño por carga en el nivel 1 (9 hasta T-121; Carmine, 31 dic 2026). En el 10, 5476 y 548; una disparadora de un cañón de nivel 10 tiene 469. Con 9, la antiaérea no hacía falta (spec 18, "Simulación con las piezas de verdad").

## La antiaérea: la dionea (T-118)

Hecha el 30 dic 2026: las reglas, como han quedado, en `mecanicas/plantas.md`.

Una planta carnívora de verdad que se cierra de golpe y dispara las espinas de su borde. Es de Patty. Hasta la 0.47.1 era el pepinillo del diablo; al cambiarla no cambió ninguna regla ni número.

| Qué | Valor de partida |
|---|---|
| Precio | 150 monedas |
| Daño | 1905 en el nivel 1 y 20.478 en el 10 (AE-05) |
| Cadencia | Un tiro cada 1,2 s |
| Alcance | Su carril y los dos de al lado, a todo lo ancho, también a la que ya pasó |
| Vida | 300 |

- **Tiene su propio nivel (AE-03, Carmine, 30 dic 2026):** del 1 al 10, permanente, en el Laboratorio de Patty y con semillas (69.000 en total, AE-06). Ni el nivel base la sube ni se sube en la partida. Primero iba a nacer con el nivel base.
- **Ojo con las simulaciones de la spec 18:** se hicieron con la antiaérea en el nivel base, con 1905 de daño en el 10 y 2438 en el 11. La de ahora hace 1905 recién conseguida, igual que aquella en el nivel base 10; en el 11 y más pega algo menos hasta que se sube al 3. T-121 la repitió con la de verdad (spec 18); falta la pelea con Slammer (T-123).
- **Primero las tropas y las copias; Slammer, el último.** Si no, el jefe haría de escudo.
- **Contra lo que va por el suelo no hace nada.** Es su precio, y su ficha lo dice.
- **Ni se infunde ni se fusiona (AE-02, cerrada).** Una cosa nueva cada vez.
- **Con dos basta:** en los carriles 2 y 4 cubren los cinco.

### Simulación

`src/game/sim/antiair.sim.ts` (30 dic 2026): el bot de referencia de cada brote (`sim/reference.ts`), sin ella y con dos en los carriles 2 y 4 desde la ronda 4. 20 partidas por caso; entre paréntesis, lo que dura la pelea ganada con el jefe.

| Brote | Sin ella | Con dos | Sembradas al llegar el jefe |
|---|---|---|---|
| 1, Creeper | 18 (55 s) | 18 (55 s) | 2 |
| 2, Elk Cloner | 13 (92 s) | 11 (93 s) | 2 |
| 3, Brain | 20 (30 s) | 19 (31 s) | 2 |
| 4, Morris | 20 (72 s) | 20 (77 s) | 2 |
| 5, Michelangelo | 0 | 0 | 0 |
| 6, Melissa | 20 (86 s) | 20 (87 s) | 2 |
| 7, Chernobyl | 20 (92 s) | 20 (92 s) | 0 |
| 8, Code Red | 11 (136 s) | 8 (136 s) | 2 |
| 9, Nimda | 16 (97 s) | 15 (93 s) | 1,9 |
| 10, Sasser | 0 | 0 | 0,2 |
| 11, Blaster | 0 | 0 | 0 |

- **En los brotes 1 a 11 no dispara ni una vez:** no vuela nadie. Lo comprueba la simulación.
- **Llevarla allí no ayuda y cuesta poco:** 300 monedas y dos casillas. En 20 partidas, de una a tres victorias menos en los brotes 2, 3, 8 y 9, y ninguna diferencia en los demás.
- **Donde pone 0 sembradas, el dato no dice nada de ella:** en Chernobyl el bot evita las casillas que se van a fundir, y en Michelangelo, Sasser y Blaster casi nunca llega a sembrarla (los tres los pierde siempre, con ella y sin ella).
- **Contra Dropper,** en el brote 12 (T-121, `slammer.sim.ts`): decide quién pasa la ronda 4 con el nivel base 10. Los números, en la spec 18.

## El paraguas (T-119)

Hecho el 30 dic 2026: las reglas, como han quedado, en `mecanicas/artilugios.md`. De chapa, de Ada. La primera montura (ADR-0035).

Lo que cambió Carmine ese día frente a este diseño:

- **Tiene vida y no cuenta golpes** (iban a ser 5): 3000 en el nivel 1, y cada cosa le quita la suya (PG-08).
- **Tiene cinco niveles** en el Taller de Ada (PG-09).
- **También para a un jefe entero que cae encima** (PG-04): Creeper le quita 3500; Michelangelo y Melissa, 2950, y rebotan. Brain no golpea nada al caer.
- **Slammer le quita 500** (T-123): seis picados en el nivel 1. Sus copias, otros 500 (PG-08b, 1 ene 2027).

### Simulación del paraguas

`src/game/sim/umbrella.sim.ts` (30 dic 2026): el bot de referencia de cada brote, sin él, con el de nivel 1 y con el de nivel 5. 20 partidas por caso. Cubre lo que está a punto de recibir algo de arriba. Contra Michelangelo y Melissa el bot no esquiva la casilla marcada: si la dejara libre, no habría nada que cubrir.

| Brote | Sin él | Nivel 1 | Nivel 5 | Golpes que para por partida (1 y 5) |
|---|---|---|---|---|
| 1, Creeper | 18, 2,7 vidas | 19, 2,9 vidas | 19, 2,9 vidas | 2,4 y 3,1 |
| 2, Elk Cloner | 13 | 13 | 13 | 0 |
| 3, Brain | 20 | 20 | 20 | 0 |
| 4, Morris | 20 | 20 | 20 | 0 |
| 5, Michelangelo | 0 | 0 | 0 | 0 |
| 6, Melissa | 20 | 20 | 20 | 0,8 y 0,8 |
| 7, Chernobyl | 20 | 20 | 20 | 0 |

- **Nunca sale peor,** y en los brotes 2, 3 y 4 las partidas son idénticas: allí no cae nada de arriba. Lo comprueba la simulación.
- **Creeper sale algo más fácil:** una victoria más de 20, que está dentro del ruido. Melissa aplasta menos: de 1,2 piezas por partida a 0,4.
- **Donde para 0, el dato no dice nada de él.** A Michelangelo este bot lo pierde siempre, y ni en su partida ni en la de Chernobyl llega a cubrir algo a tiempo.
- **Contra Dropper (T-121), con dioneas no se nota:** con él y sin él pasan todas las partidas (spec 18). Contra Slammer, que es para lo que está (T-123), sí: sin él no se gana ninguna de 60 con el nivel base 10 ni con el 11; con él, todas.

## La traca (T-120)

Un ingenio de Ada: un farolillo de papel con petardos (TK-06, Carmine, 31 dic 2026) que se enciende en una casilla, sube, revienta y cae en chispas. Da a todo lo que haya en 3 × 3, arriba y abajo.

**El problema.** Con los niveles de este brote, una traca de nivel 1 que hace la mitad que la granada (300) no le hace nada a una Dropper de nivel 10 (5476). El premio llegaría siendo un petardo mojado.

**La salida (TK-02, Carmine, 28 dic 2026): la traca espanta.** Además del daño, **toda voladora que alcanza suelta el vuelo y se va,** sin soltar lo que le quedaba. A Slammer lo tumba 5 s, como un paraguas; a una copia la rompe. Vale igual en el nivel 1 que en el 5 y en cualquier brote que venga.

| Nivel | Daño arriba y abajo | Subir cuesta |
|---|---|---|
| 1 | 300 | Regalada |
| 2 | 540 | 30 engranajes |
| 3 | 972 | 50 |
| 4 | 1750 | 80 |
| 5 | 4899 | 120 |

- **La espantada no da monedas,** igual que la que se va sola.
- **Una carga por partida,** como los otros ingenios.
- **Prestada en la revancha:** nivel 1 y sin ocupar mochila. Al vencer a Slammer es del jugador.
- **Vale para quien no lleve la antiaérea** en los brotes que vengan (SL-02).
- **Regalada y hecha** (TK-04, Carmine, 31 dic 2026): no se fabrica. Su hoja sale en el Taller cuando ya es del jugador.
- **Da a los que saltan** (TK-05, Carmine, 31 dic 2026), con su daño y sin espantarlos.

Cómo quedó en el juego, en `mecanicas/artilugios.md` ("La traca de Ada").

## El Tirachinas alcanza a lo que vuela (T-126)

Carmine, 28 dic 2026. Hasta entonces era que no (SL-11), para que la antiaérea no se quedara sin sitio. La simulación dice que el temor era bueno y cómo evitarlo:

| Brote 12 sin antiaérea, con paraguas y el Tirachinas entero | Base 10 | Base 11 |
|---|---|---|
| Da al aire con todo su daño | 53 de 60 | 53 de 60 |
| **Da al aire con la mitad** | **15** | **19** |
| No da al aire | 0 | 0 |
| Para comparar: con antiaérea y sin Tirachinas | 47 | 59 |

- **Con todo su daño jubila a la antiaérea** en cuanto está mejorado: cuesta más, pero además pega en el suelo.
- **Con la mitad** ayudaba y no la sustituía. Medido otra vez con el juego de verdad se quedó en el **40 %** (TI-10, Carmine, 2 ene 2027): los números, en `17-tirachinas.md` ("Contra lo que vuela"). Quien no lleve la antiaérea tiene una salida en los brotes que vengan.
- **Solo en su carril.** La antiaérea cubre tres: esa es la diferencia que se ve en el tablero.

## Cuántas cosas lleva el jugador

Con estas son 8 cartas para 5 huecos (disparadora, fuego, hielo, escudo, ballesta, Tirachinas, antiaérea y paraguas), y 7 inventos e ingenios para una mochila de 2 a 4. Hasta la sexta carta (LC-15, brote 16), llevar la antiaérea y el paraguas deja tres libres.

## Decisiones

DR-01 a DR-04 en T-117 (cerradas: se llama Dropper, es la libélula con un saco de tuercas y sus números son estos), AE-01 a AE-06 en T-118 (cerradas), PG-01 a PG-11 en T-119 (cerradas), TK-01 a TK-06 en T-120 (cerradas) y TI-10 y TI-11 en T-126 (cerradas).
