# Mecánicas

## Vocabulario

| Término | Significa |
|---|---|
| Sembrar | Colocar una planta o un elemento en una casilla vacía |
| Infundir | Soltar un elemento sobre una disparadora ya sembrada |
| Fusionar | Arrastrar una disparadora sobre otra de la misma variante para sumar cañones |
| Nivel | Mejora individual de una disparadora (daño y cadencia) |
| Variante | Normal, de fuego, de hielo o con escudo (T-024) |
| Variante de color | El color con que vuelve una tropa de un brote anterior en el brote que la recluta (T-041): "las tropas de Morris". No es la variante de una disparadora |
| Reclutar | Lo que hace un brote que saca tropas de los anteriores en vez de traer las suyas (T-041). La ficha dice "Reclutado por Morris" |
| Sobrecarga | El rasgo del brote 4 (T-042): una barra que se llena con los enemigos vivos en el césped y, llena, acelera a todos menos al jefe |
| Muro | El escudo sembrado solo (T-024) |
| Arrancar | Quitar del tablero una disparadora o un muro y recuperar la mitad de lo gastado en ella (T-046). En inglés, *Uproot*; en el código, `uproot`. No es recolocar: arrancar la quita y devuelve moneda |
| Invento | Habilidad de un uso que se lanza desde el panel izquierdo: recolocar, granada y muro de hielo (T-021). Los fabrica Patty en su laboratorio. Hasta T-036 se llamaba "poder": en el código sigue siendo `power` |
| Carga | Cada uso de un invento en una partida (T-021) |
| Nivel de un invento | Lo que se mejora en el Laboratorio de Patty, del 1 al 10 (T-022) |
| Laboratorio de Patty | Donde se fabrican y mejoran los inventos y se sube el nivel base (el vivero), en el Invernadero (T-036; antes, la tienda y las plantas) |
| Fabricar | Comprar un invento con semillas (T-036; antes, "comprar") |
| Nivel base | Nivel con el que nace toda disparadora sembrada, del 1 al 5; se mejora en el vivero del Laboratorio de Patty (T-023) |

No se usa la palabra "combinar": se confundía con fusionar.

## Piezas del brote 1

| Pieza | Sembrada sola | Infundida en una disparadora |
|---|---|---|
| Disparadora | Dispara en su carril | No aplica |
| Fuego | Mina: al detectar un enemigo cerca cuenta 2 s, explota en área y desaparece | Las balas aplican daño progresivo |
| Hielo | Igual que la mina de fuego, pero ralentiza en área con efecto fuerte, y desaparece | Las balas ralentizan |

El elemento solo siempre tiene un efecto mayor que su versión infundida, a cambio de gastarse.

## Pieza de los brotes 2 y 3 (T-024, T-037)

| Pieza | Sembrada sola | Infundida en una disparadora |
|---|---|---|
| Escudo | Muro: aguanta mucho, no dispara ni explota y para lo que va hacia lo de detrás | Disparadora con escudo: dispara igual que una normal, con el doble de vida, y también para lo que va hacia las de detrás |

El escudo no se gasta al sembrarlo solo: es la defensa pura. Llega en dos pasos (T-037): el muro en el brote 2 y la infusión en el brote 3. Ver "Escudo (T-024)".

## Reglas confirmadas

### Regla de los niveles: premio cada 5 (T-035)
Decidida por Carmine el 22 nov 2026. Todo lo que tiene nivel (disparadoras, enemigos, poderes y el nivel base) da premio cada 5 niveles: el 5, el 10, el 15, el 20 y los que vengan si algún día el tope pasa del 20. Lo que da cada premio es de cada cosa (abajo, en la suya). Nunca se escribe la lista de niveles a mano: la regla está en `LEVEL_MILESTONES` de `balance.ts` y en `src/game/core/levels.ts` (`isMilestone`, `milestonesReached`, `compoundGrowth`).
- **Crecimiento compuesto:** el daño y la vida de plantas y enemigos crecen sobre lo que tenían en el nivel anterior, no sobre el nivel 1.

### Moneda
- Hay una sola moneda. Sembrar, infundir y subir de nivel compiten por ella.
- Se gana por enemigo eliminado y por goteo pasivo. No hay planta generadora en el brote 1 (D-01, cerrada el 19 nov 2026). Arrancar (T-046) devuelve la mitad de lo gastado en lo arrancado.
- **El goteo solo corre durante el ataque (T-010, A-02):** 25 por cada 10 s de ataque. En la preparación no se gana moneda esperando: su reloj se para y en el siguiente ataque sigue donde iba.
- **Cuánto da cada enemigo (T-009, P-03):** gusano 15, escupidor 20 y acorazado 25, sea cual sea su nivel. Los jefes (Creeper, Elk Cloner, Brain, Morris y Michelangelo) no dan moneda: al caer se gana la partida. La estatua dormida de Michelangelo (T-056, MI-03), cada vez que se vacía, suelta 25 monedas como un enemigo al caer (con la misma regla de cobrarse sola o quedarse en el suelo). Las tropas del brote 2 (T-025) dan lo mismo que su pareja del brote 1 (Copycat 15, Copycat escupidor 20 y Copycat acorazado 25), el Minstrel 25 y la copia de un Copycat 5. Las del brote 3 (T-038), también: Lurker 15, Lurker escupidor 20 y Lurker acorazado 25; el Skipper, 20. Una tropa que vuelve en otro brote (T-041) da lo mismo que en el suyo.
- Al eliminar un enemigo, el 90 % de las veces la moneda se cobra sola. El otro 10 % el enemigo la suelta en el suelo y solo se cobra si el jugador le hace clic; recogida así vale un 15 % más, redondeado hacia arriba (25 pasa a 29, 15 a 18).
- La moneda soltada que no se recoge se pierde al cabo de unos segundos.
- La moneda siempre es entera: nunca hay decimales en el saldo.

### Combate
- La disparadora dispara solo a enemigos de su carril que están por delante de ella y ya pisan el césped. A los que ya la pasaron no les dispara.
- Las balas no persiguen a nadie: dan al primer enemigo de su carril que encuentran. Si su objetivo muere antes, siguen hasta el siguiente. Desaparecen al impactar o al salir del tablero.
- El gusano avanza a velocidad constante. Al tocar una planta se para y la muerde a intervalos hasta destruirla; luego sigue.
- Cada enemigo que cruza el borde izquierdo resta una vida y desaparece. Sin vidas se pierde la partida (D-07 sigue abierta: de momento hay 3 vidas, como PROVISIONAL en `LIVES` de `balance.ts`).

### Brotes (T-018)
Decisiones B-01 a B-04 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0015.
- **Qué es un brote:** una campaña que termina en un jefe. Se llama por su número y su jefe: "Brote 1: Creeper" ("Outbreak 1: Creeper" en inglés). La palabra "mundo" no sale en el juego: queda reservada para el futuro (familias de virus, `00-vision.md`).
- Cada brote tiene su guion de rondas, sus tropas, su jefe y su saldo inicial. El brote 1 es el de Creeper (`02-brote-1-creeper.md`), el 2, el de Elk Cloner (`05-brote-2-elk-cloner.md`, T-026), el 3, el de Brain (`06-brote-3-brain.md`, T-039), y el 4, el de Morris (`07-brote-4-morris.md`, T-042); los jefes candidatos para los siguientes están en `03-ruta-de-brotes.md`.
- **Una partida es de un brote** y lo conserva al guardarse y cargarse. El indicador de ronda ("Ronda 3 de 10") y el resumen de la partida guardada ("Continuar" y "Reanudar", T-019) cuentan las rondas de su brote. Al vencer a su jefe, el brote queda vencido en el progreso permanente (T-017).
- **Lo aprendido se queda (B-01):** al empezar un brote, todo lo que desbloquearon los anteriores llega desbloqueado desde la ronda 1, con el último tope de nivel que pusieron. Sus rondas solo desbloquean lo nuevo: lo ya sabido no saca "¡YA LO TIENES!" ni su tour.
- **Y también hacia atrás (norma, ES-03, decidida por Carmine el 22 nov 2026):** lo desbloqueado en un brote vencido se puede usar al jugar los brotes anteriores, desde su ronda 1. Rejugar el brote 2 con el brote 3 vencido trae la infusión del escudo, y rejugar el brote 1 con el brote 2 vencido trae el escudo entero. Cuenta lo de los brotes vencidos, no lo que una partida a medias llegó a desbloquear. Lo que el propio brote enseña sigue llegando en su ronda, con su aviso y su tour; lo que llega de un brote posterior no avisa ni saca tour, porque ya se enseñó allí. Va con la partida (`MatchState.carried`): se decide al empezarla y no cambia aunque se venza otro brote con ella a medias. El tope de nivel no se trae hacia atrás: cada brote juega con el suyo. Una mecánica nueva se escribe para que funcione también en los brotes anteriores.
- **Brote en preparación (T-024):** un brote cuyo jefe aún no está en el juego tiene sus rondas, pero no se puede jugar: la ruta lo da por "Próximamente" y el Invernadero no lo ofrece. Lo fue el brote 2 hasta T-026, con un guion provisional de 3 rondas, y el brote 3 (Brain) desde T-037 hasta T-039, que trajo su jefe y sus 8 rondas. Lo fue el brote 4 (Morris) desde T-041 hasta T-042, que trajo su jefe y sus 9 rondas, y el brote 5 (Michelangelo) desde T-053 hasta T-056, que trajo su jefe y sus 5 rondas. Hoy no hay ninguno. En desarrollo, `?brote=N` en la dirección hace que "Nueva partida" empiece el brote N.
- **Cada brote empieza de cero (B-02):** tablero vacío, todas las vidas y el saldo inicial del brote. No pasan plantas ni monedas de un brote a otro.
- **El jefe se nombra siempre (B-03):** "Brote 2: Elk Cloner" desde el principio, también antes de llegar a él.
- **En orden (B-04):** para entrar en un brote hay que haber vencido al jefe del anterior; el primero siempre se puede jugar. Hasta la ruta de brotes (T-019), "Nueva partida" empieza el brote 1 y "Jugar otra vez" repite el mismo brote desde su ronda 1.

### Rondas (T-007, ampliadas en T-008 y T-009)
- El brote 1 tiene 9 rondas con guion (10 hasta T-047, que quitó la de repaso): cada una dice qué enemigos salen, cuándo y por qué carril. El guion está en las rondas del brote `creeper` de `OUTBREAKS` en `balance.ts` (resumen en `02-brote-1-creeper.md`). El brote 2 tiene 8 (T-026, L-01), en las del brote `elkCloner` (resumen en `05-brote-2-elk-cloner.md`), y el 3 también (T-039), en las del brote `brain` (`06-brote-3-brain.md`).
- **Preparación:** cada ronda, también la 1, empieza con una cuenta atrás de 20 s en la que se puede sembrar, infundir, fusionar, subir de nivel y, desde la ronda 4 del brote 3, arrancar (T-046). El goteo se para (T-010). El botón "¡Que vengan!" la adelanta.
- **Ataque:** los enemigos salen a su hora por el agujero de su carril. La ronda termina cuando no quedan enemigos por salir ni vivos; empieza entonces la preparación de la siguiente.
- Plantas, saldo y vidas se conservan de una ronda a la siguiente.
- **Un concepto por ronda (T-009, P-01):** lo nuevo se desbloquea al empezar la preparación de su ronda y sigue desbloqueado después, también en los brotes siguientes (T-018, B-01). En el brote 1, ronda 1: disparadora. 2: subir de nivel, hasta el 5. 3: mina de fuego. 4: mina de hielo. 5: infundir (fuego y hielo, con la carta o arrastrando una mina sembrada). 6: fusionar. 7 a 9: nada nuevo (desde T-010 ya no se sube el tope de nivel; hasta T-047 había una ronda 7 de repaso, con los tres tipos a la vez). En el brote 2 (T-026, L-07 y L-08), ronda 1: los Copycat y el tope de nivel a 10 (lo cuenta Boxer). 2: el escudo, como muro (T-037). 3: llega el Minstrel. 4 a 8: mezcla y más dificultad. En el brote 3 (T-039): ronda 1, los Lurker ocultos; 3, llega el Skipper, de uno en uno; 4, arrancar (T-046), con la mezcla de acorazados ocultos y Skipper; 6, infundir el escudo (T-037; en la 2 hasta el 24 nov 2026); 5 a 8: mezcla y más dificultad. El brote 4 (T-042) no desbloquea nada: todo llega de los anteriores. Sus 9 rondas repasan cada una una lección, ahora en cantidad: gusanos en la 1 (con la sobrecarga), acorazados y escupidores en la 2, Copycat en la 3, Minstrel en la 4, Lurker en la 5, Skipper en la 6; en la 7 y la 8, Morris se prepara, y la 9 es su combate. El brote 5 (T-056) tampoco desbloquea nada, y el tope de nivel sigue en 5. Sus 5 rondas: los Copycat en la 1 (la estatua de Michelangelo aparece al empezar el ataque), el Minstrel y los Lurker en la 2, el Skipper en la 3, todo mezclado en la 4 (Michelangelo se prepara) y en la 5, al final, despierta.
- **Aviso que hay que aceptar (T-009, P-02):** al empezar una ronda con algo nuevo sale "¡YA LO TIENES!" con lo desbloqueado. El juego espera en pausa (la cuenta atrás no corre) hasta que el jugador pulsa "¡A jugar!" (o Enter o Esc). Además, cada ronda sigue sacando su aviso de una línea.
  - **La ronda 1 no lo saca (T-010, A-01):** la disparadora se da por sabida y basta su aviso de una línea. En el guion, la ronda lleva `quiet`.
  - **Quién lo presenta (T-032, VT-02 y VT-03):** arriba del aviso sale un personaje con su retrato y una frase, dicha letra a letra con su voz. Lo del brote 1 lo da Boxer ("Toma, esto te va a hacer falta"); lo nuevo de los brotes siguientes, plantas y piezas, lo crea Patty ("¡He creado algo nuevo!"), y luego Boxer enseña a usarlo en el tour. Un aviso que solo sube el tope de nivel lo cuenta Boxer. Es un dato del guion: cada brote puede decir quién presenta lo suyo, y cada ronda, otro. Las frases de cada uno rotan por orden: su primer aviso del brote dice la primera.
