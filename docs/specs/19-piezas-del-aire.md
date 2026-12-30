# Las piezas del aire: antiaérea, paraguas y traca

Diseño del 28 dic 2026. Lo que se inventa para vencer a Slammer (`18-brote-12-slammer.md`) y luego vale en todos los brotes. Lo construyen T-117 a T-120 y T-126. Todos los números son PROVISIONAL.

## Lo que ya estaba decidido

- **15 dic 2026:** el paraguas es una montura: va encima de una planta o de un artilugio, sin gastar casilla ni elemento.
- **23 dic 2026:** las voladoras no cruzan, sueltan 3 cargas y se van (SL-01). Les dan la antiaérea y la traca, y nada más: ni semillas, ni virotes, ni granada, ni rueda, ni minas (SL-02). El Tirachinas, desde el 28 dic (abajo). La antiaérea es el pepinillo del diablo y cubre su carril y los dos de al lado (SL-03, SL-04). En la revancha, la antiaérea en la ronda 1 y el paraguas en la 3 (SL-05).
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
| Tirachinas | No, mientras salta | Sí, en su carril; la mitad de daño (TI-10, propuesta) |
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
- Los números: 150 de vida y 9 de daño por carga en el nivel 1. En el 10, 5476 y 329; una disparadora de un cañón de nivel 10 tiene 469. Con 6 de daño, la antiaérea dejaba de hacer falta (spec 18, "Simulación").

## La antiaérea: el pepinillo del diablo (T-118)

Hecha el 30 dic 2026: las reglas, como han quedado, en `mecanicas/plantas.md`.

Una planta de verdad, mediterránea, que dispara sus semillas a presión. Es de Patty.

| Qué | Valor de partida |
|---|---|
| Precio | 150 monedas |
| Daño | 1905 en el nivel 1 y 20.478 en el 10 (AE-05) |
| Cadencia | Un tiro cada 1,2 s |
| Alcance | Su carril y los dos de al lado, a todo lo ancho, también a la que ya pasó |
| Vida | 300 |

- **Tiene su propio nivel (AE-03, Carmine, 30 dic 2026):** del 1 al 10, permanente, en el Laboratorio de Patty y con semillas (69.000 en total, AE-06). Ni el nivel base la sube ni se sube en la partida. Primero iba a nacer con el nivel base.
- **Ojo con las simulaciones de la spec 18:** se hicieron con la antiaérea en el nivel base, con 1905 de daño en el 10 y 2438 en el 11. La de ahora hace 1905 recién conseguida, igual que aquella en el nivel base 10; en el 11 y más pega algo menos hasta que se sube al 3. T-121 y T-123 repiten la prueba con la de verdad.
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
- **Contra Dropper aún no hay partida que simular:** no sale en ningún brote. Lo miden T-121 y T-123.

## El paraguas (T-119)

De chapa, de Ada. La primera montura.

| Qué | Valor de partida |
|---|---|
| Precio | 75 monedas |
| Aguanta | 5 golpes |

- **Para:** las cargas de Dropper, los picados de Slammer y de sus copias, y la gota de metal de Chernobyl (CH-11).
- **No para nada más** (Carmine, 28 dic 2026): ni mordiscos, ni lo que llega de frente por el aire (escupitajos, versos y los disparos de Spotter y Blaster). Para eso está el escudo.
- **Tampoco para a un jefe entero que cae encima** (Creeper, Brain, Michelangelo, Melissa). Slammer rebota porque es minúsculo (PG-04, propuesta).
- **Se pone arrastrando la carta** sobre una planta o un artilugio, como quien infunde. Encima de una mina o un muro, no.
- **Va con la planta:** si se recoloca, se recoloca con ella; si se fusiona, queda el que más aguante; si se arranca o cae, se pierde.
- **Se ve cuánto le queda** sin números: una varilla rota por golpe.

## La traca (T-120)

Un ingenio de Ada: una ristra de petardos que se enciende en una casilla, sube, revienta y cae en chispas. Da a todo lo que haya en 3 × 3, arriba y abajo.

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

## El Tirachinas alcanza a lo que vuela (T-126)

Carmine, 28 dic 2026. Hasta entonces era que no (SL-11), para que la antiaérea no se quedara sin sitio. La simulación dice que el temor era bueno y cómo evitarlo:

| Brote 12 sin antiaérea, con paraguas y el Tirachinas entero | Base 10 | Base 11 |
|---|---|---|
| Da al aire con todo su daño | 53 de 60 | 53 de 60 |
| **Da al aire con la mitad** | **15** | **19** |
| No da al aire | 0 | 0 |
| Para comparar: con antiaérea y sin Tirachinas | 47 | 59 |

- **Con todo su daño jubila a la antiaérea** en cuanto está mejorado: cuesta más, pero además pega en el suelo.
- **Con la mitad (TI-10, propuesta)** ayuda y no la sustituye. Quien no lleve la antiaérea tiene una salida en los brotes que vengan.
- **Solo en su carril.** La antiaérea cubre tres: esa es la diferencia que se ve en el tablero.

## Cuántas cosas lleva el jugador

Con estas son 8 cartas para 5 huecos (disparadora, fuego, hielo, escudo, ballesta, Tirachinas, antiaérea y paraguas), y 7 inventos e ingenios para una mochila de 2 a 4. Hasta la sexta carta (LC-15, brote 16), llevar la antiaérea y el paraguas deja tres libres.

## Decisiones

DR-01 a DR-04 en T-117 (cerradas: se llama Dropper, es la libélula con un saco de tuercas y sus números son estos), AE-01 a AE-06 en T-118 (cerradas), PG-01 a PG-07 en T-119, TK-01 a TK-05 en T-120 y TI-10 y TI-11 en T-126.
