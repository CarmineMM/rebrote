# Mecánicas: plantas e inventos

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Infundir, escudo, inventos, fuego, hielo, fusionar, arrancar, nivel, la dionea y ficha de información.

### Infundir
- Desde la ronda 5 (T-009). El escudo, desde la ronda 2 del brote 2 (T-024).
- Solo sobre una disparadora ya sembrada y sin elemento.
- Una planta tiene como máximo un elemento. No hay fuego y hielo a la vez, ni mezclas con el escudo (T-024).
- Infundir una planta de N cañones cuesta N elementos.
- **Interfaz (D-04, cerrada el 19 nov 2026 con la recomendación):** un solo arrastre. Al pasar la carta de elemento sobre una disparadora, su precio cambia a "×3 = 225". Si no alcanza la moneda, se pone en rojo y soltar ahí no infunde: suelta la carta (T-045). Vale igual con clic en la carta y clic en la planta.
- Infundir no cambia el nivel ni la recarga de la planta. El fuego y el hielo tampoco cambian la vida; el escudo la dobla y conserva la proporción que tenía: una a media vida queda a media vida (T-024).
- **Con una mina sembrada (T-009, P-12):** una mina que aún espera (no cuenta) se puede arrastrar sobre una disparadora sin elemento para infundirla con su elemento. La mina deja su casilla y cuenta como un elemento: en una de N cañones se pagan los N − 1 que faltan ("Infundir: mina + ×2 = 150"); en una de un cañón es gratis. Si la mina se arma mientras se arrastra, vuelve a su casilla.
- **Con un muro (T-024):** igual que con una mina: el muro deja su casilla y cuenta como un escudo ("Infundir: muro + ×2 = 300"). Se puede arrastrar aunque esté mordido; la vida que le faltaba no pasa a la planta, que se infunde como con la carta.
- **Cura con la pasiva (T-105):** investigada "Curar al infundir" en la mesa de Patty y Ada, la planta gana al infundirla, de cualquiera de las tres formas, el 50 % (nivel 1) o el 100 % (nivel 2) de su vida entera ya infundida, sin pasarse. Sin investigar, no cura.

### Escudo (T-024)
Decisiones E-01 a E-06 cerradas el 21 nov 2026 (E-01 a E-04 y E-06 con la recomendación; E-05, con los valores de Carmine). Los valores están como PROVISIONAL en `SHIELD` y `COSTS.shield` de `balance.ts`.
- **Cuándo (en dos pasos desde T-037, ES-01 a ES-04 cerradas el 22 nov 2026):**
  - **El muro**, en la ronda 2 del brote 2 (el de Elk Cloner), con su aviso y su tour (sembrar el muro y lo que para). Lo presenta Patty ("¡He creado algo nuevo!") y lo enseña Boxer. Hasta T-037 llegaba junto a la infusión.
  - **La infusión**, en la ronda 2 del brote 3 (el de Brain), con su aviso y su tour (la carta sobre una disparadora y, sin exigirlo, llevarle un muro sembrado). Patty no crea nada: "He reforzado el escudo: ahora aguanta sobre una disparadora" (ES-01, `unlock.featureLines`). Desde la ronda 1 del brote 3 el muro ya está, como todo lo de los brotes anteriores.
  - **Antes de poder infundirlo (ES-02, b):** la carta sobre una disparadora se resalta en rojo con el motivo y su precio no sale multiplicado; el muro se levanta igual y, sobre una disparadora, también sale en rojo. En el brote 2 dice "Infundir: aún no"; en la ronda 1 del brote 3, "Infundir: desde la ronda 2". La ficha del muro y la ayuda de la carta solo hablan de infundir cuando ya se puede.
  - **Hacia atrás (ES-03):** rejugar el brote 2 con el 3 vencido trae la infusión desde la ronda 1 (ver "Brotes (T-018)"). En el brote 1 la carta solo sale si el brote 2 está vencido.
  - **Partidas guardadas de antes:** las de la versión 9 se descartan (`SAVE_VERSION` 10), también las del brote 2 con una disparadora con escudo. Sin migración (ADR-0014).
