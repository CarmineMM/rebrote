# Brote 5: Michelangelo

Diseño del quinto brote, el primero del segundo acto, acordado con Carmine el 9 dic 2026. Lo construyen T-053 a T-058: el brote en preparación (T-053), el escenario (T-054), la música (T-055) y el jefe con sus rondas (T-056, 0.18.0) ya están, la cinemática de la salida y el comentario de Patty (T-057, 0.18.1) y la ruta (T-058, 0.18.2) también. Lo que dice "decidido" lo decidió Carmine; los números son un punto de partida y se ajustan con `npm run sim`.

## Idea

Boxer, Patty y el jugador salen del refugio. Afuera, en medio del campo, les espera una estatua dormida que avanza una casilla cada vez que cambia la ronda y aplasta lo que encuentra. No se la puede vencer dormida: solo cuando despierta, en la última ronda.

Es el brote de **la paciencia**. Los anteriores se resolvían con potencia de fuego; este pide pensar dónde sembrar, porque lo que esté en el camino de la estatua desaparece.

## El original (1992)

Michelangelo era un virus de sector de arranque. Viajaba en disquetes y pasaba todo el año dormido, sin hacer nada. Cada 6 de marzo, el cumpleaños del pintor y escultor, despertaba al arrancar el equipo y sobrescribía el principio del disco duro. Antes de la fecha hubo pánico en las noticias, y se habló de millones de equipos infectados que luego no fueron tantos.

**No es un gusano:** es de la familia de Elk Cloner y Brain.

## Lo nuevo para el jugador

- **El tope de nivel de las plantas sigue en 5** hasta que Carmine diga el nuevo máximo (9 dic 2026). En T-035 se había decidido subirlo a 10 en este brote.
- **Un escenario nuevo** para todo el segundo acto: la placa de circuito reconquistada por las plantas, en el campo abierto (hecho, T-054, 0.17.10).
- **Una música de ronda nueva**, más heroica (decidido, T-055).
- Ninguna planta ni invento nuevo (MI-12, cerrada con la recomendación el 10 dic 2026): lo nuevo del acto es el escenario, la música y el propio jefe.

## Tropas

Sin tropas nuevas. Como Michelangelo es de la familia de los virus de arranque, vuelven las de Elk Cloner y Brain con el color de Michelangelo (cerrada con la recomendación el 9 dic 2026, B5-01 de T-053): Copycat, Copycat acorazado, Copycat escupidor, Minstrel, Lurker, Lurker escupidor, Lurker acorazado y Skipper. Los gusanos no vuelven. Conservan su nombre y sus reglas (ADR-0024).

Su color es Mármol blanco, con vetas grises (B5-02, elegido por Carmine el 9 dic 2026 en `/proposals/variantes.html`): la piedra de la estatua, y lo contrario de Sombra, el de Morris.

## En preparación (T-053) y con su jefe (T-056)

El brote existió desde la 0.17.9 sin jefe (`boss: null`), con un guion provisional de 3 rondas, y solo se jugaba con `?brote=5` en desarrollo. Desde T-056 (0.18.0) tiene a Michelangelo y sus 5 rondas, y se abre al vencer a Morris (la ruta lo da por el que toca, al otro lado de la puerta del refugio, T-058). Empieza con 600 monedas (B5-03, como el brote 4) y trae todo lo de los brotes 1 a 4. El tope de nivel de las plantas sigue en 5, como en los brotes 1 a 4, hasta que Carmine diga el nuevo máximo. Desde T-055 (0.17.11), sus rondas suenan con la música del viaje, más heroica, y su jefe con la de siempre. Los brotes 1 a 4 no cambian (`npm run sim` da lo mismo).

## El jefe: Michelangelo, el Paciente (decidido por Carmine)

Decisiones MI-01 a MI-14 cerradas por Carmine el 10 dic 2026: todas con la recomendación de T-056, salvo MI-11 (el nivel de las tropas, abajo, en "Dificultad"). Reglas en `01-mecanicas.md` ("Jefe: Michelangelo"); valores, como PROVISIONAL en `ENEMIES.michelangelo` y `MICHELANGELO` de `balance.ts`; reglas de ronda en `src/game/core/statue.ts` y de combate en `stepCombat`, con su test (`michelangelo.test.ts`).

