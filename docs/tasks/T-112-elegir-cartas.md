# [Invernadero] Elegir las cartas antes del brote

- **Estado:** Pendiente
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
| EC-03 | ¿Dónde se guarda? | a) En su propio hueco del perfil, como los tours. b) En `Progress` | a): b) borra el progreso de quien ya juega | Carmine |
| EC-04 | ¿También al rejugar los brotes 1 a 10? | a) Sí, 5 en todos. b) Solo desde el 11 | a): el Tirachinas viaja hacia atrás (regla 15) y la bandeja es la misma | Carmine |
| EC-05 | ¿Qué sale marcado la primera vez? | a) Las 5 de siempre, y el Tirachinas con "¡Nuevo!". b) El Tirachinas ya dentro | a): nadie pierde una carta sin saberlo | Carmine |

## 5. Criterios de aceptación

### Elegir

- [ ] Con 6 cartas, antes de cualquier brote sale el panel con "Cartas" encima de los inventos y los ingenios. Con 5, el panel es el de hoy.
- [ ] Todas se pueden quitar, también la disparadora (EC-01).
- [ ] Cada carta enseña su dibujo, su nombre y su precio. Un toque la pone o la quita; con 5, las demás se ven apagadas y dicen que hay que dejar otra antes.
- [ ] Un contador dice cuántas van. Se puede empezar con las que sean, de 1 a 5. Con ninguna, el botón de jugar está apagado.
- [ ] No hay ninguna carta marcada como aconsejada, ni aviso de que falte una, ni pregunta de "¿seguro?" al salir con pocas o sin disparadora.
- [ ] Lo elegido se recuerda para el siguiente brote y es de cada jugador.

### En la partida

- [ ] La bandeja solo tiene las elegidas, en el orden de siempre.
- [ ] Lo que no se lleva no se puede hacer: sin la carta de hielo no hay mina de hielo ni se infunde hielo. El muro de hielo es un invento y sigue.
- [ ] La partida guarda las suyas: cambiarlas en el Invernadero no toca la que está a medias.
- [ ] "Jugar otra vez" repite las mismas.
- [ ] Ningún tour, aviso ni comentario pide una carta que no se lleva: ese paso se salta.

### Calidad

- [ ] La regla, pura y con test. ADR nuevo (regla 7).
- [ ] `PROGRESS_VERSION` no cambia (EC-03). `SAVE_VERSION` sube (regla 8).
- [ ] El panel, con 6 cartas y 6 inventos e ingenios, cabe en 812 × 375 y en 568 × 320.
- [ ] Se usa con teclado y con lector de pantalla, como el de hoy.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18). `rounds.ts` mide 771: la regla va en su archivo.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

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
