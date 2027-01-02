# Guía de idiomas

Cómo se escriben los textos de Rebrote para que salgan en español y en inglés (T-011). La decisión de fondo está en el ADR-0009.

## 1. Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `src/i18n/es.ts` | Todos los textos en español. Es el idioma de referencia: de aquí sale el tipo `Dictionary` |
| `src/i18n/en.ts` | Los mismos textos en inglés, con las mismas claves (si falta o sobra una, `npm run build` falla) |
| `src/i18n/index.ts` | Idioma en curso (`getLanguage`, `setLanguage`), textos (`text()`), formatos de número, porcentaje, segundos y fecha, e idioma del navegador (`detectLanguage`) |
| `src/ui/useText.ts` | `useText()` y `useLanguage()` para React: el componente se vuelve a pintar al cambiar de idioma |
| `src/ui/story/neutralSpanish.test.ts` | Boxer sin "vosotros" y ningún texto en español con las jergas de la lista (T-103) |
| `src/i18n/i18n.test.ts` | Mismas claves en los dos, un aviso por ronda de cada brote, ninguna función que devuelva "undefined", ningún "mundo" y los formatos |

## 2. Cómo se usa

- **En React:** `const t = useText();` y luego `t.pause.title`. Nada de textos escritos en el JSX.
- **En escenas, vistas y módulos puros:** `text().board.attack` en el momento de usarlo, no guardado en una constante al cargar el módulo (el idioma puede cambiar).
- **Textos con números:** son funciones. Los números llegan ya formateados con el idioma:
  - `formatNumber(57.5)` → "57,5" o "57.5". Sin ceros de sobra y sin separador de miles.
  - `formatPercent(0.4)` → "40 %" o "40%".
  - `formatSeconds(1240)` → "1,24 s" o "1.24 s".
  - `formatSavedAt(savedAt, now)` → "hace 5 minutos" o "5 minutes ago".
  - `formatAmount(12345)` → "12.345" o "12,345". Enteros con separador de miles (en español, desde 5 cifras: "1080"); para las semillas (T-020), que llegan a 6 cifras.
  - Los enteros (rondas, niveles, monedas) se pasan tal cual.
- **Los números salen de las reglas.** El diccionario nunca lleva un número de balance: "cuenta 2 s" es `text(formatSeconds(MINE.countdownMs))`, no "2 s" escrito.
- **Plurales:** los resuelve la función ("1 vida" / "3 vidas"; "1 life" / "3 lives").
- **Las reglas no llevan texto.** Si una regla necesita algo que se dice (un grito de Creeper), lleva una clave (`shout: 'escort'`) y la vista busca su texto.

## 3. Cambiar de idioma

- Se cambia en Opciones (menú de inicio), en Ajustes (pausa) y con el selector ES/EN del pie del menú de inicio.
- `setLanguage` avisa a React en el acto. El juego de Phaser se recrea, como al cambiar la calidad, y la partida sigue: así lo pintado en el lienzo (rótulos, bocadillos, texturas con texto como la pantalla "CARGANDO" de Creeper) sale ya en el idioma nuevo.
- Por defecto, el idioma del navegador si es español o inglés; si no, inglés. Se guarda en `rebrote.ajustes`.

## 4. Estilo

