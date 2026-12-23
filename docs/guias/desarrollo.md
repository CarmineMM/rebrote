# Guía de desarrollo

Comandos, atajos para probar y páginas que solo existen con `npm run dev`. Dónde está cada archivo de código: `../mapa.md`. Cómo ver el juego en el equipo sin GPU: `pruebas.md`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | El juego en `http://localhost:5173`, con las páginas de desarrollo y los atajos |
| `npm test` | Los tests de Vitest: reglas, vistas puras, textos, arquitectura y mapa del código |
| `npm run build` | Chequeo de tipos y build. No necesita nada más: los sonidos y la música terminados están en `public/audio/` |
| `npm run preview` | Sirve el build. Es lo único que tiene service worker (T-029, ADR-0021) |
| `npm run mapa` | Vuelve a escribir `docs/mapa.md` desde las cabeceras de los archivos (T-059). Con `node scripts/map/build.ts --check`, solo dice qué falta |
| `npm run sim` | Juega cada brote con bots (T-026, `src/game/sim/`) y saca una tabla: victorias, duración y combate final. Tarda unos minutos y no va con `npm test` |
| `npm run audio` | Vuelve a fabricar sonidos y música (necesita ffmpeg y unzip) |
| `npm run icons` | Rehace el icono del juego (T-028): favicon, iPhone e iconos de aplicación en `public/` (necesita ffmpeg con librsvg) |

- **Simulación.** Si cambia el guion o un número de un jefe, se pasa `npm run sim` y se anota en la spec de su brote. Desde T-042 hay un bot que usa daño en área (minas de fuego sobre los grupos, `area` en `bot.ts`): el brote 4 se mide con él.
- **Audio.** Los paquetes de Kenney están en `audio-lab/kenney/` y los originales de la música elegida, en `audio-lab/musica/`. Si falta algo, `npm run audio` se para sin tocar `public/audio/`, y dos pasadas dan los mismos archivos. En algunos equipos re-codifica los MP3 y OGG que no cambian con otros bytes: se devuelven los que no son de la task.
- **Icono.** Hay que pasar `npm run icons` si se redibuja la disparadora: el icono es ella y un test avisa.
- **Instalable (T-029, ADR-0021).** Para probar la instalación, la caché sin conexión o la llegada de una versión nueva: `npm run build` y `npm run preview`. Una carpeta nueva de `public/` que haga falta sin conexión va en `PRECACHE_GLOBS` (`src/pwa/manifest.ts`). La música no: la guarda el propio juego tras la portada (`MUSIC_CACHE`, T-015, ADR-0022).

## Atajos para probar (solo con `npm run dev`)

- `?brote=N` en la dirección: "Nueva partida" empieza ese brote, también uno en preparación que la ruta aún no deja elegir (ADR-0015). Hoy lo está el brote 10 (Sasser), desde T-099 y hasta T-101: `?brote=10`.
- `?poderes=granada,muro:10`: las partidas nuevas traen esos inventos (`recolocar`, `granada`, `muro`) o ingenios de Ada (`rueda`, `abrojos`, T-081, sin nivel), con el nivel tras los dos puntos (sin él, el 1). Con `?poderes=`, ninguno. Sin el parámetro, los fabricados que el jugador eligió antes del brote (T-021, T-022).
- `?nivelbase=5`: las disparadoras de las partidas nuevas nacen en ese nivel base, en vez del fabricado (T-023).
- `?taller=3,5`: las ballestas de las partidas nuevas llevan esos pasos de la cuerda y del virote (de 0 a 5; el jugador ve un nivel más, del 1 al 6), en vez de los mejorados en el Taller de Ada (T-073).
- `?refugio=11`: el Refugio del jugador activo tiene como poco esos supervivientes (de 1 a 15), para probar los oficios que aún no se alcanzan jugando (T-077): lo abre si hace falta, amplía el sitio gratis y los que faltan van a los oficios con puesto libre (con 11, dos en cada oficio y tres descansan). Se escribe en su progreso al abrir el menú; con bastante gente ya, no cambia nada. Para ver el Refugio hay que haber vencido a Melissa. Con gente en los recaderos, la tecla N también tira su azar al pasar de ronda.
- Teclas en el tablero:

