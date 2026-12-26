# Gráficos: sonido y música

Parte de la guía de gráficos y animación (índice en `../graficos.md`). Efectos de sonido y música de fondo.

Las referencias a "sección N" son a la numeración de antes de partir la guía (T-059): el índice (`../graficos.md`) dice en qué archivo está cada una.

## 16. Sonido (T-014)

Detalle y porqué en el ADR-0013. El arte se pinta con código; el sonido sale de archivos (Kenney y jsfxr) que fabrica `npm run audio`.

- **Un solo módulo reproduce** (`sfx.play(id, pan)`). Nadie más usa Phaser ni Web Audio para sonar. Phaser va sin audio.
- **Lo decide una regla pura.** La escena pasa los eventos de cada paso a `combatCues` y `roundCues` y reproduce lo que devuelven; el tic de la mina sale del estado (`mineTicks`), como su número. Lo que hace el jugador suena en `emitAction` (`actionCue`), desde su casilla. Las vistas solo suenan con lo que sale de su `sync` y no es un evento: la voz y el rugido del Creeper.
- **Suena desde donde pasa.** El paneo sale de la columna en el tablero (`panAt`), nunca de los píxeles.
- **Sin saturar.** Una planta de 3 cañones suena como un disparo. Cada efecto tiene un máximo de voces, una separación mínima y una ráfaga: diez cosas iguales en el mismo instante suenan como unas pocas, escalonadas y con tonos algo distintos. Lo que no cabe no suena; nunca se corta uno que suena. Lo grande tapa lo pequeño: los que caen en una explosión no suenan aparte.
- **Pausa.** Lo del jardín se calla con un fundido corto y no suena nada nuevo; al reanudar sigue (la mina vuelve a hacer tic). Los botones de los menús siguen sonando. Con la pestaña oculta o el aviso de girar no suena nada.
- **Portada.** Solo suena lo que el jugador pulsa y lo que eso provoca (S-04). La batalla de fondo y las frases que Creeper suelta solo van calladas (`CreeperView.voiced = false`).
- **Botones de los menús.** Suenan todos con un solo oyente (`useButtonSounds`). Lo que ya suena por lo que hace (cartas, "Subir", "¡Que vengan!") lleva `data-silent`.
- **Archivos.** Mono, OGG Vorbis con respaldo en MP3, con el volumen igualado (`build.ts`). La mezcla entre efectos se ajusta con el `volume` de cada uno en `SFX`, no editando archivos.
- **Elegir de oído.** `npm run dev` y abrir `/tests/sonidos.html`: cada efecto con el elegido y sus alternativas, y pruebas de carga con el combate de verdad. Para cambiar uno, se mueve la alternativa a `pick` en `scripts/audio/manifest.ts` y se pasa `npm run audio`.

### Música de fondo (T-015, ADR-0022)