- **Español:** el de siempre (vocabulario fijo de `CLAUDE.md`: infundir, fusionar, nivel). Coma decimal y espacio antes de "%".
- **Inglés:** frases cortas y naturales, ortografía de Estados Unidos ("color", "armored"), punto decimal y "%" pegado. Vocabulario fijo:

  | Español | Inglés |
  |---|---|
  | Disparadora | Shooter |
  | Cañón | Barrel |
  | Infundir | Infuse |
  | Fusionar | Fuse |
  | Nivel | Level |
  | Mina | Mine |
  | Escudo, muro (T-024) | Shield, wall |
  | Gusano, acorazado, escupidor | Worm, armored worm, spitter worm |
  | Copycat, Copycat acorazado, Copycat escupidor (T-025) | Copycat, Armored Copycat, Spitter Copycat |
  | Copia (de un Copycat) | Copy |
  | Minstrel, verso (T-025) | Minstrel, verse |
  | Elk Cloner, el Poeta; poema entero (T-026) | Elk Cloner, the Poet; whole poem |
  | Lurker, Skipper (T-038); oculto, descubierto | Lurker, Skipper; hidden, spotted |
  | Brick (T-079); a cubierto, la columna; el escudo, la plancha | Brick; in cover, the column; the shield, the plate |
  | Brain, el Cerebro (T-039); formateado | Brain, the Mastermind; formatted |
  | Reclutado por Morris (T-041: una tropa que vuelve en otro brote) | Recruited by Morris |
  | Reclutado por Michelangelo (T-053; desde T-056 su nombre sale de `info.enemy.names`, como el de los demás jefes) | Recruited by Michelangelo |
  | Reclutado por Melissa (T-063; desde T-065 su nombre sale de `info.enemy.names`, como el de los demás jefes) | Recruited by Melissa |
  | Reclutado por Chernobyl (T-078; mientras su brote está en preparación, su nombre sale de `outbreak.comingBoss`) | Recruited by Chernobyl |
  | Reclutado por Code Red (T-087; desde T-089 su nombre sale de `info.enemy.names`, como el de los demás jefes) | Recruited by Code Red |
  | Reclutado por Nimda (T-092; desde T-094 su nombre sale de `info.enemy.names`, como el de los demás jefes) | Recruited by Nimda |
  | Code Red, la Marea Roja; marea alta, marea baja (T-089) | Code Red, the Red Tide; high tide, low tide |
  | Puerta; se abrirá aquí, abierta; cerrar la puerta (T-093); empujar la puerta (T-094) | Door; it will open here, open; shut the door; push the door away |
  | Reinicio; Sasser cuenta; se levantará; ya se levantó: no volverá (T-100). En inglés, las tropas son *it* y "tumbar" es *knock down* | Reboot; Sasser is counting; will get back up; got up once: it won't again |
  | Nimda, el de las Mil Puertas; asomado, cambia de puerta, a pie (T-094). Habla de usted, como un portero muy educado, y nunca se dice que su nombre es "admin" al revés (NI-01). En inglés es *it*, como los demás jefes | Nimda of the Thousand Doors; leaning out, switching doors, on foot |
  | Sasser, el Reinicio; se prepara para contar, ¡cuenta!, ¡cancelado!, aturdido (T-101). Habla de "ustedes", con la calma de un aviso del sistema. No se cuenta quién lo hizo, su país ni a quién afectó (SS-01) | Sasser, the Reboot; getting ready to count, counting!, canceled!, stunned |
  | Blaster, el Francotirador; azotea (nunca "tejado"); escondido, ¡a la vista!, apuntando; dormida, despertar (T-110). Habla de "ustedes", tranquilo y seco. No se cuenta quién lo hizo, su país, a qué empresa apuntaba ni a quién afectó (BL-01) | Blaster, the Sniper; rooftop; hiding, in sight!, taking aim; asleep, wake up |
  | Slammer, el Relámpago; arriba, ¡en picado!, en el suelo; aplasta, rebota; copia de Slammer; ¡cazado! (T-123). Habla poco y con prisa, en frases de una a tres palabras, sin dirigirse a nadie. No se cuenta quién lo hizo, su país, qué programa aprovechaba ni qué servicios cayeron (SM-01) | Slammer, the Lightning Bolt; up high, diving!, on the ground; crushes, bounces; Slammer copy; gotcha! |
  | Dropper; carga, volando; se va (T-117). No quiere cruzar: "se va por arriba". Lo que suelta son "tuercas", nunca "bombas" | Dropper; payload, flying; flies away. Steel nuts, never "bombs" |
  | Inmune; inmune a la ralentización, a la quemadura (T-088) | Immune; immune to slowing, to burning |
  | Moneda | Coin |
  | Semillas (T-020) | Seeds |
  | Vidas | Lives |
  | Ronda | Round |
  | Brote ("Brote 1: Creeper") | Outbreak ("Outbreak 1: Creeper") |
  | Ficha | Info card |
  | Invento, carga (T-021, T-036: antes "poder") | Gadget, charge |
  | Recolocar, granada, muro de hielo (T-021) | Replant, grenade, ice wall |
  | Arrancar (T-046: quitar una disparadora o un muro y recuperar la mitad) | Uproot |
  | Laboratorio de Patty, fabricar, mejorar, inventos del brote, vivero (T-022, T-036: antes "tienda", "comprar" y "plantas") | Patty's Lab, build, upgrade, outbreak gadgets, nursery |
  | Beta; compartir, comentarios; apoyar el proyecto (T-044) | Beta; share, feedback; support the project |
  | Artilugio (T-062: lo que fabrica Ada, sin chips; "gadget" ya es invento) | Contraption |
  | Ingenio (T-081: lo de un uso que fabrica Ada); rueda dentada, abrojos, traca (T-120); "Inventos e ingenios" | Device; cogwheel, caltrops, firecracker string; "Gadgets and devices" |
  | Engranajes; Taller de Ada; mejorar, mejora, paso, "Al máximo" (T-073) | Gears; Ada's Workshop; upgrade, upgrade, step, "Maxed out" |
  | Investigaciones (el rótulo de la mesa); investigar, investigado (T-083: nunca "comprar") | Research; research, researched |
  | Pasiva; impulso, impulsada (T-105) | Passive; boost, boosted |
  | A toda marcha (T-106) | Full Throttle |
  | Monedas de inicio (T-106) | Starting coins |
  | Mochila más grande (T-107) | Bigger backpack |
  | Curar al fusionar, curar al infundir (T-106) | Heal on fusing, heal on infusing |
  | Cuerda y virote (las mejoras de la ballesta, T-073) | String and bolt |
  | Tirachinas; vaina; horquilla y liana (T-111) | Slingshot; pod; fork and vine |
  | Dionea, en femenino; espinas (T-118; nunca "atrapamoscas" ni "cepo" al jugador, ni "cañón") | Dionaea; thorns |
  | Paraguas; cubrir (T-119; nunca "sombrilla" ni "montar" para ponerlo) | Umbrella; cover |
  | Candado, "Prestada por Ada" (T-122: lo que no se quita en el brote de Slammer) | Locked in, "Lent by Ada" |
  | Refugio; supervivientes; sitio; oficio, puesto; descansar, "de camino" (T-075) | Refuge; survivors; room; job, spot; resting, "on the way" |
  | Semillero, cesto, recoger; exploradores, banco del taller, recaderos (los oficios, T-075) | Seedbed, basket, collect; scouts, workbench, runners |
  | Enviar a otro refugio, regalo de despedida (T-076; nunca "vender" ni "despedir") | Send to another shelter, farewell gift (never "sell" or "fire") |

