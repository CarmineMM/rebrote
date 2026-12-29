# [Plantas] La antiaérea: el pepinillo del diablo

- **Estado:** Pendiente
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

**Incluye:** la carta, la planta y su disparo; subirla de nivel; su aspecto en tres propuestas; el panel, la ficha, los sonidos y el tour; el bot; un parámetro de desarrollo para tenerla.

**No incluye:** cómo la consigue el jugador (T-121 y T-122).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| AE-01 | Qué planta es y cuánto cubre | **Cerrada (23 dic 2026, SL-03 y SL-04):** el pepinillo del diablo. Su carril y los dos de al lado | Cerrada | **Carmine (23 dic 2026)** |
| AE-02 | ¿Se infunde o se fusiona? | a) Ninguna de las dos. b) Las dos, como la disparadora | a): una cosa nueva cada vez. Se puede abrir más adelante | Carmine |
| AE-03 | ¿Tiene nivel? | a) Nace con el nivel base y se sube en la partida, como la disparadora. b) Mejoras propias | a): lo invertido en el vivero vale también aquí. Es lo que se simuló | Carmine |
| AE-04 | ¿Tira a los que saltan (Skipper, Creeper, Brain, Melissa)? | a) No, solo a los que vuelan. b) Sí | a): los brotes 1 a 11 no cambian, y los 2 a 4 los decides solo tú (regla 21) | Carmine |
| AE-05 | Sus números y su nombre | 150 monedas; 80 de daño en el nivel 1, creciendo como la disparadora; un tiro cada 1,2 s; 300 de vida. "Pepinillo del diablo" y *Squirting cucumber* | Así, PROVISIONAL | Carmine |

## 5. Criterios de aceptación

### Sembrar y subir

- [ ] Se siembra en una casilla vacía como una disparadora. Se arranca y devuelve la mitad de lo gastado.
- [ ] Nace con el nivel base y se sube desde su panel, con los precios y el tope de la disparadora.
- [ ] No se infunde ni se fusiona (AE-02): al arrastrar un elemento encima, la carta vuelve sin gastar y dice por qué.
- [ ] Se puede recolocar.

### Disparar

- [ ] Alcanza su carril y los dos de al lado, a todo lo ancho del jardín, también a lo que ya la pasó.
- [ ] Da a Dropper, a Slammer y a sus copias mientras vuelan. A nada más.
- [ ] Primero a tropas y copias; entre ellas, a la más cercana a la salida. A Slammer, solo si no hay otra.
- [ ] Su tiro no lo para nada: ni un muro ni un Brick.
- [ ] Sin nadie en el aire, no dispara ni gasta la recarga.
- [ ] Se duerme con Blaster, como lo demás que dispara. Para `firePower` vale 0: ni Spotter ni Blaster la eligen si hay otra cosa.

### Se ve, se oye y se cuenta

- [ ] En reposo mira hacia arriba. Al tirar, el fruto se encoge y sale el chorro de semillas.
- [ ] Al seleccionarla o arrastrar su carta se marcan los tres carriles que cubre.
- [ ] Derribar una Dropper se nota: cae girando y deja su moneda.
- [ ] Tour (regla 9): sembrarla y ver los tres carriles. Sonidos con dos alternativas (regla 10).
- [ ] Su ficha dice "Solo alcanza a lo que vuela".

### Calidad

- [ ] La regla, pura y con test, en su archivo. Números en `balance`, PROVISIONAL.
- [ ] Rejugados con ella, los brotes 1 a 11 dan lo mismo en la simulación que sin ella, salvo por la casilla y las monedas que ocupa.
- [ ] Sube `SAVE_VERSION` (regla 8). `PROGRESS_VERSION` no cambia.
- [ ] `mecanicas/plantas.md` al día. Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [ ] Versión subida (regla 12: planta nueva, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **En un carril de fuera** (el 1 o el 5) cubre dos, no tres. La marca lo enseña.
- **Dos antiaéreas sobre la misma Dropper:** si una la tumba, el tiro de la otra se pierde. No se reparten los blancos.
- **Nadie la confunda con una disparadora.** Otra silueta, sin cañón y mirando arriba.
- **Nada de cactus, dientes de león ni plantas carnívoras** (SL-04).

## 7. Objetivo final con ejemplos

- **Una en el carril 2, nivel 10:** tumba una Dropper de nivel 10 (5476) del carril 1, 2 o 3 en 3 tiros de 1905, unos 3 segundos.
- **La misma con una Dropper en el carril 4:** no hace nada.
- **Error a evitar:** la antiaérea disparando a un gusano.

## 8. Cómo probarlo (QA)

1. Sembrar una en el carril 2 y sacar una Dropper por cada carril.
2. Sacar gusanos y ver que ni los mira.
3. Rejugar el brote 3 con ella y ver que no tira a los Skipper en pleno salto.
4. Dormirla con Blaster y recolocarla.
