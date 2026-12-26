# [Invernadero] Elegir las cartas antes del brote

- **Estado:** Completada (26 dic 2026, 0.40.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-111
- **Bloquea a:** T-113
- **Origen:** LC-06 (Carmine, 23 dic 2026); diseño en `docs/specs/17-tirachinas.md`

## 1. Contexto

Decidido por Carmine: el jugador solo lleva 5 cartas. Hasta hoy hay 5 y las lleva todas. Con el Tirachinas son 6; en el brote 12, con la antiaérea y el paraguas, serán 8.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- La bandeja saca todas las cartas desbloqueadas (`availableCards`, `src/game/core/rounds.ts:426`).
- Antes de un brote ya se eligen los inventos y los ingenios (`Loadout`, `src/ui/Greenhouse.tsx:426`). Solo sale si hay alguno.
- Lo que se lleva se guarda en el progreso (`Progress.carried`), y **cambiar la forma de `Progress` borra lo guardado de todos** (`PROGRESS_VERSION`, 15; ADR-0014). El juego ya está publicado.
- Los tours vistos y el aviso de beta van en su propio hueco del perfil, no en `Progress` (ADR-0018).
- El juego no aconseja qué llevar ("Nada recomendado", `docs/guias/idiomas.md`).

## 2. Objetivos

- **Elegir en dos toques** y no volver a pensarlo.
- **Libertad total:** cualquier combinación vale, también una sola carta.
- **Que nadie pierda su progreso** por esta task.

## 3. Alcance

**Incluye:** elegir las cartas en el panel de antes del brote; recordarlas; que la partida solo tenga esas; "Jugar otra vez" con las mismas; el ADR; las docs.

**No incluye:** la sexta carta por investigación (LC-15, desde el brote 16); conseguir el Tirachinas (T-113).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| EC-01 | ¿Qué se puede llevar? | **Cerrada (26 dic 2026):** lo que el jugador quiera, de 1 a 5 cartas. Ninguna es obligatoria, tampoco la disparadora | Cerrada | **Carmine (26 dic 2026)** |
| EC-02 | ¿Cuándo se empieza a elegir? | **Cerrada (26 dic 2026):** desde que tiene 6 plantas o artilugios. Con 5, todo sigue como hoy | Cerrada | **Carmine (26 dic 2026)** |
| EC-03 | ¿Dónde se guarda? | **Cerrada (26 dic 2026):** en su propio hueco del perfil, como los tours. `PROGRESS_VERSION` no cambia | Cerrada | **Carmine (26 dic 2026)** |
| EC-04 | ¿También al rejugar los brotes 1 a 10? | **Cerrada (26 dic 2026):** sí, 5 en todos | Cerrada | **Carmine (26 dic 2026)** |
| EC-05 | ¿Qué sale marcado la primera vez? | **Cerrada (26 dic 2026):** las 5 de siempre, y el Tirachinas con "¡Nuevo!". Además, un tour enseña a quitar y a poner, con la disparadora y la carta nueva de ejemplo | Cerrada | **Carmine (26 dic 2026)** |
| EC-06 | Al rejugar, las cartas que enseña un brote llegan en su ronda: con solo una de ellas, la ronda 1 saldría con la bandeja vacía. ¿Qué se hace? | **Cerrada (26 dic 2026):** "desbloquear" cartas solo pasa mientras no se ha vencido al jefe de ese brote. Con el jefe ya vencido, no se vuelven a ganar: está todo desde la ronda 1 | Cerrada | **Carmine (26 dic 2026)** |

## 5. Criterios de aceptación

### Elegir

- [x] Con 6 cartas, antes de cualquier brote sale el panel con "Cartas" encima de los inventos y los ingenios. Con 5, el panel es el de hoy.
- [x] Todas se pueden quitar, también la disparadora (EC-01).
- [x] Cada carta enseña su dibujo, su nombre y su precio. Un toque la pone o la quita; con 5, las demás se ven apagadas y dicen que hay que dejar otra antes.
- [x] Un contador dice cuántas van. Se puede empezar con las que sean, de 1 a 5. Con ninguna, el botón de jugar está apagado.
- [x] No hay ninguna carta marcada como aconsejada, ni aviso de que falte una, ni pregunta de "¿seguro?" al salir con pocas o sin disparadora.
- [x] Lo elegido se recuerda para el siguiente brote y es de cada jugador.
- [x] La primera vez, un tour enseña a quitar una carta (la disparadora, de ejemplo) y a poner la nueva, haciéndolo de verdad (EC-05). Sale una vez por jugador y se puede saltar.

### En la partida

- [x] La bandeja solo tiene las elegidas, en el orden de siempre.
- [x] Lo que no se lleva no se puede hacer: sin la carta de hielo no hay mina de hielo ni se infunde hielo. El muro de hielo es un invento y sigue.
- [x] Con el jefe del brote ya vencido, todo lo que enseña está desde la ronda 1: la bandeja nunca sale vacía (EC-06). Sin vencerlo, llega en su ronda, como siempre.
- [x] La partida guarda las suyas: cambiarlas en el Invernadero no toca la que está a medias.
- [x] "Jugar otra vez" repite las mismas.
- [x] Ningún tour, aviso ni comentario pide una carta que no se lleva: ese paso se salta.

### Calidad

- [x] La regla, pura y con test. ADR nuevo (regla 7).
- [x] `PROGRESS_VERSION` no cambia (EC-03). `SAVE_VERSION` sube (regla 8).
- [x] El panel, con 6 cartas y 6 inventos e ingenios, cabe en 812 × 375 y en 568 × 320.
- [x] Se usa con teclado y con lector de pantalla, como el de hoy. (Teclado, probado. Del lector, los nombres, los estados y la cuenta hablada, sin pasarlo por uno de verdad.)
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18). `rounds.ts` mide 771: la regla va en su archivo.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Un brote que enseña una carta y el jugador no la lleva.** Solo puede pasar rejugando: entonces ya la tiene desbloqueada y no hay aviso.
- **Lo guardado nombra una carta que ya no existe:** se ignora y van las demás. Si no queda ninguna, las 5 de siempre.
- **Ir sin nada que dispare,** o sin escudo a un brote que lo pide (Elk Cloner, Brain): se puede, y lo normal es perder. La partida no se queda colgada: las tropas acaban cruzando. Es una decisión del jugador, y no se le avisa.
- **Partidas a medias de antes de esta task:** se descartan al subir `SAVE_VERSION`, como siempre en desarrollo.

## 7. Objetivo final con ejemplos

- **6 cartas, quita la ballesta y pone el Tirachinas:** la bandeja sale con disparadora, fuego, hielo, escudo y Tirachinas.
- **5 puestas y toca la sexta:** no entra, y dice que deje otra antes.
- **Solo la disparadora, o solo el Tirachinas:** la bandeja sale con una carta y se juega.
- **Quien no tiene el Tirachinas:** no nota nada.

## 8. Cómo probarlo (QA)

1. Con el Tirachinas de desarrollo, empezar un brote: elegir, jugar una ronda, salir y reanudar.
2. Cambiar las cartas con esa partida a medias y ver que no cambia.
3. Empezar otro brote y ver que recuerda lo elegido.
4. Rejugar el brote 2 sin la carta de fuego y ver que no sale ningún tour de fuego.
5. Empezar un brote sin la disparadora y otro con una sola carta.

Hecho el 26 dic 2026, con Chrome sin ventana sobre la RTX 4060, en Ultra: los cinco pasos, "Jugar otra vez", el tour y el panel en 1600 × 900, 812 × 375 y 568 × 320. Falta probarlo en un móvil de verdad.