- Creeper habla en mayúsculas, como en su terminal. En inglés su frase de entrada es la del original de 1971: "I'M THE CREEPER: CATCH ME IF YOU CAN!".
- Elk Cloner (T-026) habla siempre rimando, en español y en inglés: cada frase rima en su idioma (no se traduce palabra por palabra). Sus versos se inventan para el juego: no se reproduce el poema del virus de verdad.
- Brain (T-039) habla como un contestador automático y se burla de que no lo ven: el Brain real dejó su teléfono en el código y enseñaba una copia limpia del disco a quien lo miraba. Su frase de entrada es "¿Me buscabas? Deja tu mensaje." (BR-09). Al caer, "¡Formateado!": un disquete se formatea para quitarle el virus.
- Morris (T-042) pide perdón todo el rato mientras lo inunda todo: el Morris real lo escribió un estudiante que solo quería medir la red, y un fallo lo hacía copiarse sin parar. Su frase de entrada es "¡Perdón, perdón! ¡No paran de salir!" (MR-09). Habla en un bocadillo de consola, en minúsculas y sin gritar. Al caer, "¡Parcheado!": en 1988 se paró con parches. La sobrecarga es "Sobrecarga" y, en inglés, "Overload".
- **Nombres que se conocen en inglés (22 nov 2026, Carmine):** si el nombre de un enemigo, un personaje o una pieza es más conocido en todo el mundo en inglés, se queda en inglés también en español, como un nombre propio y con mayúscula: Creeper, Copycat, Minstrel. Lo que lo describe sí se traduce ("Copycat acorazado" / "Armored Copycat"), y en plural no cambia ("los Copycat"). Si hay duda, se pregunta a Carmine.
- No se traducen: "Rebrote", Creeper, Elk Cloner (T-026), Copycat y Minstrel (T-025), Lurker y Skipper (T-038), Brick (T-079), Capper, Lid y Sprayer (T-098), Spotter (T-108), Dropper (T-117), Brain (T-039), Morris (T-042), Boxer, Patty, Ada (T-062), los nombres de tecnologías, el nombre de cada idioma en el selector y el apodo que pone Boxer, "Rookie" (T-033, NJ-03), que vive en `src/game/playerName.ts` porque se guarda en el perfil como un nombre más.
- El nombre del jugador (T-033) es un dato: nunca se traduce y siempre va como argumento dentro de la frase (`story.lines`, `greenhouse.hello`, `name.saved`).
- La IA de la historia es "ella" en español y "she" en inglés (T-031).
- **El giro (T-043).** En el brote 4 Boxer anima y propone salir; Patty duda, pero poco, sin drama, y se va convenciendo. Su última frase es "Nos espera un largo viaje." / "We have a long journey ahead."
- **El viaje (T-057).** Afuera hay esperanza, pero no hay que confiarse: en la salida del refugio Boxer y Patty se maravillan del cielo, y en su primer comentario Patty avisa ("No te confíes. Aquí fuera ya no hay muros que nos protejan." / "Stay sharp. Out here, there are no walls to protect us."). El rótulo del segundo acto es "Segunda parte: el viaje" / "Part two: the journey".
- **La torre vacía (T-096).** El rótulo del tercer acto es "Tercera parte: la ciudad" / "Part three: the city". La IA se llama Moira en todos los idiomas, y ningún texto anterior a esa cinemática la nombra ni cuenta que Nimda es "admin" al revés (hay test en `stories.test.ts`): hasta entonces es "ella" / "she". Después puede llamarse por su nombre: Boxer lo hace en la ronda 7 del brote 10 (T-102).
- **ADMIN no vale en todos los idiomas.** La hoja de esa cinemática está dibujada: por detrás pone NIMDA y al darle la vuelta, ADMIN, que se entiende en español ("administradora") y en inglés ("admin"). Si llega un idioma donde "admin" no se entienda, el dibujo no cambia (es el nombre del virus): lo tiene que aclarar la frase de Patty (`story.lines.emptyTower.name`).
- **Quién habla (T-032).** Las frases de los tours las dice Boxer: de tú, con prisa y algo de gracia, pero cortas e igual de claras. Lo que presenta un desbloqueo lo dice Boxer en el brote 1 y Patty desde el brote 2 (`unlock.presenters`: Patty siempre empieza por "¡He creado algo nuevo!"); los artilugios, Ada (T-062), orgullosa de que están hechos a mano y sin chips. Patty en el Invernadero (`greenhouse.patty`): frases cortas que puedan salir en cualquier momento, sin contar nada del juego. Quien lleva cada sitio del Invernadero (`greenhouse.hosts`, T-074): primero, para qué sirve el sitio, dicho por Ada o Boxer en primera persona ("Aquí afinamos la ballesta…"); Patty, en cambio, habla siempre como el personaje (sus plantas, sus ideas, su Laboratorio) y nunca de cómo funciona el juego (Carmine, 16 dic 2026); en el Refugio, mientras está por llegar, lo que pasará cuando lleguen.
- **Cómo habla cada uno (T-103, Carmine).** Un español que se entienda igual en Vigo, en Caracas y en México: ningún texto usa jergas de un país, ni de España ni de América. A cada personaje lo distinguen su acento y su forma de decir las cosas, no las palabras de un sitio. Al jugador se le habla de tú.
  - **Boxer:** español latino neutro. A varios les habla de "ustedes" ("No se muevan"), también en tours, avisos y el Refugio, y para lo que acaba de pasar usa el pasado simple ("Llegamos", no "Hemos llegado"). Hay test (`src/ui/story/neutralSpanish.test.ts`).
  - **Patty y Ada:** español de España, con "vosotros" ("Mirad: la puerta está abierta").
  - **Jefes:** cada uno con lo suyo. Nimda, siempre de usted y de "ustedes"; Sasser y Blaster, de "ustedes"; Slammer, de nadie: no tiene tiempo; Morris y Michelangelo, de "vosotros" (Carmine, 23 dic 2026).

  | Se evita | En su lugar |
  |---|---|
  | coger (con test) | agarrar, tomar; "recoger" sí vale |
  | pillar (con test) | atrapar, encontrar, alcanzar |
  | ordenador (con test) | equipo |
  | guay, mola (con test) | genial, me gusta |
  | "Vale." para decir que sí | "Está bien." ("vale para" y "vale más" sí) |
  | móvil | teléfono |
  | enfadado | furioso |
  | chapa | metal; la de una botella, tapa de botella |
  | muelle (la pieza) | resorte |
  | nevera | otra comparación: cambia en cada país |
  | "Dale a" un botón | "Toca" |

