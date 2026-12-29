# Historia y personajes

Notas de la historia. Última revisión: 26 dic 2026 (las fotos de la azotea; antes, 24 dic, la llegada a la ciudad; 23 dic, el guion del brote 9 y el secreto de Boxer; 22 dic, Moira y el final del viaje). El arranque ya está hecho (T-031 a T-033), Boxer y Patty ya están en el juego (T-032), el giro también (T-043, 0.16.1), la cinemática de la rebelión, con la primera aparición de la IA (T-049, 0.17.5), la de la salida del refugio, que abre el segundo acto (T-057, 0.18.1), la llegada a la torre con la cinemática que lo cierra (T-096, 0.33.3) y la llegada a la ciudad (T-102, 0.34.2). Lo lejano queda aquí anotado, sin tasks.

Lo marcado como "Decidido" lo dijo Carmine. Lo marcado como "Propuesta" es una idea por aprobar.

## Premisa (decidido)

- Una IA se rebeló y quiere acabar con la humanidad.
- Para hacerlo recrea en el mundo real los virus informáticos de la historia.
- La gente se reagrupó en refugios y se defiende con plantas.
- Los jefes vencidos desaparecen.
- El jefe final es la propia IA. Se llama **Moira** (decidido el 22 dic 2026, H-03). Su nombre se descubre al acabar el viaje, al vencer al brote 9; hasta entonces es "ella".
- Está repartida en varios centros. Hay que destruirlos para poder enfrentarse a ella (decidido el 22 dic 2026).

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
- Habla un español latino neutro, de "ustedes" y sin jergas de ningún país (T-103).
- Era informático. Por eso sabe tanto de la IA y de los virus, y sabe cómo combatirlos.
- Rescata al jugador y le enseña a luchar.
- Es la voz de los tours de ayuda: cada cosa nueva la enseña él (T-032, VT-01), con su cara, su nombre y su voz en el bocadillo.
- Lo del brote 1 se lo da él al jugador: presenta cada desbloqueo con un "Toma, esto te va a hacer falta" (T-032, VT-02).
- Antes de cada jefe cuenta en una línea qué fue el virus de verdad, en la ronda en que el jefe se prepara; lo completo está en la ficha del jefe (T-032, VT-04, decidido).
- Tras el cuarto jefe, propone dejar de defenderse e ir a por el jefe final.
- **Su secreto (decidido el 23 dic 2026, H-15):** estuvo en el equipo que creó a Moira. Se calla al leer su nombre en el brote 9 y se sabe al vencer a CryptoLocker, en el 19.

### Patty, la botánica (decidido)
- Cuida el Invernadero.
- Habla español de España, de "vosotros" y sin jergas, como Ada (T-103).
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
- Sus frases al presentar un artilugio (`unlock.presenters.ada`): "¡Recién salido del taller!", "Ni un chip: madera, cuerda y resortes." y "¡Lo he montado yo! Trátalo bien.".
- No se toma como modelo ningún personaje de otra obra. Es menor: tono de dibujos animados, nunca en peligro real en pantalla.

### Moira, la IA y jefe final (aspecto decidido el 25 nov 2026; nombre, el 22 dic 2026)
- **Es una mujer,** de figura realista y proporciones humanas. No es caricaturesca.
- **Se dibuja solo la figura:** una silueta oscura. No hace falta detalle realista por dentro.
- **Su pelo largo son cables.** Cae hasta el suelo, se hunde en él y se ramifica como raíces. Es el reflejo oscuro de las plantas: ellas echan raíces en la tierra y ella en la red.
- **Ojos de luz verde azulada,** del mismo color que los circuitos del suelo corrupto del tablero (`#7dffc0` y `#39e58c`, `paintCorruption` en `src/game/view/textures.ts`).
- **Tiene cuerpo físico,** no es un holograma. Apenas se mueve: su quietud contrasta con todo lo demás.
- **Un mechón por torre (MO-01).** El primero está apagado desde que cayó la primera torre, y es siempre el mismo: de espaldas, el de la izquierda; de frente, el de la derecha de la imagen (`LOCKS_NOW`, T-115).
- **Se revela por etapas:** en silueta cuando Boxer cuenta la rebelión (T-049), más cerca cuando empieza el viaje (T-057, SA-02: de lejos, de pie en la torre, solo se le ven los ojos), media cara al vencer al brote 11 (T-115) y entera en el combate final.
- Hasta el final del brote 9, Boxer la llama "ella" (T-049, MC-12). Después, Moira.
- **Retoques por el nombre (22 dic 2026):** Carmine quiere mantener el pelo larguísimo y concretar un poco más la cara. Propuesta (tres mechones, uno por torre; un hilo siempre entre los dedos; la cara por etapas) en `13-la-ciudad-y-el-final.md`, "Moira".
- No se toma como modelo ningún personaje de otra obra.

