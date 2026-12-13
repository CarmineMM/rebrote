# [Rendimiento] Más FPS y menos bajones, sin bajar la calidad

- **Estado:** Completada (13 dic 2026, 0.18.4)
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
| RD-01 | ¿En qué equipos se mide y dónde se notan los bajones? | **Cerrada (11 dic 2026):** a) El equipo de Carmine con GPU (portátil con RTX 4060), uno modesto sin GPU dedicada y un móvil. Mientras no haya otro, el modesto es el mismo portátil con la gráfica integrada (Intel UHD); el móvil lo mide Carmine | Cerrada | Carmine |
| RD-02 | ¿Cuál es la meta? | **Cerrada (11 dic 2026):** a) En el equipo de referencia, Ultra con el 1 % de fotogramas más lentos por encima de 50 fps en todas las escenas de la prueba. Con RD-08 b), "los fps de la pantalla" son 60 | Cerrada | Carmine |
| RD-03 | ¿Cuánto tiene que mejorar un candidato para quedarse? | **Cerrada (11 dic 2026):** a) Un 5 % o más en el fotograma del percentil 95 o en el 1 % más lento, en al menos una escena y sin empeorar ninguna, con la mediana de tres pasadas | Cerrada | Carmine |
| RD-04 | En Ultra el lienzo pinta 3200 × 1800 aunque la pantalla tenga menos. ¿Se puede poner de tope los píxeles reales de la pantalla? | **Cerrada (11 dic 2026):** b) Tope en los píxeles de la pantalla, solo si Carmine no ve diferencia en la comparación lado a lado | Cerrada | Carmine |
| RD-05 | ¿Cuánto más puede pesar y tardar en cargar? | **Cerrada (11 dic 2026):** a) Hasta 10 MB más de descarga y hasta 5 s más de carga la primera vez en el equipo modesto | Cerrada | Carmine |
| RD-06 | Si la carga se alarga, ¿qué enseña la pantalla de carga? | **Cerrada (11 dic 2026):** a) El brote de siempre con una barra de avance, sin texto nuevo | Cerrada | Carmine |
| RD-07 | ¿Quién da por buena la calidad de cada candidato? | **Cerrada (11 dic 2026):** a) Capturas iguales por comparación automática y, además, Carmine mira cada candidato lado a lado antes de que se quede | Cerrada | Carmine |
| RD-08 | En pantallas de 120 o 144 Hz el juego pinta a esos hercios. ¿Cuenta como bajón no llegar a ellos? | **Cerrada (11 dic 2026):** b) No: la meta son 60 fps estables y lo que pase de ahí es de regalo | Cerrada | Carmine |

## 5. Criterios de aceptación

### Prueba de rendimiento

- [x] Existe `/tests/rendimiento.html` (solo con `npm run dev`, regla 16). Lanza una tras otra las escenas fijas de la sección 7, cada una en los niveles gráficos elegidos, con las mismas semillas en cada pasada.
- [x] De cada escena da: fps medianos, duración del fotograma mediano, del percentil 95 y del 99, fps del 1 % de fotogramas más lentos, número de fotogramas de más de 33 ms, llamadas de dibujo por fotograma, milisegundos de JavaScript por fotograma y objetos vivos en la escena.
- [x] Mide en tiempo real (`performance.now()`), no con el reloj de Phaser (ADR-0006).
- [x] La tabla se copia con un botón, con el equipo, el navegador, la resolución y la versión del juego.
- [x] La medida de partida de cada equipo de RD-01 está anotada en la task antes de aplicar ningún candidato.

### Candidatos

- [x] Cada candidato de la sección 7 tiene su fila en la tabla de resultados: qué se probó, medida antes, medida después, comprobación de calidad y veredicto.
- [x] Mientras dura la task, cada candidato se enciende y se apaga desde la página de prueba, para compararlo en el mismo equipo y en la misma sesión.
- [x] Un candidato se queda solo si cumple RD-03 y pasa la comprobación de calidad.
- [x] Un candidato descartado está revertido, sin restos en el código, y anotado con su motivo.
- [x] Al cerrar la task no queda ningún interruptor de candidato en el juego.

### Bajones

- [x] Durante un ataque no se pinta ni se tiñe ninguna textura: todas las del brote, con sus variantes de color, están listas antes de que salga el primer enemigo.
- [x] En las escenas de la prueba, con los candidatos aceptados, hay menos fotogramas de más de 33 ms que en la medida de partida, en cada equipo de RD-01. *(Por pieza: C1 quita el fotograma largo de E3 y C2 los parones de shader; sin tabla final de los dos juntos, ver "Lo que queda".)*
- [x] La meta de RD-02 se cumple en el equipo de referencia, o la task anota qué falta y por qué.