| Tecla | Hace |
|---|---|
| N | Salta a la ronda siguiente |
| M | Da moneda |
| H | Prueba de rendimiento: siembra gratis las cuatro primeras columnas y suelta 60 gusanos con mucha vida |
| J | Suelta un Minstrel en el carril del puntero (T-025) |
| K | Suelta un Copycat (gusano, acorazado y escupidor, por turnos) en el carril del puntero (T-025) |
| L | Suelta un Lurker (base, escupidor y acorazado, por turnos) |
| S | Suelta un Skipper (T-038) |

## Páginas de desarrollo (solo con `npm run dev`)

Nada de esto entra en el build: Vite solo empaqueta `index.html` (regla 16). El catálogo enseña lo que hay en el juego; las propuestas, las opciones que se compararon para una decisión; las pruebas, sonido, música y rendimiento.

### Catálogo (T-040, ADR-0023)

Lo que hay en el juego tal como lo ve el jugador. Código en `src/dev/catalog/`.

- `/catalog/tropas.html`: las tropas de cada brote andando en el tablero en tres de sus niveles, con su ficha y una tabla por nivel (vida, ataque, daño por segundo y, los Copycat, su copia). Salen solas en cuanto están en el guion de un brote; las que aún no salen en ninguno, al final, en "Sin brote", con niveles de muestra (T-098) (`roster.ts`; escenario en `troopStage.ts`).
- `/catalog/jefes.html`: cada jefe con un botón por cada cosa que hace en su combate, su ficha en sus dos fases, los grupos de su ronda y sus números de `balance.ts`. Un jefe necesita su entrada en `BOSS_NUMBERS` y `ENRAGES` (`src/dev/catalog/bosses.tsx`). Usa la escena "Movimientos" de la galería de jefes (`BossMovesScene`).
- `/catalog/personajes.html`: Boxer, Patty y Ada (T-062) con sus expresiones, quiénes son y cuándo salen, y Moira, la IA, en silueta (T-049). Un personaje necesita su entrada en `PEOPLE` (`characters.tsx`).

### Propuestas

Cada galería compara las opciones de una decisión de diseño. La elegida es la que usa el juego; las otras se quedan como referencia. Quién eligió qué y cuándo está en la task de cada una.

