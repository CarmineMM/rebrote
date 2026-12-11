# [Rendimiento] Más FPS y menos bajones, sin bajar la calidad

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna (mejor después de T-059: tocan los mismos archivos y no deben ir en paralelo)
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 11 dic 2026

## 1. Contexto

El juego tiene bajones de FPS y hace falta un equipo algo potente para moverlo en Ultra. Carmine pide optimizarlo si se puede, con una condición firme: no se baja la calidad de las animaciones, los efectos, la experiencia ni el sonido. A cambio, el juego puede pesar más: es preferible que tarde más en cargar la primera vez, o en instalarse, a que vaya lento. Toda propuesta se mide, y la que baje la calidad se descarta.

Hoy (comprobado el 11 dic 2026, en 0.18.2):

- **Niveles gráficos (ADR-0006):** Bajo, Medio, Alto y Ultra en `QUALITY_PROFILES` (`src/game/view/quality.ts:37`). Ultra pinta al doble de resolución (`renderScale` 2), con partículas ×1,6, vida ×1,4 y filtros de cámara. El modo automático nunca propone Ultra y baja un nivel si la mediana queda por debajo de 45 fps (`AUTO_MIN_FPS`, `quality.ts:110`). Nunca sube solo.
- **Resolución.** El lienzo mide lo que se ve por `renderScale` (`src/game/createGame.ts:31`, `fitCamera` en `src/game/scenes/sceneKit.ts:17`). En 16:9 y Ultra son 3200 × 1800, 5,76 millones de píxeles, tenga la pantalla los que tenga. El tablero no lee `devicePixelRatio` (solo lo hace la cinemática, `src/ui/story/CinematicOverlay.tsx:192`). En una pantalla de 1920 × 1080 se pintan 2,8 píxeles por cada uno que se ve.
- **Filtros de Ultra.** `applyPostFx` (`sceneKit.ts:39`) añade dos filtros a la cámara, matriz de color y viñeta. Cuántas pasadas de pantalla completa cuestan no está medido.
- **Texturas.** Todo el arte se pinta con código al crear la escena, cada pieza en su propio lienzo (`paintTexture`, `src/game/view/textures.ts:519`; 126 llamadas de pintado). No hay atlas. Un gusano son varias imágenes de texturas distintas (cabeza, anillos, casco, placas, sombra, medalla, `src/game/view/wormView.ts:466` a `:500`) ordenadas por profundidad con las de los demás. Cuántas llamadas de dibujo salen por fotograma no está medido.
- **Texturas pintadas a mitad de partida.** El tinte de una tropa que vuelve en otro brote (`variantTexture`, `textures.ts:538`) se calcula píxel a píxel en la CPU la primera vez que esa tropa sale al tablero (`wormView.ts:280`, `src/game/view/bugView.ts:193`), en pleno ataque de los brotes 4 y 5. Es candidato a bajón.
- **Efectos que nacen y mueren.** Cada aro, destello y texto flotante crea un objeto y lo destruye al acabar (`src/game/view/effects.ts:431`, `:446`, `:469`, `:485`). No hay reciclado de objetos en `src/game/`. Las partículas sí comparten emisor (`effects.ts:62`).
- **Brillos y auras.** Hay 33 sitios que fijan el modo de mezcla, casi todos aditivo cuando el nivel tiene brillos; diez están en el escenario (`src/game/view/ambience.ts`). El aura de un gusano de nivel alto son un halo, velos y motas por gusano (`src/game/view/wormAura.ts:45` a `:53`, `:124`), y puede haber 60 gusanos a la vez (`CROWD`, ADR-0025).
- **Animación.** Hay 273 sitios que crean tweens en `src/game/` y `src/ui/`; 47 son bucles sin fin en `src/game/view/`.
- **Reglas.** El combate es una simulación pura (ADR-0008): cada paso crea un estado nuevo. `substep` copia la rejilla de plantas en cada paso (`src/game/core/combat.ts:776`). Cuánta basura deja por segundo no está medido.
- **Aviso al HUD.** En cada fotograma, `advance` (`src/game/scenes/BoardScene.ts:947`) monta los datos de la ronda, el jefe, la sobrecarga y los inventos y los pasa por `JSON.stringify` para saber si cambiaron (`BoardScene.ts:2374`, `:2974`, `:3034`). Con una planta seleccionada, además, manda el panel en cada fotograma (`BoardScene.ts:605`).
- **HUD (React) encima del lienzo.** `src/styles.css` tiene 234 `@keyframes`, 190 `box-shadow`, 66 `filter` y ningún `will-change`. Los dos `backdrop-filter` son de la pausa y de la ruta (`styles.css:862`, `:2124`), no de la partida. Lo que cuesta componer el HUD sobre el lienzo no está medido.
- **Cómo se mide hoy.** `FpsMeter` (`sceneKit.ts:53`) da la media de fps de cada segundo: una media no enseña los bajones. La prueba de rendimiento es la tecla H (`BoardScene.ts:880`, `stressTest` en `:919`): 20 disparadoras y 60 gusanos. No hay contador de llamadas de dibujo ni de tiempo por fotograma.
- **Lo ya medido.** `graficos.md`, sección 13 (hoy en `docs/guias/graficos/base.md`, T-059): en un equipo sin GPU, el JavaScript ocupa un 5 % y lo caro es rellenar píxeles. En T-048, la prueba H dio 60 FPS en Bajo y en Ultra en una RTX 4060. Con una GPU de verdad no se sabe qué pesa más, ni en qué equipo ni en qué momento salen los bajones.
- **El equipo de desarrollo no tiene GPU.** Es una VM con render por software: sus fps no valen para criterios de rendimiento. Lo que pide GPU lo mide Carmine.
- **Peso.** `dist/` ocupa 16 MB, 13 de ellos audio. El código son 920 792 bytes (`index`), 1 367 256 (`phaser`) y 218 773 (`react`). La caché de instalación admite archivos de hasta 4 MB (`PRECACHE_MAX_BYTES`, `src/pwa/manifest.ts:52`). La pantalla de carga existe (`.loading`, `src/App.tsx:754`).
- **Sonido.** Los efectos se bajan y decodifican en un rato libre tras arrancar (`src/game/audio/sfx.ts:81`, `:307`).