- **Ada (T-062).** Unos 15 años: lista, directa, un poco mandona y con humor. Habla de vosotros a Boxer, Patty y el jugador ("you lot" en inglés), y a la IA la llama "ella" ("she"), como los demás.
- **El aviso de beta (T-044)** dice que viene más, nunca cuándo: sin fechas ni promesas. Sus textos están en `beta` de `src/i18n/`; el asunto del correo de "Comentarios" va en el idioma del jugador y lleva la versión del juego.
- Un texto en inglés puede ser más largo: hay que comprobar que cabe donde va (cartas de tamaño fijo, botones del menú, rótulos del tablero) en los dos idiomas.

- **Nada "recomendado" (Carmine, 23 dic 2026):** al jugador no se le dice qué nivel, planta o mejora se recomienda para un brote. El nivel con el que se espera que llegue es un dato interno, para las simulaciones y las specs.

## 5. Lista de comprobación

### Texto nuevo
- [ ] Está en `es.ts` y en `en.ts`, con la misma clave. Ninguno escrito a mano en un componente, una escena o una vista.
- [ ] Si lleva números, es una función y los recibe formateados (`formatNumber`, `formatPercent`, `formatSeconds`). Ningún número de balance escrito dentro.
- [ ] En escenas y vistas se lee con `text()` al usarlo; en React, con `useText()`.
- [ ] Cabe en su sitio en los dos idiomas, también en el HUD compacto (860 y 568 px de ancho).
- [ ] Si se pinta en una textura, se lee en su pintor (los `*Art.ts` que registra `textures.ts`) (el juego se recrea al cambiar de idioma y la vuelve a pintar).
- [ ] En español no lleva palabras de un solo país y, si lo dice Boxer, va de "ustedes" (T-103, "Cómo habla cada uno").