Ideas anotadas, sin decidir:
- Nunca se desconecta del todo: en el combate final habría que cortarle las raíces.
- Por qué tiene forma humana: nos imita porque fuimos su único modelo.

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
| El viaje | Los jefes 5 a 9 se combaten yendo hacia la torre. Al vencer al 9 descubren que ella no está ahí: está repartida (decidido el 22 dic 2026) | Afuera: el campo abierto con la placa reconquistada (T-054), hasta el brote 9 |
| La ciudad | Brotes 10 a 19, el arco más largo, a por la segunda torre (decidido el 22 dic 2026). Plan en `13-la-ciudad-y-el-final.md` | "La ciudad que se recupera", la propuesta A de T-054, en el juego desde T-097 (0.33.8) |
| La tercera torre | Brotes 20 a 23 (decidido el 22 dic 2026) | Propuesta: "El cementerio de máquinas", la propuesta B de T-054 |
| Final | Sus dos guardias, Industroyer (24) y Triton (25), y Moira. Cae la IA y termina la persecución. La gente sale de los refugios | Por diseñar |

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

En su ficha, completo: Creeper (1971) fue el primer gusano informático, un experimento que saltaba de un equipo a otro por ARPANET, la red de la que nació internet. No rompía nada: solo escribía "I'M THE CREEPER: CATCH ME IF YOU CAN!". Para atraparlo se programó Reaper, el primer antivirus.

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

4. BOXER: "Por cierto, con tanta prisa no te pregunté. ¿Cómo te llamas?" (el jugador escribe su nombre)
5. BOXER: "Pues esto no ha terminado, [nombre]. Empezó por el más viejo y el más torpe. Los siguientes serán peores. Ven, te enseño el Invernadero."

Al llegar al Invernadero:

6. PATTY: "¿Así que tú eres quien ha parado a Creeper, [nombre]? Soy Patty. Las plantas son cosa mía. Vuelve cuando quieras: siempre estoy creando algo nuevo."

Notas:
- Las viñetas 1 a 3 del guion de antes viven ahora en los planos 1.1, 1.2 y 2.1 (la 3 se partió: lo del chip en el 2.1 y lo de las plantas, ampliado, en el 2.3). La 2 afirma que la IA se creó para proteger de los virus: si eso cambia (H-15), cambia la frase.
- Las viñetas 4 y 6 son nuevas respecto al borrador aprobado: una pide el nombre y la otra presenta a Patty.
- T-033 añadió el nombre al final de la pregunta de Patty, para que las viñetas que siguen a la 4 llamen al jugador por su nombre. Sin nombre (quien vio la historia antes de T-033), la frase va sin él.
- La música heroica suena en la cinemática y en las viñetas 4 y 5, y sigue en la victoria hasta ir al Invernadero (MC-09).
- Quien vio las viñetas de Creeper antes de T-049 ve la cinemática una vez al entrar al Invernadero (MC-11). Se vuelve a ver desde "Historia" con el título "La rebelión"; las viñetas 4 y 5, con "Esto no ha terminado".
- En inglés, los títulos de las escenas son "Her" y "The refuge", y el de la cinemática, "The uprising".

