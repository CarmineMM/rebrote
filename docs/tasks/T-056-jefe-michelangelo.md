# [Jefe] Michelangelo, la estatua, y las rondas del brote 5

- **Estado:** Completada (10 dic 2026, 0.18.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-053
- **Bloquea a:** T-057
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

El diseño está en `docs/specs/08-brote-5-michelangelo.md`. Carmine decidió el jefe el 9 dic 2026: una estatua que aparece en la ronda 1, duerme, lo resiste todo, avanza una casilla y cambia de carril en cada cambio de ronda aplastando lo que encuentra, y solo despierta al final de la última ronda.

**El original (1992).** Virus de sector de arranque que dormía todo el año y, cada 6 de marzo, el cumpleaños del pintor, sobrescribía el principio del disco duro.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- Los cuatro jefes anteriores son el modelo: barra de jefe, jefe que se prepara a la derecha, derrota si cruza el jardín, propuestas de aspecto en `/proposals/jefes.html`, catálogo en `/catalog/jefes.html`, dificultad por ronda (`roundThreat`) y simulación (`npm run sim`).
- Ninguno está en el tablero desde la ronda 1: todos se preparan en las últimas.
- Morris tiene 18 000 de vida de base (`ENEMIES.morris.hp`, `balance.ts:431`), 19 800 con la fuerza de todos (T-010). Al 30 % se retira y vuelve con un 30 % de su vida (T-051).
- Arrancar una planta devuelve la mitad de lo gastado (T-046), y el invento de recolocar la mueve de casilla (T-021).
- Las minas estallan cuando un enemigo se acerca.

## 2. Objetivos

- Un jefe que se ve venir durante todo el brote y no se puede parar: solo prepararse.
- Que obligue a defender varias zonas, porque cambia de carril.
- Una pelea final corta y tensa cerca de la salida.

## 3. Alcance

**Incluye:** la estatua (dormida y despierta) en `core` con tests, sus valores en `balance.ts`, el guion definitivo del brote, la marca de la casilla a la que salta, la frase al aplastar, propuestas de aspecto, arte y animación (mármol, grietas, despertar), sonido, barra de jefe, ficha, catálogo, la frase de Boxer sobre el virus real, simulación y spec al día.

**No incluye:** el escenario (T-054), la música (T-055), la cinemática y el comentario de Patty (T-057), la ruta (T-058).

## 4. Decisiones pendientes

Cerradas por Carmine el 10 dic 2026: todas con la recomendación, salvo MI-11 (ver su fila).

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MI-01 | ¿Dónde y cuándo aparece en la ronda 1? | "A la mitad" puede ser del césped o de la ronda | Al empezar el ataque de la ronda 1, en la columna 7 contando desde la salida y en un carril al azar. Con 5 rondas empieza la última en la columna 3 (tabla en la spec) | **Carmine (10 dic 2026): la recomendación** |
| MI-02 | ¿4 o 5 rondas? | 4 o 5 | 5: deja tres casillas de recorrido para la pelea final | **Carmine (10 dic 2026): la recomendación** |
| MI-03 | ¿Cuánto crece su vida cada vez que la recupera? | Libre | Vida base de estatua 4000; al vaciarse vuelve llena con un 8 % más por cada planta sembrada en ese momento. Y que vaciarla sirva de algo: cada vez que se vacía suelta monedas, como un enemigo al caer. Si no, disparar a la estatua es tirar balas y el aumento solo se ve en la barra | **Carmine (10 dic 2026): la recomendación** |
| MI-04 | ¿Las balas chocan con la estatua? | a) Sí: tapa su carril para lo que viene detrás. b) No: la atraviesan | a) Es lo que la hace pesar en cada ronda, y lo que obliga a defender otras zonas | **Carmine (10 dic 2026): la recomendación** |
| MI-05 | ¿60 % de qué vida de Morris? | a) De su vida entera: 10 800 (11 880 con la fuerza). b) De la que le queda tras la retirada: 3240 | a) Con 3240 dura segundos (se pensó con plantas de nivel 10; el tope sigue en 5, así que se mide con `npm run sim`) | **Carmine (10 dic 2026): la recomendación** |
| MI-06 | ¿Cuándo se ve a dónde va a saltar? | a) Toda la preparación. b) Solo unos segundos antes | a) La casilla se agrieta al empezar la preparación: da tiempo a arrancar o recolocar | **Carmine (10 dic 2026): la recomendación** |
| MI-07 | ¿Cómo cambia de carril al saltar? | a) Al vecino de arriba o de abajo, al azar. b) A cualquiera | a) Se lee y se puede preparar | **Carmine (10 dic 2026): la recomendación** |
| MI-08 | ¿Qué destruye? | Plantas, minas y muros | Todo lo sembrado en la casilla donde cae. No devuelve nada | **Carmine (10 dic 2026): la recomendación** |
| MI-09 | Despierto, ¿también cambia de carril? | Sí o no | No: camina recto. Los saltos de carril son lo suyo dormido, y Creeper ya cambia de carril en pelea | **Carmine (10 dic 2026): la recomendación** |
| MI-10 | ¿Cómo daña al caminar despierto? | a) Muerde al paso cada planta, sin pararse. b) Daño en un radio | a) Como Morris al paso | **Carmine (10 dic 2026): la recomendación** |
| MI-11 | ¿Nivel de las tropas? (regla 14) | Libre | Hasta el 10; la escolta del final, el 12 | **Carmine (10 dic 2026): nivel mínimo 4 y, de ahí, las tablas por ronda: del 4 al 6, del 4 al 7, del 4 al 8 y del 5 al 9 en las dos últimas; ninguna al azar pasa del 9. La escolta, nivel 10** |
| MI-12 | ¿Trae algo nuevo para el jugador? (el tope de nivel sigue en 5 hasta que Carmine diga el nuevo, 9 dic 2026) | Sí o no | No: lo nuevo del acto ya es el escenario y la música | **Carmine (10 dic 2026): la recomendación** |
| MI-13 | ¿Las minas estallan con la estatua? | Sí o no | No mientras duerme: si no, se come las minas sin que sirvan de nada | **Carmine (10 dic 2026): la recomendación** |
| MI-14 | ¿Qué aspecto tiene? | Propuestas | Una estatua de mármol blanco con forma de bicho, con grietas que brillan al despertar. Sin copiar ninguna escultura conocida | **Carmine (10 dic 2026), en `/proposals/jefes.html`: la A, el pedestal** |