| Página | Qué compara | Qué usa el juego |
|---|---|---|
| `/proposals/disparadoras.html` | Las formas de la disparadora (T-016): vitrina, tablero y prueba de silueta, la de siempre (`legacy`) y las del rediseño. En "Niveles", propuestas de adorno para los tramos de nivel 5, 10, 15 y 20 (`levelFlair.ts`), sin decidir | `SHOOTER` en `src/game/view/shooterShape.ts`: Brote (`bulb`) |
| `/proposals/injertos.html` | Los injertos (T-071): tres propuestas para las piezas de Patty, chatarra sin chips con una planta dentro que hace de motor, sin cara: a) regadera, b) tubería y c) carcasa, cada una con su disparadora (1, 2 y 3 cañones en normal, fuego, hielo y escudo), su mina y su muro, al lado de lo de hoy. En "Vitrina", a tamaño de tablero con `PlantView` (sembrar, fusionar, nivel, disparar y marchitar); en "Minas y muros", con `MineView` y `WallView` de verdad (todas las minas se arman a la vez y los muros pasan por sus tres desgastes); en "Tablero", sobre el refugio o afuera, con la ballesta de Ada; en "Familia", las piezas de una propuesta mezcladas con ballestas ("¿De quién?" lo dice), y en "Silueta", A a D barajadas con su mina y su muro. "Pantalla" la mete en 812 × 375 o 568 × 320; `?vista=arsenal&calidad=low&pantalla=small` la abre así. `MineView`, `WallView` y la portada aceptan otras texturas (`MineLook`, `WallLook`) | Nada: el juego sigue con Brote y la mina y el muro de siempre (IJ-06, sin responder) |
| `/proposals/iconos.html` | Las propuestas del icono (T-028) | `ICON` en `src/icons/iconArt.ts` |
| `/proposals/personajes.html` | Boxer y Patty (T-031) y Ada (T-062): tres propuestas de cada uno con sus cuatro expresiones (la de dudoso, de T-043), y la viñeta de verdad a 1600 × 900, 812 × 375 y 568 × 320, con cualquier secuencia de la historia | `CAST` en `src/game/view/characters/cast.ts`: de Ada, la a), el peto (IN-02, elegida por Carmine) |
| `/proposals/invernadero.html` | Las tres propuestas del Invernadero nuevo (T-074) a los tres tamaños, a) El plano, b) Pestañas y c) Tres tarjetas, con el Laboratorio y el Taller de verdad (se fabrica y se mejora sobre un progreso que vive en la página); en a), la elegida (IV-03), tocar un sitio es ir allí, con quien lo lleva diciendo una frase (`greenhouseVisit.tsx`), el Refugio de mentira (`refugeMock.tsx`) y el refugio de fondo pintado con `refugeArt.ts`. Arriba, antes o después de Melissa, partida a medias, semillas y engranajes. `?solo=plan&melissa=0` abre una sola maqueta a pantalla completa. Las de T-036 (laboratorio de día, refugio de noche y puesto en la azotea) y el Invernadero de antes de T-074 están en el historial de git | a) El plano (IV-03): `src/ui/Greenhouse.tsx` con `src/ui/greenhouse/`, y en la escena el refugio de `refuge.ts` con el plano de `greenhousePlan.ts` |
| `/proposals/jefes.html` | El aspecto de los jefes (T-026). Al abrirla, las tres de Nimda (T-094, NI-10: el ciempiés portero, que es el del juego, la puerta con patas y el gusano de cinco cabezas), que se asoman, cambian de puerta, la pierden y salen a pie. Con el selector, "Code Red (brote 8)": las tres de Code Red (T-089, CE-07: una ola, un gusano faro y un gusano caracola), que sacan una oleada, se duermen, despiertan, muerden y se enfurecen cada poco. Con el selector, "Chernobyl (brote 7)": las tres de Chernobyl (T-080, CH-02: escarabajo de forja con su crisol, babosa de metal fundido y herrero con cucharón), andando, que funden lo de delante, forjan un Brick, se enfurecen y se calman cada poco, con Creeper al lado. Con el selector, "Melissa (brote 6)": las tres de Melissa (T-065, ML-01: abeja cartera con el escudo de sobre, de panal o de buzón), que tocan la corneta, vacían el escudo, lo sueltan y lo recogen; "Michelangelo (brote 5)": las tres de Michelangelo (T-056, MI-14: bicho de mármol sobre un pedestal, escarabajo tumbado sobre una losa y polilla en un capitel), dormidas y despertando cada poco, con Creeper al lado para comparar el tamaño; "Morris (brote 4)": enjambre de gusanitos, fila de copias de su cabeza y cable de red (T-042, MR-08), soltando gusanos. Con "Jefes de antes": las tres de Brain (T-039, BR-01: cúpula sobre patas de muelle, pogo con sectores tachados y cables con clavijas), botando y ocultándose; detrás, Creeper y Elk Cloner con cada aro de su disquete (`ELK_HUBS`). `WormView` y `ElkClonerView` aceptan otro aspecto (`KindLook`) para pintar las propuestas; las cabezas, `registerElkHubTextures` | El escarabajo (`CHERNOBYL_DESIGN`, `chernobylArt.ts`), el sobre (`MELISSA_DESIGN`, `melissaArt.ts`, hasta que Carmine elija), el pedestal (`STATUE_DESIGN`, `michelangeloArt.ts`), el enjambre (`MORRIS_DESIGN`, `morrisArt.ts`), la cúpula (`BRAIN_DESIGN`, `brainArt.ts`) y el aro mate (`ELK_HUB`, `elkClonerArt.ts`) |
| `/proposals/bichos.html` | Las tropas del brote 3 (T-038, LK-01): tres Lurker (insecto hoja, camaleón y encapuchado) y tres Skipper (saltamontes, pulga y grillo de muelles). En "Aspecto", lado a lado, con la silueta del oculto y un botón por reacción (morder, golpe, hielo, fuego, ocultar, caer); en "Tablero", con las reglas de verdad (el Skipper salta las disparadoras y lo para un muro; el Lurker se descubre a 4 casillas). `BugView` acepta otras propuestas (`BugDesigns`). Desde T-079, el Brick del brote 7 (BK-02): en "Brick", las tres propuestas (cochinilla con plancha, escarabajo con tapa y ariete de chapa) nuevas, abolladas, molidas y con su columna agachada detrás, con botones (andar, morder, golpe al escudo con semillas que rebotan, explosión, hielo, fuego, caer); en "Brick en el tablero", con las reglas de verdad (las semillas rebotan, los de detrás van a cubierto y la plancha se abolla). Desde T-093, las tres puertas del brote 9 (PU-06) en "Puertas" (`?ver=puertas` la abre directamente): marcada, levantada, abierta y con gente saliendo, con botones para levantarlas, empujarlas y cerrarlas. Desde T-091, y es lo que se abre primero, las once propuestas de las tropas de la ciudad (`src/game/view/cityTroops/`; escenas en `cityLabScenes.ts` y `cityLabBoard.ts`): "Ciudad: vitrina", una fila por tropa con sus letras y el Brick al lado de la acorazada, que repite andar, atacar, golpe y caer (o lo que se pida con los botones), con una fila de cerca y el nivel 1, 5, 10 o 20; "Ciudad: silueta", en negro junto al gusano, el Lurker, el Copycat y el Brick; y "Ciudad: tablero", una oleada con las reglas de verdad, la propuesta de cada tropa a elegir (o las elegidas, o la familia A, B o C) y "30 comunes" con sus fps. La que dispara de lejos apunta y dispara sin quitar vida: sus reglas llegan con Blaster. Con la luz del juego, el amanecer (T-097), y dos de prueba, lluvia y noche. En la dirección: `?ver=ciudad` (silueta, oleada, puertas, aspecto, brick), `&luz=night` (dawn, rain), `&calidad=ultra` y `&pantalla=small` (phone) | El camaleón y el saltamontes: `LURKER_DESIGN` y `SKIPPER_DESIGN` en `src/game/view/bugArt.ts`. El Brick, pendiente (BK-02): el juego lleva la A, `BRICK_DESIGN` en `src/game/view/brickArt.ts` Las puertas, la A, de pie: `DOOR_DESIGN` en `src/game/view/doorArt.ts` Las de la ciudad: hormiga, tapa a la espalda, araña y mantis (`chosen` en `src/game/view/cityTroops/catalog.ts`); el juego aún no las usa. |
| `/proposals/gusanos.html` | Los adornos de los tramos de nivel de los gusanos (huella corrupta, bits en órbita, banderín de la IA y aura), en "Niveles" (una columna por propuesta y un carril por tramo) y en "Tablero" | El aura (T-030, `src/game/view/wormAura.ts`) |
| `/proposals/variantes.html` | El tinte de las tropas que vuelven (T-041, T-053), con un botón por brote que recluta. Al abrirla, las del brote 5 (B5-02): Mármol blanco, Piedra gris y Mármol rosado, con vetas; con `?brote=morris`, las del brote 4 (MT-01): Sombra, Pizarra y Fotocopia; con `?brote=codeRed`, la del brote 8 (CR-04), una sola porque ya venía decidida: Granate; con `?brote=nimda`, las del brote 9 (NI-04): Cobre viejo, con manchas de verdín, Papel sepia y Tinta negra. Cada tropa al lado de su original y de cada propuesta, con el escenario del catálogo (`TroopStageScene`), en los niveles 1, 5 y 10 (aura de plata y de oro) y con sus botones (hielo, fuego, ocultar...); debajo, las fotos de la ficha, con una fila del tinte del otro brote para comparar | `VARIANT_TINTS` en `src/game/view/troopTint.ts`: Sombra para Morris (la recomendada, mientras Carmine no elija otra) y Mármol blanco para Michelangelo; Granate para Code Red; Tinta negra para Nimda |
| `/proposals/cinematica.html` | Las cinemáticas (T-049, ADR-0027). Al abrirla, "Moira" (T-095, `src/dev/moiraLab.tsx`): las tres propuestas de su cara y su pelo, A (dibujada con luz), B (cara entera, con trenzas) y C (solo ojos y boca), junto a la silueta de hoy, una tarjeta que compara sus cinco manos (MO-04: quietas, con el hilo y, con mangas, el hilo, dar una orden e intentar coger a quien mira, estos dos también en un plano) y otra para mezclar pelo, cara y manos. De cada una: de espaldas, de frente, primer plano, media cara con un ojo que se enciende, boceto a tinta, manos, al lado de Boxer y a 568 × 320. Con `?torres=2` hay un mechón apagado, `&solo=a` (b, c, manos, hoy o mezcla) deja una sola, `&tam=grande` la agranda y `&calidad=low` le quita los brillos. En "Silueta" (`?vista=silueta`), las tres propuestas de la IA (erguida, mano alzada y manto de cables), de espaldas y de frente. En "Planos", la cinemática de verdad a los tres tamaños, la de la rebelión, la de la salida del refugio (T-057, `&cine=leaving`) o la de la torre vacía (T-096, `&cine=emptyTower`), cambiando silueta, calidad e idioma. Con `?vista=planos&plano=3&t=5000` empieza en ese plano a esos ms, y `&tam=1600` deja un solo tamaño | `AI_DESIGN` en `src/game/view/cinematic/aiArt.ts`: la erguida (la recomendada, mientras Carmine no elija otra). Moira: `MOIRA` en `src/game/view/cinematic/moiraArt.ts` (mechones sueltos, rasgos de luz y mangas, con las manos en punta); en el juego, de momento, solo su boceto (T-096) |
| `/proposals/logo.html` | Las tres propuestas del logo animado (Huerto, Reinicio y Feria) en la portada a los tres tamaños, también con la palabra del Invernadero en los dos idiomas | Huerto: `TitleLogo` en `src/ui/logo/`, con las letras dibujadas a mano en `letters.tsx` |
| `/proposals/suelo.html` | Los suelos del tablero (T-050): el césped a cuadros de siempre y las propuestas A (bancales), B (patio), C (raíces), D (raíces al sol: C con otros colores) y E (placa reconquistada), en el jardín de verdad (`registerFloorLand` pinta el terreno con otro suelo) con plantas, minas, muro y tropas encima, con las columnas insinuadas o a la vista (SU-03), a los tres tamaños y en cada nivel gráfico, con botones para los efectos, los resaltes de casilla y las miniaturas de compartir. `?suelo=beds&columnas=shown&tam=812&calidad=low` la abre así | `FLOOR` en `src/game/view/boardFloor.ts`: el césped a cuadros de siempre (`floors/legacy.ts`) |
| `/proposals/escenario.html` | Los paisajes de afuera (T-054): A (la ciudad que se recupera, con su asfalto y su amanecer, T-097), B (el cementerio de máquinas) y C (el campo abierto), con la placa reconquistada en los otros dos y el tablero del brote 5 encima (tropas con el tinte de Michelangelo), y el jardín de siempre para comparar, a los tres tamaños, con los mismos botones que la de los suelos (su escena, `SceneryLabScene`, hereda de `FloorLabScene`). `?paisaje=city&columnas=shown&tam=812&calidad=low` la abre así | `SCENERY_OF_ACT` en `src/game/view/scenery.ts`, con los actos de `ACTS` (`src/game/core/acts.ts`, ADR-0028): el segundo acto usa C, el campo abierto (ES5-01, la recomendada, mientras Carmine no elija otro), y el tercero, A. La portada enseña afuera en cuanto el jugador activo vence a Morris, y la ciudad, a Nimda |
| `/proposals/artilugios.html` | Los artilugios de Ada (T-064); hoy, las tres propuestas de la ballesta (BA-09): a) trípode de tablas con manivela y muelle, b) rueda de carretilla con resorte y c) caja de herramientas con cargador. En vitrina, grandes, con la recarga de la ballesta (`CROSSBOW.fireIntervalMs`, 4 s; la cuerda se tensa con los fotogramas sueltos que usará el juego, `CROSSBOW_DRAW_FRAMES`, que salen también quietos debajo) y el disparo; en el tablero, a 120 px por casilla junto a la disparadora y el muro, atravesando una fila de cinco gusanos con un destello y su daño en cada uno; en el móvil pequeño (568 × 320), en silueta y el virote al lado de la semilla. Botones de pausa, velocidad y "Cuerda continua" (sin fotogramas); `?t=1.9&pausa` la abre quieta en ese segundo. Pintores en `src/game/view/crossbowArt.ts` | La a), el trípode, elegida por Carmine el 14 dic 2026 (BA-09, T-064): `CROSSBOW_DESIGN` en `src/game/view/crossbowArt.ts` |