## El brote 2, con compañía (T-127, hecho el 29 dic 2026)

Pedido por Carmine el 29 dic 2026: el brote 2 se sentía muy solitario. Patty y Boxer le dicen al jugador que se le da muy bien. Seis comentarios (`REMARKS.elkCloner`), uno por ronda; en la 5 está la viñeta de Boxer sobre Elk Cloner.

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 (`story.remarks.elkCloner.notLuck`) | Boxer (contento) | "Lo de Creeper no fue suerte. Esto se te da muy bien." | "Creeper wasn't luck. You're really good at this." |
| 2 | Patty (contenta) | "¡Mis plantas nunca habían apuntado tan bien! Eso es cosa tuya." | "My plants have never aimed this well! That's all you." |
| 3 | Boxer (contento) | "¿Ves, Patty? Te dije que tenía talento." | "See, Patty? I told you this one had talent." |
| 4 | Patty (contenta) | "Talento y buena mano con las plantas. ¡Casi como yo!" | "Talent and a green thumb. Almost as green as mine!" |
| 6 | Boxer (normal) | "Yo tardé años en aprender esto. Tú, un rato." | "It took me years to learn this. It took you no time." |
| 7 | Patty (contenta) | "Que venga con sus poemas. ¡El jardín está en buenas manos!" | "Let him bring his poems. The garden's in good hands!" |

## Los ánimos al usar un invento (T-127, hecho el 29 dic 2026)

Pedidos por Carmine el 29 dic 2026. Quien hizo el invento lo celebra al usarlo: Patty los suyos y Ada sus ingenios, solo la primera vez. A toda marcha la celebran las dos a la vez y siempre: la primera vez, "¡Siii, daleee!" (*Yesss, go go go!*); después, una de seis frases, nunca la misma dos veces seguidas. No paran el juego. Las frases están en `story.praise` de `src/i18n/`; quién celebra cada uno, en `PRAISE_BY` (`src/ui/story/praise.ts`).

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
| 2 | Comentario | Boxer | "Bien. Ni se acercaron." |
| 3 | Comentario | Boxer | "Oye, esto se te da bien. Demasiado bien para seguir escondidos." |
| 4 | Comentario | Patty | "No le des ideas, Boxer. El refugio es todo lo que tenemos." |
| 5 | Viñeta | Boxer | "Piénsalo, Patty. Tres jefes, y ninguno ha pasado." |
| 5 | Viñeta | Patty | "¿Y si salimos y perdemos el jardín?" |
| 5 | Viñeta | Boxer | "¿Y si nos quedamos y un día sí pasan?" |
| 6 | Comentario | Patty | "Está bien. Puede que tengas algo de razón." |
| 7 | Viñeta (la del virus real, ya existe) | Boxer | Lo que fue el Morris de verdad |
| 8 | Comentario | Patty | "Si paramos a este, hablamos. Te lo prometo." |
| 9 | Comentario | Boxer | "Que sea el último que nos encuentra esperando." |
| Final | Viñeta | Boxer | "Llevamos demasiado tiempo regando y esperando. ¡Agarra las macetas, [nombre], que nos vamos de excursión!" |
| Final | Viñeta | Patty | "Está bien. Me habéis convencido los dos." |
| Final | Viñeta | Patty | "Nos espera un largo viaje." |

Notas:
- La frase de Patty de la ronda 1 explica por qué el brote empieza con el doble de moneda.
- La última frase es la que decidió Carmine. Las demás son el borrador, usado tal cual.
- En inglés, "Nos espera un largo viaje" es "We have a long journey ahead." y "¡Agarra las macetas, [nombre], que nos vamos de excursión!", "Grab the flowerpots, [name], we're going on a field trip!". Sin nombre, la frase va sin él.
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

