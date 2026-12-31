# Gráficos: plantas, cartas, minas, inventos y nivel

Parte de la guía de gráficos y animación (índice en `../graficos.md`). Arrastrar y fusionar, cartas, minas, infundir, el muro, los inventos, subir de nivel, la ficha, el arte de la disparadora y el icono del juego.

Las referencias a "sección N" son a la numeración de antes de partir la guía (T-059): el índice (`../graficos.md`) dice en qué archivo está cada una.

## 6. Arrastrar y fusionar (T-006), o infundir con una mina (T-009)

- **Las reglas son de core.** Qué plantas sirven de destino (`fusionTargets`), por qué no se puede (`fusionBlocker`), cómo queda la planta (`fusedPlant`) y la fusión (`fusePlants`) están en `src/game/core/sownActions.ts`. La escena solo lleva el puntero, pinta y anima.
- **Mientras se arrastra, el combate sigue.** La planta arrastrada sigue en su casilla: dispara y la muerden. Se ve medio transparente (`PLANT_LOOK.liftedAlpha`).
- **La planta en la mano:**
  - Flota `DRAG_LOOK.lift` sobre el suelo, lo bastante para no tapar a la planta de destino.
  - Sigue al puntero con un poco de retraso y se inclina hacia donde va.
  - Se agarra por donde se pulsó (`dragGround`).
  - Su sombra marca la casilla donde caerá y solo se pinta sobre el césped.
- **Destinos:**
  - Las casillas de las plantas con las que se puede fusionar se marcan en verde (laten) y esas plantas dan un saltito al empezar.
  - Las demás plantas se oscurecen (`PLANT_LOOK.dimTint`). Se oscurecen y no se transparentan, para que se sigan leyendo sobre el césped claro.
- **Casilla bajo la sombra:** verde si se puede soltar, roja si no. Encima, un rótulo que sube y baja: "Fusionar: N cañones", "Quedará en nivel N" en ámbar si cambia el nivel, y "Otra variante" o "Máximo 3 cañones" en rojo. Sobre una casilla vacía no se marca nada.
- **Soltar:**
  - **En un destino válido:** la regla se aplica en el acto. La de la mano se mete en la de destino. La de origen se estira hacia arriba y deja tierra. La de destino se aplasta, destella, cambia de textura y rebota (`PlantView.fuse`) con anillo, chispas, hojas, destello del punto nuevo y "¡Fusión!". Esta animación va sobre la figura (cuerpo y medallita) y no sobre el contenedor de reacciones: así un disparo o un mordisco a la vez no la cortan.
  - **En cualquier otro sitio:** la de la mano vuelve volando a su casilla y la de origen recupera su aspecto con un saltito.
- **Cancelar:** pausa, clic derecho, tomar una carta o perder la partida devuelven la planta. Si la de origen muere, la de la mano se deshace en hojas.
- **Con una mina (T-009).** Una mina que aún espera se arrastra igual que una planta: el mismo `FusionDragView` con otra figura en la mano (`carriedMine`; la planta es `carriedShooter`). Las reglas son de core (`mineInfusionTargets`, `mineInfusion`, `infuseWithMine`).
  - Se agarra por la mina (`MineView.contains`) o por su casilla, y en su casilla se queda medio transparente (`MineView.setLifted`). El cursor es la mano sobre una mina que se puede arrastrar.
  - Destinos: las disparadoras que se pueden infundir, en verde. Rótulo "Infundir con la mina", o "Infundir: mina + ×2 = 150" en una fusionada; en rojo, "Ya tiene fuego" o "No alcanza la moneda".
  - El muro (T-037) se levanta también antes de poder infundir el escudo: no marca destinos y, sobre una disparadora, sale en rojo "Infundir: aún no" (brote 2) o "Infundir: desde la ronda 2" (ronda 1 del brote 3). La mina sigue sin levantarse antes de su ronda.
  - Al soltar en un destino, la de la mano se mete en la planta, la de la casilla se hunde en la tierra con brasas o copos sin explotar (`MineView.consume`) y la planta se infunde con su animación de siempre (`PlantView.infuse`).
  - Si la mina se arma mientras se lleva, vuelve a su casilla. Si la rompen o explota, la de la mano se deshace.
- **Capa:** la planta en la mano va casi arriba del todo (`DEPTH.floatText - 10`). Su sombra y las marcas de casilla van en la capa `highlight`.

## 7. Cartas, minas e infundir (T-004, T-005)

- **Las reglas son de core.** Qué pasa al soltar una carta en una casilla lo dice `cardPlay` (`match.ts`): sembrar o infundir, cuánto cuesta, por cuánto se multiplica el precio y por qué no se puede. `playCard` lo aplica. La escena no tiene reglas propias.
- **A qué apunta la carta.** La disparadora y las minas se siembran en la casilla del suelo bajo el puntero. Con una carta de elemento, si el puntero está sobre una disparadora (su cabeza asoma sobre la casilla de detrás), apunta a esa planta para infundirla.
- **Resaltado con una carta elegida:**
  - Sembrar: casilla clara con la planta o la mina fantasma. La mina, además, con su alcance de explosión pintado en el suelo (`drawArea`, del color de su elemento: `mineAreaColor`).
  - Infundir: casilla del color del elemento (naranja el fuego, azul el hielo) y rótulo "Infundir: 75" o "Infundir: ×3 = 225".
  - No se puede: casilla roja. Sobre una disparadora, el rótulo dice por qué: "Ya tiene fuego" o "Ya tiene hielo", o "Infundir: ×3 = 225" y "No alcanza la moneda".
- **Precio en el HUD (D-04).** Mientras la carta apunta a una disparadora que se puede infundir, la escena manda `cardPreview` y la carta muestra "×3 = 225" con un salto, en rojo y con un temblor si no alcanza. Soltar ahí no infunde y suelta la carta (T-045).
- **Soltar la carta (T-045).** Tocar fuera del tablero o donde la casilla sale en rojo suelta la carta (`cardTap` en `match.ts`): se apagan la carta de la bandeja, el resaltado, el fantasma, el rótulo y el precio del HUD, sin sonido ni tour. Volver a tocar la carta elegida también la suelta, como los inventos. En `Card.tsx` un toque en la carta (aunque el dedo se mueva un poco sin salir de ella) no cuenta como arrastre: solo se manda `cardDropped` si el puntero sale de la carta.
- **Infundir.** La regla se aplica en el acto. La planta se aplasta, destella, cambia a la textura de su variante y rebota (`PlantView.infuse`), con anillo y su texto. El fuego, con llamas que suben, brasas y "¡Fuego!"; el hielo, con copos que suben, vaho y "¡Hielo!". Desde entonces suelta una brasa (fuego) o un copo que cae (hielo) cada tanto, aunque no dispare.
- **La mina:**
  - Se siembra con un saltito, tierra y unas brasas (o copos). Dormida, respira despacio con los ojos cerrados.
  - Armada: cara de susto, punta de la mecha que suelta chispas (fuego) o copitos (hielo), número de cuenta atrás que salta en cada segundo, alcance en el suelo que late y un brillo cada vez más rápido, al rojo o azul helado. El brillo es un tinte aditivo (`TintModes.ADD`), no un destello blanco, para que la cara se siga leyendo.
  - Lo que cambia con el elemento (alcance, brillo, cuenta atrás, partículas de la punta) está en `ELEMENT_LOOK` de `mineView.ts`.
  - Explota o se apaga según el evento (sección 5). Destruida antes de tiempo, la de fuego se apaga con humo y la de hielo se deshace en vaho.