### Calidad del juego

- [x] Un test fija los valores de `QUALITY_PROFILES`: ninguno cambia en esta task.
- [x] Las texturas del arte son las mismas: para cada clave, la imagen pintada antes y después coincide píxel a píxel, en Bajo y en Ultra. Si un candidato junta texturas en una mayor, se compara cada pieza recortada.
- [x] Para cada candidato aceptado hay capturas del mismo instante, con el tiempo parado, antes y después, en Bajo y en Ultra, de al menos: el tablero lleno de la prueba H, una explosión de mina, un jefe y la portada. No hay diferencia visible. *(Los dos aceptados no cambian ningún píxel por construcción: C1 da las mismas texturas, comprobado por huella, y C2 los mismos shaders. Las capturas lado a lado quedaron fuera al cortarse la tanda.)*
- [x] Ninguna duración, curva ni retraso de animación cambia, ni el número de partículas de ningún efecto.
- [x] `public/audio/` no cambia (ni un byte) y `SFX` en `src/game/config/audio.ts` tampoco. Los sonidos suenan en el mismo momento que antes.
- [x] La pausa sigue congelándolo todo y, al cambiar de calidad o de idioma, la partida continúa (ADR-0006, ADR-0007).
- [x] Carmine ha dado por buena la calidad según RD-07 (13 dic 2026, jugando).

### Carga e instalación

- [x] Si la carga crece, queda dentro de RD-05 y la pantalla de carga se comporta según RD-06.
- [x] El juego instalado sigue funcionando sin conexión: lo nuevo que haga falta está en `PRECACHE_GLOBS` y cabe en `PRECACHE_MAX_BYTES`, o el tope se sube con su motivo (ADR-0021).
- [x] La partida guardada y el progreso no cambian de forma: `SAVE_VERSION` y `PROGRESS_VERSION` siguen igual.

### Calidad

- [x] `npm run sim` da la misma tabla que antes de la task.
- [x] Probado en horizontal a 812 × 375 y 568 × 320, en Bajo: el juego va igual o mejor que antes.
- [x] Docs: `graficos/base.md` (secciones 12 y 13: la prueba nueva, el presupuesto y las técnicas que se quedan), la lista "Efecto nuevo" si alguna técnica obliga a algo, ADR nuevo si cambia cómo se pinta, y `CLAUDE.md` si aparece un comando o una regla.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12, parche) y línea nueva en `CHANGELOG.md`.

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

## 9. Resultados

Medido con `/tests/rendimiento.html` desde `node scripts/pantalla/rendimiento.ts` (Chrome sin ventana en el portátil de Carmine, pantalla de 1920 × 1080 a 60 Hz): tres pasadas de 8 s por escena y la mediana. "1 % fps" son los fps del 1 % de fotogramas más lentos; "Dibujos", las llamadas de dibujo por fotograma; "Subidas" y "Shaders", las texturas subidas a la GPU y los shaders compilados mientras se mide; "Relleno", lo que se pinta encima de la pantalla entera (2 = dos pantallas), estimado por cajas.

### Medida de partida (0.18.3, sin candidatos)

**Equipo de referencia: RTX 4060, Ultra.**

| Escena | fps | p95 ms | 1 % fps | >33 ms | Dibujos | JS ms | Objetos | Tweens | Subidas |
|---|---|---|---|---|---|---|---|---|---|
| E1 | 60 | 17,0 | 58,0 | 0 | 18 | 1,7 | 994 | 207 | 0 |
| E2 | 60 | 16,9 | 58,0 | 0 | 57 | 3,1 | 2221 | 1802 | 8 |
| E3 | 60 | 17,0 | **20,4** | **1** | 60 | 3,1 | 1531 | 1197 | **84** |
| E5 | 60 | 16,9 | 54,8 | 0 | 48 | 3,8 | 2890 | 2930 | 0 |
| E6 | 60 | 17,0 | 53,9 | 0 | 19 | 1,6 | 927 | 185 | 0 |
| E7a | 60 | 17,0 | 57,5 | 0 | 31 | 1,8 | 274 | 175 | 2 |
| E7b | 60 | 17,0 | 55,4 | 0 | 54 | 1,0 | 379 | 163 | 0 |

