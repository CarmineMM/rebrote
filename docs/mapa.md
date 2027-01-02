# Mapa del código

Una línea por archivo de `src/` y `scripts/`: la primera frase de su comentario de cabecera. Lo escribe `npm run mapa` (T-059, ADR-0029) y no se edita a mano: si un archivo cambia de función, se cambia su cabecera y se vuelve a generar. Un test avisa si no coincide.

Para buscar, mejor con grep: `grep -n "medalla" docs/mapa.md`. Lo que no es código (páginas de desarrollo, `public/`) está en `docs/guias/desarrollo.md`.

## scripts/audio/

- `build.ts`: Fabrica los efectos de sonido (T-014, ADR-0013), la musica de fondo (T-015, `music.ts`) y las voces (T-104, `narration.ts`): `npm run audio`.
- `manifest.ts`: Fuente de cada efecto de sonido (`MANIFEST`, T-014) y de cada pista de musica (`MUSIC_MANIFEST`, T-015): de donde sale, la elegida y sus alternativas.
- `music.ts`: Fabrica la musica de fondo (T-015) dentro de `npm run audio` (`build.ts` llama a `buildMusic`).
- `narration.ts`: Fabrica las voces de las cinematicas (T-104) dentro de `npm run audio` (`build.ts` llama a `buildNarration`).
- `narrationManifest.ts`: El guion grabado de las voces (T-104, ADR-0032): que frase dice cada original de `audio-lab/voces/`, y quien.
- `sfxr.ts`: Recetas de jsfxr (T-014, S-01): lo digital de los virus y de Creeper.

## scripts/icons/

- `build.ts`: Fabrica el icono del juego (T-028): `npm run icons`.
- `png.ts`: PNG con paleta y transparencia por color (T-028), para los iconos que sin perdida pesan demasiado.

## scripts/map/

- `build.ts`: Escribe `docs/mapa.md`, el mapa del codigo (T-059, ADR-0029): `npm run mapa`.

## scripts/pantalla/

- `captura.ts`: Abre el juego en un Chromium sin ventana y saca una captura o ejecuta codigo en la pagina (T-059): `node scripts/pantalla/captura.ts`.
- `cdp.ts`: Cliente minimo del protocolo de DevTools para los scripts de `scripts/pantalla/` (T-059, T-060): busca el Chromium del equipo (`findChrome`), espera al servidor de desarrollo (`waitForServer`) y maneja una pestana (`Page`).
- `rendimiento.ts`: Pasa la prueba de rendimiento (`/tests/rendimiento.html`, T-060) en un Chrome sin ventana y escribe su tabla: `node scripts/pantalla/rendimiento.ts --gpu nvidia --calidades ultra`.
- `traza.ts`: Resume una traza de Chrome de la prueba de rendimiento (T-060, `rendimiento.ts --traza`).

## src/

- `App.tsx`: Raiz de React (`App`): decide la pantalla (portada, Invernadero, tablero) y monta el HUD, los menus, las vinetas, los tours y el lienzo de Phaser, hablando con el juego solo por `EventBus` (regla 3).
- `main.tsx`: Punto de entrada de la aplicacion: instala los efectos de sonido (T-014) y la musica (T-015), escucha la instalacion y las versiones nuevas (T-029) y monta `App` de React con `styles.css`.
- `styles.css`: Estilos de la interfaz (React): este archivo solo importa, en orden, los de `src/styles/`, uno por pantalla o pieza (T-059).

## src/architecture/

- `codeMap.ts`: Mapa del codigo (T-059, ADR-0029): una linea por archivo de `src/` y `scripts/`, sacada del comentario de cabecera de cada uno.
- `sizes.ts`: Tope de tamano de los archivos (T-059, OC-06, regla 18): ninguno pasa de `MAX_LINES`, y los que ya pasaban cuando se puso el tope no pueden crecer.
- `source.ts`: El codigo del repo como texto, para los tests de `src/architecture/` (T-059): cada archivo de `src/` y `scripts/` por su ruta desde la raiz (sin `/` delante).

## src/dev/

- `LivePortrait.tsx`: Retrato animado de un personaje (T-031): parpadea y, si habla, abre y cierra la boca.
- `antiairLabStage.ts`: Lo que pinta la galeria de la antiaerea para sus disenos nuevos (T-118, `cucumberLab.tsx`): cada una tirando a una Dropper, sus momentos quietos, las tres en el tablero y sus siluetas al lado de la disparadora.
- `blasterLooks.ts`: Las propuestas de Blaster, el Francotirador (T-110, BL-09), en la galeria `/proposals/jefes.html`: `BlasterLooks`.
- `blasterMoves.ts`: La pelea de Blaster en la escena "Movimientos" del catalogo de jefes (T-110).
- `bossLab.tsx`: Propuestas de los jefes (T-026): `npm run dev` y abrir `/proposals/jefes.html`.
- `bossLabKit.ts`: Lo comun de las dos escenas de los jefes, la de las propuestas (`bossLooksScene.ts`) y la del catalogo (`bossLabScenes.ts`).
- `bossLabScenes.ts`: La escena "Movimientos" del catalogo de jefes (`/catalog/jefes.html`, T-040): un jefe sobre el tablero de verdad, con algo sembrado delante y un boton por cada cosa que hace.
- `bossLabTalk.ts`: Lo que dice cada jefe al pulsar "Hablar" en la escena "Movimientos" del catalogo de jefes (T-040): `bossLine`.
- `bossLooksScene.ts`: La escena "Aspecto" de las propuestas de los jefes (`/proposals/jefes.html`), separada de `bossLabScenes.ts` en T-065.
- `brickLabScenes.ts`: Escenas del Brick (T-079, BK-02) en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
- `bugLab.tsx`: Galeria de las tropas que son bichos: `npm run dev` y abrir `/proposals/bichos.html`.
- `bugLabScenes.ts`: Escenas de la galeria de las tropas del brote 3 (`/proposals/bichos.html`, T-038): solo con `npm run dev`.
- `characterLab.css`: Galeria de personajes (T-031): solo en desarrollo.
- `characterLab.tsx`: Galeria de personajes (T-031): `npm run dev` y abrir `/proposals/personajes.html`.
- `cinematicLab.css`: Propuestas de la cinematica (T-049): solo en desarrollo.
- `cinematicLab.tsx`: Propuestas de las cinematicas (T-049): `npm run dev` y abrir `/proposals/cinematica.html`.
- `cityLab.css`: Notas de las tropas de la ciudad (T-091) en la galeria de bichos: una columna por tropa, con su propio desplazamiento para no encoger el lienzo.
- `cityLabBoard.ts`: Las tropas de la ciudad en el tablero (T-091), en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
- `cityLabKit.ts`: Lo que comparten las escenas de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`.
- `cityLabPanel.tsx`: Los mandos y las notas de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`.
- `cityLabScenes.ts`: Vitrina y silueta de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
- `cucumberLab.tsx`: Galeria de la antiaerea (T-118): `npm run dev` y abrir `/proposals/antiaerea.html`.
- `cucumberLabStage.ts`: Lo que pinta la galeria de la antiaerea para el pepinillo (T-118, `cucumberLab.tsx`): cada una de sus propuestas disparando a una Dropper y sus caras quietas.
- `deviceLabStage.ts`: Lo que pinta la galeria de artilugios para los ingenios de Ada (T-081, IG-09): las dos propuestas de la rueda dentada y las dos de los abrojos, con los pintores del juego (`deviceArt.ts`), cada una en su vitrina y en un carril del tablero.
- `doorLabScenes.ts`: Escena de las puertas en el cesped (T-093, PU-06) en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
- `firecrackerLab.tsx`: Galeria de la traca de Ada (T-120): `npm run dev` y abrir `/proposals/traca.html`.
- `firecrackerLabScenes.ts`: Escena de la traca de Ada (T-120) en la galeria `/proposals/traca.html`: solo con `npm run dev`.
- `floorLab.tsx`: Galeria de los suelos del tablero (T-050, fase 1): `npm run dev` y abrir `/proposals/suelo.html`.
- `floorLabScene.ts`: Escena de la galeria de los suelos del tablero (T-050, fase 1): solo con `npm run dev`, en `/proposals/suelo.html`.
- `flyerLabScenes.ts`: Escenas de Dropper (T-117, DR-03) en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
- `gadgetLab.css`: Galeria de artilugios (T-064): solo en desarrollo.
- `gadgetLab.tsx`: Galeria de artilugios (T-064): `npm run dev` y abrir `/proposals/artilugios.html`.
- `gadgetLabStage.ts`: Lo que pinta la galeria de artilugios (T-064): las texturas de las propuestas ya pintadas, el reloj de la recarga y los dibujos de la vitrina, del tablero, de la silueta y del virote.
- `graftLab.css`: Galeria de los injertos (T-071): solo en desarrollo.
- `graftLab.tsx`: Galeria de los injertos (T-071): `npm run dev` y abrir `/proposals/injertos.html`.
- `graftLabArt.ts`: Piezas comunes de la galeria de los injertos (T-071, `/proposals/injertos.html`): las filas que se comparan y sus texturas.
- `graftLabBoard.ts`: Vistas de tablero de la galeria de los injertos (T-071, `/proposals/injertos.html`): minas y muros, el tablero y la familia.
- `graftLabShowcase.ts`: Vitrina y prueba de silueta de la galeria de los injertos (T-071, `/proposals/injertos.html`).
- `greenhouseKit.tsx`: Piezas comunes de las maquetas del Invernadero nuevo (T-074): el progreso de prueba, las acciones con las reglas de verdad, las fotos de la disparadora y de la ballesta, el refugio de fondo y el menu.
- `greenhouseLab.css`: Galeria del Invernadero nuevo (T-074): la pagina con sus marcos y lo comun a las maquetas (fondo, rotulos, "¡Nuevo!", el sitio abierto a pantalla completa y el menu compacto).
- `greenhouseLab.tsx`: Galeria del Invernadero nuevo (T-074): `npm run dev` y abrir `/proposals/invernadero.html`.
- `greenhouseMockups.css`: Las tres propuestas del Invernadero nuevo (T-074): b) Pestanas, c) Tres tarjetas y a) El plano (la elegida).
- `greenhouseMockups.tsx`: Maquetas del Invernadero nuevo (T-074, `Mockup`): las propuestas b) Pestañas y c) Tres tarjetas; la a), El plano (la elegida, IV-03, que ya esta en el juego), en `greenhousePlan.tsx`.
- `greenhousePlan.tsx`: Propuesta a) del Invernadero nuevo (T-074, `PlanMockup`): el plano, el Invernadero visto entero como un lugar, con tres sitios que se tocan (la mesa de Patty, el banco de Ada y el rincon de los supervivientes) y el menu en una esquina.
- `greenhouseSites.tsx`: Los tres sitios del Invernadero nuevo en las maquetas (T-074): el Laboratorio de Patty, el Taller de Ada y el Refugio, con su panel, su nombre, su resumen en una linea y si hay algo que hacer dentro.
- `greenhouseVisit.css`: Ir a un sitio del plano (T-074, IV-03): la camara que se acerca (`.ghp-world`), lo que se aparta del plano y lo que sale al llegar (`greenhouseVisit.tsx`): la barra, el panel y quien lleva el sitio con su bocadillo.
- `greenhouseVisit.tsx`: Ir a un sitio del plano (T-074, IV-03): el panel del sitio aparece en el sitio mismo, con quien lo lleva (Patty, Ada o Boxer) diciendo una frase de ayuda letra a letra y con su voz; tocarlo dice otra.
- `iconLab.css`: Galeria de propuestas del icono (T-028): solo en desarrollo.
- `iconLab.tsx`: Galeria de propuestas del icono (T-028): `npm run dev` y abrir `/proposals/iconos.html`.
- `levelFlair.ts`: Propuestas de adorno para los niveles con premio de la disparadora (5, 10, 15 y 20): algo mas vistoso que la medallita, sin tocar el dibujo de la planta.
- `logoArt.tsx`: Propuestas del logo (`/proposals/logo.html`).
- `logoLab.css`: Propuestas del logo: solo en desarrollo.
- `logoLab.tsx`: Propuestas del logo: `npm run dev` y abrir `/proposals/logo.html`.
- `moiraLab.tsx`: Pestana "Moira" de la galeria de cinematicas (T-095): las propuestas de su cara, su pelo y sus manos.
- `musicLab.tsx`: Pagina de prueba de la musica (T-015, U-02): `npm run dev` y abrir `/tests/musica.html`.
- `nimdaLooks.ts`: Las propuestas de Nimda, el de las Mil Puertas (T-094, NI-10), en la galeria `/proposals/jefes.html`: `NimdaLooks`.
- `nimdaMoves.ts`: La pelea de Nimda en la escena "Movimientos" del catalogo de jefes (T-094): `NimdaMoves` lleva sus cinco puertas con las reglas de verdad (`stepDoorFight`) y con lo que las pinta en la partida (`DoorStage`), sin partida alrededor.
- `refugeMock.css`: El Refugio de mentira de las maquetas del Invernadero nuevo (T-074): lona verde oliva con remiendos y costuras, la gente en sus camas y los cuatro oficios, cada uno en su remiendo de lona clara.
- `refugeMock.tsx`: El Refugio de mentira de las maquetas del Invernadero nuevo (T-074): 5 supervivientes, sitio para 8, dos oficios abiertos (el semillero, con su cesto por recoger, y los exploradores) y dos cerrados, con los numeros de la spec.
- `sasserLooks.ts`: Las propuestas de Sasser, el Reinicio (T-101, SS-10), en la galeria `/proposals/jefes.html`: `SasserLooks`.
- `sasserMoves.ts`: La pelea de Sasser en la escena "Movimientos" del catalogo de jefes (T-101): `SasserMoves` lleva su cuenta con las reglas de verdad (`stepRebootFight`) y con lo que la pinta en la partida (`RebootStage`), sin partida alrededor.
- `sceneryLab.tsx`: Galeria de los escenarios (T-054, fase 1): `npm run dev` y abrir `/proposals/escenario.html`.
- `sceneryLabScene.ts`: Escena de la galeria de los escenarios (T-054, fase 1): solo con `npm run dev`, en `/proposals/escenario.html`.
- `shooterLab.css`: Galeria de propuestas de la disparadora (T-016): solo en desarrollo.
- `shooterLab.tsx`: Galeria de propuestas de la disparadora (T-016, fase 1): `npm run dev` y abrir `/proposals/disparadoras.html`.
- `shooterLabScenes.ts`: Escenas de la galeria de propuestas de la disparadora (T-016, fase 1): solo con `npm run dev`, en `/proposals/disparadoras.html`.
- `slammerLooks.ts`: Las propuestas de Slammer, el Relampago (T-123, SM-11), en la galeria `/proposals/jefes.html`: `SlammerLooks`.
- `slammerMoves.ts`: La pelea de Slammer en la escena "Movimientos" del catalogo de jefes (T-123): `SlammerMoves`.
- `slingshotLabStage.ts`: Lo que pinta la galeria de artilugios para el Tirachinas (T-111, TI-05): las tres propuestas, cada una en su vitrina lanzando, con sus fotogramas y sus elementos quietos, y en un carril detras de un muro.
- `soundChoices.ts`: Las elecciones de la pagina de sonidos (`soundLab.tsx`): con que alternativa de cada efecto se queda Carmine.
- `soundLab.css`: Pagina de prueba de los sonidos (T-014): solo en desarrollo.
- `soundLab.tsx`: Pagina de prueba de los efectos de sonido (T-014, S-02): `npm run dev` y abrir `/tests/sonidos.html`.
- `throttleLab.tsx`: Galeria del aura de A toda marcha (T-106): `npm run dev` y abrir `/proposals/marcha.html`.
- `throttleLabScenes.ts`: Escenas de la galeria del aura de A toda marcha (T-106): solo con `npm run dev`, en `/proposals/marcha.html`.
- `umbrellaLab.tsx`: Galeria del paraguas de Ada (T-119, PG-10): `npm run dev` y abrir `/proposals/paraguas.html`.
- `umbrellaLabStage.ts`: Lo que pinta la galeria del paraguas (T-119, `umbrellaLab.tsx`): cada propuesta parando las tuercas de una Dropper, sus cinco varillas rotas una a una, encima de cada pieza que puede cubrir y un trozo de tablero.
- `variantLab.tsx`: Galeria de las variantes de color (T-041, MT-01 y MT-05; T-053, B5-02; T-063, B6-02; T-078, B7-02; T-087, CR-04; T-092, NI-04; T-121, SM-10): `npm run dev` y abrir `/proposals/variantes.html`.
- `wormFlair.ts`: Propuestas de adorno para los tramos de nivel de los gusanos (5, 10, 15 y 20), como el jardincito de las disparadoras (T-027): algo que se vea de un vistazo sin tocar el dibujo del gusano, del acorazado ni del escupidor.
- `wormLab.tsx`: Galeria de adornos de nivel de los gusanos: `npm run dev` y abrir `/proposals/gusanos.html`.
- `wormLabScenes.ts`: Escenas de la galeria de adornos de nivel de los gusanos (`/proposals/gusanos.html`): solo con `npm run dev`.

