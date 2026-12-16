# Historia y personajes

Notas de la historia. Última revisión: 16 dic 2026 (Ada confía, T-075). El arranque ya está hecho (T-031 a T-033), Boxer y Patty ya están en el juego (T-032), el giro también (T-043, 0.16.1), la cinemática de la rebelión, con la primera aparición de la IA (T-049, 0.17.5), y la de la salida del refugio, que abre el segundo acto (T-057, 0.18.1). Lo lejano queda aquí anotado, sin tasks.

Lo marcado como "Decidido" lo dijo Carmine. Lo marcado como "Propuesta" es una idea por aprobar.

## Premisa (decidido)

- Una IA se rebeló y quiere acabar con la humanidad.
- Para hacerlo recrea en el mundo real los virus informáticos de la historia.
- La gente se reagrupó en refugios y se defiende con plantas.
- Los jefes vencidos desaparecen.
- El jefe final es la propia IA. Todavía no tiene nombre.

## Tono (decidido)

Aventura de dibujos animados: hay peligro y hay prisa, pero no se ve morir a nadie y hay sitio para el humor. El juego es amigable (gusanos simpáticos, colores alegres, plantas con ojos) y la historia no lo contradice.

## Personajes

### El jugador (decidido)
- Es quien juega. No tiene cara ni se le muestra nunca.
- Fue rescatado de la IA al principio de la historia.
- No sabe nada de plantas ni de virus: aprende a la vez que quien juega.
- Elige su nombre: Boxer se lo pregunta después de explicarle el mundo, tras vencer a Creeper, y el jugador lo escribe (T-033). Si prefiere no decirlo (o salta las viñetas), Boxer le llama "Rookie", en todos los idiomas.
- Puede haber varios jugadores en el mismo navegador, cada uno con su nombre y su progreso (T-034).

### Boxer, el mentor (decidido)
- Hombre de complexión normal. Aspecto (T-031, Y-01, decidido): un informático moderno de pelo oscuro peinado con raya, barba completa con bigote y gafas de pasta negras; sudadera negra con cremallera y un portátil lleno de pegatinas. Ya no se le fija la edad en unos 50: aparenta treinta y tantos.
- Era informático. Por eso sabe tanto de la IA y de los virus, y sabe cómo combatirlos.
- Rescata al jugador y le enseña a luchar.
- Es la voz de los tours de ayuda: cada cosa nueva la enseña él (T-032, VT-01), con su cara, su nombre y su voz en el bocadillo.
- Lo del brote 1 se lo da él al jugador: presenta cada desbloqueo con un "Toma, esto te va a hacer falta" (T-032, VT-02).
- Antes de cada jefe cuenta en una línea qué fue el virus de verdad, en la ronda en que el jefe se prepara; lo completo está en la ficha del jefe (T-032, VT-04, decidido).
- Tras el cuarto jefe, propone dejar de defenderse e ir a por el jefe final.

### Patty, la botánica (decidido)
- Cuida el Invernadero.
- Creó las plantas que disparan, con biología y con la ayuda de Boxer.
- Sigue creando: cuando el jugador avanza, llega con un "He creado algo nuevo" y aparecen plantas nuevas. Desde el brote 2, presenta en el aviso de desbloqueo cada planta o pieza nueva; Boxer enseña a usarla en el tour (T-032, VT-03).
- Vive en el Invernadero: asoma junto al menú y a veces dice algo al entrar, o si se la toca (T-032, VT-05).

Decidido (T-031, Y-02): joven, de unos 28 años, con media melena negra y un flequillo que le tapa parte de las cejas, una flor en el pelo, bata blanca con un pin de hoja y un tubo de ensayo con un brote.

Propuesta: es la cara de la tienda (T-022) y de las mejoras (T-023).