- **Creeper se prepara (rondas 7 y 8, T-008 y T-009; la 8 y la 9 hasta T-047):** los enemigos de la ronda salen acelerados (+25 % en la 7 y +35 % en la 8) y en mayor número: un 50 % más de cada tipo que en T-008. Solo cambia lo que avanzan: muerden y escupen igual. Se ve a Creeper a la derecha preparándose, también en la preparación de la 9.
- **Combate final (ronda 9, T-008; la 10 hasta T-047):** sale Creeper con su escolta (ver "Jefe: Creeper").
- **Elk Cloner se prepara (rondas 6 y 7 del brote 2, T-026):** sus tropas salen aceleradas (+15 % y +25 %) y se le ve a la derecha escribiendo su poema, también en la preparación de la 8, la de su combate (ver "Jefe: Elk Cloner").
- **Brain se prepara (rondas 6 y 7 del brote 3, T-039):** sus tropas salen aceleradas (+15 % y +25 %) y se le ve a la derecha marcando sectores defectuosos en un mapa, también en la preparación de la 8 (ver "Jefe: Brain").
- **Morris se prepara (rondas 7 y 8 del brote 4, T-042):** sus tropas salen aceleradas (+15 % y +25 %) y se le ve a la derecha, también en la preparación de la 9. En la 7, Boxer cuenta qué fue el Morris de verdad (ver "Jefe: Morris").
- **Michelangelo se prepara (ronda 4 del brote 5, T-056):** sin acelerar a nadie ni verse a la derecha: ya está en el tablero desde la ronda 1, dormido. Es la ronda en que Boxer cuenta qué fue el Michelangelo de verdad (ver "Jefe: Michelangelo").
- **Refuerzos (T-026):** la ronda del jefe puede sacar grupos después de él. Mientras vive, salen a su hora; cuando cae, los que faltan ya no salen y la ronda queda despejada.
- **Tope de enemigos a la vez (T-042, MR-10):** en todos los brotes caben como mucho 60 enemigos en el tablero (`CROWD`), el presupuesto de rendimiento de T-002. Lo que el guion (o Morris) saca cuando ya están todos espera fuera, en orden, y sale por el agujero de su carril en cuanto hay sitio, antes que lo nuevo. La ronda no acaba mientras alguien espera. El jefe sale siempre, y las copias (las de un Copycat y las de Creeper) también, porque nacen de alguien que ya estaba en el tablero. Si cae el jefe, lo que esperaba ya no sale. Con los bots (`npm run sim`), en los brotes 1 a 3 nunca se llega a él: su pico es de 14 a 25.
- **Soltar la carta elegida (T-045):** una carta se elige tocándola y se juega tocando (o arrastrándola a) una casilla donde se puede. Tocar fuera del tablero o una casilla donde no se puede (ocupada, aún bloqueada, el elemento ya puesto o sin moneda) la suelta sin cobrar, igual que soltarla arrastrada ahí. Ese toque solo suelta la carta: no abre el panel de nivel. Volver a tocar la carta elegida, Esc y clic derecho también la sueltan. La regla es `cardTap` (`match.ts`).
- **Velocidad del juego (T-048):** un botón redondo junto a la pausa (o la V) pasa de ×1 a ×1,5, a ×2 y otra vez a ×1, y enseña siempre la velocidad de ahora. Se puede usar desde la ronda 1 del brote 1 (VJ-06). Acelera solo las reglas (VJ-01): la preparación (VJ-02), la salida de los grupos, el goteo y el combate. Lo que pasa en 1 s de juego es lo mismo a cualquier velocidad, así que no cambia ningún número de balance ni lo que dice la ficha ("muerde cada 1 s"); solo hay menos tiempo real para reaccionar. Las animaciones de cada golpe, el decorado, los bocadillos y las monedas del suelo (8 s) siguen en tiempo real. La velocidad no se guarda (VJ-05): toda partida, nueva o continuada, empieza a ×1, y dentro de la partida se mantiene (rondas, pausa, cambio de calidad o de idioma). Con un tour en pantalla la preparación sigue sin descontar. Las velocidades están en `GAME_SPEED` (`balance.ts`) y la regla, en `src/game/core/speed.ts`.
- Lo bloqueado no se ve ni responde: la carta no está en la bandeja, la planta no abre su panel o no se arrastra. Una carta de fuego en las rondas 3 y 4 sobre una disparadora avisa de en qué ronda se podrá infundir.
- Tras la ronda 9, es decir, al derrotar a Creeper, la partida está ganada. Perder en cualquier ronda, también contra Creeper, obliga a empezar desde la 1: la partida guardada se borra (T-011, I-04).

### Enemigos (T-007)
- **Gusano acorazado (desde la ronda 3, T-009):** muerde como el gusano, con cuatro veces su vida y más lento.
- **Gusano escupidor (desde la ronda 4, T-009):**
  - Se para a 2,6 casillas de lo primero sembrado que tiene delante en su carril (planta o mina) y le escupe cada cierto tiempo. Nunca se para antes de pisar el césped, así que las plantas siempre le pueden dar.
  - El escupitajo vuela por el carril y quita vida a lo primero sembrado que encuentra. Si su objetivo ya no está, sigue hasta lo siguiente o sale del tablero.
  - Se para fuera del radio de detección de una mina, así que la puede reventar sin que llegue a armarse. Una mina destruida así no explota.
  - Al destruir su objetivo vuelve a avanzar hasta tener otro a tiro.
  - Ralentizado, escupe más despacio en la misma proporción en que avanza más despacio.
- Los valores están como PROVISIONAL en `ENEMIES` de `balance.ts`.

### Tropas del brote 2 (T-025)
Decisiones F-01 a F-06 cerradas el 22 nov 2026 con la recomendación. Los valores están como PROVISIONAL en `ENEMIES`, `CLONE` y `VERSE` de `balance.ts`.
- **Copycat (F-01):** el brote 2 tiene su tropa normal, la que dispara y la acorazada: el Copycat, el Copycat escupidor y el Copycat acorazado. Hacen lo mismo y con los mismos números que su pareja del brote 1, pero se ven distintos (aguamarina, o amarillo el escupidor, con un disquete a la espalda; el acorazado, con casco y placas de disquete) y **al caer dejan una copia**, como Elk Cloner se copiaba a cada disquete.
  - **La copia** sale donde cayó el Copycat, de su mismo tipo, nivel y paso, y ataca igual (muerde o escupe). Es más pequeña (62 %): su hocico va más atrás, así que le dan un poco más tarde, y muerde desde más cerca, con la boca donde la pondría su tipo. Tiene el 30 % de la vida y el 50 % del daño de su tipo y nivel, da 5 monedas y no deja otra copia. No hereda la quemadura ni el frío. Si se cuela, resta una vida como cualquier otro.
  - Una explosión de mina que tumba a varios Copycat solo deja dos copias, las de los primeros que alcanza.
  - Si cae el jefe, caen todos y no sale ninguna copia.
- **Minstrel (F-02 a F-06):** la tropa nueva. Se para a 3,5 casillas de lo primero sembrado que tiene delante en su carril (nunca antes de pisar el césped, así que las disparadoras de su carril siempre le pueden dar) y recita.
  - **Aviso (F-04):** antes de cada verso se hincha tomando aire durante 0,9 s. El primero llega 1,8 s después de pararse y luego uno cada 3,6 s.
  - **El verso (F-02)** es una onda que nace en él y recorre el carril hacia la izquierda por encima de las plantas, a 2,5 casillas por segundo. Quita 21 (con su nivel y la fuerza de todos; 15 hasta T-035) a cada cosa sembrada que cruza, de delante atrás, una vez a cada una: disparadoras, minas (F-06; una mina destruida así no explota) y muros. Una planta que muere o se fusiona a su paso no la para.
  - **El escudo la para (F-05):** el primer muro o disparadora con escudo que encuentra recibe el daño y la onda se acaba ahí; lo de detrás no sufre nada (`waveReach`, T-024).
  - Sin nada sembrado delante en su carril no ataca: avanza y, si cruza el borde, resta una vida. No muerde nunca.
  - Dos Minstrel en el mismo carril sueltan cada uno su onda: cada una hace su daño por separado. Ralentizado, tarda más entre versos y en tomar aire, en la misma proporción en que avanza más despacio.

### Tropas del brote 3 (T-038)
Decisiones LK-02 a LK-09 cerradas por Carmine el 22 nov 2026 con la recomendación; LK-01 (qué bicho son), en la galería `/proposals/bichos.html`: el camaleón y el saltamontes. Brain es un virus de sector de arranque, no un gusano: sus tropas son bichos. Los valores están como PROVISIONAL en `ENEMIES`, `STEALTH` y `HOP` de `balance.ts`. Diseño del brote en `06-brote-3-brain.md`.
- **Lurker, Lurker escupidor y Lurker acorazado:** muerden, escupen y aguantan como el gusano, el escupidor y el acorazado del brote 1, con un 25 % menos de vida (75, 105 y 300 de base: con la del brote 1, la simulación no pasaba de la ronda 1, LK-09). Dan su misma moneda. Son camaleones regordetes, naranjas con manchas de píxel turquesa, cresta, cola enroscada y un ojo de torreta; el escupidor, con los colores al revés (turquesa con manchas naranjas) y boca de piñón; el acorazado, con casco y placas de un mapa de sectores de disco, alguno rojo y tachado (Brain marcaba sectores como defectuosos para esconderse en ellos).
- **Oculto (el rasgo del brote):** llegan ocultos. Una disparadora no dispara por un oculto: no le apunta. No es invulnerable: una bala que ya va por el carril le da si lo toca (LK-04), una mina lo detecta y estalla igual y la granada le alcanza.
  - **Se descubre** cuando tiene algo sembrado delante en su carril a 4 casillas o menos (de centro a centro; lo que ya dejó atrás no cuenta), y también al recibir daño o mientras va frenado o quemado (LK-03). Sigue descubierto 3 s después de lo último que lo descubrió y, si para entonces está lejos de lo sembrado, vuelve a ocultarse. Sembrar algo a menos de 4 casillas delante de un oculto lo descubre al instante.
  - Morder y escupir pasan siempre a menos de 4 casillas: el escupidor se para a 2,6, así que siempre se le ve antes de que ataque. En un carril sin nada sembrado cruza oculto hasta la salida.
  - **Se ve (LK-02):** una silueta morada que tiembla, con el ojo encendido en verde: el jugador siempre lo ve; las plantas no. Al descubrirse destella en verde y recupera sus colores. La ficha dice si está oculto.
- **Skipper:** un saltamontes rosa con alas plegadas y unos muslos enormes. Avanza a saltos por encima de plantas y minas sin tocarlas ni pararse: salta 2 casillas, descansa 1 s en tierra (en el último tercio se agacha: el aviso) y vuela unos 0,5 s (LK-05). De media, 1,33 casillas por segundo: sin escudo, cruza el jardín en unos 7 s. No llega oculto. 65 de vida (unos dos tercios de lo que tenía el Lurker) y 20 monedas (LK-08).
  - **En el aire** no le dan las balas ni las minas, y las plantas no le apuntan. **En tierra** es un enemigo más: le disparan y, si cae cerca de una mina, la arma (LK-06), aunque suele haber saltado antes de que explote.
  - **Solo lo para un escudo:** si hay uno en su camino (muro, disparadora con escudo o el muro de hielo) cae delante, a su alcance, y lo muerde como un gusano (`hopLanding`, T-024). Nunca cae encima ni detrás. Si se siembra el escudo mientras vuela, también lo para. Dos Skippers frente al mismo escudo lo muerden los dos. Si el escudo cae, descansa, se agacha y sigue saltando (LK-07). No muerde nada que no sea escudo.
  - **El hielo** le alarga el descanso, en la misma proporción en que frena a los demás; el vuelo no. Acelerado (rondas antes del jefe), descansa menos y vuela más rápido.
  - Al cruzar el borde izquierdo quita una vida, como cualquiera.
- **Nivel:** la misma banda que el brote 2: ninguna pasa del 9; solo la escolta del jefe lleva el 10.

### Tropas reutilizadas (T-041)
Decisiones MT-01 a MT-05 cerradas el 23 nov 2026 con la recomendación. Desde el brote 4 los brotes reutilizan las tropas de los anteriores en vez de traer las suyas (`03-ruta-de-brotes.md`). Cómo se hace: ADR-0024.
- **Reclutar:** un brote que recluta saca en su guion tropas de los brotes anteriores. Vuelven con su nombre, sus reglas y sus valores base (MT-03): el Copycat deja su copia, el Lurker llega oculto, el Skipper salta y el Minstrel recita (MT-04). Lo que cambia es el nivel con que salen, que es cosa del guion, y su color.
- **Brote de origen:** cada tropa es del primer brote cuyo guion la saca. En su brote de origen se ve como siempre, también al rejugarlo con brotes posteriores vencidos.
- **Variante de color (MT-01):** un tinte por brote, igual para todas las tropas que recluta, para que se lean como "las tropas de Morris". Se tiñe el dibujo de la tropa; la medallita, el aura de nivel, las llamas del quemado, la escarcha del frenado y las rayas del acelerado se ven igual (MT-05). Oculta, la silueta es la de siempre. La copia de un Copycat de variante sale con la misma variante.
- **Ficha (MT-02):** el nombre no cambia ("Gusano") y una pastilla dice quién la reclutó: "Reclutado por Morris".
- El color no dice nada importante: las reglas son las mismas y la ficha lo aclara, así que quien no distingue bien los colores no pierde nada.
- El brote 4 recluta las once tropas de los brotes 1 a 3, también el Minstrel. Su tinte, a elegir en `/proposals/variantes.html`: el juego usa Sombra (cada tropa conserva su color, más hondo y oscuro) mientras Carmine no elija otro.

### Nivel de los enemigos (T-009; curva de T-035)
Decidido el 20 nov 2026 (P-04 y P-05); la curva y el nivel máximo, por Carmine el 22 nov 2026 (T-035).
- Cada enemigo sale con un nivel. Su vida y su daño (mordisco, escupitajo o verso) crecen en compuesto: cada nivel, un 18,5 % sobre los del nivel anterior, y en cada nivel con premio (5, 10...), un 27 %. La velocidad y la cadencia no cambian. Encima va la fuerza de T-010 (abajo).
- **Nivel máximo (T-035):** en los brotes 1 y 2 (y en el 3 y el 4: T-039 y MR-01, T-042) ninguna tropa al azar pasa del nivel 9. Solo los aliados de los jefes llevan el 10: las copias de Creeper y las escoltas. Para los brotes siguientes, el nivel de los enemigos se pregunta a Carmine antes de escribir sus tablas.
- El nivel sale al azar con los pesos de su ronda:
  - Rondas 1 y 2 del brote 1: siempre nivel 1.
  - `early`: del 1 al 4, más probable cuanto más bajo (40, 30, 20 y 10 %). Rondas 3 y 4 del brote 1, ronda 1 del brote 2, rondas 1 y 2 del brote 3 y rondas 1 y 2 del brote 4.
  - `mid`: del 1 al 7, con el pico en el 4 (24 %); menos el 1 (8 %) y aún menos el 7 (6 %). Rondas 5 a 7 del brote 1, 2 y 3 del brote 2, 3 y 4 del brote 3, y 3 a 5 del brote 4.
  - `late`: del 3 al 9 (6, 10, 15, 20, 22, 15 y 12 %), con el pico en el 7. Rondas 8 a 10 del brote 1, 4 y 5 del brote 2, 5 y 6 del brote 3, y 6 y 7 del brote 4. Hasta T-035 llegaba al 10 (4 %).
  - `high`: del 5 al 9 (12, 18, 25, 25 y 20 %), con el pico en el 7 y el 8. Rondas 6 a 8 del brote 2, 7 y 8 del brote 3 (que va un tramo por detrás: el sigilo ya hace sus tropas más duras, T-039), y 8 y 9 del brote 4 (también los gusanos que suelta Morris). Hasta T-035 iba del 5 al 12.
- **Brote 5 (T-056, MI-11, decidido por Carmine el 10 dic 2026):** ninguna tropa baja del nivel 4 y, de ahí, sube ronda a ronda con sus propias tablas: `from4to6` (del 4 al 6, más probable cuanto más bajo: 45, 33 y 22 %) en la ronda 1, `from4to7` (24, 30, 28 y 18 %) en la 2, `from4to8` (12, 20, 26, 24 y 18 %) en la 3 y `high` (del 5 al 9) en la 4 y la 5. Ninguna al azar pasa del 9.
- No cuentan para estas tablas Creeper, Elk Cloner, Brain, Morris y Michelangelo (no tienen nivel), las copias de Creeper (nivel 10) ni las escoltas (nivel 10 desde T-010; la de Elk Cloner, sus acorazados y sus dos primeros Minstrel; la de Morris, sus acorazados y dos Minstrel; la de Michelangelo, tres Lurker acorazados y dos Minstrel).
- Lo que da cada enemigo no cambia con el nivel.
- Desde el nivel 2 llevan en la nuca la misma medallita que las disparadoras y son un poco más grandes.
- **Aura (T-030, Z-01 a Z-04, 21 nov 2026):** desde el nivel 5, su primer premio, llevan un aura muy suave del color de su medallita que sube del suelo por detrás: plata del 5 al 9, oro del 10 al 14, rubí del 15 al 19 y cristal en el 20. También las copias de Creeper; los jefes (Creeper y Elk Cloner) no. Sale en el tablero, la portada y la foto de la ficha. En gráficos Bajo no se ve, y en Medio va sin motas.
- Los valores están como PROVISIONAL en `ENEMY_LEVELS` de `balance.ts`; cada ronda dice su tabla en `levels` de su guion en `OUTBREAKS`.