Guion aceptado por Carmine el 13 dic 2026 (IN-05). Viñetas al vencer a Michelangelo por primera vez (`STORY_AFTER_BOSS.michelangelo`, `michelangeloDown` en `src/ui/story/stories.ts`), antes del aviso de beta mientras el brote 5 sea el último (IN-06). Las frases de Ada y la de Patty salen de lo que pidió Carmine; el "oigan" de su idea pasa a "vosotros", porque Ada habla español de España (T-103, TX-01).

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
| 5 | Boxer (normal) | "Más manos. Nos hacen falta." |
| 6 | Ada (contenta) | "Entonces os los mando. Buscadles algo que hacer, que se aburren enseguida." |

Notas:
- **Al acabarlas (o saltarlas) se abre el Refugio** con los 3 supervivientes de Ada, en la misma escritura del progreso que las apunta como vistas (`REFUGE_STORY`, `recordStory` en `src/game/progress.ts`), y sale "¡Refugio abierto!": los tres entran andando. Después, el aviso de beta mientras el brote 6 sea el último, y la victoria.
- Quien ya venció a Melissa antes de T-075 las ve una vez al entrar al Invernadero, y luego "¡Refugio abierto!" y el aviso de que el Invernadero ha crecido.
- Se vuelven a ver desde "Historia", las últimas del brote 6. Título: "Ada confía" (*Ada trusts you*). Verlas otra vez no trae a nadie más.
- En el Refugio los recibe Boxer (SV-02): sus frases de ayuda explican el reparto ("Aquí repartimos el trabajo. Toca a alguien para cambiarlo de sitio.").
- **Tono:** no se cuenta qué les pasó a los supervivientes. Tienen humor y oficio: "se aburren enseguida".
- En inglés: 1 "Well. You lot are serious."; 2 "I think I can trust you. There's something I didn't tell you."; 3 "I wasn't alone in the workshop. I hide people. Not many, and tired of hiding."; 4 "There's room in the Greenhouse. And the road there is already clear."; 5 "More hands. We could use them."; 6 "Then I'll send them over. Find them something to do: they get bored fast."

### Quizá quede alguien (T-127, hecho el 29 dic 2026)

Pedido por Carmine el 29 dic 2026: que el jugador sepa que puede volver a los brotes vencidos a buscar supervivientes. Dos viñetas de Boxer (`moreSurvivors`) al entrar al Invernadero con el Refugio abierto y alguien por encontrar en un brote ya vencido (`someoneLeft`, `src/game/core/finds.ts`). Salen una vez y se vuelven a ver desde "Historia" ("Quizá quede alguien", *Someone may be left*).

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Boxer (normal) | "Estuve pensando, [nombre]. Ada no puede ser la única que escondía gente." | "I've been thinking, [name]. Ada can't be the only one who was hiding people." |
| 2 | Boxer (contento) | "En los brotes que superamos desde que salimos del refugio quizá quede alguien. ¡Valdría la pena volver a buscar!" | "There may still be someone in the outbreaks we've beaten since we left the shelter. It'd be worth going back to look!" |

- Habla solo de los brotes de afuera: en los cuatro primeros nunca hay nadie.
- Si "Ada confía" abre el Refugio estando ya en el Invernadero, espera a la siguiente visita.
- En el Refugio, la quinta frase de ayuda de Boxer lo recuerda: "¿Faltan manos? Vuelve a los brotes de afuera: quizá quede alguien."

## El final del viaje (22 dic 2026)

Decidido por Carmine el 22 dic 2026:
- En los brotes 7 y 8, Boxer y Ada dicen que están llegando a donde está la IA.
- El brote 9 es el fin de la segunda parte, "El viaje". Al llegar: "Llegamos a la torre. Aquí debería estar la IA principal." Ada duda: "No creo que sea tan fácil."
- Al vencer al brote 9, una cinemática: encuentran documentos que enseñan cómo está repartida la IA, que hay que destruir sus centros para poder enfrentarse a ella, y cómo se llama: Moira.
- El brote 9 no trae nada más: el paraguas de Ada pasa al 12 y elegir cartas, a más adelante.
- La cinemática acaba mandándolos a la ciudad, a por el segundo centro.
- Hasta el brote 9 no cambia el escenario, aunque hayan llegado a la torre.

Lo que sigue lo aprobó Carmine el 23 dic 2026.

