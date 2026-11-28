# [Jefe] Morris: más vida y la retirada al 30 %

- **Estado:** Completada (28 nov 2026, 0.17.7)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-042
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 28 nov 2026

## 1. Contexto

Morris, el jefe del brote 4, solo tiene un comportamiento de principio a fin: avanza sin pararse y suelta gusanos. Carmine quiere que aguante más y que, al quedarle poca vida, haga algo que se vea y que cambie el combate: que pida perdón, se dé la vuelta, retroceda, cambie de carril y vuelva más deprisa. Encaja con su carácter (el Morris real no quería hacer daño) y obliga a mirar el tablero entero al final del combate.

Hoy (comprobado el 28 nov 2026, en 0.17.6):

- La vida de Morris es 15.000 de base (16.500 con la fuerza de todos): `ENEMIES.morris.hp` en `src/game/config/balance.ts:430`.
- Sus reglas están en `substep` de `src/game/core/combat.ts`: muerde al paso (`MORRIS.chewPace`, línea 790) y sus gusanos salen desde `stepRound` (`stepBrood`, `src/game/core/rounds.ts:455`), con su reloj, no con su posición.
- No tiene fase 2: `isEnraged` solo responde por Creeper y Brain (`combat.ts:597`), y en el catálogo `ENRAGES.morris` es `false` (`src/dev/catalog/bosses.tsx:37`).
- Lo que no le dan las balas ni las minas es estar en el aire (`isAirborne`, `combat.ts:576`): Creeper saltando, el Skipper y Brain.
- Su vista (`src/game/view/morrisView.ts`) pinta su carril fijo desde que sale (`footY` en el constructor) y siempre mirando a la izquierda.
- Con 15.000 de vida, el bot de área con 3 cañones gana 5 de 10 sin mejoras (MR-11, `docs/specs/07-brote-4-morris.md`).

## 2. Objetivos

- Morris aguanta un 20 % más.
- Al 30 % de su vida, una sola vez, se retira: pide perdón, se da la vuelta, retrocede, cambia de carril y vuelve curado (un 30 % de su vida) y un 40 % más rápido.
- Se ve, se oye y se entiende sin leer nada.

## 3. Alcance

**Incluye:** vida nueva, la regla de la retirada en `core` con tests, sus números en `balance.ts`, la animación (darse la vuelta, retroceder, meterse en la tierra y salir en otro carril), sus frases en los dos idiomas, sus sonidos, la barra del jefe y su ficha, el catálogo (acción "Retirada" y su fase 2), la partida guardada, la simulación y las specs.

**No incluye:** cambiar el ritmo de sus gusanos, su escolta ni sus refuerzos; propuestas de aspecto nuevas (es el Morris de siempre); un tour (es una habilidad del jefe, no un gesto del jugador, como el salto de Creeper).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RT-01 | ¿Cómo pasa al carril nuevo? | **Cerrada (28 nov 2026):** a) se mete bajo tierra, como sus gusanitos, y sale en otro carril al azar, distinto del suyo; bajo tierra no le dan las balas, las minas ni la granada. b) salto como Creeper; c) se desliza de lado | Cerrada | Carmine |
| RT-02 | ¿Qué hace mientras se retira? | **Cerrada (28 nov 2026):** a) sigue soltando gusanos y, en el césped, le siguen dando las balas; no muerde. b) para de soltar gusanos | Cerrada | Carmine |
| RT-03 | ¿Qué pasa si la simulación baja de 5 de 10 (MR-11)? | **Cerrada (28 nov 2026):** a) se dejan los números pedidos (+20 % de vida, +40 % de velocidad), se anota la tabla en la spec y se le enseña; si hay que ajustar, después. b) ajustar otro número hasta volver a 5 de 10 | Cerrada | Carmine |
| RT-04 | ¿Cuánto retrocede? | **Cerrada (28 nov 2026):** a) 2 casillas, o menos si llega antes al borde derecho del césped. b) 1 o 2 al azar | Cerrada | Carmine |
| RT-06 | La retirada lo hace más fácil (9 de 10 con el bot de área, MR-11 pide unas 5): ¿se deja o se ajusta? | **Cerrada (28 nov 2026):** d) al salir de la tierra recupera vida (primero un 40 %; RT-07 lo deja en un 30 %). Descartadas: a) dejarlo así; b) la retirada al 15 %; c) salir en el carril más débil | Cerrada | Carmine |
| RT-07 | Con la curación del 40 %, sin mejoras no se gana (0 de 10 el bot de área; MR-11 pide unas 5): ¿se deja o se baja? | **Cerrada (28 nov 2026):** curar un 30 % (medido: sin mejoras, 0 de 10; con nivel base 3, el de área 9 de 10). MR-11 cambia con ella. Descartadas: a) dejar el 40 %; b) curar un 10 % | Cerrada | Carmine |
| RT-05 | ¿Qué cubre el +40 %? | **Cerrada al hacerla (28 nov 2026), por defecto:** todo lo que avanza, también mientras muerde (su paso al morder sigue siendo la mitad del suyo, ya acelerado). Va en `Enemy.haste`, como el acelerado de las rondas: la ficha lo enseña sola | Cerrada | Claude |

