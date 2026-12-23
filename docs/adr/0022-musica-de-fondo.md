# ADR-0022: Música de fondo en bucle con Web Audio

- **Estado:** Aceptada. Ampliada el 2026-11-25 por el ADR-0027 (música de la historia, T-049) y modificada el 2026-12-09 por el ADR-0028 (música por acto, T-054); el 2026-12-10, la música de ronda del viaje (T-055)
- **Fecha:** 2026-11-22

## Contexto

T-015 pide música de fondo: una pista para los menús, otra para las rondas y otra para el jefe, con fundidos entre ellas, un bucle sin salto, su propio volumen y la atribución que pidan sus licencias. El ADR-0013 ya dejó dicho que usaría el módulo de los efectos "con un canal más y su propio volumen".

Lo que condiciona:
- Los navegadores no dejan sonar nada antes del primer gesto, y el juego de Phaser se destruye y se recrea al cambiar la calidad o el idioma (ADR-0006, ADR-0009). La música no puede cortarse por eso.
- Un `<audio loop>` deja un hueco al volver a empezar en muchos navegadores, y un MP3 decodificado puede traer silencio delante (el retraso del codificador) si el archivo no lleva los datos para quitarlo. Varios de los MP3 de Incompetech no los llevan.
- La música pesa: unos 1,7 MB por pista en OGG y, decodificada para Web Audio, unos 45 MB por cada dos minutos en estéreo.
- Instalado, el juego tiene que poder jugarse sin conexión (ADR-0021), también con música. Precachearla al instalar bajaría los dos formatos (OGG y MP3): por eso V-05 la dejaba fuera.
- Las pistas las eligen de oído personas, no un agente (U-02).

## Decisión

Decisiones de la task, tomadas con su recomendación el 22 nov 2026: Incompetech u OpenGameArt con licencia CC0 o CC BY (U-01); las elige Carmine de oído, con marimba, madera o ukelele para menú y ronda y algo más tenso y digital para el jefe (U-02); en pausa la música baja, no se calla (U-03).

Cómo está hecho:
- **Un motor aparte en el mismo contexto** (`src/game/audio/music.ts`). Pide el contexto a `sfx.whenReady`: nace con el primer gesto, se suspende con la pestaña oculta y el aviso de girar, y pasa por el mismo compresor final. Tiene su propio volumen (`musicVolume`, de 0 a 100, en Opciones y en Ajustes) y una ganancia más para la pausa y el final de la partida.
- **Qué suena lo decide una regla pura con test** (`musicCues.ts`, `musicFor`), a partir de la pantalla, la ronda, si el juego espera y si la partida acabó. React se la pasa al motor (`useMusic`); Phaser no interviene.
- **Tramos de la historia.** La música de ronda y la de jefe van por tramos (`MUSIC_STAGES`): el primero son los cuatro brotes de la defensa del refugio (Creeper, Elk Cloner, Brain y Morris; `04-historia.md`). Un test avisa cuando hay un brote sin tramo, así el quinto obliga a decidir su música. (Desde T-054, por actos: ver "Historial".)
- **Bucles decodificados en memoria.** Cada pista se descarga y se decodifica entera y suena con `AudioBufferSourceNode` en bucle, que empalma justo en la muestra. Cada archivo lleva medio segundo de relleno por cada lado (el final del bucle delante y su principio detrás), y el motor suena entre `loopStart` y `loopEnd`, que distan justo lo que dura el bucle. Así empalma aunque el decodificador meta retraso.
- **Se preparan pocas.** Solo se guardan decodificadas la que suena y la siguiente (la de ronda en la portada, desde T-055 la del acto al que ha llegado el jugador; la del jefe una ronda antes de la suya). Lo descargado se queda; lo decodificado que ya no hace falta se suelta.
- **Fundidos.** Al cambiar, la que se va baja mientras la nueva sube (1,8 s); cualquier otra que siguiera sonando baja también. Nunca suenan dos a todo volumen.
- **Descarga después de la portada** y nunca con el volumen a 0.
- **Sin conexión (U-05).** En la versión publicada (con service worker, instalada o no), tras la portada el juego baja todas las pistas en el formato de este navegador (unos 3 MB) y las guarda él mismo en `MUSIC_CACHE`, la caché que también usa el service worker (`CacheFirst`). Lo guardado se lee antes que la red, así que suena sin conexión aunque no se haya oído. Cada dirección lleva una huella (`?v=`, `musicUrls.ts`) hecha con la obra, el bucle y `MUSIC.fileVersion`: una pista nueva con el mismo nombre de archivo se vuelve a bajar y lo guardado de otra huella se borra. No se precachea al instalar: serían los dos formatos.
- **Archivos fabricados por `npm run audio`** (`scripts/audio/music.ts`), a partir de `MUSIC_MANIFEST`: recorta el bucle del original, cierra el empalme, iguala el volumen y escribe OGG y MP3 en estéreo, con su `LICENCIAS.md`. Si el original es una vuelta con algo detrás (una cola o el relleno del codificador), lo que sobra se suma sobre el principio (`fold`). Si no es un bucle, se recorta entre dos compases que suenan parecido y se funde el empalme (`seamMs`). La duración del bucle sale del tempo: compases enteros.
- **Página de prueba** `/tests/musica.html` (solo con `npm run dev`): cada ambiente con la elegida y sus alternativas, para oírlas en bucle o justo en el empalme, y el motor de verdad con sus fundidos, la pausa y el final.
- **Créditos.** Cada pista con su título, autor y licencia (con enlace), en español y en inglés (`MUSIC_TRACKS`).