- **Precio:** 150 por escudo, al sembrar el muro o por cada cañón al infundir (E-04, como fuego y hielo).
- **Muro (escudo sembrado solo):** 1200 de vida, cuatro veces la de una disparadora (E-05), más lo investigado (T-128). No dispara ni explota; los enemigos lo muerden hasta romperlo. Se ve su desgaste: pierde placas de corteza con dos tercios de su vida y con un tercio, y tira a gastado.
- **Disparadora con escudo (infundida):** dispara como una normal (mismo daño y semilla) y tiene el doble de su vida normal, con sus cañones: 600, 1200 o 1800 (E-05). Para compensar esa vida, tarda un 10 % más entre disparos que una normal con sus mismos cañones y nivel (T-069, Carmine, 16 dic 2026; `SHIELD.fireIntervalMultiplier`): 1,54 s en vez de 1,4 s en nivel 1. Dos con escudo se fusionan como cualquier variante igual y suman su vida (E-03).
- **Bloqueo:** el muro y la disparadora con escudo (E-02) paran lo que va por su carril hacia lo de detrás: ningún disparo enemigo ni salto pasa por encima. El disparo que paran les quita vida (E-01).
  - Hoy el escupitajo ya da a lo primero que encuentra: con el escudo no cambia, solo tarda más en romperlo.
  - Los ataques que cruzan el carril por encima de las plantas (los versos de Elk Cloner y del Minstrel, T-025 y T-026) alcanzan todo lo que no es escudo, de delante atrás, hasta el primer escudo, que lo recibe; lo de detrás no recibe nada (`waveReach`).
  - Una unidad que salta por su carril (ninguna todavía) cae delante del primer escudo que encuentre, a su alcance para morderlo (`hopLanding`).
  - **Creeper al rejugar el brote 1 (E-06, a):** si cae sobre un escudo, lo golpea como a cualquier planta. Desde T-037 puede pasar: al rejugar el brote 1 con el brote 2 vencido hay escudo (ES-03).
- **No hay mezclas:** una disparadora con fuego o hielo no admite escudo, y una con escudo no admite fuego ni hielo ("Ya tiene escudo").
- **Ficha:** la del muro dice que no ataca, que para lo de detrás, si está agrietado o a punto de romperse y, cuando ya se puede infundir el escudo (T-037), que se puede llevar a una disparadora; la de la disparadora con escudo, que para lo de detrás.

### Inventos (T-021; antes "poderes")
Decisiones O-01 a O-11 cerradas el 22 nov 2026 (O-04 a O-06 cambiadas por Carmine: granada en vez de meteorito, muro de hielo de tres casillas que bloquea el paso, y a los jefes igual que a todos). Cómo se hace: ADR-0020. Los valores están como PROVISIONAL en `POWERS`, `GRENADE` e `ICE_WALL` de `balance.ts`.
- **Qué son:** habilidades de un uso que se lanzan desde un panel a la izquierda. Se compran una vez en la tienda (T-022) y cada uno trae **1 carga por partida** en el nivel 1 (O-01, b) y más con su nivel: la granada y el muro de hielo, una más cada 3 niveles (0.30.12, decidido por Carmine el 18 dic 2026: 2 en el 3, 3 en el 6, 4 en el 9 y así con los que vengan); recolocar, una más por nivel, 10 en el 10 (0.30.15). Se llevan **2** a una partida (O-02), elegidos antes de empezar el brote (ver "Tienda (T-022)"). Desde T-081 los 2 huecos se reparten entre inventos e ingenios de Ada (la rueda dentada y los abrojos, IG-04), que van en el mismo panel y se lanzan igual: sus reglas en `artilugios.md` ("Los ingenios de Ada"). Sin ninguno comprado, la partida no tiene panel. Hasta T-022, cada partida traía los tres (O-08). En desarrollo, `?poderes=` en la dirección elige otros con su nivel (`?poderes=granada,muro:10`) o ninguno (`?poderes=`).
- **Nivel (T-022):** cada poder se mejora en la tienda del nivel 1 al 10. Lo de abajo es el nivel 1; lo que suma cada nivel está en "Tienda (T-022)". El botón del panel enseña su nivel desde el 2.
- **Cada uso gasta exactamente una carga**, alcance o no a alguien. Las cargas van con la partida guardada.
- **Cuándo (O-07):** recolocar, también en la preparación; la granada y el muro, solo en el ataque. En la preparación se ven en espera, con un relojito.
- **Cómo se lanzan:** como una carta. Se toca el poder y luego el tablero, o se arrastra desde el panel. Volver a tocarlo, Esc, clic derecho o tocar fuera del tablero lo sueltan sin gastarlo. Tomar una carta lo suelta, y con un poder elegido no se arrastra ni se selecciona ninguna planta.
- **Recolocar (O-03):** lleva una disparadora o un artilugio a una casilla vacía, con su nivel, elemento, cañones y recarga, y con la vida llena (0.30.15, decidido por Carmine el 18 dic 2026; antes llegaba con la que tenía y solo se curaba con nivel). Se toca la planta (o se arrastra) y luego la casilla vacía; tocar otra vez la planta la deja en su sitio y tocar otra disparadora cambia de planta. Lo que la mordía sigue avanzando. Solo disparadoras y artilugios: minas, muros y hielo no se mueven. También se puede llevar a una casilla que bloqueó un jefe, como las fundidas de Chernobyl: la repara (0.31.4, regla en `jefes.md`). Sobre una puerta abierta del brote 9, la cierra (T-093, `brotes-y-rondas.md`); sobre una de las de Nimda en su pelea, la empuja (T-094).
  - **El impulso (T-105, decidido por Carmine el 24 dic 2026):** desde el nivel 5 del invento, lo recolocado que dispara (disparadora o ballesta) recarga un 40 % más seguido; en el 10, además, hace un 80 % más de daño, también con la quemadura del fuego. Dura 60 s que solo corren en el ataque: recolocar en la preparación no gasta nada, y lo que sobra al acabar una ronda sigue en la siguiente (IP-03). Recolocar otra vez lo empieza de nuevo, no se suma; al fusionar sigue el que más dure. Va en la partida guardada. Lo impulsado lleva un aro en el suelo que se vacía (dorado con cadencia, naranja si también da daño) y su ficha dice cuánto y cuánto le queda.