Docs relacionados: ADR-0004, ADR-0006 (niveles gráficos), ADR-0007, ADR-0008, ADR-0021 (instalable), ADR-0025 (tope de enemigos), `docs/guias/graficos/base.md` secciones 12 y 13, T-048.

## 2. Objetivos

1. **Saber dónde se va el tiempo.** Una prueba que cualquiera pasa en su equipo y que da los bajones, no solo la media.
2. **Menos bajones.** Lo que hoy se calcula en mitad de la partida se hace antes, durante la carga.
3. **Más FPS en el mismo equipo.** Sobre todo en Ultra y en los momentos de más carga.
4. **La misma calidad.** Mismas animaciones, mismos efectos, misma experiencia y mismo sonido en los cuatro niveles.
5. **Solo lo que funciona.** Cada propuesta se mide antes y después. La que no mejora, o baja la calidad, se descarta y se anota.

## 3. Alcance

**Incluye:**

- Una página de prueba de rendimiento en `tests/` con escenas fijas y una tabla de resultados que se copia.
- La medición de partida en los equipos de referencia (RD-01).
- Los candidatos de la sección 7, cada uno con un interruptor mientras dura la task para compararlo en el mismo equipo y en la misma sesión.
- Cargar más al principio si quita trabajo de la partida, con la pantalla de carga enseñando que avanza.
- La comprobación de calidad de cada candidato (sección 5, "Calidad del juego").
- Las docs: `graficos/base.md` (secciones 12 y 13 y la lista "Efecto nuevo"), un ADR si una técnica cambia cómo se pinta, y la consecuencia en ADR-0006.