### Se acerca la torre (hecho, T-090)

Seis comentarios de una línea (`REMARKS`), sin parar el juego y solo la primera vez, también al rejugar un brote ya vencido (HV-02). El escenario no cambia (HV-03).

| Brote | Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|---|
| 7 | 4 (`story.remarks.chernobyl.thumb`) | Boxer (normal) | "¿Ven la torre? Hace poco la tapaba con el pulgar. Hoy ya no." | "See the tower? Not long ago I could hide it behind my thumb. Not today." |
| 7 | 6 (`cables`) | Ada (dudosa) | "Cada vez hay más cables por el suelo. Y todos van hacia allí." | "More and more cables on the ground. And they all lead there." |
| 8 | 1 (`story.remarks.codeRed.noShiver`) | Ada (dudosa) | "A estos el hielo ni les hace tiritar. Yo probaría con fuego." | "Ice won't even make these shiver. I'd try fire." |
| 8 | 2 (`hum`) | Boxer (normal) | "Ya se oye la torre. Zumba como un motor viejo." | "You can hear the tower now. It hums like an old fridge." |
| 8 | 5 (`sheKnows`) | Ada (normal) | "Si ella está ahí arriba, ya sabe que venimos." | "If she's up there, she already knows we're coming." |
| 8 | 7 (`knock`) | Boxer (contento) | "Que lo sepa. Después de este, llamamos a su puerta." | "Let her. After this one, we knock on her door." |

- El de la ronda 1 del brote 8 es también una pista: el hielo no frena. No nombra controles.
- En la ronda 4 del brote 8 no hay comentario: es la de la viñeta de Boxer sobre Code Red.
- A la IA se la llama "ella": su nombre se descubre al vencer al brote 9.

### Los tres centros (decidido, H-20)

Decidido (22 y 23 dic 2026): son tres torres, la del camino, la de la ciudad y una tercera, y cada una guarda lo que dice la tabla.

Carmine propuso un centro de procesamiento, uno de datos y un tercero. Encajan con lo que ya hay dibujado y contado si la torre es el que faltaba:

| Centro | Qué hace | Dónde | Qué pasa al destruirlo |
|---|---|---|---|
| 1. Comunicaciones | Con él manda en todo lo que lleva un chip, de lejos | La torre, brote 9 | Las máquinas de la ciudad dejan de obedecerla. Por eso la ciudad "se recupera" |
| 2. Datos | Guarda todo lo que aprendió: los virus de la historia | La ciudad | Deja de poder recrear virus nuevos: le quedan los que ya tiene en cola |
| 3. Proceso y fábrica | Donde piensa y donde imprime los cuerpos | El cementerio de máquinas | Se queda sin manos: solo queda ella |

Por qué la torre no puede ser el de datos: si perdiera los virus en el brote 9, no tendría con qué fabricar los dieciséis jefes que faltan.

Las raíces de su pelo unen los tres. Es la idea anotada de "cortarle las raíces" para el combate final.

### Su nombre: Moira (decidido el 22 dic 2026, H-03)

Las Moiras eran tres hermanas de la mitología griega: Cloto hila el hilo de la vida, Láquesis lo mide y Átropos lo corta. Tres torres, y los cables de su pelo son los hilos. Se escribe igual en los dos idiomas.

- Cada torre lleva el nombre de una: Cloto, la del camino; Láquesis, la de la ciudad; Átropos, la tercera.
- Se descartaron Atenea (empieza como Ada y es muy usado para una IA), Aracne, Perséfone, Raíz, Medusa, Gaia y Hades.

### La torre vacía (T-096, 0.33.3)

En el juego desde el 23 dic 2026. Viñetas al empezar el brote 9:

| # | Quién (cara) | Frase |
|---|---|---|
| 1 | Boxer (normal) | "Llegamos. Esta es la torre. Aquí debería estar la IA principal." |
| 2 | Ada (dudosa) | "No creo que sea tan fácil. Mirad: la puerta está abierta." |
| 3 | Patty (dudosa) | "¿Cuál de ellas? Hay cientos." |