- **Granada (O-04):** del tamaño de una mina de fuego, con su mecha. Alguien la lanza desde detrás de las plantas: vuela en curva (0,9 s), cae en el centro de la casilla elegida y explota a los 2 s. Puede caer junto a una planta: no ocupa la casilla. Es invulnerable: los enemigos no la atacan ni se paran. Daña a todos los enemigos a 1,9 casillas o menos (la mina, 1,5; con nivel, 2,5 desde el 5 y 3 en el 10, 0.30.14, decidido por Carmine el 18 dic 2026; antes, 1,8, 2,1 y 2,4), en cualquier carril, con 600 de daño en el nivel 1 (0.30.19, decidido por Carmine el 19 dic 2026; 400 desde 0.30.7 y, antes, los 200 de la mina de fuego). No daña plantas. A Creeper en el aire no le alcanza, como a las minas. De los Copycat que tumba, solo dejan copia los dos primeros, como con la mina.
- **Muro de hielo (O-05, O-09 a O-11):** tres bloques de hielo en una columna: la casilla elegida y las de arriba y abajo; en el carril de arriba o el de abajo se mete dentro del tablero. Con nivel, 4 desde el 5 (uno más arriba que abajo) y 5 en el 10. No se pone si alguna de sus casillas está ocupada (lo dice en rojo: "Hay algo en medio").
  - **Cada bloque es un muro:** tiene la vida propia (700 en el nivel 1 desde 0.30.11 y 400 antes; hasta 0.30.6, la de una disparadora de nivel 1, 300) por su cuenta, los enemigos se paran a morderlo y le escupen, y para lo que va hacia lo de detrás como el escudo: versos, escupitajos y saltos. El poema entero no lo rompe si está entero (L-04).
  - **Se derrite a los 45 s** (0.30.19, decidido por Carmine el 19 dic 2026; antes, 35 s), a los 60 s desde el nivel 5 y a los 120 s en el 10 (0.30.13, decidido por Carmine el 18 dic 2026; antes, 30 s en todos), también si llega a la preparación. En sus últimos 3 s gotea, encoge y parpadea.
  - **Un enemigo dentro de una de sus casillas** (su centro cae en ella) sale con el cuerpo entero por el lado más cercano: hacia atrás si no pasó la mitad (y se para a morder el hielo) o hacia delante si la pasó (y sigue su camino), salvo que justo detrás del muro, en su carril, haya una disparadora: entonces también hacia atrás, para no soltarlo encima de ella (pedido por Carmine el 23 nov 2026). Una mina o un muro detrás no cuentan. Uno en el aire (Creeper saltando) no se mueve.
  - No se arrastra ni se infunde. Tiene ficha: no ataca, para lo de detrás y cuándo se derrite.
- **A toda marcha (T-106, decidida por Carmine el 25 dic 2026):** se investiga en la mesa de Patty y Ada en vez de fabricarse (precios en `interfaz-y-progreso.md`) y se lleva como un invento, en uno de los huecos. Trae 1 carga por partida en todos sus niveles y solo se usa en el ataque. Durante un rato, todo lo que dispara (disparadoras y ballestas, también lo que se siembra o se monta mientras dura) pega más, con la quemadura del fuego incluida, y dispara más seguido.
  - **No apunta a una casilla:** se toca el poder y luego el tablero, donde sea; al apuntar se marcan todas las que disparan. Sin ninguna, dice "No hay nada que dispare" y no gasta la carga.
  - **Su tiempo solo corre en el ataque,** como el impulso: lo que sobra al acabar una ronda sigue en la siguiente. Va en la partida guardada. Se suma al impulso de Recolocar (los porcentajes, no uno sobre otro). Granadas, minas, muros e ingenios no cambian.
  - **Se ve** en un aura a los pies de cada una, más vistosa con cada nivel, y en la cuenta atrás de su botón; la ficha dice cuánto da y cuánto queda.

  | Nivel de A toda marcha | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Ataque | +70 % | +140 % | +210 % | +280 % | +350 % |
  | Cadencia | +20 % | +40 % | +60 % | +80 % | +100 % |
  | Dura (segundos de ataque) | 20 | 35 | 50 | 65 | 80 |