**No incluye:**

- Bajar cualquier valor de `QUALITY_PROFILES`, quitar un efecto, acortar una animación o reducir partículas, en ningún nivel.
- Tocar los archivos de `public/audio/`, su formato o su calidad, ni los límites de voces de `SFX`.
- Cambiar reglas, balance o guion. `npm run sim` da la misma tabla.
- Que el modo automático proponga Ultra o suba de nivel solo: si la medición lo aconseja, va a una task propia.
- Cambiar de motor, pasar a WebGPU o mover la simulación a un worker: si la medición dice que hace falta, se propone en un ADR y una task aparte.
- Rendimiento de las galerías, el catálogo y las páginas de `tests/`.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RD-01 | ¿En qué equipos se mide y dónde se notan los bajones? Hace falta el dato: equipo, navegador, resolución y hercios de la pantalla, nivel gráfico y en qué momento (qué brote, qué ronda, qué pasa en pantalla) | a) El equipo de Carmine con GPU, uno modesto sin GPU dedicada y un móvil; b) solo el de Carmine | a) | Carmine |
| RD-02 | ¿Cuál es la meta? | a) En el equipo de referencia, Ultra a los fps de la pantalla con el 1 % de fotogramas más lentos por encima de 50 fps en todas las escenas de la prueba; b) solo "mejor que antes"; c) otra cifra | a) | Carmine |
| RD-03 | ¿Cuánto tiene que mejorar un candidato para quedarse? | a) Un 5 % o más en el fotograma del percentil 95 o en el 1 % más lento, en al menos una escena y sin empeorar ninguna, con la mediana de tres pasadas; b) cualquier mejora medible | a) | Carmine |
| RD-04 | En Ultra el lienzo pinta 3200 × 1800 aunque la pantalla tenga menos. ¿Se puede poner de tope los píxeles reales de la pantalla? Pintar de más suaviza los bordes: quitarlo puede notarse | a) No se toca: es parte de Ultra; b) tope en los píxeles de la pantalla, solo si Carmine no ve diferencia en la comparación lado a lado; c) tope en 1,5 veces los de la pantalla | b), con la comparación delante | Carmine |
| RD-05 | ¿Cuánto más puede pesar y tardar en cargar? | a) Hasta 10 MB más de descarga y hasta 5 s más de carga la primera vez en el equipo modesto; b) sin tope; c) otras cifras | a) | Carmine |
| RD-06 | Si la carga se alarga, ¿qué enseña la pantalla de carga? | a) El brote de siempre con una barra de avance, sin texto nuevo; b) el brote con una frase que cambia ("Pintando el jardín...", en los dos idiomas); c) como hoy | a) | Carmine |
| RD-07 | ¿Quién da por buena la calidad de cada candidato? | a) Capturas iguales por comparación automática y, además, Carmine mira cada candidato lado a lado antes de que se quede; b) solo la comparación automática | a) | Carmine |
| RD-08 | En pantallas de 120 o 144 Hz el juego pinta a esos hercios. ¿Cuenta como bajón no llegar a ellos? | a) Sí: la meta son los fps de la pantalla; b) no: la meta son 60 fps estables y lo que pase de ahí es de regalo | b) | Carmine |

## 5. Criterios de aceptación

### Prueba de rendimiento

- [ ] Existe `/tests/rendimiento.html` (solo con `npm run dev`, regla 16). Lanza una tras otra las escenas fijas de la sección 7, cada una en los niveles gráficos elegidos, con las mismas semillas en cada pasada.
- [ ] De cada escena da: fps medianos, duración del fotograma mediano, del percentil 95 y del 99, fps del 1 % de fotogramas más lentos, número de fotogramas de más de 33 ms, llamadas de dibujo por fotograma, milisegundos de JavaScript por fotograma y objetos vivos en la escena.
- [ ] Mide en tiempo real (`performance.now()`), no con el reloj de Phaser (ADR-0006).
- [ ] La tabla se copia con un botón, con el equipo, el navegador, la resolución y la versión del juego.
- [ ] La medida de partida de cada equipo de RD-01 está anotada en la task antes de aplicar ningún candidato.