### Fuerza de los enemigos (T-010)
Decidida el 20 nov 2026 (A-07) y bajada ese mismo día (de 15, 25 y 40 % a 10, 20 y 40 %). Vale para todos los enemigos, también Creeper, Elk Cloner y los que vengan en otros brotes.
- **Todos:** un 10 % más de vida y de daño (mordisco, escupitajo, verso, el golpe de Creeper al aterrizar y el poema de Elk Cloner). La velocidad no cambia.
- **Por tramo de nivel (hasta T-035):** del 5 al 9 llevaban un 20 % más y desde el 10 un 40 %. Desde T-035 no hay tramo: lo sustituye el premio de cada 5 niveles de su curva.
- Se multiplica todo: vida o daño = base de su tipo × nivel × 1,10. Un nivel 5 tiene 1,185³ × 1,27 × 1,10 = 2,33 veces la base; un nivel 9, 4,58; un nivel 10, 5,82. Ningún nivel es más débil que el anterior.

  | Nivel | 1 | 4 | 5 | 7 | 9 | 10 |
  |---|---|---|---|---|---|---|
  | Vida de un gusano (T-010) | 110 | 160 | 211 | 251 | 290 | 362 |
  | Vida de un gusano (T-035) | 110 | 183 | 232 | 326 | 458 | 582 |

- Los valores están como PROVISIONAL en `ENEMY_POWER` de `balance.ts`.

### Jefe: Creeper (T-008)
Decisiones J-01 a J-05 cerradas el 20 nov 2026.
- Muerde como el gusano, con mucha más vida. Es más grande: le dan antes y se para más lejos a morder.
- **No tiene nivel (T-009, P-07):** muerde 117,5 (lo que mordía en T-009 un gusano de nivel 10). De la fuerza de T-010 solo le toca el 10 % de todos (A-08): 4400 de vida, mordisco de 129,25 y golpe al aterrizar de 165.
- **Escolta (T-009, P-10):** al empezar el ataque de la ronda 9 (la de su combate), Creeper grita "¡ADELANTE, MIS ACORAZADOS!" y sale un acorazado de nivel 10 (T-010, A-10) por cada carril, acelerado a su paso. Él sale 3,5 s después por el carril del centro, detrás de ellos.
- **Salto de carril:** cada vez que su vida baja de un umbral (80 % y 60 % en la fase 1; 50, 40, 30, 20 y 10 % en la fase 2) salta a un carril al azar que no es el suyo.
  - **Aviso (J-01):** primero se agacha en su carril durante 1 s (0,6 s en la fase 2) con el destino marcado. Mientras avisa no avanza ni muerde, pero le siguen dando.
  - **Vuelo:** luego vuela al carril de destino, a la misma altura del césped. En el aire no le dan las balas ni las minas y las plantas no le apuntan; no avanza ni muerde.
  - El aviso y el vuelo duran lo mismo aunque esté ralentizado. La quemadura y la ralentización se conservan al saltar.
  - Las balas que iban por su carril viejo siguen y dan a lo siguiente que encuentren.
  - Un golpe que cruza dos umbrales da un solo salto, y los umbrales que cruza mientras salta se gastan: no encadena saltos.
- **Copias (J-03):** al despegar deja en el carril que abandona, donde estaba, un gusano acelerado (+35 %); en la fase 2, dos, uno detrás del otro.
  - **T-009 (P-08):** sus copias son siempre de nivel 10. En la fase 2 cada una de las dos sale al azar: 50 % gusano, 25 % acorazado y 25 % escupidor. Todas van aceleradas igual.
- **Aterrizaje (J-05):** golpea a lo primero sembrado que tiene delante en su carril nuevo, contando lo que queda bajo su cuerpo, con la fuerza de todos (`slamDamage`, T-010). Una mina rota así no explota.
- **Fases (J-04):** la fase 2 empieza con la mitad de la vida o menos: salta más a menudo, avisa menos y deja dos copias.
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden.
- **Al derrotarlo** sus copias (y cualquier otro enemigo) caen con él: la ronda 9 queda despejada y la partida, ganada.
- Los valores están como PROVISIONAL en `ENEMIES.creeper` y `CREEPER` de `balance.ts`.

### Jefe: Elk Cloner (T-026)
Decisiones L-01 a L-09 cerradas el 21 y el 22 nov 2026 (L-02, por Carmine; las demás, con la recomendación). Resumen y simulación en `05-brote-2-elk-cloner.md`.
- **Avanza despacio (L-05):** 0,15 casillas por segundo (0,1 hasta T-035), algo menos que Creeper, sin pararse, y muerde lo que toca (también un muro) como él. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (desde T-035, 10.890 de vida, mordisco de 143, verso de 75 y poema de 558).
- **Versos (L-02):** mientras pisa el césped, cada poco toma aire (el aviso del Minstrel) y suelta un verso por su carril: la onda del Minstrel, más grande y más fuerte, que alcanza todo lo que no es escudo hasta el primer escudo, que lo recibe y la para. Ralentizado, tarda más entre versos.
- **Poema entero (L-03):** tras unos pocos versos, en vez del siguiente anuncia el poema entero. Durante un aviso largo (5 s) se queda quieto (no avanza ni muerde) y en los cinco carriles se va encendiendo un pentagrama dorado, con la cuenta atrás sobre él; el aviso no va más lento aunque esté frenado. Luego suelta una onda por cada carril, todas desde él, con mucho más daño que un verso. Cada una la para el primer escudo de su carril, como un verso.
- **No borra el tablero (L-04):** lo que tenía la vida entera, el poema lo deja como poco con el 25 % de su vida; lo ya dañado se lleva el golpe entero.
- **Escolta (L-06):** un Copycat acorazado de nivel 10 por carril y dos Minstrel de nivel 10, que salen antes que él; luego, mientras vive, refuerzos. Al mandarla grita (`shout`).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden.
- **Al derrotarlo** caen todos con él, ningún Copycat deja copia y los versos en vuelo (también los de los Minstrel) se deshacen: la ronda 8 queda despejada y el brote, ganado.
- **Aspecto (L-09):** un bicho de pie, con cuatro cuentas granate, gorguera de poeta, un disquete azul de 5¼ por cabeza (la cara en la etiqueta, la boca en la ventana de lectura) y una cornamenta dorada con una pluma. Habla rimando en un bocadillo de pergamino.
- Los valores están como PROVISIONAL en `ENEMIES.elkCloner` y `ELK_CLONER` de `balance.ts`.

### Jefe: Brain (T-039)
Decisiones BR-02 a BR-09 cerradas por Carmine el 22 nov 2026 con la recomendación (y qué lo descubre, al empezar la task); BR-01, el aspecto, por Carmine en la galería `/proposals/jefes.html` el 23 nov 2026. Resumen y simulación en `06-brote-3-brain.md`.
- **Avanza oculto y a saltos (BR-02)** por su carril, como el Skipper: 2 casillas por salto, 3 s en tierra (en el último segundo se agacha: el aviso) y 0,8 s en el aire. Pasa por encima de plantas y minas sin tocarlas ni pararse. En el aire no le dan las balas ni las minas (BR-08). Frenado, descansa más. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (7425 de vida desde 0.15.1, un 50 % más que en T-039, y mordisco de 88 cada 1,2 s).
- **Oculto, las plantas no le apuntan.** Una bala que ya va por el carril le da igual (LK-04), así que si se pone delante de su escolta también pierde vida.
- **Solo lo descubren** chocar con un escudo, la explosión de una mina que lo alcanza y la granada (decidido al empezar la task). Ni la cercanía de lo sembrado ni las balas, tampoco las de hielo o fuego, como a los Lurker: una bala perdida lo dejaría al descubierto todo el carril.
- **Solo lo para un escudo** (muro, disparadora con escudo o muro de hielo): cae delante, a su alcance (`hopLanding`), se descubre y lo muerde. Su hocico queda por delante del de cualquier tropa que muerda el mismo escudo: descubierto, se lleva él los disparos. Mientras lo muerde sigue descubierto, y 2 s después de que caiga (BR-03); luego descansa y vuelve a saltar. Si el escudo cae mientras vuela hacia él, aterriza donde iba a caer y sigue (también si el invento de recolocar se lleva la disparadora con escudo).
- **Una mina o la granada (BR-04)** lo descubren lo que dure su efecto, y como poco 3 s: la de fuego y la granada, 3 s; la de hielo, los 4 s que lo frena. Una mina en su carril lo detecta al caer cerca y estalla antes de que vuelva a saltar.
- **Fase 2 (BR-06):** con la mitad de la vida o menos descansa 2,4 s (más que la cuenta de una mina) y se agacha 0,6 s.
- **Escolta (BR-07):** un Lurker acorazado de nivel 10 por carril y dos Skipper de nivel 10, que salen antes que él; luego, refuerzos mientras vive. Al mandarla grita (`shout`).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden. **Al derrotarlo** caen todos con él y se gana el brote.
- **Se ve siempre:** oculto, la silueta morada que tiembla de los Lurker, con los ojos en verde; descubierto, sus colores. Su barra dice si está oculto o descubierto y marca su fase 2. Habla en un bocadillo de contestador (BR-09: "¿Me buscabas? Deja tu mensaje.").
- **Aspecto (BR-01):** un cerebro rosa bajo una cúpula de cristal, sobre un platillo de metal con luces y cuatro patas de muelle; muerde con la mandíbula del platillo.
- Los valores están como PROVISIONAL en `ENEMIES.brain` y `BRAIN` de `balance.ts`.

### Sobrecarga (T-042)
Decisiones MR-02 a MR-05 cerradas por Carmine el 23 nov 2026 con la recomendación. El rasgo del brote 4 (`overload` en `OUTBREAKS`), como el sigilo lo fue del brote 3. Diseño y simulación en `07-brote-4-morris.md`.
- **La barra (MR-05):** sube y baja con los enemigos vivos que pisan el césped, también las copias y los ocultos. El jefe no cuenta, ni los que esperan fuera por el tope. Se llena con 24 (`OVERLOAD.fullAt`).
- **Desde la ronda 1 (MR-02):** con un umbral que, jugando bien, en las primeras rondas apenas se alcanza: llega aprendida al jefe.
- **Encendida (MR-03):** al llenarse, todos los enemigos menos el jefe avanzan un 25 % más deprisa. Como el acelerado de las rondas antes del jefe, solo cambia lo que avanzan: muerden, escupen y recitan igual; el Skipper descansa menos y vuela más deprisa.
- **Se apaga al 60 % (MR-04):** encendida, sigue hasta que la barra baja del 60 %, y los enemigos vuelven a su paso. Sin ese margen parpadearía.
- **Se combina multiplicando:** con el acelerado de la ronda (+25 % en la 8: 1,25 × 1,25) y con lo que frena el hielo, que frena sobre todo eso (decidido al hacerla).
- **Se vacía** tumbando enemigos: una mina de fuego o la granada sobre un grupo, o el muro de hielo que los para mientras caen.
- **Al acabar la ronda se apaga:** no pasa a la preparación siguiente. En la preparación no hay enemigos, así que no cambia; en pausa, tampoco.
- **Se ve y se oye:** una barra bajo la ronda (verde, ámbar y roja, con una marca en el 60 %); encendida dice "¡Sobrecarga!", se pone roja y late, y los enemigos llevan las rayas del acelerado. Suena una alarma al encenderse y un respiro al apagarse. Debajo, durante la ronda 1 y unos segundos la primera vez que se llena, una línea: "Si la barra se llena, todos corren más. ¡Limpia el césped!". La ficha de un enemigo acelerado por ella lo dice.
- Solo el brote 4 la tiene: en los demás, la barra no sale y no cambia nada.
- Los valores están como PROVISIONAL en `OVERLOAD` de `balance.ts`.

### Jefe: Morris (T-042)
Decisiones MR-06, MR-07, MR-09 y MR-10 cerradas por Carmine el 23 nov 2026 con la recomendación; MR-11, con su número; MR-08, el aspecto, en la galería `/proposals/jefes.html` (la A, el enjambre). Resumen y simulación en `07-brote-4-morris.md`.
- **Nada lo para (MR-06):** anda despacio (0,13 casillas por segundo) y muerde lo que toca (muro, disparadora, mina o bloque de hielo) sin pararse: mientras muerde, avanza a la mitad de su paso. Un muro aguanta más mordiscos que una disparadora, así que lo frena durante más tiempo. Lo que deja atrás sin romper se queda donde estaba. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (19.800 de vida desde T-051, 16.500 antes, y mordisco de 132 cada 1,2 s).
- **Suelta gusanos (MR-07):** mientras vive, saca gusanos por los agujeros de los cinco carriles, de uno en uno y por turnos (arriba, abajo, segundo, cuarto y centro). El primero, 4 s después de salir; luego uno cada 1,5 s, y cada vez más seguido con el tiempo que lleva fuera (no con su vida), hasta uno cada 0,4 s a los 50 s. Salen con los niveles de su ronda, la variante de Morris y su paso normal. Frenado por el hielo sigue soltándolos igual: es una carrera. Si no caben (tope de 60), esperan fuera y entran cuando hay sitio, sin que la carrera se pare.
- **Se retira al 30 % (T-051, RT-01 a RT-07):** una sola vez, al llegar al 30 % de su vida o menos, deja de morder, dice "¡Perdón, perdón! ¡Ya me voy!" y se da la vuelta (0,7 s, quieto). Retrocede 2 casillas hacia la derecha a 1,6 casillas por segundo, por encima de lo sembrado, o hasta el borde derecho del césped si llega antes. Luego dice una de sus frases de siempre, se mete bajo tierra y sale 1,6 s después en otro carril al azar (distinto del suyo), a la misma altura. Mientras se da la vuelta y retrocede le dan las balas, las minas y la granada; bajo tierra, nada: las plantas no le apuntan, las minas no se arman, la granada no le alcanza y el muro de hielo no lo mueve. Al salir recupera el 30 % de su vida entera, sin pasarse de ella (RT-06 y RT-07: del 30 % vuelve al 60 %), y desde entonces avanza un 40 % más deprisa (`Enemy.haste`), también mientras muerde. Curado, al volver a bajar del 30 % ya no se retira. Va a tiempo fijo, como el aviso de Creeper: el hielo no la alarga, y la quemadura le sigue quitando vida. Sigue soltando gusanos todo el rato. Un golpe que lo lleva de más del 30 % a 0 lo tumba sin retirada.
- **Sus gusanos se comen las balas:** los que se paran delante de él en su carril reciben los disparos que iban hacia él. Por eso se gana con daño en área: la mina de fuego y la granada tumban a los suyos y las balas le llegan.
- **No llena la sobrecarga ni lo acelera (MR-05):** sus gusanos sí.
- **Escolta:** un acorazado de nivel 10 por carril, con su grito, y dos Minstrel de nivel 10, antes que él; después, refuerzos mientras vive (Copycat, Lurker y Skipper).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden. **Al derrotarlo** caen todos con él, no suelta más gusanos, lo que esperaba fuera ya no sale y se gana el brote.
- **Habla (MR-09)** pidiendo perdón en un bocadillo de consola: "¡Perdón, perdón! ¡No paran de salir!" al salir; otras frases al soltar gusanos, al morder, al encenderse la sobrecarga, al retirarse (T-051: "¡Perdón, perdón! ¡Ya me voy!" y, al meterse bajo tierra, una de las de siempre), al escapar y al ganar. Las escribió Claude con el Morris real en mente y Carmine las dio por buenas.
- **Aspecto (MR-08, Carmine, en la galería `/proposals/jefes.html`):** un gusano enorme hecho de gusanitos apretados que asoman la cara y se le desprenden al soltar uno, con un parche en la frente (`MORRIS_DESIGN` en `src/game/view/morrisArt.ts`). Su barra dice cada cuánto suelta un gusano o, mientras muerde, "¡Mordiendo! · a media marcha".
- Los valores están como PROVISIONAL en `ENEMIES.morris` y `MORRIS` de `balance.ts` (la retirada, en `MORRIS.retreat`).