- **Jefes (O-06):** igual que a todos: el muro es solo un muro y la granada, solo una explosión.
- **Tours:** uno por poder. Salen en la primera preparación en que se lleva el poder y la ronda no trae otro tour por ver: con los poderes de prueba, un jugador nuevo los ve en la ronda 5 del brote 1 (la 7 hasta T-082); en el brote 2, en la 1. Recolocar se prueba de verdad; la granada y el muro se enseñan con su dibujo y "Siguiente", porque en la preparación no se pueden usar.
- Las rondas se equilibran sin contar con los poderes.

### Fuego (T-004)
- **Mina (fuego sembrado solo):** ocupa su casilla y tiene vida propia (100, y hasta 1100 con "Plantas más resistentes"); los gusanos se paran a morderla como a una planta.
  - Cuando un enemigo entra en su radio de detección, cuenta 2 s y explota. El conteo sigue aunque el enemigo salga del radio o muera.
  - Al explotar daña a todos los enemigos dentro del radio de explosión, también en los carriles de al lado, y deja la casilla libre.
  - Si la destruyen antes de terminar el conteo, no explota.
  - Cada mina lleva su propio conteo.
  - Los radios se miden en casillas, del centro de la mina al centro del enemigo.
- **Disparadora de fuego (infundida):** cada semilla hace su daño de impacto y deja una quemadura que quita vida durante un tiempo.
  - **Pega más y aguanta menos (T-069, Carmine, 14 dic 2026):** un 10 % más de daño de impacto y un 10 % menos de vida que una disparadora normal con sus mismos cañones y nivel (`FIRE.damageMultiplier` y `FIRE.hpMultiplier`). La quemadura no lleva ese 10 %. Al infundirla, la vida que le faltaba se conserva en proporción, como con el escudo.
  - **Se acumula por impacto (T-084, Carmine, 16 dic 2026):** cada semilla que le da suma un tercio de la quemadura entera (`FIRE.burnStacks`), venga de una planta o de varias. Cuentan los impactos, no los cañones: una de 1 cañón llega a la entera en 3 disparos, dos plantas en 2 y una de 3 cañones en uno, pero ninguna pasa de ahí. Una quemadura más fuerte que la que trae no baja. Cada impacto reinicia la duración.
  - La quemadura entera crece con el nivel de la planta (`levelBonus`), no con sus cañones: la de nivel 1 quema 9 por segundo (`FIRE.burnDps`; 8 hasta 0.30.21), la de nivel 5, 34 y la de nivel 10, 214.
  - Un enemigo que muere quemado da su moneda como cualquier otro.
- Los valores están como PROVISIONAL en `MINE` y `FIRE` de `balance.ts`.

### Hielo (T-005)
- **Mina de hielo (hielo sembrado solo):** la misma mina que la de fuego (vida propia, radio de detección, conteo de 2 s, explosión en área y casilla libre). Al explotar no hace daño: frena a todos los enemigos del radio de explosión.
  - **Cuánto (D-06, cerrada el 19 nov 2026 con la recomendación):** un 70 % más lentos durante 4 s.
- **Disparadora de hielo (infundida):** cada semilla hace su daño de impacto y frena al enemigo que toca, menos que la mina.
  - **Pega menos y aguanta más (T-069, Carmine, 14 dic 2026):** un 10 % menos de daño de impacto y un 10 % más de vida que una disparadora normal con sus mismos cañones y nivel (`ICE.damageMultiplier` y `ICE.hpMultiplier`). Lo que frena no cambia. Al infundirla, la vida que le faltaba se conserva en proporción.
  - **Se acumula por impacto (T-084, Carmine, 16 dic 2026):** cada semilla que le da frena un 10 % más, hasta el 30 % (`ICE.bulletSlow`, `ICE.bulletSlowStacks`), venga de una planta o de varias. Cuentan los impactos, no los cañones: dos de 1 cañón, o una de 2, lo frenan un 20 % con un disparo; una de 3, el 30 %. Así poner más hielo frena antes, nunca más. El nivel tampoco cambia lo que frena.
  - Dura más que la recarga de la planta, así que un enemigo al que le dispara sin parar va frenado todo el rato.
