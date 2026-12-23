# Gráficos: lo de siempre

Parte de la guía de gráficos y animación (índice en `../graficos.md`). Lo que vale para todo lo que se pinta o se anima: principios, coordenadas, pantalla completa, capas, estilo y escala del arte, cómo se anima, niveles gráficos y rendimiento.

Las referencias a "sección N" son a la numeración de antes de partir la guía (T-059): el índice (`../graficos.md`) dice en qué archivo está cada una.

## 1. Principios

- **Bonito y amigable.** Personajes simpáticos, colores alegres, formas redondeadas y reacciones exageradas. Hay libertad creativa para enemigos, escenarios y efectos mientras no cambien reglas ni balance.
- **Todo se anima.** Nada aparece ni desaparece de golpe y nada se queda quieto del todo. Si algo está en pantalla, respira, se mece, brilla o parpadea.
- **Estilo propio.** No se copia el arte de otro juego (ver el riesgo de parecido en `docs/specs/00-vision.md`).
- **La animación nunca decide reglas.** La lógica de `src/game/core/` no espera a que termine una animación: se cobra, se siembra o se daña en el acto, y la animación acompaña.
- **Bajo también tiene que verse bien.** Los niveles quitan cantidad, no cuidado.

## 3. Coordenadas y perspectiva

- La lógica trabaja en **coordenadas de tablero**, en unidades de casilla (`BoardPoint`). `x` avanza por las columnas y `y` por los carriles; el carril 0 es el del fondo. El centro de la casilla del carril 2 y la columna 3 es `{ x: 3.5, y: 2.5 }`.
- Nunca se calcula una casilla dividiendo píxeles. Para pintar se usa `perspective.toScreen(point)`. Para el puntero se usa `perspective.toBoard(...)` y luego `cellAt(...)`.
- Fuera del tablero también vale: `x < 0` es el camino, `x > 9` es el suelo corrupto. Así el decorado sigue la misma perspectiva.
- **Lo que está de pie** (plantas, enemigos, monedas, flores) se dibuja derecho, apoyado en su punto del suelo:
  - El origen va en los pies (`setOrigin(0.5, pieY / alto)`).
  - El tamaño sale de `perspective.cellWidthAt(punto)`, así que lo del fondo se ve más pequeño.
  - La profundidad es `entityDepth(y en pantalla)`, para que lo de delante tape lo de atrás.
  - Lleva una sombra en el suelo (`TEX.shadow`) con profundidad algo menor.
- **Dónde apoya cada cosa en su carril:**
  - Las plantas, en `carril + 0,62` (`PLANT_LOOK.footY`).
  - Los gusanos, en `carril + 0,64`: un pelo por delante, para que tapen a la planta que muerden.
  - Las balas vuelan a la altura del cañón del que salen (`barrelMuzzle`) sobre la línea de las plantas, con una sombrita en el suelo. Una semilla que se vuelve a pintar al cambiar la calidad no sabe de qué cañón salió y vuela a la altura del central.
- **Lo que mide en casillas pero se dibuja en píxeles de textura** (plantas, gusanos, semillas) usa 160 píxeles de diseño por casilla, el ancho de la textura de la disparadora.
- Velocidades y distancias de juego van en casillas por segundo y en casillas, en `balance.ts`.

## 4. Pantalla completa y decorado extra (ADR-0007)

- **Lo que siempre se ve:** el diseño de 1600 × 900. Todo lo jugable (césped, agujeros de los gusanos, lo que se pueda clicar) va dentro.
- **Lo que se ve según la pantalla:** alrededor hay mundo extra (`WORLD`): 360 por los lados, 360 arriba y 200 abajo.
  - En pantallas anchas se ve más jardín a la izquierda y más suelo corrupto a la derecha.
  - En pantallas altas se ve más cielo y un corte de tierra más hondo.