- **Colores de efecto por variante.** El fogonazo del cañón y los destellos de fusionar o infundir salen de `VARIANT_FX` (`plantView.ts`): lima la normal, naranja la de fuego, azul claro la de hielo. La de escudo (T-024) dispara con el fogonazo lima de la normal y destella en ámbar de corteza.
- **Escudo (T-024).** Al infundir suben astillas de corteza (`fx.bark`, `TEX.barkChip`) y unas hojas, con una onda ámbar en el suelo y "¡Escudo!"; en reposo no suelta nada. Mordida, la de escudo suelta astillas además de hojas.
  - **Muro:** brota de golpe, pesado, con tierra, astillas y una onda en el suelo; respira muy poco. Un mordisco o un escupitajo lo aplasta un instante, destella y suelta astillas. Su desgaste sale de su vida en `sync` (`wallWear`): al pasar a peor cambia de textura y le saltan placas. Tira a gastado con la vida (tinte multiplicado). Al romperse se parte en astillas y hojas, con un temblor corto. Se lleva a una disparadora como una mina (`carriedWall`) y se hunde al infundirla.
  - **Con la carta elegida:** el muro fantasma, sin alcance en el suelo; sobre una disparadora, la casilla en ámbar y "Infundir: 150".
- **Llamas con mezcla normal.** Las llamas de partículas no son aditivas: sobre el césped claro se quedarían blancas. Las brasas sí, solo con `quality.glows`.
- **Hielo sin blancos.** Copos, esquirlas y vaho van con mezcla normal, y el copo (`TEX.snowflake`) lleva borde azul: un copo blanco liso no se leería sobre el césped claro.

### Poderes (T-021)
- **Las reglas son de core** (`powers.ts`: `powerBlocker`, `relocateBlocker`, `grenadeBlocker`, `iceWallBlocker`...). La escena elige el poder, apunta, aplica la regla en el acto y anima.
- **Panel (React, `PowerPanel`).** A la izquierda, a media altura del césped y fuera de él, en madera como la bandeja: un botón cuadrado por poder (60 px; 44 en un móvil en horizontal) con su dibujo en SVG (`PowerIcon`), que se mece, y sus cargas en una pastilla dorada que salta al cambiar. Desde el nivel 2 (T-022), una hoja verde con el número de nivel abajo a la izquierda. El elegido flota con borde dorado; sin cargas, apagado y en gris; en la preparación, la granada y el muro, atenuados con un relojito de arena que se da la vuelta. Va dentro del HUD: el panel de nivel y los bocadillos de los tours lo esquivan. Entra deslizándose desde la izquierda.
- **Apuntar.** Con la granada, la casilla en rojo granada, su alcance en el suelo y la granada fantasma. Con el muro, sus casillas en azul helado con un bloque fantasma por casilla (tres; con nivel, 4 o 5: `ICE_WALL_MAX_SPAN`); las ocupadas, en rojo con "Hay algo en medio". El alcance de la granada es el de su nivel. Con recolocar, la disparadora bajo el puntero en dorado; con ella en la mano (la vista del arrastre de T-006, `FusionDragView`), la casilla de debajo en verde ("Recolocar aquí"; en una fundida, "Reparar y recolocar", y al soltarla la escoria se deshace en humo y sale "¡Casilla reparada!") o en rojo ("Casilla ocupada").
- **Recolocar.** Al soltarla, la planta de la casilla se arranca dejando tierra (`uproot`), la de la mano se mete en la casilla nueva y allí brota tal como estaba, con un anillo dorado en el suelo, hojas y "¡Recolocada!". Si llegó dañada, poco después sube en verde lo que curó ("+60") con unos destellos. Si se suelta en otro sitio, vuelve volando.
- **El impulso y lo que cura (T-105, `scenes/board/boostStage.ts`).** `BoostStage` lee el estado en cada fotograma, así que también sale al recrear la escena: un halo a los pies, un aro en el suelo que se vacía con lo que queda y chispas; dorado con cadencia sola y naranja con daño. "¡Impulsada!" sale después de lo curado, para no pisarlo. `showHealed` sube en verde lo que curan recolocar, fusionar e infundir.
- **A toda marcha (T-106, `scenes/board/throttleStage.ts`).** `ThrottleStage` también lee el estado en cada fotograma y pone una `ThrottleAura` (`view/throttleAura.ts`) a cada disparadora y ballesta. El aura va por detrás de todo lo sembrado, así que no tapa las caras de la fila de atrás; crece y gana piezas con el nivel, y no se parece a la de los enemigos: es dorada y vegetal. Es el girasol de luz (AM-09, Carmine, 25 dic 2026; `THROTTLE_DESIGN` en `throttleArt.ts`); las otras dos propuestas siguen en `/proposals/marcha.html`. En Bajo solo van la pieza principal y el halo. Al usarla, una onda recorre el jardín de izquierda a derecha y sale "¡A toda marcha!".
- **Granada.** Sale del camino, detrás de las plantas, con un soplo de hojas, y vuela en curva girando por encima de todo (`DEPTH.pollen - 2`), con su sombra en el suelo que se encoge al subir. Mide lo que una mina de fuego. Es una granada de fruta roja con su corona de cinco puntas, una anilla dorada y la mecha: en vuelo, cara decidida; encendida, ojos muy abiertos y dientes apretados.
- **Muro de hielo.** Tres cubos de hielo gorditos, vistos de frente y un poco desde arriba, con nieve en lo alto, cristales a los pies y cara de frío decidido mirando a la derecha. Brotan uno tras otro (`ICE_LOOK.staggerMs`) con escarcha, esquirlas y una onda helada. Mordidos, destellan y sueltan esquirlas; con dos tercios y un tercio de su vida pierden un trozo y se agrietan (`iceWear`), con cejas de preocupación y una gota. En sus últimos 3 s gotean, encogen y parpadean. Rotos, estallan en esquirlas; derretidos, se hunden en un charquito.
- **Enemigo empujado.** El que estaba en una casilla del muro resbala hasta su sitio nuevo y tirita (`EnemyView.shoved`): la regla ya lo movió.
- **Ingenios de Ada (T-081).** Van en el mismo panel, después de los inventos, sin hoja de nivel. Son de Ada como la ballesta: madera, cuerda y metal, sin cara, sin motor ni luces. Su arte en `deviceArt.ts` (dos diseños de cada uno, IG-09, en `/proposals/artilugios.html`; Carmine eligió las a), `WHEEL_DESIGN` y `CALTROP_DESIGN`), sus vistas en `deviceView.ts` y, en la escena, `DeviceStage` (`scenes/board/deviceStage.ts`), que los apunta, los usa y lleva sus vistas desde el estado.
  - **Rueda dentada.** Un engranaje de latón tan alto como una tropa, con cinco huecos, cubo de acero y el lazo coral de Ada (la a). Al apuntar, el carril entero en latón y la rueda fantasma a la entrada. Nace en el camino de la izquierda con un estirón y hojas, rueda girando lo que avanza (sin resbalar), traquetea con los dientes y levanta tierra (`fx.ambientDelay`); va delante de lo sembrado de su carril, que pasa por debajo sin enterarse. Al pasar por encima de un enemigo bota, suelta astillas y un anillo de latón. Sale del jardín fundiéndose.
  - **Abrojos.** Estrellas de chapa dobladas, con una punta al cielo y un remache de latón (la a), cinco por casilla, tumbadas en el suelo (`DEPTH.groundFx`), por debajo de los enemigos. Al apuntar, sus tres casillas en chapa con una estrella fantasma en cada una; las que no dejan, en rojo con "Hay algo en medio" o "Casilla fundida". Caen una tras otra con un bote, un anillo en el suelo y destellos. Se apagan con el tiempo y se pierden de una en una (`caltropsWear`); en sus últimos segundos parpadean. Al pisarlos dan un saltito con chispas de chapa. Gastados se hunden; fundidos con su casilla (Chernobyl), se deshacen en humo y brasas. Tienen ficha (sin vida: nadie los muerde).
  - **Iconos (`PowerIcon`).** El engranaje con su lazo y tres estrellas de chapa en un montón de tierra. Salen también en el Taller de Ada y en los tours.