- **Un enemigo frenado** avanza y muerde más despacio, en la misma proporción.
- **Nunca baja:** si lo que ya frena es más fuerte que lo que trae lo que llega, sigue como estaba: una semilla no acorta ni alarga lo que frena una mina. Si no, sube (la mina, de golpe; la semilla, su tercio) y la duración empieza entera.
- Un enemigo puede ir quemado y frenado a la vez: los dos efectos conviven.
- **En el brote 8 no frena a nadie (T-088):** sus enemigos son inmunes. La semilla sigue haciendo su daño y la mina estalla sin efecto; el muro de hielo para como siempre. Regla en `enemigos.md` ("Inmunidad a efectos").
- Los valores están como PROVISIONAL en `ICE` de `balance.ts`.

### Fusionar
- Se hace arrastrando una disparadora sobre otra. La arrastrada deja su casilla y la de destino se queda con el resultado. No cuesta moneda.
- Solo entre la misma variante: normal con normal, fuego con fuego, hielo con hielo, escudo con escudo (T-024, E-03).
- Máximo 3 cañones. Combinaciones válidas: 1+1 y 2+1.
- La planta resultante queda con el nivel más bajo de las dos. Si los niveles son distintos, se avisa antes de soltar ("Quedará en nivel 7").
- Qué gana el jugador: ahorra casillas y obtiene más ataque que la suma de las partes.
- **Cuánto (D-02, cerrada el 19 nov 2026):** cada disparo de una fusionada hace 2,2 veces el daño de una de un cañón si tiene 2 cañones y 3,5 veces si tiene 3. Dispara una bala por cañón, a la vez, y ese daño se reparte entre ellas. Su vida máxima es la suma de las partes (2 y 3 veces la de una disparadora), también con lo investigado (T-128): 200, 400 o 600 más por nivel, según sus cañones. Los valores se ajustan jugando.
- **Más vida investigada (T-128, Carmine, 29 dic 2026):** la pasiva "Plantas más resistentes" da 200 de vida más por nivel, hasta 1000, a todo lo que se siembra: disparadoras, muros y las dos minas. Es vida de más, tal cual: ni el elemento, ni el escudo ni el nivel la multiplican, y se conserva al infundir y al subir de nivel. Una fusionada lleva la de cada una de sus partes, así que fusionar no quita vida. El muro de hielo es un invento y no la recibe. Regla en `src/game/core/sownHp.ts`.
- **Plantas dañadas:** la vida al fusionar es la suma de la vida actual de las dos. Con la pasiva "Curar al fusionar" (T-105), además, el 50 % (nivel 1) o el 100 % (nivel 2) de la vida entera de la fusionada, sin pasarse.
- La fusionada conserva el ritmo de disparo de la planta de destino, que no se mueve de su casilla.
- No se puede deshacer una fusión ni mover una planta a una casilla vacía (eso lo hace el invento de recolocar). Arrancar una fusionada (T-046) la quita entera.

### Arrancar (T-046)
Decisiones AR-01 a AR-10 cerradas por Carmine el 23 nov 2026, todas con la recomendación. Reglas en `src/game/core/sownActions.ts` (`uprootRefund`, `uprootSown`), con test.
- **Qué es:** quitar del tablero una disparadora (con o sin elemento) o un muro y recuperar la mitad de lo gastado en ella. Sirve para corregir una planta mal colocada, cambiar de elemento o abrir hueco para un escudo. Las minas no se arrancan: se gastan solas o se arrastran para infundir. El muro de hielo del invento tampoco (AR-04).
- **Lo gastado (AR-02):** cada disparadora lleva la cuenta de lo gastado en ella (`Plant.spent`): sembrarla, cada nivel que se le subió y cada infusión (con la carta o arrastrando una mina o un muro: lo arrastrado costó un elemento al sembrarlo y se pagan los que faltan, así que cuenta lo mismo). Al fusionar, la fusionada lleva lo de las dos, aunque se quede con el nivel más bajo. Recolocarla no lo cambia. El nivel base (T-023) es gratis y no cuenta. Un muro siempre costó lo mismo (150).
- **Cuánto devuelve (AR-03, AR-06):** la mitad (`UPROOT.refund` en `balance.ts`), redondeada hacia abajo: siempre entero y nunca más de la mitad. Esté como esté de vida. Ejemplos: disparadora recién sembrada, 50; de fuego, 87; muro, 75; una de nivel base 5 recién sembrada, 50.
- **Cuándo (AR-05):** siempre que se pueda tocar el tablero, también en el ataque. Los enemigos que la mordían siguen andando, como cuando muere. La casilla queda libre para sembrar en el acto. Sembrar y arrancar nunca da moneda: se pierde la mitad.
- **Gesto (AR-07, AR-08):** tocar la disparadora abre su panel de nivel con el botón "Arrancar" y lo que devuelve ("+50"). El primer toque pregunta ("¿Arrancar? +50", el botón se enciende en naranja) y el segundo arranca; un segundo toque en menos de 0,35 s no cuenta (un doble toque sin querer no arranca) y, sin confirmar en 4 s, vuelve a preguntar. Tocar fuera, otra planta, arrastrar o que la planta muera cierra el panel sin cobrar nada. Tocar un muro abre un panel pequeño solo con "Arrancar".
- **Desde la ronda 4 del brote 3** (`uproot` en `OUTBREAKS`). La presenta Patty (AR-09: "Ya puedes arrancar una planta: te devuelvo la mitad de lo que costó.") y la enseña Boxer en su tour. Antes, el panel no trae el botón y los muros no abren nada.
- **Hacia atrás (regla 15, AR-10):** con el brote 3 vencido se puede arrancar en los brotes 1 y 2 desde su ronda 1. Antes de la ronda que deja subir de nivel (la 1 del brote 2 desde T-067; en el brote 1, todo el brote si no se trae de un brote 2 vencido), tocar la planta abre el panel solo con "Arrancar". En el brote 4 llega aprendido.
- **Cómo se ve:** la planta se agarra a la tierra, sale de un tirón entre terrones y hojas y se va girando; el muro se resiste un momento y sale igual, más pesado. La moneda salta de la casilla al marcador con su "+50" y suena un tirón de tierra con monedas.