- **Todo decorado nuevo** (texturas fijas, partículas ambientales, nubes, bichos) cubre `WORLD`, no solo el diseño. Hay que comprobar que no se ve ningún borde recto ni ninguna zona vacía.
- **Lo que tapa el HUD:** la franja de arriba de la pantalla (bandeja de cartas a la izquierda, ronda en el centro, saldo y pausa a la derecha). Ahí solo va decorado. Por debajo de 1250 px de ancho la ronda baja a una segunda fila, y su aviso cuelga debajo unos segundos. Por encima, baja solo cuando no cabe entre la bandeja y los marcadores (cinco cartas en un portátil, o cuatro con la barra del jefe): lo mide `useHudFit`, que guarda sitio para un saldo de cinco cifras para que la ronda no cambie de fila al ganar monedas (0.33.9). Con menos de 860 px de ancho o 560 de alto (un móvil en horizontal), la ronda dice solo en cuál se está ("Ronda 3 de 10"), sin la fila de semillitas (T-012), y sube a la primera fila, al lado de los corazones; si ahí no cabe (lo mide `useHudFit` con `roundFitsBesideLives`, `src/ui/hudFit.ts`), va debajo de ellos. La sobrecarga va debajo de la pausa, pegada a la derecha (debajo de la ronda si esta bajó), y la cuenta atrás y la barra del jefe, en la segunda fila, sin bajar al césped (812 × 375 y 568 × 320): la cuenta atrás, a la izquierda de los marcadores, y la barra del jefe, pegada a la derecha (19 dic 2026, Carmine: a la izquierda tapaba "¡Que vengan!" con los jefes que esperan en el tablero); con la sobrecarga en esa esquina (Morris), a su lado. Si la ronda bajó y hay barra del jefe, la segunda fila va en línea: la cuenta atrás con solo los segundos, la ronda y la barra en lo que queda. En el móvil la bandeja, la barra del jefe y el aviso de la ronda van algo más pequeños (un 8 %, un 10 % y un 10 % menos desde el 16 dic 2026, Carmine). Para eso `.round-info` no tiene caja propia en el móvil (`display: contents`): lo que esquive el HUD mide sus piezas una a una (`.round-info > *`). La barra del jefe solo se mira (`pointer-events: none`): si alguna vez cae sobre el césped, el toque llega a la planta de debajo.
- **Lo que depende de la pantalla** se calcula con la cámara (`cameras.main.worldView`), nunca con 1600 × 900. Por ejemplo, las monedas vuelan a la esquina donde está el saldo.
- **Pausa:** congela la escena entera. Todo lo que pasa con el tiempo usa `this.time`, tweens y partículas de la escena; así la pausa lo congela sin código extra.
- **Solo en horizontal (ADR-0011):** en un móvil o una tableta en vertical (`(orientation: portrait) and (pointer: coarse)`) React tapa todo con el aviso de girar la pantalla (`RotateNotice`), el bucle de Phaser duerme (`setGameAsleep`) y la partida queda en pausa. Una ventana de escritorio estrecha no cuenta. Nada del juego se diseña para verse en vertical en un móvil.

## 9. Capas

Orden de dibujo, de atrás hacia delante (`DEPTH` en `layout.ts`):

| Capa | Qué va |
|---|---|
| `sky`, `sun`, `clouds`, `birds` | Cielo y todo lo que pasa por él |
| `land` | Textura fija: colinas, ciudad, seto, laterales, suelo del tablero (T-050), corte de tierra |
| `canopy` | Copa del árbol |
| `groundFx` | Efectos pegados al suelo: viento, sombras de nubes, brillos del suelo corrupto, rocío, haces de luz, chamuscado de una explosión, escarcha de la mina de hielo |
| `highlight - 1` | Alcance de una mina armada |
| `highlight` | Resaltado de casilla (y alcance de la mina que se va a sembrar), casilla de la planta seleccionada (T-003). Justo encima, la onda de una explosión, la diana del salto del Creeper (T-008) y el pentagrama del poema de Elk Cloner (T-026) |
| `entities + y` | Plantas, enemigos, balas (`+0,5`, delante de su planta), versos del Minstrel (`+0,6`, delante de las plantas de su carril, T-025), sombras de las monedas soltadas, flores y cristales de la mina de hielo, ordenados por su `y` en pantalla |
| `pollen - 2`, `pollen - 1` | Chispazos de Creeper preparándose y curva de puntos del salto (T-008), y la granada del poder en vuelo (T-021): pasan por encima de las plantas |
| `pollen`, `butterflies` | Partículas y bichos que flotan por encima |
| `foreground` | Matas del primer plano |
| `droppedCoins` | Monedas soltadas que esperan a que las recojan (T-010): siempre por encima de enemigos y matas, en el sitio donde cayeron, para que se vean y se puedan pulsar. Entre ellas, la de delante tapa a la de atrás (`+ y / 900`). Su sombra sigue en el suelo, con las entidades |
| `floatText - 10` | La planta que se arrastra para fusionar |
| `floatText - 4`, `floatText - 3` | "!" del aviso del salto y cuenta atrás del poema de Elk Cloner (T-026); bocadillo de un jefe (`BossBubble`) |
| `floatText - 5` | Cuenta atrás de las minas: no la tapa una planta del carril de delante |
| `floatText` | Textos flotantes (+25), rótulos del arrastre y de las cartas, y monedas volando al marcador |