## 5. Criterios de aceptación

### Regla

- [x] La vida de Morris es 18.000 de base (19.800 con la fuerza de todos).
- [x] Al llegar al 30 % de su vida o menos, una sola vez, empieza la retirada: deja de morder, dice "¡Perdón, perdón! ¡Ya me voy!" y se da la vuelta.
- [x] Retrocede 2 casillas hacia la derecha (o hasta el borde derecho del césped), por encima de lo sembrado, sin morder. Le siguen dando las balas, las minas y la granada.
- [x] Al acabar de retroceder dice una de sus frases de siempre y se mete bajo tierra; sale en otro carril al azar, distinto del suyo, a la misma altura. Bajo tierra no le dan las balas, no lo detectan las minas, no le alcanza la granada y el muro de hielo no lo mueve.
- [x] Desde que sale avanza un 40 % más rápido (`haste`), también mientras muerde.
- [x] Al salir recupera el 30 % de su vida entera, sin pasarse de ella (RT-06, RT-07): del 30 % vuelve al 60 %. Curado, al volver a bajar del 30 % ya no se retira.
- [x] Mientras dura, sigue soltando gusanos (RT-02). El hielo no alarga la retirada (es una promesa, como el aviso de Creeper) y la quemadura le sigue quitando vida.
- [x] Un golpe que lo lleva de más del 30 % a 0 lo tumba sin retirada. Si cae a mitad de la retirada, se gana igual.
- [x] Reglas en `core` con test (`morris.test.ts`); números en `MORRIS.retreat` de `balance.ts`.

### Se ve y se oye

- [x] Se ve darse la vuelta, retroceder mirando a la derecha, hundirse dejando un montículo de tierra que cruza al carril nuevo, y salir de la tierra mirando otra vez a la izquierda, ya con prisa.
- [x] Se ve que se cura: "+30 % de vida" en verde sobre su cuerpo, con destellos y un brillo; su barra sube con un destello verde y la marca del 30 % queda gastada.
- [x] Sus dos frases salen en su bocadillo de consola, en los dos idiomas.
- [x] Suena al darse la vuelta, al meterse en la tierra, al salir y al curarse (regla 10, lista "Sonido nuevo").
- [x] La barra del jefe marca el 30 % y dice cuándo se retira, cuándo está bajo tierra y, después, que va con prisa. Su ficha cuenta la retirada, lo que se cura y, después, su velocidad nueva.
- [x] Respeta la pausa, la velocidad del juego (T-048), `artInv()` y los niveles gráficos: todo sale del estado (`retreatPose`) y del reloj de la escena; probado con la escena en pausa y en Ultra. A ×2 no se ha mirado a ojo.
- [x] Probado a 1600 × 900, 812 × 375 y 568 × 320.

### Calidad