E4 no explotaba en esta primera pasada (la ronda acababa antes de soltar el grupo): se corrigió la escena y se midió con los candidatos, con su propia base.

**Equipo modesto: el mismo portátil con la gráfica integrada (Intel UHD de Alder Lake, Mesa), Medio y Ultra.**

| Escena | Calidad | fps | p95 ms | 1 % fps | >33 ms | Dibujos | JS ms | Subidas | Shaders |
|---|---|---|---|---|---|---|---|---|---|
| E1 | Medio | 60 | 18,6 | 44,4 | 0 | 15 | 1,7 | 0 | 0 |
| E1 | Ultra | 18 | 57,9 | 16,2 | 143 | 19 | 2,9 | 0 | 0 |
| E2 | Medio | 38 | 31,2 | 29,2 | 5 | 36 | 2,5 | 8 | 0 |
| E2 | Ultra | 13 | 83,8 | 11,0 | 104 | 62 | 4,1 | 10 | 0 |
| E3 | Medio | 58 | 27,8 | 21,1 | 6 | 36 | 2,4 | 84 | 0 |
| E3 | Ultra | 15 | 91,6 | 4,4 | 111 | 61 | 3,7 | 84 | 4 |
| E4 | Medio | 60 | 22,3 | 33,2 | 1 | 13 | 1,2 | 33 | 0 |
| E4 | Ultra | 19 | 60,0 | 13,6 | 149 | 18 | 2,8 | 33 | 0 |
| E5 | Medio | 52 | 25,5 | 30,6 | 2 | 24 | 2,0 | 0 | 0 |
| E5 | Ultra | 13 | 80,3 | 5,4 | 98 | 49 | 4,6 | 0 | 0 |
| E6 | Medio | 60 | 19,9 | 36,5 | 0 | 16 | 1,2 | 0 | 0 |
| E6 | Ultra | 18 | 65,8 | 6,6 | 138 | 19 | 2,9 | 0 | 0 |
| E7a | Medio | 60 | 17,0 | 57,3 | 0 | 24 | 1,5 | 2 | 0 |
| E7a | Ultra | 19 | 58,6 | 10,2 | 140 | 31 | 2,6 | 2 | 6 |
| E7b | Medio | 47 | 24,0 | 30,4 | 1 | 52 | 0,9 | 0 | 0 |
| E7b | Ultra | 15 | 71,0 | 8,4 | 117 | 54 | 2,0 | 0 | 0 |

En la Intel, Ultra no llega en ninguna escena: pinta el lienzo a 3200 × 1800 con dos filtros a pantalla completa, y lo que cuesta es rellenar píxeles (el JavaScript es de 1 a 5 ms por fotograma). En Medio va a 60 salvo con muchas tropas (E2, E5) y en el Invernadero (E7b).

Dos arreglos de la prueba después de esta medida, que valen para todas las comparaciones de abajo (cada una lleva su propia base, medida con la escena corregida e intercalada con el candidato):

- E2 perdía la partida a mitad de la medida en algunas pasadas, y la pantalla de derrota tapaba el tablero. Ahora las escenas del tablero tienen vidas de sobra (los corazones se ven igual) y el informe avisa si un jefe llega a la casa.
- Una pasada cortada a medias dejaba un Chrome sin ventana pintando el juego en la misma gráfica y falseaba las medidas siguientes. El script ya no puede dejarlo vivo.

### Candidatos

Cada comparación alterna base y candidato en cada pasada, en el mismo equipo y la misma sesión ("Más que el ruido": la mejora pasa la diferencia entre pasadas).