### La ballesta de Ada (T-064)
- **Es un artilugio, no una planta** (ADR-0030): madera, cuerda y latón, sin hojas ni cara. Se pinta con Canvas en `crossbowArt.ts` (tres diseños en `crossbowDesigns.ts`, `crossbowKit.ts` con las medidas); el del juego es `CROSSBOW_DESIGN` (el trípode), que elige Carmine en `/proposals/artilugios.html`, y con la cuerda y el virote en su último paso, `CROSSBOW_MAX_DESIGN` (la caja de herramientas, 0.45.1): lo decide `crossbowDesign`, y quien pinte la ballesta usa esa función, no la constante. Cuatro fotogramas de cuerda (`CROSSBOW_DRAW_FRAMES`, de destensada a tensa), cada uno con y sin virote cargado, el virote (`paintBolt`) y su destello (`paintPierceFlash`), registrados en `registerCrossbowTextures` (`textures.ts`).
- **Carta.** La quinta de la bandeja, con marco de latón con remaches sobre tablas (`.card-crossbow`) y una ballesta en SVG cuya cuerda vibra al elegirla. Con cinco cartas, a 600 px de ancho o menos, las cartas encogen un poco más (`info.css`) para que la pausa no se salga a 568 px.
- **En el tablero (`CrossbowView`).** Se monta cayendo de golpe con un rebote, tierra, astillas y una onda en el suelo. Mientras recarga tensa la cuerda a saltos (`crossbowPose`: el fotograma sale de lo que lleva recargado, y el virote aparece solo con la cuerda tensa), con un pulso pequeño en cada salto. Al disparar suelta la cuerda, recula y deja un anillo en la boca. Mordida, destella en blanco; con la vida que pierde se va oscureciendo hacia madera gastada (tinte multiplicado, como el muro).
- **El virote (`BoltView`).** Sale de la boca (`muzzle()`) a la altura de las balas, con su sombrita, más rápido que una semilla y con otra forma: asta de madera, punta de latón y plumas. En cada enemigo que atraviesa deja un destello de latón (más grande en el primero, con anillo y astillas); aditivo solo con `quality.glows`. Se apaga al gastarse o al salir del tablero.
- **Panel y ficha.** Al seleccionarla, el panel dice el nivel de su cuerda y su virote y, con arrancar desbloqueado, "Desmontar" con una llave de latón en vez del brote (el mismo botón de dos toques). Al desmontarla se pliega y se va (`pullOut`); recolocada, sale con hojas como una planta (`uproot`) y en la mano es `carriedCrossbow`. La ficha va con su foto (`PortraitSubject` `crossbow`), el halo del escudo, su daño al primero, lo que atraviesa y "Artilugio de Ada".

### El Tirachinas (T-111)
- **De las dos** (ADR-0033): horquilla y caja de Ada, liana y hojas de Patty. Sin cara, y lo que lanza son vainas de cáscara dorada con costillas, nunca frutas ni una bola. Se pinta en `slingshotArt.ts` (tres diseños en `slingshotDesigns.ts`, medidas en `slingshotKit.ts`); el del juego es `SLINGSHOT_DESIGN`. Sus texturas (`slingshotTextures.ts`) solo se pintan si la partida lo lleva.
- **Carta.** La sexta, con el marco de la ballesta y la hoja de Patty (`PattyLeaf`) en la esquina; donde la carta va sin nombre, la hoja pasa al dibujo para no tapar el precio. Con seis cartas, `info.css` las encoge a 1360 px o menos.
- **En el tablero (`SlingshotView`).** La liana se estira en cinco fotogramas que salen de la recarga (`slingshotFrame`); las hojas se mecen aparte. Dormido o con todo pegado, floja. Al soltar, la horquilla se va hacia delante y vuelve cimbreándose. Se toca hasta media horquilla (`contains`): en una fila, las puntas tapan la base del de detrás.
- **La vaina (`PodView`).** Sube y cae según lo que le queda de vuelo, con su sombra en el suelo y un cerco que se cierra donde va a dar. Al reventar, cáscaras y semillas, con brasas o copos si está infundida.
- **Sus mejoras (T-113, `slingshotUpgradeArt.ts`).** Cada paso de la horquilla añade latón (`FORK_STEPS`) y cada paso de la liana, vueltas, hojas y al final flores (`VINE_STEPS`). Van en la textura (`SlingshotLook`), así que valen con cualquier elemento, y un test comprueba que toda combinación cabe.
- **Comparte con la ballesta** `GadgetView` (morder, recolocar, desmontar, dormir) y `GadgetStage`, que los monta en la escena.

