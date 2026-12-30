# [Plantas] La antiaérea: el pepinillo del diablo

- **Estado:** Completada (30 dic 2026, 0.46.0)
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-117
- **Bloquea a:** T-121 y T-122
- **Origen:** SL-02 a SL-05 (Carmine, 23 dic 2026); diseño en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

La única planta que tira hacia arriba. Solo da a lo que vuela, y cubre tres carriles para que con dos baste.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Las cartas son `CardId` (`src/game/core/match.ts:48`) y van en orden en `CARDS` (`src/game/core/cards.ts:17`). Una carta nueva se añade también a `CARD_OF_FEATURE` y a `round.cardWords` (ADR-0034).
- Lo que se siembra es `Sown` (`match.ts:109`). Lo que dispara: la disparadora y los dos artilugios (`FiringPiece`, `src/game/core/gadgets.ts:48`).
- `firePower` (`src/game/core/snipe.ts:27`) decide a quién apuntan Spotter y Blaster.
- El nivel base es de la disparadora y vale también para el Tirachinas (`src/game/core/baseLevel.ts`).
- Lo que se desbloquea es `Feature` (`src/game/core/rounds.ts:32`), con su tour en `TOUR_OF_FEATURE` (`src/ui/tour/tours.ts:46`).

## 2. Objetivos

- **Que con dos se cubra el jardín.**
- **Que se entienda sin leer** que no hace nada contra lo que camina.
- **Que no cambie los brotes de antes.**
- **Que siga mereciendo el hueco** cuando el Tirachinas también alcance arriba (T-126): su ventaja son los tres carriles y el precio.

## 3. Alcance

**Incluye:** la carta, la planta y su disparo; su nivel propio en el Laboratorio de Patty; su aspecto en tres propuestas; el panel, la ficha, los sonidos y el tour; el bot; un parámetro de desarrollo para tenerla.

**No incluye:** cómo la consigue el jugador (T-121 y T-122).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| AE-01 | Qué planta es y cuánto cubre | **Cerrada (23 dic 2026, SL-03 y SL-04):** el pepinillo del diablo. Su carril y los dos de al lado | Cerrada | **Carmine (23 dic 2026)** |
| AE-02 | ¿Se infunde o se fusiona? | **Cerrada: a)** ninguna de las dos. Una cosa nueva cada vez; se puede abrir más adelante | Cerrada | **Carmine (30 dic 2026)** |
| AE-03 | ¿Tiene nivel? | **Cerrada:** el suyo, aparte del nivel base: del 1 al 10, para siempre, en su propia ficha del Laboratorio de Patty y con semillas. Toda antiaérea sembrada nace con él y en la partida no se sube. (Primero fue "con el nivel base"; Carmine lo cambió el mismo día) | Cerrada | **Carmine (30 dic 2026)** |
| AE-04 | ¿Tira a los que saltan (Skipper, Creeper, Brain, Melissa)? | **Cerrada: a)** no, solo a los que vuelan. Los brotes 1 a 11 no cambian | Cerrada | **Carmine (30 dic 2026)** |
| AE-05 | Sus números y su nombre | **Cerrada:** 150 monedas; 1905 de daño en el nivel 1, +20 % por nivel, +50 % en el 5 y +100 % en el 10 (20.478); un tiro cada 1,2 s; 300 de vida. "Pepinillo del diablo" y *Squirting cucumber*. PROVISIONAL | Cerrada | **Carmine (30 dic 2026)** |
| AE-06 | ¿Cuánto cuesta subirla? | **Cerrada:** 69.000 semillas del 1 al 10: 1000 por el número del nivel, y el doble en el 5 y el 10 (2000 el 2, 10.000 el 5, 20.000 el 10). PROVISIONAL | Cerrada | **Carmine (30 dic 2026)** |

## 5. Criterios de aceptación

### Sembrar y subir

- [x] Se siembra en una casilla vacía como una disparadora. Se arranca y devuelve la mitad de lo gastado.
- [x] Nace con su nivel del Laboratorio de Patty (del 1 al 10) y en la partida no se sube. El nivel base no la cambia.
- [x] En el Laboratorio tiene su ficha, con su nivel, lo que hace ahora y en el siguiente, y su precio en semillas. Solo sale si el jugador la tiene.
- [x] No se infunde ni se fusiona (AE-02): al arrastrar un elemento encima, la carta vuelve sin gastar y dice por qué.
- [x] Se puede recolocar.

### Disparar

