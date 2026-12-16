# [Jefes] Chernobyl, más duro: forja antes, escupe metal fundido y se pone al rojo vivo

- **Estado:** Completada (16 dic 2026, 0.29.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-080
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 16 dic 2026, al cerrar T-080

## 1. Contexto

La simulación de T-080 decía que Chernobyl es flojo con nivel base 8 o más: muere en la columna 7, sin llegar a la defensa ni fundir casi nada (spec 11, "Simulación (T-080)"). Carmine pidió el 16 dic 2026 ponerlo más difícil y, de las ideas que se le dieron, eligió tres: "escupir metal fundido", "forjar más deprisa los bricks" y "cuando le quede un 30 % de vida, camine un 50 % más rápido".

Hoy (comprobado el 16 dic 2026, en 0.28.3):

- Forja un Brick a los 20 s y, enfurecido, a los 12 s (`CHERNOBYL.guard.forgeMs`).
- Solo funde lo que para a su fila y la casilla en la que entra (CH-07, CH-09); no hace nada a distancia.
- Anda siempre a 0,05 casillas/s, con o sin vida.

## 2. Objetivos

- Que con nivel base 8 llegue a la defensa y funda casillas, sin dejar de ser ganable.
- Que enfurecido haya algo nuevo que mirar y a lo que reaccionar: dónde va a caer la gota.
- Que el final de la pelea apriete: si se le deja vivo mucho rato, se echa encima.

## 3. Alcance

**Incluye:** las reglas (`src/game/core/smelter.ts`) y sus tests, los números (`CHERNOBYL` en `balance/bosses.ts`), la partida guardada (`SAVE_VERSION` 26), la barra del jefe, su ficha, sus frases, el dibujo de la gota y del rojo vivo, sus sonidos, el bot de la simulación y las specs.

**No incluye:** tour (los jefes no tienen; la gota brilla igual que la casilla que va a pisar, que ya se entiende), cambios en su vida o su daño.

## 4. Decisiones

| # | Pregunta | Respuesta | Decide |
|---|---|---|---|
| CH-10 | ¿Qué hace con poca vida? | Con un 30 % de vida o menos anda un 50 % más deprisa, él y su guardia, una vez y para siempre | **Carmine (16 dic 2026)** |
| CH-11 | ¿Cómo escupe metal fundido? | Solo enfurecido: a los 2 s y luego cada 9 s, una gota a una casilla de su camino 2 o 3 columnas por delante del primero de su fila, mejor donde hay algo sembrado. Brilla 3 s y luego la funde como la que pisa: lo que haya se pierde y queda escoria. Una gota cada vez, nunca en una casilla ya fundida | **Carmine (16 dic 2026)**, los números con la recomendación |
| CH-12 | ¿Cuánto antes forja? | 12 s en calma y 8 s enfurecido (eran 20 y 12) | **Carmine (16 dic 2026)**, los números con la recomendación |

## 5. Criterios de aceptación

- [x] Forja un Brick a los 12 s, y enfurecido a los 8 s.
- [x] Con un 30 % de vida o menos, su fila anda un 50 % más deprisa; lo dice una vez ("¡Al rojo vivo!") y su barra lo marca.
- [x] Enfurecido, escupe una gota cada 9 s (la primera a los 2 s) a 2 o 3 columnas por delante de su fila, mejor donde hay algo sembrado; nunca a una casilla fundida ni fuera del tablero.
- [x] La casilla de la gota brilla 3 s con su marca encima; lo de ahí se puede arrancar a tiempo. Luego se funde: lo que haya se pierde y queda escoria hasta el final.
- [x] La gota y el rojo vivo se guardan con la partida (`SAVE_VERSION` 26) y se ven igual al cargarla.
- [x] Su ficha cuenta la gota y el rojo vivo; su barra dice cuándo brilla la gota y cuánto acelera.
- [x] Sonidos (regla 10): escupir, la gota que funde y el rojo vivo.
- [x] El catálogo de jefes enseña la gota y el rojo vivo.
- [x] La simulación del brote 7, en la spec 11 ("Simulación (T-085)").

## 6. Notas

- La gota no es una mecánica nueva para el jugador: es la casilla que brilla, a distancia. Por eso no lleva tour.
- El bot de la simulación arranca lo que hay bajo la gota un segundo antes de que caiga, si le devuelve algo.
- Lo que da la simulación, en la spec 11 ("Simulación (T-085)"): con nivel base 8 ya llega a la defensa y funde el doble o el triple, y se le sigue ganando; con nivel base 6 se gana 5 de 10 sin ballestas y 2 de 10 con ellas. Si se quiere más suave, lo primero es el rojo vivo.
- La gota cae 2 o 3 columnas por delante del primero de su fila, un Brick: unas 4 o 5 casillas por delante de él.