- **Tres ambientes.** En la portada, el Invernadero y la ruta suena la del menú; en el tablero, la de ronda de su acto; desde la ronda del jefe (también su preparación), la del jefe. Lo decide `musicFor` y React se lo pasa al motor (`useMusic`).
- **La música de la historia (T-049, ADR-0027).** Una secuencia de la historia puede llevar su pista (`STORY_MUSIC`): la heroica suena con la cinemática de la rebelión y con las viñetas del nombre y del Invernadero que la siguen, a volumen normal (no baja como con una viñeta; tapada por la pausa o el aviso de girar, sí), y en la victoria sigue hasta salir del tablero. Se prepara en la ronda del jefe si lo que sale al vencerlo la lleva, y en la portada si toca verla al entrar al Invernadero.
- **Por actos.** Cada acto de la historia (`ACTS`, `core/acts.ts`) tiene su música de ronda y de jefe (`MUSIC_STAGES`, un `Record` por acto: un acto nuevo no compila sin la suya). Los cuatro brotes de la defensa del refugio comparten las de siempre; el viaje, desde el brote 5, tiene su música de ronda, más heroica (`journey`, T-055), y la del jefe de siempre; la ciudad, desde el brote 10, las suyas de ronda (`city`, T-097) y de jefe (`cityBoss`, 0.33.12), sin esperanza y de suspense: es una ciudad destruida, y no se usa nada urbano. Va por el brote que se juega: rejugar uno del refugio suena como antes. En la portada se prepara la de ronda del acto al que ha llegado el jugador.
- **Bucle sin salto y fundidos.** Cada pista suena decodificada y en bucle; al cambiar, una baja mientras la otra sube. Volver al menú a mitad de un fundido deja una sola.
- **Pausa y final.** Con la pausa, un aviso, una ficha o una viñeta baja al 40 %; con la derrota o la victoria, al 30 %. La pestaña oculta y el aviso de girar la callan, como a los efectos.
- **Peso.** La portada no la espera: se descarga después, y con el volumen de música a 0 no se descarga nada. Se preparan (decodificadas) solo la que suena y la siguiente.
- **Sin conexión (U-05).** En la versión publicada, tras la portada se bajan todas en el formato del navegador y se guardan en `MUSIC_CACHE`: suenan sin red. Cada archivo lleva su huella (`?v=`, `musicUrls.ts`).
- **Elegir de oído.** `npm run dev` y abrir `/tests/musica.html`: cada ambiente con la elegida y sus alternativas, en bucle o justo en el empalme. Para cambiar una, se mueve la alternativa a `pick` en `MUSIC_MANIFEST`, se copian su crédito y su `loopSeconds` a `MUSIC_TRACKS` y se pasa `npm run audio` (y su original deja de estar ignorado en `.gitignore`).