### Ada, la inventora (decidido el 13 dic 2026, T-062)
- **Decidido:** una adolescente genio que aparece al vencer a Michelangelo. Les dice que eso fue muy peligroso y que no deberían estar ahí fuera, cuenta que lleva tiempo peleando contra virus y gusanos y se hace amiga de ellos. Presenta la ballesta, que no es una planta sino un artilugio (T-064). Patty también dice que fue muy peligroso.
- **Decidido (IN-01):** se llama Ada, por Ada Lovelace, que programó la máquina analítica de Babbage, un ordenador de engranajes sin un solo chip.
- Unos 15 años; lista, directa, un poco mandona y con humor; la primera que regaña a Boxer. Nada electrónico encima: gafas de soldador, ropa de taller, herramientas de mano, madera, latón y muelles. Su dibujo, de las tres propuestas de la galería, es la a): peto vaquero con parches, moños con lápices, gafas de soldador y un engranaje en la mano (IN-02, elegida por Carmine el 13 dic 2026).
- **Por qué artilugios:** la IA controla todo lo que lleva un chip; lo vivo no lo lleva, y una ballesta de madera, cuerda y muelles tampoco. Ada llegó a la misma idea que Patty por otro camino.
- **Decidido (IN-03):** viaja con ellos desde el brote 6 y comenta en el viaje.
- **Hecho en T-062 (13 dic 2026, 0.19.0):** su guion de entrada ("Llega Ada", más abajo); su dibujo en `CAST` (`ada.ts`, con las piezas comunes en `adaKit.ts`), la a), el peto, elegida por Carmine; su color, azul de taller; su voz, `voiceAda` (el pluc agudo, elegido de oído por Carmine); `ada` en `Presenter` para los artilugios (IN-04), aunque aún no presenta ninguno; y su ficha en el catálogo de personajes.
- Sus frases al presentar un artilugio (`unlock.presenters.ada`): "¡Recién salido del taller!", "Ni un chip: madera, cuerda y muelles." y "¡Lo he montado yo! Trátalo bien.".
- No se toma como modelo ningún personaje de otra obra. Es menor: tono de dibujos animados, nunca en peligro real en pantalla.

### La IA, el jefe final (aspecto decidido el 25 nov 2026; nombre por decidir, H-03)
- **Es una mujer,** de figura realista y proporciones humanas. No es caricaturesca.
- **Se dibuja solo la figura:** una silueta oscura. No hace falta detalle realista por dentro.
- **Su pelo largo son cables.** Cae hasta el suelo, se hunde en él y se ramifica como raíces. Es el reflejo oscuro de las plantas: ellas echan raíces en la tierra y ella en la red.
- **Ojos de luz verde azulada,** del mismo color que los circuitos del suelo corrupto del tablero (`#7dffc0` y `#39e58c`, `paintCorruption` en `src/game/view/textures.ts`).
- **Tiene cuerpo físico,** no es un holograma. Apenas se mueve: su quietud contrasta con todo lo demás.
- **Se revela por etapas:** en silueta cuando Boxer cuenta la rebelión (T-049), más cerca cuando empieza el viaje (T-057, SA-02: de lejos, de pie en la torre, solo se le ven los ojos) y entera en el combate final.
- Mientras no tenga nombre, Boxer la llama "ella" (T-049, MC-12).
- No se toma como modelo ningún personaje de otra obra.

Ideas anotadas, sin decidir:
- Nunca se desconecta del todo: en el combate final habría que cortarle las raíces.
- Por qué tiene forma humana: nos imita porque fuimos su único modelo.
- Nombre propuesto: RAÍZ (H-03).

### Cómo saca los virus a la realidad (decidido con el guion de T-049, 25 nov 2026)
Un virus solo es código. Ella les fabrica un cuerpo: lee cómo se escribieron y sus fábricas, que lleva conectadas con las raíces de su pelo, los imprimen. Empezó por el más viejo, Creeper (viñeta 5 de abajo).

### Los refugios (decidido con el guion de T-049, 25 nov 2026)
La gente se escondió donde no llegan sus cables: sótanos, túneles e invernaderos viejos. El Invernadero del juego es uno de ellos. Lo que lleva un chip y no se apagó se volvió contra la gente; lo que está vivo no lleva chip, y por eso las defensas son plantas.

## Por qué disparan las plantas (decidido en lo grueso)

