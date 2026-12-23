# [Mecánica] Puertas en el césped: tropas que no llegan por la derecha

- **Estado:** Completada (23 dic 2026, 0.32.3)
- **Prioridad:** Media
- **Tamaño estimado:** M/L (orientativo)
- **Depende de:** T-092
- **Bloquea a:** T-094
- **Origen:** conversación de diseño del 23 dic 2026; diseño en `docs/specs/14-brote-9-nimda.md`

## 1. Contexto

El rasgo del brote 9, como la sobrecarga lo fue del 4: en cada ronda se abren puertas en el césped y sale gente por ellas.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Todo sale por el agujero de su carril: `stepRound` recibe `spawnX` de la vista y se lo pasa a `spawnEnemy` (`src/game/core/rounds.ts`, función `release`). `spawnEnemy` ya admite cualquier `x` (`src/game/core/combat.ts:450`).
- Un grupo del guion (`RoundGroup`) dice hora, tropa, carriles y, si quiere, nivel, velocidad y grito. No dice por dónde sale.
- Lo que no cabe por el tope de 60 espera en `Waiting` y sale por el agujero: tendría que recordar su puerta.
- Ya hay casillas marcadas en la preparación: la de la estatua de Michelangelo (`RoundState.landing`, `chooseLanding`).
- Ya hay casillas donde no se siembra: las fundidas de Chernobyl (`MatchState.slag`, `isMolten`).
- La regla 19 pide que recolocar repare lo que bloquea un jefe.
- `combat.ts` tiene 1371 líneas y no puede crecer; `rounds.ts`, 679.

## 2. Objetivos

- **Que haya que mirar todo el tablero,** no solo la derecha.
- **Que sea justo:** se ve antes dónde se abre cada puerta, y no rompe nada.
- **Que tenga respuesta:** sembrar delante aleja la puerta.
- **Que valga para el jefe** (T-094) sin volver a escribirla.

## 3. Alcance

**Incluye:** la regla de las puertas en `core`, con test; el guion del brote 9 con sus grupos por puerta; la marca en la preparación; su dibujo, abrirse, soltar y cerrarse; su ficha al tocarla; sonidos; los avisos de ronda; el bot de la simulación; las docs (`mecanicas/brotes-y-rondas.md` y `mecanicas/enemigos.md`).

**No incluye:** el jefe; que las puertas reciban daño; puertas en otros brotes.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| PU-01 | ¿Dónde se abren? | **Cerrada (23 dic 2026):** a) cada vez más cerca, con el carril al azar. Al subir los niveles (NI-03) se alejan una columna: 7, 7, 7, 6, 6, 5 y 5 (la 1 es la más cercana al jardín), PROVISIONAL | Cerrada | **Carmine (23 dic 2026)** |
| PU-02 | ¿Y si la casilla está ocupada? | **Cerrada (23 dic 2026):** a) se abre en la primera libre hacia la derecha. Sembrar delante se vuelve una jugada | Cerrada | **Carmine (23 dic 2026)** |
| PU-03 | ¿Cuándo se sabe? | **Cerrada (23 dic 2026):** a) desde que empieza la preparación | Cerrada | **Carmine (23 dic 2026)** |
| PU-04 | ¿Se puede sembrar en la casilla marcada? | **Cerrada (23 dic 2026):** a) sí, y así se empuja la puerta; la marca se mueve a la casilla nueva en el acto | Cerrada | **Carmine (23 dic 2026)** |
| PU-05 | Con la puerta abierta, ¿qué hace recolocar? (regla 19) | **Cerrada (23 dic 2026):** a) llevar una planta encima cierra esa puerta lo que queda de ronda; sus tropas salen por la derecha | Cerrada | **Carmine (23 dic 2026)** |
| PU-06 | Cómo son | Tres propuestas en `/proposals/bichos.html`: a) una puerta de pie, bajita, con su marco y luz dentro; b) una trampilla en el suelo; c) una puerta de coche oxidada | a): se lee de lejos y es lo que dice el nombre del jefe. No puede tapar la casilla del carril de arriba. **Cerrada (Carmine, 23 dic 2026): la A**, la puerta de pie | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Al empezar la preparación se marcan las puertas de esa ronda: tantas y en la columna que diga el guion, en carriles distintos al azar.
- [x] Si la casilla está ocupada (planta, muro, mina o artilugio), la marca va a la primera libre a su derecha en el mismo carril. Al sembrar o arrancar en la preparación, se recalcula.
- [x] Si no queda ninguna libre en el carril, esas tropas salen por el agujero de la derecha.
- [x] Al empezar el ataque se abren. Las tropas de sus grupos salen por ellas, en el centro de la casilla, y siguen su camino como las demás.
- [x] Mientras está abierta, en su casilla no se siembra, no se monta, y no caben el muro de hielo ni los abrojos. La granada sí.
- [x] Al acabar la ronda se cierran y la casilla queda libre.
- [x] Recolocar encima hace lo de PU-05, con su test (regla 19).
- [x] Lo que espera por el tope de 60 sale después por su puerta, o por la derecha si ya se cerró.
- [x] Una partida guardada con puertas marcadas o abiertas sigue igual al cargarla: sube `SAVE_VERSION` (regla 8).
- [x] En los brotes 1 a 8 no cambia nada.