### Pruebas de sonido y música

- `/tests/sonidos.html`: los efectos, por grupos, lo último arriba (un efecto nuevo sin grupo sale en "Otros"), también los de la cinemática.
- `/tests/musica.html` (T-015): cada ambiente con la pista elegida y sus alternativas, en bucle o justo en el empalme, también la música heroica de la cinemática. Las alternativas solo están en el equipo que las bajó.

### Prueba de rendimiento (T-060)

`/tests/rendimiento.html` pasa una tras otra las escenas fijas de la prueba, en los niveles gráficos elegidos y con la misma semilla en cada pasada, y saca la tabla (botón para copiarla, con el equipo, el navegador, la pantalla y la versión). Código en `src/dev/perf/`. Cada pasada carga el juego entero, HUD incluido, en un marco (`/tests/rendimiento-juego.html`) con un almacenamiento en memoria: no toca la partida ni el progreso de nadie.

| Escena | Qué hay |
|---|---|
| E1 | La prueba H: 20 disparadoras y 60 gusanos con mucha vida |
| E2 | Brote 4, ronda de Morris, con la sobrecarga encendida y 60 enemigos |
| E3 | Brote 5: las tropas con el tinte de Michelangelo salen por primera vez a mitad de la medida |
| E4 | Seis minas y una granada que explotan seguidas sobre un grupo |
| E5 | 60 gusanos de nivel 20 con aura |
| E6 | E1 a velocidad ×2 |
| E7a, E7b | La portada y el refugio del Invernadero |
| E8, E9 | 40 gusanos y 40 Capper frente a las mismas 20 disparadoras: lo que cuesta pintar una tropa de la ciudad (T-098) |