Las creó Patty. Ella puso la biología y Boxer, lo que sabe de combatir virus.

Propuesta para completar la explicación en una frase: la IA controla todo lo que lleva un chip, así que las defensas tenían que ser algo vivo, lo único que no puede hackear.

Esto da una regla útil para todo el juego: lo que el jugador recibe en el brote 1 se lo da Boxer (ya existía); lo que llega después lo crea Patty. Desde el brote 6 (decidido el 13 dic 2026, IN-04 de T-062): los artilugios, que no son plantas, los fabrica Ada.

## Ada confía y el Refugio (decidido el 15 dic 2026)

Decidido por Carmine: tras el brote 6, Ada les dice que van en serio y que puede confiar en ellos, y desde ahí el Invernadero recibe supervivientes a los que se les dan trabajos. Lo que Ada guardaba es que no estaba sola: escondía a gente en su taller. El guion de las viñetas y cómo funciona el Refugio están en `10-taller-y-refugio.md`; lo construyen T-073 a T-077. Las viñetas ya están (T-075, más abajo: "Ada confía"). La gente del Refugio se llama "supervivientes".

## Estructura (decidido en lo grueso)

| Tramo | Qué pasa | Escenario |
|---|---|---|
| Arranque | Boxer rescata al jugador en pleno ataque | El jardín del refugio (el actual) |
| Defensa | Los cuatro primeros jefes atacan el refugio: Creeper, Elk Cloner, Brain y Morris | El mismo |
| El giro | Tras el cuarto, Boxer decide que ya tienen lo necesario y propone ir a atacar | |
| El viaje | Los jefes siguientes se combaten yendo hacia la IA | Afuera: el campo abierto con la placa reconquistada (T-054), y los siguientes |
| Final | Cae la IA y termina la persecución. La gente sale de los refugios | Por diseñar |

El viaje encaja con la ruta de brotes que ya existe (T-019): un camino con lugares hasta una torre al fondo.

## Cómo se cuenta (decidido)

Con viñetas. Una viñeta es el retrato de quien habla y un bocadillo sobre la escena del juego, no una ilustración completa. Pocas, cortas y siempre con botón de saltar. Desde T-043, lo que no necesita parar el juego son comentarios de una línea.

Los momentos grandes se cuentan con un **motion comic** (decidido el 25 nov 2026): planos dibujados a pantalla completa, con capas recortadas que se mueven cada una por su cuenta, mientras Boxer narra, y con música propia de tipo heroico. El primero es la rebelión de la IA tras vencer a Creeper (T-049, ADR-0027); el segundo, la salida del refugio al empezar el brote 5 (T-057), que narran Boxer y Patty, avanza sola y estrena la música del viaje. El resto de la historia sigue con viñetas.

Boxer será la primera persona que dibuja el juego: su estilo marca el de todas las demás.

## Guion del arranque

### Antes del brote 1 (decidido)

> BOXER: ¡No hay tiempo para explicarte! Toma esa planta y sígueme el juego.

Y empieza la ronda 1, con los tours.

### Antes de Creeper (T-032)

En la preparación de la ronda 5 (desde T-082; la 7 hasta entonces y la 8 hasta T-047), cuando Creeper empieza a prepararse (aparece al cerrar la viñeta):

> BOXER: ¡Ojo, que viene Creeper, el primer gusano informático! Al de verdad lo paró Reaper, el primer antivirus. ¡Hoy el Reaper eres tú!

En su ficha, completo: Creeper (1971) fue el primer gusano informático, un experimento que saltaba de un ordenador a otro por ARPANET, la red de la que nació internet. No rompía nada: solo escribía "I'M THE CREEPER: CATCH ME IF YOU CAN!". Para atraparlo se programó Reaper, el primer antivirus.

### Después de vencer a Creeper (aprobado por Carmine el 21 nov 2026; ampliado con la cinemática de T-049 el 25 nov 2026)

Primero, la **cinemática de la rebelión** (T-049, ADR-0027): un motion comic de dos escenas que narra Boxer, con música heroica. Amplía la historia con cómo la IA da cuerpo a los virus, los refugios y las plantas. Guion aprobado por Carmine el 25 nov 2026 (MC-04), con su cambio en el plano 1.3:

**Escena 1 · Ella**

| Plano | Imagen | Boxer |
|---|---|---|
| 1.1 | Una sala de ordenadores de 1971; Creeper salta de pantalla en pantalla hasta que ella lo saca de la grande | "Eso era Creeper. Un programa de 1971 que solo sabía saltar de una máquina a otra. Inofensivo… hasta que ella lo sacó de la pantalla." |
| 1.2 | Ella, en silueta y de espaldas, ante una pared de pantallas con los virus de la historia; los cables de su pelo se encienden uno a uno | "Ella es una IA. La hicimos para protegernos de los virus, así que los aprendió todos. Y un día decidió que el fallo éramos nosotros." |
| 1.3 | Su fábrica: ella de frente, a contraluz, abre los ojos; por sus raíces baja la luz y sus impresoras sacan gusanos | "Pero un virus solo es código. Así que ella les fabrica un cuerpo: lee cómo se escribieron y sus fábricas los imprimen. Fue peor de lo que esperábamos." |

**Escena 2 · El refugio**

| Plano | Imagen | Boxer |
|---|---|---|
| 2.1 | La ciudad de noche con la torre al fondo: las luces se apagan por barrios y lo que queda se vuelve verde | "Controla todo lo que lleva un chip. Lo que no se apagó, se volvió contra nosotros." |
| 2.2 | Gente con velas y faroles baja a un invernadero viejo; la puerta se cierra | "Así que nos escondimos donde no llegan sus cables: sótanos, túneles, invernaderos viejos. Este es uno de ellos." |
| 2.3 | El laboratorio del refugio: entre Patty y Boxer brota la primera disparadora y dispara | "Patty vio lo que a nadie se le había ocurrido: lo que está vivo no lleva chip. Con su biología y lo que yo sé de virus, hicimos estas plantas. Solo piden agua, sol… y alguien que les diga dónde disparar." |

Después, las viñetas de siempre:

4. BOXER: "Por cierto, con las prisas no te pregunté. ¿Cómo te llamas?" (el jugador escribe su nombre)
5. BOXER: "Pues esto no ha terminado, [nombre]. Ha empezado por el más viejo y el más torpe. Los siguientes serán peores. Ven, te enseño el Invernadero."

Al llegar al Invernadero:

6. PATTY: "¿Así que tú eres quien ha parado a Creeper, [nombre]? Soy Patty. Las plantas son cosa mía. Vuelve cuando quieras: siempre estoy creando algo nuevo."

Notas:
- Las viñetas 1 a 3 del guion de antes viven ahora en los planos 1.1, 1.2 y 2.1 (la 3 se partió: lo del chip en el 2.1 y lo de las plantas, ampliado, en el 2.3). La 2 afirma que la IA se creó para proteger de los virus: si eso cambia (H-15), cambia la frase.
- Las viñetas 4 y 6 son nuevas respecto al borrador aprobado: una pide el nombre y la otra presenta a Patty.
- T-033 añadió el nombre al final de la pregunta de Patty, para que las viñetas que siguen a la 4 llamen al jugador por su nombre. Sin nombre (quien vio la historia antes de T-033), la frase va sin él.
- La música heroica suena en la cinemática y en las viñetas 4 y 5, y sigue en la victoria hasta ir al Invernadero (MC-09).
- Quien vio las viñetas de Creeper antes de T-049 ve la cinemática una vez al entrar al Invernadero (MC-11). Se vuelve a ver desde "Historia" con el título "La rebelión"; las viñetas 4 y 5, con "Esto no ha terminado".
- En inglés, los títulos de las escenas son "Her" y "The refuge", y el de la cinemática, "The uprising".

## El giro: la historia del brote 4 (T-043)