### Candidatos

- [ ] Cada candidato de la sección 7 tiene su fila en la tabla de resultados: qué se probó, medida antes, medida después, comprobación de calidad y veredicto.
- [ ] Mientras dura la task, cada candidato se enciende y se apaga desde la página de prueba, para compararlo en el mismo equipo y en la misma sesión.
- [ ] Un candidato se queda solo si cumple RD-03 y pasa la comprobación de calidad.
- [ ] Un candidato descartado está revertido, sin restos en el código, y anotado con su motivo.
- [ ] Al cerrar la task no queda ningún interruptor de candidato en el juego.

### Bajones

- [ ] Durante un ataque no se pinta ni se tiñe ninguna textura: todas las del brote, con sus variantes de color, están listas antes de que salga el primer enemigo.
- [ ] En las escenas de la prueba, con los candidatos aceptados, hay menos fotogramas de más de 33 ms que en la medida de partida, en cada equipo de RD-01.
- [ ] La meta de RD-02 se cumple en el equipo de referencia, o la task anota qué falta y por qué.

### Calidad del juego

- [ ] Un test fija los valores de `QUALITY_PROFILES`: ninguno cambia en esta task.
- [ ] Las texturas del arte son las mismas: para cada clave, la imagen pintada antes y después coincide píxel a píxel, en Bajo y en Ultra. Si un candidato junta texturas en una mayor, se compara cada pieza recortada.
- [ ] Para cada candidato aceptado hay capturas del mismo instante, con el tiempo parado, antes y después, en Bajo y en Ultra, de al menos: el tablero lleno de la prueba H, una explosión de mina, un jefe y la portada. No hay diferencia visible.
- [ ] Ninguna duración, curva ni retraso de animación cambia, ni el número de partículas de ningún efecto.
- [ ] `public/audio/` no cambia (ni un byte) y `SFX` en `src/game/config/audio.ts` tampoco. Los sonidos suenan en el mismo momento que antes.
- [ ] La pausa sigue congelándolo todo y, al cambiar de calidad o de idioma, la partida continúa (ADR-0006, ADR-0007).
- [ ] Carmine ha dado por buena la calidad según RD-07.

### Carga e instalación

- [ ] Si la carga crece, queda dentro de RD-05 y la pantalla de carga se comporta según RD-06.
- [ ] El juego instalado sigue funcionando sin conexión: lo nuevo que haga falta está en `PRECACHE_GLOBS` y cabe en `PRECACHE_MAX_BYTES`, o el tope se sube con su motivo (ADR-0021).
- [ ] La partida guardada y el progreso no cambian de forma: `SAVE_VERSION` y `PROGRESS_VERSION` siguen igual.

### Calidad