### El atrapamoscas, la antiaérea (T-118)
- **Un cepo, y que no se confunda con la disparadora:** bajo, ancho y sin cañón, abierto hacia el cielo, con la cara en la valva de delante y nueve espinas en el borde. Elegido por Carmine el 31 dic 2026 (SL-04). **Ningún diseño suyo puede ser más alto que ancho ni estirarse al tirar:** su silueta no se presta a dobles sentidos (hay test).
- **Cada diseño dice sus piezas y dónde va cada una en cada momento** (`AntiairDesign`, `src/game/view/antiair/design.ts`, puro y con test). El del juego es `ANTIAIR_LOOK` (`catalog.ts`): `flytrap.ts`. La flor radar y la jarra siguen en la galería, y cambiar de una a otra es cambiar esa línea (sus textos y sonidos, aparte).
- **La vista (`AntiairView`)** pone una imagen por pieza y las coloca en cada fotograma: pintar, solo una vez. Se vence hacia lo que vuela, se cierra de golpe al tirar y se abre mientras recarga; con impulso o A toda marcha se abre más deprisa, para llegar abierto al tiro siguiente.
- **Las espinas (`JetView`).** Salen tres, las del lado por el que ve a su blanco (`shotSide`), se abren un poco y lo siguen hasta donde esté; al dar rebotan girando. Las que tiró no están en el cepo hasta que le vuelven a salir. El vuelo (`volleyPoint`) es el mismo en el juego y en la galería.
- **Entero (`ANTIAIR_TEX.whole`):** para la carta en la mano, el fantasma y las fotos. Las demás texturas solo se pintan si la partida lo lleva.
- **Lo que cubre (`markCover`).** Los carriles, enteros y en amarillo flor, al apuntar con su carta y al elegirlo: ni el verde de "aquí cabe" ni el rojo.
- **Comparte con los artilugios** `GadgetView` y `GadgetStage`, pero es una planta: se arranca, no se desmonta.
- **Carta.** Verde de hoja con el borde amarillo (`.card-antiair`) y un dibujo en SVG (`FlytrapIcon`) que se cierra y suelta las espinas.
- **Los tres del pepinillo,** descartados, solo en la galería (`src/game/view/cucumber/`).

## 8. Subir de nivel (T-003) y ficha de información (T-010)

- **Las reglas son de core.** Lo que cuesta y si se puede (`levelUpOffer`) y la subida (`levelUpPlant`) están en `src/game/core/sownActions.ts`; el costo y lo que suma cada nivel, en `plants.ts` (`levelUpCost`, `levelBonus`). La escena selecciona, cobra en el acto y anima.
- **Seleccionar:**
  - Un clic sobre una planta sin arrastrarla (el arrastre empieza al moverse, sección 6). Otro clic sobre ella la deselecciona y un clic sobre otra la cambia.
  - Se cierra al hacer clic fuera de las plantas, con Esc o clic derecho, al tomar una carta, al empezar a arrastrar, si la planta muere y al perder.
  - La casilla se marca en dorado y late despacio (`LOOK.pickedColor`, capa `highlight`), y la planta da un saltito.
- **Panel (React, `LevelPanel`).** Es HUD: lo pinta React, no Phaser.
  - La escena le manda `plantPanel` con el nivel, el precio, si alcanza, el tramo de la medallita y cuatro puntos de la página: sobre la cabeza, bajo los pies y a cada lado del cuerpo (`right`, `left`, T-012). Lo reenvía cuando algo cambia, también si cambia la ventana: lo comprueba en cada `update` y solo avisa si cambió.
  - El panel va encima de la cabeza; si ahí choca con el HUD, bajo los pies; si tampoco cabe (un móvil en horizontal, en las filas de abajo), a un lado de la planta, a la derecha o a la izquierda. Siempre dentro de la pantalla, sin meterse bajo lo que del HUD le cae encima (bandeja, ronda y su aviso, marcadores), y con la flechita apuntando a la planta. Lo decide `placeLevelPanel` (`src/ui/levelPanelPlace.ts`, con test).
  - El botón manda `levelUpRequested`. Con la pausa se oculta.
  - **Arrancar (T-046).** Desde la ronda que lo desbloquea, debajo de "Subir" va "Arrancar", un botón más bajo y color tierra con un brote que sale de la tierra y lo que devuelve (`uproot` en `PlantPanel`, de `uprootRefund`). El primer toque lo enciende en naranja, late y pregunta ("¿Arrancar? +50"); el segundo manda `uprootRequested`. Las dos etiquetas ocupan el mismo hueco, así el botón no cambia de ancho y el panel no se mueve entre los dos toques. En pantallas bajas (menos de 560 px de alto) va a la derecha del título, solo con su dibujo y lo que devuelve: el panel no crece y sigue cabiendo a un lado de la planta. Un muro, o una disparadora que aún no puede subir de nivel (rejugando un brote con arrancar traído, AR-10), abren el panel solo con su título y "Arrancar" (`levelUp` null). Seleccionar un muro también marca su casilla y lo hace dar un saltito (`WallView.beckon`).
  - Para pasar del mundo a la página: `worldToPage` en la escena, el inverso de lo que hacen las cartas (`cardCellAtPage`).
- **Al arrancar (`PlantView.pullOut`, `WallView.pullOut`, T-046):** la regla se aplica en el acto (`uprootSown`) y la animación acompaña. La disparadora se aplasta un instante agarrada a la tierra, sale de un tirón estirándose entre terrones (`fx.clods`, más gordos que la tierra de brotar), tierra y hojas, con un anillo de tierra en el suelo, y se va girando y desvaneciéndose. El muro tiembla un instante, sale más pesado (sube menos y gira poco) entre terrones y astillas. La moneda salta de la casilla con su "+50" y vuela al marcador (`coinsFrom`), cuando la planta ya asoma. Todo con los tweens de la escena y las partículas de `Effects` (menos en Bajo).
- **Al subir (`PlantView.levelUp`):**
  - La planta da un estirón y destella, sale un anillo dorado en el suelo con destellos, y la medallita sale girando con el número nuevo.
  - Si la medallita cambia de color, un anillo y un brillo mayores de su color.
  - En los niveles con premio (5, 10, 15 y 20, T-027), además le brota o le crece el jardincito a los pies (sección 10): el de antes se encoge y cada trozo nuevo sale con un salto y unas hojas.
  - Sin texto flotante: subiría por detrás del panel, que hace saltar la medallita y el nivel nuevos.
