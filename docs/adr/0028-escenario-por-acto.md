# ADR-0028: Escenario y música por acto de la historia

- **Estado:** Aceptada
- **Fecha:** 2026-12-09
- **Modifica:** ADR-0010 (la portada enseña el escenario al que ha llegado el jugador) y ADR-0022 (la música va por actos, no por tramos sueltos)

## Contexto

Desde el brote 5 el jugador ya no defiende el refugio: está afuera (T-054). Carmine decidió que todo el segundo acto se juegue en otro escenario, con el suelo de la placa reconquistada de T-050, y que la portada cambie cuando el jugador llegue a ese punto.

Hasta T-054 el terreno era una sola textura, `TEX.land`, pintada una vez al arrancar (`paintLand` en `textures.ts`), con las colinas, la ciudad, el seto, el bancal, el camino, el suelo corrupto, el césped y el corte de tierra. La compartían el tablero de todos los brotes, la portada, el catálogo y las galerías: no había forma de tener un escenario por brote. La música de ronda y de jefe ya iba por tramos de la historia (`MUSIC_STAGES`, ADR-0022), con una lista de brotes y un test que avisaba de un brote sin tramo.

Lo que condiciona:
- La textura del terreno es grande (2900 × 1063 en Alto). No caben dos a la vez en un móvil modesto, y repintarla no puede congelar la pantalla.
- Los brotes 1 a 4 tienen que verse exactamente igual que antes.
- Lo que el jugador ha vencido está en `Progress.defeated`, por perfil (ADR-0014, ADR-0018), y varios jugadores comparten el navegador.
- La historia se cuenta por actos (`04-historia.md`): la defensa del refugio y, tras vencer a Morris, el viaje.

## Opciones

### Dónde se dice qué escenario lleva cada brote (ES5-02)

| Opción | A favor | En contra |
|---|---|---|
| Por brote, un campo en `OUTBREAKS` | Directo | Repetido en cada brote del acto; la música va aparte, con su propia lista; un brote nuevo hay que acordarse de rellenarlo |
| Por acto, con una tabla de actos | Un solo sitio dice qué brotes son de cada acto, y de él salen la historia, la música y el escenario; un brote nuevo al final toma el último acto sin tocar código | Una tabla más |

### Cuándo cambia la portada (ES5-03)

| Opción | A favor | En contra |
|---|---|---|
| Con el brote 4 vencido | Ya está en `Progress.defeated`; en la historia salen al vencer a Morris | Antes de jugar el brote 5 ya se ve afuera |
| Con el brote 5 empezado | Coincide con la primera partida afuera | Hay que guardar algo nuevo en el perfil |
| Con el brote 5 vencido | — | El jugador lleva todo un brote afuera y la portada aún no lo sabe |

## Decisión

Por acto, con la portada cambiando al vencer al brote 4. Decidido con las recomendaciones de T-054 el 9 dic 2026.

- **Tabla de actos pura y con test** (`src/game/core/acts.ts`). Cada acto dice desde qué brote empieza (`ACTS`: la defensa, desde Creeper; el viaje, desde Michelangelo) y dura hasta el siguiente. El último no tiene fin: un brote nuevo que se añada al final de `OUTBREAKS` es de ese acto. `actOf(brote)` da el acto de un brote y `reachedAct(vencidos)` el del brote que sigue al más avanzado que el jugador ha vencido.
- **Escenario por acto** (`src/game/view/scenery.ts`). Un escenario (`Scenery`) es un paisaje alrededor del tablero (`LandscapeDesign`, `src/game/view/landscapes/`), un suelo del tablero (`FloorDesign`, T-050) y cómo dibuja las columnas. `SCENERY_OF_ACT` es un `Record` por acto: un acto nuevo no compila sin su escenario. La defensa tiene el jardín del refugio con el césped de siempre; el viaje, afuera: el campo abierto (ES5-01, la propuesta C de las tres de `/proposals/escenario.html`) con la placa reconquistada.
- **Música por acto.** `MUSIC_STAGES` pasa a ser un `Record` por acto, como el escenario: un acto nuevo tampoco compila sin su música, y el test que avisaba de un brote sin tramo ya no hace falta. El viaje usa las pistas de siempre hasta que T-055 traiga las suyas.
- **Una sola textura de terreno a la vez.** El terreno no se pinta al arrancar: `registerLand` lo pinta al montar el decorado (`createAmbience`, mientras la escena arranca) y antes suelta cualquier otro terreno. El jardín con su suelo conserva la clave de siempre (`TEX.land`); los demás llevan la suya (`landTexture`). Entre dos partidas del mismo acto no se repinta.
- **El jardín es el terreno de antes, tal cual.** Sus pintores pasaron de `textures.ts` a `landscapes/landKit.ts` sin cambiar una línea, y `garden.ts` los llama en el mismo orden con el mismo aleatorio con semilla: los brotes 1 a 4 salen igual píxel a píxel.
- **Lo que se mueve es del paisaje.** Cada paisaje dice qué lleva encima (`life`): la copa del árbol, las flores, luces que parpadean, la torre del ojo al fondo y matas de hierba que se mecen. `ambience.ts` lo anima con los niveles gráficos (ADR-0006).
- **La portada sigue al jugador activo** (ES5-03 a, ES5-04). Al crearse, lee `Progress.defeated` y pinta el escenario de `coverScenery` antes de enseñar nada, así que no parpadea. La batalla es la misma. Al cambiar de jugador o borrarlo, React avisa (`playerChanged`) y, si el escenario es otro, la portada se funde y vuelve a empezar con el suyo.
- **Lo que no depende del progreso enseña el jardín** (ES5-05): el aviso de girar la pantalla, el catálogo y las galerías.
- **Lo que enseña el suelo en pequeño sigue al brote:** la loma de la foto de la ficha y el suelo de los dibujos de los tours (`TourArt.ground`).

