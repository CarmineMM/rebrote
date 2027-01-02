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
| Sobrecarga | El rasgo del brote 4 (T-042), que vuelve en el 8 con su propio umbral (T-087): una barra que se llena con los enemigos vivos en el césped y, llena, acelera a todos menos al jefe |
| Inmunidad | Lo que un elemento no les deja a los enemigos de un brote (T-088): en el 8, el hielo no los frena. El daño les llega igual. El jugador lee "Inmune"; en inglés, *Immune* |
| Marea; pleamar y bajamar | El ritmo de la pelea de Code Red (T-089). Alta: anda y saca oleadas. Baja: duerme, nadie va acelerado y el hielo frena a todos. El jugador lee "Marea alta" y "Marea baja"; en inglés, *High tide* y *Low tide* |
| Puerta; marcada, abierta | El rasgo del brote 9 (T-093): por ella salen tropas en mitad del césped. Marcada, en la preparación: sembrar en su casilla la aleja. Abierta, en el ataque: ahí no se siembra, y recolocar encima la cierra (las de Nimda, su jefe, se empujan y se cierran dándole a él, T-094). En inglés, *door*; en el código, `doors` y el bloqueo `'door'` |
| Reinicio; cuenta, silueta | El rasgo del brote 10 (T-100): lo que cae durante los ocho segundos que Sasser cuenta deja su silueta en el suelo y, a cero, se levanta con toda la vida, una sola vez. En inglés, *Reboot*; en el código, `reboot` y `Silhouette`. Un enemigo vencido "cae"; el que vuelve "se levanta", nunca "resucita". En la pelea de Sasser, el reinicio se "cancela" (*cancel*) y él queda "aturdido" (*stunned*); en el código, `rebootFight` (T-101) |
| Dormida; azotea | Lo que deja el disparo de Blaster, el jefe del brote 11 (T-110): una disparadora, una ballesta, un Tirachinas o una dionea que no dispara durante 10 s de ataque. Se despierta al fusionarla, infundirla, recolocarla o subirla de nivel. En inglés, *asleep*; en el código, `nap`. Él pelea desde las azoteas, nunca "tejados" (*rooftops*; `roof`), y está "escondido" o "a la vista" |
| Picado; copia | El ataque de Slammer, el jefe del brote 12 (T-123): se lanza desde arriba a una casilla, avisando 0,7 s antes con su sombra. Con un paraguas **rebota** y se queda 5 s en el suelo, mareado; sin él, **aplasta** la planta y deja una copia suya, que también se lanza. Está "arriba", "en picado" o "en el suelo". En inglés, *dive*, *bounces*, *crushes* y *Slammer copy*; en el código, `dive` y `slammerCopy` |
| Volar | Lo que hace Dropper (T-117): cruzar su carril por arriba, siempre fuera del alcance de lo que va por el suelo. No es saltar (Creeper, Brain, Skipper, Melissa): quien salta está arriba un momento y cae. En inglés, *flying*; en el código, `flies` |
| Carga de Dropper | La tuerca que suelta sobre lo que dispara; cae en la casilla 1,2 s después (T-117). No es la carga de un invento. En inglés, *payload*, y en el código también |
| Muro | El escudo sembrado solo (T-024) |
| Arrancar | Quitar del tablero una disparadora o un muro y recuperar la mitad de lo gastado en ella (T-046). En inglés, *Uproot*; en el código, `uproot`. No es recolocar: arrancar la quita y devuelve moneda |
| Invento | Habilidad de un uso que se lanza desde el panel izquierdo: recolocar, granada y muro de hielo (T-021). Los fabrica Patty en su laboratorio. Hasta T-036 se llamaba "poder": en el código sigue siendo `power` |
| Carga | Cada uso de un invento o de un ingenio en una partida (T-021, T-081) |
| Nivel de un invento | Lo que se mejora en el Laboratorio de Patty, del 1 al 10 (T-022) |
| Laboratorio de Patty | Donde se fabrican y mejoran los inventos y se sube el nivel base (el vivero), en el Invernadero (T-036; antes, la tienda y las plantas) |
| Fabricar | Comprar un invento con semillas (T-036; antes, "comprar") |
| Nivel base | Nivel con el que nace toda disparadora sembrada, del 1 al 5 y, con las investigaciones `level10`, `level15` y `level20`, al 10, al 15 y al 20; se mejora en el vivero del Laboratorio de Patty (T-023, T-083, T-106, 0.42.0) |
| Mesa de investigación | Donde Patty y Ada investigan, en el Invernadero; se abre al vencer a Melissa. Investigar se paga una vez, con semillas (algunas, también con engranajes, T-106 y T-107), y vale para todas las partidas (T-083). En inglés, *Research*; en el código, `research` |
| Pasiva | Investigación que no se equipa: investigada, vale en todas las partidas (T-105). Hoy, "Curar al fusionar", "Curar al infundir", de dos niveles, "Monedas de inicio", de diez (T-106), y "Mochila más grande", de dos (T-107). En inglés, *Passive* |
| Impulso; impulsada | Lo que da recolocar desde su nivel 5 a lo que dispara: más cadencia y, en el 10, más daño, durante 60 s de ataque (T-105). En inglés, *Boost*, *boosted*; en el código, `boost` |
| A toda marcha | Poder que se investiga en la mesa de Patty y Ada y se lleva al brote como un invento: durante un rato, todo lo que dispara pega más y dispara más seguido (T-106). En inglés, *Full Throttle*; en el código, `fullThrottle` y `throttle` |
| Artilugio | Lo que fabrica Ada (T-062) de madera, cuerda, muelles y latón, sin un solo chip: no es una planta. Va en la bandeja detrás de las plantas y no se fusiona ni sube de nivel (de momento). El primero, la ballesta (T-064), que tampoco se infunde; el segundo, el Tirachinas (T-111). En inglés, *Contraption*; en el código, `gadget` |
| Ingenio | Especial de un uso de Ada, de madera, cuerda y metal: se fabrica una vez con engranajes en el Taller de Ada (desde que se vence a Melissa), tiene niveles, del 1 al 5 (0.31.0), y se lanza desde el panel izquierdo como un invento, con el que comparte los huecos de lo que se lleva al brote (2 y, con la mochila, hasta 4, T-107) (T-081, IG-03 e IG-04). Hoy, la rueda dentada, los abrojos y la traca, que no se fabrica: se gana (T-120). En inglés, *Device*; en el código, `device` (`DeviceId`, dentro de `PowerId`). No es un artilugio: no se monta en una casilla |
| Rueda dentada | El ingenio que Ada echa a rodar por un carril: lo recorre entero y daña una vez a cada enemigo que cruza (T-081). En inglés, *Cogwheel*; en el código, `gearWheel` |
| Abrojos | El ingenio de estrellas de chapa que se tira en tres casillas de una columna y pincha a quien camina por encima (T-081). En inglés, *Caltrops*; en el código, `caltrops` |
| Traca | El ingenio con forma de farolillo con petardos que se enciende en una casilla, sube, revienta y cae en chispas: da a todo lo que haya en 3 × 3, arriba y abajo (T-120). En inglés, *Firecracker string*; en el código, `firecracker` |
| Espantar | Lo que hace la traca a lo que vuela y sigue vivo: se va por arriba sin soltar más, sin dar monedas ni quitar vidas (TK-02). En el código, `scared` en el evento `flewOff` |
| Tirachinas; horquilla, liana | El artilugio de Ada y de Patty (T-111): lanza una vaina en arco que revienta en una zona de su carril y no alcanza a lo que tiene pegado. Es el único que se infunde y nace en el nivel base. Se hace en la mesa de investigación (T-113). Horquilla y liana son sus dos mejoras. En inglés, *Slingshot*, *fork* y *vine*; en el código, `slingshot` |
| Vaina | Lo que lanza el Tirachinas (T-111): se abre en semillas al caer. Nunca "fruta" ni "piedra". En inglés, *pod*; en el código, `pods` |
| Dionea; antiaérea | La planta de Patty que solo tira a lo que vuela, en su carril y en los dos de al lado (T-118). Se siembra y se arranca como una planta, ni se infunde ni se fusiona, y tiene su propio nivel, del 1 al 10, en el Laboratorio de Patty. El jugador lee "Dionea", en femenino (Carmine, 31 dic 2026; antes, "Pepinillo del diablo" y, unas horas, "Atrapamoscas"); "antiaérea" es la palabra de las tasks y de su ficha. En inglés, *Dionaea*; en el código, `antiair` |
| Espinas | Lo que suelta la dionea al cerrarse (T-118): tres por tiro, que nada para. En inglés, *thorns*; en el código, `jets` |
| Montura; paraguas; cubrir | Una **montura** es lo que Ada pone encima de una pieza que dispara, sin gastar casilla ni elemento (T-119, ADR-0035). La primera es el **paraguas**, que para lo que cae de arriba y se gasta. **Cubrir** es ponérsela, con el gesto de infundir. Va con su pieza y se pierde con ella. En inglés, *mount*, *umbrella* y *cover*; en el código, `mount`, `umbrella` y `cover`. "Montar" sigue siendo poner un artilugio en una casilla |
| Montar | Poner un artilugio en una casilla vacía, como se siembra una planta (T-064, BA-03). En inglés, *Set up*. "Sembrar" sigue siendo para plantas y elementos |
| Desmontar | Quitar un artilugio del tablero y recuperar la mitad de lo que costó: es arrancar con su nombre (T-064, BA-04). En inglés, *Dismantle* |
| Virote | El proyectil de la ballesta: atraviesa la fila de enemigos de su carril (T-064). En inglés, *bolt*. También es una de sus dos mejoras del Taller (T-073) |
| Engranajes | La moneda permanente de los artilugios de Ada (T-073, ADR-0031): se ganan al vencer brotes desde la primera victoria contra Melissa y se gastan en el Taller de Ada. En inglés, *Gears*; en el código, `gears` |
| Taller de Ada | Donde se mejoran los artilugios con engranajes, en el Invernadero junto al Laboratorio de Patty; se abre al vencer a Melissa por primera vez (T-073). En inglés, *Ada's Workshop*; en el código, `workshop` |
| Mejora | Lo que se compra en el Taller para un artilugio: la cuerda (recarga) y el virote (daño) de la ballesta, de 5 pasos cada una (T-073). El jugador la ve en niveles, del 1 (sin mejorar) al 6 ("Cuerda nivel 3", 0.31.6), sin medallita ni premio cada 5 niveles. El botón dice "Mejorar". En inglés, *upgrade*; en el código, `upgrades` |
| Superviviente | La gente del Refugio (T-075, RF-01; "vecinos" se descartó): sin nombre ni cara propia, se cuentan. Los primeros los manda Ada tras "Ada confía". En inglés, *survivor*; en el código, `survivors` |
| Refugio | El sitio del Invernadero donde viven los supervivientes y se les da trabajo (T-075). En inglés, *Refuge*; en el código, `refuge` |
| Sitio | Cuántos supervivientes caben en el Refugio ("3 de 3"); lo amplía Patty con semillas (T-075). En inglés, *room* |
| Oficio, puesto | Cada lugar de trabajo del Refugio (semillero, exploradores, banco del taller y recaderos) y cada hueco de un oficio para un superviviente; los puestos los monta Ada con engranajes (T-075). En inglés, *job* y *spot*; en el código, `trade` y `posts` |
| Semillero, cesto, recoger | El primer oficio: produce semillas por rondas superadas y las guarda en su cesto, de donde se recogen en el Refugio (T-075). En inglés, *seedbed*, *basket* y *collect* |
| Banco del taller, caja | El tercer oficio, con 8 supervivientes: produce engranajes por rondas superadas y los guarda en su caja, de donde se recogen (T-077). En inglés, *workbench* y *box*; en el código, `bench` y `box` |
| Recaderos, regalo | El cuarto oficio, con 11 supervivientes: en la preparación de una ronda, a veces vuelven con monedas y Patty o Ada asoman a dárselas al jugador (T-077). En inglés, *runners*; en el código, `runners` y `RunnerGift` |
| Exploradores | El segundo oficio, con 5 supervivientes: al ganar un brote, quizá encuentran algo y se cobran más semillas (T-076). En inglés, *scouts* |
| Encontrar (a un superviviente) | Lo que pasa a veces al ganar un brote del exterior: alguien se une al Refugio (T-076). Como mucho 2 por brote, contando los encontrados alguna vez. En el código, `finds` |
| De camino | Quien ha llegado y no cabe en el Refugio: espera junto a las camas y entra al hacer sitio (T-075, T-076). En inglés, *on the way*; en el código, `waiting` |
| Enviar a otro refugio, regalo de despedida | Dejar ir a un superviviente, también a uno de camino: se va a echar una mano a otro sitio y deja, a elegir, semillas o engranajes (T-076, MR-01). Nunca "vender" ni "despedir". En inglés, *Send to another shelter* y *farewell gift*; en el código, `sendAway` y `farewell` |
| Casilla fundida, escoria | La casilla que deja Chernobyl al pisarla (T-080, CH-07): lo que hubiera se pierde sin devolver nada y ahí no se siembra ni se monta hasta el final de la partida, salvo que se repare con recolocar (0.31.4). En inglés, *molten tile*; en el código, `slag` y el bloqueo `'molten'` |
| Casilla que brilla | La siguiente del camino de Chernobyl, al rojo antes de que llegue su fila (T-080, CH-04): lo que haya se puede arrancar o recolocar hasta que se funde. En el código, `glowingCell` |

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
| Escudo | Muro: aguanta mucho, no dispara ni explota y para lo que va hacia lo de detrás | Disparadora con escudo: pega como una normal pero un 10 % más despacio, con el doble de vida, y también para lo que va hacia las de detrás |