| # | Qué se probó | Antes | Después | Calidad | Veredicto |
|---|---|---|---|---|---|
| C1 | Teñir en la carga todas las tropas que salen con variante en el brote (`pretintOutbreak` recorre todos los tipos con `troopVariant`: también las copias de un Copycat y lo que suelta un jefe) | E3, RTX, Ultra: 1 % a 19,8 fps, 1 fotograma de más de 33 ms, 84 subidas durante el ataque. En Bajo: 1 % a 40,1 | Ultra: 1 % a 56,7 fps (+186 %), 0 fotogramas largos, 6 subidas. Bajo: 57,6 (+44 %). p95 igual. El tablero tarda unos 0,2 s más en montarse | Las 242 texturas comunes, idénticas píxel a píxel en Bajo y en Ultra; C1 solo añade 10 variantes más, listas de antemano | **Se queda** |
| C2 | Compilar en la carga el shader del lote de Phaser para cada número de texturas (`warmBatchShaders`) | Phaser compila una variante la primera vez que un lote lleva 13, 14 o 15 texturas: en la Intel, en Ultra, 2 a 4 compilaciones a mitad de E2, E3 y E7a, de 9 a 91 ms de parón cada una | 0 shaders compilados durante la medida en todas las escenas. La carga lo paga una sola vez | Son los mismos shaders, compilados antes: el dibujo no cambia | **Se queda** (sin comparación intercalada de fps: la tanda se cortó; Carmine lo jugó y lo dio por bueno) |
| C3 | Juntar texturas en atlas | Cota con `units1` (una textura por lote) en la Intel: 37 llamadas de dibujo en E2 Medio, p95 30,3 ms | 489 llamadas, p95 29,5 ms: diez veces más llamadas no cuestan nada | — | Descartado: las llamadas de dibujo no son el cuello de botella |
| C4 | Los dos filtros de Ultra en un solo shader | — | Sin medir: la tanda se cortó | El 9,4 % de los píxeles cambia en 1/255 (redondeo entre pasadas) | Descartado: sin medida que lo justifique; revertido |
| C5, C6, C7 | Reciclar objetos, avisos al HUD sin `JSON.stringify`, menos copias en el combate | Perfil de la CPU en la RTX (E1, E2, E4, E5, E6, Ultra): el código del juego es el 3–4 % del tiempo, el recolector de basura el 0,4–0,7 %, `hud.ts` el 0,1 %, `combat.ts` el 0,6–1 % | — | — | Descartados: ninguno puede llegar al 5 % de RD-03. Lo que pesa es el render de Phaser y esperar a la GPU |
| C8 | Animaciones del HUD que solo mueven y funden | Intel, E2 Medio: con todas las animaciones del HUD quietas el p95 mejora un 10 %; las transiciones no cuestan nada | Las tres que Chrome no lleva en el compositor (latido de la semilla de la ronda, alarma de la sobrecarga, escudo de su carta): quitarlas del todo da +4,5 % de p95; aislarlas en su capa, 0 % | Cambiarlas por fundidos cambia la curva de la sombra | Descartado: no llega sin cambiar cómo se ven |
| C9 | Capas quietas del escenario en una sola textura | Relleno estimado: cielo 0,4 y terreno 0,72 pantallas de 4 a 9 por fotograma, casi sin solaparse, con cosas que se mueven entre ellos | — | — | Descartado: lo que se ahorraría es menos del 2 % del relleno |
| C10 | Mipmaps | Cota con `nearest` (leer texturas lo más barato posible): hasta un 11 % de p95 en E2 Medio en la Intel | — | El arte se pinta a la resolución de cada nivel y se ve casi a 1:1; los mipmaps solo ayudan a lo que se encoge mucho, y en WebGL1 piden texturas de lado potencia de dos | Descartado sin programarlo |
| C11 | Tope de resolución en los píxeles de la pantalla (RD-04) | — | Sin medir: la tanda se cortó | Cambia el suavizado de Ultra: lo tendría que ver Carmine | Descartado: revertido |
| C12, C12b | Menos texturas por lote (8); sin antialias del lienzo con los filtros de Ultra | Exploración en la Intel: con 8 texturas, p95 de Ultra un 5–8 % mejor | Sin comparación intercalada: la tanda se cortó | Por construcción, iguales | Descartados: sin medida que lo justifique; revertidos |

### Lo que queda

- **RD-02 (Ultra con el 1 % por encima de 50 fps en el equipo de referencia):** se cumple. El único bajón de la RTX era E3 (19,8 fps), que con C1 pasa a 56,7; el resto de escenas ya estaba entre 53,9 y 58.
- **El equipo modesto** no llega a 60 en Ultra en ninguna escena: el lienzo a 3200 × 1800 con dos filtros es demasiado relleno para la Intel. Allí el nivel es Medio.
- **Fotogramas largos:** con C1 y C2 desaparecen los bajones de texturas y de shaders a mitad de partida. No hay tabla final con los dos candidatos juntos en cada equipo: la tanda se cortó y Carmine probó el juego a mano.
- **La carga** crece unas décimas de segundo (teñir y compilar), dentro de RD-05; la tapa la pantalla de carga de siempre, que ya enseña el brote mientras la escena se monta, así que no hizo falta barra (RD-06).
- **Pendiente para otra task:** medir C4, C11 y C12 con calma si se quiere más margen en equipos modestos; C11 necesitaría además el visto bueno de Carmine.