## 10. Cómo se pinta el arte

- Cada pieza es una función pintora sin Phaser en un `*Art.ts` (el escenario en `sceneryArt.ts`, las plantas en `plantArt.ts`, los gusanos en `wormArt.ts`, el Creeper en `creeperArt.ts`, y uno por tropa o jefe) que recibe un contexto de Canvas 2D y su **tamaño de diseño**. Se registra con una clave en `TEX` en `textures.ts` (T-059).
- **Estilo:**
  - Degradado radial con la luz arriba a la izquierda.
  - Contorno oscuro del mismo tono.
  - Un reflejo blanco suave.
  - Detalles tiernos: ojos con brillo, mejillas sonrosadas.

- **Escala de arte (obligatorio):** las texturas se pintan a la resolución del nivel gráfico.
  - Al crear una imagen, su escala se multiplica por `artInv()`.
  - Las partículas también: `scale: { start: 1 * artInv(), ... }`.
  - `setDisplaySize(...)` no lo necesita, porque fija el tamaño en pantalla.
  - Si una escala sale de `textura.width`, tampoco: ya incluye la resolución.
  - Los textos usan el estilo de la escena (`textStyle()`), que fija `resolution` para que no se vean borrosos en Alto y Ultra.
- `shadowBlur` de Canvas no lo escala el contexto: se multiplica por la escala de arte, como en `paintCorruptionGlow`.
- Lo que no se mueve va a una textura grande pintada una vez (cielo y terreno), no a cientos de objetos.
- Las texturas muy grandes se limitan a 4096 px (límite seguro de WebGL). Si el nivel pide más, bajan algo de resolución: sus imágenes se escalan con `artInvOf(clave)` en vez de `artInv()`.

## 11. Cómo se anima