El escudo no se gasta al sembrarlo solo: es la defensa pura. Llega en dos pasos (T-037): el muro en el brote 2 y la infusión en el brote 3. Ver "Escudo (T-024)".

## Reglas confirmadas

### Regla de los niveles: premio cada 5 (T-035)
Decidida por Carmine el 22 nov 2026. Todo lo que tiene nivel (disparadoras, enemigos, poderes y el nivel base) da premio cada 5 niveles: el 5, el 10, el 15, el 20 y los que vengan si algún día el tope pasa del 20. Lo que da cada premio es de cada cosa (abajo, en la suya). Nunca se escribe la lista de niveles a mano: la regla está en `LEVEL_MILESTONES` de `balance.ts` y en `src/game/core/levels.ts` (`isMilestone`, `milestonesReached`, `compoundGrowth`).
- **Crecimiento compuesto:** el daño y la vida de plantas y enemigos crecen sobre lo que tenían en el nivel anterior, no sobre el nivel 1. En los enemigos, cada nivel vale dos pasos de su curva desde 0.31.5 (`mecanicas/enemigos.md`), y el premio va cada 5 pasos.

### Moneda
- Hay una sola moneda. Sembrar, infundir y subir de nivel compiten por ella.
- Se gana por enemigo eliminado y por goteo pasivo. No hay planta generadora en el brote 1 (D-01, cerrada el 19 nov 2026). Arrancar (T-046) devuelve la mitad de lo gastado en lo arrancado.
- **El goteo solo corre durante el ataque (T-010, A-02):** 25 por cada 10 s de ataque. En la preparación no se gana moneda esperando: su reloj se para y en el siguiente ataque sigue donde iba.
- **Cuánto da cada enemigo (T-009, P-03):** gusano 15, escupidor 20 y acorazado 25, sea cual sea su nivel. Los jefes (Creeper, Elk Cloner, Brain, Morris, Michelangelo, Melissa, Chernobyl, Code Red, Nimda, Sasser, Blaster y Slammer) no dan moneda: al caer se gana la partida. La estatua dormida de Michelangelo (T-056, MI-03) y el escudo de Melissa (T-065, ML-05), al vaciarse en la ronda final, sueltan 25 monedas como un enemigo al caer (con la misma regla de cobrarse sola o quedarse en el suelo); en las rondas de antes la tumba (T-061): acaba la ronda y paga, cobrado solo, lo que faltaba por salir con un 30 % más (`mecanicas/jefes.md`). Las tropas del brote 2 (T-025) dan lo mismo que su pareja del brote 1 (Copycat 15, Copycat escupidor 20 y Copycat acorazado 25), el Minstrel 25 y la copia de un Copycat 5. Las del brote 3 (T-038), también: Lurker 15, Lurker escupidor 20 y Lurker acorazado 25; el Skipper, 20. El Brick del brote 7 (T-079), 40. Las de la ciudad (T-098), lo mismo que su pareja (Capper 15, Sprayer 20 y Lid 25); Spotter (T-108), 25. Dropper (T-117), 25 si se la derriba; si se va, nada. Una copia de Slammer (T-123), 5. Una tropa que vuelve en otro brote (T-041) da lo mismo que en el suyo.
- Al eliminar un enemigo, el 90 % de las veces la moneda se cobra sola. El otro 10 % el enemigo la suelta en el suelo y solo se cobra si el jugador le hace clic; recogida así vale un 15 % más, redondeado hacia arriba (25 pasa a 29, 15 a 18).
- La moneda soltada que no se recoge se pierde al cabo de unos segundos.
- La moneda siempre es entera: nunca hay decimales en el saldo.