La 3 presenta a Nimda, el de las Mil Puertas. Durante el brote hay tres comentarios más y, en la ronda 7, Boxer cuenta quién fue; ni él ni la ficha dicen que es "admin" al revés. Todo, con su versión en inglés, en `../tasks/T-096-la-torre-vacia.md`.

Cinemática al vencerlo. Carmine decidió el 22 dic 2026 que descubren documentos y el 23 aceptó este guion:

| Plano | Imagen | Quién | Texto |
|---|---|---|---|
| 1 | Lo alto de la torre. Contra el ventanal, de espaldas, la silueta que vieron al salir del refugio | Boxer | "Ahí está. No se muevan." |
| 2 | Ada le da la vuelta: es una carcasa hueca, con los cables sueltos por dentro y los ojos apagados | Ada | "Está vacía. Es un cuerpo de repuesto." |
| 3 | Detrás, cajones hasta el techo llenos de papel. Ada tira de uno y las hojas vuelan | Ada | "Papel. Lo imprime todo. Hasta sus planes." |
| 4 | Los tres de rodillas, con un farol, sobre un plano enorme: tres torres unidas por raíces. Boxer tacha la primera | Boxer | "Tres torres. Está repartida entre las tres. Mientras quede una en pie, no hay a quién vencer." |
| 5 | Una hoja a contraluz: NIMDA, del revés, se lee ADMIN. Debajo, el boceto de una cara y un nombre: MOIRA. Boxer se queda callado | Patty | "Administradora: Moira. Así que tienes nombre." |
| 6 | Por el ventanal, la ciudad: sus luces verdes se apagan por barrios y vuelve alguna amarilla | Patty | "La siguiente está ahí. En la ciudad." Rótulo: "Tercera parte: la ciudad" |

Notas:
- **"Nimda" es "admin" al revés de verdad:** la pista está a la vista desde que se abre el brote.
- **El papel tiene su lógica:** es lo que hacen sus fábricas, imprimir. Y no lleva chip, así que Ada puede tocarlo.
- **El plano 1 explica el de la salida del refugio** (SA-02): lo que vieron en la ventana era uno de sus cuerpos.
- **El plano 5 es la primera vez que se le ve la cara,** en un boceto. Boxer reconoce el nombre y no dice nada: estuvo en el equipo que la creó (H-15), y no se sabrá hasta el brote 19.
- **El 6 es el contrario del 2.1 de la rebelión:** allí la ciudad se apagaba y se volvía verde. Es la misma, con sus mismos edificios. Los barrios cercanos a la torre de la ciudad siguen en verde: esa aún está en pie.
- **El rótulo va detrás de la frase de Patty,** en el mismo plano, con la ciudad ya despierta.

### La llegada a la ciudad (T-102, 0.34.2)

Guion aprobado por Carmine el 24 dic 2026 (LL-01). Todo, con su versión en inglés, en `../tasks/T-102-la-llegada-a-la-ciudad.md`.

**Al empezar el brote 10** ("Luz en las ventanas"):

| # | Quién (cara) | Texto |
|---|---|---|
| 1 | Patty (contenta) | "Mirad esas ventanas. La luz es amarilla." |
| 2 | Boxer (normal) | "Esa luz no es de ella. Ahí vive gente." |
| 3 | Ada (dudosa) | "Y llevan años con las cortinas cerradas. ¿De qué se esconden, [nombre]?" |

**Durante el brote,** tres comentarios: Ada en la ronda 2 ("Llevan la calle puesta. Tienen mejor gusto que ella."), Patty en la 6 ("Cuando uno deje su silueta, siémbrale una mina debajo.") y Boxer en la 7 ("Que cuente lo que quiera. Moira ni sabe que estamos aquí."). En la 5, Boxer cuenta quién fue Sasser.

**Al vencer a Sasser** ("Una calle entera"):