## Consecuencias

- Un brote nuevo del último acto toma su escenario y su música sin tocar código. Un acto nuevo pide su entrada en `ACTS`, su escenario y su música, y no compila sin ellos. Desde T-058 la ruta de brotes también va por actos (`routeStretches`): un tramo por acto, con una puerta entre uno y otro, y un acto nuevo pide además cómo se ve su tramo (`ACT_LOOK`), su rótulo y el cartel de su puerta.
- Cambiar el paisaje o el suelo de un acto es cambiar una línea de `scenery.ts`. La propuesta que no se eligió (la chatarrería) se queda en la galería, como las de los suelos, y no entra en el juego. La ciudad es, desde T-097, el tercer acto.
- Al pasar de un acto a otro (de la portada de afuera a rejugar el brote 1, por ejemplo), el terreno se repinta durante el arranque de la escena, tapado por el fundido. Medido el 9 dic 2026 con Chrome en una GPU de escritorio: el tablero del brote 5 va a 60 FPS. Falta medirlo en un móvil de verdad.
- El Invernadero no cambia: tiene su propio decorado (el refugio de noche, T-036).
- La guía de gráficos tiene la lista "Mundo o escenario nuevo" al día.

## Cuándo se revisa

Si repintar el terreno al cambiar de acto se nota en un móvil de verdad (entonces, pintarlo por trozos o en un worker), si un acto necesita más de un escenario (uno por brote dentro del acto) o si la portada tiene que enseñar algo del acto distinto de su escenario (la estatua de Michelangelo dormida, cuando exista T-056).

## Historial

- **2026-12-23, el tercer acto, la ciudad (T-097):** `city`, desde el brote 10 (Sasser), con "La ciudad que se recupera" (la propuesta A de T-054), un suelo propio de asfalto roto con raíces (TA-02) y su pista de ronda (TA-03; ADR-0022). El viaje deja de ser el último acto: ahora acaba en el brote 9. Cambia tres cosas de esta decisión:
  - **Un paisaje puede traer su luz** (`LandscapeDesign.sky`): los colores del cielo, dónde está el sol y cómo tiñe las nubes. La ciudad la usa para el amanecer; el jardín y el campo no la llevan y siguen con el cielo de siempre, píxel a píxel. Es lo que harán la lluvia y la noche (LC-02). Va en su textura (`registerSky`, `skyTexture.ts`), pintada como el terreno al montar el decorado y, como mucho, una a la vez. Se pinta a escala 1 en todos los niveles: es un degradado, no se nota, y subir a la GPU otra textura del tamaño del mundo costaba 35 ms en Ultra.
  - **Un acto puede acabar en una torre de la IA** (`Act.tower`). En la ruta, la torre del acto que toca es el destino y no enseña nada de lo que hay detrás: ni la puerta ni "Próximamente", para no destripar que no era la última. Vencido el acto, se queda en su sitio, apagada, y el destino pasa a ser las que faltan (TA-04). La regla es pura (`routeStops`, `core/route.ts`).
  - **Medido** el 23 dic 2026 en la RTX 4060, en Ultra: pintar y subir la ciudad con su cielo, 152 ms; el campo, 154; el jardín, 129. Con 40 tropas quietas y sin tope de fotogramas, 398 y 388 fps en la ciudad y 390 y 379 en el campo. Sigue faltando un móvil de verdad.