- [ ] `npm run sim` da la misma tabla que antes de la task.
- [ ] Probado en horizontal a 812 × 375 y 568 × 320, en Bajo: el juego va igual o mejor que antes.
- [ ] Docs: `graficos/base.md` (secciones 12 y 13: la prueba nueva, el presupuesto y las técnicas que se quedan), la lista "Efecto nuevo" si alguna técnica obliga a algo, ADR nuevo si cambia cómo se pinta, y `CLAUDE.md` si aparece un comando o una regla.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12, parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Medir en el equipo equivocado.** En la VM de desarrollo todo es rellenar píxeles por software. Allí solo valen las medidas que no dependen de la GPU: milisegundos de JavaScript, llamadas de dibujo, objetos vivos y basura. Los fps los da Carmine en sus equipos.
- **Ruido.** Dos pasadas no dan lo mismo. Cada escena se pasa tres veces y se usa la mediana; una mejora menor que la diferencia entre pasadas no cuenta.
- **Desarrollo y build no rinden igual.** La página de prueba y la tecla H solo existen con `npm run dev`. La comprobación final se hace también en el build (`npm run build` y `npm run preview`), jugando una ronda cargada de verdad con "Mostrar FPS".
- **Atlas y bordes.** Al juntar texturas, una pieza puede coger color de su vecina al escalarse. Hace falta margen entre piezas y mirar los bordes en Ultra y con el gusano más pequeño.
- **Texturas grandes.** En Ultra las texturas van al doble y hay un tope de 4096 px (`MAX_TEXTURE_SIZE`, `textures.ts:505`). Un atlas no puede pasar del tope del aparato: en móviles puede ser menor.
- **Memoria.** Pintar todo al cargar y reciclar objetos gasta más memoria. En un móvil modesto, quedarse sin memoria recarga la página: se prueba en Bajo en el móvil de RD-01.
- **Reciclar objetos.** Un objeto reciclado que conserva un tinte, una escala o un tween del uso anterior se ve mal. Cada uno se restablece al sacarlo, y se comprueba con la captura.
- **Tocar el combate.** Cualquier cambio en `src/game/core/` para dejar menos basura tiene que dar el mismo estado paso a paso: tests y `npm run sim` idénticos. Si no, se descarta.
- **Avisos al HUD.** Si se deja de avisar en cada fotograma, el HUD no puede quedarse atrás: la cuenta atrás, la barra del jefe y la sobrecarga cambian en el mismo fotograma que hoy.
- **Tope de resolución (RD-04).** En una pantalla de 4K, Ultra ya pinta menos píxeles de los que tiene la pantalla: el tope no puede subir la resolución ni cambiar el aspecto allí.
- **Pestaña en segundo plano y móvil en vertical.** El juego duerme (ADR-0011). La prueba no cuenta esos fotogramas.
- **Velocidad ×2 (T-048).** Hay hasta el doble de efectos a la vez. Es una de las escenas de la prueba.
- **Choque con T-059.** Las dos tocan `BoardScene.ts` y `textures.ts`. No se hacen a la vez.
- **Puede que no haya nada grande que ganar.** Si la medición dice que el juego ya va al límite del equipo, la task se cierra con la prueba, los bajones de carga quitados y la lista de lo descartado. Eso también es un resultado.

## 7. Objetivo final con ejemplos

En el equipo donde hoy hay bajones, la misma partida va más fluida y se ve y suena exactamente igual. La primera carga puede tardar algo más.

Escenas fijas de la prueba:

| # | Escena | Por qué |
|---|---|---|
| E1 | La prueba H: 20 disparadoras y 60 gusanos con mucha vida | El presupuesto de siempre (`graficos/base.md`, sección 13) |
| E2 | Brote 4, ronda de Morris con la sobrecarga encendida y 60 enemigos | El momento con más tropas y rayas del acelerado |
| E3 | Brote 5, tropas con el tinte de Michelangelo saliendo por primera vez | El tinte que hoy se calcula a mitad del ataque |
| E4 | Seis minas y una granada que explotan seguidas sobre un grupo | Picos de efectos, aros y textos |
| E5 | 60 gusanos de nivel 20 con aura | Brillos aditivos por enemigo |
| E6 | E1 a velocidad ×2 | El doble de eventos por segundo |
| E7 | La portada y el refugio del Invernadero | Lo primero que ve el jugador |

Candidatos (hipótesis: ninguno está probado; se miden en este orden):