| Momento | Efecto |
|---|---|
| Sembrar, infundir fuego o hielo, fusionar, subir de nivel | `sow`, `infuseFire`, `infuseIce`, `fuse`, `levelUp`; subir a un nivel con premio (5, 10, 15 y 20, T-027), `unlock` |
| Escudo (T-024): sembrar el muro, infundir escudo, un mordisco o un escupitajo que da a un escudo, el muro que se rompe | `sowWall`, `infuseShield`, `wallHit` (en vez de `bite` o `spitHit`), `wallBreak` (en vez de `plantDestroyed`). La de escudo dispara y da como una normal |
| Tropas del brote 2 (T-025): el Minstrel toma aire y recita, su verso pasa por algo, un Copycat deja su copia | `minstrelInhale`, `verse`, `verseHit` (`wallHit` en el escudo que lo para), `clone`. La semilla normal que da a un Copycat acorazado suena a metal (`hitArmor`), como en el acorazado |
| `shot` (uno por planta) y `hit` | `shot`, `shotFire`, `shotIce`; `hit`, `hitFire`, `hitIce` y `hitArmor` (semilla normal en un acorazado) |
| `resisted` (T-088): el hielo que no frena, la primera vez de cada enemigo | `resist`, como mucho uno cada 450 ms |
| `bite`, `spat`, `spitHit`, `plantDestroyed` | `bite`, `spit`, `spitHit`, `plantDestroyed` |
| Tropas de la ciudad (T-098): el mordisco de Capper y el de Lid, la semilla normal que da en la tapa de Lid, el chorro del Sprayer y cuando da, y la caída de cada una. En un escudo o en el muro de hielo suena lo de siempre. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió la segunda de `lidHit` (un golpe de pico) el 23 dic 2026 | `capperBite`, `lidBite`, `lidHit`, `sprayerShot`, `sprayerHit`, `capperFall`, `lidFall` y `sprayerFall`, en vez de los de los gusanos (`citySfx`, en `cues.ts`) |
| Spotter (T-108): `aimed` (empieza a apuntar), `sniped` (dispara) y su caída. El de apuntar es un aviso: el clic de su farola y dos tonos que suben a la vez, durante casi dos segundos. Dos alternativas de cada uno en `/tests/sonidos.html`. Carmine eligió la primera de `spotterAim` y de `spotterShot` (un láser corto y un clic) el 26 dic 2026 | `spotterAim`; `spotterShot` y, si da, `spotterHit` en la casilla donde acaba (en un escudo, `wallHit` o `iceHit`); si falla, solo el disparo; `spotterFall` |
| `enemyKilled`, `enemyEscaped` | `enemyKilled` (más bajo que el disparo), `enemyEscaped`; el Creeper, `creeperDefeated`; Elk Cloner, `elkClonerDefeated` |
| Mina armada y cada segundo de su cuenta; `mineExploded` | `mineTick`; `fireExplosion` o `iceExplosion` |
| `jumpWarned`, `jumped`, `landed`, bocadillo de Creeper, fase 2 | `creeperWarn`, `creeperTakeoff`, `creeperLand`, `creeperTalk`, `creeperRage` |
| Elk Cloner (T-026): bocadillo, aviso del poema entero, poema, derrota | `elkClonerTalk` (dos pitidos de Apple II), `poemWarn`, `poem`, `elkClonerDefeated`. Sus versos suenan como los del Minstrel (`minstrelInhale`, `verse`) |
| Chernobyl (T-080): su paso pesado (cada `CHERNOBYL_STEPS.perCell` de casilla), empieza a fundir, el chisporroteo mientras funde (cada `MELT_CRACKLE.everyMs`), la casilla que queda fundida, forjar un Brick, enfurecerse, su bocadillo y su caída. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió la segunda alternativa de `chernobylMelt` (el soplo de un soplete y un crujido) y de `chernobylDefeated` (un estallido seco, el hierro y el siseo) el 17 dic 2026. | `chernobylStep` (`chernobylSteps`), `chernobylMelt`, `chernobylCrackle` (`meltCrackles`), `chernobylSlag`, `chernobylForge`, `chernobylRage`, `chernobylTalk`, `chernobylDefeated` |
| Chernobyl más duro (T-085): enfurecido escupe metal fundido (un blorp ronco y el siseo de la gota), la casilla en la que cae se funde y, al rojo vivo, vuelve a rugir su horno. Dos alternativas de la gota en `/tests/sonidos.html`, para elegir de oído | `chernobylSpit` (nuevo); la casilla, `chernobylSlag`, como la que funde al entrar (lo que se pierde suena con su `plantDestroyed`, `wallBreak` o `iceBreak`); al rojo vivo, `chernobylRage` otra vez (una sola si se enfurece en el mismo paso, nada si cae) |
| Code Red (T-089): un segundo antes de cambiar la marea, la pleamar, la bajamar, cada oleada (la que llega con la pleamar no suena aparte), enfurecerse, su bocadillo y su caída. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió el `tideFall` del agua que se retira y las burbujas el 23 dic 2026 (0.33.11), tras probar el agua sorda | `tideWarn`, `tideRise`, `tideFall`, `tideWave`, `codeRedRage`, `codeRedTalk`, `codeRedDefeated` |
| Las puertas de Nimda (T-093): se marcan (dos toques en la madera), se abren de par en par, sale alguien y se cierran, al acabar la ronda o al recolocar encima (`doorSlams`). Levantarse va con la llamada del ataque y no suena aparte. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `doorMark`, `doorOpen`, `doorUse`, `doorClose` |
| Nimda (T-094), desde su puerta: llama medio segundo antes, se asoma (también en la ronda 7, que lo pide `DoorStage` porque sale del estado), aguanta y se va a otra, pierde una para siempre (el portazo y los dos martillazos; las que se acercan no suenan aparte), sale a pie, su bocadillo y su caída. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió el `nimdaAfoot` de las llaves y los zapatitos el 23 dic 2026 (0.33.11), tras probar la puerta y el bote | `nimdaKnock`, `nimdaPeek`, `nimdaSlip`, `nimdaSlam`, `nimdaAfoot`, `nimdaTalk`, `nimdaDefeated` |
| El reinicio de Sasser (T-100): cada farolillo que se apaga (`rebootTicks`, que lo pide `RebootStage` porque sale del estado), se va la luz y se levantan, un solo sonido aunque sean muchas. Si no hay siluetas, a cero no suena nada más. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió la segunda de `rebootDark` (un golpe grave, algo que se encoge y se abre) el 23 dic 2026 | `rebootTick`, `rebootDark`, `rebootRise` |
| La pelea de Sasser (T-101): se para y enciende sus luces, se la cancelan (el golpe y el silencio), se enfurece (`rebootRage`, que lo pide `RebootStage` porque sale del estado), su bocadillo y su caída. Los segundos de la cuenta, el apagón y levantarse suenan como en las rondas. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. Carmine eligió la primera de `sasserCancel` (un golpe de chapa y algo que se queda sin fuerza) el 26 dic 2026 | `sasserCount`, `sasserCancel`, `sasserRage`, `sasserTalk`, `sasserDefeated` |
| Blaster (T-110; las reglas, en `cuesBlaster.ts`): brilla el catalejo, apunta (cuatro segundos que suben, como el de Spotter y más grave), dispara, la pieza que se duerme, se enfurece (`roofRage`, que lo pide `RoofStage` porque sale del estado), su bocadillo y su caída. El muro que se rompe suena como todos. Sus disparos de las rondas 6 y 7 suenan igual. Su caída la eligió Carmine (26 dic 2026): el cristal del catalejo, algo que se desinfla y un cacharro por el tejado. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `blasterGlint`, `blasterAim`, `blasterShot`, `blasterNap`, `blasterRage`, `blasterTalk`, `blasterDefeated` |
| Retirada de Morris (T-051): se da la vuelta para irse, se mete bajo tierra, sale en otro carril y se cura | `morrisFlee`, `morrisBurrow`, `morrisSurface`, `morrisHeal` (sus frases suenan con su voz, `morrisTalk`) |
| Moneda recogida del suelo (la que se cobra sola no suena, S-05) | `coin` |
| `attackStarted`, `roundCleared`, aviso de desbloqueo, derrota, victoria | `attackStarted`, `roundCleared`, `unlock`, `defeat`, `victory` |
| Botón de un menú | `button` |
| Poderes (T-021): recolocar, lanzar la granada, la granada que cae y explota, el muro de hielo que brota, lo que le da, el bloque que se rompe y el que se derrite | `relocate`, `grenadeThrow`, `grenadeLand`, `grenadeBoom`, `iceWallRise`, `iceHit` (en vez de `bite`, `spitHit` o `wallHit`), `iceBreak` (en vez de `plantDestroyed`), `iceMelt`. La cuenta atrás de la granada hace el tic de la mina (`grenadeTicks`) |
| Fusionar o infundir que cura y recolocar que impulsa (T-105): suenan poco después del sonido de la acción, con lo que sube en pantalla. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `plantHeal`, `plantBoost`, los dos con `actionBonusCue` |
| A toda marcha (T-106): el arranque al usarla, un ronroneo suave cada `THROTTLE_HUM.everyMs` mientras dura en el ataque (no en los últimos `quietMs`) y el motor que se apaga al acabarse. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `throttleStart` con `actionCue`; `throttleHum` y `throttleEnd` con `throttleCues` |
| Laboratorio de Patty (T-022, T-036): fabricar un invento, mejorarlo (al nivel 5 o 10, el de un desbloqueo) | `purchase`, `powerUpgrade` (`unlock` en los niveles con premio, `shopCue`) |
| El Tirachinas (T-111): montarlo, la liana que se tensa (una vez por recarga, `SLING_CREAK_AT`), la que se suelta y la vaina que revienta, que con fuego o hielo suena además a su semilla; los que caen en su zona no suenan aparte. La de soltar la eligió Carmine (26 dic 2026): un muelle que salta y un golpe de madera. Dos o tres alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `slingSetUp` con `actionCue`; `slingRelease` y `podBurst` con `podCues`; `slingStretch` con `slingCreaks` |
| Refugio (T-075): llegan supervivientes ("¡Refugio abierto!"), mover a uno de oficio, recoger el cesto del semillero y ampliar el sitio o montar un puesto. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `survivorsArrive`, `survivorMove`, `basketCollect` y `refugeExpand`, todos con `refugeCue` |
| Lo de fuera (T-076): en la victoria, encontrar a un superviviente (una puerta que se abre y una cancioncilla) y el hallazgo de los exploradores (el catalejo, la bolsa y un ta-da), uno detrás de otro y solo lo que salió; en el Refugio, enviar a alguien a otro refugio (la puerta que se cierra y una despedida alegre). Dos alternativas de cada uno en `/tests/sonidos.html` | `survivorFound` y `scoutsFind` con `findsCues`; `survivorFarewell` con `refugeCue` |
| Taller de Ada (T-073): mejorar la cuerda o el virote (el último paso, el de un desbloqueo) y los engranajes cobrados en la victoria. Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `workshopUpgrade` (`unlock` en el paso 5, `workshopCue`), `gears` (`gearsCue`) |
| Habla un personaje (una de cada tres letras): en una viñeta (T-031), Boxer en el bocadillo de un tour y quien presenta un desbloqueo, y quien lleva cada sitio del Invernadero (T-032; desde T-074, Patty, Ada o Boxer) | `voiceBoxer`, `voicePatty`, `voiceAda` |
| Cinemática de la rebelión (T-049): pasar página al cambiar de escena, la pantalla que falla y la pared de pantallas que se enciende, los cables y los ojos que se encienden, la impresora, el apagón, la puerta del refugio. Lo que ya tiene sonido suena con el suyo: el mensaje de Creeper tecleado (`keystroke`), sus saltos y el gusano que sale rodando (`hop`), el brote (`sow`), la disparadora que aparece (`levelUp`) y su disparo (`shot`) | `cinePage`, `cineGlitch`, `cineCharge`, `cinePrint`, `cinePowerDown`, `cineDoor` (`cinematicCue` y `cinematicTransitionCue`, por el canal de los menús) |
| Cinemática de la salida del refugio (T-057): cada cosa que cae en la carretilla, la puerta que se abre y el rótulo que se planta en la página. Sus ojos en la torre se encienden con los cables de la rebelión (`cineCharge`) y se pasa página al salir (`cinePage`) | `cineClink`, `cineDoorOpen`, `cineStamp` |
| Cinemática de la torre vacía (T-096): las hojas que salen volando del cajón, cada trazo con que Boxer tacha la torre y cada barrio de la ciudad que vuelve a tener luz. La puerta (`cineDoorOpen`), la carcasa que gira (`cinePrint`) y falla (`cineGlitch`), la hoja a la que se da la vuelta (`cinePage`) y el rótulo (`cineStamp`) suenan con lo que ya había. Alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído | `cinePapers`, `cineCross`, `cineLights` |
| Las fotos que se enseñan en una viñeta (T-114), con el papel de pasar página (`cinePage`) | `storyPropCue` |