Decidido por Carmine el 23 nov 2026:
- El giro llega con el cuarto brote, el de Morris.
- La confianza crece durante el brote. Boxer lo propone al ver cómo juega el jugador.
- Patty duda, pero poco, y se va convenciendo con el paso de las rondas.
- Al vencer a Morris deciden pasar al ataque.
- Patty cierra con "Nos espera un largo viaje".
- Después sale el aviso de beta (T-044). Lo que Patty enseñará en el Invernadero para empezar el ataque se decide con el brote 5.

Para no frenar el juego, casi todo son comentarios de una línea durante la preparación, que no lo paran. Solo tres momentos son viñetas. Todo sale solo la primera vez.

Hecho en T-043 (23 nov 2026), con las recomendaciones de HG-01 a HG-07 aceptadas por Carmine:
- **Comentario (HG-01):** el retrato redondo de quien habla en la esquina de abajo a la derecha y un bocadillo con su nombre y la frase, letra a letra y con su voz. No para el juego ni la cuenta atrás; el resto del tablero se sigue usando.
- **Solo la primera vez (HG-02):** un comentario cuenta como visto en cuanto se ve. El que no llegó a verse (la preparación se pasó entera con un tour o una viñeta encima, o se adelantó antes de que saliera) sale la próxima vez que se llegue a esa ronda.
- **Unos 5 s (HG-03):** espera 1,2 s a salir y está en pantalla unos 5 s; un toque lo cierra antes.
- **Se corta al empezar el ataque (HG-04).**
- **Patty dudosa (HG-05):** cuarta expresión de los personajes, barata porque la cara sale de piezas comunes: una ceja baja y otra en arco, el párpado a media altura, la mirada de reojo y la boca torcida.
- **No se vuelven a leer (HG-06):** en el Invernadero solo las tres secuencias de viñetas.
- **Salen con la ayuda apagada (HG-07):** son historia, no ayuda.

### Guion (T-043)

El borrador se usó como estaba (decidido: "el guion vale como punto de partida"). En el juego, las caras: Boxer contento en las rondas 2 y 3; Patty dudosa en la 4 y en la viñeta de la 5, normal en la 6 y contenta en la 8; en el final, Boxer contento y Patty normal y luego contenta.

| Ronda | Cómo sale | Quién | Frase |
|---|---|---|---|
| 1 | Viñeta | Boxer | "Otra vez gusanos. Pero mira cuántos." |
| 1 | Viñeta | Patty | "Te he dejado preparado más de lo habitual. Lo vas a necesitar." |
| 2 | Comentario | Boxer | "Bien. Ni se han acercado." |
| 3 | Comentario | Boxer | "Oye, esto se te da bien. Demasiado bien para seguir escondidos." |
| 4 | Comentario | Patty | "No le des ideas, Boxer. El refugio es todo lo que tenemos." |
| 5 | Viñeta | Boxer | "Piénsalo, Patty. Tres jefes, y ninguno ha pasado." |
| 5 | Viñeta | Patty | "¿Y si salimos y perdemos el jardín?" |
| 5 | Viñeta | Boxer | "¿Y si nos quedamos y un día sí pasan?" |
| 6 | Comentario | Patty | "Vale. Puede que tengas algo de razón." |
| 7 | Viñeta (la del virus real, ya existe) | Boxer | Lo que fue el Morris de verdad |
| 8 | Comentario | Patty | "Si paramos a este, hablamos. Te lo prometo." |
| 9 | Comentario | Boxer | "Que sea el último que nos pilla esperando." |
| Final | Viñeta | Boxer | "Llevamos demasiado tiempo regando y esperando. ¡Coge las macetas, [nombre], que nos vamos de excursión!" |
| Final | Viñeta | Patty | "Está bien. Me habéis convencido los dos." |
| Final | Viñeta | Patty | "Nos espera un largo viaje." |