## Consecuencias

- Al llegar el quinto brote (el giro al ataque) hay que añadir su tramo en `MUSIC_STAGES`, con sus pistas, o el test falla.
- Cambiar una pista no toca el motor: se cambia `MUSIC_MANIFEST` y `MUSIC_TRACKS` y se pasa `npm run audio`, que avisa si la duración, el título o la licencia no cuadran. Su huella cambia sola; si cambia cómo se fabrican los archivos sin cambiar la obra ni el bucle, hay que subir `MUSIC.fileVersion` para que quien la tenga guardada la vuelva a bajar.
- Solo los originales elegidos van al repositorio (`audio-lab/musica/`); las alternativas se quedan en el equipo que las bajó (`.gitignore`).
- La música adaptativa por capas y una pista por brote quedan para más adelante (fuera de T-015).
- Pendiente de comprobar en un iPhone de verdad, como los efectos: que suena tras el primer toque y que el bucle empalma.

## Historial

- **2026-11-25, música de la historia (T-049, ADR-0027):** una cuarta pista, la heroica (`heroic`), que no va por tramos sino con la historia: suena con las secuencias de `STORY_MUSIC` (la cinemática de la rebelión y las viñetas que la siguen) a volumen normal y, en la victoria, hasta salir del tablero. `musicFor` recibe la de la historia en pantalla (`story`) y la que puede salir pronto (`storyAhead`), que se prepara en la ronda del jefe. La elegida, «Our Story Begins» de Kevin MacLeod (CC BY 4.0), es la recomendada mientras Carmine no elija otra de oído; sus alternativas están en `MUSIC_MANIFEST`.
- **2026-12-09, música por acto (T-054, ADR-0028):** los tramos son los actos de la historia (`ACTS`, `core/acts.ts`) y `MUSIC_STAGES` es un `Record` por acto: un acto nuevo no compila sin su música, y el test del brote sin tramo desaparece (un brote nuevo es del acto en que cae). El viaje, desde el brote 5, usa las pistas de ronda y jefe de siempre hasta que T-055 traiga las suyas.
- **2026-12-10, música del viaje (T-055):** una quinta pista, `journey`, la de ronda del viaje (`MUSIC_STAGES.journey.round`): desde el brote 5 las rondas suenan con ella y los brotes 1 a 4, también rejugados, con la de siempre, porque va por el acto del brote que se juega (`actOf`). Los jefes del viaje suenan con la del jefe de siempre (MV-02, Carmine). En la portada se prepara la de ronda del acto al que ha llegado el jugador (`reachedAct`), no siempre la del primero. Tres candidatas en `/tests/musica.html`; Carmine eligió la recomendada (MV-01): «Adventures in Adventureland» de Kevin MacLeod (CC BY 4.0), recortada en 72 compases (2:08) que empiezan con un tramo tranquilo. También sonará en la cinemática de la salida, que estrena el acto (MV-03, T-057).
- **2026-12-23, música de la ciudad (T-097, TA-03):** una sexta pista, `city`, la de ronda del tercer acto (`MUSIC_STAGES.city.round`), desde el brote 10. El jefe suena con la de siempre. Tres candidatas en `/tests/musica.html`; está puesta la recomendada mientras Carmine no elija otra de oído: «Urban Battle» de mintodog (CC0 1.0), 44 compases justos (1:18). Las alternativas, «Freddy's Menagerie» y «Aurea Carmina» de Kevin MacLeod (CC BY 4.0). Con ella, las pistas que se bajan para jugar sin conexión suman unos 7 MB.
- **2026-12-23, la ciudad destruida (0.33.12):** Carmine descarta lo urbano y pide destrucción y desesperanza en las rondas, y suspense con los jefes. `city` pasa a «Gloom Horizon» (32 compases, 1:17) y una séptima pista, `cityBoss` (`MUSIC_STAGES.city.boss`), a «Darkling» (48 compases, 1:22), las dos de Kevin MacLeod (CC BY 4.0) y elegidas de oído entre nueve. Los jefes de los brotes 1 a 9 suenan con la de siempre. Las otras siete siguen como alternativas en `MUSIC_MANIFEST`.