## src/dev/catalog/

- `bosses.tsx`: Catalogo de jefes (T-040, ADR-0023): `npm run dev` y abrir `/catalog/jefes.html`.
- `catalog.css`: Catalogos de desarrollo (T-040): tropas, jefes y personajes.
- `characters.tsx`: Catalogo de personajes (T-040, ADR-0023): `npm run dev` y abrir `/catalog/personajes.html`.
- `kit.tsx`: Piezas comunes de los catalogos de desarrollo (T-040, ADR-0023): `/catalog/tropas.html`, `/catalog/jefes.html` y `/catalog/personajes.html`.
- `roster.ts`: Quien sale en cada brote (T-040), sacado del guion de verdad (`OUTBREAKS` de `balance.ts`): las tropas de sus rondas, con los niveles con que pueden salir en cada una, y su jefe con su escolta.
- `troopStage.ts`: Escenario del catalogo de tropas (`TroopStageScene`, T-040): las tropas de un brote, una por carril, con la vista del juego en tres niveles y su variante de color (T-041).
- `troops.tsx`: Catalogo de tropas (T-040, ADR-0023): `npm run dev` y abrir `/catalog/tropas.html`.

## src/dev/perf/

- `capture.ts`: Captura del lienzo para mirar la calidad (T-060): al acabar la medida, `freezeAndCapture` pausa la escena (sigue pintandose, pero nada avanza) y lee el lienzo en PNG.
- `imageDiff.ts`: Compara dos capturas del lienzo pixel a pixel (T-060): cuantos pixeles cambian y la mayor diferencia de un canal.
- `meter.ts`: Medidor de fotogramas de la prueba de rendimiento (T-060).
- `perfGame.ts`: El juego de la prueba de rendimiento (T-060), dentro del marco de `/tests/rendimiento.html`.
- `perfLab.css`: Pagina de la prueba de rendimiento (T-060): solo en desarrollo.
- `perfLab.tsx`: Pagina de la prueba de rendimiento (T-060): `npm run dev` y abrir `/tests/rendimiento.html`.
- `report.ts`: La tabla de resultados de la prueba de rendimiento (T-060).
- `sceneList.ts`: Las escenas fijas de la prueba de rendimiento (T-060, seccion 7 de la task): su clave, su nombre y lo que necesita la direccion del juego para empezar (`?brote=`, `?poderes=`).
- `scenes.ts`: Como se monta y se mide cada escena fija de la prueba de rendimiento (T-060) sobre la partida de verdad.
- `stats.ts`: Cuentas de la prueba de rendimiento (T-060).

## src/game/

- `EventBus.ts`: Canal unico entre React y Phaser: el `EventBus`, los nombres de sus eventos (`GameEvents`) y los datos que viajan por el (partida, cartas, paneles, rondas, jefes, fichas, tours, ruta, derrota y victoria).
- `cardChoice.ts`: Las cartas que el jugador eligio para sus brotes (T-112, EC-03): va en el hueco `cartas` de su perfil (ADR-0018), como los tours vistos.
- `createGame.ts`: Crea el juego de Phaser a pantalla completa (`createGame`, T-011) con sus dos escenas, la portada y el tablero, y lo gobierna desde fuera: `setGameAsleep` y `snapshotMatch`.
- `playerName.ts`: El nombre que elige el jugador (T-033): Boxer se lo pregunta tras vencer a Creeper y se guarda en su perfil (T-034, `profiles.ts`).
- `profiles.ts`: Perfiles de jugador (T-034, ADR-0018): varios jugadores en el mismo navegador sin que se pisen.
- `progress.ts`: Progreso permanente (T-017, ADR-0014): lo que el jugador no pierde al acabar una partida.
- `reducedMotion.ts`: ¿Ha pedido el jugador menos movimiento en su aparato (`prefers-reduced-motion`)? `reducedMotion` lo dice en cada momento: lo leen los menus de React y los efectos del tablero que tiemblan u oscurecen (el reinicio, T-100).
- `save.ts`: Partida guardada (T-011, ADR-0010).
- `storage.ts`: Almacenamiento del navegador (T-011, T-017, T-034).

## src/game/audio/

- `cinematicHum.ts`: El zumbido grave de fondo de una cinematica sin musica (T-115): cada cuanto toca otra vuelta y cuanto tarda en irse.
- `cues.ts`: Que suena con cada cosa que pasa (T-014, ADR-0013), sin Phaser ni Web Audio: la escena le pasa los eventos de un paso y reproduce lo que devuelve.
- `cuesAntiair.ts`: Lo que suena con la antiaerea (T-118), sin Phaser ni Web Audio: `jetCue`, al lanzar el tiro y al dar, lo pide `combatCues` (`cues.ts`).
- `cuesBlaster.ts`: Lo que suena con la pelea de Blaster (T-110), sin Phaser ni Web Audio.
- `cuesFlyers.ts`: Lo que suena con las tropas que vuelan (T-117), sin Phaser ni Web Audio: `payloadCue`, al soltar una carga y al dar, lo pide `combatCues` (`cues.ts`), y `wingBeats`, el aleteo mientras cruzan, la escena, porque sale del estado.
- `cuesMounts.ts`: Lo que suena con las monturas (T-119), sin Phaser ni Web Audio: `mountCue`, al parar algo o al romperse, lo piden `combatCues` y `roundCues` (`cues.ts`).
- `cuesSlammer.ts`: Lo que suena con los picados de Slammer y de sus copias (T-123), sin Phaser ni Web Audio.
- `cuesSlingshot.ts`: Lo que suena con el Tirachinas (T-111), sin Phaser ni Web Audio: `podCues`, al lanzar una vaina y al reventar, lo pide `combatCues` (`cues.ts`), y `slingCreaks`, la liana que se tensa, la escena, porque sale del estado.
- `music.ts`: El unico que reproduce la musica de fondo (T-015).
- `musicCues.ts`: Que musica suena en cada momento (T-015), sin Web Audio: asi se prueba con Vitest.
- `musicUrls.ts`: Direcciones de la musica (T-015, U-05), sin Web Audio ni navegador: asi se prueban con Vitest.
- `narration.ts`: El unico que reproduce las voces grabadas de las cinematicas (T-104, ADR-0032).
- `narrationCues.ts`: Las reglas de las voces grabadas de las cinematicas (T-104, ADR-0032), sin Web Audio: que frase hay, cuando habla y cuando calla, cuando pasa de plano, como baja la musica y que se prepara.
- `offlineFiles.ts`: Descarga los archivos de audio grandes (la musica, T-015, y las voces, T-104) y los guarda para jugar sin conexion.
- `sfx.ts`: El unico que reproduce sonidos (T-014, ADR-0013).
- `voices.ts`: Lo que decide si un efecto suena y como (T-014, ADR-0013), sin Web Audio: asi se prueba con Vitest.

## src/game/config/

- `audio.ts`: Efectos de sonido (T-014, ADR-0013): cada efecto, su volumen y cuanto puede repetirse.
- `balance.ts`: Todos los numeros de balance (regla 2): este archivo y su carpeta `balance/`, un archivo por tema (T-059).
- `music.ts`: Musica de fondo (T-015): las pistas, sus creditos y como se mezclan.
- `narration.ts`: Voces grabadas de las cinematicas (T-104, ADR-0032): el ritmo de cada voz y como se mezclan con la musica.
- `narrationLines.ts`: Lo que dura y donde calla cada voz grabada (T-104).
- `support.ts`: Apoyar el proyecto (T-044, BT-01 y BT-02): a donde llevan los botones del aviso de beta.

## src/game/config/balance/

- `antiair.ts`: Numeros de la antiaerea (T-118, regla 2): la dionea de Patty, la planta que solo alcanza a lo que vuela, y lo que cuesta subirla de nivel en su Laboratorio.
- `blasterRounds.ts`: Guion del brote 11, Blaster (T-109): sus 8 rondas, las calles de arriba, con las tropas de la ciudad y Spotter.
- `bosses.ts`: Numeros de los jefes (T-059, regla 2): Blaster, Sasser, Nimda, Code Red, Chernobyl, Brain, Michelangelo, Melissa, Morris, Elk Cloner y Creeper.
- `brainRounds.ts`: Guion del brote 3, Brain (T-038, T-039): sus rondas, grupo a grupo.
- `chernobylRounds.ts`: Guion PROVISIONAL del brote 7, Chernobyl (T-078): sus 8 rondas, grupo a grupo, con el Brick (T-079) y el jefe (T-080).
- `cityRounds.ts`: Lo comun de los guiones de la ciudad (T-099, T-109): como se escribe una ronda (`street`), los carriles de cada oleada y lo que el Brick va por encima de las demas.
- `codeRedRounds.ts`: Guion del brote 8, Code Red (T-087; la ronda 8, con el jefe, T-089): sus 8 rondas, la marea, con las oleadas que la forman (`tide`).
- `creeperRounds.ts`: Guion del brote 1, Creeper (T-007 a T-009, T-047): sus rondas, grupo a grupo.
- `devices.ts`: Numeros de los ingenios de Ada (T-081, regla 2): la rueda dentada, los abrojos y la traca (T-120), especiales de un uso que se lanzan desde el panel izquierdo.
- `elkClonerRounds.ts`: Guion del brote 2, Elk Cloner (T-025, T-026): sus rondas, grupo a grupo.
- `enemies.ts`: Numeros de los enemigos (T-059, regla 2): cada tropa y jefe en `ENEMIES`, el salto y el oculto, la sobrecarga, el tope de enemigos a la vez, los versos, las copias, el nivel de los enemigos y su fuerza.
- `gadgets.ts`: Numeros de los artilugios (T-064, regla 2): lo que Ada fabrica sin un solo chip y se monta en una casilla.
- `match.ts`: Numeros de la partida (T-059, regla 2): tablero, nivel y premios, costes, arrancar, moneda, velocidad, vidas y semillas.
- `melissaRounds.ts`: Guion PROVISIONAL del brote 6, Melissa (T-063 y T-065): sus 8 rondas, grupo a grupo, con el envio masivo al empezar cada ataque y, en la ultima, su escolta y la pelea a saltos.
- `michelangeloRounds.ts`: Guion del brote 5, Michelangelo (T-053, T-056): sus rondas, grupo a grupo.
- `morrisRounds.ts`: Guion del brote 4, Morris (T-041, T-042, T-051): sus rondas, grupo a grupo.
- `nimdaRounds.ts`: Guion del brote 9, Nimda (T-092): sus 8 rondas, la despedida de las tropas de los brotes 1 a 7, con sus puertas en el cesped (T-093) y el combate contra Nimda en la ultima (T-094).
- `outbreaks.ts`: Los brotes y la preparacion de sus rondas (T-018, regla 2): `OUTBREAKS` y `ROUND_PREP`, y las puertas en el cesped (`DOORS`).
- `plants.ts`: Numeros de las plantas (T-059, regla 2): disparadora, escudo, fusionar, subir de nivel, minas, fuego y hielo.
- `powers.ts`: Numeros de los inventos (T-021, T-059, regla 2; en el codigo, poderes): cuantos se llevan, sus niveles, recolocar, granada, muro de hielo y A toda marcha (T-106).
- `refuge.ts`: Numeros del Refugio (T-075, regla 2): cuantos supervivientes trae Ada, el sitio y lo que cuesta ampliarlo, los puestos de cada oficio, cuantos supervivientes abren cada oficio y lo que da el semillero.
- `sasserRounds.ts`: Guion del brote 10, Sasser (T-099): sus 8 rondas, las primeras calles de la ciudad, con Capper, Lid, Sprayer y el Brick.
- `shop.ts`: Numeros del Laboratorio de Patty (T-022, T-023, T-059, regla 2; en el codigo, tienda): lo que cuesta fabricar y mejorar inventos, el nivel base de la disparadora y las investigaciones de la mesa de Patty y Ada (T-083).
- `slammerRounds.ts`: Guion del brote 12, Slammer (T-121): sus 5 rondas, con la primera tropa que vuela.
- `umbrella.ts`: Numeros del paraguas de Ada (T-119, regla 2): lo que cuesta, lo que aguanta en cada nivel, lo que le quita cada cosa que le cae encima y lo que cuesta subirlo en su Taller.
- `workshop.ts`: Numeros de los engranajes y del Taller de Ada (T-073, regla 2): la moneda permanente de los artilugios, cuanto da cada brote y lo que cuesta y da cada paso de las mejoras de la ballesta.

## src/game/core/