### Jefe: Michelangelo (T-056)
Decisiones MI-01 a MI-14 cerradas por Carmine el 10 dic 2026 con la recomendación, salvo MI-11 (el nivel de sus tropas, en "Nivel de los enemigos"). Resumen y simulación en `08-brote-5-michelangelo.md`. Reglas de ronda en `src/game/core/statue.ts`; de combate, en `stepCombat`.
- **Una estatua dormida desde la ronda 1 (MI-01):** aparece al empezar el ataque de la ronda 1 en la columna 6 (la 7 contando desde la salida) y en un carril al azar. Su casilla se ve agrietada ya en la preparación. Aparecer aplasta lo que haya, como saltar.
- **Dormida lo resiste todo (MI-03):** 4000 de vida (4400 con la fuerza de todos) que bajan las balas, la quemadura, la granada y la explosión de una mina; al llegar a cero vuelve llena con un 8 % más por cada disparadora sembrada en ese momento, sobre la que tenía, y suelta 25 monedas. No anda ni ataca. No cuenta para acabar la ronda: se queda de una ronda a la siguiente.
- **Tapa su carril (MI-04):** las balas chocan con ella, así que lo que va detrás no recibe disparos hasta que la pasa. Las plantas solo le disparan durante el ataque. Las tropas pasan por su casilla sin pararse.
- **Las minas no la detectan dormida (MI-13);** despierta, sí.
- **Ocupa su casilla:** no se siembra en ella, no se recoloca ahí y no cabe el muro de hielo, que tampoco la mueve (`statueBlocks`). Despierta ya no ocupa casilla.
- **Salta en cada cambio de ronda (MI-06 a MI-08):** al empezar la preparación se marca la casilla a la que saltará (`RoundState.landing`): una columna más cerca de la salida (nunca fuera del jardín) y el carril de arriba o el de abajo, al azar. Al empezar el ataque salta ahí y aplasta lo que haya (disparadora, mina, muro o bloque de hielo) sin devolver nada; ni un muro ni un escudo la paran. Una tropa en la casilla sigue a lo suyo. Conserva su vida y lo que creció. Dice "Si nunca arranca, nunca existió." Con 5 rondas, empieza la última en la columna 2.
- **Despierta al final de la última ronda (MI-05):** cuando su guion lo dice (el grupo `michelangelo` de la ronda 5, tras su escolta), con el 60 % de la vida entera de Morris: 10.800, 11.880 con la fuerza de todos. Ya no se recupera.
- **Despierta camina recto (MI-09) y muerde al paso (MI-10):** 0,06 casillas por segundo y, mientras muerde lo que toca, a la mitad (`MICHELANGELO.chewPace`), sin pararse, como Morris; mordisco de 80 (88 con la fuerza) cada 1,2 s. Tampoco se para ante un escudo. Solo le alcanzan las disparadoras que tiene delante en su carril.
- **Escolta:** un Lurker acorazado de nivel 10 en los carriles 0, 2 y 4, con su grito, y dos Minstrel de nivel 10, antes de despertar; después, refuerzos mientras vive.
- **Si cruza el borde izquierdo** se pierde la partida. **Al derrotarla** caen todos con ella y se gana el brote.
- **Se ve y se oye:** su barra dice "Dormido · se recupera" (gris y quieta) o "¡Despierto!" (las grietas laten); su ficha, si duerme ("no se le puede vencer", lo que recupera y que salta cada ronda) o si está despierta. Habla en un bocadillo de placa de piedra. Aspecto (MI-14, elegido por Carmine en `/proposals/jefes.html` el 10 dic 2026): un bicho de mármol blanco sobre un pedestal con la fecha 6·III (`STATUE_DESIGN`); las otras dos propuestas se quedan como referencia.
- **Si su ronda llega sin estatua** (una partida que empieza más tarde, en desarrollo), aparece donde le tocaría tras sus saltos; si llega el momento de despertar sin ella, aparece ya despierta.
- Los valores están como PROVISIONAL en `ENEMIES.michelangelo` y `MICHELANGELO` de `balance.ts`.

### Infundir
- Desde la ronda 5 (T-009). El escudo, desde la ronda 2 del brote 2 (T-024).
- Solo sobre una disparadora ya sembrada y sin elemento.
- Una planta tiene como máximo un elemento. No hay fuego y hielo a la vez, ni mezclas con el escudo (T-024).
- Infundir una planta de N cañones cuesta N elementos.
- **Interfaz (D-04, cerrada el 19 nov 2026 con la recomendación):** un solo arrastre. Al pasar la carta de elemento sobre una disparadora, su precio cambia a "×3 = 225". Si no alcanza la moneda, se pone en rojo y soltar ahí no infunde: suelta la carta (T-045). Vale igual con clic en la carta y clic en la planta.
- Infundir no cambia el nivel ni la recarga de la planta. El fuego y el hielo tampoco cambian la vida; el escudo la dobla y conserva la proporción que tenía: una a media vida queda a media vida (T-024).
- **Con una mina sembrada (T-009, P-12):** una mina que aún espera (no cuenta) se puede arrastrar sobre una disparadora sin elemento para infundirla con su elemento. La mina deja su casilla y cuenta como un elemento: en una de N cañones se pagan los N − 1 que faltan ("Infundir: mina + ×2 = 150"); en una de un cañón es gratis. Si la mina se arma mientras se arrastra, vuelve a su casilla.
- **Con un muro (T-024):** igual que con una mina: el muro deja su casilla y cuenta como un escudo ("Infundir: muro + ×2 = 300"). Se puede arrastrar aunque esté mordido; la vida que le faltaba no pasa a la planta, que se infunde como con la carta.

### Escudo (T-024)
Decisiones E-01 a E-06 cerradas el 21 nov 2026 (E-01 a E-04 y E-06 con la recomendación; E-05, con los valores de Carmine). Los valores están como PROVISIONAL en `SHIELD` y `COSTS.shield` de `balance.ts`.
- **Cuándo (en dos pasos desde T-037, ES-01 a ES-04 cerradas el 22 nov 2026):**
  - **El muro**, en la ronda 2 del brote 2 (el de Elk Cloner), con su aviso y su tour (sembrar el muro y lo que para). Lo presenta Patty ("¡He creado algo nuevo!") y lo enseña Boxer. Hasta T-037 llegaba junto a la infusión.
  - **La infusión**, en la ronda 2 del brote 3 (el de Brain), con su aviso y su tour (la carta sobre una disparadora y, sin exigirlo, llevarle un muro sembrado). Patty no crea nada: "He reforzado el escudo: ahora aguanta sobre una disparadora" (ES-01, `unlock.featureLines`). Desde la ronda 1 del brote 3 el muro ya está, como todo lo de los brotes anteriores.
  - **Antes de poder infundirlo (ES-02, b):** la carta sobre una disparadora se resalta en rojo con el motivo y su precio no sale multiplicado; el muro se levanta igual y, sobre una disparadora, también sale en rojo. En el brote 2 dice "Infundir: aún no"; en la ronda 1 del brote 3, "Infundir: desde la ronda 2". La ficha del muro y la ayuda de la carta solo hablan de infundir cuando ya se puede.
  - **Hacia atrás (ES-03):** rejugar el brote 2 con el 3 vencido trae la infusión desde la ronda 1 (ver "Brotes (T-018)"). En el brote 1 la carta solo sale si el brote 2 está vencido.
  - **Partidas guardadas de antes:** las de la versión 9 se descartan (`SAVE_VERSION` 10), también las del brote 2 con una disparadora con escudo. Sin migración (ADR-0014).
- **Precio:** 150 por escudo, al sembrar el muro o por cada cañón al infundir (E-04, como fuego y hielo).
- **Muro (escudo sembrado solo):** 1200 de vida, cuatro veces la de una disparadora (E-05). No dispara ni explota; los enemigos lo muerden hasta romperlo. Se ve su desgaste: pierde placas de corteza con dos tercios de su vida y con un tercio, y tira a gastado.
- **Disparadora con escudo (infundida):** dispara igual que una normal (mismo daño, cadencia y semilla) y tiene el doble de su vida normal, con sus cañones: 600, 1200 o 1800 (E-05). Dos con escudo se fusionan como cualquier variante igual y suman su vida (E-03).
- **Bloqueo:** el muro y la disparadora con escudo (E-02) paran lo que va por su carril hacia lo de detrás: ningún disparo enemigo ni salto pasa por encima. El disparo que paran les quita vida (E-01).
  - Hoy el escupitajo ya da a lo primero que encuentra: con el escudo no cambia, solo tarda más en romperlo.
  - Los ataques que cruzan el carril por encima de las plantas (los versos de Elk Cloner y del Minstrel, T-025 y T-026) alcanzan todo lo que no es escudo, de delante atrás, hasta el primer escudo, que lo recibe; lo de detrás no recibe nada (`waveReach`).
  - Una unidad que salta por su carril (ninguna todavía) cae delante del primer escudo que encuentre, a su alcance para morderlo (`hopLanding`).
  - **Creeper al rejugar el brote 1 (E-06, a):** si cae sobre un escudo, lo golpea como a cualquier planta. Desde T-037 puede pasar: al rejugar el brote 1 con el brote 2 vencido hay escudo (ES-03).
- **No hay mezclas:** una disparadora con fuego o hielo no admite escudo, y una con escudo no admite fuego ni hielo ("Ya tiene escudo").
- **Ficha:** la del muro dice que no ataca, que para lo de detrás, si está agrietado o a punto de romperse y, cuando ya se puede infundir el escudo (T-037), que se puede llevar a una disparadora; la de la disparadora con escudo, que para lo de detrás.

### Inventos (T-021; antes "poderes")
Decisiones O-01 a O-11 cerradas el 22 nov 2026 (O-04 a O-06 cambiadas por Carmine: granada en vez de meteorito, muro de hielo de tres casillas que bloquea el paso, y a los jefes igual que a todos). Cómo se hace: ADR-0020. Los valores están como PROVISIONAL en `POWERS`, `GRENADE` e `ICE_WALL` de `balance.ts`.
- **Qué son:** habilidades de un uso que se lanzan desde un panel a la izquierda. Se compran una vez en la tienda (T-022) y cada uno trae **1 carga por partida** (O-01, b; recolocar, más con su nivel). Se llevan **2** a una partida (O-02), elegidos antes de empezar el brote (ver "Tienda (T-022)"). Sin ninguno comprado, la partida no tiene panel. Hasta T-022, cada partida traía los tres (O-08). En desarrollo, `?poderes=` en la dirección elige otros con su nivel (`?poderes=granada,muro:10`) o ninguno (`?poderes=`).
- **Nivel (T-022):** cada poder se mejora en la tienda del nivel 1 al 10. Lo de abajo es el nivel 1; lo que suma cada nivel está en "Tienda (T-022)". El botón del panel enseña su nivel desde el 2.
- **Cada uso gasta exactamente una carga**, alcance o no a alguien. Las cargas van con la partida guardada.
- **Cuándo (O-07):** recolocar, también en la preparación; la granada y el muro, solo en el ataque. En la preparación se ven en espera, con un relojito.
- **Cómo se lanzan:** como una carta. Se toca el poder y luego el tablero, o se arrastra desde el panel. Volver a tocarlo, Esc, clic derecho o tocar fuera del tablero lo sueltan sin gastarlo. Tomar una carta lo suelta, y con un poder elegido no se arrastra ni se selecciona ninguna planta.
- **Recolocar (O-03):** lleva una disparadora a una casilla vacía, tal como está: vida, nivel, elemento, cañones y recarga. Se toca la planta (o se arrastra) y luego la casilla vacía; tocar otra vez la planta la deja en su sitio y tocar otra disparadora cambia de planta. Lo que la mordía sigue avanzando. Solo disparadoras: minas, muros y hielo no se mueven. Con nivel (T-022), llega curada.
- **Granada (O-04):** del tamaño de una mina de fuego, con su mecha. Alguien la lanza desde detrás de las plantas: vuela en curva (0,9 s), cae en el centro de la casilla elegida y explota a los 2 s. Puede caer junto a una planta: no ocupa la casilla. Es invulnerable: los enemigos no la atacan ni se paran. Daña a todos los enemigos a 1,8 casillas o menos (la mina, 1,5), en cualquier carril, con el daño de la mina de fuego (200). No daña plantas. A Creeper en el aire no le alcanza, como a las minas. De los Copycat que tumba, solo dejan copia los dos primeros, como con la mina.
- **Muro de hielo (O-05, O-09 a O-11):** tres bloques de hielo en una columna: la casilla elegida y las de arriba y abajo; en el carril de arriba o el de abajo se mete dentro del tablero. Con nivel, 4 desde el 5 (uno más arriba que abajo) y 5 en el 10. No se pone si alguna de sus casillas está ocupada (lo dice en rojo: "Hay algo en medio").
  - **Cada bloque es un muro:** tiene la vida de una disparadora de nivel 1 (300) por su cuenta, los enemigos se paran a morderlo y le escupen, y para lo que va hacia lo de detrás como el escudo: versos, escupitajos y saltos. El poema entero no lo rompe si está entero (L-04).
  - **Se derrite a los 10 s**, también si llega a la preparación. En sus últimos 3 s gotea, encoge y parpadea.
  - **Un enemigo dentro de una de sus casillas** (su centro cae en ella) sale con el cuerpo entero por el lado más cercano: hacia atrás si no pasó la mitad (y se para a morder el hielo) o hacia delante si la pasó (y sigue su camino), salvo que justo detrás del muro, en su carril, haya una disparadora: entonces también hacia atrás, para no soltarlo encima de ella (pedido por Carmine el 23 nov 2026). Una mina o un muro detrás no cuentan. Uno en el aire (Creeper saltando) no se mueve.
  - No se arrastra ni se infunde. Tiene ficha: no ataca, para lo de detrás y cuándo se derrite.
- **Jefes (O-06):** igual que a todos: el muro es solo un muro y la granada, solo una explosión.
- **Tours:** uno por poder. Salen en la primera preparación en que se lleva el poder y la ronda no trae otro tour por ver: con los poderes de prueba, un jugador nuevo los ve en la ronda 7 del brote 1; en el brote 2, en la 1. Recolocar se prueba de verdad; la granada y el muro se enseñan con su dibujo y "Siguiente", porque en la preparación no se pueden usar.
- Las rondas se equilibran sin contar con los poderes.