### Se ve, se oye y se cuenta

- [x] La marca se ve desde el principio de la preparación y no se confunde con la de Michelangelo ni con la casilla al rojo de Chernobyl.
- [x] Un segundo antes de la primera tropa, la puerta se abre y sale luz.
- [x] Al tocarla, su ficha dice qué es y que sembrar delante la aleja. *(Con doble clic o doble toque, como todas las fichas; abierta, dice cómo cerrarla.)*
- [x] Sonidos con alternativas (regla 10): marcarse, abrirse, salir alguien y cerrarse. *(Dos alternativas de cada uno en `/tests/sonidos.html`, para elegir de oído. El juego lleva la primera de cada uno; Carmine los escucha después del cierre.)*
- [x] El aviso de la ronda 1 lo cuenta en una frase: "Se va a abrir una puerta en el césped: mira la marca. Si siembras ahí, se abre más lejos".
- [x] En gráficos Bajo se siguen viendo la marca y la puerta.

### Calidad

- [x] La regla, en un archivo propio de `core`, pura y con test. Columnas y cantidades, en el guion.
- [x] El bot adelanta algo para empujar puertas en uno de sus estilos. *(`pushDoors`: una mina de fuego en la marca.)*
- [x] Simulación con nivel base 5, 6, 7 y 8, comparada con T-092 sin puertas. Objetivo: con nivel base 5 se llega a la ronda 8 en 9 de cada 10; la derrota tiene que llegar con el jefe. *(Llegan 24 de 24; tabla en la spec 14.)*
- [x] Textos en español e inglés (regla 6): "puerta", *door*.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Una planta más adelantada que la puerta:** la tropa sale detrás de ella y solo la paran las de más atrás. Es el riesgo de adelantarse, y está bien que exista; la marca lo avisa.
- **El Skipper que sale por una puerta** salta desde ahí: puede caer casi en el jardín. En el guion, los Skipper salen siempre por la derecha.
- **Los Lurker:** por la derecha también. Saliendo de una puerta ya estarían descubiertos.
- **El Brick por una puerta** taparía el carril a dos pasos. Por la derecha.
- **Una mina en la casilla marcada** cuenta como ocupada: la puerta se va a la derecha y la mina espera a quien salga. Buena jugada.
- **Dos puertas en el mismo carril:** no pasa en las rondas.
- **Un muro de hielo que ya estaba al abrirse la puerta:** no puede ser, solo se lanza en el ataque.

## 7. Objetivo final con ejemplos

- **Ronda 1:** marca en la columna 7 del carril 3. El jugador no hace nada: se abre ahí y salen cuatro Copycat.
- **Ronda 6, con un muro en la casilla marcada:** la marca salta de la columna 5 a la 6 en cuanto se siembra.
- **Ronda 6, con el carril lleno hasta el borde:** no hay puerta y sus tropas llegan por la derecha.
- **Error a evitar:** una puerta que se abre encima de una planta y la borra.

## 8. Cómo probarlo (QA)

1. `?brote=9&nivelbase=6`: ver la marca, no tocarla y mirar qué sale.
2. En la ronda 2, sembrar encima de una marca.
3. En el ataque, recolocar una planta sobre una puerta abierta.
4. Guardar y cargar en la preparación y en el ataque.
5. Jugar la ronda 7 en el móvil pequeño.
6. `?brote=5`: la marca de la estatua, como siempre.