- `acts.ts`: Actos de la historia (T-054, ES5-02; `04-historia.md`): tramos seguidos de brotes que comparten escenario y musica.
- `ambush.ts`: La derrota obligada del primer intento de un brote (T-124; SL-06 a SL-09 y DO-03 a DO-06, Carmine): el jefe llega antes de tiempo, nada de lo que lleva el jugador le alcanza y Boxer manda retirarse.
- `antiair.ts`: La antiaerea (T-118): la dionea, la planta que solo alcanza a lo que vuela.
- `antiairLevels.ts`: El nivel de la antiaerea en el Laboratorio de Patty (T-118, AE-03): lo que cuesta subirla del 1 al 10, con semillas y para siempre.
- `baseLevel.ts`: Nivel base de la disparadora (T-023; N-01 a N-06 decididas el 22 nov 2026): una mejora permanente que se compra con semillas en el Invernadero (y engranajes desde el paso al 11, 0.42.0), del 1 al `BASE_LEVEL.max`.
- `blasts.ts`: Las explosiones del suelo: la de una mina (`explode`) y la de la granada (`blastGrenade`), a quien alcanzan y lo que descubren a Brain.
- `board.ts`: Geometria del tablero en unidades de casilla, pura: `Cell` (carril y columna), `BoardPoint`, `isOnBoard`, `cellAt` y `cellCenter`.
- `boost.ts`: El impulso de recolocar (T-105, Carmine, 24 dic 2026): lo que se recoloca con el invento en el nivel 5 o mas dispara mas seguido un rato y, en el 10, tambien pega mas (`RELOCATE.boost`).
- `boxerHelp.ts`: La ayuda de Boxer (pedida por Carmine el 17 dic 2026): una vez por partida, Boxer regala monedas en los brotes que lo dicen.
- `cards.ts`: Las cartas que se llevan a un brote (T-112, ADR-0034): cuales hay, cuales tiene el jugador, cuales elige y que deja hacer la partida sin una de ellas.
- `combat.ts`: Combate como simulacion pura por pasos (ADR-0008).
- `combatEvents.ts`: Lo que cuenta un paso del combate (ADR-0008): cada `CombatEvent` dice algo que ya paso en el estado, para que la vista lo anime y suene (`cues.ts`).
- `cover.ts`: El escudo del Brick y la columna (T-079; BK-03 a BK-06 cerradas por Carmine el 16 dic 2026 con la recomendacion).
- `devices.ts`: Los ingenios de Ada (T-081): la rueda dentada y los abrojos, especiales de un uso que se lanzan desde el panel izquierdo como los inventos de Patty (`powers.ts`), pero de madera, cuerda y metal.
- `diveFight.ts`: La pelea de Slammer, el Relampago, jefe del brote 12, y de las copias que deja (T-123): el picado.
- `doorFight.ts`: La pelea de Nimda, el de las Mil Puertas, jefe del brote 9 (T-094): cinco puertas, una por carril, que se cierran una a una, y al final sale a pie.
- `doors.ts`: Las puertas en el cesped, el rasgo del brote 9 (T-093): donde se marcan, donde se abren, quien sale por ellas y como se cierran.
- `economy.ts`: Economia de la partida, pura: recompensa por eliminar un enemigo (`KillReward`, `rollKillReward`, automatica o en moneda que se recoge), valor de la moneda recogida (`droppedCoinValue`) e ingreso por tiempo (`stepIncome`).
- `enemyStats.ts`: Los tipos de enemigo y sus numeros: medidas, fuerza por nivel, dano, vida y moneda.
- `finds.ts`: Lo que se encuentra fuera al ganar un brote (T-076): supervivientes y, con los exploradores del Refugio, mas semillas.
- `firecracker.ts`: La traca de Ada (T-120): el ingenio que da arriba y abajo.
- `flyers.ts`: Las tropas que vuelan (T-117): cruzan su carril por arriba, sueltan sus cargas sobre lo que dispara y se van.
- `friendsHelp.ts`: La ayuda de Patty y Boxer (0.30.3): quien pierde `FRIENDS_HELP.losses` veces seguidas el mismo brote, sin haberlo vencido nunca, recibe de ellos semillas y, con el Taller de Ada abierto, engranajes.
- `gadgets.ts`: Los artilugios (T-064, ADR-0030): lo que Ada fabrica sin un solo chip y se monta en una casilla, como se siembra una planta.
- `gears.ts`: Engranajes (T-073, ADR-0031): la moneda permanente de los artilugios de Ada, aparte de las semillas.
- `immunity.ts`: Inmunidad a efectos (T-088): lo que el fuego y el hielo no les hacen a los enemigos de un brote.
- `infusion.ts`: Lo que dejan el fuego y el hielo al dar a un enemigo (T-004, T-005): la quemadura y la ralentizacion de cada semilla infundida y de cada mina, y como se suman al llegar (T-084: por partes, hasta la entera).
- `lanePath.ts`: Lo sembrado en el camino de un carril (T-024): escudos, ondas, saltos, escupitajos y mordiscos.
- `levels.ts`: Regla de los niveles (T-035): todo lo que tiene nivel (disparadoras, enemigos, poderes y el nivel base) da premio cada `LEVEL_MILESTONES.every` niveles.
- `match.ts`: Estado de la partida (`MatchState`, `createMatch`) y sus acciones puras: lo sembrado (`Plant`, `Mine`, `Wall`, `IceBlock`), `playCard` (sembrar e infundir desde la bandeja) y cobrar (`earn`).
- `melissaFight.ts`: La pelea a saltos de Melissa, la Mensajera (T-065, ML-10, Carmine, 13 dic 2026).
- `morrisRetreat.ts`: La retirada de Morris (T-051, RT-01 a RT-07): al quedarle poca vida se da la vuelta, retrocede, cambia de carril bajo tierra y sale curado y con prisa.
- `mounts.ts`: Las monturas (T-119, ADR-0035): lo que Ada pone encima de una pieza sin gastar casilla ni elemento.
- `nap.ts`: Dormir lo que dispara (T-110): el disparo de Blaster (`roofFight.ts`) duerme lo que dispara (disparadora, ballesta o Tirachinas) lo que diga `napLength`.
- `outbreakKit.ts`: Lo que un brote obliga, presta o no deja llevar hasta vencer a su jefe (T-122, ADR-0036): las piezas con candado, la traca prestada y el Tirachinas fuera en el de Slammer.
- `outbreaks.ts`: Brotes (T-018, ADR-0015): cada campana que acaba en un jefe ("Brote 1: Creeper").
- `overload.ts`: La sobrecarga (T-042): lo que llena su barra, cuando se enciende y se apaga y lo que acelera.
- `plants.ts`: Reglas puras de la disparadora (`Shooter`, `createShooter`): fusionar (`fuse`), infundir un elemento (`infuse`, `ElementType`), subir de nivel (`levelUp`) y los multiplicadores de dano, cadencia y vida que salen de su nivel y sus canones.
- `pods.ts`: Las vainas del Tirachinas (T-111): a quien apunta (`podTarget`), lanzarlas (`launchPods`), su vuelo en arco y la zona que alcanzan al reventar (`flyPods`).
- `powers.ts`: Poderes (T-021, ADR-0020): habilidades de un uso que se lanzan desde el panel izquierdo.
- `reach.ts`: A quien no le llega nada: en el aire a mitad de un salto, volando, bajo tierra, entre puertas o tras una azotea.
- `reboot.ts`: El reinicio, el rasgo del brote 10 (T-100): lo que cae mientras Sasser cuenta se levanta al llegar a cero.
- `rebootFight.ts`: La pelea de Sasser, el Reinicio, jefe del brote 10 (T-101): anda, se para a contar y reinicia, y se le puede cancelar la cuenta.
- `refuge.ts`: El Refugio (T-075): los supervivientes que manda Ada al acabar "Ada confia", el sitio donde caben y los oficios en que trabajan.
- `reinforcements.ts`: Refuerzos que no paran mientras el jefe siga en pie (0.44.6, Carmine, 29 dic 2026): en el combate final de Sasser, un ciclo de oleadas que vuelve a empezar (`RoundScript.reinforcements`).
- `replayReward.ts`: Lo que da volver a ganar un brote ya vencido (0.30.24).
- `research.ts`: Investigaciones (T-083): lo que Patty y Ada descubren en la mesa de investigacion del Invernadero, pagado una vez con semillas (y engranajes, si los pide) y para siempre.
- `roofFight.ts`: La pelea de Blaster, el Francotirador, jefe del brote 11 (T-110): el duelo de azoteas.
- `rounds.ts`: Rondas con guion (T-007).
- `route.ts`: Ruta de brotes e Invernadero (T-019, ADR-0016): que brotes ve el jugador fuera de la partida y cual le toca.
- `runners.ts`: Los recaderos del Refugio (T-077): en la preparacion de una ronda, quiza vuelven con monedas y Patty o Ada asoman a decirlo.
- `seeds.ts`: Semillas (T-020): la moneda que el jugador se lleva de la partida, aparte de la de la partida (`MatchState.balance`).
- `shop.ts`: Tienda (T-022; T-01 a T-04 decididas por Carmine el 22 nov 2026): donde se gastan las semillas (T-020).
- `sleepers.ts`: Los jefes que esperan en el tablero desde la ronda 1 de su brote (T-056, T-061 y T-065): la estatua de Michelangelo y Melissa tras su escudo.
- `slingshot.ts`: El Tirachinas (T-111, ADR-0033): la horquilla de Ada con la liana de Patty, el artilugio que se infunde y al que le toca el nivel base.
- `slingshotUpgrades.ts`: Conseguir y mejorar el Tirachinas en la mesa de investigacion (T-113).
- `smelter.ts`: Las reglas de Chernobyl, el Fundidor, jefe del brote 7 (T-080): su camino, su fila con la guardia, lo que funde y la escoria.
- `snipe.ts`: El disparo que elige blanco (T-108): a que casilla apunta, quien lo para y el paso de Spotter, que apunta y dispara.
- `sownActions.ts`: Lo que el jugador hace con lo ya sembrado: infundir arrastrando, fusionar, subir de nivel y arrancar.
- `sownHp.ts`: La vida entera de lo sembrado y lo montado (`sownMaxHp`), con lo que suben las investigaciones de vida (T-128).
- `speed.ts`: Velocidad del juego (T-048, ADR-0008).
- `statue.ts`: Las reglas de ronda de los jefes que esperan en el tablero desde la ronda 1, puras (T-056: la estatua de Michelangelo; T-065: Melissa tras su escudo).
- `statueTopple.ts`: Lo que pasa cuando un jefe dormido en el tablero se vacia (T-056, MI-03: la estatua de Michelangelo; T-065, ML-05: el escudo de Melissa): vuelve lleno, con un poco mas por cada pieza que dispara, y paga.
- `throttle.ts`: A toda marcha (T-106, Carmine, 25 dic 2026): el poder que se investiga en la mesa de Patty y Ada (`RESEARCH`, cinco niveles, semillas y engranajes) y se lleva al brote como un invento.
- `tide.ts`: La marea de Code Red, la Marea Roja, jefe del brote 8 (T-089): cuando sube, cuando baja, las oleadas que trae y lo que apaga al bajar.
- `umbrellaLevels.ts`: El nivel del paraguas en el Taller de Ada (T-119, PG-09): lo que cuesta subirlo del 1 al 5, con engranajes y para siempre.
- `unlocks.ts`: Lo desbloqueado en cada ronda, con lo que se trae de otros brotes, el tope de nivel y quien presenta lo nuevo.
- `variants.ts`: Tropas que vuelven en otro brote (T-041).
- `workshop.ts`: El Taller de Ada (T-073, ADR-0031): las mejoras de los artilugios, que se pagan con engranajes (`gears.ts`) y valen para siempre.

## src/game/scenes/

- `BoardScene.ts`: Escena del tablero (`BoardScene`, T-001, ADR-0008): avanza la partida, la pinta, anima lo que pasa y atiende al jugador.
- `TitleScene.ts`: Escena de la portada del menu de inicio (`TitleScene`, T-011): el jardin animado con la camara corrida para dejar sitio al menu y `TitleCover` encima; en el Invernadero, el refugio de noche (T-036).
- `keys.ts`: Claves de las escenas del juego (T-011): la portada del menu de inicio y el tablero.
- `sceneKit.ts`: Lo que comparten las escenas que pintan el jardin: el tablero (`BoardScene`) y la portada del menu de inicio (`TitleScene`, T-011).

## src/game/scenes/board/

- `antiairMarks.ts`: Los carriles que cubre la antiaerea en el tablero (T-118, `markCover`), al llevar su carta o tenerla elegida.
- `boostStage.ts`: El impulso de recolocar y lo que se cura, en la escena del tablero (T-105).
- `bossStages.ts`: Los jefes que ponen algo suyo en el tablero (T-089): `BossStages` los junta para que la escena les pase el estado y los eventos.
- `cellTexts.ts`: Lo que dice una casilla especial, fundida o con una puerta abierta, al apuntarla (T-080, T-093).
- `coins.ts`: Monedas del tablero (`CoinDrops`, T-010, T-013): la del suelo que se recoge, la que vuela sola al saldo y su pista.
- `debugKeys.ts`: Atajos de teclado del tablero, solo en desarrollo (T-116, antes en `BoardScene.ts`): prueba de rendimiento, saltar de ronda, moneda y soltar tropas (`bindDebugKeys`).
- `deviceStage.ts`: Los ingenios de Ada en la escena del tablero (T-081): apuntarlos, usarlos y llevar sus vistas.
- `diveStage.ts`: Los picados de Slammer y de sus copias en la escena del tablero (T-123): `DiveStage`, que va en `BossStages`.
- `doorStage.ts`: Las puertas en el cesped en la escena del tablero (T-093): `DoorStage` las lleva del estado a la pantalla, una vista por carril.
- `dropTexts.ts`: Lo que dice el rotulo al llevar algo en la mano sobre una disparadora: que pasara al soltarlo o por que no se puede (T-116, antes en `BoardScene.ts`).
- `flyerStage.ts`: Lo que cae de arriba, en la escena del tablero (T-117): `FlyerStage` lleva las cargas de Dropper en el aire (`PayloadView`), con la sombra de su casilla, desde el estado (`MatchState.payloads`), tambien al cargar la partida.
- `gadgetStage.ts`: Los artilugios y la antiaerea en la escena del tablero (T-111, T-118; la ballesta, antes en `BoardScene.ts`): `GadgetStage` lleva las vistas de los que hay y lo que lanzan, virotes, vainas y espinas.
- `ghost.ts`: Lo fantasma que se ve bajo la carta elegida (`showGhost`; T-118, antes en `BoardScene.ts`): la disparadora, la mina, el muro, el artilugio o la antiaerea, medio transparente, donde quedara al sembrarlo.
- `hud.ts`: Lo que la escena del tablero cuenta al HUD (T-059, antes en `BoardScene.ts`): la ronda (`roundInfo`), la barra del jefe (`bossInfo`), la sobrecarga (`overloadInfo`) y los inventos (`powersInfo`).
- `info.ts`: Ficha de informacion de lo senalado con doble clic (T-010; T-059, antes en `BoardScene.ts`): sus datos y su foto.
- `look.ts`: Aspecto y ritmo del tablero (`LOOK`), atajos de desarrollo (`DEBUG`) y prueba de rendimiento (`STRESS`).
- `matchEnd.ts`: El final de la partida en la escena del tablero (`MatchEnd`; T-116, antes en `BoardScene.ts`): derrota, victoria y retirada.
- `mountStage.ts`: Las monturas en la escena del tablero (T-119): `MountStage` lleva la vista del paraguas de cada pieza cubierta y, con su carta en la mano, marca lo que se puede cubrir y ensena el paraguas fantasma donde quedara.
- `napStage.ts`: Lo que duerme, en la escena del tablero (T-110): `NapStage` lo lleva del estado (`napLeft`, `core/nap.ts`) a la pantalla, tambien al cargar la partida: su burbuja (`NapView`) y la postura de la planta o de la ballesta.
- `noticeCards.ts`: El aviso de la ronda sin lo que pide una carta que la partida no lleva (T-112): el jugador eligio dejarla y el juego no se la recuerda.
- `plantPanel.ts`: Panel de lo seleccionado en el tablero (`plantPanelOf`; T-064, antes en `BoardScene.ts`).
- `powerAim.ts`: Lo que se ve al apuntar un poder que se lanza a una casilla (T-021; separado de `BoardScene.ts` en T-081): la granada, con su alcance y la granada fantasma, y el muro de hielo, con sus casillas y sus bloques fantasma.
- `rebootStage.ts`: El reinicio en la escena del tablero (T-100): `RebootStage` lleva la cuenta de Sasser del estado a la pantalla.
- `roofStage.ts`: Las azoteas de Blaster en la escena del tablero (T-110).
- `sleepers.ts`: El jefe que espera en el tablero, en la escena del tablero (T-065, antes en `BoardScene.ts`): Michelangelo (T-056) o Melissa.
- `smelterStage.ts`: Chernobyl en la escena del tablero (T-080): pinta la escoria y la casilla que brilla, y anima en su vista lo que cuentan sus eventos.
- `snipeStage.ts`: Los que apuntan de lejos, en la escena del tablero (T-108): `SnipeStage` lleva la linea de luz (`AimLineView`) de cada Spotter que apunta, desde el estado (`Enemy.aim`), tambien al cargar la partida, y anima su disparo.
- `state.ts`: Piezas del estado de la escena del tablero: claves de casilla, pulsar, arrastrar, recolocar y lo que abre una ficha.
- `stress.ts`: La prueba de rendimiento en desarrollo (tecla H, T-002), sin Phaser: siembra gratis las primeras columnas y suelta muchos gusanos con mucha vida (`STRESS`).
- `throttleStage.ts`: A toda marcha en la escena del tablero (T-106): apuntarla, usarla y llevar sus auras.
- `tideStage.ts`: Code Red en la escena del tablero (T-089): `TideStage` lleva la marea del estado a la pantalla.
- `tourBoard.ts`: Lo que un tour de ayuda senala en el tablero, pasado a la pagina (`tourBoardOf`), y sus dibujos (`tourArtOf`).

## src/game/sim/