Notas:
- La frase de Patty de la ronda 1 explica por qué el brote empieza con el doble de moneda.
- La última frase es la que decidió Carmine. Las demás son el borrador, usado tal cual.
- En inglés, "Nos espera un largo viaje" es "We have a long journey ahead." y "¡Coge las macetas, [nombre], que nos vamos de excursión!", "Grab the flowerpots, [name], we're going on a field trip!". Sin nombre, la frase va sin él.
- Títulos para volver a verlas en el Invernadero: "Más que nunca" (apertura), "¿Y si salimos?" (mitad) y "Un largo viaje" (final). Entre la de mitad y la del final, "El Morris de verdad".
- Frases de Boxer que quedaron sin usar, por si sirven: "¡Se acabó esconderse! Desde hoy, los que atacan somos nosotros." y "Ahora le toca a ella tener miedo."

## El viaje: el segundo acto (brote 5)

Decidido por Carmine el 9 dic 2026:
- El segundo acto empieza con una cinemática de Boxer y Patty saliendo del refugio (T-057), al empezar el brote 5.
- Afuera hay esperanza: la música de ronda del acto es más heroica (T-055).
- El primer comentario del acto es de Patty y pide no confiarse porque ya están fuera del refugio: "No te confíes. Aquí fuera ya no hay muros que nos protejan." (ronda 2 del brote 5, T-057).
- El escenario de afuera es la placa de circuito reconquistada por las plantas, en un campo abierto de hierba alta con la carretera que lleva a la torre del ojo (T-054, ES5-01). Va por actos (`ACTS`, ADR-0028), igual que la música, y la portada lo enseña en cuanto el jugador vence a Morris.
- Los jefes desde el quinto son "los de afuera", y la ruta lo marca con la puerta del refugio (T-058).

### La salida del refugio (T-057, hecho el 11 dic 2026)

Con las recomendaciones de SA-01 a SA-04 aceptadas por Carmine: los planos del borrador, la IA de lejos en la torre (solo los ojos), la música del viaje y, para quien ya empezó el brote 5, una vez al entrar al Invernadero. Sale al empezar el brote 5 por primera vez, antes de nada de la ronda 1, y avanza sola: sin tocar nada dura unos 26 s.

**Escena 1 · Antes del alba**

| Plano | Imagen | Quién | Texto |
|---|---|---|---|
| 1 | El Invernadero de noche (la sala del juego). Patty carga la carretilla: semillas, macetas y la regadera caen dentro mientras lo dice; ya va una disparadora en su maceta | Patty | "Semillas, macetas, regadera… Creo que lo tengo todo." |
| 2 | La puerta de salida del Invernadero, al amanecer: se abre y entra la luz de la mañana; la carretilla espera cargada | Boxer | "Llevamos tanto tiempo aquí dentro que ya no me acuerdo de cómo era afuera." |

**Escena 2 · Afuera**

| Plano | Imagen | Quién | Texto |
|---|---|---|---|
| 3 | El cielo abierto, con nubes y pájaros; cerca, el campo verde; a lo lejos, lo corrupto morado y la torre del ojo. En la torre, de pie, ella: solo se le encienden los ojos | Patty | "Hacía años que no veía el cielo." |
| 4 | El camino viejo hasta la torre. En medio del campo, sobre un trozo de la placa reconquistada, la estatua de Michelangelo dormida | Boxer | "Primera parada. Y alguien nos está esperando." |
| 5 | Boxer empuja la carretilla y Patty va a su lado, de espaldas, camino de la torre. Rótulo de tebeo | | "Segunda parte: el viaje" |

Notas:
- La puerta del plano 2 es la contraria de la del plano 2.2 de la rebelión: aquella se cerraba y dejaba fuera el brillo verde; esta se abre y deja entrar la mañana.
- H-17 sigue abierta: el Invernadero sigue siendo el refugio de noche, y el juego vuelve a él entre brotes.
- En inglés, las escenas son "Before dawn" y "Outside"; el título, "Leaving the refuge"; el rótulo, "Part two: the journey".

### Llega Ada (T-062, hecho el 13 dic 2026)

Guion aceptado por Carmine el 13 dic 2026 (IN-05). Viñetas al vencer a Michelangelo por primera vez (`STORY_AFTER_BOSS.michelangelo`, `michelangeloDown` en `src/ui/story/stories.ts`), antes del aviso de beta mientras el brote 5 sea el último (IN-06). Las frases de Ada y la de Patty salen de lo que pidió Carmine; el "oigan" de su idea pasa a "vosotros", porque el juego está escrito en español de España.

