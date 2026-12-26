# [Tropas] Spotter: la que dispara de lejos y su línea de luz

- **Estado:** Completada (26 dic 2026, 0.37.2)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-109 y T-110
- **Origen:** conversación de diseño del 26 dic 2026; diseño en `docs/specs/16-brote-11-blaster.md`

## 1. Contexto

La cuarta tropa de la ciudad quedó dibujada en T-091 y fuera del juego en T-098, a la espera del brote 11. Es la que enseña la regla de ese brote: si ves la línea de luz, pon un escudo delante.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Su arte está hecho: la mantis farola, `lampMantis` en `src/game/view/cityTroops/spotterArt.ts`, elegida en `CITY_TROOPS` (`src/game/view/cityTroops/catalog.ts`). No está en `ENEMIES`.
- Las que disparan usan `attack: 'spit'`: se paran a su distancia de lo primero sembrado (`rangedColumn`, `src/game/core/combat.ts:1222`) y su disparo da a lo primero que encuentra (`firstSownInPath`, `src/game/core/lanePath.ts:55`).
- Lo que cruza por encima de las plantas hasta el primer escudo ya existe: son los versos (`waveReach`, `lanePath.ts:27`; `isShield`, línea 14).
- `combat.ts` mide 1363 líneas y su tope es 1371 (`src/architecture/sizes.ts`): la regla nueva va en su archivo.
- Una tropa que no está en ningún guion sale en el catálogo, en "Sin brote" (`waitingTroops`, `src/dev/catalog/roster.ts:126`).

## 2. Objetivos

- **Que el aviso baste para responder:** dos segundos de línea de luz.
- **Que se distinga de Sprayer:** Sprayer moja lo que tiene delante; Spotter elige.
- **Dejar hecha la regla del disparo** que después usa Blaster.

## 3. Alcance

**Incluye:** Spotter en `ENEMIES`, con sus números; apuntar y disparar, en su archivo de `core` con test; la línea de luz; su vista, su sonido, su nombre y su ficha; el catálogo; el bot; las docs (`mecanicas/enemigos.md`).

**No incluye:** dormir plantas (T-110); el guion del brote 11 (T-109).

## 4. Decisiones pendientes

Cerrado por Carmine: aspecto y nombre (TC-05 y TC-06, 23 dic 2026), y SP-01 a SP-03, las tres con la recomendación (26 dic 2026).

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SP-01 | ¿A quién apunta? | a) A la planta que más vale de su carril, por encima de las demás. b) A lo primero que tiene delante, como Sprayer | a): con b) sería un Sprayer con más alcance, y no enseñaría nada de Blaster | Carmine |
| SP-02 | Sus números en el nivel 1 | 620 de vida, 130 de daño por disparo, 0,25 casillas/s, 25 monedas. Se para a 5,6 casillas de lo primero sembrado, apunta 2 s y dispara cada 5,5 s | Así, PROVISIONAL. Es la perilla más delicada: con 240 de daño, el nivel base 6 no ganaba ninguna partida | Carmine |
| SP-03 | ¿Suena distinto? | a) Sonido propio al apuntar y al disparar. b) El de Sprayer | a): el de apuntar es medio aviso | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] En cuanto pisa el césped y tiene algo sembrado a su distancia, se para. Con un muro en la columna 5, eso es casi en el borde derecho.
- [x] Apunta a la planta de su carril que más daño hace por segundo, con su nivel, sus cañones y sus mejoras. Cuentan las disparadoras y las ballestas (y el Tirachinas, cuando llegue). Si empatan, a la más adelantada.
- [x] Si en su carril no hay nada que dispare, apunta a lo primero sembrado.
- [x] A los 2 s dispara a la casilla, no a la planta. Si ya no hay nada, falla.
- [x] El disparo pasa por encima de lo que haya en medio. Lo para el primer escudo: un muro, un bloque del muro de hielo o una disparadora con escudo, que se lleva el daño.
- [x] El hielo le alarga lo que tarda en apuntar, como a las demás sus ataques.
- [x] Se pone a cubierto detrás de un Brick, como las demás.
- [x] Sube de nivel con la misma curva que todas.
- [x] Todo lo que ya existe le hace efecto: fuego, hielo, minas, granada, muro de hielo, rueda, abrojos y ballesta.

### Se ve y se oye

- [x] Mientras apunta, una línea fina de luz va de su farola a la casilla, con una mirilla en el suelo. Sin parpadeo.
- [x] Se entiende sin color: por la línea, la mirilla y un sonido que sube.
- [x] Si un escudo la tapa, la línea acaba en él: se ve antes de que dispare que ya no llega.
- [x] Con cinco apuntando a la vez se sigue viendo el tablero.
- [x] Su ficha dice qué hace, sus números y "Un muro delante lo para".
- [x] Sale en el catálogo, en "Sin brote" hasta T-109 (regla 16).

### Calidad

- [x] Números en `balance`, PROVISIONAL (regla 2).
- [x] La regla del disparo (elegir blanco y quién lo para) sirve tal cual para Blaster.
- [x] Apuntando a mitad, al guardar y cargar sigue donde estaba; `SAVE_VERSION` sube si hace falta (regla 8).
- [x] El bot la trata como a las que disparan (`RANGED`, `src/game/sim/bot.ts`).
- [x] Textos en español e inglés (regla 6). Sonidos con alternativas (regla 10).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **La planta apuntada se fusiona hacia otra casilla:** la suya queda vacía y el disparo falla. Es una respuesta buena, no un fallo.
- **Se siembra un muro cuando ya apunta:** lo para.
- **El blanco es una mina:** la destruye y no explota, como con un escupitajo.
- **Spotter cae mientras apunta:** la línea desaparece y no hay disparo.
- **La estatua de Michelangelo o el escudo de Melissa en medio:** no son escudos del jugador; el disparo pasa.

## 7. Objetivo final con ejemplos

- **Carril con una disparadora de nivel 6 en la columna 1 y otra de nivel 1 en la 3:** apunta a la de nivel 6. El disparo pasa por encima de la otra.
- **El mismo carril con un muro en la 5:** el muro pierde 143 (130 con la fuerza de todos) y las dos plantas, nada.
- **Error a evitar:** que la línea siga a la planta al recolocarla. Apunta a una casilla.

## 8. Cómo probarlo (QA)

1. En `/catalog/tropas.html`, en "Sin brote", ver a Spotter andar, apuntar, disparar, recibir un golpe y caer.
2. Con T-109, jugar la ronda 2 de `?brote=11`: poner un muro cuando sale la línea y ver que acaba en él.
3. Repetir en gris (sin color en la pantalla) y en 568 × 320.

## 9. Cómo quedó

- La regla está en `src/game/core/snipe.ts`: `firePower` y `snipeEnd` sirven tal cual para Blaster; `snipeTarget` mira un carril, y Blaster mirará los cinco con la misma cuenta.
- El disparo es instantáneo: es luz, así que no hay proyectil en la partida guardada.
- El paso 2 del QA (la ronda 2 de `?brote=11`) queda para T-109. Aquí se probó con partidas puestas a mano: cinco apuntando a la vez en Bajo y en Ultra, un muro sembrado a mitad de apuntar, un fallo, guardar y cargar, en gris y en 568 × 320.
- Los sonidos los eligió Carmine de oído el 26 dic 2026 (0.37.3): `spotterAim` y `spotterShot` pasan a su primera alternativa; `spotterHit` y `spotterFall` se quedan como estaban.