### Fuego (T-004)
- **Mina (fuego sembrado solo):** ocupa su casilla y tiene vida propia; los gusanos se paran a morderla como a una planta.
  - Cuando un enemigo entra en su radio de detección, cuenta 2 s y explota. El conteo sigue aunque el enemigo salga del radio o muera.
  - Al explotar daña a todos los enemigos dentro del radio de explosión, también en los carriles de al lado, y deja la casilla libre.
  - Si la destruyen antes de terminar el conteo, no explota.
  - Cada mina lleva su propio conteo.
  - Los radios se miden en casillas, del centro de la mina al centro del enemigo.
- **Disparadora de fuego (infundida):** cada semilla hace su daño de impacto y deja una quemadura que quita vida durante un tiempo.
  - La quemadura no se acumula: se queda la más fuerte y un nuevo impacto reinicia su duración.
  - Cada semilla lleva la quemadura con la fuerza del disparo entero (`damageMultiplier`). Así una de 3 cañones, que costó 3 fuegos, quema 3,5 veces más que una de 1. Como no se acumula, da igual que sean tres semillas: solo cuenta si la primera mata y la siguiente da a otro enemigo.
  - Un enemigo que muere quemado da su moneda como cualquier otro.
- Los valores están como PROVISIONAL en `MINE` y `FIRE` de `balance.ts`.

### Hielo (T-005)
- **Mina de hielo (hielo sembrado solo):** la misma mina que la de fuego (vida propia, radio de detección, conteo de 2 s, explosión en área y casilla libre). Al explotar no hace daño: frena a todos los enemigos del radio de explosión.
  - **Cuánto (D-06, cerrada el 19 nov 2026 con la recomendación):** un 70 % más lentos durante 4 s.
- **Disparadora de hielo (infundida):** cada semilla hace su daño de impacto y frena al enemigo que toca, menos que la mina.
  - Frena más cuantos más cañones tiene la planta (30, 40 y 50 %), porque infundir N cañones cuesta N hielos. El nivel no cambia lo que frena.
  - Dura más que la recarga de la planta, así que un enemigo al que le dispara sin parar va frenado todo el rato.
- **Un enemigo frenado** avanza y muerde más despacio, en la misma proporción.
- **No se acumula:** si llega una ralentización igual o más fuerte, se queda la nueva con la duración entera. Si llega una más débil, la que tenía sigue como estaba: una semilla no acorta ni alarga lo que frena una mina.
- Un enemigo puede ir quemado y frenado a la vez: los dos efectos conviven.
- Los valores están como PROVISIONAL en `ICE` de `balance.ts`.

### Fusionar
- Se hace arrastrando una disparadora sobre otra. La arrastrada deja su casilla y la de destino se queda con el resultado. No cuesta moneda.
- Solo entre la misma variante: normal con normal, fuego con fuego, hielo con hielo, escudo con escudo (T-024, E-03).
- Máximo 3 cañones. Combinaciones válidas: 1+1 y 2+1.
- La planta resultante queda con el nivel más bajo de las dos. Si los niveles son distintos, se avisa antes de soltar ("Quedará en nivel 7").
- Qué gana el jugador: ahorra casillas y obtiene más ataque que la suma de las partes.
- **Cuánto (D-02, cerrada el 19 nov 2026):** cada disparo de una fusionada hace 2,2 veces el daño de una de un cañón si tiene 2 cañones y 3,5 veces si tiene 3. Dispara una bala por cañón, a la vez, y ese daño se reparte entre ellas. Su vida máxima es la suma de las partes (2 y 3 veces la de una disparadora). Los valores se ajustan jugando.
- **Plantas dañadas:** la vida al fusionar es la suma de la vida actual de las dos.
- La fusionada conserva el ritmo de disparo de la planta de destino, que no se mueve de su casilla.
- No se puede deshacer una fusión ni mover una planta a una casilla vacía (eso lo hace el invento de recolocar). Arrancar una fusionada (T-046) la quita entera.

### Arrancar (T-046)
Decisiones AR-01 a AR-10 cerradas por Carmine el 23 nov 2026, todas con la recomendación. Reglas en `src/game/core/match.ts` (`uprootRefund`, `uprootSown`), con test.
- **Qué es:** quitar del tablero una disparadora (con o sin elemento) o un muro y recuperar la mitad de lo gastado en ella. Sirve para corregir una planta mal colocada, cambiar de elemento o abrir hueco para un escudo. Las minas no se arrancan: se gastan solas o se arrastran para infundir. El muro de hielo del invento tampoco (AR-04).
- **Lo gastado (AR-02):** cada disparadora lleva la cuenta de lo gastado en ella (`Plant.spent`): sembrarla, cada nivel que se le subió y cada infusión (con la carta o arrastrando una mina o un muro: lo arrastrado costó un elemento al sembrarlo y se pagan los que faltan, así que cuenta lo mismo). Al fusionar, la fusionada lleva lo de las dos, aunque se quede con el nivel más bajo. Recolocarla no lo cambia. El nivel base (T-023) es gratis y no cuenta. Un muro siempre costó lo mismo (150).
- **Cuánto devuelve (AR-03, AR-06):** la mitad (`UPROOT.refund` en `balance.ts`), redondeada hacia abajo: siempre entero y nunca más de la mitad. Esté como esté de vida. Ejemplos: disparadora recién sembrada, 50; de fuego, 87; muro, 75; una de nivel base 5 recién sembrada, 50.
- **Cuándo (AR-05):** siempre que se pueda tocar el tablero, también en el ataque. Los enemigos que la mordían siguen andando, como cuando muere. La casilla queda libre para sembrar en el acto. Sembrar y arrancar nunca da moneda: se pierde la mitad.
- **Gesto (AR-07, AR-08):** tocar la disparadora abre su panel de nivel con el botón "Arrancar" y lo que devuelve ("+50"). El primer toque pregunta ("¿Arrancar? +50", el botón se enciende en naranja) y el segundo arranca; un segundo toque en menos de 0,35 s no cuenta (un doble toque sin querer no arranca) y, sin confirmar en 4 s, vuelve a preguntar. Tocar fuera, otra planta, arrastrar o que la planta muera cierra el panel sin cobrar nada. Tocar un muro abre un panel pequeño solo con "Arrancar".
- **Desde la ronda 4 del brote 3** (`uproot` en `OUTBREAKS`). La presenta Patty (AR-09: "Ya puedes arrancar una planta: te devuelvo la mitad de lo que costó.") y la enseña Boxer en su tour. Antes, el panel no trae el botón y los muros no abren nada.
- **Hacia atrás (regla 15, AR-10):** con el brote 3 vencido se puede arrancar en los brotes 1 y 2 desde su ronda 1. Antes de la ronda que deja subir de nivel (la 2 del brote 1), tocar la planta abre el panel solo con "Arrancar". En el brote 4 llega aprendido.
- **Cómo se ve:** la planta se agarra a la tierra, sale de un tirón entre terrones y hojas y se va girando; el muro se resiste un momento y sale igual, más pesado. La moneda salta de la casilla al marcador con su "+50" y suena un tirón de tierra con monedas.

### Nivel (T-003)
- **Tope por ronda (T-009, P-01; T-010, A-05; T-035):** 5 desde la ronda 2 del brote 1 (hasta T-010 subía a 10 en la 7) y en todo el brote 2 (hasta T-035 subía a 10 en su ronda 1, L-08). **Sigue en 5 también en el brote 5** hasta que Carmine diga el nuevo máximo (9 dic 2026). En T-035 (22 nov 2026) se decidió subirlo a 10 en el brote 5, contado por Patty; se dejó en suspenso al construir el brote en T-053. En el tope, el panel dice "Máximo" y, si el tope fuera a subir en otra ronda, en cuál ("Tope 5: sube en la ronda 7"). El tope absoluto del juego es 20 (`LIMITS.maxLevel`), por encima del de cualquier ronda del brote 1. El brote siguiente empieza con el último tope del anterior hasta que una de sus rondas ponga otro (T-018, B-01).
- **Por partida (D-03, cerrada el 19 nov 2026 con la recomendación):** los niveles se pierden al acabar la partida. Lo que sí se guarda es la partida en curso, para seguirla otro día (T-011, ver "Menú de inicio y partida guardada"). De una partida a otra solo pasa el progreso permanente (T-017); de él, lo que toca al nivel es el nivel base con el que nacen las disparadoras (T-023).
- Se sube seleccionando la disparadora con un clic (sin arrastrarla) y pulsando "Subir" en su panel. Se cobra en el acto.
- **Cuánto mejora (T-035, decidido por Carmine el 22 nov 2026):** el daño crece en compuesto, un 12,5 % sobre el del nivel anterior en cada nivel. La cadencia suma un 3 % sobre la de nivel 1 en cada nivel (como desde el 19 nov 2026). La vida solo crece en los niveles con premio. El daño es el del disparo entero: en una fusionada se multiplica con el de los cañones, y la quemadura de una de fuego crece igual.
- **Premio cada 5 niveles (T-027; T-035):** en el 5, el 10, el 15 y el 20 el daño crece un 20 % en vez del 12,5 %, y la vida un 25 % (compuesto: sobre la que tenía); la cadencia suma 1,5 veces lo de un nivel normal (+4,5 %), y el doble (+6 %) en los que son dos premios a la vez (el 10 y el 20). Lo ganado se queda. Son los niveles en los que la medallita cambia de color, y a sus pies le brota un jardincito que crece con cada premio.

  | Nivel | 2 | 4 | 5 | 6 | 9 | 10 | 15 | 20 |
  |---|---|---|---|---|---|---|---|---|
  | Daño sobre el nivel 1 (T-027) | +10 % | +30 % | +45 % | +55 % | +85 % | +105 % | +160 % | +220 % |
  | Daño sobre el nivel 1 (T-035) | +12,5 % | +42,4 % | +70,9 % | +92,2 % | +173,7 % | +228,4 % | +531,3 % | +1113,4 % |
  | Vida (T-035, un cañón) | 300 | 300 | 375 | 375 | 375 | 469 | 586 | 732 |
  | Cadencia sobre el nivel 1 | +3 % | +9 % | +13,5 % | +16,5 % | +25,5 % | +31,5 % | +48 % | +66 % |

  El panel de nivel avisa en dorado cuando el siguiente nivel da premio ("¡Premio en el nivel 5!") y subir a él suena distinto. En el brote 1 el tope es 5, así que solo se llega al primer premio.
  - Lo que frena una de hielo no cambia con el nivel: depende de sus cañones.
  - Subir no recarga. Tampoco cura, pero al llegar a un nivel con premio su vida máxima crece y la planta conserva la proporción de vida que tenía (a media vida sigue a media vida), como al infundir un escudo.
- **Cuánto cuesta (D-05, cerrada el 19 nov 2026):** creciente. De nivel 1 a 2 cuesta 75 y cada nivel siguiente 25 más (75, 100, 125… hasta 525 de 19 a 20). Se paga por cañón, como al infundir: una de 3 cañones paga el triple, y el panel lo muestra como "×3 = 225".
- No se puede subir sin saldo suficiente ni pasar del tope de la ronda; en el tope el botón dice "Máximo".
- **Medallita:** sin cambio visual grande en la planta, solo una medallita con el número en la nuca. Cambia de color cada 5 niveles: bronce, plata (desde el 5), oro (10), rubí (15) y cristal irisado en el 20. Las de nivel 1 no llevan. Se ve también en las fusionadas y no tapa los puntos del tallo. Con nivel base comprado (T-023), lleva prendido el brote del Invernadero.
- Al fusionar, la planta se queda con el nivel más bajo de las dos (ver "Fusionar").
- Los valores están como PROVISIONAL en `LEVELING` de `balance.ts`; qué niveles dan premio, en `LEVEL_MILESTONES`.

### Ficha de información (T-010)
- Doble clic (o doble toque) sobre una disparadora, una mina o un enemigo, sin carta elegida: el juego queda en pausa y sale su ficha. Se cierra con su botón, con Esc o haciendo clic fuera, y el juego sigue.
- A la izquierda, su foto (la misma figura del tablero). A la derecha:
  - **Disparadora:** variante y cañones, nivel con el tope de la ronda (si ya se puede subir de nivel), vida, daño por disparo (y por semilla si es fusionada), cadencia, daño por segundo, quemadura o lo que frena, y alcance.
  - **Mina:** elemento, vida, a qué distancia detecta, cuándo explota y hasta dónde, daño o lo que frena, y si espera o cuánto le falta para explotar.
  - **Enemigo:** tipo, nivel con su tramo de fuerza, vida, mordisco o escupitajo (y cada cuánto), velocidad (y cuánto tarda en cruzar el jardín), lo que da al caer y cómo está: quemado, frenado, acelerado, mordiendo o escupiendo. Creeper, además, su golpe, su próximo salto y su fase. Elk Cloner (T-026), su apodo ("El Poeta"), su verso, su poema entero (cada cuántos versos y su aviso), cuántos versos le faltan para el próximo y si lo está anunciando. Desde T-025, los Copycat dicen que dejan una copia al caer; la copia, de dónde sale y lo que tiene de su Copycat; el Minstrel, su verso (cuánto, cada cuánto y desde dónde) y si está recitando o tomando aire. Desde T-038, los Lurker dicen a qué distancia los ven las plantas y si están ocultos o descubiertos; el Skipper, cuánto salta y descansa, y si está en el aire ("no le dan las balas") o a punto de saltar. Brain (T-039), su apodo ("El Cerebro"), su salto con el descanso de su fase, qué lo descubre y si está oculto.
  - **Jefe (T-032, VT-04):** al pie, con el retrato de Boxer, lo que fue el virus de verdad, completo.
- El primer clic hace lo de siempre: sobre una disparadora la selecciona, así que al cerrar la ficha su panel de nivel sigue ahí. Con una carta elegida, el clic la juega (o la suelta, si ahí no se puede, T-045) y no abre fichas.
- La ficha enseña los números de las reglas: no hay números propios.

### Menú de inicio y partida guardada (T-011)
Decisiones I-01 a I-12 cerradas el 20 nov 2026.
- **Al abrir el juego sale el menú de inicio:** el título "Rebrote" con su lema arriba a la izquierda, debajo una portada en movimiento (Creeper, gusanos y plantas en plena batalla, sin desplazarse) y a la derecha el menú. Sin haber vencido a Creeper: nueva partida, continuar, opciones y créditos. Con Creeper vencido: continuar (lleva al Invernadero, T-019), opciones y créditos. "Jefes" ya no está: lo sustituye la ruta de brotes. Encima de todo, quién juega y el botón para cambiar de jugador (T-034).
- **Portada:** la batalla responde al clic (la planta dispara, el gusano se queja, Creeper habla y la mina explota y vuelve a brotar). Es solo aspecto: no cuenta para nada.
- **Nueva partida** empieza en la preparación de la ronda 1. Si hay una partida guardada, antes pide confirmar que se borrará, y dice que el progreso permanente se conserva (T-017).
- **Partida guardada:** una por jugador (T-034). Se guarda sola, sin botón:
  - al empezar la partida y al empezar cada ronda (con su aviso de lo desbloqueado, si aún no se aceptó);
  - en el momento exacto al salir al menú ("Salir al menú" en la pausa) y al ocultar o cerrar la pestaña.
