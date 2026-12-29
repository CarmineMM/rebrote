# [Invernadero] Las piezas de Slammer, puestas y con candado, y el Tirachinas fuera

- **Estado:** Pendiente
- **Prioridad:** Alta
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-120 y T-121
- **Bloquea a:** T-124 y T-126
- **Origen:** idea de Carmine (28 dic 2026); diseño en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

A Slammer no se le puede ganar sin las piezas del aire. Decidido por Carmine: mientras no se le venza, ya están puestas en el panel, con candado, y el Tirachinas no se puede elegir en su brote, porque entero lo resuelve él solo. Al vencerlo, todo es libre.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- El panel de antes del brote es `Loadout` (`src/ui/greenhouse/Loadout.tsx`). Se elige con más de 5 cartas (`choosesCards`, `src/game/core/cards.ts:53`) y caben 5 (`LIMITS.maxCards`, `src/game/config/balance/match.ts:26`).
- **Una carta que el jugador aún no tiene va siempre en la partida, encima de las elegidas** (`matchCards`, `cards.ts:94`). Con el brote 12 tal cual, la bandeja saldría con 7 cartas. El candado también arregla esto.
- Lo elegido se recuerda en el hueco `cartas` del perfil (`src/game/cardChoice.ts`).
- Los poderes que se llevan salen del progreso (`carriedLoadout`, `src/game/core/shop.ts:166`) y se pasan a la partida en `src/ui/matchKit.ts:61`.
- La norma de T-112 es que ninguna carta es obligatoria (EC-01).
- El Tirachinas se hace y se mejora en su hoja de la mesa (`src/ui/SlingshotSheet.tsx`). Hacerlo cuesta 17.000 semillas y 425 engranajes (0.45.0).

## 2. Objetivos

- **Que nadie llegue a Slammer sin poder ganarle.**
- **Que se entienda por qué no se quitan,** y hasta cuándo.
- **Que quien pagó el Tirachinas no se sienta engañado.**
- **Que no toque lo que el jugador tiene elegido** para los demás brotes.

## 3. Alcance

**Incluye:** el candado en el panel; el Tirachinas fuera, también en el primer intento; que la partida respete las 5; la traca prestada; quitar el candado al vencerlo; el ADR.

**No incluye:** la derrota obligada, que es quien abre las piezas (T-124); las viñetas (T-125); que el Tirachinas alcance a lo que vuela (T-126).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SM-09 | ¿Van puestas y sin poder quitarse? | **Cerrada (28 dic 2026):** sí, hasta vencer al jefe | Cerrada | **Carmine (28 dic 2026)** |
| PZ-01 a PZ-03 | ¿Cuáles, y cuánto ocupan? | **Cerradas (28 dic 2026):** la antiaérea y el paraguas, 2 de las 5 cartas, y el jugador elige hasta 3 más. La traca va prestada, aparte, sin ocupar mochila | Cerradas | **Carmine (28 dic 2026)** |
| PZ-06 | ¿Y el Tirachinas? | **Cerrada (28 dic 2026):** no se puede elegir en el brote 12 hasta vencer a Slammer. Después, sí | Cerrada | **Carmine (28 dic 2026)** |
| PZ-04 | Antes de vencerlo, ¿se pueden llevar a los brotes 1 a 11? | a) No, todavía son la prueba para él. b) Sí | a): "cuando se venza al jefe ya pueda ser usado libremente" | Carmine |
| PZ-05 | ¿Qué se le dice a quien ya tiene el Tirachinas? | a) Que está en el taller de Ada, que le enseña a apuntar hacia arriba. b) Solo que aquí no se puede | a): lo convierte en una promesa, y se cumple. Que lo diga también su hoja de la mesa, para quien vaya a pagarlo justo entonces | Carmine |

## 5. Criterios de aceptación

### El panel, en el brote 12 y sin haberlo vencido

- [ ] La antiaérea y el paraguas salen las primeras, puestas y con un candado. La cuenta empieza en 2 de 5.
- [ ] Al tocarlas no se quitan: se sacude el candado y el panel lo dice. Propuesta: "Ada y Patty las hicieron para él. Cuando caiga, las llevas donde quieras." / *Ada and Patty made these for him. Once he's down, take them wherever you like.*
- [ ] El jugador elige hasta 3 más, o ninguna. Salen marcadas las 3 primeras de su elección de siempre.
- [ ] El paraguas dice que llega en la ronda 3.
- [ ] La traca sale entre los inventos, con su candado y "Prestada por Ada". No cuenta para la mochila.
- [ ] El panel sale siempre en este brote, también para quien no tiene el Tirachinas.