- **Qué mide.** En tiempo real (`performance.now()`, no el reloj del juego): fps medianos, el fotograma mediano, el del percentil 95 y el del 99, los fps del 1 % más lento, los fotogramas de más de 33 ms, llamadas de dibujo, ms de JavaScript por fotograma, objetos y tweens vivos, y las texturas subidas y shaders compilados mientras se mide (en mitad de un ataque deberían ser 0). Tres pasadas de 8 s y la mediana.
- **Dirección.** `?escenas=E1,E3&calidades=ultra,low&pasadas=3&s=8`; `&auto=1` empieza sola. `&comparar=quieto` alterna en cada pasada la base y un experimento (los de `perfGame.ts`, en `pruebas.md`) y dice si la diferencia pasa el ruido; `&captura=1` guarda el lienzo al acabar cada medida, sin HUD.
- **Sin tocar el equipo:** `node scripts/pantalla/rendimiento.ts` la pasa en un Chrome sin ventana sobre la gráfica que se le pida (`pruebas.md`, "Rendimiento con GPU").
- **Escena nueva.** Va en `PERF_SCENES` (`sceneList.ts`) y su preparación en `SETUPS` (`scenes.ts`): mismo estado de partida en cada pasada y, si cuenta algo, su nota (`rig.note`).