- **Continuar** (antes "Cargar partida"; desde T-019, "Reanudar" en el Invernadero) la sigue donde estaba: ronda y fase, saldo, vidas, plantas, minas, enemigos (también las copias de los Copycat, T-025), balas, escupitajos y versos, y el aviso sin aceptar. El botón dice la ronda, las vidas, las monedas y cuándo se guardó; sin partida guardada está desactivado. Las monedas soltadas en el suelo no se guardan.
- **Al perder o al ganar la partida guardada se borra** (I-04): perder sigue obligando a empezar desde la ronda 1, también si se cierra la pestaña antes de perder (se guardó el momento exacto). La derrota ofrece "Jugar otra vez" y "Menú principal"; la victoria, "Al Invernadero" y "Jugar otra vez" (T-019).
- **Opciones:** idioma, pantalla completa, calidad gráfica, tours de ayuda (T-013) y FPS, las mismas en el menú de inicio ("Opciones") y en la pausa ("Ajustes"). Son del aparato, no del jugador (T-034, PF-03): cambiar de jugador no las toca. "Borrar progreso" (T-017) ya no está en Opciones: lo sustituye "Borrar jugador" (T-034).
- **Idiomas:** español e inglés en todo el juego. Por defecto, el del navegador si es uno de los dos; si no, inglés. Cambiarlo recarga el escenario y la partida sigue. "Rebrote" no se traduce.
- **Créditos:** autor (Carmine Maggio), desarrollo (Claude, con su logo), estética inspirada en Plants vs. Zombies, arte hecho con código, enemigos basados en virus reales y tecnología, con el aviso de marca de Plants vs. Zombies.
- Una partida guardada con otra versión del juego, o en una ronda que ya no existe en su brote, no se carga (tampoco las de antes de los brotes, T-018).

### Invernadero y ruta de brotes (T-019)
Decisiones R-01 a R-04 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0016.
- **El Invernadero** es el sitio entre un brote y el siguiente. Aparece al vencer a Creeper (R-01): un jugador nuevo va directo a jugar y nunca ve un Invernadero vacío. Se llega desde "Continuar" en la portada (R-02) y desde la victoria.
- **Se ve distinto de la portada (T-036, LP-01 y LP-02):** el título grande dice "INVERNADERO" y, en vez de la batalla, es un refugio: el invernadero atrincherado de noche, con la corrupción fuera y luz cálida dentro. No hay plantas en el jardín. A la izquierda, el Laboratorio de Patty siempre abierto. Hasta T-036 era el jardín con las plantas que el jugador ya tenía.
- **Tiene (LP-03):** a la izquierda, el Laboratorio de Patty (los inventos, T-022, y el vivero con el nivel base de la disparadora, T-023); en el menú de la derecha, reanudar la partida a medias (con su brote, su ronda y cuándo se guardó), el siguiente brote (el primero abierto sin vencer; si no hay más brotes en el juego, con candado y "Próximamente"), la ruta de brotes y la historia vista; abajo a la izquierda, volver a la portada.
- **Empezar un brote con una partida a medias** pide confirmación y dice cuál se pierde. El progreso se conserva.
- **La ruta** es un camino con un lugar por brote (R-03): los vencidos, superados, con un sello; el que toca, destacado con una flecha; el siguiente en sombra, con su jefe en silueta y un candado; y el destino final, pequeño y a lo lejos. Si el siguiente brote aún no existe, su lugar dice "Próximamente" y, al tocarlo, enseña el aviso de beta (T-044). El suelo está sano hasta donde llegó el jugador y corrupto después. Los brotes van por tramos, uno por acto de la historia (T-058, `routeStretches` con `ACTS`): "El refugio" (brotes 1 a 4), dentro de una valla de jardín, y "El viaje" (desde el 5), afuera. Entre los dos, la puerta del refugio con el cartel "Saliendo del refugio": cerrada hasta vencer a Morris y abierta después, aunque el brote 5 aún no se haya jugado. El lugar "Próximamente" y el destino final van en el tramo del brote que les toca (o en el último).
- **Tocar un lugar** vencido o el que toca enseña abajo su nombre, su jefe, sus rondas y el botón para jugarlo ("Jugar" o "Volver a jugar"); si la partida a medias es de ese brote, "Reanudar" y "Empezar de cero". Los lugares en sombra no se pueden elegir.
- **Teclado:** Tab o las flechas recorren los lugares, Enter elige y Esc vuelve (de la confirmación a la ficha, de la ruta al Invernadero y del Invernadero a la portada).
- **Aviso de beta (T-044, BT-01 a BT-06):** el último brote del juego es el último de `OUTBREAKS` antes del primero en preparación (`lastOutbreak` en `route.ts`): al añadir un brote terminado, el final pasa solo a él. Al vencerlo sale una vez por jugador, tras sus viñetas y antes de la victoria, "Has llegado al final de la beta. El viaje continúa: mantente a la espera de nuevo contenido. Si te ha gustado, apoya el proyecto.", la línea de que una versión nueva puede reiniciar el progreso (ADR-0014) y dos botones: "Compartir" (la hoja de compartir del aparato o, si no hay, copia la dirección del juego) y "Comentarios" (un correo nuevo para Carmine con el asunto y la versión; por si el aparato no tiene correo, la dirección a la vista para copiarla). Sin conexión, los dos lo dicen en vez de fallar. Lo visto va en el hueco `beta` del perfil con el brote que era el último: con un brote nuevo, quien lo venza lo vuelve a ver. Quien ya había vencido al último lo ve al entrar al Invernadero. En la ruta (el lugar "por llegar") y en la portada (la marca "Beta" junto a la versión) se lee siempre; quien aún no llegó al final lee "Rebrote está en beta". Los enlaces están en `src/game/config/support.ts`.
- **Patty vive en el Invernadero (T-032, VT-05):** asoma por abajo, a la izquierda del panel, sin taparlo. La mitad de las veces que se entra dice una frase corta (cinco que rotan sin repetir la anterior) y tocarla le hace decir otra. Si al entrar sale una viñeta, no saluda. Con la ruta abierta no se ve.

### Progreso permanente (T-017)
Decisiones K-01 y K-02 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0014.
- **Qué es:** lo que el jugador no pierde al acabar una partida. Es de cada jugador (T-034). Hoy, los jefes vencidos, la historia vista (T-031), las semillas (T-020), los poderes comprados, con su nivel y los que se llevan (T-022), y el nivel base de la disparadora (T-023). Las cargas de los poderes (T-021) no: son de cada partida.
- **Jefe vencido:** al vencer al jefe de un brote queda apuntado para siempre. Volver a vencerlo no cambia nada.
- **No se pierde** al ganar, al perder ni al empezar una partida nueva. Mientras el juego esté en desarrollo, un progreso guardado con otra versión de su forma se descarta, sin convertirlo (ADR-0014).
- **Se borra con el jugador:** "Borrar jugador" en la pantalla de jugadores (T-034). Hasta T-034 era "Borrar progreso", en Opciones.
- **Si algo falla:** un progreso que no se entiende cuenta como vacío, sin error, y no toca la partida guardada. En una ventana privada o con el almacenamiento lleno, el progreso dura lo que dure la sesión. Con dos pestañas abiertas, cada una escribe en su jugador.
- **Antes de T-017 (K-01):** quien venció a Creeper antes no lo tiene vencido, porque no quedó constancia: tiene que vencerlo otra vez.
- **Exportar e importar (K-02):** no por ahora; se apunta como mejora si el juego crece.

### Semillas (T-020)
Decisiones C-01 a C-05 cerradas el 21 nov 2026. Los valores están en `SEEDS` de `balance.ts` y son PROVISIONAL hasta que existan los precios de la tienda.
- **Qué son:** la segunda moneda. Se ganan en la partida y se gastan fuera de ella (la tienda, T-022, y el nivel base, T-023). Van en el progreso permanente del jugador, nunca en el saldo de la partida. Icono propio (una semilla parda con un brote verde) y color verde: la moneda de la partida es un disco dorado.
- **Ronda superada:** cada ronda superada, menos la última (la del jefe), suma a la partida entre el 75 y el 100 % de su tope, al azar: nunca dan lo mismo (C-02). El tope en el brote 1 es 50. Sale "+N semillas" bajo "¡Ronda N superada!".
- **Premio de estreno (T-047, R9-05):** al superar la ronda 1 del brote 1 se suma además otra tirada del tope de una ronda (`openingBonus` 100 en `OUTBREAKS`), con su propio azar: la ronda 1 da el doble. Compensa la ronda de repaso que se quitó al pasar de 10 rondas a 9. Cuenta como lo de las rondas: da menos en un brote ya vencido, al perder se cobra su 25 % y las vidas lo suben. Sale en otra línea, con destellos, bajo "+N semillas": "¡Premio de estreno! +M". Los demás brotes no lo tienen.
- **Jefe vencido:** entre el 75 y el 100 % de su tope, 500 en el brote 1.
- **Brote ya vencido (C-03):** las rondas y el jefe dan entre el 15 y el 25 % de su tope. Vale lo que diga el progreso al empezar la partida.
- **Premio especial del jefe (T-052, PM-01):** un brote puede tener `victoryBonus` en `OUTBREAKS`: al ganar, suma sus puntos al % del tope de cada ronda superada y del jefe, sin azar (`victoryBonusSeeds`). Hoy solo Morris, el jefe para farmear: 45 puntos la primera vez y 50 al repetir. Las vidas lo suben como lo demás y al perder no da nada. La victoria lo enseña en su propia línea: "Premio especial del jefe (+45 %)".
- **Se cobran al acabar la partida.** Al ganar, todo, y cada vida que queda suma un 10 % de lo ganado en las rondas y el jefe (C-05): con 3 vidas, un 30 % más. Al perder solo se cobra el 25 % de lo que dieron las rondas (C-04): perder da algo, pero poco. Salir al menú no cobra nada: lo sumado va en la partida guardada y se cobra cuando acabe.
- **Cada brote da algo más:** los topes suben un 5 % de los del brote 1 por cada brote anterior (el brote 2, al 105 %; el 26, al 225 %).
- **Siempre en enteros,** redondeando hacia abajo. El saldo no pasa de 999.999.
- **Dónde se ve:** la victoria y la derrota enseñan lo cobrado en grande, de dónde sale (rondas, jefe y vidas; al perder, el 25 % de las rondas), si el brote ya estaba vencido y el saldo nuevo. El menú de pausa dice lo que lleva la partida y que al perder solo se cobra el 25 %. El Invernadero enseña el saldo arriba del panel, y la pantalla de jugadores lo cuenta entre lo que se pierde al borrar a uno.
- **Una sola vez:** lo cobrado pasa al progreso antes de borrar la partida guardada, en una sola escritura con el jefe vencido. Una partida acabada que se recrea (al cambiar la calidad o el idioma) no cobra otra vez, y recargar la página en la victoria tampoco.
- **Para qué tienda está pensado:** artículos normales de 1000 a 2000 semillas y el más caro de unos 10.000. Así queda con el azar:

| Partida (brote 1) | Semillas |
|---|---|
| Vencerlo por primera vez sin perder vidas | De 920 a 1235 (unas 1080) |
| Vencerlo por primera vez con 1 vida | De 778 a 1045 |
| Perder en la ronda 7 sin haberlo vencido | De 64 a 87 (de 55 a 75 hasta T-047: ahora la ronda 1 da el doble) |
| Perder en el combate final sin haberlo vencido | De 83 a 112 |
| Volver a vencerlo sin perder vidas | De 179 a 302 |
| Perder en la ronda 7 de un brote ya vencido | De 12 a 21 |

  Con 9 rondas y el premio de estreno, ganar el brote 1 da lo mismo que con las 10 de antes (T-047). Contando la subida por brote y suponiendo brotes de 10 rondas, las primeras victorias sin perder vidas suman, de media, unas 1080 semillas tras el brote 1, 4600 tras el 4, 13.000 tras el 10 y 45.000 tras los 26 de la ruta (unas 260 rondas); el brote 26 da unas 2400. La tienda debería costar más que eso en total, para que haya que repetir algún brote para comprarlo todo. Perder a propósito nunca da más que volver a ganar un brote ya vencido (hay un test que lo comprueba).

### Laboratorio de Patty (T-022, T-036; antes "tienda")
Decisiones T-01 a T-04 cerradas el 22 nov 2026 (T-01 cambiada por Carmine: los poderes también se mejoran por niveles). Reglas en `src/game/core/shop.ts` y lo que da cada nivel en `src/game/core/powers.ts` (`relocateAt`, `grenadeAt`, `iceWallAt`). Los valores están como PROVISIONAL en `SHOP`, `POWER_LEVELS`, `RELOCATE`, `GRENADE` e `ICE_WALL` de `balance.ts`.
- **Dónde:** en el Invernadero, siempre abierto a la izquierda (T-036). Se abre al vencer a Creeper, como el Invernadero, así que nadie lo ve cerrado: la primera vez que cae Creeper, la victoria dice "¡Laboratorio abierto!". Patty fabrica los inventos: el botón dice "Fabricar" (LP-04).
- **Comprar un poder** es para siempre y no se devuelve (T-03). Cuesta según cuántos se tienen ya: el primero, sea cual sea, 1000; el segundo, 1500, y el tercero, 2000 (T-02). Llega en el nivel 1 y, si caben, va directo a los que se llevan.
- **Mejorarlo** sube su nivel hasta el 10. Subir al nivel N cuesta 200 × N semillas, y los niveles 5 y 10, el doble: 13.800 por poder del 1 al 10. La tienda entera cuesta 45.900, algo más de lo que dan las primeras victorias de los 26 brotes.

| Poder | Cada nivel | En los niveles 5 y 10 | En el 10 |
|---|---|---|---|
| Granada | +15 % del daño de nivel 1 | +40 % en vez del 15 %, y el alcance crece 0,3 casillas | 570 de daño, alcance 2,4 |
| Muro de hielo | +20 % de la vida de nivel 1 en cada bloque | +35 % en vez del 20 %, y una casilla más | 930 por bloque, 5 casillas |
| Recolocar | Cura un 5 % de la vida entera de la planta que se mueve, sin pasarse | Una carga más por partida | 3 usos, cura el 45 % |

- **Cada poder enseña** su nombre, qué hace, sus niveles en hojitas, lo que hace en su nivel y en el siguiente, si ya es suyo y el precio. Sin semillas suficientes, el botón se ve gris y el precio en rojo; en el 10, "Nivel máximo". Dos clics seguidos nunca cobran dos veces: cada compra lee el progreso guardado justo antes.
- **Los que se llevan (T-04, O-02):** con algún poder comprado, antes de empezar un brote (desde "Siguiente brote" o la ruta) se eligen hasta 2 en "Poderes del brote". Lo elegido se recuerda para el siguiente. Sin ninguno elegido, la partida va sin panel. Cambiar lo elegido no toca la partida a medias; "Jugar otra vez" repite lo de la partida que acaba.
- **Sonido:** comprar suena a semillas y ta-da (`purchase`); mejorar, a arpegio (`powerUpgrade`); llegar al 5 o al 10, como un desbloqueo.