- **Reposo:** `breathe(...)` hace un ida y vuelta infinito con `Sine.InOut`. Las plantas se aplastan y estiran un poco, y se mecen. Flores, matas y la copa del árbol se balancean con fases distintas (`delay` aleatorio) para que no vayan al unísono.
- **Entradas:** con rebote (`Back.Out`, `Elastic.Out`). Ejemplos: la planta brota de la tierra con un estirón y un puñado de tierra; la moneda sale despedida, cae con `Bounce.Out` y se queda flotando y girando.
- **Salidas:** encogerse o desvanecerse en 200–300 ms, nunca un `destroy()` en seco a la vista del jugador.
- **Respuesta a acciones:** cada acción del jugador tiene una respuesta visible: partículas, texto flotante (+29) o un vuelo al marcador. La regla se aplica en el acto y la animación es solo decorado.
- **Avisos:** lo que va a desaparecer avisa antes. La moneda soltada parpadea durante el último 30 % de su vida.
- **HUD y menús (React):** transiciones y animaciones CSS.
  - La bandeja y el saldo caen al empezar.
  - **Cartas de tamaño fijo (T-010):** todas miden lo mismo (`--card-w` × `--card-h` en `.seed-tray`: 141 × 44 px, o 82 × 42 en el HUD compacto), para poder cambiar en el futuro las que se llevan sin que la bandeja baile. El nombre se corta con puntos suspensivos si no cabe; el precio siempre cabe, también el de infundir ("×3 = 225"), que en el HUD compacto baja de tamaño y parte en dos líneas. Las ranuras vacías no se pintan: la bandeja solo enseña las cartas que hay.
  - **De 861 a 1250 px de ancho (una tableta en horizontal, 0.33.9)** las cartas encogen a partes iguales lo justo para que quepan los marcadores, según el ancho y cuántas hay, nunca según el saldo. Donde el nombre ya no cabe entero (132 px o menos: cinco cartas a 1024 × 768), la carta se queda con el dibujo y el precio, como en el móvil. Una carta o un marcador nuevo se prueba también a 1024 × 768, 1280 × 720 y 1366 × 768.
  - Con menos de 860 px de ancho o 560 de alto, las cartas pierden el nombre y el HUD se aprieta para que quepan tres cartas, vidas, saldo y pausa (probado hasta 568 px).
  - **Velocidad del juego (T-048):** botón redondo entre el saldo y la pausa con la velocidad de ahora ("×1", "×1,5", "×2"); acelerado, el número y el borde van en amarillo. Por debajo de 600 px de ancho, para que quepan cuatro cartas, vidas, un saldo de cinco cifras, velocidad y pausa, el HUD junta sus columnas y los marcadores (corazones, moneda y botones) son algo más pequeños.
  - La carta elegida flota.
  - El saldo da un salto dorado al subir y rojo al bajar.
  - Los corazones de las vidas laten por turnos. El que se pierde se rompe y se apaga.
  - La pantalla de derrota entra como el menú de pausa, con un corazón que se parte en dos.
  - El panel de nivel (T-003) entra con un salto desde la planta. Al subir saltan la medallita y el nivel. Sin saldo, el precio tiembla al pulsar.
  - La ronda (T-007) cae con el resto del HUD. Su número salta al cambiar y la semillita de la ronda actual late. La cuenta atrás salta cada segundo y se pone roja en los tres últimos.
  - La tarjeta de un texto de varias líneas (el aviso de la ronda, los comentarios, la ayuda de la sobrecarga) mide lo que su línea más larga, sin hueco a la derecha: lo ajusta `useSnugText` (`src/ui/useSnugText.ts`), porque el CSS no sabe hacerlo.
  - El aviso de la ronda entra con un salto, se queda 7 s y se va. Lo lleva una animación CSS que se congela con la pausa (`.app.is-paused`). Con `prefers-reduced-motion` lo quita un temporizador.
  - Una carta recién desbloqueada entra en la bandeja con un salto y brilla tres veces. La animación va en un envoltorio (`.card-slot`) y no en la carta, que ya anima su `transform` al estar elegida.
  - **Aviso de desbloqueo (T-009, `UnlockModal`).** Velo dorado con rayos que giran despacio detrás de la tarjeta, que tiene el borde dorado y un halo que late. "¡YA LO TIENES!" entra de un salto y un brillo le cruza las letras cada poco. Debajo, una fila por cosa nueva con su dibujo (los iconos de las cartas, `CardIcon`, que se balancean; una flecha dorada para subir de nivel y la medallita del tope) que entran una tras otra. Destellos como los de la victoria. El juego queda en pausa detrás (también se congela el aviso de una línea de la ronda).
  - En el tope de nivel de la ronda (T-009), el panel de nivel dice "Máximo" y, si el tope fuera a subir en otra ronda, lo dice en dorado ("Tope 5: sube en la ronda 7"). En el brote 1 el tope ya no sube (T-010).
  - **Ficha de información (T-010):** entra con un salto, la foto cae girando a su sitio, la barra de vida se llena y los estados saltan uno tras otro. El juego queda en pausa detrás. Detalle en la sección 8.
  - La pantalla de victoria entra como la de derrota, con una copa con un brote que salta y destellos que titilan.
  - **Brain (T-039):** su barra va en rosa sobre morado, con un cerebro en miniatura bajo su cúpula, y dice si está oculto ("Oculto", en verde, con el borde discontinuo y la carita en silueta) o descubierto ("¡Descubierto!"); marca dónde entra en la fase 2 y entonces se pone roja. Su semillita de ronda es un cerebro. Derrotado, dice "¡Formateado!".
  - **Elk Cloner (T-026):** su barra va en azul y oro, con un disquete en miniatura por cara (etiqueta, ojos que parpadean y el aro del centro), el rótulo en letra de libro ("Poema en 2 versos", "¡Poema entero!") y, debajo, una nota por verso hasta el poema (una pastilla más larga) que se encienden al recitar; mientras anuncia el poema, la barra brilla en dorado y late. En pantallas bajas (un móvil en horizontal) no lleva la fila de notas. Su semillita de ronda es un disquete. Derrotado, dice "¡Silenciado!".
  - **Jefe (T-008):** en la ronda del jefe la ronda dice su número como las demás (el aviso "Combate final" se quitó el 22 nov 2026) y su semillita es una pantallita de monitor. La barra del Creeper (`BossBar`) entra con un salto bajo la ronda: monitor en miniatura que parpadea, nombre, fase y vida con una marca por umbral de salto (las gastadas, apagadas). Lo que pierde se queda un momento en claro y luego se va. En la fase 2 se pone roja y su halo late; derrotado, dice "¡Atrapado!".
  - El menú de pausa entra con un pequeño rebote.
  - La pantalla de carga muestra un brote que crece.
  - **Aviso de girar la pantalla (ADR-0011, `RotateNotice`):** fondo de la carga, un móvil de pie que gira con un rebote hasta ponerse de lado, con una flecha dorada curva que se dibuja marcando el sentido. El jardín de su pantalla (cielo, sol, brote y gusanito) está pintado en horizontal: de pie sale tumbado y apagado; al girar queda derecho, se ilumina y el brote salta. Debajo, "Gira la pantalla", la explicación y, si hay partida, "Tu partida te espera en pausa". Tapa también la pausa y la carga.
  - Con `prefers-reduced-motion` las animaciones CSS se apagan.