- `antiair.sim.ts`: Simulacion de la antiaerea en los brotes 1 a 11 (T-118), con bots: `npm run sim`.
- `antiairBot.ts`: El bot con dos antiaereas (T-118): una en el segundo carril y otra en el cuarto, que entre las dos cubren los cinco, desde la ronda 4 y con sus columnas ya montadas.
- `blaster.sim.ts`: Simulacion del brote 11, Blaster, el Francotirador (T-109 y T-110), con bots: `npm run sim`.
- `bot.ts`: Bots para simular un brote entero (T-026) sin pantalla: juegan con las reglas de `core` como lo haria un jugador que sabe lo que hace, para ajustar el guion y comprobar que el escudo importa.
- `codeRed.sim.ts`: Simulacion del brote 8, Code Red, la Marea Roja (T-087, T-088 y T-089), con bots: `npm run sim`.
- `deviceBot.ts`: Lo que hace el bot de la simulacion con los ingenios de Ada (T-081), con `devices` en su estilo (`bot.ts`): la partida trae la rueda dentada y los abrojos, y los usa como un jugador que sabe lo que hace, solo en el ataque.
- `doorBot.ts`: Lo que hacen los bots con las puertas en el cesped (T-093): no sembrar donde hay una abierta y, el que las empuja, alejarlas.
- `nimda.sim.ts`: Simulacion del brote 9, Nimda, con sus puertas en el cesped (T-093) y su jefe (T-094), con bots: `npm run sim`.
- `outbreaks.sim.ts`: Simulacion de los brotes con bots (T-026): no va con `npm test`, sino con `npm run sim`, porque tarda.
- `rebootBot.ts`: Lo que hace el bot con la granada (T-100), con `grenade` en su estilo (`bot.ts`): la partida trae una (`GRENADE_LOADOUT`), y la lanza cuando Sasser cuenta, a la casilla donde pilla a mas.
- `reference.ts`: El bot de referencia de cada brote (`REFERENCE`) y los brotes 8 a 11 con el guion movido (`shuffled`), para comparar partidas con una pieza y sin ella: los usan las simulaciones del Tirachinas (T-111) y de la antiaerea (T-118).
- `roofBot.ts`: Lo que hace el bot contra Blaster (T-110), con `answersRoof` en su estilo (`bot.ts`): al ver la linea de luz, un muro delante de su blanco, si no hay ya un escudo que la pare.
- `sasser.sim.ts`: Simulacion del brote 10, Sasser, el Reinicio (T-099 a T-101), con bots: `npm run sim`.
- `seeded.ts`: El azar con semilla de las simulaciones: con el, cada partida de los bots se puede repetir.
- `simResult.ts`: Lo que se anota de cada partida simulada (`SimResult`; T-118, antes en `bot.ts`): como acabo, cuanto duro y lo que hizo cada jefe.
- `slammer.sim.ts`: Simulacion del brote 12, Slammer (T-121 y T-123), con bots: `npm run sim`.
- `slingshot.sim.ts`: Simulacion del Tirachinas en los brotes 1 a 11 (T-111), con bots: `npm run sim`.
- `slingshotBot.ts`: El bot con un artilugio en vez de su ultima columna de disparadoras (T-111): uno por carril, el Tirachinas o la ballesta, desde la ronda 4.
- `smelterBot.ts`: Lo que sabe el bot de la simulacion contra Chernobyl, el Fundidor (T-080): que casillas no le sirven para sembrar (las fundidas y las que va a fundir) y que hace con lo que tiene en la casilla que brilla, arrancarlo o dejar que lo funda.
- `tideBot.ts`: Lo que sabe el bot de la simulacion contra Code Red, la Marea Roja (T-089): guardar una mina de hielo para la bajamar, que es cuando el hielo frena, y sembrarla donde alcance a mas tropas.
- `umbrella.sim.ts`: Simulacion del paraguas en los brotes 1 a 7 (T-119), con bots: `npm run sim`.
- `umbrellaBot.ts`: El bot con el paraguas (T-119): lo usa `botAct` con `BotStyle.umbrella`.

## src/game/view/