### Nivel base de la disparadora (T-023)
Decisiones N-01 a N-06 cerradas: N-01 el 21 nov 2026 y las demás el 22 nov 2026, con la recomendación. Reglas en `src/game/core/baseLevel.ts`; los valores, como PROVISIONAL en `BASE_LEVEL` de `balance.ts`.
- **Qué es:** una mejora permanente con la que toda disparadora sembrada en una partida nueva nace en ese nivel, del 1 (sin comprar nada) al 5. Sembrarla e infundirla cuesta lo mismo. Vale también al rejugar un brote ya vencido (N-04).
- **Dónde:** en el vivero del Laboratorio de Patty, debajo de los inventos (T-036). Como el laboratorio, solo existe tras vencer a Creeper, así que el tour de subir de nivel ya se vio.
- **Cuánto da cada paso (N-02, N-05):** lo mismo que un nivel de partida, con su premio: la que nace en el 5 es una planta de nivel 5 a todos los efectos, con +70,9 % de daño, +13,5 % de cadencia, +25 % de vida (T-035) y su jardincito.
- **Precios (N-03):** subirlo al 2 cuesta 1500 semillas; al 3, 3000; al 4, 5500, y al 5, 10.000, el artículo más caro de la tienda. Del 1 al 5, 20.000. En el 5 dice "Máximo". Dos clics seguidos nunca cobran dos veces.
- **En la partida (N-01, N-06):** el tope de nivel de cada ronda no cambia. En los brotes 1 y 2 (tope 5), una de nivel base 5 nace al máximo y su panel dice "Máximo", como una subida al tope; con un tope mayor (si un brote lo sube) sube con normalidad desde su nivel, y subirla cuesta lo de su nivel (de 5 a 6, 175). En la ronda 1, aunque subir de nivel siga bloqueado, nacen con su nivel base. Fusionar deja el nivel más bajo de las dos, que nunca baja del nivel base. El nivel base nunca pasa del tope de ninguna ronda (un test lo comprueba).
- **Se copia al empezar la partida:** comprar otro paso con una partida a medias no la cambia, y una partida guardada antes de comprar sigue igual al cargarla. "Jugar otra vez" repite el de la partida que acaba.
- **Dónde se ve:** las disparadoras de una partida con nivel base comprado llevan el brote del Invernadero, dos hojitas prendidas en la medallita (también las fusionadas y su foto de la ficha), y su ficha dice "Nivel base N, del Invernadero".
- **Sonido:** subirlo suena como mejorar un poder; llegar al 5, como un desbloqueo.
- **Simulación** (`npm run sim`, bot sin escudos, 10 partidas del brote 1, 22 nov 2026):

  | Nivel base | Ganadas | Duración media | Combate final |
  |---|---|---|---|
  | 1 (sin comprar) | 9 de 10 | 17,3 min | 57 s |
  | 3 | 10 de 10 | 16,8 min | 50 s |
  | 5 | 10 de 10 | 16,5 min | 44 s |

  Con nivel base 1 se sigue ganando: ningún jefe cuenta con la mejora. Las rondas duran casi lo mismo, porque los enemigos salen por tiempo: rejugar el brote 1 con nivel base 5 es más cómodo, pero no da más semillas que antes (C-03).

### Jugadores (T-034)
Decisiones PF-01 a PF-07 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0018.
- **Varios jugadores en el mismo aparato**, como mucho 3 (PF-01). Cada uno tiene su progreso permanente, su partida a medias y sus tours vistos (PF-02). Los ajustes (calidad, volumen, idioma y ayuda) son del aparato y no cambian al cambiar de jugador (PF-03).
- **Al abrir el juego** no sale ninguna pantalla nueva: con un solo jugador no molesta nunca (PF-04). Un navegador sin datos crea el primero solo. El jugador activo se recuerda al recargar.
- **La portada dice quién juega**, arriba del menú, con su avatar (un brote en un círculo de su color) y el botón "Cambiar". Solo se cambia de jugador desde la portada, nunca en mitad de una partida.
- **La pantalla de jugadores**, en el panel de la portada, lista a cada uno con su avatar, su nombre, sus jefes vencidos y la última vez que jugó ("Aún sin estrenar" si nunca guardó nada); el activo, con borde dorado y "Jugando". Elegir uno lo deja activo y vuelve al menú: cambian la partida, el progreso, el Invernadero, la ruta y los tours vistos.
- **Nuevo jugador** empieza desde cero (sin progreso, sin partida y con los tours sin ver) y queda activo. Con 3 jugadores el botón se apaga y dice "Máximo de jugadores".
- **Nombre (PF-05):** mientras no elija uno (T-033), "Jugador 1", "Jugador 2"... (el menor número libre), en el idioma del juego. Los nombres se pueden repetir (PF-07). Cómo se elige: "Nombre del jugador (T-033)".
- **Borrar jugador (PF-06):** la papelera de cada fila pide confirmar y dice qué se pierde para siempre (jefes vencidos, semillas desde T-020, poderes comprados desde T-022, el nivel base desde T-023, partida guardada y tours vistos) o que no tiene nada guardado; los demás jugadores y los ajustes no cambian. Si era el activo, pasa a serlo el que jugó por última vez; si era el último, queda uno nuevo y vacío. El único jugador, sin nada guardado, no se puede borrar: no cambiaría nada.
- **Lo guardado antes de T-034** (progreso, partida a medias y tours vistos) se descarta y se borra del navegador, sin convertirlo: se empieza como "Jugador 1". Los ajustes se conservan.
- **Para el futuro:** cada jugador tiene un identificador que no cambia aunque cambie su nombre y la fecha de su último guardado. No son cuentas: no se sincronizan ni se protegen.
- **Teclado:** Tab recorre la lista, Enter elige y Esc vuelve (de la confirmación a la lista y de la lista al menú, con el foco en "Cambiar").

### Tours de ayuda (T-013)
Decisiones G-01 a G-10 cerradas el 20 nov 2026. Cómo se hace: ADR-0012.
- **Cada cosa nueva se enseña la primera vez:** al empezar la preparación de la ronda que la desbloquea, tras aceptar "¡YA LO TIENES!", sale su tour. En la ronda 1, lo básico: sembrar, el carril, monedas, vidas, la ficha y "¡Que vengan!". En la 2, subir de nivel; en la 3 y la 4, las minas; en la 5, infundir (con la carta o con una mina); en la 6, fusionar. En la ronda 2 del brote 2, el escudo: sembrar el muro y lo que para (T-024). En la ronda 2 del brote 3, la disparadora con escudo: la carta sobre una disparadora y llevarle un muro (T-037). En la ronda 4 del brote 3, arrancar: tocar una disparadora y dar dos toques a "Arrancar" (T-046); arrancar de verdad completa el paso, pero no se exige.
- **Mira y prueba:** se oscurece todo menos lo importante y una mano hace el gesto sobre el tablero de verdad. Si el jugador lo hace, el paso se celebra ("¡Bien!") y pasa al siguiente; si no, "Siguiente". "Saltar" cierra el tour. Si no hay lo que señalar (sin planta, sin dos iguales para fusionar...), el paso sale solo con su dibujo.
- **La cuenta atrás de la preparación no corre mientras dura el tour.** "¡Que vengan!" sigue funcionando y lo cierra.
- **Un tour visto no vuelve a salir** en este navegador, tampoco en una partida nueva. Cuenta como visto al acabarlo, al saltarlo o si empieza el ataque a medias.
- **Pista de la moneda:** la primera moneda que cae al suelo lleva una mano que la toca y "¡Tócala! Vale más", sin parar el juego. Deja de salir al recoger una así, o tras salir tres veces.
- **Ayuda:** opción en Opciones y en Ajustes, encendida por defecto. Apagada, no sale ningún tour ni la pista. Apagarla a mitad de un tour lo cierra sin darlo por visto.
- **Una mecánica nueva llega con su tour** (regla 9 de `CLAUDE.md`).
- **Los da Boxer (T-032, VT-01):** su retrato y su nombre asoman por la esquina del bocadillo y dice la frase de cada paso letra a letra, y mientras sale suena un teclado bajito (no su voz de las viñetas); al hacer el gesto, sonríe. Las frases van con su voz y nunca son más largas que las de T-013. La pista de la moneda no lleva retrato.

### Historia y viñetas (T-031)
Decisiones Y-01 a Y-07 cerradas el 21 nov 2026: Boxer, un informático moderno (mezcla de dos propuestas de la galería); Patty, la de la bata con una flor en el pelo; lo demás, con la recomendación. Cómo se hace: ADR-0019. La historia está en `04-historia.md`.
- **Viñeta:** el busto de quien habla (Y-03), su nombre y un bocadillo sobre la escena oscurecida. Cada personaje tiene tres caras: normal, apurado y contento (Y-04).
- **Cuándo salen:** la frase de Boxer al empezar el brote 1 (en la preparación de la ronda 1, antes del tour); lo que cuenta Boxer la primera vez que cae Creeper (antes de la pantalla de victoria); y Patty la primera vez que se llega al Invernadero. Quien venció a Creeper sin ver lo de Boxer lo ve al entrar al Invernadero, antes de Patty (Y-06).
- **Boxer antes de cada jefe (T-032, VT-04):** en la preparación de la primera ronda en que se ve al jefe (la 8 del brote 1, cuando Creeper empieza a prepararse), una viñeta en la que Boxer avisa de que llega y cuenta en una línea qué fue el virus de verdad. Si no se vio entonces, sale en la preparación de las siguientes hasta la del combate. Lo completo está en la ficha del jefe.
- **El texto sale letra a letra** con la voz de quien habla; un toque, un clic, Espacio o Intro lo completa, y el siguiente pasa de viñeta (Y-07). "Saltar" o Esc cierran la secuencia entera y cuenta como vista.
- **El juego espera:** mientras hay una viñeta no avanza nada ni corre la cuenta atrás. La pausa, el aviso de girar la pantalla y el cambio de idioma no la rompen: sigue donde iba.
- **Una secuencia vista no vuelve a salir sola,** tampoco tras recargar ni en otra partida: va en el progreso permanente del jugador y se borra con él. Se vuelven a ver desde "Historia" en el Invernadero (Y-05).
- **El nombre (T-033):** Boxer lo pregunta en la viñeta 4 de la caída de Creeper (ver "Nombre del jugador"). Al volver a ver esa secuencia no lo pregunta.
- **La historia no explica controles:** eso es de los tours. Quien la salte entiende el juego igual.

### Nombre del jugador (T-033)
Decisiones NJ-01 a NJ-06 cerradas el 21 nov 2026 (NJ-03 y NJ-06 cambiadas por Carmine al empezar la task). Reglas en `src/game/playerName.ts`.
- **Cuándo se pregunta (NJ-01):** tras vencer a Creeper, en la viñeta 4 de Boxer ("¿Cómo te llamas?"), después de explicar el mundo. Al acabar el texto sale el campo, con el nombre que ya tuviera (de Opciones) o vacío.
- **Cómo se contesta:** se escribe y se confirma con "¡Listo!" o con Intro; vacío o solo con espacios, el botón está apagado. "Prefiero no decirlo" pone el apodo (NJ-02). Saltar la secuencia (con "Saltar" o Esc) sin haber dado un nombre también pone el apodo: nunca queda un jugador sin nombre.
- **El apodo (NJ-03):** "Rookie", el mismo en todos los idiomas. Se guarda como un nombre más.
- **Cómo es un nombre (NJ-04):** de 1 a 12 letras, contadas como las ve el jugador (una eñe o un emoji cuentan como una). Se quitan los espacios de los lados y se deja uno solo entre palabras; no entran saltos de línea ni caracteres invisibles. Se aceptan tildes, eñes, otros alfabetos y emojis. Se muestra siempre como texto.
- **Dónde va (NJ-05):** en el perfil del jugador activo (T-034): se conserva al recargar y en partidas nuevas, y se borra al borrar el jugador.
- **Dónde se ve:** en las viñetas siguientes (Boxer y Patty le llaman por su nombre), en la portada ("Continuar · Carmine", cortado con puntos si no cabe), bajo el título del Invernadero ("¡Hola, Carmine!"), y en la fila del jugador y la lista de jugadores. Sin nombre, "Jugador N".
- **Cambiarlo:** en Opciones de la portada, sección "Jugador". No en los Ajustes de la pausa.
- **Quien vio la historia antes (NJ-06):** sin caso especial. Sigue como "Jugador N" hasta que se ponga un nombre en Opciones.
- **Teclado en pantalla:** en un móvil en horizontal, mientras se escribe, la viñeta y el panel del menú se meten en lo que deja ver el teclado: se ve lo que se escribe y el botón de confirmar.

## Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| D-07 | ¿Cómo se pierde? | a) Un enemigo cruza y pierdes. b) Vidas | b con 3 vidas: perdona un error mientras se aprende | Carmine |
| D-08 | Nombre del juego | "Rebrote" es de trabajo | Decidir antes de publicarlo | Carmine |

Los valores recomendados ya están como PROVISIONAL en `src/game/config/balance.ts`.

## Reglas ya implementadas

Las reglas de fusionar e infundir y el multiplicador de daño están en `src/game/core/plants.ts`, con tests en `plants.test.ts`. Fusionar dos plantas del tablero (destinos válidos, vida resultante, quién deja la casilla) está en `src/game/core/match.ts` (`fusionBlocker`, `fusionTargets`, `fusePlants`). El reparto del daño entre las balas de una fusionada, en `combat.ts` (`bulletDamage`). Los valores de D-02 están en `FUSION` de `balance.ts`.

Subir de nivel (T-003): el costo, la subida y lo que suma cada nivel están en `plants.ts` (`levelUpCost`, `levelUp`, `levelBonus`; desde T-027, con el premio de cada 5 niveles: `isMilestoneLevel`, `levelStepBonus`, `milestonesReached`, que desde T-035 salen de `levels.ts`), y lo que ofrece el panel de una planta del tablero y la subida con su cobro, en `match.ts` (`levelUpOffer`, `levelUpPlant`). Los valores de D-05 están en `LEVELING` de `balance.ts`.

Nivel base (T-023): comprarlo y sus precios en `baseLevel.ts` (`nextBaseStep`, `baseLevelBlocker`, `buyBaseLevel`), con los valores en `BASE_LEVEL` de `balance.ts`; la partida lo lleva en `MatchState.baseLevel` y `playCard` siembra la disparadora en ese nivel.

Saldo, siembra, infusión y ocupación de casillas están en `src/game/core/match.ts`: qué pasa al soltar una carta en una casilla lo dice `cardPlay` y lo aplica `playCard`. Una casilla puede tener una disparadora o una mina (`Sown`); la recompensa por enemigo y la moneda soltada, en `src/game/core/economy.ts`. Los valores están en `ECONOMY` de `balance.ts`.

El combate (disparo, balas, mordisco, escupitajos, minas, quemadura, ralentización, vidas y derrota) está en `src/game/core/combat.ts`. Los valores están en `LIVES`, `SHOOTER`, `ENEMIES`, `MINE`, `FIRE` e `ICE` de `balance.ts`. Cómo funciona la simulación: ADR-0008.

El Creeper (T-008) también está en `combat.ts`: el salto (`Enemy.jump`, `startJump`, `stepJump`), las copias, el golpe al aterrizar, las fases (`isEnraged`, `jumpsCrossed`), quién está en el aire (`isAirborne`) y la victoria al derrotarlo, con tests en `creeper.test.ts`. Los enemigos acelerados llevan `Enemy.haste`. Sus valores están en `ENEMIES.creeper` y `CREEPER` de `balance.ts`.

Las rondas (T-007), en `src/game/core/rounds.ts`: preparación y ataque (`stepRound`, `startAttack`), fin de ronda y victoria, y qué desbloquea cada una (`unlockedAt`, `isUnlocked`, `availableCards`). Desde T-008, lo que acelera cada ronda (`roundHaste`), cuál es la del jefe (`isBossRound`, `bossRoundIndex`) y cuándo se ve a Creeper prepararse (`isBossPreparing`). `cardPlay`, `fusionBlocker` y `levelUpOffer` responden `locked` a lo que aún no toca. El guion y la preparación están en `OUTBREAKS` y `ROUND_PREP` de `balance.ts`.