### Dormido: la estatua

- **Aparece al empezar el ataque de la ronda 1** (MI-01), en la columna más alejada de la salida, la 9 contando desde la salida (la 8 contando desde 0; hasta T-061, la 7), y en un carril al azar, y se duerme: una estatua de mármol. Su casilla ya se ve agrietada en la preparación de la ronda 1.
- **Lo resiste todo (MI-03).** Tiene 4000 de vida (4400 con la fuerza de todos), que las balas, la quemadura y la granada bajan; al llegar a cero la recupera entera con un 8 % más por cada disparadora sembrada en ese momento (sobre la que tenía). Dormido no se le puede vencer.
- **Pero se le puede tumbar (T-061, MT-01 a MT-03, Carmine, 13 dic 2026).** Si se vacía durante el ataque de una ronda que no es la última, la ronda se acaba en el acto: las tropas del tablero caen con su moneda de siempre y lo que faltaba por salir ya no sale, y se paga de golpe con un 30 % más («¡Premio por rapidez!»). Es el premio por tumbarlo deprisa. En la ronda final, mientras duerme, suelta 25 monedas como un enemigo al caer y la ronda sigue.
- **Las balas chocan con ella (MI-04):** tapa su carril para lo que viene detrás. Las plantas solo le disparan durante el ataque. Las tropas pasan por su casilla sin pararse.
- **Las minas no la detectan mientras duerme (MI-13).** Si estalla una cerca, la daña como a todos.
- **Ocupa su casilla:** ahí no se siembra, no se recoloca ni cabe el muro de hielo, que tampoco la mueve.
- **En cada cambio de ronda salta (MI-06 a MI-08):** al empezar la preparación se agrieta la casilla a la que va a saltar (una columna más cerca de la salida y el carril de arriba o el de abajo, al azar; en los carriles de los bordes, el único que tiene al lado), y al empezar el ataque salta ahí y aplasta lo que haya (disparadora, mina, muro o bloque de hielo), sin devolver nada. Ni un muro ni un escudo lo paran; una tropa que esté en la casilla sigue a lo suyo. Nunca sale del jardín dormida. Al caer dice: "Si nunca arranca, nunca existió." (en inglés: "If it never boots, it never existed.").
- La frase juega con dos sentidos de "arrancar": el arranque del equipo, donde vivía el virus real, y arrancar una planta.
- **La casilla marcada** se ve con grietas, un borde ámbar que late y una silueta transparente de la estatua encima, también a 568 × 320. Da tiempo a arrancar o recolocar lo que haya.

### Despierto: la última ronda

- **Al final de la última ronda despierta (MI-05)**, cuando su guion lo dice, con su escolta: se le encienden las grietas y los ojos, y la vida deja de recuperarse. Su barra pasa de "Dormido · se recupera" a "¡Despierto!".
- **Su vida es el 60 % de la vida entera de Morris** (MI-05, a): 10.800, 11.880 con la fuerza de todos.
- **Camina recto hacia la salida (MI-09), despacio (0,06 casillas por segundo), mordiendo al paso lo que toca sin pararse (MI-10)**, como Morris: mientras muerde avanza a la mitad (mordisco de 88 cada 1,2 s, con la fuerza de todos). Tampoco se para ante un escudo.
- **Solo le alcanzan las disparadoras que tiene delante en su carril:** con 5 rondas despierta en la columna 4 (la 5 desde la salida), así que caben cuatro (T-061: hasta entonces despertaba en la 2, con sitio para dos, que no bastaban para defenderse; regla de las tres columnas en `mecanicas/jefes.md`). Con dos de 3 cañones y nivel 5 pegadas a la salida, una de hielo (lo frena a él y a sus mordiscos) y una de fuego, cae en 49 s; con dos normales, en 70 s. Las minas en su carril y en los de al lado y la granada ayudan.
- **Si cruza el jardín, se pierde la partida,** como con los otros jefes. Si cae, caen todos con él y se gana el brote.

### Cómo se ve y se oye (T-056)