- **Premio en el panel (T-027).** Si el siguiente nivel da premio, el panel lo anuncia en dorado con un título que late ("¡Premio en el nivel 5!") y lo que suma debajo. En pantallas bajas (menos de 560 px de alto) solo el título, para que el panel no crezca hasta la bandeja. El título del botón dice lo que suma el siguiente nivel.
- **Brote del Invernadero (T-023):** con nivel base comprado, la medallita lleva prendidas arriba a la izquierda dos hojitas con ribete crema (`TEX.medalSprout`, medidas en `MEDAL_SPROUT` de `levelMedal.ts`), fuera de la cabeza para leerse sobre el fondo. Lo pone `PlantView.setBaseLevel` (al brotar la planta sale después de ella con un saltito) y va también en la foto de la ficha (`baseLevel` del sujeto) y en la de "Plantas" del Invernadero, que compone la portada (`nurseryPortraits`, evento `nurseryArt`). Al fusionarse o subir, se recoloca con la medallita.
- **Medallita:** cómo se pinta, en la sección 10. Va dentro de la figura que respira (`PlantView`: contenedor de reacciones > figura > cuerpo y medallita), así no se despega de la cabeza al respirar, brotar ni rebotar. Al fusionarse se recoloca en la cabeza nueva y toma el nivel resultante.
- **Ficha de información (T-010).** Doble clic (o doble toque) sobre una disparadora, una mina o un enemigo, sin carta elegida: el juego queda en pausa y React muestra su ficha (`InfoPanel`). Se cierra con su botón, con Esc o haciendo clic fuera.
  - **Doble clic:** lo reconoce la escena (`checkDoubleTap`): dos pulsaciones sobre lo mismo en menos de `LOOK.doubleTap.ms` y sin moverse más de `LOOK.doubleTap.distance`. El primer toque hace lo de siempre (seleccionar una planta, por ejemplo), así que al cerrar la ficha su panel de nivel sigue ahí. Con una carta elegida el clic la juega (o la suelta, T-045) y no abre fichas.
  - **Qué hay bajo el puntero** (`infoTargetAt`): lo que se ve ahí, y lo de delante tapa a lo de atrás, sea planta, mina o enemigo. Las vistas lo dicen con `contains`: la planta y la mina con su caja, el gusano con `WORM_LOOK.hitBox`, que sigue su postura y su tamaño (también en el aire). Si no hay nada, lo sembrado en la casilla.
  - **El jefe que se prepara (0.30.5):** cada `BossOmen` tiene su `contains`, con la caja de todo su contenedor (la figura y lo que tiene al lado), y pisa en `OMEN_SPOT`. El objetivo es `{ kind: 'omen' }` y su ficha la arma `infoOf` con `preparingBoss` (`scenes/board/info.ts`): el jefe que saldrá, aún fuera de la partida. Tras saltar o irse (`done`), ya no responde.
  - **Datos:** los arma `entityInfo.ts` con las reglas de core (nunca números propios) y la escena los manda con `entityInfo`. React no calcula nada.
  - **Foto:** la escena la compone con las texturas ya pintadas (`portrait.ts`) y la manda como imagen; React solo la muestra. No se pinta arte nuevo para la foto: sale igual que en el tablero, con sus cañones, su elemento, su armadura, sus rayas de velocidad y su medallita. Cielo y loma de césped de fondo (de suelo corrupto con lucecitas para los enemigos) y un halo del color de lo fotografiado. Se guarda: la misma foto no se compone dos veces.
  - **Aspecto:** tarjeta del color de lo inspeccionado (`tone-*`: verde la planta, naranja el fuego, azul el hielo, morado el gusano, acero el acorazado, rosa el escupidor y fósforo Creeper). La foto es una polaroid algo torcida con un trozo de cinta, que cae girando. A la derecha, nombre y subtítulo, nivel con la medallita del panel de nivel (y su tope o su tramo de fuerza), corazón con la barra de vida que se llena al abrir, estados del momento en pastillas de color que saltan una tras otra (quemado, frenado, acelerado, mordiendo, contando...), los datos en dos columnas con la aclaración en pequeño debajo y cómo funciona.
  - En pantallas bajas (un móvil en horizontal) la foto encoge y la ficha se aprieta para caber sin desplazarse.

## 10b. Cómo se pinta el arte de las plantas, las cartas, las minas y el muro (antes, dentro de la sección 10)

- **Paleta de referencia:**

  | Elemento | Colores |
  |---|---|
  | Planta | `#80d153`, contorno `#2a6b22` |
  | Moneda | `#ffd23f` a `#dc9d16`, borde `#b07a0e` |
  | Corrupción | verde neón `#39ff88`, morado `#b48cff` sobre `#2b2034` |
  | Fuego (T-004) | cabeza `#fff0b0` a `#ff8f3a` a `#e0401c`, contorno `#8a2410`, cañones `#ffd27a` a `#e2581f` con una brasa `#ffcf4a` dentro, brote `#ffb22e` |
  | Hielo (T-005) | cabeza `#f4fcff` a `#9fdcff` a `#4a9fd8`, contorno `#1f5a8a`, cañones `#e4f7ff` a `#6cbce8` con escarcha `#c8f4ff` dentro, brote `#d4f2ff`. Copos blancos con borde `#3f8fc8` |
  | Gusano | cabeza `#ead6ff` a `#b48cff` a `#7a4cc8`, contorno `#4a2a7a`, luces verde neón `#39ff88` |
  | Escupidor (T-007) | cabeza `#ffe6f3` a `#ff8cc6` a `#d8458f`, contorno `#7a1d4c`, labios `#ff5c9a`, luces verde neón. Moco `#f0fff6` a `#6dffad` a `#1cc066`, contorno `#0e6a3a` |
  | Armadura (T-007) | acero `#f5f9fd` a `#b4c5d6` a `#6d8399`, contorno `#2f4155`, remaches `#e8f0f8` |
  | Creeper (T-008) | carcasa `#fff7e2` a `#efe0bc` a `#c9b48a`, fondo `#b9a479`, contorno `#5a4528`. Pantalla `#123a24` a `#071a10` con fósforo `#39ff88`; en la fase 2, `#40101e` a `#1c050b` con fósforo `#ff5a7a`. Luz de la antena y diana del salto `#ff5a5f` (fase 2 `#ff2e63`) |
  | Escudo (T-024) | corteza `#f6e3bc` a `#c9945a` a `#8a5a2e`, contorno `#4a2c12`, borde claro de las escamas `#ffe9be`; musgo `#b9e27a` y `#8fcf5a` con contorno `#3f6a1e`; madera de dentro `#f3dcae` con anillos `#c79a62`. Destellos en ámbar `#f0c27a`. Carta: borde `#d6a45e` sobre `#6b4a2a` a `#3f2a16` |
  | Copycat (T-025) | cabeza `#dcfff7` a `#5fdcc4` a `#25927f`, contorno `#11544a`, luces moradas `#c496ff` |
  | Copycat escupidor (T-025) | cabeza `#fffbe0` a `#ffd84a` a `#d99e10`, contorno `#73520a`, luces moradas `#aa6eff` |
  | Disquete (T-025) | funda `#5c6579` a `#343b4b` a `#1b1f28`, contorno `#0b0d12`, etiqueta `#fbf8f0` con rayas `#ff5a5f` y `#8a5cf0`, aro `#d5dce6`; la armadura de disquete, `#6a748a` a `#3a4252` a `#1d2129` con remaches `#d5dce6` |
  | Minstrel (T-025) | cabeza `#ffe4e0` a `#ff6b66` a `#cc323e`, contorno `#741422`, luces verde neón. Gorro `#a780ff` a `#7046dc` a `#43238f`, contorno `#23104f`, cinta `#ffcf4a`; pluma `#fff4b8` a `#ffc23a` a `#ff8a2a` |
  | Verso (T-025) | magenta `#ff5fd2` con brillo `#ffb3ee` y contorno `#5a1470`; notas `#fffbe0` a `#ffc23a` con contorno `#5a3200` |
  | Elk Cloner (T-026) | disquete `#8fa2ff` a `#4459d6` a `#1f2a80`, contorno `#0e1440`, etiqueta `#fff6dc` con rayas `#ffcf4a` y `#b8335f`, tinta de la cara `#1c1430`, disco marrón `#a7703f` a `#2e1708`; cuentas `#ffc8da` a `#bf3b67` a `#6c1336`, contorno `#3e0a1e`, bandas y botones de oro `#ffd36a` (`#a8700e`); gorguera `#ffffff` a `#c9bfe0`, contorno `#5b4a6e`; cornamenta `#fff1c2` a `#e2aa52` a `#8f5a20`, contorno `#4e300e`. Bocadillo de pergamino `#fff3d6` con borde `#8e1e4c` y letra `#3b1a2a` |
  | Poema entero (T-026) | dorado `#ffc23a` con brillo `#fff6c2` y contorno `#6a3a00`; pentagrama `#ffd36a` sobre `#e0a21c` |
  | Lurker (T-038, el camaleón, LK-01) | piel `#ffe9d2` a `#ff9b4e` a `#d85c1c`, manchas de píxel `#2cc7b4`, barriga `#ffe0b2`, contorno `#6b2606`, luces verde neón; el escupidor, con los colores al revés: `#dcfffa` a `#3fd2c4` a `#16918a`, manchas `#ff8a3a`, barriga `#c8fff4`, contorno `#0b4a48`, luces amarillas `#ffdc5a` |
  | Armadura de sectores (T-038) | placas `#7d8ca6` a `#4a566d` a `#272e3d`, contorno `#11151e`, sectores `#5fd3c9` y `#2f7f86`, sector defectuoso `#ff5a5f` tachado, remaches `#dfe6f0` |
  | Oculto (T-038, LK-02) | silueta `#2b2034` (el morado de la corrupción) al 90 %, ojos verde neón `#39ff88`; al descubrirse destella en `#39ff88` |
  | Variante de Morris (T-041) | No es una paleta: es un tinte sobre la textura de siempre (`troopTint.ts`). Sombra (la del juego): rampa `#120a1c` a `#4a3a5c` a `#d8cce6` al 30 % y un 16 % menos de luz en lo que tiene color. Pastilla de la ficha en `#4a3a5c` con borde `#b9a6d6` |
  | Variante de Michelangelo (T-053) | Tinte con vetas. Mármol blanco (el del juego, B5-02): rampa `#3b3631` a `#cbc5ba` a `#fdfbf7` al 90 %, un 4 % más de luz y vetas `#6f6a64` al 75 %. La sombra oscura de la rampa mantiene los contornos sobre un cuerpo claro |
  | Variante de Code Red (T-087) | Tinte con crestas de espuma (`foam`). Granate (el del juego, CR-04): rampa `#22060f` a `#7c2245` a `#f3d6d9` al 95 %, un 18 % menos de luz y crestas `#f6dfe0` al 78 %. Tira a morado para no confundirse con el rojo del quemado |
  | Variante de Nimda (T-092) | Tinte sin dibujo encima. Tinta negra (el del juego, NI-04): rampa `#07050d` a `#1f1830` a `#b79cf0` al 96 % y un 20 % menos de luz. Los ojos, las luces verde neón y la medallita, que no se tiñen, son lo que se lee sobre el cuerpo casi negro. El patrón de verdín (`patina`) es de Cobre viejo, la propuesta A |