### Ronda nueva
- [ ] Su aviso de una línea está en `round.notices.<brote>` (el `id` de su brote), en su posición, en los dos idiomas (el test comprueba que hay uno por ronda de cada brote).

### Brote nuevo (T-018)
- [ ] Sus avisos de ronda están en `round.notices.<brote>`, uno por ronda, en los dos idiomas.
- [ ] Si un aviso nombra una carta con otra palabra, esa palabra está en `round.cardWords` (separadas con `|`, en los dos idiomas): sin la carta, esa frase no sale (T-112). Lo que quede tiene que entenderse solo.
- [ ] Lo que cuenta Boxer de su jefe (T-032) está en `story.lore.<brote>` en los dos idiomas: `line`, una línea que avisa de que llega y dice qué fue el virus de verdad; `card`, lo completo para su ficha (el test comprueba que cada brote los tiene).
- [ ] Su jefe tiene nombre en `info.enemy.names`: de ahí sale "Brote N: jefe" (`outbreak.title`, compuesto en `src/ui/outbreakName.ts` con `bossName`). No se escribe a mano. Si el brote está en preparación y su jefe aún no es un enemigo del juego (T-024), el nombre va en `outbreak.comingBoss.<brote>` hasta que lo sea.
- [ ] Los textos que van con cada jefe (T-026) tienen el suyo, con su clave: `victory.title` y `victory.hint`, `defeat.bossTitle`, `bossText` y `bossHint`, `board.bossDown`, `boss.caught`, y lo que dice en su bocadillo (`creeper`, `elkCloner`), con su grito al mandar a la escolta en `shouts`.
- [ ] Si recluta tropas de brotes anteriores (T-041), no hacen falta nombres nuevos: vuelven con el suyo y la ficha dice quién las reclutó (`info.tags.recruited`, con el nombre de su jefe o el de `outbreak.comingBoss`).
- [ ] Ningún texto dice "mundo": esa palabra queda para el futuro (el test lo comprueba).