- **Aspecto (MI-14):** tres propuestas en `/proposals/jefes.html` (abre con ellas): A, un bicho regordete de mármol sentado sobre un pedestal con una placa en forma de disquete y la fecha 6·III; B, un escarabajo tumbado sobre una losa con el caparazón tallado en pistas, como un disco; C, una polilla con las alas plegadas sobre un capitel. Carmine eligió la A, el pedestal, el 10 dic 2026 (`STATUE_DESIGN` en `src/game/view/michelangeloArt.ts`); las otras se quedan como referencia. Ninguna copia una escultura conocida: es un bicho.
- Dormido respira y suelta alguna "z"; las balas le arrancan polvo de mármol; al vaciarse destella; salta en una parábola y cae con un golpe; despierto se mece al andar. Al caer se desmorona en esquirlas. Habla en un bocadillo de placa de piedra.
- **Sonidos:** la casilla que se agrieta (`statueMark`), el golpe al caer (`statueLand`), el destello al vaciarse (`statueRefill`), el despertar (`statueWake`), su voz (`michelangeloTalk`) y cómo se desmorona (`michelangeloDefeated`), con sus alternativas en `/tests/sonidos.html`.

### Lo que lo distingue

Creeper cambia de carril saltando; Elk Cloner ataca de lejos; Brain no se deja ver; Morris te entierra en número. Michelangelo es la amenaza que se ve venir durante todo el brote y que no se puede parar: solo prepararse.

## Rondas

Pocas y largas (MI-02: 5), las justas para que la estatua llegue cerca de la salida y el jugador se defienda ahí.

| Columna de partida (contando desde la salida) | 4 rondas | 5 rondas |
|---|---|---|
| 5 (el centro) | Empieza la última en la columna 2 | Empieza la última en la columna 1, pegado a la salida |
| 6 | Columna 3 | Columna 2 |
| 7 | Columna 4 | Columna 3 |
| 9 (la más alejada) | Columna 6 | Columna 5 |

Cada cambio de ronda la acerca una columna. Decidido (MI-01 y MI-02): 5 rondas y aparecer en la columna 7, para que la pelea final tenga tres casillas de recorrido. Cambiado en T-061 (MT-04, Carmine, 13 dic 2026): aparece en la 9, la más alejada, y empieza la última en la 5, con las cuatro primeras libres para sembrar (la regla pide al menos tres).

El guion (T-056, en `OUTBREAKS` de `balance.ts`), sin gusanos (B5-01) y con las tropas desde el nivel 4 (MI-11):

| Ronda | Qué trae | Niveles | Dureza (`roundThreat`) |
|---|---|---|---|
| 1 | Los tres Copycat, pocos a la vez. La estatua aparece al empezar el ataque | Del 2 al 3 (`from2to3`) | 126 |
| 2 | El Minstrel y los tres Lurker | Del 2 al 4 (`from2to4`) | 199 |
| 3 | El Skipper, de uno en uno al principio, con todo lo demás | Del 2 al 4, más altos (`from2to4Strong`) | 218 |
| 4 | Todo mezclado. Michelangelo se prepara (`bossPreparing`: Boxer cuenta quién fue el de verdad; nadie se prepara a la derecha) | Del 2 al 5 (`high`) | 329 |
| 5 | Tropas y, a los 54 s, despierta con su escolta: un Lurker acorazado de nivel 5 en los carriles 0, 2 y 4, con su grito, y dos Minstrel de nivel 5. Luego, refuerzos mientras vive | Del 2 al 5; escolta, 5 | 306 |

Para comparar, el brote 4 va de 183 a 1132 y el 3, de 86 a 1230: el 5 tiene menos tropas, pero más fuertes.

## Historia

- **Al empezar el brote, la cinemática de la salida del refugio** (T-057, hecha). Cinco planos: Patty carga la carretilla de macetas, Boxer abre la puerta del refugio, salen y ven el cielo (y, de lejos, en la torre, los ojos de ella), el camino por delante con una estatua dormida a lo lejos, y el rótulo "Segunda parte: el viaje". Guion final en `04-historia.md`.
- **Ronda 2, comentario de Patty, sin parar el juego:** "No te confíes. Aquí fuera ya no hay muros que nos protejan." Va en la ronda 2 porque en la 1 ya está la cinemática, y un comentario nunca coincide con una viñeta (regla de `REMARKS`).
- **Lo que cuenta Boxer del Michelangelo real,** en la preparación de la ronda 4, cuando se prepara para despertar (`story.lore.michelangelo`, T-032): "¡Michelangelo va a despertar! En 1992 dormía todo el año en los disquetes… y despertaba cada 6 de marzo." (T-056).
- **La ruta** marca la salida del refugio entre el brote 4 y el 5 (T-058, hecha): los brotes 1 a 4 en el tramo "El refugio", dentro de una valla de jardín; entre el 4 y el 5, la puerta con el cartel "Saliendo del refugio", cerrada hasta vencer a Morris; desde el 5, el tramo "El viaje", afuera, con el suelo recorrido de placa reconquistada (RS-01 a RS-03, la recomendación).

