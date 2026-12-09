# Brote 5: Michelangelo

Diseño del quinto brote, el primero del segundo acto, acordado con Carmine el 9 dic 2026. Todavía no está hecho: lo construyen T-053 a T-058. Lo que dice "decidido" lo decidió Carmine; los números son un punto de partida y se ajustan con `npm run sim`.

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
- Ninguna planta ni invento nuevo (pendiente de confirmar: MI-12).

## Tropas

Sin tropas nuevas. Como Michelangelo es de la familia de los virus de arranque, vuelven las de Elk Cloner y Brain con el color de Michelangelo (cerrada con la recomendación el 9 dic 2026, B5-01 de T-053): Copycat, Copycat acorazado, Copycat escupidor, Minstrel, Lurker, Lurker escupidor, Lurker acorazado y Skipper. Los gusanos no vuelven. Conservan su nombre y sus reglas (ADR-0024).

Su color es Mármol blanco, con vetas grises (B5-02, elegido por Carmine el 9 dic 2026 en `/proposals/variantes.html`): la piedra de la estatua, y lo contrario de Sombra, el de Morris.

## En preparación (T-053)

El brote existe desde la 0.17.9 sin jefe (`boss: null`): se juega con `?brote=5` en desarrollo y el jugador no lo ve. Empieza con 600 monedas (B5-03, como el brote 4) y trae todo lo de los brotes 1 a 4. Su guion es provisional, de 3 rondas, hasta T-056: los Copycat en la 1, el Minstrel y los Lurker en la 2 y el Skipper con todos en la 3, con las tablas de nivel de siempre (hasta el 9; el de verdad es MI-11). El tope de nivel de las plantas sigue en 5, como en los brotes 1 a 4, hasta que Carmine diga el nuevo máximo. Desde T-055 (0.17.11), sus rondas suenan con la música del viaje, más heroica, y su jefe con la de siempre. Los brotes 1 a 4 no cambian (`npm run sim` da lo mismo).

## El jefe: Michelangelo, el Paciente (decidido por Carmine)

### Dormido: la estatua

- **Aparece en la ronda 1**, en medio del césped (MI-01), y se duerme: una estatua de mármol.
- **Lo resiste todo.** Tiene una vida que las balas bajan, pero cuando llega a cero la recupera entera, y además crece: el aumento es mayor cuantas más plantas tenga el jugador en ese momento (MI-03). Dormido no se le puede vencer.
- **Al pasar de ronda, avanza una casilla hacia la salida y cambia de carril.** Es indetenible: ni un muro ni un escudo lo paran.
- **Destruye lo que haya en la casilla que toca o por la que pasa al moverse** (planta, mina o muro), y se vuelve a dormir. Al hacerlo dice: "Si nunca arranca, nunca existió." (en inglés: "If it never boots, it never existed.").
- La frase juega con dos sentidos de "arrancar": el arranque del equipo, donde vivía el virus real, y arrancar una planta.

### Despierto: la última ronda

- **Al final de la última ronda despierta:** se agrieta el mármol y la vida deja de recuperarse.
- **Su vida es el 60 % de la de Morris** (MI-05 decide cuál de las dos de Morris).
- **Camina despacio hacia la salida, dañando las plantas por las que pasa.** Tampoco se para ante un escudo.
- **Si cruza el jardín, se pierde la partida,** como con los otros jefes. Si cae, se gana el brote.

### Lo que lo distingue

Creeper cambia de carril saltando; Elk Cloner ataca de lejos; Brain no se deja ver; Morris te entierra en número. Michelangelo es la amenaza que se ve venir durante todo el brote y que no se puede parar: solo prepararse.

## Rondas

Pocas y largas (decidido: 4 o 5, MI-02), las justas para que la estatua llegue cerca de la salida y el jugador se defienda ahí.

| Columna de partida (contando desde la salida) | 4 rondas | 5 rondas |
|---|---|---|
| 5 (el centro) | Empieza la última en la columna 2 | Empieza la última en la columna 1, pegado a la salida |
| 6 | Columna 3 | Columna 2 |
| 7 | Columna 4 | Columna 3 |

Cada cambio de ronda la acerca una columna. Recomendado: 5 rondas y aparecer en la columna 7, para que la pelea final tenga tres casillas de recorrido.

## Historia

- **Al empezar el brote, la cinemática de la salida del refugio** (T-057). Cinco planos: Patty carga la carretilla de macetas, Boxer abre la puerta del refugio, salen y ven el cielo, el camino por delante con una estatua dormida a lo lejos, y el rótulo "Segunda parte: el viaje".
- **Ronda 2, comentario de Patty, sin parar el juego:** "No te confíes. Aquí fuera ya no hay muros que nos protejan." Va en la ronda 2 porque en la 1 ya está la cinemática, y un comentario nunca coincide con una viñeta (regla de `REMARKS`).
- **Lo que cuenta Boxer del Michelangelo real,** cuando el jefe se prepara (`story.lore.michelangelo`, T-032).
- **La ruta** marca la salida del refugio entre el brote 4 y el 5 (T-058).

## Dificultad

- **Nivel de las tropas:** por confirmar (regla 14, MI-11). Recomendación: depende del tope de las plantas, que sigue en 5 hasta que Carmine diga el nuevo; con 5, como el brote 4 (hasta el 9; la escolta, 10).
- **Objetivo:** que un jugador sin mejoras del Vivero pueda ganar si siembra con cabeza. La simulación lo mide con nivel base 1, 3 y 5.

## Riesgos de diseño

- **Perder plantas sin aviso frustra.** Por eso la casilla a la que va a saltar se marca durante la preparación (MI-06): hay tiempo para arrancar o recolocar lo que haya.
- **Disparar a una estatua que no se puede vencer es tirar balas.** Si las balas chocan con ella, su carril queda tapado para lo que viene detrás (MI-04). Es parte del reto, pero hay que medirlo.
- **¿Para qué crece su vida?** Dormido no se le puede vencer, así que el aumento solo se ve en la barra. Recomendado: que vaciarla suelte monedas, para que disparar a la estatua no sea tirar balas (MI-03).
- **Pocas rondas, pocas semillas.** Un brote de 5 rondas paga menos que uno de 9. Revisar los topes de semillas del brote.
- **El escenario nuevo puede apagar efectos** pensados para el césped. T-050 ya comprobó la placa reconquistada en la galería, y T-054 con las tropas del brote 5 y su tinte en `/proposals/escenario.html`; hay que confirmarlo jugando.