| # | Candidato | Qué ataca | Riesgo para la calidad |
|---|---|---|---|
| C1 | Pintar y teñir todas las texturas del brote durante la carga, también las variantes de color | Bajones al salir una tropa nueva | Ninguno: son las mismas texturas, antes |
| C2 | Calentar la GPU en la carga: dibujar una vez cada textura y cada mezcla fuera de pantalla | Bajón la primera vez que sale cada cosa | Ninguno |
| C3 | Juntar las texturas pequeñas en pocas texturas grandes (atlas), en la carga | Llamadas de dibujo | Bordes entre piezas |
| C4 | Los dos filtros de Ultra en una sola pasada | Pasadas a pantalla completa en Ultra | El color tiene que salir idéntico |
| C5 | Reciclar aros, destellos, textos flotantes, balas y monedas en vez de crearlos y destruirlos | Basura y pausas del recolector | Restos del uso anterior |
| C6 | Avisar al HUD solo cuando algo cambia, sin `JSON.stringify` en cada fotograma | JavaScript por fotograma | El HUD no puede retrasarse |
| C7 | Menos copias por paso en el combate, con el mismo resultado | Basura | Ninguno si los tests y la simulación dan lo mismo |
| C8 | Animaciones del HUD que solo mueven y funden (sin animar sombras ni filtros) y `contain` en sus cajas | Composición del HUD sobre el lienzo | La animación tiene que verse igual |
| C9 | Capas del escenario que no se mueven, pintadas juntas en una sola textura | Relleno de píxeles y llamadas | Lo que se mece tiene que seguir meciéndose |
| C10 | Mipmaps en las texturas que se pintan más pequeñas que su tamaño (gusanos del fondo) | Lectura de texturas y parpadeo de bordes | Puede verse algo más suave: lo decide Carmine |
| C11 | Tope de resolución de RD-04 | Píxeles pintados de más en Ultra | Solo si Carmine no ve diferencia |
| C12 | Ajustes del render de Phaser (tamaño de lote, texturas por lote) | Llamadas de dibujo | Ninguno |

Ejemplos de veredicto (las cifras son de ejemplo, no medidas):

| Candidato | Antes | Después | Calidad | Veredicto |
|---|---|---|---|---|
| C1 en E3 (caso feliz) | 9 fotogramas de más de 33 ms al salir las tropas | 0; la carga tarda 0,8 s más | Texturas idénticas | Se queda |
| C3 en E1 (caso feliz) | 310 llamadas de dibujo, percentil 95 de 21 ms | 40 llamadas, percentil 95 de 15 ms | Capturas iguales | Se queda |
| C11 en E1, pantalla de 1920 × 1080 (caso límite) | 48 fps en Ultra | 60 fps | Carmine ve los bordes de las hojas algo más duros | Se descarta: baja la calidad |
| C7 en E2 (caso de descarte) | 2,1 ms de JavaScript por fotograma | 2,0 ms: dentro del ruido | Igual | Se descarta: no llega al 5 % de RD-03 |
| C5 en E4 (caso de error) | 14 fotogramas largos | 3, pero un aro sale con el tinte del anterior | Captura distinta | No se queda hasta corregirlo; si no se puede, se descarta |

## 8. Cómo probarlo (QA)

1. `npm run dev`, abrir `/tests/rendimiento.html` en el equipo de referencia y lanzar la prueba en Ultra. Copiar la tabla y compararla con la de partida anotada en la task.
2. Repetirlo en el equipo modesto en Medio y en el móvil, en horizontal, en Bajo.
3. Jugar con `?brote=5` y "Mostrar FPS": al salir las primeras tropas teñidas no hay tirón.
4. Jugar el brote 4 hasta Morris con la N: con la sobrecarga encendida el juego va fluido en Ultra.
5. Poner la velocidad en ×2 y sembrar muchas disparadoras: sin tirones.
6. Mirar lado a lado las capturas de antes y después de cada candidato aceptado, en Bajo y en Ultra: no se distinguen.
7. Escuchar una ronda entera: los disparos, las explosiones y la música suenan como antes y a su tiempo.
8. Pausar, cambiar la calidad y el idioma a mitad de partida: la partida sigue donde estaba.
9. `npm run build` y `npm run preview`: instalar el juego, cortar la conexión y abrirlo. Carga, enseña el avance y se juega.
10. Leer la tabla de resultados de la task: cada candidato tiene sus dos medidas, su comprobación de calidad y su veredicto.