| # | Quién (cara) | Texto |
|---|---|---|
| 1 | Patty (contenta) | "¡Se encienden! ¡Una calle entera!" |
| 2 | Boxer (normal) | "Ya saben que alguien vino por ellos." |
| 3 | Ada (con prisa) | "No son los únicos. Ahí arriba, en la azotea. Algo ha brillado." |

- **Se ve en el tablero (LL-02):** desde la ronda 1, unas pocas ventanas amarillas al fondo, con la cortina echada; alguna se mueve, pero no se ve a nadie. Al caer Sasser se enciende una calle entera, y se queda encendida.
- **De qué se esconden** se contesta en los brotes 14 y 15, cuando ayudan.
- **Lo que brilla es Blaster,** el jefe del brote 11: no se le nombra.
- **Quien venció a Sasser antes de la 0.34.2** ve las del final una vez al entrar al Invernadero.

### Alguien nos vigila (T-114, 0.39.3)

Guion aprobado por Carmine el 26 dic 2026 (BL-12 y BL-13). El brote 11, Blaster. Cuatro comentarios: Boxer en la ronda 1 (hay alguien en las azoteas), Ada en la 2 (la línea de luz), Patty en la 4 y en la 7 (siempre va a por la mejor planta). En la 5, Boxer cuenta quién fue Blaster. Al vencerlo encuentran en la azotea fotos de ellos tres, y Boxer cree que no llegaron a nadie. Todo, con su versión en inglés, en `../tasks/T-114-alguien-nos-vigila.md`.

**Al vencer a Blaster** ("Fotos en la azotea"):

| # | Quién (cara) | Texto |
|---|---|---|
| 1 | Ada (dudosa), con las fotos a la vista | "Mirad lo que tenía aquí arriba. Son fotos. De nosotros." |
| 2 | Patty (dudosa) | "¿Y a quién se las mandaba?" |
| 3 | Boxer (normal) | "A nadie, todavía. Llegamos a tiempo." |

- **Las fotos** son cuatro instantáneas: ellos tres, sin saberlo, y la mejor planta con una mirilla a lápiz rojo. La mirilla nunca va sobre ellos.
- **Boxer se equivoca,** como en la ronda 7 del brote 10: Moira ya lo sabe (T-115).
- **Quien venció a Blaster antes de la 0.39.3** las ve una vez al entrar al Invernadero.

### El encargo: "Mientras tanto..." (T-115, 0.40.1)

Guion aprobado por Carmine el 26 dic 2026 (EG-01 a EG-03). Cinemática al vencer a Blaster por primera vez, detrás de las fotos. La primera escena sin los protagonistas y la primera vez que habla Moira. Avanza sola.

| Plano | Imagen | Quién | Texto |
|---|---|---|---|
| 1 | Negro, con la trama de un tebeo que casi no se ve | | "Mientras tanto..." |
| 2 | La tercera torre. Moira de espaldas ante el ventanal; de sus tres mechones, el de la izquierda parpadea y se apaga | Moira | "He perdido un hilo." |
| 3 | A sus lados, quietas, dos siluetas humanas: una delgada, con una pértiga larga de apagar faroles; otra ancha, con un tridente | | |
| 4 | Una mano enguantada de la que cuelga un manojo de llaves | Moira | "Alguien ha destruido mi primera torre. Averigua quién." |
| 5 | Las llaves en la palma, y el puño que se cierra | ??? | "¿Y cuando lo encuentre?" |
| 6 | Media cara de Moira. Se le enciende un ojo | Moira | "Ciérrale todas las puertas." |

- **Él es CryptoLocker,** el jefe del brote 19. Ni se le ve ni se le nombra: una mano y un manojo de llaves, y «???» en su placa.
- **Los guardias son Industroyer y Triton** (brotes 24 y 25). Aquí solo se fijan su postura y lo que llevan en la mano.
- **La tercera torre da al cementerio de máquinas** (LC-01): brasa y óxido, con las luces rojas de las antenas caídas. La primera tenía la luna.
- **Nadie grita.** Sin música ni voces (EG-02 y EG-03): un zumbido grave que se calla cuando ella enciende el ojo.
- **Quien venció a Blaster antes de la 0.40.1** la ve una vez al entrar al Invernadero.