- **Duraciones orientativas:** reacciones de 150 a 450 ms, reposo de 0,9 a 3,5 s por ciclo y cielo de 15 a 120 s.

## 12. Niveles gráficos (ADR-0006)

Todo efecto nuevo se engancha a un ajuste del perfil (`QualityProfile`):

| Si el efecto es... | Usa |
|---|---|
| Partículas ambientales | `frequency: base / quality.particles`; con un temporizador propio, `fx.ambientDelay(base)` (brasas de la planta de fuego, chispas de la mecha) |
| Partículas de respuesta a una acción | `effectCount(base)` en la escena: menos en Bajo, nunca cero |
| Más o menos bichos, nubes, flores... | `amount(base, quality.life, mínimo)` |
| Un brillo aditivo (`BlendModes.ADD`) | Solo si `quality.glows` |
| Un adorno extra sin función (destellos, haces) | Solo si `quality.extras` |
| Un filtro de cámara o de objeto | Solo si `quality.postFx`, y solo filtros de una lectura por píxel |

- Prohibidos los filtros de muchas lecturas por píxel (bokeh, tilt-shift, blur grande) a pantalla completa.
- Hay que probar en **Bajo** (¿se sigue leyendo bien?) y en **Ultra** (¿aguanta y se ve mejor, no más oscuro?).
- Para medir: menú de pausa (Esc o P) > Ajustes > "Mostrar FPS".

## 13. Rendimiento

- **Presupuesto (T-002):** con 60 enemigos y 20 plantas, el juego sigue fluido en Medio.
- **Tope de enemigos (T-042, ADR-0025):** nunca hay más de 60 a la vez (`CROWD` en `balance.ts`): lo que no cabe espera fuera. Un efecto por enemigo tiene que aguantar 60 a la vez en Bajo, en un móvil.
- **Prueba de rendimiento:** en `npm run dev`, la tecla `H` siembra gratis las cuatro primeras columnas (20 disparadoras) y suelta 60 gusanos con mucha vida. Se mide con "Mostrar FPS".
- Medido el 19 nov 2026 en un equipo sin GPU (Chromium con render por software): el JavaScript ocupa un 5 % del tiempo, igual con la prueba que sin ella. Lo que cuesta es rellenar píxeles.
- **Prueba de rendimiento (T-060):** `/tests/rendimiento.html` pasa escenas fijas (la prueba H, Morris con la sobrecarga, tropas teñidas, minas, auras, ×2, portada e Invernadero) y da fps, percentiles, el 1 % más lento, fotogramas largos, llamadas de dibujo y texturas o shaders creados a mitad de partida (`desarrollo.md`). Meta (RD-02): en la RTX 4060, Ultra con el 1 % más lento por encima de 50 fps en todas. Medido el 11 dic 2026 (0.18.3): el código del juego es un 3–4 % del tiempo y el recolector de basura menos del 1 %; las llamadas de dibujo no cuestan (diez veces más dan lo mismo). En una gráfica integrada, Ultra no llega a 60: es relleno.
- **Nada se pinta, se tiñe ni se compila en mitad de un ataque.** Las texturas se pintan en `registerTextures`; las variantes de color de las tropas del brote, en `pretintOutbreak` (`troopPretint.ts`); los shaders del lote de Phaser, en `warmBatchShaders` (`shaderWarmup.ts`). Una textura nueva que solo se crea al ocurrir algo en la partida da un tirón: se prepara al crear la escena.
- El coste está en rellenar píxeles, no en JavaScript. Hay que evitar capas grandes transparentes: el cielo y el terreno ya se recortaron a lo que se ve.
- Un `Graphics` redibujado en cada frame solo para pocos polígonos (el viento dibuja 8).
- Los enemigos y las balas, si son muchos, conviene que sean imágenes de una textura compartida, no `Graphics`.
- Nada de `setInterval` ni `setTimeout` en escenas: usar `this.time` y los tweens, que se pausan y se limpian con la escena. La excepción es la medición de fps, que necesita tiempo real.

## Listas de comprobación

### Efecto nuevo
- [ ] Aparece y desaparece con animación.
- [ ] Respeta `artInv()` y su ajuste de calidad.
- [ ] No bloquea ni retrasa la regla que acompaña.
- [ ] Si crea una textura o un tinte al ocurrir algo, se prepara al crear la escena (T-060).
- [ ] Una animación del HUD que se repite sin fin solo mueve y funde (`transform`, `opacity`): una sombra, un filtro o un color animados se repintan en cada fotograma.