- [x] En el catálogo `/catalog/jefes.html`: el botón "Retirada" y su ficha en la fase 2.
- [x] La partida guardada guarda la retirada: `SAVE_VERSION` sube (sin migración, ADR-0014).
- [x] Simulación del brote 4 anotada en la spec (RT-03).
- [x] `docs/specs/07-brote-4-morris.md` y `01-mecanicas.md` al día.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`: 0.17.7.

## Cómo quedó (28 nov 2026)

- **Regla:** `startRetreat` y `stepRetreat` en `combat.ts` (`Enemy.retreat`, eventos `retreatStarted`, `burrowed` y `surfaced`); bajo tierra cuenta como fuera de alcance (`isOutOfReach`, que suma `isBuried` a `isAirborne`) para las balas, las minas, la granada, el muro de hielo y el bot de la simulación. `advanceRetreat` la avanza fuera de una partida (el catálogo). `SAVE_VERSION` 16.
- **Vista:** `retreatPose` en `morrisView.ts` saca del estado el carril, hacia dónde mira, lo hundido y el montículo (`paintMorrisMound` en `morrisArt.ts`). Probado en el catálogo y en el combate de verdad, en Ultra con la RTX 4060, a 1600 × 900, 812 × 375 (español) y 568 × 320 (inglés). Al hacerlo: hundirse aplastando en vertical dejaba una tira morada plana, y ahora encoge hacia la tierra como al salir por el agujero; y en inglés, a 568 × 320, "A worm every 1.2 s · in a hurry!" se salía de la barra, y ahora con prisa dice "In a hurry! · +40%".
- **Curación (RT-06):** en `stepRetreat`, al salir, `MORRIS.retreat.heal` de su vida entera; el evento `surfaced` lleva lo curado (`healed`). La vista lo dice en verde sobre su cuerpo, con destellos y un brillo (`MORRIS_LOOK.heal`): a 568 × 320, en el carril de arriba, encima de la cabeza quedaba bajo la barra de la sobrecarga, y ahora sale sobre el cuerpo. La barra sube con un destello verde (`.boss-heal`) y su marca queda gastada aunque vuelva a pasar del 30 %. En el catálogo, "Ver su fase 2" lo enseña ya curado.
- **Sonidos:** `morrisFlee`, `morrisBurrow`, `morrisSurface` y `morrisHeal`, con su regla en `cues.ts` y su test. Elegidos sin oírlos (el elegido y dos alternativas en `scripts/audio/manifest.ts`): los escucha Carmine en `/tests/sonidos.html`, grupo "Retirada de Morris (T-051)".
- **Simulación:** sin curar, la retirada lo hacía más fácil (9 de 10); con la curación del 40 % (RT-06), sin mejoras no se ganaba (0 de 10). Carmine la dejó en un 30 % (RT-07): sin mejoras, 0 de 10; con nivel base 3, el bot de área gana 9 de 10. Tablas, el barrido de curaciones del 0 % al 40 % y por qué, en `07-brote-4-morris.md`, "Hecho en T-051". El test de MR-11 de `outbreaks.sim.ts` pasa a medir eso. Al cerrar, por petición de Carmine, no se pasaron los tests ni la simulación con el 30 %: sus números salen del barrido, hecho con el mismo código.
- **Queda para después:** que Carmine oiga los cuatro sonidos en `/tests/sonidos.html` y elija entre las alternativas.

## 6. Casos límite y riesgos

- Llega al 30 % cerca del borde derecho: retrocede lo que quepa, o nada, y se mete en la tierra igual.
- Un muro de hielo lo empuja mientras retrocede: sigue desde donde quede; si ya pasó de donde iba, se mete en la tierra.
- Sale encima de algo sembrado en el carril nuevo: lo que tenga delante a su alcance lo muerde al paso, como siempre; lo que ya dejó atrás se queda.
- Las balas que iban por su carril cuando se hunde siguen de largo.
- Se quema hasta caer bajo tierra: cae y se gana; su vista sale de la tierra para deshacerse.
- Se quema bajo tierra: sale curado sobre lo que le quede.
- **Riesgo:** con más vida y más velocidad, el combate final puede pasar de 5 de 10 a muy pocas victorias sin mejoras. Se mide y se decide con Carmine (RT-03, RT-07).

## 7. Objetivo final con ejemplos

| Situación | Resultado |
|---|---|
| Morris en el carril 2, en la casilla 5, baja al 30 % | "¡Perdón, perdón! ¡Ya me voy!", se da la vuelta y retrocede hasta la casilla 7 |
| Acaba de retroceder | "¡Uy, otro!" (o cualquiera de sus frases), se hunde y sale en el carril 0, en la 7, con el 60 % de su vida, y avanza un 40 % más deprisa |
| Una granada cae sobre él bajo tierra | No le alcanza |
| Llega al 30 % en la casilla 8,6 | Retrocede hasta la 9 (el borde) y se hunde |
| De 32 % a 0 % de un golpe | Cae sin retirarse |

## 8. Cómo probarlo (QA)

1. `?brote=4`, saltar con la N hasta la ronda 9 y bajarle la vida a Morris: ver la retirada entera y oírla.
2. Lanzar la granada sobre él bajo tierra: no le hace nada.
3. Pausar a mitad de la retirada: se congela y sigue al quitar la pausa. Repetir a ×2.
4. En el catálogo, botón "Retirada" y "Ver su fase 2".
5. Guardar a mitad de la retirada, recargar y seguir.
