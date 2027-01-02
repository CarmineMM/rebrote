# [Brote] La derrota obligada ante Slammer

- **Estado:** Completada (2 ene 2027, 0.50.0)
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-122 y T-123
- **Bloquea a:** T-125
- **Origen:** decidida por Carmine el 22 y el 23 dic 2026 (SL-06 a SL-09); diseño en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

La primera vez que se juega el brote 12 se pierde, sí o sí. No es trampa: Slammer vuela y nada llega hasta él. Boxer manda retirarse y en el Invernadero se inventan las piezas.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Una derrota pasa siempre por `MatchEnd.defeat` (`src/game/scenes/board/matchEnd.ts:60`) y `settle` (`:109`), que cobra, apunta el regalo de consuelo y la ayuda de Patty y Boxer, y borra la partida guardada.
- El guion de cada ronda sale de `roundScript(brote, ronda)`, que solo sabe del brote y de la ronda, no de si es el primer intento. Lo usan muchas reglas.
- **Lo que abre algo al verse una viñeta ya existe:** al ver "Ada confía", `recordStory` abre el Refugio (`src/game/progress.ts:190`). La lista de lo visto, `Progress.story`, guarda nombres: uno nuevo no cambia su forma.
- Una secuencia se apunta al acabarla o saltarla, no al empezar (`src/ui/story/useStory.ts`).
- Los usos de los inventos e ingenios son por partida: no se gastan para siempre.

## 2. Objetivos

- **Que se vea que no le llegan.**
- **Que dure poco:** unos 4 minutos hasta verlo y 25 segundos con él.
- **Que nadie pierda nada,** ni la vea dos veces.

## 3. Alcance

**Incluye:** el primer intento, con dos rondas y el principio de la tercera; la llegada de Slammer en la 3; el corte; apuntarla una vez por jugador; abrir las piezas; que no cobre ni cuente.

**No incluye:** las viñetas del Invernadero (T-125): hasta entonces, el corte lleva al Invernadero con las piezas ya abiertas.

## 4. Decisiones

Todas cerradas.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| DO-01 | Las cuatro reglas | **Cerradas (23 dic 2026, SL-06 a SL-09):** vuela, llega en la ronda 3, se corta a los 25 s o a las 6 plantas, y no se gana ni se pierde nada | Cerrada | **Carmine (23 dic 2026)** |
| DO-02 | ¿Dónde se apunta? | **Cerrada (1 ene 2027, con T-122):** en `Progress.story`, como "Ada confía", con el nombre `slammerRetreat`. T-122 ya lo lee (`trial.after`); aquí se escribe | Cerrada | **Carmine (1 ene 2027)** |
| DO-03 | ¿Cuándo se apunta? | **Cerrada (2 ene 2027):** en el corte, antes de las viñetas. Si cierra el juego a mitad de la historia, no repite la derrota | Cerrada | **Carmine (2 ene 2027)** |
| DO-04 | Las tropas del primer intento | **Cerrada (2 ene 2027):** las mismas de la revancha. No hay otro guion | Cerrada | **Carmine (2 ene 2027)** |
| DO-05 | ¿Salen voladoras antes que él? | **Cerrada (2 ene 2027):** sí, las que ya trae el guion en las rondas 1 y 2 | Cerrada | **Carmine (2 ene 2027)** |
| DO-06 | ¿Cómo ataca ese día? | **Cerrada (2 ene 2027):** se lanza cada 3 s y sube al momento, sin pisar el suelo | Cerrada | **Carmine (2 ene 2027)** |

## 5. Criterios de aceptación

### El primer intento

- [x] La primera vez que un jugador empieza el brote 12, el panel es el de siempre y no hay piezas nuevas.
- [x] Las rondas 1 y 2 llevan las tropas de DO-04. Las Dropper sueltan y se van.
- [x] El Tirachinas no está, aunque el jugador lo tenga (PZ-06, T-122): es lo único que le llegaría.
- [x] En la ronda 3, a los 15 s, llega Slammer. Ataca como diga DO-06, sin dejar copias.
- [x] Las semillas pasan por debajo de él y se ve. Nada de lo que lleva el jugador le hace daño en ningún momento.
- [x] A los 25 s, o al perder 6 plantas, Boxer grita y funde a negro. Propuesta: "¡No le llegamos! ¡Recojan, nos vamos!" / *We can't reach him! Pack up, we're leaving!*
- [x] Desde el grito no se puede perder: nada quita vidas.

### Lo que no pasa

- [x] No sale la pantalla de derrota ni "Jugar otra vez".
- [x] No da semillas, engranajes, regalo de consuelo ni supervivientes. El semillero y el banco del taller no suman.
- [x] No cuenta para la ayuda de Patty y Boxer (`Progress.losses`).
- [x] El brote 12 no queda vencido, y Slammer sale sin vencer en la ruta.

### Una vez por jugador