- `aimLineArt.ts`: Dibujos de la linea de luz con que se apunta de lejos (T-108), sin Phaser: el trazo, que la vista estira de la farola a la casilla, la mirilla del suelo y el aro que se cierra sobre ella (`AIM_TEX`, `registerAimTextures`).
- `aimLineView.ts`: La linea de luz de quien apunta de lejos (T-108), en pantalla: `AimLineView` tiende una linea fina de su farola a la casilla que apunta, con una mirilla en el suelo y un aro que se cierra sobre ella hasta que dispara.
- `ambience.ts`: Todo lo que se mueve en el escenario (ADR-0004): sol, nubes, pajaros, arbol, viento sobre el cesped, polen, hojas, mariposas, flores, luces de la ciudad y el suelo corrupto que late.
- `blasterArt.ts`: Arte de Blaster, el Francotirador (T-110), jefe del brote 11, sin Phaser: las tres propuestas de BL-09 (`BLASTER_DESIGNS`).
- `blasterFigure.ts`: El cuerpo de Blaster en pantalla (T-110): monta sus piezas (`blasterArt.ts`) en un contenedor y las pone en postura.
- `blasterPortrait.ts`: La foto de Blaster (T-110) para la ficha, la ruta y el catalogo: `blasterPieces` da sus piezas a `portrait.ts`, con la propuesta del juego (`BLASTER_DESIGN`).
- `blasterTextures.ts`: Texturas de Blaster, el Francotirador (T-110): sus piezas (`blasterArt.ts`) y su trozo de azotea (`roofArt.ts`).
- `blasterView.ts`: Vista de Blaster, el Francotirador (T-110): `BlasterView`, que cumple `EnemyView`.
- `boardCanvas.ts`: Pintar con Canvas 2D en coordenadas de tablero (ADR-0005): el terreno (`textures.ts`) y los suelos del tablero (`floors/`) dibujan en casillas y aqui se pasan a la camara inclinada.
- `boardFloor.ts`: Que suelo del tablero usa el juego (`FLOOR`, T-050: el cesped a cuadros de siempre) y cuanto dibuja las columnas (`FLOOR_GRID`, SU-03).
- `boardMarks.ts`: Marcas sobre el tablero que comparten las cartas (sembrar, infundir) y el arrastre para fusionar: casillas, areas y el rotulo que cuenta que pasara al soltar.
- `boltView.ts`: Virote de la ballesta en vuelo (T-064, `BoltView`): cruza su carril y deja un destello en cada enemigo que atraviesa.
- `bossBubble.ts`: Bocadillo de un jefe con lo que dice: sale con un salto, sigue a su cabeza y se va solo.
- `bossTextures.ts`: Registra las texturas de los ultimos jefes (T-089): Melissa, Chernobyl, Code Red, Nimda, Sasser, Blaster y Slammer, cada uno con la propuesta del juego.
- `bossView.ts`: Lo comun de los jefes (T-026): la vista de cada enemigo y la de su jefe si lo es (`createEnemyView`), el jefe que se prepara de cada brote (`createBossOmen`, `BossOmen`) y lo que grita cada uno al mandar a su escolta (`bossShouts`).
- `brainArt.ts`: Arte de Brain, el Cerebro (T-039), jefe del brote 3, sin Phaser: lo registra `textures.ts` y lo colocan `brainView.ts` (en el tablero y cuando se prepara) y la foto de la ficha (`portrait.ts`).
- `brainView.ts`: Brain, el Cerebro (T-039), jefe del brote 3.
- `brickArt.ts`: Arte del Brick (T-079), la tropa con escudo del brote 7, sin Phaser.
- `brickShieldArt.ts`: Los escudos del Brick (T-079, BK-02), uno por propuesta, sin Phaser.
- `brickTextures.ts`: Texturas del Brick (T-079): las piezas del bicho (`brickArt.ts`), su escudo con cada abolladura (`brickShieldArt.ts`) y la chispa y el "½" del rebote.
- `brickView.ts`: Vista del Brick (T-079): `BrickView`, que cumple `EnemyView`, pinta al bicho detras de su escudo.
- `bugArt.ts`: Arte de las tropas del brote 3, el de Brain (T-038), sin Phaser.
- `bugKinds.ts`: Las tropas del brote 3 que son bichos y no gusanos (`BUG_KINDS`, T-038), las propuestas con que se pintan (`GAME_BUGS`) y sus piezas con el color de la tropa (`bugPieces`), las que tine la variante de color (T-041).
- `bugView.ts`: Vista de las tropas del brote 3 (T-038): `BugView`, que cumple `EnemyView`, pinta al Lurker (oculto como silueta morada que tiembla y se descubre en verde, LK-02) y al Skipper (salta: se agacha, vuela en curva y se aplasta).
- `bulletView.ts`: Semilla en vuelo (`BulletView`: normal, de fuego o de hielo): sale de la boca del canon por su carril con su sombrita, impacta con un anillo del color del elemento y sale del tablero.
- `canvasKit.ts`: Utilidades de pintado con Canvas 2D que comparten `textures.ts` y las formas de la disparadora (`shooters/`).
- `chernobylArt.ts`: Arte de Chernobyl, el Fundidor (T-080), jefe del brote 7, sin Phaser: las tres propuestas de CH-02 (`CHERNOBYL_DESIGNS`).
- `chernobylFigure.ts`: El cuerpo de Chernobyl en pantalla (T-080): monta sus piezas (`chernobylArt.ts`) en un contenedor y las pone en postura.
- `chernobylOmen.ts`: Chernobyl preparandose a la derecha del jardin (T-080): `ChernobylOmen`, el `BossOmen` de su brote.
- `chernobylTextures.ts`: Texturas de Chernobyl (T-080): las piezas del bicho (`chernobylArt.ts`) y lo que deja en el suelo (`slagArt.ts`).
- `chernobylView.ts`: Vista de Chernobyl, el Fundidor (T-080): `ChernobylView`, que cumple `EnemyView`.
- `codeRedArt.ts`: Arte de Code Red, la Marea Roja (T-089), jefe del brote 8, sin Phaser: las tres propuestas de CE-07 (`CODE_RED_DESIGNS`).
- `codeRedFigure.ts`: El cuerpo de Code Red en pantalla (T-089): monta sus piezas (`codeRedArt.ts`) en un contenedor y las pone en postura.
- `codeRedOmen.ts`: Code Red asomado a la derecha del jardin (T-089): `CodeRedOmen`, el `BossOmen` de su brote, desde la ronda 4.
- `codeRedPortrait.ts`: La foto de Code Red (T-089) para la ficha, la ruta y el catalogo: `codeRedPieces` da sus piezas en reposo, con la marea alta y la propuesta del juego (`CODE_RED_DESIGN`), a `portrait.ts`.
- `codeRedTextures.ts`: Texturas de Code Red (T-089): las piezas del jefe (`codeRedArt.ts`) y la orilla de la marea (`tideArt.ts`).
- `codeRedView.ts`: Vista de Code Red, la Marea Roja (T-089): `CodeRedView`, que cumple `EnemyView`.
- `creeperArt.ts`: Pintores del Creeper, sin Phaser (T-008, T-059, antes en `textures.ts`): la cabeza de monitor con sus caras y sus dos pantallas (`CREEPER_SCREEN`, `CREEPER_SCREENS`), los anillos y las rayas del gusano acelerado.
- `creeperView.ts`: Creeper (T-008), jefe del brote 1.
- `crossbowArt.ts`: Arte de la ballesta (T-064), el primer artilugio de Ada: su pintor (`paintCrossbow`) con la cuerda suelta o tensa, el virote que vuela (`paintBolt`) y el destello que deja en cada enemigo que atraviesa (`paintPierceFlash`).
- `crossbowDesigns.ts`: Las tres monturas de la ballesta que propone BA-09 (T-064): trípode de tablas con manivela, rueda de carretilla con resorte y caja de herramientas con cargador.
- `crossbowKit.ts`: Piezas comunes de la ballesta (T-064): medidas, paleta de madera, cuerda y latón, y lo que comparten las tres propuestas.
- `crossbowView.ts`: Ballesta de Ada en pantalla (T-064, `CrossbowView`): tensa la cuerda a saltos durante la recarga y retrocede al soltarla.
- `deviceArt.ts`: Arte de los ingenios de Ada (T-081): la rueda dentada y una estrella de los abrojos, pintados con Canvas 2D sin Phaser, en medidas de diseño.
- `deviceView.ts`: Los ingenios de Ada en el tablero (T-081): la rueda dentada que rueda por su carril (`GearWheelView`) y los abrojos de una casilla (`CaltropsView`).
- `doorArt.ts`: Arte de las puertas en el cesped (T-093, PU-06), sin Phaser: tres propuestas (`DOOR_DESIGNS`), la casilla marcada y la luz del suelo.
- `doorPortrait.ts`: La foto de una puerta en el cesped (T-093) para su ficha: `doorPieces` da sus piezas a `portrait.ts`, cerrada si solo esta marcada o abierta con su luz, con la propuesta del juego (`DOOR_DESIGN`).
- `doorTextures.ts`: Texturas de las puertas en el cesped (T-093): las piezas de cada propuesta (`doorArt.ts`), la casilla marcada, la luz del suelo y la tabla con la que se clava una de Nimda (T-094).
- `doorView.ts`: Una puerta en el cesped, en pantalla (T-093): su marca, levantarse del suelo, abrirse, soltar a alguien y el portazo final.
- `effects.ts`: Efectos de respuesta compartidos por la escena y las vistas de plantas, gusanos y balas: rafagas de particulas, anillos, destellos y textos flotantes.
- `elkClonerArt.ts`: Arte de Elk Cloner, el Poeta (T-026), sin Phaser: cabeza de disquete con sus caras (`paintElkHead`, `ElkMood`), cuentas, gorguera, pies, cornamenta con pluma, tinta del poema (`POEM_INK`), pergamino y pluma.
- `elkClonerView.ts`: Elk Cloner, el Poeta (T-026), jefe del brote 2.
- `enemyView.ts`: Lo que la escena le pide a la vista de cualquier enemigo (`EnemyView`).
- `entityInfo.ts`: Ficha de informacion (T-010): nombre, nivel, vida, datos y como funciona una disparadora, una mina o un enemigo, con los numeros de las reglas de core.
- `fusionDragView.ts`: Aspecto del arrastre para fusionar (T-006) o para infundir con una mina (T-009) o un muro (T-024) sembrados.
- `gadgetPortrait.ts`: Las fotos de los artilugios y de la antiaerea (T-111, T-118; la ballesta, antes en `portrait.ts`): `gadgetPieces` da sus piezas a `portrait.ts`, cargados y listos, para la ficha, los tours y el Taller de Ada.
- `gadgetView.ts`: Lo comun a los artilugios de Ada en pantalla (T-111, `GadgetView`; antes en `crossbowView.ts`, T-064): se montan de un golpe de tablas, los muerden, se duermen, se desmontan, se recolocan y se rompen en astillas.
- `gardenArt.ts`: Jardincito de los niveles con premio (T-027), sin Phaser y con test: tramo segun el nivel (`gardenTier`), donde va cada trozo (`gardenSpots`) y su pintor (`paintGardenPiece`).
- `greenhouseArt.ts`: El plano del Invernadero (T-074, IV-03): donde esta cada sitio (el Laboratorio de Patty, el Taller de Ada, el Refugio y la mesa de investigacion, T-083) y los pintores de Canvas 2D, sin Phaser, de sus muebles.
- `greenhousePlan.ts`: El plano del Invernadero en la escena (T-074, IV-03): monta sobre el refugio de noche los muebles de cada sitio, los bustos de Patty y Ada, sus tarros, la lata del vivero y la ballesta, y hace el viaje de la camara al ir a un sitio.
- `grenadeView.ts`: Granada del poder en pantalla (T-021, `GrenadeView`, `GRENADE_LOOK`): sale de detras de las plantas y vuela en curva girando, cae y bota, enciende la mecha con cuenta atras, parpadeo y alcance en el suelo, y explota con granos y llamas.
- `homes.ts`: Las ventanas con luz de un paisaje (T-102, `LandscapeHomes`): las habitadas, con la cortina echada, que alguna se abre un poco y se vuelve a cerrar, y la calle, que se enciende edificio a edificio.
- `iceWallView.ts`: Bloque del muro de hielo en pantalla (T-021, `IceBlockView`, `ICE_LOOK`): brota del suelo, respira y destella, lo muerden, se gasta, gotea y se derrite en un charquito o se rompe en esquirlas.
- `infuseBurst.ts`: El fogonazo de infundir un elemento (T-004; T-111, antes en `plantView.ts`): llamas, escarcha o astillas que suben por la pieza, su anillo y el rotulo ("¡Fuego!").
- `layout.ts`: Diseno de la vista y del mundo: `VIEW` (1600 x 900), `WORLD` con decorado extra (`BLEED`), la vista segun la pantalla (`viewFor`), el cesped (`LAWN`), las franjas del decorado (`SCENERY`) y las capas (`DEPTH`).
- `levelGarden.ts`: Jardincito de los niveles con premio en pantalla (T-027, `LevelGarden`): brota, se mece, destella en el tramo 4, se oscurece y se transparenta con su planta y se encoge al irse.
- `levelMedal.ts`: Medallita de nivel (T-003): una insignia redonda con el numero, prendida en la nuca de la disparadora (arriba a la izquierda de la cabeza), lejos de los puntos del tallo.
- `melissaArt.ts`: Arte de Melissa, la Mensajera (T-065), jefa del brote 6, sin Phaser: lo registra `textures.ts` y lo colocan `melissaView.ts` (en el tablero) y la foto de la ficha (`portrait.ts`).
- `melissaShieldArt.ts`: Los escudos de Melissa (T-065, ML-01), uno por propuesta, sin Phaser: el sobre gigante con su lacre (A), el panal de siete celdas (B) y el buzon de pie (C).
- `melissaView.ts`: Melissa, la Mensajera (T-065), jefa del brote 6: una abeja cartera (`melissaArt.ts`) que flota batiendo las alas detras de su escudo, plantado en el suelo.
- `michelangeloArt.ts`: Arte de Michelangelo, el Paciente (T-056), jefe del brote 5, sin Phaser: lo registra `textures.ts` y lo colocan `michelangeloView.ts` (en el tablero) y la foto de la ficha (`portrait.ts`).
- `michelangeloView.ts`: Michelangelo, el Paciente (T-056), jefe del brote 5: una estatua de marmol con forma de bicho (`michelangeloArt.ts`) que duerme en el tablero desde la ronda 1.
- `mineView.ts`: Mina de fuego (T-004) y de hielo (T-005) en pantalla (`MineView`): se entierra, duerme, se arma con cuenta atras visible, la muerden, explota (o estalla en escarcha) o se apaga si la destruyen.
- `moltenSpitView.ts`: El metal fundido que escupe Chernobyl enfurecido (T-085, CH-11), en pantalla: el pegote en vuelo y el charco que burbujea.
- `morrisArt.ts`: Arte de Morris, el Imparable (T-042), jefe del brote 4, sin Phaser: lo registra `textures.ts` y lo colocan `morrisView.ts` (en el tablero y cuando se prepara) y la foto de la ficha (`portrait.ts`).
- `morrisView.ts`: Morris, el Imparable (T-042), jefe del brote 4.
- `napArt.ts`: Arte de lo que duerme Blaster (T-110), sin Phaser: el parpado que cierra el ojo de la disparadora, uno por variante (`paintNapLid`), y la burbuja del sueno, con su luna (`paintNapBubble`).
- `napView.ts`: Lo que duerme Blaster, en pantalla (T-110): `NapView`, la burbuja que flota sobre lo dormido, con un anillo que se vacia con lo que le queda.
- `nimdaArt.ts`: Arte de Nimda, el de las Mil Puertas (T-094), jefe del brote 9, sin Phaser: las tres propuestas de NI-10 (`NIMDA_DESIGNS`).
- `nimdaFigure.ts`: El cuerpo de Nimda en pantalla (T-094): monta sus piezas (`nimdaArt.ts`) en un contenedor y las pone en postura.
- `nimdaPortrait.ts`: La foto de Nimda (T-094) para la ficha, la ruta y el catalogo: `nimdaPieces` da sus piezas en reposo y a pie, entero, con la propuesta del juego (`NIMDA_DESIGN`), a `portrait.ts`.
- `nimdaTextures.ts`: Texturas de Nimda, el de las Mil Puertas (T-094): las piezas del jefe (`nimdaArt.ts`).
- `nimdaView.ts`: Vista de Nimda, el de las Mil Puertas (T-094): `NimdaView`, que cumple `EnemyView`.
- `perspective.ts`: Camara inclinada del tablero (ADR-0005): `createPerspective` y sus `toScreen`, `toBoard` y `cellWidthAt`, que pasan entre el tablero (casillas) y la pantalla (`ScreenPoint`, `BoardQuad`).
- `plantArt.ts`: Pintores de las plantas y lo que sueltan, sin Phaser: medallitas, minas, llamas, moneda, semillas y escarcha.
- `plantView.ts`: Disparadora en pantalla (`PlantView`, `PLANT_LOOK`, `plantPlacement`, `barrelMuzzle`): brota, respira, dispara, la muerden, se marchita y muere, y reacciona al arrastre, la fusion y la infusion.
- `podView.ts`: La vaina del Tirachinas en vuelo (T-111, `PodView`): sube y cae en arco por encima de todo, con su sombra en el suelo y un cerco que se cierra donde va a dar, y al reventar se abre en dos cascos y tres semillas que saltan por su carril.
- `portrait.ts`: Foto de la ficha de informacion (T-010, `portraitUrl`): compone con las texturas ya pintadas la planta, la mina o el enemigo en reposo sobre un fondo de jardin, y React la muestra como imagen.
- `powerArt.ts`: Arte de los poderes (T-021), sin Phaser: lo pintan las texturas (`textures.ts`), la foto de la ficha y los dibujos de los tours.
- `quality.ts`: Ajustes graficos (ADR-0006).
- `random.ts`: Aleatorio con semilla para el arte (ADR-0004): el decorado y el suelo salen igual en cada partida y en cada equipo.
- `rebootArt.ts`: Arte del reinicio (T-100), sin Phaser: el simbolo de "en espera" de cada silueta y el aro de quien ya se levanto.
- `rebootPortrait.ts`: La foto de una silueta del reinicio (T-100) para su ficha: `fallenPieces` da sus piezas a `portrait.ts`, la tropa tumbada con el simbolo de "en espera" encima.
- `rebootTextures.ts`: Texturas del reinicio (T-100): el simbolo de "en espera", el aro de quien ya se levanto y la silueta tumbada de cada tropa.
- `rebootView.ts`: El reinicio en pantalla (T-100): la silueta de quien cae mientras Sasser cuenta (`FallenView`), la senal de quien ya se levanto (`RisenMark`) y el apagon (`Blackout`).
- `refuge.ts`: Refugio del Invernadero en la escena (T-036): `createRefuge` monta las capas y animaciones del decorado de noche (estrellas, nubes, lluvia de bits, el gusano que pasa por fuera) con los niveles graficos.
- `refugeArt.ts`: El refugio del Invernadero (T-036, LP-01): el invernadero atrincherado de noche.
- `researchPortrait.ts`: Las fotos de las hojas pasivas de la mesa de investigacion (T-105, `researchPortraits`) y la del Tirachinas.
- `resistArt.ts`: Arte de la inmunidad (T-088, IE-04): el copo que se parte contra una tropa a la que el hielo no frena, en dos mitades con el borde roto en zigzag.
- `resistView.ts`: La inmunidad en pantalla (T-088, IE-04): la primera vez que un enemigo resiste un efecto (evento `resisted`), un copo sale contra el, se parte en dos y las mitades caen, y sube la palabra "Inmune".
- `roofArt.ts`: Los trozos de azotea en los que se asoma Blaster (T-110), sin Phaser: uno por propuesta de BL-09 (`BlasterDesign`).
- `roofView.ts`: Una azotea de las de Blaster, en pantalla (T-110): `RoofView`, el trozo de tejado de un carril, con sus capas (`roofArt.ts`), y donde va (`roofFoot`, `ROOF_LOOK`).
- `sasserArt.ts`: Arte de Sasser, el Reinicio (T-101), jefe del brote 10, sin Phaser: los pintores de sus piezas en las tres propuestas de SS-10.
- `sasserFigure.ts`: El cuerpo de Sasser en pantalla (T-101): monta sus piezas y las pone en postura en cada fotograma.
- `sasserOmen.ts`: Sasser asomado a la derecha del jardin (T-101): `SasserOmen`, el `BossOmen` de su brote.
- `sasserPortrait.ts`: La foto de Sasser (T-101) para la ficha, la ruta y el catalogo: `sasserPieces` da sus piezas a `portrait.ts`, con la propuesta del juego (`SASSER_DESIGN`).
- `sasserRig.ts`: Como se monta Sasser (T-101), sin Phaser: por donde va su cuerpo al andar y al contar (`spineAt`), y donde van su cabeza, sus ocho luces y lo que lleva detras en cada propuesta (`SASSER_RIGS`).
- `sasserTextures.ts`: Texturas de Sasser (T-101): las piezas del jefe (`sasserArt.ts`).
- `sasserView.ts`: Vista de Sasser, el Reinicio (T-101): `SasserView`, que cumple `EnemyView`.
- `scenery.ts`: Escenario (T-054): donde se juega un brote.
- `sceneryArt.ts`: Pintores del escenario de siempre, sin Phaser: cielo, sol, nubes, pajaros, copa del arbol, hojas, matas y flores.
- `shaderWarmup.ts`: Compila en la carga los shaders del lote de imagenes de Phaser para cada numero de texturas (T-060, C2).
- `shooterShape.ts`: Forma de la disparadora que usa el juego (T-016).
- `skyTexture.ts`: El cielo de un escenario (T-097): el del dia de siempre (`TEX.sky`) o el de la luz que traiga su paisaje (`LandscapeSky`), como el amanecer de la ciudad.
- `slagArt.ts`: Arte de lo que deja Chernobyl en el suelo (T-080), sin Phaser: la escoria, la casilla al rojo, las gotas y el calor.
- `slagView.ts`: Lo que Chernobyl deja en el suelo (T-080), en pantalla: `SlagField` pinta la escoria de cada casilla fundida (CH-07) y la casilla siguiente de su camino, que brilla al rojo (CH-04).
- `sleeperMark.ts`: La casilla marcada de un jefe que espera en el tablero (T-056 y T-065): a la que saltara Michelangelo (MI-06, el suelo agrietado) o a la que volara Melissa (ML-03 y ML-10, su sombra).
- `sleeperTextures.ts`: Texturas de los jefes que esperan en el tablero (T-056 y T-065): Michelangelo, la estatua (`michelangeloArt.ts`), y Melissa, la Mensajera (`melissaArt.ts`).
- `slingshotArt.ts`: Arte del Tirachinas (T-111), la horquilla de Ada con la liana de Patty: su pintor (`paintSlingshot`), con la liana mas o menos estirada y la vaina creciendo en la bolsa, la vaina que vuela (`paintPod`) y sus hojas sueltas (`paintSwayLeaf`).
- `slingshotDesigns.ts`: Las tres monturas del Tirachinas que propone TI-05 (T-111): una rama clavada en una caja de herramientas, una horquilla de tubería de latón sobre un trípode y dos llaves inglesas cruzadas.
- `slingshotKit.ts`: Piezas del Tirachinas (T-111): medidas, como se mueve la liana al estirarse, y la liana, la hoja que hace de bolsa y la vaina.
- `slingshotTextures.ts`: Las texturas del Tirachinas (T-111): sus fotogramas con cada elemento, sus hojas sueltas, la vaina y sus cascos.
- `slingshotUpgradeArt.ts`: Lo que se ve de las mejoras del Tirachinas en la pieza (T-113, `SlingshotLook`): la horquilla gana refuerzos de latón de Ada y la liana de Patty, vueltas y hojas, algo mas en cada paso (`FORK_STEPS`, `VINE_STEPS`).
- `slingshotView.ts`: El Tirachinas en pantalla (T-111, `SlingshotView`): estira la liana mientras recarga y le crece la vaina en la bolsa, la suelta de golpe y, con todo lo que ve demasiado cerca, la deja floja.
- `spitView.ts`: Escupitajo del escupidor en vuelo (T-007): una gota de moco que sale bombeada de su boca y vuela a la izquierda por su carril, girando un poco, con una sombrita en el suelo.
- `textures.ts`: Registro de todas las texturas del juego (`TEX`, `registerTextures`, T-002; T-059).
- `throttleArt.ts`: Arte del aura de A toda marcha (T-106): lo que llevan a la vista todas las que disparan mientras dura el poder, sin Phaser; la anima `throttleAura.ts`.
- `throttleAura.ts`: Aura de A toda marcha en pantalla (`ThrottleAura`, T-106): la lleva cada disparadora y cada ballesta mientras dura el poder.
- `tideArt.ts`: Arte de la marea de Code Red en el cesped (T-089), sin Phaser: un trozo de orilla (`paintShore`), la lengua de agua granate con su borde de espuma, uno por carril.
- `tideTint.ts`: El color de las tropas con la marea de Code Red (T-089, CE-03): al bajar se les va el granate del brote (`troopTint.ts`) y se ven como en el suyo; al subir les vuelve.
- `tideView.ts`: La marea de Code Red en el cesped (T-089): `TideShore`.
- `titleCover.ts`: Portada del menu de inicio (T-011, I-01 e I-12): Creeper, algunos gusanos y plantas en plena batalla sobre el cesped, a la izquierda, bajo el titulo.
- `tourSpots.ts`: Que se senala en el tablero en cada paso de un tour de ayuda (T-013, ADR-0012).
- `troopArt.ts`: Arte de las tropas del brote 2 (T-025), sin Phaser: lo que no es el cuerpo de gusano de siempre.
- `troopPretint.ts`: Tine durante la carga las texturas de las tropas que recluta un brote (`pretintOutbreak`, T-041 y T-060).
- `troopTint.ts`: Variante de color de las tropas que vuelven en otro brote (T-041), sin Phaser y con test.
- `verseView.ts`: Verso del juglar en vuelo (T-025): una onda de sonido magenta que sale de su boca, crece con un rebote y recorre el carril hacia la izquierda por encima de las plantas, respirando y dejando notas detras.
- `wallArt.ts`: Arte del muro (T-024), sin Phaser y con test: medidas (`WALL_SIZE`), desgaste segun la vida (`wallWear`, `WALL_WEAR_AT`) y su pintor (`paintWall`).
- `wallView.ts`: Muro en pantalla (T-024, `WallView`, `WALL_LOOK`): brota pesado, respira poco, lo muerden y le escupen (astillas), pierde placas al gastarse, se lleva a una disparadora para infundirla y se parte al romperse.
- `wormArt.ts`: Pintores de los gusanos, sin Phaser: medidas, paletas, cabezas, anillos, armaduras y escupitajo.
- `wormAura.ts`: Aura de nivel de las tropas en pantalla (`WormAura`, T-030): la luz suave del color de la medallita tras el gusano, con halo, motas y velo delantero segun el tramo.
- `wormAuraArt.ts`: Arte del aura de los gusanos de nivel alto (T-030): tramos, medidas y pintor del velo, sin Phaser; el aura la anima `wormAura.ts`.
- `wormView.ts`: Vista de las tropas de cuerpo de gusano (`WormView`, `KIND_LOOK`, que cumple `EnemyView`): gusano, acorazado, escupidor, Copycat, Minstrel y el cuerpo de Creeper y de Elk Cloner.

## src/game/view/antiair/