### Nivel (T-003)
- **Tope por ronda (T-009, P-01; T-010, A-05; T-035):** 5 desde la ronda 2 del brote 1 (hasta T-010 subía a 10 en la 7) y en todo el brote 2 (hasta T-035 subía a 10 en su ronda 1, L-08). **Sigue en 5 también en el brote 5** hasta que Carmine diga el nuevo máximo (9 dic 2026). En T-035 (22 nov 2026) se decidió subirlo a 10 en el brote 5, contado por Patty; se dejó en suspenso al construir el brote en T-053. En el tope, el panel dice "Máximo" y, si el tope fuera a subir en otra ronda, en cuál ("Tope 5: sube en la ronda 7"). El tope absoluto del juego es 20 (`LIMITS.maxLevel`), por encima del de cualquier ronda del brote 1. El brote siguiente empieza con el último tope del anterior hasta que una de sus rondas ponga otro (T-018, B-01).
- **Por partida (D-03, cerrada el 19 nov 2026 con la recomendación):** los niveles se pierden al acabar la partida. Lo que sí se guarda es la partida en curso, para seguirla otro día (T-011, ver "Menú de inicio y partida guardada"). De una partida a otra solo pasa el progreso permanente (T-017); de él, lo que toca al nivel es el nivel base con el que nacen las disparadoras (T-023).
- Se sube seleccionando la disparadora con un clic (sin arrastrarla) y pulsando "Subir" en su panel. Se cobra en el acto.
- **Cuánto mejora (T-035, decidido por Carmine el 22 nov 2026):** el daño crece en compuesto, un 28 % sobre el del nivel anterior en cada nivel (0.30.21, decidido por Carmine el 19 dic 2026; antes, un 15 % y, hasta 0.30.8, un 12,5 %). La cadencia suma un 3 % sobre la de nivel 1 en cada nivel (como desde el 19 nov 2026). La vida solo crece en los niveles con premio. El daño es el del disparo entero: en una fusionada se multiplica con el de los cañones, y la quemadura de una de fuego crece igual.
- **Premio cada 5 niveles (T-027; T-035):** en el 5 el daño crece un 80 % en vez del 28 %, y en el 10 y los que vengan, un 135 % (0.30.21; antes, un 45 % y un 75 %), y la vida un 25 % (compuesto: sobre la que tenía); la cadencia suma 1,5 veces lo de un nivel normal (+4,5 %), y el doble (+6 %) en los que son dos premios a la vez (el 10 y el 20). Lo ganado se queda. Son los niveles en los que la medallita cambia de color, y a sus pies le brota un jardincito que crece con cada premio.

  | Nivel | 2 | 4 | 5 | 6 | 9 | 10 | 15 | 20 |
  |---|---|---|---|---|---|---|---|---|
  | Daño sobre el nivel 1 (T-027) | +10 % | +30 % | +45 % | +55 % | +85 % | +105 % | +160 % | +220 % |
  | Daño sobre el nivel 1 (T-035) | +12,5 % | +42,4 % | +70,9 % | +92,2 % | +173,7 % | +228,4 % | +531,3 % | +1113,4 % |
  | Daño sobre el nivel 1 (0.30.8) | +15 % | +52,1 % | +120,5 % | +153,6 % | +285,7 % | +575 % | +1966 % | +6223,4 % |
  | Daño sobre el nivel 1 (0.30.21) | +28 % | +109,7 % | +277,5 % | +383,2 % | +913,3 % | +2281,3 % | +14921,7 % | +94660,1 % |
  | Vida (T-035, un cañón) | 300 | 300 | 375 | 375 | 375 | 469 | 586 | 732 |
  | Cadencia sobre el nivel 1 | +3 % | +9 % | +13,5 % | +16,5 % | +25,5 % | +31,5 % | +48 % | +66 % |

  **En la simulación** (0.30.21, 19 dic 2026, 10 partidas por caso, antes y después): sin nivel base casi nada cambia, salvo Morris con muros, de 0 a 10 de 10. Con nivel base 3 se gana mucho más: Elk Cloner con 2 cañones, de 0 a 10; Brain con 2 cañones, de 0 a 8; Morris con área, de 3 a 10; Melissa, de 7 a 10; Michelangelo y Chernobyl siguen en 0. Dos guardianes de dificultad de `npm run sim` dejan de cumplirse (Brain con 2 cañones pedía nivel base 5; Morris no se ganaba solo con muros).

  El panel de nivel avisa en dorado cuando el siguiente nivel da premio ("¡Premio en el nivel 5!") y subir a él suena distinto. En el brote 1 el tope es 5, así que solo se llega al primer premio.
  - Lo que frena una de hielo no cambia con el nivel: depende de sus cañones.
  - Subir no recarga. Tampoco cura, pero al llegar a un nivel con premio su vida máxima crece y la planta conserva la proporción de vida que tenía (a media vida sigue a media vida), como al infundir un escudo.