T-010: la fuerza de los enemigos está en `combat.ts` (`enemyTierBonus`, `enemyPower`, y la usan `enemyMaxHp`, `enemyDamage` y `slamDamage`), con sus valores en `ENEMY_POWER` de `balance.ts`. El goteo, en `economy.ts` (`stepIncome`, con su reloj en `MatchState.incomeMs`). La ronda que no avisa lleva `quiet` en su guion y `roundUnlocks` la respeta. La ficha de información no es una regla: sus textos y números salen de las reglas en `src/game/view/entityInfo.ts`.

T-011: la partida guardada (formato con versión, comprobación al cargar, guardar, leer y borrar) está en `src/game/save.ts`, con tests en `save.test.ts`; la escena guarda (`saveGame`) y borra al perder o ganar. Los textos de las reglas que se enseñan al jugador ya no están en `balance.ts`: el aviso de cada ronda está en `round.notices` y el grito de Creeper es una clave (`RoundGroup.shout`, `CreeperShout`) con su texto en `creeper.shouts`, en `src/i18n/` (ADR-0009).

T-017: el progreso permanente (forma con versión, comprobación al leer y jefe vencido) está en `src/game/progress.ts` (`recordDefeat`, `isOutbreakDefeated`, `hasProgress`, `decodeProgress`, `ProgressKeeper`), con tests en `progress.test.ts` (desde T-034, sin migraciones y por jugador); el nombre del brote, en el `id` de cada brote de `OUTBREAKS` (desde T-018; antes, `OUTBREAK_ID` de `rounds.ts`). La escena lo apunta al ganar (`enterVictory`), antes de borrar la partida guardada.

T-020: las semillas están en `src/game/core/seeds.ts` (`seedCaps`, `rollSeedPercent`, `rollSeeds`, `creditRound`, `seedPayout`, `settleSeeds`, `heartBonusPercent`, `addSeeds`), con tests en `seeds.test.ts` (y en `outbreaks.test.ts`, que cada brote da algo más). La partida lleva lo suyo en `MatchState.seeds` (`MatchSeeds`: si es una repetición, rondas, lo sumado y lo cobrado); `stepRound` suma cada ronda superada (evento `roundCleared` con `seeds`) y la escena cobra al ganar o perder (`settle` en `BoardScene`, que llama a `settleSeeds` y a `ProgressKeeper.recordMatchEnd`) antes de borrar la partida guardada. El saldo va en `Progress.seeds` (`PROGRESS_VERSION` 3) y la partida guardada pasa a la versión 3. El resumen de la victoria y la derrota y el saldo del Invernadero están en `src/ui/SeedsEarned.tsx`; el icono, en `SeedIcon.tsx`. El premio de estreno (T-047) es `OutbreakScript.openingBonus`: lo suma `creditRound` al superar la ronda 1 (con `openingBonusCap`) y va en el evento `roundCleared` como `bonus`, aparte de `seeds`; la escena lo enseña en `celebrate`.

T-018: los brotes están en `src/game/core/outbreaks.ts` (`OutbreakId`, `OutbreakScript`, `FIRST_OUTBREAK`, `outbreakScript`, `outbreakNumber`, `roundCount`, `outbreaksBefore`, `outbreakOfBoss` e `isOutbreakOpen`, B-04), con tests en `outbreaks.test.ts` sobre dos brotes de prueba. La partida sabe su brote (`MatchState.outbreak`) y todas las reglas de `rounds.ts` lo reciben: lo desbloqueado y el tope de nivel suman los brotes anteriores (`unlockedAt`, `levelCapAt`; B-01) y lo nuevo de cada ronda es solo lo que no llegó ya desbloqueado (`newFeaturesAt`, que usan `roundUnlocks` y los tours). `createMatch` empieza con el saldo inicial del brote (B-02). La partida guardada va por la versión 2; las anteriores se ignoran. El nombre "Brote N: jefe" lo compone `src/ui/outbreakName.ts` con `outbreak.title` de `src/i18n/`; los avisos de ronda están por brote en `round.notices`.

T-013: los tours de ayuda no son reglas. Qué señalar en el tablero lo elige `src/game/view/tourSpots.ts` (`tourCells`, con test) con las reglas de core; los tours, sus pasos y los vistos están en `src/ui/tour/` (`tours.ts`, `tourProgress.ts`, con test). La escena para la preparación con `tourHold` (en `advance`) y avisa de lo que hace el jugador con `playerAction`.

T-009: el nivel de los enemigos está en `combat.ts` (`Enemy.level`, `enemyLevelFactor`, `enemyMaxHp`, `enemyDamage`, `rollEnemyLevel`) y las copias del Creeper, en `rollCopyKind`; `enemyKilled` lleva el tipo para pagar lo suyo (`ENEMIES[kind].reward`). En `rounds.ts`, el tope de nivel (`levelCapAt`, `levelCap`, `levelCapRaisedAfter`), lo nuevo de cada ronda para el aviso (`roundUnlocks`), los grupos con nivel y paso propios (`RoundGroup.level`, `haste`) y el grito (`shout`, evento `shout`). Infundir con una mina, en `match.ts` (`mineDragBlocker`, `mineInfusion`, `mineInfusionTargets`, `infuseWithMine`), y el tope en `levelUpOffer` (`cap`, `capRaisedAt`). Los valores están en `ENEMY_LEVELS`, `CREEPER`, `ENEMIES` y `OUTBREAKS` de `balance.ts`.

T-024: el escudo es un elemento más (`ElementType` en `plants.ts`, con `MineElement` para los de mina) y el muro, lo sembrado de `kind: 'wall'` (`Wall`, `createWall`, `wallAt` en `match.ts`); la vida de la variante, en `plantMaxHp`, y la infusión que conserva la proporción, en `infusedPlant`. Arrastrar una mina o un muro para infundir es `elementDragBlocker`, `elementInfusion`, `elementInfusionTargets` e `infuseWithElement` (antes, solo minas). El bloqueo está en `combat.ts` (`isShield`, `waveReach`, `hopLanding`), con tests en `shield.test.ts` (y el golpe de Creeper sobre un muro, E-06, en `creeper.test.ts`). La `Feature` es `shield`. Un brote en preparación tiene `boss: null` (`isOutbreakReady` en `outbreaks.ts`; `isOutbreakOpen` y `routeStops` lo dejan fuera) y el nombre de su jefe en `outbreak.comingBoss` de `src/i18n/` (`bossName` en `src/ui/outbreakName.ts`). La partida guardada va por la versión 4. Los valores, en `SHIELD` y `COSTS.shield` de `balance.ts`.

T-025: las tropas del brote 2 son enemigos más de `ENEMIES` (`copycat`, `copycatArmored`, `copycatSpitter` y `minstrel`; los Copycat repiten los números del gusano, el acorazado y el escupidor del brote 1). Todo en `combat.ts`, con tests en `troops.test.ts`: la copia es `Enemy.clone` (`leavesClone`, `cloneOf`, evento `cloned`; su vida, su daño, su cuerpo, su alcance y su moneda en `enemyMaxHp`, `enemyDamage`, `enemyHalfLength`, `enemyReach` y `enemyReward`), con el límite por explosión en `explode`. El Minstrel ataca con `attack: 'verse'`: se para como el escupidor (`rangedColumn`, antes `spitColumn`), avisa (`verseWarned`), recita (`sang`) y sus versos (`Verse`, en `MatchState.verses`) cruzan el carril con `waveReach`, que desde T-025 cuenta lo que cruza en (`to`, `from`] para no dar dos veces a lo mismo (`verseHit`, con `blocked` en el escudo que lo para, y `verseGone`). La partida guardada pasa a la versión 5. Los valores, en `ENEMIES.minstrel`, `CLONE` y `VERSE` de `balance.ts`.

T-026: Elk Cloner es un enemigo más de `ENEMIES` (`elkCloner`, con `attack: 'recite'`) y el jefe del brote 2 (`boss` en `OUTBREAKS`). Los jefes se distinguen con `BossKind`, `BOSS_KINDS` e `isBoss` en `combat.ts`: no tienen nivel, si cruzan se pierde y al caer cae todo, sin copias, y se deshacen los versos en vuelo. Su recital va en `Enemy.recital` (`Recital`: reloj de versos, versos hasta el poema y aviso del poema), lo lleva `recite` en `stepCombat`, con los eventos `poemWarned` y `poemRecited`; el aviso, en `poemWarning`. Sus versos y los del poema son `Verse` con quien los recita (`by`) y si son del poema (`poem`), y lo que quita el poema, `poemDamage` y `poemHit` (L-04); el de sus versos, `verseDamage`. Los refuerzos que dejan de salir al caer el jefe, en `stepRound` (`bossFallen`); lo dura que es una ronda, `roundThreat`. Tests en `elkCloner.test.ts`. La partida guardada pasa a la versión 6. Los valores, en `ENEMIES.elkCloner`, `ELK_CLONER` y `ENEMY_LEVELS.tables.high` de `balance.ts`; la simulación con bots, en `src/game/sim/` (`npm run sim`).

T-038: las tropas del brote 3 son enemigos más de `ENEMIES` (`lurker`, `lurkerSpitter`, `lurkerArmored` y `skipper`). Todo en `combat.ts`, con tests en `infiltration.test.ts`: el sigilo es `Enemy.revealMs` (null en los que no se ocultan; 0, oculto), con `sneaks`, `isHidden`, `nearSown` y `stepStealth`, y los eventos `revealed` y `concealed`; `hasTarget` no cuenta a los ocultos. El salto es `Enemy.hop` (`Hop`: descanso o vuelo, y de dónde a dónde), con `hops`, `stepHop`, `hopStop` (dónde cae, con `hopLanding`) y `shieldColumn`, y los eventos `hopped` y `hopLanded`; `isAirborne` cuenta también al Skipper en el aire. La partida guardada pasa a la versión 11. Los valores, en `ENEMIES`, `STEALTH`, `HOP` y `LURKER_HP` de `balance.ts`.

T-041: las tropas reutilizadas están en `src/game/core/variants.ts` (`troopHome`, `troopVariant`, `recruitingOutbreaks`), con tests en `variants.test.ts`: un brote recluta con `recruits` en `OUTBREAKS` y la variante va en `Enemy.variant`, que pone `spawnEnemy` según el brote de la partida (o la que se le pida) y hereda la copia de un Copycat (`cloneOf`). La partida guardada pasa a la versión 12. El brote 4 es `morris` en `OUTBREAKS` (`boss: null`, `startingBalance` 600, `MORRIS_ROUNDS`). El color no es una regla: el tinte de cada brote está en `src/game/view/troopTint.ts` (`VARIANT_TINTS`, propuestas en `TROOP_TINTS`, el píxel en `tintRgb`), con test, y la textura teñida la pinta `variantTexture` de `textures.ts`; la pastilla de la ficha, en `enemyInfo` (tono `recruit`).

T-039: Brain es un enemigo más de `ENEMIES` (`brain`) y el jefe del brote 3 (`boss` en `OUTBREAKS`, `BossKind`). Salta con el `Enemy.hop` del Skipper (`HOP.kinds`) y su propio paso (`hopGait`, con su fase 2 en `isEnraged`); se oculta con el `Enemy.revealMs` de los Lurker (`STEALTH.kinds`), pero con su regla (`stepBrainStealth`): lo descubren el escudo que tiene delante y las explosiones que lo alcanzan (`blastRevealMs`); el evento `revealed` dice que lo descubrió (`cause`). Tests en `brain.test.ts` (las reglas y el guion). Lo dura que es una ronda (`roundThreat`) cuenta la vida de una tropa oculta 2,5 veces (`STEALTH.threat`). La partida guardada no cambia de forma (sigue en la versión 11). Los valores, en `ENEMIES.brain` y `BRAIN` de `balance.ts`; la vista, en `src/game/view/brainArt.ts` y `brainView.ts`.

T-021: los poderes están en `src/game/core/powers.ts` (`PowerId`, `PowerSlot`, `loadoutSlots`, `powersFromParam`, `powerCharges`, `powerBlocker`; recolocar: `relocateSourceBlocker`, `relocateBlocker`, `relocateTargets`, `relocatePlant`; granada: `grenadeBlocker`, `throwGrenade`; muro de hielo: `createIceBlock`, `iceWallCells`, `iceWallBlocker`, `icePushOf`, `iceWallPushes`, `placeIceWall`), con tests en `powers.test.ts`. La partida lleva sus cargas (`MatchState.powers`) y sus granadas (`MatchState.grenades`); el bloque de hielo es lo sembrado de `kind: 'ice'` (`IceBlock`, `iceAt` en `match.ts`). En `combat.ts`, la granada (`Grenade`, `grenadeReaches`, eventos `grenadeLanded` y `grenadeExploded`), el hielo que se derrite (evento `iceMelted`) y el hielo como escudo (`isShield`). La partida guardada pasa a la versión 7. Los valores, en `POWERS`, `GRENADE` e `ICE_WALL` de `balance.ts`.

T-034: los jugadores están en `src/game/profiles.ts` (reglas `addProfile`, `selectProfile`, `removeProfile`, `touchProfile`, `freeNumber` y `decodeProfiles`; `ProfileKeeper` y su instancia `profiles`, con el almacén de cada jugador en `store()` y `storeOf()`), con tests en `profiles.test.ts`; el almacén que nunca falla (`SessionStore`), en `src/game/storage.ts`. `save.ts`, `progress.ts` y `tourProgress.ts` escriben por defecto en el almacén del jugador activo. Lo que la pantalla de jugadores cuenta de cada uno (nombre, lo que se pierde al borrarlo) está en `src/ui/playerCards.ts`, con tests en `playerCards.test.ts`.

T-033: las reglas del nombre (`NAME_MAX_LENGTH`, `NICKNAME`, `limitName`, `cleanName`, `isValidName`, `nameLength`) están en `src/game/playerName.ts`, con tests en `playerName.test.ts`; ponerlo en el perfil, en `renameProfile` y `ProfileKeeper.rename` (`profiles.ts`). Qué secuencia lo pregunta y el apodo al acabarla sin nombre, en `asksName` y `nameAfterStory` de `src/ui/story/stories.ts`. Lo que se ve con el teclado en pantalla abierto, en `keyboardArea` (`src/ui/keyboardArea.ts`, con test).

T-032: quién presenta lo nuevo es un dato del guion (`OutbreakScript.presenter` y `RoundScript.presenter`, tipo `Presenter`) y lo decide `unlockPresenter` en `rounds.ts`; la primera ronda en que se ve al jefe, `bossFirstSeenRound`. Las dos con test (`presenter.test.ts`, `outbreaks.test.ts` y `rounds.test.ts`). Lo demás no son reglas: qué frase dice quien presenta y lo que dice Patty en el Invernadero está en `src/ui/story/speech.ts` (`unlockSpeech`, `pattyGreets`, `nextPattyLine`, con test); la viñeta de Boxer antes de cada jefe (`lore:<brote>`), en `stories.ts` (`loreStory`, `storyScript`, `storyTitle`); el retrato que habla fuera de las viñetas, en `src/ui/story/Portrait.tsx` (`Cameo`, `useSpeech`).

T-031: la historia vista va en el progreso permanente (`Progress.story`, con `hasSeenStory` y `recordStory` en `src/game/progress.ts`; `PROGRESS_VERSION` 2). Las viñetas no son reglas: qué secuencias hay, quién habla y cuándo salen está en `src/ui/story/stories.ts` (`STORIES`, `storiesAt`, `storySteps`, `replayableStories`), el texto letra a letra en `typewriter.ts`, los dos con test en `stories.test.ts`; la voz al hablar, en `voiceCue` de `src/game/audio/cues.ts`. Los personajes (Boxer y Patty) se pintan en `src/game/view/characters/`.