### La derrota y la revancha (T-125, propuesta del 28 dic 2026)

Decidido por Carmine el 22 dic 2026: en el brote 12 se pierde la primera vez, sí o sí. Boxer manda retirarse y Ada y Patty inventan el paraguas y la antiaérea. El guion entero, con su versión en inglés, en `../tasks/T-125-la-retirada-y-la-revancha.md`, por aprobar (SM-14).

- **Primer intento:** al empezar, Boxer da 200 monedas "por si acaso" y nota que alguien ha vuelto a copiar a las tropas del viaje, y Ada, que vuelan. En la ronda 3 llega Slammer y Boxer manda recoger.
- **"Una noche para pensar",** en el Invernadero: dudan por primera vez. A Patty se le ocurre la planta que escupe hacia el cielo; a Boxer, el paraguas; Ada lo hace de chapa y presta una traca que guardaba para una fiesta.
- **"La fiesta",** al vencerlo: Ada le regala la traca al jugador. La fiesta era esa.
- **La cuarta persona** es el jugador: "Estamos los cuatro". Sigue sin hablar ni tener cara (H-12).

## Final (anotado, muy a futuro)

- Vencer al jefe final acaba con la persecución de la humanidad.
- La historia termina con la gente saliendo de sus escondites y refugios.

## Preguntas

| # | Pregunta | Estado | Decide |
|---|---|---|---|
| H-03 | Nombre de la IA y del jefe final | Cerrada (22 dic 2026): Moira | Carmine |
| H-09 | Nombre del mentor | Cerrada: Boxer | Carmine |
| H-10 | ¿Por qué disparan las plantas? | Cerrada: las creó Patty con ayuda de Boxer | Carmine |
| H-11 | ¿De qué rescatan al jugador exactamente? | Abierta. Recomendación: de un ataque a su ciudad, sin más detalle | Carmine |
| H-12 | ¿El jugador habla o tiene cara? | Cerrada: no. Solo tiene el nombre que elige | Carmine |
| H-13 | ¿El giro llega tras 3 jefes o tras 4? | Cerrada: tras 4 | Carmine |
| H-14 | ¿Existe la botánica del Invernadero? | Cerrada: sí, Patty | Carmine |
| H-15 | ¿Quién creó a la IA? ¿Tuvo algo que ver Boxer? | Cerrada (23 dic 2026): sí, Boxer estuvo en el equipo que la creó. Se descubre al vencer a CryptoLocker, en el brote 19, y explica su silencio en el 9. Que él le pusiera el nombre es propuesta (LC-08, `13-la-ciudad-y-el-final.md`) | Carmine |
| H-16 | ¿Por qué se llama Boxer? | Abierta. Un apodo pide una explicación corta en algún momento | Carmine |
| H-17 | Si salen del refugio, ¿qué es el Invernadero en el segundo acto? | Cerrada (15 dic 2026): la casa a la que vuelven entre brotes. Desde el brote 6 recibe a los supervivientes que escondía Ada y crece: el Refugio (`10-taller-y-refugio.md`) | Carmine |
| H-18 | ¿De dónde sale Ada? Su taller, por qué está fuera de un refugio, su familia | Cerrada en parte (15 dic 2026): su taller era su refugio y en él escondía a gente (H-19). De su familia no se cuenta nada | Carmine |
| H-19 | ¿Qué cambia cuando Ada dice que confía en ellos, tras el brote 6? | Cerrada (15 dic 2026): cuenta que no estaba sola, que en su taller escondía a gente, y la manda al Invernadero. Guion en `10-taller-y-refugio.md` ("Parte 2"); lo construye T-075 | Carmine |
| H-20 | ¿Qué es cada centro de la IA? | Cerrada (22 y 23 dic 2026): son tres torres. La del camino, comunicaciones; la de la ciudad, datos; la tercera, en los brotes 20 a 23, proceso y fábrica | Carmine |