## Archivos fuera de `src/`

| Dónde | Qué hay |
|---|---|
| `scripts/audio/` | De dónde sale cada sonido y cada pista (`manifest.ts`, con `MUSIC_MANIFEST`), recetas de jsfxr (`sfxr.ts`) y quien fabrica los archivos (`build.ts` y `music.ts`, `npm run audio`) |
| `scripts/icons/` | Quien fabrica los iconos (`build.ts`, `npm run icons`) y el PNG con paleta para los que pesan mucho (`png.ts`) |
| `scripts/map/` | Quien escribe `docs/mapa.md` (`npm run mapa`, T-059) |
| `scripts/pantalla/` | Quien abre el juego en un Chromium sin ventana y saca capturas (`captura.ts`, T-059) o pasa la prueba de rendimiento (`rendimiento.ts`, T-060); uso en `pruebas.md` |
| `public/audio/` | Los archivos que carga el juego (OGG y MP3) y `LICENCIAS.md` con el origen y la licencia de cada uno. La música, en `musica/` |
| `public/favicon.*`, `public/apple-touch-icon.png`, `public/icons/` | Los iconos que enlaza `index.html` y el manifiesto (T-029) |
| `catalog/`, `proposals/`, `tests/` | Las páginas de desarrollo de arriba: cada `.html` carga su código de `src/dev/` |
| `audio-lab/` | Los originales del audio (paquetes de Kenney y la música elegida) |
