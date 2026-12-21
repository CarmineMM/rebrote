# [Jefe] Chernobyl, el Fundidor: lento, con guardia y dejando el suelo inservible

- **Estado:** Completada (16 dic 2026, 0.28.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-078 y T-079
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 15 dic 2026; diseño en `docs/specs/11-brote-7-chernobyl.md` ("El jefe")

## 1. Contexto

El jefe del brote 7. Carmine lo quería lento y aceptó la propuesta: entra en la última ronda, muy despacio, detrás de una fila de Bricks; la casilla que pisa queda fundida, lo sembrado ahí se pierde y no se puede volver a sembrar en lo que queda de pelea. Se pierde tablero poco a poco. No está en el tablero desde la ronda 1, porque Michelangelo y Melissa ya lo hicieron.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- Los jefes son `BossKind` (`src/game/core/combat.ts:27`): seis, hasta `melissa`. Sus números van en `ENEMIES` y en `src/game/config/balance/bosses.ts`. El más lento es Michelangelo despierto: 0,06 casillas/s.
- Ninguna regla deja una casilla sin poder usarse: una casilla está vacía u ocupada por algo sembrado (`Sown`, `src/game/core/match.ts`).
- Arrancar devuelve la mitad de lo gastado (T-046) y recolocar mueve lo sembrado (`relocatePlant`, `src/game/core/powers.ts`).
- Un jefe se prepara en la ronda anterior a la suya (Boxer cuenta quién fue) y entra tras su escolta, con su grito (`shout`).
- Un jefe nuevo necesita su entrada en `BOSS_NUMBERS` y `ENRAGES` del catálogo (regla 16) y sus propuestas en `/proposals/jefes.html`.
- `combat.ts` está en su tope de tamaño: lo nuevo va en archivos propios.

Revisado al empezarla (16 dic 2026, en 0.27.0): sigue igual, con tres cambios. `combat.ts` está justo en su tope (1495 líneas), así que primero hay que sacar algo a un archivo propio para enganchar al jefe. El tope de nivel de las disparadoras ya no es 5 en este brote: sube al 10 con la investigación `level10` (T-083). La frase de Boxer ya está escrita (`story.lore.chernobyl`, T-078), y el aviso de beta sale tras el último brote que tenga jefe (`lastOutbreak()`), así que se mueve solo al poner `boss: 'chernobyl'`.

## 2. Objetivos

- **Un jefe de aguante:** lentísimo y con muchísima vida, cubierto por su guardia de Bricks.
- **Que le quite sitio al jugador:** su rastro de casillas fundidas no se recupera.
- **Que se vea venir:** la casilla siguiente brilla antes, para arrancar o recolocar.
- **Que los muros y la ballesta tengan su momento.**

## 3. Alcance

**Incluye:** sus reglas en `core` con test (caminar, fundir lo sembrado, la casilla fundida, serpentear, la guardia, enfurecerse); sus números; el guion definitivo de la ronda 8; su aspecto (tres propuestas), la escoria en el suelo, su barra, su ficha y sus bocadillos; sonidos; lo que cuenta Boxer; el catálogo; el bot y la simulación; el brote abierto en la ruta; `mecanicas/jefes.md`, `03-ruta-de-brotes.md` y la spec 11 al día.

**No incluye:** viñetas al vencerlo; casillas fundidas en otros brotes; que algo limpie la escoria.

## 4. Decisiones pendientes

Cerrado por Carmine el 15 dic 2026: lento; entra en la última ronda detrás de una fila de Bricks; la casilla que pisa queda fundida, destruye lo sembrado y no se vuelve a sembrar ahí en esa pelea.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CH-01 | El nombre | a) "Chernobyl, el Fundidor", el apodo histórico del virus, con una norma: es un fundidor (metal al rojo, escoria, fragua); nada de radiación, símbolos nucleares ni bromas sobre el accidente. b) "CIH, el Fundidor", y "Chernobyl" solo en lo que cuenta Boxer | a), con la norma. b) si Carmine prefiere no llevar ese nombre a un juego de dibujos animados | Carmine |
| CH-02 | Aspecto | Tres propuestas en `/proposals/jefes.html`: a) un escarabajo de fragua, negro, con el vientre al rojo y un crisol a la espalda; b) una babosa de metal fundido que deja el rastro ella misma; c) un bicho herrero con mandil y un cazo de colada. Ninguno es un gusano | Elegir en la galería | Carmine |
| CH-03 | Sus números | 14.000 de vida (15.400 con la fuerza de todos), 0,05 casillas/s, funde lo que tiene delante a 200 por segundo | Esos, PROVISIONAL | Carmine |
| CH-04 | ¿Cómo pierde sitio el jugador, si el jefe va por un solo carril? | a) Serpentea: cada 2 columnas se pasa al carril de al lado, y la casilla siguiente de su camino brilla al rojo 4 s antes. b) Va recto y solo funde su carril. c) Ocupa tres carriles a la vez | a): con b) casi no se pierde tablero, y c) pide rehacer cómo se mueve un enemigo | Carmine |
| CH-05 | Su guardia | Dos Bricks de nivel 8 delante de él, en su carril; si cae uno, forja otro a los 20 s; cambian de carril con él | Así, PROVISIONAL | Carmine |
| CH-06 | Enfurecido | Por debajo de la mitad de la vida: cambia de carril en cada columna y forja en 12 s | Así | Carmine |
| CH-07 | La casilla fundida | No se siembra, no se monta, no se recoloca ahí y no admite inventos ni minas; las tropas pasan por encima sin más; dura hasta acabar la partida | Así. Que nada la limpie es lo que la hace doler. **Cambiada en 0.30.17 (Carmine, 21 dic 2026):** recolocar la repara | Carmine |
| CH-08 | Sus frases y la escolta | Frases de la spec 11. Escolta: tres columnas de nivel 10 (un Copycat acorazado con dos escupidores detrás) antes de que entre | Aceptar o cambiar | Carmine |
| CH-09 | Su guardia va delante, así que lo sembrado lo toca antes un Brick que él. ¿Qué pasa entonces? (nueva, al empezar la task) | a) La fila entera se para y él lo funde con su calor por encima de su guardia; los Bricks no muerden. b) El Brick lo muerde como siempre y él espera detrás. c) La guardia pasa por encima de lo sembrado y solo él se para | a) | Carmine |