## Dificultad

- **Nivel de las tropas (regla 14, MI-11, decidido por Carmine el 10 dic 2026):** ninguna baja del nivel 2 y, de ahí, sube ronda a ronda con tablas propias del brote: 2 o 3 en la ronda 1 (más probable el 2), del 2 al 4 en la 2 y, más altos, en la 3, y del 2 al 5 en la 4 y la 5 (`high`, la de los brotes de antes). La escolta del final lleva el 5. Escala de 0.30.18: un nivel vale dos de los de antes, con la misma fuerza (`mecanicas/enemigos.md`): hasta entonces, del 4 al 9 y la escolta, el 10.
- **Objetivo:** que un jugador sin mejoras del Vivero pueda ganar si siembra con cabeza. La simulación lo mide con nivel base 1, 3 y 5 (abajo): los bots no lo consiguen.

### Simulación (T-056)

`npm run sim` (`outbreaks.sim.ts`, "brote 5"), 10 partidas por caso, con el bot de área y 3 cañones del brote 4 (`area` en `bot.ts`): uno sin mirar la estatua y otro que mira la casilla marcada (`statue: 'dodge'`): no siembra en ella, arranca lo que haya y, en las rondas de antes del combate, pone la puerta contra los Skipper justo delante de donde va a caer (detrás de la estatua las balas no llegan). Los bots saben del brote 3 poner muros contra lo que salta y lo oculto, pero no preparan el carril de la estatua para la pelea final.

| Bot | Sin mejoras | Nivel base 3 | Nivel base 5 |
|---|---|---|---|
| Área, 3 cañones, sin mirar la estatua | 0 de 10: 5 caen en la ronda 1, 4 en la 4 y 1 en la 5 | 0 de 10: 5 en la 4 y 5 en la 5 | 0 de 10: 1 en la 4 y 9 en la 5 |
| Área, 3 cañones, mirando la casilla marcada | 0 de 10: 5 en la 1, 3 en la 4 y 2 en la 5 | 0 de 10: 5 en la 4 y 5 en la 5 | 0 de 10: 1 en la 4 y 9 en la 5 |
| Disparadoras con escudo de puerta, mirando la casilla | — | 0 de 10: 3 en la 4 y 7 en la 5 | 0 de 10: 1 en la 4 y 9 en la 5 |

- **Lo que pide la task se cumple:** entre los tres niveles base, la estatua aplastó 12 plantas al bot que no la mira y ninguna al que arranca lo de la casilla marcada.
- **Nadie gana:** con las tropas desde el nivel 4, sin mejoras la ronda 1 ya tumba a la mitad (las disparadoras nacen de nivel 1 y no da para subirlas). Con nivel base 3 o 5 se llega a la ronda 5 y ahí se pierden las vidas con la escolta y las tropas de nivel 5 a 9. Doblar el saldo inicial (1200) no cambió casi nada. Con una escolta más ligera (dos acorazados y sin Minstrel), el bot con nivel base 5 llegaba a la estatua despierta en 5 de 10 partidas y la estatua cruzaba: el bot no la prepara.
- **El combate final se gana preparándolo** (prueba aparte, "el combate final se gana preparando su carril"): con la estatua despierta en la columna 2 y dos disparadoras de 3 cañones y nivel 5 delante, una de hielo y una de fuego, cae en 66 s; con dos normales, cruza en 57 s. Con 0,1 casillas por segundo cruzaba en 38 s incluso con hielo y fuego: por eso anda a 0,06 y muerde 80 (MI-05 fija su vida, no su paso).
- **Pendiente de Carmine:** si el brote tiene que poder ganarse sin mejoras, o con nivel base 3 como Morris, las palancas que no están decididas son la escolta (composición), el número de tropas de las rondas 4 y 5 y el saldo inicial (B5-03). Las decididas que más pesan son MI-11 (nivel mínimo 4) y MI-05 (11.880 de vida; desde T-061, con cuatro casillas delante).