| Skipper (T-038, el saltamontes, LK-01) | saltamontes rosa `#ffe6f3` a `#ff8cc8` a `#d04a92`, contorno `#6e1848`, barriga `#fff1b8`, alas `#fff6fc` transparentes |
  | Brain (T-039) | cerebro `#ffe0ec` a `#ff97c4` a `#c94a86`, pliegues `#d65f94` con brillo `#ffc6dd`, contorno `#6e1a44`; metal `#f3f7fd` a `#a8b6cc` a `#4d5a74`, contorno `#1c2232`, luces verde neón `#39ff88` y `#ff5f7a`; cúpula de cristal `rgba(200, 240, 255, 0.16)` con borde `#96deff`; pogo `#ffd0c8` a `#ff5a5f` a `#a3142c`; cables `#8aa0c8` a `#43557c` a `#1c253d` con clavijas de latón `#fff2b8` a `#ffcf4a` a `#a8700e`; halo de la fase 2 `#ff3f6a`. Bocadillo de contestador `#f6eeff` con borde `#6e1a44` y letra `#2b1030`. Mapa de sectores `#4a5670` a `#161b26` con sectores `#5fd3c9` y `#2f7f86`, defectuosos `#ff5a5f` tachados |
  | Granada (T-021) | piel `#ffd9cf` a `#ff5a6a` a `#b3122f` (encendida, la luz `#fff0c8` y el tono `#ff6a4a`), contorno `#6a0b1c`; corona `#ff8a8a` a `#c8293d` a `#7e1424`; anilla `#ffc23a` con brillo `#fff1b0`; mecha `#6b4a2a`; granos `#ffd2d8` a `#ff3f5a` a `#a3102c`. Alcance en el suelo `#ff4a5a` |
  | Muro de hielo (T-021) | cara de delante `#effbff` a `#a8e4ff` a `#5cb2e6`, arriba `#ffffff` a `#d6f3ff`, contorno y grietas `#1f5a8a`, muescas `#7cc8f0`, nieve blanca con borde `#3f8fc8`. Apuntado `#9fe0ff` |