### Voces de las cinemáticas (T-104, ADR-0032)

Hoy habla Boxer en la rebelión, en español y en inglés. Solo hablan las cinemáticas.

- **Motor y reglas.** `src/game/audio/narration.ts` reproduce y `narrationCues.ts` decide. La cinemática lo usa con `useNarration` (`src/ui/story/useNarration.ts`), y `useSpeech` lleva el texto y la boca al paso de la voz.
- **Números.** En `src/game/config/narration.ts`: el ritmo de cada voz (`NARRATION_VOICES`, que pide volver a fabricar) y la mezcla (`NARRATION`, que no): la música entre frases (`musicBetween`) y mientras habla (`musicSpeaking`), sus fundidos y lo que espera antes de pasar de plano (`holdMs`).
- **Para oírlas.** `/proposals/cinematica.html?vista=planos&sonido=1`: cada plano con su voz, la música y los efectos como en el juego, en los dos idiomas. El navegador pide un clic antes de sonar.
- **Un sonido de un plano** no debe tapar una palabra: suena por debajo de la voz o cae en una pausa de los dos idiomas (están en `narrationLines.ts`; cuentan desde que empieza a hablar, `narrationDelay`).

## Listas de comprobación

### Sonido nuevo (T-014, ADR-0013)
- [ ] Su efecto en `SfxId` y en `SFX` (`src/game/config/audio.ts`): canal (`world` si es del jardín, `ui` si es de un menú), volumen, voces, separación, ráfaga, variación de tono y variantes. Si se repite mucho, bajo, corto y con pocas voces.
- [ ] Su fuente en `scripts/audio/manifest.ts`, con dos o tres alternativas: capas de Kenney (CC0) o una receta nueva en `scripts/audio/sfxr.ts`. Otra fuente o licencia se anota en el manifiesto y sale en `LICENCIAS.md`.
- [ ] `npm run audio` y, en `/tests/sonidos.html`, se oye solo y en su prueba de carga. Lo elige Carmine de oído. Va en su grupo de `GROUPS` (`src/dev/soundLab.tsx`; lo último, arriba): uno sin grupo sale en "Otros", al final.
- [ ] Lo pide una regla de `cues.ts` con su test (o, si sale del estado y no de un evento, la vista con `sfx.play`). Nunca Phaser ni Web Audio directamente.
- [ ] Suena desde su columna (`panAt`) si pasa en el tablero.
- [ ] Con el menú de pausa abierto no suena; en la portada, solo si lo provoca un clic.