### Simulación (T-061)

La misma, con la estatua apareciendo en la columna más alejada y tumbándose antes de la ronda final (10 partidas por caso; el bot no busca tumbarla, la tumba al dispararle). `tumbadas`: rondas acabadas así entre las 10 partidas.

| Bot | Sin mejoras | Nivel base 3 | Nivel base 5 |
|---|---|---|---|
| Área, 3 cañones, sin mirar la estatua | 0 de 10 (3 caen en la ronda 1, 7 en la 5) · 13 tumbadas, 340 monedas de media | 0 de 10 (todas en la 5) · 22 tumbadas, 295 de media | 0 de 10 (todas en la 5) · 31 tumbadas, 260 de media |
| Área, 3 cañones, mirando la casilla marcada | Igual | Igual | 1 de 10 (la primera partida ganada del brote) · 31 tumbadas |
| Disparadoras con escudo de puerta, mirando la casilla | — | 0 de 10 · 25 tumbadas | 0 de 10 · 30 tumbadas |

- **Las rondas de antes duran menos:** el ataque de las rondas 2 a 4 baja de 102-159 s a 30-88 s, porque se acaban al tumbarla. Con nivel base 3 y 5 la partida baja de 10-11 min a 8-9 min; sin mejoras sube algo (de 6 a 7 min), porque más partidas llegan a la ronda 5.
- **La pelea final dura más** (de 76-98 s a 102-125 s de media) y la estatua ya no cruza en ninguna: se pierden las vidas con las tropas y la escolta de la ronda 5, como antes.
- **El combate final por sí solo ya no exige prepararlo:** despierta en la columna 4 y dos disparadoras de 3 cañones y nivel 5 pegadas a la salida la tumban, normales en 70 s y con hielo y fuego en 49 s (antes, en la columna 2, las normales no podían).
- Lo aplastado no cambia: ninguna planta al bot que mira la casilla marcada (19 al que no; 12 antes).
- Sigue pendiente de Carmine si el brote tiene que poder ganarse sin mejoras o con nivel base 3 (ver arriba): la dificultad está en las tropas de la ronda 5, no en la estatua.

## Riesgos de diseño

- **Perder plantas sin aviso frustra.** Por eso la casilla a la que va a saltar se marca durante la preparación (MI-06): hay tiempo para arrancar o recolocar lo que haya.
- **Disparar a una estatua que no se puede vencer es tirar balas.** Las balas chocan con ella y su carril queda tapado para lo que viene detrás (MI-04). La simulación lo confirma: los Skipper y los Minstrel que se quedan detrás de la estatua no reciben balas; contra los primeros sirve una puerta justo delante de donde va a caer, y contra los segundos, las minas y la granada.
- **¿Para qué crece su vida?** Vaciarla antes de la ronda final la tumba y acaba la ronda con premio (T-061); en la final suelta 25 monedas (MI-03). Como crece un 8 % por disparadora, con el tablero lleno cuesta más cada vez: en la simulación de T-061, el bot con nivel base 5 la tumba unas tres veces por partida y el de nivel base 1, poco más de una.
- **Pocas rondas, pocas semillas.** Un brote de 5 rondas paga menos que uno de 9 (4 rondas superadas, más el jefe). No se ha tocado (T-056): queda para cuando se revise la economía del segundo acto.
- **Regalo de consuelo (T-066, 14 dic 2026).** Por lo difícil que es, perder la pelea final contra Michelangelo regala 500 semillas la primera vez y 800 la segunda, esta solo si aún no se le ha vencido (T-072); después, nada (regla en `mecanicas/interfaz-y-progreso.md`, "Semillas").
- **El escenario nuevo puede apagar efectos** pensados para el césped. T-050 ya comprobó la placa reconquistada en la galería, y T-054 con las tropas del brote 5 y su tinte en `/proposals/escenario.html`; hay que confirmarlo jugando.