- Se ve un cañón por cada cañón de la planta, y el nivel se muestra con una medallita con número.
  - **Forma (T-016):** cada forma de la disparadora es un `ShooterDesign` en `src/game/view/shooters/`, sin Phaser: medidas de su textura y pies (`size`), cañones de arriba abajo con su boca (`barrels`), una marca por cañón (`marks`), dónde va la medallita (`medal`), el ojo (`eye`, opcional: una forma sin cara no lo lleva y la medallita va en su espalda) y su pintor (`paint`, que recibe los cañones y la variante). El juego usa una sola, `SHOOTER` en `shooterShape.ts`; `registerTextures` pinta solo esa y `shooterTexture(cañones, elemento, forma)` da la clave de su textura. `PlantView` y la batalla de la portada aceptan otra forma: así la galería pinta las propuestas con las animaciones de verdad.
  - **Brote (`bulb.ts`, la del juego desde T-016):** un bulbo gordito sentado en la tierra, sin tallo, con raicillas, vetas de bulbo y un brote de hojas en la punta. Ojo grande mirando a la derecha, sonrisa y mejilla. Se eligió en la galería entre tres propuestas porque su silueta (una cebolla con brotes) no recuerda a ningún otro juego.
  - **La de antes (`legacy.ts`):** cabeza redonda sobre un tallo, guardada tal cual al empezar el rediseño (T-016), con sus medidas, sus colores y su pintor, para poder volver a ella cambiando `SHOOTER`. No se toca: sus colores son una copia y no dependen de los de las demás (`SHOOTER_COLORS` en `kit.ts`).
  - **Galería (`/proposals/disparadoras.html`, T-016):** solo con `npm run dev`. Compara todas las formas en vitrina (1, 2 y 3 cañones en sus tres variantes y en silueta, a tamaño de tablero), en el tablero de verdad y en una prueba de silueta sin nombres. Las propuestas no entran en `npm run build`: el juego solo importa la activa.
  - **Injertos (`/proposals/injertos.html`, T-071):** tres propuestas de chatarra sin chips con una planta dentro, sin cara (regadera `wateringCan.ts`, tubería `pipes.ts` y carcasa `casing.ts`, con sus piezas comunes en `graftKit.ts`), y su mina y su muro en `src/game/view/grafts/`. El metal se queda neutro y la variante la llevan la planta y una franja (IJ-03); la mina avisa con la tapa, la luz y la mecha (IJ-04), y el muro se gasta en el material (IJ-05). Son formas del catálogo (`GRAFT_SHOOTERS`), así que no entran en `npm run build` mientras no sean `SHOOTER`.
  - **Jardincito de los niveles con premio (T-027):** matas y flores a los pies de la disparadora en los niveles 5, 10, 15 y 20, sin tocar su dibujo y con los colores de la medallita: margaritas (plata), botones de oro (oro), un arbusto con bayas (rubí) y flores de cristal que destellan (cristal). Cada tramo tiene tres trozos (`GARDEN_PARTS`): dos detrás, a los lados, y uno pequeño delante, que desde el 15 sale también al otro lado (`gardenSpots`). Los de detrás van por debajo de la planta y los de delante por encima, sin tapar su centro. No va en el contenedor de la planta: se queda en el suelo aunque ella retroceda o respire. Se mece con fases distintas; los destellos, solo con `quality.extras`. Se oscurece con la planta mientras se arrastra otra (no se marchita) y se queda medio transparente si se arrastra ella. Sale en la foto de la ficha, más recogido (`PORTRAIT_GARDEN`). Se eligió en la galería entre cuatro propuestas; las otras tres (aura, luciérnagas y gemas) siguen en `src/dev/levelFlair.ts` para verlas combinadas con él en la vista "Niveles".
  - **Cañones:** la disparadora tiene una textura por número de cañones (`shooterTexture(1 | 2 | 3)`). En Brote cada cañón es un brote que sale del hombro del bulbo, sube, se dobla hacia los gusanos y termina en un capullo abierto (copa de hoja con dos pétalos hacia fuera y la boca en el centro); van de arriba abajo y abiertos en abanico. Sus medidas están en `SHOOTER_BARRELS` (los `barrels` de la forma), de donde sale también la boca de cada uno. Al fusionarse crece un poco: el bulbo engorda, le sale otro brote y una hoja más en la base y en la punta. La de 3 cañones lleva además una flor en la punta y una ceja decidida.
  - **Marcas:** una por cañón (`marks`). En Brote, el sitio del hombro por donde asoma cada brote; en la de antes, los puntos dorados del tallo. Al fusionarse destella la marca del cañón nuevo.
  - **Carta (`CardIcon`):** un Brote en miniatura en SVG, con los colores de la textura. Si cambia la forma, se redibuja a mano.
  - **Medallita de nivel (T-003):** un sello redondo con el borde ondulado, contorno oscuro y el número en blanco con borde, prendido en la nuca (arriba a la izquierda de la cabeza, medio fuera).
    - Una textura por nivel, del 2 al 20 (`medalTexture`), pintada por `paintMedal`. Las de nivel 1 no llevan.
    - Color por tramos (`MEDAL_TIERS`): bronce (2 a 4), plata (5 a 9), oro (10 a 14), rubí (15 a 19) y cristal irisado con dos destellos en el 20. El panel de React repite los mismos colores en CSS (`.medal-tier-N`).
    - El contorno oscuro hace que se lea sobre la cabeza normal, la de fuego y la azul clarita del hielo. Tamaño pensado para leerse en el carril del fondo.
    - `shooters/designs.test.ts` comprueba, para cada forma, que va en la nuca (arriba a la izquierda del ojo), dentro de su textura y sin tapar las marcas, el ojo ni los cañones, con 1, 2 y 3 cañones. Si cambia una forma, se cambia en su archivo de `shooters/` y el test lo vigila.
  - Las variantes de fuego y hielo (T-004, T-005) deben conservar los cañones y los puntos de cada textura.
  - **Variantes:** el pintor de cada forma recibe la variante y toma sus colores (Brote y las otras propuestas, de `SHOOTER_COLORS` en `kit.ts`; la de antes, de su copia en `legacy.ts`). Las hojas de la base son siempre verdes (y las raicillas de Brote, de tierra); cambian el cuerpo, los cañones, la boca, el brillo del fondo del cañón, el brote, la flor y la mejilla. `shooterTexture(cañones, elemento)` da la textura.
  - **Mina:** bulbo medio enterrado con un rabito de mecha (`MINE_SIZE` guarda pies, bulbo y punta de la mecha). `paintMine` recibe una paleta (`MINE_PALETTES`): guindilla con chispa (fuego) o bulbo escarchado con gorro de nieve y un copo (hielo). Una textura dormida y otra armada por elemento (`mineTexture`).
  - **Muro (T-024):** una cúpula ancha de escamas de corteza solapadas en filas, con un gorro de musgo y un brote, raicillas y hojas verdes en la base, y una cara decidida que mira a la derecha (`paintWall` en `wallArt.ts`). No se parece a ninguna nuez: lo que lo hace nuestro son las escamas, el musgo y el brote. Tres texturas por desgaste (`wallTexture`): entero; mordido, con un par de escamas caídas que dejan ver la madera con sus anillos, una grieta y cejas de preocupación; y casi roto, con más escamas caídas, grietas, un borde mellado y una gota de sudor.
  - **Disparadora con escudo (T-024):** la misma forma con los colores de corteza y musgo y, solo en Brote, escamas de corteza sobre el bulbo para que se lea acorazada; los cañones, el ojo, las marcas y la medallita no se mueven. Dispara la semilla normal.

## 17. Icono del juego (T-028)

- **Es la disparadora del juego** sobre el cielo y el césped de la portada (W-03). No se dibuja aparte: `drawShooter` llama al pintor de la forma activa (`SHOOTER.paint`, de un cañón y sin elemento) con un contexto de Canvas que escribe SVG (`SvgCanvas`). Si la disparadora se redibuja o `SHOOTER` cambia, el icono la sigue con `npm run icons`; mientras no se pase, el test de `iconArt.test.ts` falla.
- **Un dibujo, cuatro formas** (`iconSvg`), todas en un lienzo de 512:
  - `tab`, la pestaña: sin fondo, con los contornos más gruesos (`SHOOTER_TAB_STROKE`) y sin lo semitransparente (vetas, brillo, mejilla), que a 16 px solo ensucia.
  - `tile`, icono de aplicación (192 y 512): ficha con las esquinas redondeadas.
  - `full`, iPhone (180): cuadrado, a sangre y sin canal alfa; iOS redondea las esquinas.
  - `maskable`, Android (192 y 512): a sangre, con la disparadora entera dentro del círculo central de radio 40 % (test).
- **El motivo se mide solo.** Lo que se pinta va ampliando una caja (con el grosor de los trazos) y la composición encaja esa caja en su margen o en la zona segura. El césped se coloca a la altura de los pies.
- **Archivos.** `npm run icons` pinta los SVG con ffmpeg (librsvg) y escribe `favicon.svg`, `favicon.ico` (32), `apple-touch-icon.png` y `icons/` en `public/`, que es lo que enlaza `index.html`. El lector de SVG de ffmpeg entrega los colores premultiplicados: el script lo deshace (`unpremultiply`) o los bordes salen oscuros. Cada PNG va sin pérdida; si pasa de 50 kB, con paleta de 256 colores que guarda el alfa de cada borde (`png.ts`), porque la de ffmpeg deja las esquinas dentadas. Dos pasadas dan los mismos archivos.
- **Color de tema** (`THEME_COLOR`, `<meta name="theme-color">`): el azul de arriba del cielo de la portada, `#2a80d2`.
- **Elegir viendo.** `/proposals/iconos.html` enseña cada propuesta en la pestaña clara y oscura, a 16, 32, 180 y 512 píxeles (16 y 32 también ampliados píxel a píxel), recortada como Android y en la pantalla de inicio de un iPhone. Para cambiar de icono se pone otra en `ICON` y se pasa `npm run icons`.