- [x] Desde el corte está apuntada: cerrar la página en el fundido no la repite.
- [x] El siguiente intento es la revancha, con las 5 rondas y las piezas con candado (T-122).
- [x] Quien pierde o sale al menú antes de que llegue Slammer la sigue teniendo pendiente. Al salir, la partida se guarda como siempre.
- [x] Otro jugador del mismo navegador tiene la suya (regla 13).

### Calidad

- [x] `PROGRESS_VERSION` no cambia (DO-02). Un perfil de la 0.44.0 carga igual.
- [x] La partida guarda que es el primer intento; sube `SAVE_VERSION` (regla 8).
- [x] La regla del corte y la llegada de Slammer en la ronda 3, puras y con test.
- [x] ADR: el mismo de T-122 (ADR-0036) cuenta también el primer intento.
- [x] Simulación: con nivel base 7 y 8, 9 de cada 10 partidas o más llegan a la ronda 3.
- [x] Un parámetro de desarrollo para saltar a la revancha y otro para repetir la derrota. Ya existe `?intento=revancha` y `?intento=primero` (T-122), que hoy solo cambian lo que se lleva.
- [x] Textos en español e inglés (regla 6). Sonidos con alternativas (regla 10).
- [x] `mecanicas/brotes-y-rondas.md` y `mecanicas/jefes.md` al día.
- [x] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Quien no tiene 6 plantas** cuando llega: se corta a los 25 s.
- **Quien no tiene ninguna:** Slammer da vueltas y se corta igual.
- **Las tropas del suelo cruzan mientras él ataca** y se pierde la última vida antes del corte: cuenta como el corte, no como una derrota.
- **La pestaña en segundo plano:** los 25 s van con el reloj de la escena, y la pausa los para.
- **La velocidad x2** acorta los 25 s. Está bien.
- **Quien ya sabe el truco** y espera ganar: no hay nada que ganar. Nada en pantalla debe prometerlo.

## 7. Objetivo final con ejemplos

- **Nivel base 8, primera vez:** pasa las rondas 1 y 2, ve dos Dropper irse intactas, llega Slammer, pierde 6 plantas en 18 s y Boxer manda recoger.
- **Pierde en la ronda 2:** pantalla de derrota normal, con sus semillas. La próxima vez, otra vez el primer intento.
- **Cierra la página en el fundido:** al volver está en el Invernadero y el brote 12 ya es la revancha.
- **Error a evitar:** 300 semillas de regalo y "¡Casi!" después del fundido.

## 8. Cómo probarlo (QA)

1. Con un perfil que venció a Blaster, entrar al 12 y jugar hasta el corte.
2. Cerrar la pestaña justo en el fundido y volver.
3. Con otro perfil, perder en la ronda 2 y volver a entrar.
4. Comparar las semillas y los engranajes de antes y de después.

## 9. Cómo quedó (2 ene 2027)

**Lo que no estaba escrito y cómo se ha leído:**

- **El corte para la partida,** como una derrota normal: por eso desde el grito nada quita vidas. Las tropas celebran y Slammer presume.
- **Las plantas le disparan** aunque no le lleguen, solo ese día (`taunts`, `diveFight.ts`). Normalmente nada apunta a lo que vuela, y sin esto no se vería que las semillas pasan por debajo.
- **Las 6 plantas son las que aplasta él.** Lo que se coman las tropas no cuenta.
- **Nada promete lo que no se paga:** en el primer intento no salen las semillas que se van ganando, ni en la pausa. Si se pierde de verdad, se cobran como siempre.
- **Nadie lo anuncia antes.** Su semilla en la fila de rondas y su música llegan con él.
- **Su ficha** dice que nada le llega. No nombra la dionea, el paraguas ni la traca, ni promete ganar la partida.
- **La traca tampoco se cuela** con el atajo de desarrollo `?traca=` (`KitRules.absent`).

**Comprobado en el juego** (Chrome con la RTX 4060), desde el Invernadero y con un perfil que venció a Blaster. Para ahorrar tiempo se saltó a la ronda 3 con el jardín ya sembrado: las rondas 1 y 2 enteras solo las ha jugado el bot.

- El corte, el fundido y la vuelta al Invernadero, a 1600 × 900, 812 × 375 (en inglés) y 568 × 320.
- 300 semillas y 40 engranajes antes y después. Ni derrota ni regalo apuntados.
- Cerrar la página en el fundido: al volver, la revancha, con las piezas con candado.
- Perder en la ronda 2: derrota normal, y "Jugar otra vez" vuelve a ser el primer intento.
- Salir con él en el jardín y reanudar: sigue donde estaba.
- Bajar la calidad en el grito y en el negro, y poner el móvil en vertical en el grito: acaba igual, y la llamada suena una sola vez.

**Por elegir de oído (Carmine):** el sonido de la retirada, `retreat`, con dos alternativas en `/tests/sonidos.html`. Nadie lo ha oído todavía: se eligió por sus medidas.