| # | Quién (cara) | Frase |
|---|---|---|
| 1 | Ada (con prisa) | "¡Eh, vosotros! Eso fue muy peligroso. No deberíais estar aquí fuera." |
| 2 | Patty (dudosa) | "Fue muy peligroso, sí… Esa estatua casi nos aplasta el jardín entero." |
| 3 | Boxer (normal) | "¿Y tú quién eres?" |
| 4 | Ada (contenta) | "Ada. Llevo mucho tiempo peleando contra virus y gusanos desde mi taller." |
| 5 | Ada (normal) | "Lo mío no son las plantas: son artilugios. Ni un chip, así ella no los puede tocar." |
| 6 | Ada (contenta) | "Si vais hacia la torre, voy con vosotros. Alguien tiene que cuidaros. Y mañana os enseño mi ballesta, [nombre]." |

Notas:
- **La ballesta no se entrega aquí,** solo se promete: llega en la ronda 1 del brote 6 (T-064), con su aviso de desbloqueo presentado por Ada y el tour de Boxer. Así, mientras el brote 6 no esté abierto, nadie busca una ballesta que no tiene: el aviso de beta sale justo después (`betaNoticeShows`, en `src/ui/beta/betaNotice.ts`).
- Sin nombre del jugador, la frase 6 va sin él, como las demás.
- Quien ya venció a Michelangelo antes de T-062 las ve una vez al entrar al Invernadero, detrás de las que tenga pendientes (la salida del refugio va antes) y antes del aviso de beta (`STORY_CATCH_UP`).
- Se vuelven a ver desde "Historia", las últimas del brote 5. Título: "Ada" (también en inglés).
- En inglés: 1 "Hey, you lot! That was really dangerous. You shouldn't be out here."; 2 "It was really dangerous, yes… That statue nearly flattened the whole garden."; 3 "And who are you?"; 4 "Ada. I've been fighting viruses and worms from my workshop for a long time."; 5 "Plants aren't my thing: I build contraptions. Not a single chip, so she can't touch them."; 6 "If you're heading for the tower, I'm coming with you. Someone has to look after you. And tomorrow I'll show you my crossbow, [name]." "Artilugio" es *contraption*, porque *gadget* ya es "invento" (`docs/guias/idiomas.md`).

### Melissa (T-065, hecho el 14 dic 2026)

Decidido por Carmine el 13 dic 2026 (ML-14). Sin viñetas: dos comentarios y lo que cuenta Boxer, como con los demás jefes.

| Ronda del brote 6 | Quién (cara) | Frase |
|---|---|---|
| 2 (comentario, `story.remarks.melissa.bolts`) | Ada (contenta) | "Las balas chocan con su escudo. Mis virotes, no." |
| 3 (comentario, `bossy`) | Patty (contenta) | "Me gusta tenerla cerca. Aunque sea un poco mandona." |
| 7 (`story.lore.melissa`, cuando Melissa se prepara) | Boxer | "¡Ojo, que viene Melissa! En 1999 llegaba en un correo y, al abrirlo, se reenviaba sola a cincuenta contactos." |

- El de Ada es una pista de juego: el virote atraviesa el escudo.
- Al vencer a Melissa salen las viñetas de "Ada confía" (T-075, abajo); después, el aviso de beta, mientras el brote 6 sea el último.

### Ada confía (T-075, hecho el 16 dic 2026)

Guion aceptado por Carmine el 15 dic 2026 (spec 10, parte 2). Viñetas al vencer a Melissa por primera vez (`STORY_AFTER_BOSS.melissa`, `adaTrusts` en `src/ui/story/stories.ts`).

| # | Quién (cara) | Frase |
|---|---|---|
| 1 | Ada (normal) | "Vaya. Vais en serio." |
| 2 | Ada (dudosa) | "Creo que puedo confiar en vosotros. Hay algo que no os conté." |
| 3 | Ada (normal) | "No estaba sola en el taller. Escondo a gente. Poca, y cansada de esconderse." |
| 4 | Patty (contenta) | "En el Invernadero hay sitio. Y el camino hasta allí ya está limpio." |
| 5 | Boxer (normal) | "Más manos. Falta nos hacen." |
| 6 | Ada (contenta) | "Entonces os los mando. Buscadles algo que hacer, que se aburren enseguida." |