### Música nueva (T-015, ADR-0022)
- [ ] Candidatas con licencia CC0 o CC BY (sin "compartir igual" ni "no comercial"), bajadas a `audio-lab/musica/` y anotadas en `MUSIC_MANIFEST` con su página, su autor y su licencia.
- [ ] Su bucle en compases enteros: `loopEnd` sale del tempo. Si el original trae algo detrás del bucle (una cola, el relleno de un MP3), `fold`; si no es un bucle, dos compases que suenen parecido y `seamMs`.
- [ ] `npm run audio` y, en `/tests/musica.html`, oída entera y en el empalme. La elige Carmine de oído.
- [ ] La elegida, en `MUSIC_TRACKS` (crédito y `loopSeconds`) y en su tramo de `MUSIC_STAGES`; su original, fuera de `.gitignore`. Pesa menos de 2,5 MB (un test lo comprueba).
- [ ] Créditos: sale con su título, autor y licencia, y su ambiente en `credits.musicFor` de `src/i18n/`.
- [ ] Si solo cambia cómo se fabrican los archivos (no la obra ni el bucle), se sube `MUSIC.fileVersion`: así quien la tiene guardada sin conexión la vuelve a bajar.

### Voz nueva (T-104, ADR-0032)
- [ ] La frase es definitiva en español y en inglés, y no dice el nombre del jugador. Cambiarla después obliga a grabarla otra vez.
- [ ] La voz la elige Carmine de oído. Ninguna clave entra en el repositorio.
- [ ] Sus originales en `audio-lab/voces/`, como `<idioma>-<secuencia>-<plano>-<paso>.wav`, y su voz, modelo, estilo y descripción en el `README.md` de esa carpeta.
- [ ] Su entrada en `NARRATION_MANIFEST` (`scripts/audio/narrationManifest.ts`), con la frase letra a letra y todos los planos de la secuencia. Un personaje nuevo, también en `NARRATION_VOICES`.
- [ ] `npm run audio`, que escribe `narrationLines.ts`. Si al recortar se pierde una pausa hecha a propósito, ese plano lleva su propio `maxPauseMs` en `lines`.
- [ ] Oída en la galería en los dos idiomas: la mezcla, y que ningún sonido del plano tape una palabra. La cámara dura más que la voz.
- [ ] Créditos: de quién es la voz y, si está hecha con IA, que lo diga.
- [ ] Si cambia cómo se fabrican los archivos sin cambiar el ritmo, se sube `NARRATION.fileVersion`.