### Combate
- La disparadora dispara solo a enemigos de su carril que están por delante de ella y ya pisan el césped. A los que ya la pasaron no les dispara.
- Las balas no persiguen a nadie: dan al primer enemigo de su carril que encuentran. Si su objetivo muere antes, siguen hasta el siguiente. Desaparecen al impactar o al salir del tablero.
- El gusano avanza a velocidad constante. Al tocar una planta se para y la muerde a intervalos hasta destruirla; luego sigue.
- Cada enemigo que cruza el borde izquierdo resta una vida y desaparece. Sin vidas se pierde la partida (D-07 sigue abierta: de momento hay 3 vidas, como PROVISIONAL en `LIVES` de `balance.ts`).

## Dónde está el resto

Desde T-059 las reglas están partidas por tema en `mecanicas/`. Toda task lee este archivo y, además, el de su tema:

| Tema | Archivo |
|---|---|
| Brotes (T-018), rondas (T-007, T-008, T-009), puertas en el césped (T-093) y el reinicio (T-100) | `mecanicas/brotes-y-rondas.md` |
| Enemigos, tropas de los brotes 2 y 3, tropas reutilizadas, nivel y fuerza de los enemigos, sobrecarga, inmunidad | `mecanicas/enemigos.md` |
| Jefes: Creeper, Elk Cloner, Brain, Morris, Michelangelo, Melissa, Chernobyl (la casilla fundida), Code Red (la marea), Nimda (sus cinco puertas), Sasser (cuenta, reinicia y se le cancela), Blaster (dispara desde las azoteas y duerme) y Slammer (se lanza en picado y un paraguas lo tumba); las reglas de los que avanzan por el tablero (T-061) y de los que esperan en él (T-065) | `mecanicas/jefes.md` |
| Infundir, escudo, inventos, fuego, hielo, fusionar, arrancar, nivel, la dionea (T-118) y ficha de información | `mecanicas/plantas.md` |
| Artilugios de Ada: la ballesta (T-064) y sus mejoras (T-073), y el Tirachinas (T-111); los ingenios de Ada, la rueda dentada y los abrojos (T-081) y la traca (T-120), el paraguas (T-119) | `mecanicas/artilugios.md` |
| Menú de inicio y partida guardada, Invernadero y ruta, progreso permanente, semillas, engranajes, Laboratorio de Patty, Taller de Ada, Refugio (T-075), mesa de investigación (T-083), nivel base, jugadores, tours, viñetas y nombre del jugador | `mecanicas/interfaz-y-progreso.md` |
| Reglas ya implementadas (cómo quedó cada una, task a task) | `mecanicas/historial.md` |

## Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| D-07 | ¿Cómo se pierde? | a) Un enemigo cruza y pierdes. b) Vidas | b con 3 vidas: perdona un error mientras se aprende | Carmine |
| D-08 | Nombre del juego | "Rebrote" es de trabajo | Decidir antes de publicarlo | Carmine |

Los valores recomendados ya están como PROVISIONAL en `src/game/config/balance.ts`.