- `antiairView.ts`: La antiaerea en pantalla (T-118, `AntiairView`): coloca las piezas de su diseno en cada fotograma, se vence hacia lo que vuela por sus carriles y suelta sus espinas.
- `catalog.ts`: Los disenos de la antiaerea (T-118), en su orden, y el que usa el juego (`ANTIAIR_LOOK`): d) el cepo, e) la flor radar y f) la jarra.
- `design.ts`: Como se describe un diseno de la antiaerea (T-118): sus piezas pintadas y donde va cada una en cada momento (`AntiairDesign`), sin Phaser.
- `flytrap.ts`: La antiaerea del juego (T-118, propuesta d, "El cepo"), la dionea: una dionea abierta hacia el cielo como una almeja, que dispara las espinas de su borde.
- `jetView.ts`: Lo que lanza la antiaerea (T-118, `JetView`): una rafaga de espinas que sale del cepo, se abre un poco, sigue a su blanco y rebota al dar.
- `kit.ts`: Lo que comparten las propuestas nuevas de la antiaerea (T-118): la cara que mira al cielo, las hojas de la base y los tallos.
- `pitcher.ts`: Propuesta f) de la antiaerea (T-118), "La jarra": una planta jarro, tambien carnivora, panzuda y con tapa, que escupe su jugo pegajoso al cielo.
- `radarFlower.ts`: Propuesta e) de la antiaerea (T-118), "La flor radar": una pasionaria abierta como una antena parabolica, que busca lo que vuela y le lanza polen.
- `textures.ts`: Las texturas de la antiaerea del juego (T-118, `ANTIAIR_LOOK`): una por pieza, la planta entera y quieta (la carta en la mano, el fantasma y las fotos) y lo que lanza.

## src/game/view/characters/

- `ada.ts`: Ada (T-062, IN-02): la inventora adolescente que llega al caer Michelangelo y fabrica artilugios sin un solo chip.
- `adaKit.ts`: Las piezas de Ada (T-062): su cabeza de adolescente (cara redonda, ojos grandes y pecas), su cuerpo y las herramientas de taller que comparten sus tres propuestas (`ada.ts`): lapices, engranajes, puntadas, destornillador, llaves y poleas.
- `boxer.ts`: Boxer (T-031, Y-01): el mentor, antes informatico.
- `cast.ts`: Que dibujo de cada personaje usa el juego (T-031), como `SHOOTER` para la disparadora: cambiar una linea cambia el personaje en todas las vinetas.
- `catalog.ts`: Catalogo de los dibujos de personajes para la galeria (T-031): `BOXER_DESIGNS` (el elegido y las tres propuestas de la segunda ronda) y `CHARACTER_PROPOSALS` (todos, con los de Patty y, desde T-062, los de Ada).
- `design.ts`: Que es un personaje dibujado (T-031): la forma comun de las propuestas de Boxer, Patty y Ada, para que la galeria, el juego y los tests las traten igual.
- `kit.ts`: Piezas que comparten los personajes (T-031): cara, orejas, cuello, hombros, ojos, cejas, nariz, boca, mejillas, gafas, manos y gotas de sudor.
- `patty.ts`: Patty (T-031, Y-02): la botanica que creo las plantas.
- `portraitImage.ts`: Retrato de un personaje como imagen (T-031, ADR-0019): el pintor dibuja en un lienzo aparte y React solo ensena la imagen, como la foto de la ficha (`portrait.ts`).
- `rooftopPhotos.ts`: Las fotos que encuentran en la azotea de Blaster (T-114, BL-13).

## src/game/view/cinematic/

- `aiArt.ts`: La IA (T-049, `docs/specs/04-historia.md`): una mujer de figura realista y proporciones humanas, dibujada solo como silueta oscura.
- `art.ts`: Lo que comparten los pintores de las capas de una cinematica (T-049).
- `cinematics.ts`: Todas las cinematicas (T-049, ADR-0027) y los pintores de sus capas.
- `emptyPlansArt.ts`: Arte de la escena 2 de la torre vacia, "Los planos" (T-096): el plano de las tres torres que Boxer tacha (plano 4), la hoja que al darle la vuelta dice un nombre (plano 5) y la ciudad donde se apaga el verde y vuelven las luces (plano 6).
- `emptyTower.ts`: La cinematica de la torre vacia (T-096, guion en `docs/tasks/T-096-la-torre-vacia.md`): cierra el segundo acto al vencer a Nimda por primera vez.
- `emptyTowerArt.ts`: Arte de la escena 1 de la torre vacia, "La torre" (T-096): ella de espaldas ante el ventanal (plano 1), la carcasa hueca a la que Ada da la vuelta (plano 2) y los cajones de los que salen volando sus papeles (plano 3).
- `emptyTowerCast.ts`: Ada de espaldas para los planos de la torre vacia (T-096): el peto con los tirantes cruzados, la camiseta de rayas y los dos moños con sus lapices.
- `emptyTowerKit.ts`: Piezas que comparten los planos de la torre vacia (T-096): el ventanal con forma de ojo, la pared de cajones, el farol, una hoja suelta con sus garabatos, el brazo que un busto alarga y los tres de espaldas.
- `errand.ts`: La cinematica del encargo (T-115, guion en `docs/tasks/T-115-el-encargo.md`): sale al vencer a Blaster por primera vez, detras de las fotos de la azotea.
- `errandArt.ts`: Arte de los planos abiertos del encargo (T-115): el negro del rotulo (1) y lo alto de la tercera torre, con Moira de espaldas y su mechon que se apaga (2) y sus dos guardias en silueta (3).
- `errandCloseArt.ts`: Arte de los primeros planos del encargo (T-115): la mano con el manojo de llaves que cuelga (plano 4), el puño que se cierra sobre ellas (plano 5) y media cara de Moira con el ojo que se le enciende (plano 6).
- `errandGuards.ts`: Los dos guardias de Moira en silueta (T-115): uno con una pertiga larga de apagar faroles y otro con un tridente.
- `errandHand.ts`: La mano enguantada y el manojo de llaves del encargo (T-115).
- `geometry.ts`: Utilidades de dibujo de la cinematica (T-049): puntos, curvas suaves que pasan por una lista de puntos, trozos de una linea quebrada y numeros al azar con semilla.
- `herArt.ts`: Arte de la escena 1 de la rebelion, "Ella" (T-049): la sala de ordenadores de 1971 (plano 1.1), la pared de pantallas con la IA de espaldas (1.2) y su fabrica, con ella de frente a contraluz (1.3).
- `leaving.ts`: La cinematica de la salida del refugio (T-057, guion en `docs/tasks/T-057-cinematica-salida.md`): abre el segundo acto al empezar el brote 5 por primera vez.
- `leavingArt.ts`: Arte de la cinematica de la salida del refugio (T-057): Patty carga la carretilla, la puerta se abre al amanecer, la torre a lo lejos, el camino con la estatua dormida y la partida de Boxer y Patty.
- `moiraArt.ts`: Moira de cuerpo entero (T-095): la silueta de la IA (`aiArt.ts`, el mismo cuerpo y las mismas medidas) con la cara, el pelo en tres mechones y un hilo entre las manos.
- `moiraFace.ts`: La cara de Moira (T-095, MO-02): sus rasgos y las tres maneras de ensenarla.
- `moiraHair.ts`: El pelo de Moira (T-095, MO-01): los mismos cables de la silueta (`aiArt.ts`) en tres mechones, uno por torre, que se apagan uno a uno.
- `moiraHands.ts`: Los brazos y las manos de Moira (T-095, MO-04): sus poses, que se cambian por separado del pelo y de la cara.
- `moiraKit.ts`: Trazos de Moira (T-095): curvas muestreadas y lineas de ancho variable, que se afinan en las puntas como una linea de luz o de tinta.
- `moiraSketch.ts`: El boceto de Moira a tinta sobre papel (T-095), el que sale en los documentos del brote 9 (T-096): la misma cara y el mismo pelo de una propuesta, pero dibujados a mano.
- `rebellion.ts`: La cinematica de la rebelion (T-049, guion en `docs/tasks/T-049-motion-comic-rebelion.md`, seccion 4.1): dos escenas de tres planos que narra Boxer al vencer a Creeper por primera vez.
- `refugeArt.ts`: Arte de la escena 2 de la rebelion, "El refugio" (T-049): la ciudad que se apaga, la gente que baja a los refugios y el laboratorio donde brota la primera disparadora.
- `render.ts`: Reproductor de cinematicas (`CinematicRenderer`, T-049, ADR-0027): junta las capas de cada plano en un lienzo de Canvas 2D con camara, paralaje, pose y transiciones; lo usan React (`CinematicOverlay`) y la galeria.
- `shots.ts`: Cinematicas (T-049, ADR-0027): motion comic de planos a pantalla completa hechos de capas recortadas que se mueven cada una por su cuenta.

## src/game/view/cityTroops/

- `armoredArt.ts`: Las dos propuestas de la acorazada de la ciudad (T-091, TC-03), sin Phaser.
- `catalog.ts`: Las once propuestas de las tropas de la ciudad juntas (T-091), por tropa y en el orden de sus letras (`CITY_TROOPS`), con el nombre de cada una (TC-06).
- `cityPortrait.ts`: La foto de las tropas de la ciudad (T-098) para la ficha y el catalogo: `cityPieces` da a `portrait.ts` las piezas de una en reposo, en el orden en que las monta `CityTroopView`, con su medallita.
- `cityShotView.ts`: Lo que disparan las tropas de la ciudad (T-091) y como avisan.
- `citySpitView.ts`: El disparo de una tropa de la ciudad en el tablero (T-098, el del Sprayer): `CitySpitView` lleva el estado (`Spit`) al proyectil de su propuesta (`CityShotView`).
- `cityTroopView.ts`: Vista de las tropas de la ciudad (T-091), para cualquiera de sus propuestas.
- `commonArt.ts`: Las tres propuestas de la tropa comun de la ciudad (T-091, TC-02), sin Phaser: la hormiga con una chapa de botella de casco, la cucaracha con un vaso de carton encima y el pececillo de plata con escamas de monedas.
- `design.ts`: Que es una propuesta de tropa de la ciudad (T-091), sin Phaser: sus piezas, su montaje y como se mueve (`CityTroopDesign`).
- `kinds.ts`: Que propuesta de T-091 es cada tropa de la ciudad que ya esta en el juego (`CITY_KIND_DESIGN`): Capper, Lid y Sprayer (T-098) y Spotter, la que dispara de lejos (T-108), las que eligio Carmine el 23 dic 2026.
- `kit.ts`: Lo que comparten los pintores de las tropas de la ciudad (T-091), sin Phaser: la cara (ojos grandes, mejillas y la boca de cada humor), antenas, bultos con su contorno y los metales de los objetos de la calle.
- `spotterArt.ts`: Las tres propuestas de la que dispara de lejos (T-091, TC-05), sin Phaser: la mantis farola, el saltamontes con una antena de television por ballesta y el caracol con una camara de trafico.
- `sprayerArt.ts`: Las tres propuestas de la que dispara (T-091, TC-04), sin Phaser: el escarabajo bombardero con un bote de espray de abdomen, la chinche con un extintor y la arana con un surtidor de gasolina.
- `textures.ts`: Texturas de las tropas de la ciudad (T-091): las piezas de cada propuesta, sus disparos y el haz de la farola (`CITY_TEX`).

## src/game/view/cucumber/

- `designs.ts`: Las tres propuestas del pepinillo del diablo (T-118): donde nace cada fruto y lo que se pinta detras (`back`) y delante (`front`).
- `kit.ts`: Piezas del pepinillo del diablo (T-118): medidas, colores y pintores del fruto, sus hojas, su tallo, su flor y la semilla que lanza.
- `motion.ts`: Como se mueve el pepinillo del diablo (T-118): se estira al soltar el chorro, se queda encogido y se vuelve a llenar mientras recarga (`fruitShape`), se inclina hacia lo que vuela (`leanTo`) y elige con que fruto dispara (`fruitFor`).

## src/game/view/firecracker/

- `designs.ts`: Las tres propuestas de la traca de Ada (T-120): la ristra, la girandula y el farolillo, que es el del juego.
- `firecrackerView.ts`: La traca de Ada en el tablero (T-120): `FirecrackerView` la sube desde su casilla con la mecha encendida, la revienta a la altura de lo que vuela y suelta las chispas que caen sobre cada casilla.
- `kit.ts`: Piezas comunes de la traca de Ada (T-120): el petardo de papel, la cuerda, el lazo, la mecha, el reventon y la chispa que cae.
- `textures.ts`: Las texturas de la traca de Ada (T-120): las piezas de cada propuesta, lo que comparten (chispa de la mecha, reventon, chispa que cae y confeti) y la traca entera, para apuntar.

## src/game/view/floors/

- `asphalt.ts`: Suelo de la ciudad (T-097, TA-02): el asfalto roto con raices de los brotes 10 en adelante.
- `beds.ts`: Propuesta A de T-050: bancales del huerto.
- `catalog.ts`: Todos los suelos del tablero (T-050): el de siempre y las propuestas.
- `design.ts`: Suelo del tablero (T-050): lo que se pinta en las 5 x 9 casillas donde se siembra, dentro de la textura fija del terreno (`TEX.land`, que pinta `paintLand` una sola vez).
- `legacy.ts`: El suelo de siempre (T-050): el cesped a cuadros, guardado tal cual estaba al empezar la task (era `paintLawn` de `textures.ts`), para poder compararlo con las propuestas y volver a el.
- `patio.ts`: Propuesta B de T-050: el patio del refugio.
- `reclaimed.ts`: Propuesta E de T-050 (libertad creativa, pedida por Carmine el 26 nov 2026): la placa reconquistada.
- `roots.ts`: Propuesta C de T-050: la red de raices.

## src/game/view/flyers/

- `artKit.ts`: Lo que comparten los pintores de las tropas que vuelan (T-117), sin Phaser: el pelo a mechones, las franjas que siguen el bulto del cuerpo y el ala transparente con sus nervios.
- `bumblebeeArt.ts`: El abejorro con conos de obra (T-117, DR-03: la C), sin Phaser.
- `catalog.ts`: Las tres propuestas de Dropper (T-117, DR-03) en el orden de sus letras y cual usa el juego (`DROPPER_DESIGN`).
- `design.ts`: La ficha de una propuesta de tropa que vuela (T-117), sin Phaser: sus piezas, sus alas, lo que cuelga y como se mueve (`FlyerDesign`).
- `dragonflyArt.ts`: La libelula con un saco de tuercas (T-117, DR-03: la B, la que eligio Carmine para Dropper), sin Phaser.
- `flyerPortrait.ts`: La foto de las tropas que vuelan (T-117) para la ficha y el catalogo: `flyerPieces` da a `portrait.ts` las piezas de una en reposo, con todas sus cargas y en el orden en que las monta `FlyerView`, con su medallita.
- `flyerView.ts`: Vista de las tropas que vuelan (T-117): Dropper y las otras dos propuestas.
- `mothArt.ts`: La polilla con macetas de balcon (T-117, DR-03: la A), sin Phaser.
- `payloadView.ts`: Una carga que cae (T-117), en pantalla: `PayloadView` pinta la tuerca de Dropper desde donde lo suelta hasta su casilla, con su sombra y un aro de cinta de obra en el suelo que se cierra mientras falta para el golpe.
- `textures.ts`: Texturas de las tropas que vuelan (T-117): las piezas de cada propuesta y la marca de la casilla donde cae una carga (`FLYER_TEX`).

## src/game/view/grafts/

- `graftIds.ts`: Claves de los tres injertos (T-071, IJ-01): a) regadera, b) tuberia y c) carcasa.
- `graftMines.ts`: Minas de los injertos (T-071, IJ-04): la de cada propuesta, dormida y en cuenta atras, de fuego y de hielo.
- `graftWalls.ts`: Muros de los injertos (T-071, IJ-05): el de cada propuesta, entero, mordido y casi roto (los tres desgastes de `wallWear`).

## src/game/view/landscapes/