- [x] Alcanza su carril y los dos de al lado, a todo lo ancho del jardín, también a lo que ya la pasó.
- [x] Da a Dropper, a Slammer y a sus copias mientras vuelan. A nada más.
- [x] Primero a tropas y copias; entre ellas, a la más cercana a la salida. A Slammer, solo si no hay otra.
- [x] Su tiro no lo para nada: ni un muro ni un Brick.
- [x] Sin nadie en el aire, no dispara ni gasta la recarga.
- [x] Se duerme con Blaster, como lo demás que dispara. Para `firePower` vale 0: ni Spotter ni Blaster la eligen si hay otra cosa.

### Se ve, se oye y se cuenta

- [x] En reposo mira hacia arriba. Al tirar, el fruto se encoge y sale el chorro de semillas.
- [x] Al seleccionarla o arrastrar su carta se marcan los tres carriles que cubre.
- [x] Derribar una Dropper se nota: cae girando y deja su moneda.
- [x] Tour (regla 9): sembrarla y ver los tres carriles. Sonidos con dos alternativas (regla 10).
- [x] Su ficha dice "Solo alcanza a lo que vuela".

### Calidad

- [x] La regla, pura y con test, en su archivo. Números en `balance`, PROVISIONAL.
- [x] Rejugados con ella, los brotes 1 a 11 dan lo mismo en la simulación que sin ella, salvo por la casilla y las monedas que ocupa.
- [x] Sube `SAVE_VERSION` (regla 8). `PROGRESS_VERSION` no cambia.
- [x] `mecanicas/plantas.md` al día. Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [x] Versión subida (regla 12: planta nueva, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **En un carril de fuera** (el 1 o el 5) cubre dos, no tres. La marca lo enseña.
- **Dos antiaéreas sobre la misma Dropper:** si una la tumba, el tiro de la otra se pierde. No se reparten los blancos.
- **Nadie la confunda con una disparadora.** Otra silueta, sin cañón y mirando arriba.
- **Nada de cactus, dientes de león ni plantas carnívoras** (SL-04). Carmine reabrió lo de la carnívora el 30 dic 2026, para probarla (sección 9).

## 7. Objetivo final con ejemplos

- **Una en el carril 2, en el nivel 1:** tumba una Dropper de nivel 10 (5476) del carril 1, 2 o 3 en 3 tiros de 1905, unos 3 segundos. Con ella en el nivel 5, en 2; en el 10, en 1.
- **La misma con una Dropper en el carril 4:** no hace nada.
- **Error a evitar:** la antiaérea disparando a un gusano.

## 8. Cómo probarlo (QA)

1. Sembrar una en el carril 2 y sacar una Dropper por cada carril.
2. Sacar gusanos y ver que ni los mira.
3. Rejugar el brote 3 con ella y ver que no tira a los Skipper en pleno salto.
4. Dormirla con Blaster y recolocarla.

## 9. Cómo quedó

- **Las reglas,** en `docs/specs/mecanicas/plantas.md`; su ficha y sus precios, en `interfaz-y-progreso.md`; el arte y el sonido, en `docs/guias/graficos/`.
- **El aspecto** es la propuesta a), un pepinillo de pie entre sus hojas, PROVISIONAL: las tres están en `/proposals/antiaerea.html` (`CUCUMBER_DESIGN`). **A Carmine no le gusta el diseño (30 dic 2026):** se queda por ahora y se cambiará. Ninguna de las tres le convence: por su forma, un pepinillo se presta a dobles sentidos.
- **Tres propuestas nuevas (30 dic 2026),** en la misma galería, a falta de que Carmine elija: d) el cepo, una atrapamoscas que dispara las espinas de su borde (idea de Carmine); e) la flor radar, una pasionaria como antena parabólica, con un estigma por carril (idea libre), y f) la jarra, una planta jarro que escupe jugo pegajoso (la idea de Carmine, con otro criterio). Ninguna es más alta que ancha ni se estira al tirar. Están en `src/game/view/antiair/`; el juego no las usa todavía.
- **Al elegir una:** ponerla en `AntiairView` y `JetView`, y cambiar con ella el nombre, la carta, el tour, los textos y los sonidos, que hoy son de pepinillo. d) y f) son carnívoras: cambian SL-04.
- **Para más adelante (idea de Carmine):** investigarle una red o un veneno como mejora. Sin diseñar.
- **Los sonidos** (el chorro, el golpe y la caída de Dropper, que faltaba de T-117) llevan dos alternativas en `/tests/sonidos.html`.
- **Slammer aún no existe:** "Slammer, el último" y "sus copias" salen de que vuelen (`flies`) y de que sea un jefe (`antiairTarget`). Se comprueba con él en T-123.
- **Dropper no le suelta cargas** (`firePower` 0): contra Dropper no necesita paraguas.
- **Para tenerla sin el brote 12,** `?antiaerea=N`. El brote que la enseñe se la presenta al jugador en T-121.