## Listas de comprobación

### Variante de planta nueva (fuego, hielo...)
- [ ] Una textura por número de cañones (1, 2 y 3) en cada forma de `shooters/`, con sus cañones (`barrels`) y sus marcas (`marks`). Se distingue de la normal por el color (paleta de la sección 10), no por la forma.
- [ ] Sus semillas salen de la boca de su cañón (`barrelMuzzle`) y se distinguen de las normales.
- [ ] Al fusionarse, `PlantView.fuse` pasa a la textura de su variante con los cañones nuevos.
- [ ] Se sigue leyendo marchita, oscurecida (mientras se arrastra otra planta) y medio transparente (mientras se arrastra ella).
- [ ] La medallita de nivel (T-003) no tapa las marcas, el ojo ni los cañones (`shooters/designs.test.ts`) y se lee sobre su cabeza.
- [ ] Su ficha (T-010) dice su nombre y lo que hace su elemento, y su foto sale con su textura (`entityInfo.ts`, `portrait.ts`).

### Elemento nuevo (mina e infusión, como el fuego de T-004)
- [ ] Colores en la paleta de cada forma de `shooters/` (la de siempre en `legacy.ts`, las propuestas en `SHOOTER_COLORS`) y colores de efecto en `VARIANT_FX`; `shooterVariant` y `mineTexture` dejan de caer en la normal.
- [ ] Texturas de su mina dormida y armada, con la mecha en `MINE_SIZE.tipX/tipY`.
- [ ] Semilla propia (`seedTexture`) e impacto propio en `BulletView`.
- [ ] Su efecto en el enemigo se ve a simple vista y sale del estado en `sync` (como `burn` en `WormView`).
- [ ] Su explosión en `MineView` y su infusión en `PlantView.infuse` (partículas y `INFUSED_TEXT`).
- [ ] Carta en el HUD con su icono en CSS.
- [ ] Ficha de su mina y de su disparadora infundida (T-010), con su foto.
- [ ] Probado en Bajo y en Ultra: sus partículas no se quedan blancas sobre el césped.
- [ ] Su disparo, su impacto, su explosión y su infusión suenan distinto de los demás elementos (lista "Sonido nuevo").

### Carta nueva (T-010)
- [ ] Cabe en el tamaño fijo de las cartas (`--card-w` × `--card-h`) con su nombre, su icono y su precio, también con el de infundir ("×3 = 225") y en el HUD compacto (860 y 568 px de ancho).
- [ ] No cambia el tamaño de las demás ni deja huecos: la bandeja solo pinta las cartas que hay.

### Poder nuevo (T-021, ADR-0020)
- [ ] Su `PowerId` en `powers.ts` (`InventionId` si es de Patty; `DeviceId` si es un ingenio de Ada, T-081, con sus reglas en `devices.ts`), con sus reglas puras y su test; si deja algo en el tablero, su paso en `stepCombat` con sus eventos.
- [ ] Sus valores en `balance.ts` y, si se puede usar en la preparación, en `POWERS.usableInPrep`.
- [ ] Su botón en el panel: su dibujo en `PowerIcon` (SVG, con los colores de su arte del tablero), sus textos en `hud.powers` y su `data-tour`.
- [ ] Su apuntado en `refreshPowerHighlight` (qué pasará al tocar; la granada y el muro, en `board/powerAim.ts`; los ingenios, en `DeviceStage.aim`) y su gesto en `powerDown` y `powerDropped` (`tryAimed`).
- [ ] Sus niveles (T-022): lo que da cada uno, en una función pura con test como `grenadeAt` (con sus valores en `balance.ts`), que la partida lee de su hueco (`powerLevel`); sus cargas por nivel en `chargesAt`.
- [ ] Un ingenio (T-081): su chapa en el Taller de Ada (`DeviceOffer` de `AdaWorkshop.tsx`, `workshop.devices` en `src/i18n/`) y su precio en engranajes (`devicePrice`), sin niveles.
- [ ] Un invento, su tarro en el Laboratorio de Patty (T-036): qué hace en `shop.about`, lo que hace en un nivel en `shop.stats` (y en `powerStats` de `PattyLab.tsx`), "Tuyo" o "Tuya" en `shop.owned` y, si quiere un brillo propio en su tarro, su `--glow` en `.power-<id> .plab-jar-glass`.
- [ ] Su tour en `TOUR_OF_POWER` y `TOURS`, con su dibujo en `TourPicture` (lista "Mecánica nueva").
- [ ] Suena (lista "Sonido nuevo"): al usarlo, en `actionCue` (`POWER_OF`).
- [ ] Quien lo hizo lo celebra la primera vez que se usa (T-127, lista "Ánimo nuevo" de `historia.md`).
- [ ] Probado a 1600 × 900, 812 × 375 y 568 × 320, en Bajo y en Ultra.

### Disparadora redibujada (T-028)
- [ ] `npm run icons`: el icono sale del pintor de la disparadora y el test de `iconArt.test.ts` falla hasta que se rehace.
- [ ] En `/proposals/iconos.html`, la propuesta "Disparadora" se sigue leyendo a 16 px en pestaña clara y oscura, y entera en el círculo de Android.

### El paraguas de Ada (T-119)

- **Chapa, varillas y remaches, nunca una hoja:** la paleta es la de la ballesta. Sus tres propuestas, en `src/game/view/umbrella/designs.ts`; la del juego es `UMBRELLA_DESIGN`, el de chapa (PG-10, Carmine, 30 dic 2026).
- **Dónde va (`spots.ts`).** Justo encima de la cabeza de cada pieza, que no mide lo mismo con tres cañones o siendo un Tirachinas. No puede tapar su cara, su medallita ni su elemento, ni la cara de la del carril de detrás: entre dos carriles hay 0,70 a 0,81 casillas, así que la copa es baja, más estrecha que la casilla y echada hacia atrás. La copa va delante de la pieza y el palo, detrás.
- **Lo que le queda se cuenta en la silueta:** cinco gajos con su varilla. Se caen de fuera adentro (`BREAK_ORDER`) y queda la varilla torcida. Se entiende en gris.
- **Quién lo pinta.** `MountStage` mira el estado en cada fotograma: abre los nuevos, deja medio transparente el de la pieza que se arrastra y quita los que ya no están. Del golpe sí se le avisa. Si un jefe cae sobre uno entre rondas, espera a que caiga en pantalla para enseñarlo.
- **Con la carta en la mano** se marcan en azul claro las piezas que se pueden cubrir y sale el paraguas fantasma sobre la que se apunta.
- **Carta.** Azul de chapa con el borde de acero (`.card-umbrella`) y un dibujo en SVG (`UmbrellaIcon`).