- **Cuánto cuesta (D-05, cerrada el 19 nov 2026):** creciente. De nivel 1 a 2 cuesta 75 y cada nivel siguiente 25 más (75, 100, 125… hasta 525 de 19 a 20). Se paga por cañón, como al infundir: una de 3 cañones paga el triple, y el panel lo muestra como "×3 = 225".
- No se puede subir sin saldo suficiente ni pasar del tope de la ronda; en el tope el botón dice "Máximo".
- **Medallita:** sin cambio visual grande en la planta, solo una medallita con el número en la nuca. Cambia de color cada 5 niveles: bronce, plata (desde el 5), oro (10), rubí (15) y cristal irisado en el 20. Las de nivel 1 no llevan. Se ve también en las fusionadas y no tapa los puntos del tallo. Con nivel base comprado (T-023), lleva prendido el brote del Invernadero.
- Al fusionar, la planta se queda con el nivel más bajo de las dos (ver "Fusionar").
- Los valores están como PROVISIONAL en `LEVELING` de `balance.ts`; qué niveles dan premio, en `LEVEL_MILESTONES`.

### La dionea, la antiaérea (T-118)
Decisiones AE-01 a AE-06 cerradas por Carmine (23 y 30 dic 2026). Reglas en `src/game/core/antiair.ts` y `antiairLevels.ts`; los números, PROVISIONAL en `ANTIAIR` (`balance/antiair.ts`). Diseño en `../19-piezas-del-aire.md`.
- **Qué es:** una planta de Patty que solo tira a lo que vuela (hoy, Dropper, Slammer y sus copias). A lo que camina o salta, nada: tampoco a Creeper, Brain, Skipper o Melissa en el aire (AE-04).
- **Cubre su carril y los dos de al lado,** a todo lo ancho, también a la que ya la pasó. En los carriles de fuera, dos. Con una en el 2 y otra en el 4 se cubren los cinco.
- **A quién:** primero a las tropas y, entre ellas, a la más cercana a la salida; a un jefe que vuele, solo si no hay otra. Nada para sus espinas: ni un muro ni un Brick. Sin nadie en el aire no dispara ni gasta la recarga. Dos sobre la misma no se la reparten: el tiro que sobra se pierde.
- **Números:** 150 monedas, 300 de vida (más lo investigado en "Plantas más resistentes", T-128), un tiro de tres espinas cada 1,2 s (el daño es del tiro entero) y 1905 de daño en el nivel 1.
- **Su nivel es suyo (AE-03):** del 1 al 10, para siempre, en su ficha del Laboratorio de Patty y con semillas (`interfaz-y-progreso.md`). Cada nivel da un 20 % más que el anterior; los de premio, más: un 50 % el 5 y el doble el 10. El nivel base no la cambia y en la partida no se sube.

  | Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Daño | 1905 | 2286 | 2743 | 3292 | 4938 | 5925 | 7110 | 8532 | 10.239 | 20.478 |