### El Tirachinas

- [ ] Mientras no se vence a Slammer, en el brote 12 su carta sale apagada y no se puede marcar, **también en el primer intento.** En los demás brotes se lleva como siempre.
- [ ] Al tocarla dice por qué (PZ-05). En el primer intento no puede hablar de lo que vuela: "Ada lo tiene en el taller. Vuelve pronto." / *It's in Ada's workshop. Back soon.* En la revancha: "Ada le está enseñando a apuntar hacia arriba. Vuelve cuando caiga Slammer." / *Ada's teaching it to aim upwards. Back once Slammer's down.*
- [ ] Si estaba entre sus 5 de siempre, aquí no sale marcada y su hueco queda libre. Su elección de siempre no cambia.
- [ ] Se puede seguir haciendo y mejorando en la mesa.
- [ ] Vencido Slammer, se puede llevar en todos los brotes, también en el 12. La primera vez que sale en el panel dice "¡Ahora llega arriba!" / *It reaches up now!*

### En la partida

- [ ] La bandeja nunca tiene más de 5 cartas.
- [ ] La traca lleva una carga y el nivel 1.
- [ ] "Jugar otra vez" repite las mismas.

### Después

- [ ] Al vencer a Slammer no queda ningún candado: las tres se ponen y se quitan en todos los brotes, también en el 12.
- [ ] Lo que el jugador tenía elegido para los demás brotes sigue igual que antes de entrar.
- [ ] En el primer intento, el de la derrota obligada, el panel es el de siempre, sin piezas nuevas. Lo único distinto es el Tirachinas.

### Calidad

- [ ] Qué va con candado y qué no se puede llevar son datos del brote, no una comprobación suelta de "si es Slammer".
- [ ] ADR nuevo: la excepción a EC-01, que amplía el ADR-0034 (regla 7).
- [ ] La regla, pura y con test: 5 cartas de tope con 5, 6 y 8 en propiedad.
- [ ] `PROGRESS_VERSION` no cambia.
- [ ] Cabe en 812 × 375 y en 568 × 320 con 8 cartas y 7 inventos e ingenios. Se usa con teclado y con lector de pantalla: el candado se dice.
- [ ] El tour `cards` no usa de ejemplo una carta con candado.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Que parezca una recomendación.** No lo es: el candado dice un hecho. El resto del panel sigue sin aconsejar nada.
- **Quien elige solo las dos con candado** no tiene nada que dispare al suelo y pierde. Se puede (EC-01).
- **Una partida guardada a medias** cuando se vence a Slammer en otra pestaña: conserva las suyas.
- **Rejugar el 12 sin las piezas:** se puede y casi siempre se pierde. Es lo que significa "libremente".
- **Quien juega siempre con el Tirachinas** es el que más nota este brote: se lo quitan justo cuando más difícil es. Por eso el mensaje promete algo, y T-126 lo cumple.
- **Un parámetro de desarrollo o una partida guardada** no pueden colar el Tirachinas en el primer intento: le llegaría a Slammer.

## 7. Objetivo final con ejemplos

- **Tiene 6 cartas y juega con disparadora, fuego, hielo, escudo y ballesta:** en el brote 12 ve antiaérea y paraguas con candado, y marcadas disparadora, fuego y hielo. Quita el hielo y pone el escudo. Al volver al brote 11, sus 5 de siempre.
- **Juega siempre con disparadora, escudo, Tirachinas, fuego y hielo:** en el 12 ve antiaérea y paraguas con candado, marcadas disparadora, escudo y fuego, y el Tirachinas apagado.
- **Vence a Slammer y vuelve a entrar:** ningún candado, y puede ir con Tirachinas y paraguas.
- **Error a evitar:** una bandeja con 7 cartas que se sale de la pantalla.

## 8. Cómo probarlo (QA)

1. Con la derrota obligada hecha, entrar al 12 e intentar quitar las tres.
2. Elegir tres más, jugar una ronda, salir y reanudar.
3. Entrar al 11 y ver que la elección no cambió.
4. Con el Tirachinas hecho, intentar elegirlo en el primer intento, en la revancha y en el brote 11.
5. Vencerlo y repetir todo.