### Paso de un tour de ayuda (T-013)
- [ ] Su frase está en `tour.steps.<tour>.<paso>` en los dos idiomas, con la misma clave que el paso de `TOURS` (el test lo comprueba), y el tour tiene su nombre en `tour.names`.
- [ ] Es corta (unas seis u ocho palabras): lo importante lo enseñan la mano y el dibujo. Cabe en el bocadillo a 568 × 320.
- [ ] La dice Boxer (T-032): con su voz. Repasar una frase nunca la alarga: el test compara con lo que medía antes (`LENGTH_BEFORE_T032` en `tours.test.ts`; un paso nuevo se añade ahí con lo que mide).

### Viñeta nueva (T-031)
- [ ] Su texto está en `story.lines.<secuencia>.<viñeta>` en los dos idiomas, con la misma clave que el paso de `STORIES` (el test lo comprueba), y la secuencia tiene su título en `story.titles`.
- [ ] Es corta: dos o tres frases como mucho. Cabe en el bocadillo a 568 × 320 sin desplazarse.
- [ ] Si nombra al jugador, es una función que recibe su nombre o null, y sin nombre se lee bien (trato neutro).
- [ ] Los nombres de los personajes (Boxer, Patty, Ada) no se traducen.

### Cinemática nueva (T-049)
- [ ] El texto de cada plano está en `story.lines.<secuencia>.<plano>` en los dos idiomas, con la misma clave que el paso de `STORIES` y que el plano de su tabla (los tests lo comprueban), y la secuencia tiene su título en `story.titles`.
- [ ] Cada texto cabe en la franja a 568 × 320 en cuatro líneas como mucho: dos o tres frases.
- [ ] Los títulos de sus escenas, en `story.cinematic.scenes`, cortos: salen como el rótulo de un tebeo.
- [ ] Un rótulo (un plano que no dice nadie, T-057, o el que sale detrás de una frase, `card`, T-096) va en `story.lines` como los demás planos y es corto, como el título de un tebeo. Si lleva «: », lo de antes sale pequeño encima y lo de después, grande: «Segunda parte: el viaje» / «Part two: the journey».
- [ ] Si habla alguien sin retrato (T-115), su placa va en `story.faceless`; un plano mudo (`silent`) no lleva texto en `story.lines`.
- [ ] Lo que sale escrito dentro del dibujo (el mensaje de Creeper en la pantalla de 1971) es una cita y no se traduce. Lo que no es texto no pasa por `src/i18n/` (las zetas de la estatua dormida son un dibujo).

### Comentario nuevo (T-043)
- [ ] Su frase está en `story.remarks.<brote>.<frase>` en los dos idiomas, con la misma clave que en `REMARKS` (el test lo comprueba).
- [ ] Es una sola frase corta, de 80 caracteres como mucho (el test lo comprueba): se lee en unos 5 s y cabe en la esquina a 568 × 320 en tres líneas.
- [ ] Si nombra al jugador, es una función que recibe su nombre o null, como las viñetas.
- [ ] Cuenta la historia: nunca explica controles (eso es de los tours).

### Ánimo nuevo (T-127)
- [ ] Su frase está en `story.praise.first.<invento>` en los dos idiomas: corta, alegre y con la voz de quien lo hizo (Patty y Ada, español de España). No dice "poder" ni explica cómo se usa.

### Idioma nuevo
- [ ] `src/i18n/xx.ts` declarado como `Dictionary`, con su `locale` y `decimalComma`.
- [ ] Añadido a `LANGUAGES`, `LANGUAGE_NAMES` y al tipo `Language`.
- [ ] Probado entero: menú de inicio, HUD, pausa, fichas, avisos, derrota, victoria y créditos.