Cerradas por Carmine el 16 dic 2026 con la recomendación: CH-01 ("Chernobyl, el Fundidor", con la norma), CH-03 a CH-08 y CH-09. Con los detalles que se le propusieron:

- **CH-04:** el paso de carril es en diagonal. Cada 2 columnas, la siguiente casilla de su camino está en el carril de al lado (arriba o abajo al azar; en el borde, hacia dentro), así que funde una casilla por columna. La casilla siguiente brilla desde que se decide (unos 20 s a su paso) y más fuerte los últimos 4 s.
- **CH-09:** la fila (su guardia y él) se para cuando el primero toca algo sembrado, y él lo funde a 200 por segundo; los Bricks no muerden. La casilla que brilla es la que va a tocar el primero de la fila; la escoria queda en las casillas en las que entra él. Una mina no se funde: estalla como con cualquier enemigo.
- **La simulación:** con nivel base 1 a 5 el bot cae en las primeras rondas aun sin jefe (spec 11, simulación de T-079), así que el jefe se mide con nivel base 6, 8 y 10 y la investigación del nivel 10.

CH-02 cerrada por Carmine el 16 dic 2026, al cerrar la task: el escarabajo, la a), que ya llevaba el juego.

## 5. Criterios de aceptación

### La pelea

- [x] En la ronda 8, tras su escolta (CH-08), entra por la derecha con su guardia delante (CH-05) y su grito.
- [x] Camina a su paso (CH-03). Ante algo sembrado la fila se para y él lo funde (CH-09); al acabar, sigue.
- [x] Cada casilla en la que entra queda fundida (CH-07), con escoria a la vista. Lo que hubiera sembrado se pierde sin devolver nada.
- [x] Serpentea (CH-04): la casilla siguiente de su camino brilla al rojo antes de que llegue, también cuando va a cambiar de carril.
- [x] Arrancar o recolocar lo que hay en una casilla que brilla funciona hasta que se funde.
- [x] Su guardia va delante y cambia de carril con él; forja un Brick nuevo cuando toca. Las semillas le dan a la guardia; el virote le llega con su tercio.
- [x] Por debajo de la mitad de la vida se enfurece (CH-06), y se nota: más al rojo.
- [x] Si cruza el jardín, se pierde. Al vencerlo caen todos con él y se gana el brote.