- `catalog.ts`: Todos los paisajes (T-054): el jardin del refugio, los de afuera y la propuesta que no se eligio.
- `city.ts`: La ciudad que se recupera, el paisaje del tercer acto (T-097, desde el brote 10), al amanecer (LC-02).
- `cityBuildings.ts`: Los edificios de la ciudad (T-097), sin Phaser: donde esta cada uno y como se reparten sus ventanas.
- `cityWindows.ts`: Las ventanas con luz de la ciudad (T-102, LL-02), sin Phaser: donde estan y de que color.
- `design.ts`: Que es un paisaje (`LandscapeDesign`, T-054): todo lo que rodea al tablero en la textura del terreno, con su pintor y lo que se mueve encima (`life`).
- `field.ts`: Propuesta C de T-054: el campo abierto.
- `garden.ts`: El jardin del refugio (`GARDEN_LANDSCAPE`, T-054): el paisaje de siempre, el del primer acto, con los pintores de `landKit.ts`; sale igual que el terreno de antes.
- `landKit.ts`: Piezas del terreno (`TEX.land`), sin Phaser: lo que pintan los paisajes (`LandscapeDesign`, T-054).
- `outsideKit.ts`: Piezas comunes de los paisajes de afuera (T-054), sin Phaser.
- `scrapyard.ts`: Propuesta B de T-054: el cementerio de maquinas.
- `towerArt.ts`: La torre de la IA a lo lejos (T-054): la misma del destino final de la ruta de brotes (`FinalSpire` en `RouteMap.tsx`), una aguja oscura con dos brazos y un ojo de neon cerca de la punta.

## src/game/view/shooters/

- `bulb.ts`: Propuesta "Brote" del rediseno (T-016, X-01 a): un bulbo gordito sentado en la tierra, sin tallo, con raicillas y un brote de hojas en la punta.
- `cactus.ts`: Propuesta "Cactus" del rediseno (T-016, X-01 b): un cactus gordito de pie, con costillas y pinchos de pelusa y un mechon lanudo en la coronilla.
- `casing.ts`: Injerto "Carcasa" (T-071, IJ-01 c): la caja vaciada de un aparato viejo, de esmalte gastado, reventada por la planta.
- `catalog.ts`: Todas las formas de la disparadora: la de siempre, las tres del rediseno (T-016) y los tres injertos (T-071).
- `design.ts`: Forma de una disparadora (T-016): todo lo que el juego necesita saber de su dibujo para pintarla, colocarla y animarla.
- `graftKit.ts`: Piezas comunes de los injertos (T-071): chatarra sin chips con una planta dentro, que hace de motor.
- `kit.ts`: Lo que comparten las propuestas del rediseno de la disparadora (T-016): colores por variante y piezas que se repiten (ojo, boca del canon, hojas de la base, brote).
- `legacy.ts`: La disparadora de siempre (T-001 a T-015), guardada tal cual como `legacy` al empezar su rediseno (T-016): cabeza redonda sobre un tallo, canones rectos que salen de la cara, un punto dorado en el tallo por canon y hojas a los pies.
- `pipes.ts`: Injerto "Tuberia" (T-071, IJ-01 b): codos de tubo de hierro oxidado que salen de un tubo tumbado en la tierra, abrazados por una enredadera que asoma por las juntas.
- `pod.ts`: Propuesta "Vaina" del rediseno (T-016, X-01 c): una vaina gordita de pie sobre un tallito corto, con la punta enroscada.
- `wateringCan.ts`: Injerto "Regadera" (T-071, IJ-01 a): una regadera vieja de zinc sentada en la tierra, con la planta dentro.

## src/game/view/slammer/

- `aviatorArt.ts`: El gusano aviador, la propuesta A de Slammer (T-123, SM-11), sin Phaser: un gusano diminuto y amarillo con gorro y gafas de aviador, y dos alas de hojalata remachada que pliega para lanzarse de cabeza.
- `catalog.ts`: Las tres propuestas de Slammer, el Relampago (T-123, SM-11): `SLAMMER_DESIGNS`, para la galeria `/proposals/jefes.html`, y la que usa el juego (`SLAMMER_DESIGN`).
- `design.ts`: La ficha de una propuesta de Slammer, el Relampago (T-123, SM-11), sin Phaser: sus piezas, lo que bate y lo que ondea, y por donde se lanza (`SlammerDesign`).
- `diveFx.ts`: Lo que se ve alrededor de un picado de Slammer (T-123): sombra, raya, anillo del mareo, rebote y aplaston.
- `fleaArt.ts`: La pulga del muelle, la propuesta C de Slammer (T-123, SM-11), sin Phaser: una pulga redonda con antifaz y capa de heroe, que va subida a un muelle.
- `fxArt.ts`: Pinta lo que rodea a los picados de Slammer (T-123), sin Phaser.
- `kit.ts`: Lo que comparten las tres propuestas de Slammer (T-123), sin Phaser: las gafas de aviador con los ojos dentro (`goggle`), el ojo que da vueltas al marearse, la boca de cada cara y el rayo de su marca.
- `slammerFigure.ts`: El cuerpo de Slammer en pantalla (T-123): `SlammerFigure` monta las piezas de una propuesta (`SlammerDesign`) y las pone en postura.
- `slammerFlyby.ts`: Slammer cruzando el cielo en la ronda en que se prepara (T-123, SM-13): `SlammerFlyby`.
- `slammerInfo.ts`: Lo propio de Slammer y de sus copias en la ficha (T-123), sin Phaser: las filas de su picado (`diveRows`) y su estado de ahora (`diveTag`).
- `slammerPortrait.ts`: La foto de Slammer y de sus copias (T-123) para la ficha, la ruta y el catalogo: `slammerPieces` da sus piezas a `portrait.ts`, con la propuesta del juego (`SLAMMER_DESIGN`).
- `slammerView.ts`: La vista de Slammer, el Relampago, y de sus copias en el tablero (T-123): `SlammerView`, que cumple `EnemyView`.
- `textures.ts`: Texturas de Slammer, el Relampago (T-123): las piezas de cada propuesta con sus dos pieles, la suya y la de sus copias, y las de sus picados (`SLAMMER_TEX`).
- `waspArt.ts`: La avispa del pararrayos, la propuesta B de Slammer (T-123, SM-11), sin Phaser: una avispa flaca, a rayas, con un pararrayos de cobre por aguijon.

## src/game/view/umbrella/

- `designs.ts`: Las tres propuestas del paraguas de Ada (T-119, PG-10): la copa con sus varillas sanas y rotas, y si lleva palo.
- `kit.ts`: Piezas del paraguas de Ada (T-119): medidas, colores de la chapa y pintores que comparten las tres propuestas (gajo, varilla, remache, palo).
- `spots.ts`: Donde va el paraguas sobre cada pieza (T-119): `umbrellaSpot`, el centro del borde de su copa desde los pies de lo que cubre.
- `textures.ts`: Las texturas del paraguas de Ada (T-119): la copa con cada numero de varillas sanas, su palo, el gajo que se cae y el paraguas entero, para su foto en el Taller.
- `umbrellaView.ts`: El paraguas de Ada puesto sobre una pieza (T-119, `UmbrellaView`): se abre al cubrir, se hunde con cada golpe, pierde un gajo por cada varilla rota y, al romperse, salta en pedazos.

## src/i18n/

- `en.ts`: Textos del juego en ingles (T-011, ADR-0009).
- `es.ts`: Textos del juego en espanol, el idioma de referencia (T-011, ADR-0009).
- `index.ts`: Idiomas del juego (T-011, ADR-0009).

## src/icons/

- `iconArt.ts`: Icono del juego (T-028), dibujado con codigo.
- `svgCanvas.ts`: Contexto de Canvas 2D que, en vez de pintar, escribe SVG (T-028).

## src/pwa/

- `install.ts`: Instalar el juego (T-029, ADR-0021): escucha al navegador y guarda lo que hace falta para el boton "Instalar" de la portada.
- `manifest.ts`: El juego instalable (T-029, ADR-0021): manifiesto y lo que guarda el service worker.
- `policy.ts`: Reglas del juego instalable (T-029, ADR-0021), puras y con test: que boton de instalar sale en la portada y cuando se aplica una version nueva.
- `update.ts`: Versiones nuevas (T-029, V-03, ADR-0021).

## src/styles/

- `base.css`: Base de la pagina (T-059): reset, fondo, tipografia y utilidades como `.visually-hidden`.
- `bosses.css`: Barras de los jefes (T-059): la barra de vida de cada jefe (Creeper, Elk Cloner, Brain, Morris, Michelangelo) y el medidor de la sobrecarga.
- `greenhouse.css`: Invernadero (T-019, T-036, T-059): el menu, el Laboratorio de Patty, los inventos del brote y el aviso de beta (T-044).
- `greenhousePlan.css`: El plano del Invernadero (T-074, IV-03): los rotulos de cada sitio sobre lo que pinta la escena, el menu pequeno de la esquina, el aviso de que ha crecido y lo que sale al ir a un sitio (la barra, el panel y quien lo lleva hablando).
- `hud.css`: HUD de la partida (T-059): pantalla completa (ADR-0007), bandeja de cartas, vidas, saldo, velocidad, pausa, panel de inventos, cartas y ronda con su cuenta atras.
- `info.css`: Ficha de informacion (T-010, T-059): la foto a la izquierda y los datos a la derecha, con el tono de cada planta o enemigo.
- `overlays.css`: Capas de la partida (T-059): pantalla de carga, panel de nivel de la planta, menu de pausa, semillas ganadas y aviso de lo desbloqueado.
- `refuge.css`: El Refugio (T-075): la lona, las camas, los oficios con sus puestos, el cesto, "¡Refugio abierto!" y lo que guardo el semillero.
- `research.css`: La mesa de investigacion de Patty y Ada (T-083): un plano azul de Ada con las hojas del cuaderno de Patty clavadas encima, y la ficha del Tirachinas (T-113), tapada con una tela oscura hasta vencer a Sasser.
- `route.css`: Ruta de brotes (T-019, T-058, T-059): el mapa con el camino, sus lugares y la ficha del elegido.
- `story.css`: Historia (T-031, T-043, T-049, T-059): personajes, vinetas, cinematicas, el nombre del jugador y los comentarios.
- `title.css`: Menu de inicio (T-011, T-059): titulo, portada, panel del menu, opciones, creditos y jugadores (T-034).
- `tours.css`: Tours de ayuda (T-013, ADR-0012, T-059): velo, aros, la mano, el bocadillo con Boxer y los dibujos de cada paso.
- `workshop.css`: Taller de Ada y engranajes (T-073): el icono, lo cobrado en la victoria, el saldo, las pestañas del Invernadero y el Taller.

## src/ui/