Notas:
- **Al acabarlas (o saltarlas) se abre el Refugio** con los 3 supervivientes de Ada, en la misma escritura del progreso que las apunta como vistas (`REFUGE_STORY`, `recordStory` en `src/game/progress.ts`), y sale "¡Refugio abierto!": los tres entran andando. Después, el aviso de beta mientras el brote 6 sea el último, y la victoria.
- Quien ya venció a Melissa antes de T-075 las ve una vez al entrar al Invernadero, y luego "¡Refugio abierto!" y el aviso de que el Invernadero ha crecido.
- Se vuelven a ver desde "Historia", las últimas del brote 6. Título: "Ada confía" (*Ada trusts you*). Verlas otra vez no trae a nadie más.
- En el Refugio los recibe Boxer (SV-02): sus frases de ayuda explican el reparto ("Aquí repartimos el trabajo. Toca a alguien para cambiarlo de sitio.").
- **Tono:** no se cuenta qué les pasó a los supervivientes. Tienen humor y oficio: "se aburren enseguida".
- En inglés: 1 "Well. You lot are serious."; 2 "I think I can trust you. There's something I didn't tell you."; 3 "I wasn't alone in the workshop. I hide people. Not many, and tired of hiding."; 4 "There's room in the Greenhouse. And the road there is already clear."; 5 "More hands. We could use them."; 6 "Then I'll send them over. Find them something to do: they get bored fast."

## Final (anotado, muy a futuro)

- Vencer al jefe final acaba con la persecución de la humanidad.
- La historia termina con la gente saliendo de sus escondites y refugios.

## Preguntas

| # | Pregunta | Estado | Decide |
|---|---|---|---|
| H-03 | Nombre de la IA y del jefe final | Abierta. Carmine lo pensará. Idea anotada: RAÍZ | Carmine |
| H-09 | Nombre del mentor | Cerrada: Boxer | Carmine |
| H-10 | ¿Por qué disparan las plantas? | Cerrada: las creó Patty con ayuda de Boxer | Carmine |
| H-11 | ¿De qué rescatan al jugador exactamente? | Abierta. Recomendación: de un ataque a su ciudad, sin más detalle | Carmine |
| H-12 | ¿El jugador habla o tiene cara? | Cerrada: no. Solo tiene el nombre que elige | Carmine |
| H-13 | ¿El giro llega tras 3 jefes o tras 4? | Cerrada: tras 4 | Carmine |
| H-14 | ¿Existe la botánica del Invernadero? | Cerrada: sí, Patty | Carmine |
| H-15 | ¿Quién creó a la IA? ¿Tuvo algo que ver Boxer? | Abierta. Recomendación: dejarlo como secreto para más adelante | Carmine |
| H-16 | ¿Por qué se llama Boxer? | Abierta. Un apodo pide una explicación corta en algún momento | Carmine |
| H-17 | Si salen del refugio, ¿qué es el Invernadero en el segundo acto? | Cerrada (15 dic 2026): la casa a la que vuelven entre brotes. Desde el brote 6 recibe a los supervivientes que escondía Ada y crece: el Refugio (`10-taller-y-refugio.md`) | Carmine |
| H-18 | ¿De dónde sale Ada? Su taller, por qué está fuera de un refugio, su familia | Cerrada en parte (15 dic 2026): su taller era su refugio y en él escondía a gente (H-19). De su familia no se cuenta nada | Carmine |
| H-19 | ¿Qué cambia cuando Ada dice que confía en ellos, tras el brote 6? | Cerrada (15 dic 2026): cuenta que no estaba sola, que en su taller escondía a gente, y la manda al Invernadero. Guion en `10-taller-y-refugio.md` ("Parte 2"); lo construye T-075 | Carmine |