- **A Slammer le hace un tercio del daño mientras vuela** (SM-16, Carmine, 2 ene 2027); a sus copias, todo. Su ficha lo dice.
- **Se siembra y se arranca como una disparadora** (devuelve 75) y se recoloca, con el impulso si lo hay. **Ni se infunde ni se fusiona** (AE-02): con un elemento encima dice "La dionea no se infunde" y no gasta nada.
- **Se duerme con Blaster.** Ni Spotter ni Blaster la eligen si hay otra cosa que dispare, y Dropper no le suelta cargas: pasa de largo por encima (`firePower` le da 0).
- **Se ve:** al llevar su carta o elegirla se marcan en amarillo los carriles que cubre. Su panel dice nivel, daño y "Solo alcanza a lo que vuela".
- **Cómo se consigue:** la enseña el brote 12 en su ronda 1 (T-121). Con Slammer vencido vale en todos los brotes. En desarrollo, `?antiaerea=N`.

### Dormida (T-110, BL-07)
Lo que hace el disparo de Blaster, el jefe del brote 11. Las reglas, en `src/game/core/nap.ts`; en el código es `nap`, porque `isAsleep` es de los jefes que esperan en el tablero.
- **Se duerme lo que dispara:** una disparadora, una ballesta o un Tirachinas. Ni los muros ni las minas.
- **Dura 20 s de ataque** (`BLASTER.napMs`; valor final, Carmine, 27 dic 2026) y 30 s en el combate contra Blaster (`BLASTER.finalNapMs`). Al empezar la ronda siguiente está despierta. Otro disparo vuelve a empezar la cuenta.
- **Dormida ni dispara ni recarga.** Se la puede morder, arrancar, subir de nivel y recolocar. El impulso de recolocar y A toda marcha se siguen gastando.
- **La despiertan** fusionarla, infundirla, recolocarla y subirla de nivel (Carmine, 26 dic 2026). Al caer Blaster, se despiertan todas.
- **Se ve:** los ojos cerrados, la cabeza caída y una burbuja con un anillo que se vacía con lo que le queda; la ballesta, con la cuerda floja. Su panel y su ficha dicen "Dormida" y los segundos.

### Ficha de información (T-010)
- Doble clic (o doble toque) sobre una disparadora, una mina o un enemigo, sin carta elegida: el juego queda en pausa y sale su ficha. Se cierra con su botón, con Esc o haciendo clic fuera, y el juego sigue.
- **El jefe que se prepara a la derecha (0.30.5):** Creeper, Elk Cloner, Brain, Morris y Chernobyl, mientras esperan fuera del césped, también tienen ficha: la del jefe tal como saldrá (sin nivel propio, con la vida llena y sus datos) y, al pie, lo que cuenta Boxer. Vale tocar su figura o lo que tiene al lado (el pergamino de Elk Cloner, el mapa de sectores de Brain, la tablilla de Morris). Al saltar al agujero ya es un enemigo más. Michelangelo y Melissa no se preparan a la derecha: esperan en el tablero y su ficha es la de siempre. Es el mismo gesto: no lleva tour ni sonido nuevos.
- A la izquierda, su foto (la misma figura del tablero). A la derecha:
  - **Disparadora:** variante y cañones, nivel con el tope de la ronda (si ya se puede subir de nivel), vida, daño por disparo (y por semilla si es fusionada), cadencia, daño por segundo, quemadura o lo que frena, y alcance.
  - **Mina:** elemento, vida, a qué distancia detecta, cuándo explota y hasta dónde, daño o lo que frena, y si espera o cuánto le falta para explotar.
  - **Enemigo:** tipo, nivel con su tramo de fuerza, vida, mordisco o escupitajo (y cada cuánto), velocidad (y cuánto tarda en cruzar el jardín), lo que da al caer y cómo está: quemado, frenado, acelerado, mordiendo o escupiendo. Creeper, además, su golpe, su próximo salto y su fase. Elk Cloner (T-026), su apodo ("El Poeta"), su verso, su poema entero (cada cuántos versos y su aviso), cuántos versos le faltan para el próximo y si lo está anunciando. Desde T-025, los Copycat dicen que dejan una copia al caer; la copia, de dónde sale y lo que tiene de su Copycat; el Minstrel, su verso (cuánto, cada cuánto y desde dónde) y si está recitando o tomando aire. Desde T-038, los Lurker dicen a qué distancia los ven las plantas y si están ocultos o descubiertos; el Skipper, cuánto salta y descansa, y si está en el aire ("no le dan las balas") o a punto de saltar. Brain (T-039), su apodo ("El Cerebro"), su salto con el descanso de su fase, qué lo descubre y si está oculto.
  - **Jefe (T-032, VT-04):** al pie, con el retrato de Boxer, lo que fue el virus de verdad, completo.
- El primer clic hace lo de siempre: sobre una disparadora la selecciona, así que al cerrar la ficha su panel de nivel sigue ahí. Con una carta elegida, el clic la juega (o la suelta, si ahí no se puede, T-045) y no abre fichas.
- La ficha enseña los números de las reglas: no hay números propios.