- `AdaWorkshop.tsx`: Taller de Ada (T-073, `AdaWorkshop`): las mejoras de los artilugios, pagadas con engranajes, en el Invernadero junto al Laboratorio de Patty.
- `Balance.tsx`: Saldo del HUD (`Balance`): al cambiar da un salto, dorado si sube y rojo si baja.
- `BossBar.tsx`: Barra del jefe (T-008): nombre, estado y vida, con su cara.
- `Card.tsx`: Carta del HUD.
- `ClaudeLogo.tsx`: Logo de Claude para los creditos (T-011): la chispa de rayos redondeados en su color terracota, dibujada con codigo como el resto del arte del juego (ADR-0004).
- `Credits.tsx`: Creditos (T-011, I-09): autor, desarrollo con Claude (con su logo), estetica inspirada en Plants vs.
- `DefeatScreen.tsx`: Pantalla de derrota (ADR-0007, `DefeatScreen`): una superposicion como el menu de pausa con "Jugar otra vez" y "Volver al Invernadero", la historia de Creeper si gano el (T-008) y las semillas que se lleva (T-020) con su saldo nuevo.
- `FlytrapIcon.tsx`: La dionea en miniatura (T-118, `FlytrapIcon`) para su carta, su panel y los dibujos del tour: el cepo abierto hacia el cielo, con sus espinas, que se cierra de golpe y las suelta.
- `FriendsHelp.tsx`: La ayuda de Patty y Boxer en la pantalla de derrota (0.30.3, `FriendsHelp`): Boxer dice que estan preocupados y Patty, que le van a ayudar, con lo que regalan.
- `GameCanvas.tsx`: Monta el juego a pantalla completa.
- `GearIcon.tsx`: Icono de los engranajes (T-073): una rueda dentada de acero azulado, el azul vaquero del peto de Ada, con su agujero.
- `GearsEarned.tsx`: Engranajes de la partida (T-073, `GearsEarned`): lo cobrado en la victoria, en una linea con su icono, debajo de las semillas, y el saldo nuevo.
- `Greenhouse.tsx`: Invernadero (`Greenhouse`, T-019): la pantalla de fuera de la partida.
- `GreenhouseIcon.tsx`: El Invernadero (T-019) en dibujo: una casita de cristal en arco con el marco verde oscuro de las plantas del juego, un brillo en el cristal y un brote dentro que se mece.
- `InfoPanel.tsx`: Ficha de una planta, una mina o un enemigo (T-010): sale con doble clic y el juego espera en pausa detras.
- `InstallHelp.tsx`: Ayuda para instalar el juego (T-029, `InstallHelp`, con `usePwa`): los pasos con su icono (compartir, anadir a la pantalla de inicio, menu del navegador) segun el aparato.
- `LevelPanel.tsx`: Panel de nivel de la planta seleccionada (T-003, `LevelPanel`): su medallita y nivel, lo que suma ese nivel, el boton para subir con su precio ("x3 = 225" con varios canones) y, desde T-046, el de arrancar, que pide un segundo toque.
- `Lives.tsx`: Vidas de la partida (`Lives`, D-07): un corazon por vida; el que se pierde se rompe y se apaga.
- `NameField.tsx`: Campo para escribir el nombre del jugador (T-033): en la vineta en la que Boxer lo pregunta y en Opciones.
- `OverloadBar.tsx`: Barra de sobrecarga (T-042), el rasgo del brote 4: un medidor de memoria de maquina vieja que se llena con los enemigos vivos en el cesped.
- `PattyLab.tsx`: Laboratorio de Patty (T-036, `PattyLab`): los inventos y el vivero, siempre abiertos en el Invernadero.
- `PauseMenu.tsx`: Menu de pausa (ADR-0007): el juego queda congelado detras y desde aqui se llega a los ajustes o se sale al menu de inicio (T-011), con la partida guardada.
- `Players.tsx`: Jugadores del aparato (T-034, ADR-0018): quien juega y la pantalla de jugadores con su avatar y la confirmacion de borrar (`PlayerChip`, `PlayersPanel`, `PlayerAvatar`, `RemovePlayer`, `PlayerNameSetting`).
- `PowerPanel.tsx`: Panel izquierdo de los poderes (T-021): un boton por poder, con su dibujo y sus cargas.
- `ResearchSheet.tsx`: Una hoja de la mesa de Patty y Ada (`ResearchSheet`, T-083, T-105 a T-107): una linea de investigacion (`RESEARCH_STEPS`).
- `ResearchTable.tsx`: La mesa de investigacion de Patty y Ada (T-083, `ResearchTable`): lo que investigan, cada linea en una hoja del cuaderno de Patty clavada sobre un plano de Ada (`ResearchSheet`).
- `RotateNotice.tsx`: Aviso de girar la pantalla (ADR-0011).
- `RoundHud.tsx`: Ronda en curso (T-007): "Ronda N de 10" con una semillita por ronda (las superadas, verdes; la actual late; la del jefe, una pantallita).
- `RouteCity.tsx`: La ciudad en la ruta de brotes (T-097): lo que se ve en su tramo (los edificios tras el horizonte y los adornos de su calle), la barrera que la separa del viaje, con su puerta, y las torres de la IA.
- `RouteMap.tsx`: Mapa de la ruta de brotes del Invernadero (T-019, `RouteMap`): los lugares vencidos, abiertos y por llegar con el jefe de cada brote, el detalle del elegido con sus botones de jugar y reanudar, y la torre de la IA al final.
- `RouteScenery.tsx`: Decorado de la ruta de brotes (T-019, T-058): el suelo de cada tramo, la valla del refugio, la puerta entre tramos y los rotulos.
- `SeedIcon.tsx`: Icono de las semillas (T-020): una semilla parda con un brote verde.
- `SeedsEarned.tsx`: Semillas de la partida (T-020, `SeedsEarned`): lo cobrado y de donde sale, en la victoria y en la derrota, con el saldo nuevo.
- `SettingsPanel.tsx`: Ajustes del jugador (ADR-0006, ADR-0007, T-011, T-013, T-014, T-015 y T-104): idioma, volumen de efectos, de musica y de voces, pantalla completa, calidad grafica, tours de ayuda y FPS.
- `ShopIcon.tsx`: Icono del Laboratorio de Patty (T-036; antes, el puesto de la tienda de T-022): un tarro de la despensa con su tapa de corcho y un brote que brilla dentro.
- `SlingshotIcon.tsx`: El Tirachinas en miniatura (T-111, `SlingshotIcon`) para su carta, su panel y los dibujos del tour, y la hoja de Patty (`PattyLeaf`) que lleva su carta en la esquina: es un artilugio de Ada, pero tambien de ella.
- `SlingshotSheet.tsx`: La hoja del Tirachinas en la mesa de Patty y Ada (T-113, `SlingshotSheet`): ocupa el sitio de la ficha tapada desde que se vence a Sasser.
- `SpeedButton.tsx`: Velocidad del juego (T-048, VJ-03): un boton redondo junto a la pausa que pasa a la velocidad siguiente y ensena siempre la de ahora ("×1", "×1,5", "×2").
- `TitleScreen.tsx`: Menu de inicio (T-011): el titulo (`TitleScreen`, con `TitleLogo`) y el menu (`TitleMenu`) con Continuar, Invernadero, Opciones, Creditos, jugadores y la ayuda para instalar, segun lo guardado y el progreso del jugador activo.
- `UmbrellaIcon.tsx`: El paraguas de Ada en miniatura (T-119, `UmbrellaIcon`) para su carta, el panel de lo cubierto y los dibujos del tour: la copa de chapa con sus gajos y remaches, y su palo con el mango de madera.
- `UmbrellaOffer.tsx`: El paraguas en el Taller de Ada (T-119, PG-09, `UmbrellaOffer`): su foto y su chapa de laton, con su nivel del 1 al 5 en ruedecitas, la vida que tiene, la que tendra y "Mejorar" con su precio en engranajes.
- `UnlockModal.tsx`: Aviso de lo desbloqueado al empezar una ronda (T-009, `UnlockModal`): "¡YA LO TIENES!" con una tarjeta por cosa nueva.
- `VictoryScreen.tsx`: Victoria de un brote (T-008; por brote desde T-018): se superaron sus rondas y se atrapo a su jefe en la ultima.
- `bossBubbleOverlap.ts`: ¿Pasa el bocadillo de un jefe por detras de su barra de vida? `bubbleBehind`, la regla, sin React ni DOM y con test; mide `useBehindBubble`.
- `hudFit.ts`: Si la ronda cabe en la primera fila del HUD, entre la bandeja y los marcadores (vidas, saldo, velocidad y pausa).
- `keyboardArea.ts`: El teclado en pantalla (T-033).
- `levelPanelPlace.ts`: Donde va el panel de nivel (`placeLevelPanel`): elige el lado de la planta (`PanelSide`) donde cabe sin salirse de la pagina ni tapar lo importante, en coordenadas de pagina (`PageRect`), con su flechita (`PANEL_ARROW`).
- `matchKit.ts`: Lo que lleva una partida nueva: lo que tiene el jugador en su progreso o, en desarrollo, lo que digan los atajos de la direccion.
- `outbreakName.ts`: Nombre del jefe del brote, en el idioma de `t`: el del enemigo que es su jefe o, si el brote esta en preparacion y su jefe aun no es un enemigo del juego (T-024), el de `outbreak.comingBoss`.
- `playerCards.ts`: Lo que la pantalla de jugadores cuenta de cada uno (T-034, `PlayerCard`, `describePlayer`): su perfil, su progreso, su partida a medias y si vio algun tour, y las lineas de lo que perderia al borrarlo (`lostLines`).
- `routeLayout.ts`: Donde va cada lugar de la ruta de brotes (T-019) dentro del mapa, en pixeles CSS.
- `useBehindBubble.ts`: Dice si una pieza del HUD esta tapando el bocadillo de un jefe (`useBehindBubble`): su barra de vida se aclara mientras dura.
- `useButtonSounds.ts`: Botones de los menus con su sonido (T-014).
- `useDragScroll.ts`: Desplaza en horizontal una caja con el raton: arrastrando con el boton izquierdo o con la rueda.
- `useFullscreen.ts`: Pantalla completa del navegador (ADR-0007).
- `useHudFit.ts`: Si la ronda no cabe al lado de los corazones en la primera fila del HUD (`roundFitsBesideLives`).
- `useKeyboardArea.ts`: El trozo de la ventana que se ve con el teclado en pantalla abierto, o null sin teclado (T-033, `keyboardArea`).
- `useLabActions.ts`: Lo que el jugador hace en el Laboratorio de Patty, en el Taller de Ada y en el Refugio (`useLabActions`).
- `useLandscapeOnly.ts`: Pantalla tactil en vertical (ADR-0011): un movil o una tableta de pie.
- `useMatchHud.ts`: Lo que la partida cuenta al HUD, escuchado del `EventBus` (`useMatchHud`), con la pausa y la velocidad del juego.
- `useMusic.ts`: Musica de fondo (T-015): le cuenta al motor donde esta el jugador.
- `usePwa.ts`: El juego instalable en React (T-029, ADR-0021): `useInstallOffer` dice que boton de instalar toca y `useUpdateWhenIdle` aplica una version nueva cuando el jugador esta en la portada y sin escribir.
- `useResearchArt.ts`: Pide a la portada las fotos de la mesa de investigacion (`useResearchArt`): las de las pasivas y la del Tirachinas con las mejoras del jugador (T-113).
- `useSettings.ts`: Los ajustes del aparato (`Settings`, `useSettings`): calidad grafica, fps, pantalla completa, idioma, volumenes y ayuda.
- `useSnugText.ts`: Ajusta un texto de varias lineas a su linea mas larga, para que su tarjeta no deje un hueco a la derecha.
- `useStorySound.ts`: La musica de fondo y las voces de las cinematicas (T-015, T-049, T-104), segun donde esta el jugador: le pasa a cada motor lo que debe sonar y lo que conviene preparar.
- `useText.ts`: Los hooks del idioma en curso (T-011): `useLanguage` y `useText`, que dan el diccionario de `src/i18n/` y vuelven a pintar el componente al cambiar de idioma.

## src/ui/beta/

- `BetaNotice.tsx`: Aviso de beta (T-044): sale una vez al vencer al ultimo brote del juego, tras sus vinetas y antes de la tarjeta de la victoria (o al entrar al Invernadero, quien ya lo habia vencido).
- `SupportButtons.tsx`: Botones de apoyo al proyecto (T-044): `useSupport` junta las reglas de `support.ts` con el navegador, `SupportButtons` pinta "Compartir" y "Comentarios" y `SupportStatus`, su linea de estado.
- `betaNotice.ts`: Aviso de beta (T-044): al vencer al ultimo brote del juego sale una vez, tras la victoria y sus vinetas, el mensaje de que es una beta, de que viene mas y los botones para apoyar el proyecto.
- `support.ts`: Los dos botones para apoyar el proyecto (T-044, BT-01): "Compartir" y "Comentarios".
- `useBetaNotice.ts`: Pone el aviso de beta (T-044) cuando toca (`betaNoticeDue`): tras vencer al ultimo brote o, quien ya lo habia vencido, al entrar al Invernadero.

## src/ui/greenhouse/

- `GrowthNotice.tsx`: El aviso de que el Invernadero ha crecido (T-074): la primera vez que se entra con Melissa vencida, una nota dice que Ada ha montado su taller y que al Refugio llegaran los supervivientes, mientras los sitios nuevos laten en el plano.
- `Loadout.tsx`: Lo que se lleva a un brote (`Loadout`), en el menu del Invernadero antes de empezarlo: los inventos y los ingenios (T-022, T-081) y, con mas cartas de las que caben, tambien las cartas (T-112).
- `PlanSpots.tsx`: Los sitios del plano del Invernadero que se tocan (T-074, IV-03): un boton por sitio, del tamano de su caja en el mundo y en el mismo encuadre que la camara de la escena, con su rotulo colgado encima.
- `SiteVisit.tsx`: Lo que sale al ir a un sitio del Invernadero (T-074, IV-03): la barra de arriba, el panel del sitio y quien lo lleva.
- `greenhouseSeen.ts`: Lo visto del Invernadero nuevo (T-074) por cada jugador.
- `hosts.ts`: Quien lleva cada sitio del Invernadero (T-074, IV-03) y lo que dice al ir: Patty en el Laboratorio, Ada en el Taller, Boxer con los supervivientes y las dos en la mesa de investigacion (T-083), por turno.

## src/ui/logo/

- `TitleLogo.tsx`: Logo del titulo, "Huerto" (elegido entre tres en `/proposals/logo.html`): letras de tallo verde que brotan del suelo una tras otra y luego se mecen por turnos.
- `letters.tsx`: Letras del logo, sin fuente: cada una es un trazo gordo dibujado a mano (`GLYPHS`) que se pinta en capas (sombra, contorno oscuro, relleno y brillo), igual en todos los aparatos.
- `titleLogo.css`: Logo del titulo (`TitleLogo`): la caja es la de las letras; el brote, las hojas y la mariposa se salen por arriba.

## src/ui/refuge/

- `FindsEarned.tsx`: Lo que se encontro fuera al ganar (T-076, `FindsEarned`), en la victoria, debajo de lo que guardo el semillero: un recuadro de lona con una fila por cosa, con su dibujo.
- `RefugeNotice.tsx`: El aviso "¡Refugio abierto!" (T-075): al acabar (o saltar) las viñetas de "Ada confia", los supervivientes de Ada entran andando en una tarjeta, suena su llegada y se dice que ya estan en el Refugio del Invernadero.
- `RefugePanel.tsx`: El Refugio (T-075, `RefugePanel`): lo que sale al ir a el en el Invernadero.
- `SeedbedEarned.tsx`: Lo que el Refugio guardo al acabar la partida (T-075, `SeedbedEarned`), en la victoria y en la derrota: el semillero en su cesto y, desde T-077, el banco del taller en su caja.
- `SendAway.tsx`: Enviar a alguien a otro refugio (T-076, `SendConfirm`): la confirmacion que sale en el Refugio al tocar a quien se va, en el modo enviar.
- `Survivor.tsx`: Los supervivientes del Refugio en SVG (T-075, SV-01), y el dibujo de cada oficio.

## src/ui/story/

- `BoardRemarks.tsx`: Lo que se dice en el tablero sin parar el juego (`BoardRemarks`): los comentarios de la historia, los regalos de monedas y los animos al usar un invento.
- `CinematicOverlay.tsx`: La cinematica en pantalla (T-049, `CinematicOverlay`): el lienzo, el titulo de la escena y la franja con la narracion de quien habla, con el texto letra a letra (`captionParts`) o al paso de su voz grabada (`useNarration`, T-104).
- `GiftBubble.tsx`: Un regalo de monedas en pantalla (`GiftBubble`): el de los recaderos del Refugio (T-077), que traen Patty o Ada en la preparacion, y la ayuda de Boxer (`core/boxerHelp.ts`), contra Brain en pleno ataque o al empezar el brote 12.
- `Portrait.tsx`: Los personajes en la interfaz (T-031, T-032): los fotogramas del retrato, la cara que habla y parpadea, y el retrato pequeno y redondo (`Cameo`) que sale en los tours, en los avisos de desbloqueo y en la ficha del jefe.
- `RemarkBubble.tsx`: Comentario de la historia en pantalla (T-043, HG-01, `RemarkBubble`): el retrato redondo de quien habla en una esquina de abajo y un bocadillo pequeno con su frase, letra a letra y con su voz.
- `RetreatCall.tsx`: La derrota obligada en pantalla (T-124, `RetreatCall`): Boxer grita que se van, se funde a negro y se abre en el Invernadero.
- `StoryOverlay.tsx`: Una vineta de la historia (T-031, ADR-0019) sobre la escena oscurecida: el busto de quien habla, su nombre y el bocadillo.
- `praise.ts`: Los animos al usar un invento o un ingenio (T-127): quien lo hizo lo celebra en un bocadillo pequeno, sin parar el juego.
- `remarks.ts`: Los comentarios de la historia (T-043, ADR-0019): una frase de un personaje en la preparacion de una ronda, en un bocadillo pequeno en una esquina, que no para el juego y se va sola.
- `retreat.ts`: El ritmo de la derrota obligada en pantalla (T-124, `RETREAT`): lo que se queda el grito de Boxer, lo que tarda el negro y lo que tarda en abrirse.
- `speech.ts`: Lo que dicen Boxer y Patty fuera de las vinetas (T-032): quien presenta cada desbloqueo con que frase.
- `stories.ts`: Las vinetas de la historia (T-031, ADR-0019): que secuencias hay, quien dice cada vineta y con que cara, y cuando sale cada secuencia.
- `typewriter.ts`: Ritmo del texto de las viñetas (T-031, Y-07): sale letra a letra, con una pausa tras cada signo que corta la frase, y un toque lo completa de golpe.
- `useBoardGift.ts`: Pone en el tablero los regalos de monedas que esperan en la partida (`useBoardGift`): el de los recaderos del Refugio y la ayuda de Boxer.
- `useNarration.ts`: La voz grabada de un plano de una cinematica (T-104, ADR-0032): se la pide al motor cuando toca hablar, la para con la pausa, la corta al pasar de plano y baja la musica mientras habla.
- `usePraise.ts`: Pone en pantalla los animos al usar un invento o un ingenio (T-127, `usePraise`): escucha lo que hace el jugador, pregunta a `praiseFor` si toca y los saca de uno en uno.
- `useRemark.ts`: Pone los comentarios de la historia en la preparacion de las rondas (T-043, `useRemark`): elige el que toca con `remarkAt`, lo apunta como visto al verse y lo retira al cerrarlo, acabarlo o empezar el ataque.
- `useStory.ts`: Pone en marcha las vinetas de la historia (T-031, ADR-0019).

## src/ui/tour/

- `CoinHint.tsx`: Pista de la moneda en el suelo (T-013, G-08): sin parar el juego ni oscurecer nada, un aro dorado late alrededor de la moneda, la mano la toca y un bocadillo pequeno dice que vale mas.
- `TourHand.tsx`: Mano de dibujos animados, hecha con SVG (T-013): un guante blanco con el indice estirado y un puno verde.
- `TourOverlay.tsx`: Tour de ayuda en pantalla (T-013, ADR-0012, `TourOverlay`): el velo, los aros sobre lo que se ensena, el bocadillo con Boxer (`TOUR_GUIDE`, T-032) y su frase letra a letra con voz, la mano (`TourHand`) y el dibujo animado (`TourPicture`).
- `TourPicture.tsx`: Dibujo animado del bocadillo de un tour (T-013): una escena pequena en bucle que cuenta el paso sin palabras (la carta vuela y brota la planta, las semillas van por su carril, el gusano suelta su moneda...).
- `placeBubble.ts`: Donde va el bocadillo de un tour (T-013): junto a lo que se ilumina, sin taparlo, dentro de la pantalla y, si puede, sin meterse bajo `avoid` (la mano que hace el gesto, por ejemplo).
- `tourProgress.ts`: Que tours de ayuda ya vio el jugador (T-013, G-05).
- `tours.ts`: Tours de ayuda (T-013, ADR-0012): que se ensena, con que pasos y cuando.
- `useTours.ts`: Pone en marcha los tours de ayuda (T-013, ADR-0012).