## 5. Criterios de aceptación

### Dormido

- [x] Aparece en la ronda 1 según MI-01 y se queda quieto, dormido.
- [x] Recibe daño, y al llegar a cero recupera su vida entera con el aumento de MI-03.
- [x] Durante la preparación, la casilla a la que va a saltar se ve marcada (MI-06, MI-07).
- [x] Al empezar el ataque siguiente salta: avanza una columna y cambia de carril, destruye lo que haya en la casilla (MI-08), dice su frase y se vuelve a dormir.
- [x] Ni un muro ni un escudo lo paran.
- [x] Nunca sale del jardín dormido.
- [x] Las balas se comportan según MI-04 y las minas según MI-13.

### Despierto

- [x] Al final de la última ronda despierta, con la vida de MI-05, y su barra lo dice.
- [x] Camina despacio hacia la salida según MI-09 y MI-10.
- [x] Si cruza el jardín, se pierde la partida. Si cae, se gana el brote, queda vencido para ese jugador y se cobran las semillas.

### Historia

- [x] Boxer cuenta en una línea qué fue el Michelangelo real.
- [x] La frase al aplastar sale en los dos idiomas: "Si nunca arranca, nunca existió." / "If it never boots, it never existed."

### Calidad

- [x] Reglas en `core` con tests propios; valores en `balance.ts`.
- [x] Simulación anotada en la spec, con nivel base 1, 3 y 5: un bot que no mira dónde salta la estatua pierde más plantas; uno que arranca o recoloca, menos.
- [x] Propuestas de aspecto antes de pintar el definitivo; Michelangelo en el catálogo.
- [x] La partida guardada conserva dónde está la estatua, su vida y su estado; sin migración (ADR-0014).
- [x] Textos en español e inglés.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12; es un jefe: menor) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (10 dic 2026, 0.18.0)

- **Reglas:** `src/game/core/statue.ts` (dónde aparece, a dónde salta, lo que aplasta y cuándo despierta) y `stepCombat` (dormida no anda ni ataca, vuelve llena al vaciarse, las minas no la detectan; despierta muerde al paso), con 40 tests en `michelangelo.test.ts`. La casilla marcada va en `RoundState.landing`; la estatua, en `Enemy.statue`. `SAVE_VERSION` 17.
- **Números que no estaban decididos** (se ajustaron con `npm run sim`, en `08-brote-5-michelangelo.md`): despierta anda a 0,06 casillas por segundo y muerde 80 (con 0,1 cruzaba las tres casillas antes de que dos disparadoras de nivel 5 con fuego y hielo pudieran tumbarla); al vaciarse suelta 25 monedas; la escolta son tres Lurker acorazados y dos Minstrel de nivel 10; el guion, de menos tropas que el del brote 4, porque llegan del nivel 4.
- **Simulación:** el bot que mira la casilla marcada no pierde ninguna planta aplastada (12 el que no). Ningún bot gana el brote, ni con nivel base 5: se pierden las vidas en la ronda 5. El combate final por sí solo se gana preparando el carril con hielo y fuego. Queda para Carmine decidir si se aligera (ver "Simulación" en la spec).
- **Aspecto:** tres propuestas en `/proposals/jefes.html`; Carmine eligió la A, el pedestal, el 10 dic 2026 (`STATUE_DESIGN`); las otras se quedan como referencia.
- **Sonido:** seis efectos nuevos con sus alternativas en `/tests/sonidos.html` (grupo "Michelangelo (T-056)").
- **Brote abierto:** con su jefe, el brote 5 ya se juega al vencer a Morris (sale en la ruta como el que toca).

## 6. Casos límite y riesgos

- La casilla de destino ya tiene una tropa encima: la estatua cae igual y la tropa sigue.
- Rejugar el brote 5: misma regla, y el jugador ya sabe lo que viene.
- Pausa durante el salto o el despertar: todo se congela.
- El invento de recolocar sobre una planta que está en la casilla marcada: la salva. Es lo que se busca.
- **Riesgo de frustración:** perder la mejor planta por no ver la marca. La marca tiene que verse a 568 × 320.
- **Riesgo de ronda bloqueada:** si las balas chocan con la estatua y una ronda manda todo por su carril, puede ser imposible. Comprobarlo con la simulación.

## 7. Objetivo final con ejemplos

- **Preparación de la ronda 3:** la casilla de la columna 4, carril 2, se agrieta. Ahí hay una disparadora de 3 cañones: el jugador la arranca y recupera la mitad.
- **Empieza el ataque:** la estatua salta, cae en la casilla y dice "Si nunca arranca, nunca existió."
- **Final de la ronda 5:** se agrieta entera, despierta y camina hacia la salida desde la columna 3. Si cae antes, se gana.

## 8. Cómo probarlo (QA)

1. Jugar el brote 5 entero en desarrollo, mirando dónde salta en cada ronda.
2. Dejar a propósito una planta en la casilla marcada.
3. Vaciar la vida de la estatua y ver cómo la recupera.
4. Pausar durante un salto.
