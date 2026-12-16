# Brote 7: Chernobyl

Diseño del 15 dic 2026. Carmine pidió una tropa nueva que le dé uso a la ballesta (muy lenta, con escudo, con muchísima vida y poco daño) y un jefe lento, y aceptó la propuesta de ese día: el Brick y un jefe que funde el suelo. Lo construyen T-078 a T-080. Los números son un punto de partida y se ajustan con `npm run sim`.

**Estado:** en preparación desde T-078 (0.25.2): se juega en desarrollo con `?brote=7`, con su guion provisional de 8 rondas, sin el Brick ni el jefe. La simulación aún no lo juega: entra con T-079.

## Idea

Es el brote de **la columna**. Llega el Brick, un bicho lentísimo que camina detrás de una plancha de hierro, y las demás tropas se ponen a cubierto detrás de él. Las semillas le dan siempre al primero, que es el que lleva el escudo. La ballesta, que atraviesa, llega a los de detrás.

El jefe es **Chernobyl, el Fundidor**: entra en la última ronda, muy despacio, detrás de su guardia de Bricks, y la casilla que pisa queda fundida: lo sembrado se pierde y ahí no se vuelve a sembrar en lo que queda de pelea. El suelo de afuera es una placa de circuito, y él la deja inservible.

## El original (1998)

CIH lo escribió un estudiante en Taiwán. Se escondía en los huecos de los programas sin hacerlos más grandes, esperaba al día 26 de abril y entonces borraba el principio del disco e intentaba reescribir la memoria de arranque de la placa: muchos ordenadores no volvieron a encender. Lo apodaron "Chernobyl" por la fecha.

No es un gusano.

**Cuidado con el nombre.** "Chernobyl" es el apodo histórico del virus, y también una tragedia de verdad. En el juego es un fundidor: metal al rojo, escoria y fragua. Nada de radiación, símbolos nucleares ni bromas sobre el accidente (CH-01).

## Lo nuevo para el jugador

- **Una tropa nueva, el Brick** (T-079), la primera desde el brote 3.
- **Las tropas se ponen a cubierto** detrás de él: se forma la columna.
- **Un jefe que le quita casillas al tablero** (T-080).
- Nada nuevo que sembrar ni montar: el brote 6 ya trajo la ballesta, y el Taller y el Refugio llegan con él. El paraguas se guarda para el brote 9.
- Al vencerlo por primera vez llegan 2 supervivientes (T-076).

## El Brick (T-079)

Decidido por Carmine: una unidad con escudo, muy lenta, con mucha resistencia y poco daño. Un tanque más resistente que el que había. Tiene que darle uso a la ballesta.

Propuesta, aceptada en lo grueso el 15 dic 2026:

| Dato | Brick | Copycat acorazado (el tanque de hoy) |
|---|---|---|
| Vida, en el nivel 1 | 1000 | 400 |
| Velocidad | 0,08 casillas/s (unos 2 minutos en cruzar) | 0,16 |
| Mordisco | 20 por segundo | 50 por segundo |
| Monedas al caer | 40 | 25 |

- **Su escudo va delante:** las semillas le hacen la mitad de daño. Lo ignoran el virote de la ballesta, la quemadura, las minas, la granada y lo que venga por abajo.
- **Las tropas se ponen a cubierto:** la que alcanza a un Brick en su carril se queda detrás de él y camina a su paso. Así, lo primero que encuentran las semillas es siempre el escudo.
- **El virote** le da entero al Brick y un tercio a los 3 que vayan detrás.
- **No salta ni se esconde.** El Skipper le pasa por encima y sigue solo.

Cuánta vida tiene según su nivel (con la fuerza de todos): 1830 en el 4, 2325 en el 5, 2755 en el 6, 3868 en el 8 y 5822 en el 10. Contra las semillas vale el doble. Una disparadora de nivel 5 y 3 cañones tarda algo más de un minuto en tumbar a uno de nivel 6: por eso su nivel tiene que ir por debajo del de las demás tropas (B7-04).

**Por qué asusta, si pega poco:** solo, no asusta. Lo que hace daño es lo que lleva detrás: un Copycat escupidor a cubierto escupe por encima del escudo sin que las semillas le lleguen.

**Con qué se le responde:** la ballesta, el fuego infundido (la quemadura no mira el escudo), las minas y la granada (la columna va apretada) y, cuando existan, los abrojos de Ada (camina tan despacio que se los come enteros).

## Tropas (T-078)

El Brick es nuevo. Las demás vuelven de brotes anteriores con el color de Chernobyl (`recruits`): los tres Copycat y el Skipper. Sin los Lurker ni el Minstrel: la columna ya es bastante que aprender.

Color: **Hierro** (B7-02, elegido por Carmine el 16 dic 2026 en `/proposals/variantes.html`): acero gris azulado con planchas y remaches, de la misma chapa que el escudo del Brick. Se propuso gris oscuro, pero así se confundía con la Sombra de Morris, y quedó de tono medio. El naranja y el rojo no, que son del quemado; el azul del frenado se sigue leyendo encima (probado en la galería). Las otras dos propuestas, Óxido y Ceniza, siguen en la galería. Con el Hierro, el Copycat y el escupidor quedan casi del mismo color, como con la Miel: se distinguen por la forma.

## El jefe: Chernobyl, el Fundidor (T-080)

Decidido por Carmine: un jefe lento. Aceptado el 15 dic 2026: entra en la última ronda, muy lento, detrás de una fila de Bricks; la casilla que pisa queda fundida, destruye lo sembrado y no se puede volver a sembrar ahí en lo que queda de pelea; no está en el tablero desde la ronda 1, como Michelangelo y Melissa.

Cómo queda:

- **Entra por la derecha** en la última ronda, tras su escolta, como los jefes de los brotes 1 a 4.
- **Camina muy despacio:** 0,05 casillas/s (Michelangelo despierto va a 0,06). Tarda más de 3 minutos en cruzar.
- **Mucha vida:** 14.000 (15.400 con la fuerza de todos).
- **Su guardia:** dos Bricks delante de él, en su carril. Si cae uno, forja otro a los 20 s. Las semillas le dan a la guardia; el virote le llega con su tercio.
- **Funde lo que tiene delante:** se para ante lo sembrado y lo derrite con su calor (200 por segundo: una disparadora dura un par de segundos; un muro, bastante más). No muerde.
- **La casilla que pisa queda fundida:** escoria. No se siembra, no se monta, no se recoloca ahí y no admite inventos, hasta que acaba la partida.
- **Serpentea:** cada 2 columnas se pasa al carril de al lado. La casilla siguiente de su camino brilla al rojo unos segundos antes, así que da tiempo a arrancar o recolocar lo que haya. Su rastro va dejando agujeros en varios carriles: se pierde tablero poco a poco.
- **Enfurecido** (por debajo de la mitad de la vida): cambia de carril en cada columna y forja a su guardia en 12 s.
- **Frases:** al entrar, "Hoy toca borrarlo todo."; al fundir una casilla, "Esta ya no arranca."; al forjar un Brick, "Otro ladrillo."; al caer, "Me... enfrío..."

### Lo que lo distingue de los anteriores

| | Michelangelo | Melissa | Chernobyl |
|---|---|---|---|
| Dónde está | En el tablero desde la ronda 1 | En el tablero desde la ronda 1 | Entra en la última ronda |
| Qué le hace al tablero | Aplasta una casilla entre rondas | Tapa un carril | Deja un rastro de casillas fundidas durante la pelea |
| Lo sembrado se recupera | Sí, se vuelve a sembrar | Sí | No: la casilla se pierde |
| Qué lo contrarresta | Sembrar lejos de su camino | La ballesta y repartir | Los muros (lo paran un rato), la ballesta (pasa a su guardia) y arrancar a tiempo |

## Rondas (niveles decididos por Carmine el 15 dic 2026, B7-04; rondas y saldo, B7-03, el 16 dic 2026)

8 rondas y 700 monedas al empezar, como el brote 6. Lo presenta Ada (B7-06): no desbloquea nada, pero el Brick pide su ballesta.

Desde T-078 el guion es provisional (`chernobylRounds.ts`): las tropas que vuelven llegan como dice la tabla, todas del nivel 5 al 9, con menos grupos que en el brote 6 para dejar sitio al Brick, que alargará las rondas. El Brick entra con T-079 y la ronda 8, con su escolta y el jefe, con T-080.

| Ronda | Lo que llega | Niveles |
|---|---|---|
| 1 | Copycat, y el primer Brick, solo, para verlo llegar | Tropas del 5 al 9; Brick, nivel 4 |
| 2 | Brick con dos Copycat a cubierto | Brick, 4 |
| 3 | Brick con un Copycat escupidor detrás | Brick, 5 |
| 4 | Dos carriles con columna; llega el Skipper | Brick, 5 |
| 5 | Llega el Copycat acorazado; columnas de tres | Brick, 6 |
| 6 | Columnas por tres carriles a la vez | Brick, 6 |
| 7 | Todo mezclado; Boxer cuenta quién fue el de verdad | Brick, 7 |
| 8 | Escolta de nivel 10 y Chernobyl con su guardia | Guardia, Brick de nivel 8 |

## Historia del brote (propuesta)

- **Ronda 1, comentario de Patty:** "Eso no es un gusano. Es una puerta con patas."
- **Ronda 3, comentario de Ada:** "Las semillas rebotan en la plancha. Un virote, no."
- **Ronda 7:** Boxer cuenta quién fue (`story.lore.chernobyl`, escrito en T-078): "¡Ojo, que viene Chernobyl! En 1998 borraba el principio del disco, y a más de un ordenador lo dejó sin volver a encender." No borraba el disco entero, sino su principio: con eso bastaba para perderlo todo. Su ficha cuenta lo de "El original", con el apodo "por esa fecha" y sin hablar del accidente.
- **Al vencerlo:** sin viñetas de momento; llegan 2 supervivientes y, si sigue siendo el último brote, el aviso de beta.

## Riesgos de diseño

- **Rondas eternas.** Un Brick tarda 2 minutos en cruzar y una ronda no acaba hasta que cae el último. Si las rondas se alargan demasiado, se baja su vida antes que subir su velocidad: lento es lo que lo define.
- **Un muro de vida aburrido.** Si la respuesta es "disparar más rato", falla. Tiene que notarse que la ballesta, el fuego o una mina lo resuelven mejor: se comprueba con la simulación, con y sin ballestas.
- **Las plantas siguen topadas en el nivel 5** y la ballesta mejorada pega mucho más (spec 10). Este brote es donde más se va a notar la diferencia. Carmine decidió (B7-05) que el tope sube a 10 al final del brote 8, no antes: si la simulación dice que este brote no se puede con nivel 5, se le avisa.
- **Ponerse a cubierto es una regla nueva para todas las tropas** y vale también hacia atrás (regla 15): solo pasa donde hay un Brick, así que los brotes 1 a 6 no cambian.
- **Chernobyl puede dejar al jugador sin sitio.** Con mala suerte, su rastro cruza justo la defensa. Lo compensan el aviso al rojo, arrancar (devuelve la mitad) y recolocar. Se mira en la simulación cuántas casillas se pierden de media.
- **El nombre** (ver "Cuidado con el nombre").

## Decisiones

En sus tasks: B7-01 a B7-06 (T-078), BK-01 a BK-06 (T-079) y CH-01 a CH-08 (T-080).