### Se ve, se oye y se cuenta

- [x] Tres propuestas en `/proposals/jefes.html` (CH-02) y la elegida en el juego, animada. Respeta los niveles gráficos y la norma de CH-01.
- [x] La escoria se distingue del suelo de afuera y de una casilla vacía, también en el nivel gráfico Bajo y en el móvil pequeño.
- [x] Al intentar sembrar en una casilla fundida, la carta no se suelta y un aviso corto dice por qué.
- [x] Su barra, su ficha (cómo funde, que la casilla se pierde, su guardia y cómo se le responde) y sus frases en su bocadillo.
- [x] Sonidos nuevos con alternativas (regla 10): su paso, fundir, la casilla que se apaga, forjar y enfurecerse.
- [x] Boxer cuenta quién fue en la ronda 7.

### Calidad

- [x] Reglas en archivos nuevos de `core`, puras y con test; números en `balance`, PROVISIONAL.
- [x] Sube `SAVE_VERSION` (las casillas fundidas van en la partida; regla 8).
- [x] El brote 7 se abre en la ruta al vencer a Melissa (`boss: 'chernobyl'`) y el aviso de beta pasa a salir tras vencerlo a él.
- [x] Catálogo: `BOSS_NUMBERS` y `ENRAGES`.
- [x] Simulación: el bot juega el brote 7 con y sin ballestas, con nivel base 6, 8 y 10 y la investigación del nivel 10 (T-083), y con la ballesta sin mejorar y mejorada del todo (T-073). Se anota en la spec 11 cuántas casillas se pierden de media y cuánto dura la pelea. Si con nivel base 6 casi nunca se gana, se le avisa a Carmine antes de tocar nada.
- [x] El bot arranca o deja morir lo que está en una casilla que brilla, según le convenga.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: un brote y su jefe, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Un muro delante:** lo funde como lo demás, pero tarda más: los muros compran tiempo.
- **El muro de hielo:** lo bloquea y él lo funde; al entrar, esas casillas también quedan fundidas.
- **Una mina en su camino:** explota al llegar la fila, como con cualquier enemigo, antes de que la casilla se funda; no la funde (CH-09).
- **Cambio de carril en el borde:** en el carril de arriba o el de abajo solo puede ir hacia dentro.
- **Su guardia pisa antes que él las casillas de su camino:** los Bricks no funden ni muerden; solo funde él (CH-09).
- **Partida guardada en mitad de la pelea:** las casillas fundidas y la que brilla se cargan igual.
- **Riesgo de quedarse sin sitio:** si su rastro cruza toda la defensa, la pelea se vuelve imposible. Se mide; si pasa en más de 1 de cada 10 partidas del bot, cambia de carril menos veces.
- **Riesgo de pelea eterna:** tarda más de 3 minutos en cruzar. Si aburre, menos vida, no más velocidad.
- **El nombre:** ver CH-01.

## 7. Objetivo final con ejemplos

- **Entra por el carril 2** con dos Bricks delante. A la segunda columna, la casilla del carril 3 brilla al rojo: el jugador arranca la disparadora que tenía ahí (recupera la mitad) y él pasa al carril 3.
- **Una disparadora en su camino:** la funde en un par de segundos, entra y la casilla queda en escoria: "Esta ya no arranca."
- **Soltar una carta sobre escoria:** no se siembra y sale "Casilla fundida".
- **Dos ballestas en su carril:** cada virote le da entero al primer Brick y un tercio al segundo y al jefe.
- **Error a evitar:** que la casilla brille cuando él ya está entrando, sin tiempo de reaccionar.

## 8. Cómo probarlo (QA)

1. `?brote=7` y llegar a la ronda 8 (o el atajo de desarrollo del jefe).
2. Ver brillar la casilla siguiente y arrancar lo que hay.
3. Dejar que funda una casilla e intentar sembrar ahí.
4. Ponerle un muro delante y ver cuánto tarda.
5. Bajarle de la mitad de la vida y ver cómo cambia.
6. Guardar y cargar en mitad de la pelea.
7. Abrir `/catalog/jefes.html` y `/proposals/jefes.html`.
