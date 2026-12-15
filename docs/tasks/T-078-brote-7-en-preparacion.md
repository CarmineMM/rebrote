# [Brotes] Brote 7 en preparación y tropas de Chernobyl

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-079 (el Brick sale en su guion) y T-080 (el jefe)
- **Origen:** conversación de diseño del 15 dic 2026; diseño en `docs/specs/11-brote-7-chernobyl.md`

## 1. Contexto

Como con los brotes 5 y 6 (T-053 y T-063), primero el brote existe "en preparación": cerrado al jugador y jugable en desarrollo. Su jefe será Chernobyl, el Fundidor, el séptimo de la ruta (`docs/specs/03-ruta-de-brotes.md`).

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) tiene seis brotes; el último, `melissa`, empieza con el saldo mínimo (`STARTING_BALANCE_FLOOR`, 700 monedas desde el brote 6), recluta tropas de los anteriores (`recruits: true`) y lo presenta Ada.
- Un brote en preparación lleva `boss: null`: no cuenta para la ruta ni para el aviso de beta (`readyOutbreaks` y `lastOutbreak`, `src/game/core/route.ts`).
- El tinte de cada brote que recluta está en `VARIANT_TINTS` (`src/game/view/troopTint.ts`), con sus propuestas en `/proposals/variantes.html`.
- Las tablas de nivel de las tropas están en `ENEMY_LEVELS.tables` (`src/game/config/balance/enemies.ts`): el brote 6 usa `from4to7`, `from4to8` y `high` (del 5 al 9). La regla 14 manda preguntar a Carmine el nivel de las tropas de un brote nuevo.
- Un brote añadido al final es del último acto, el viaje (`ACTS`, `src/game/core/acts.ts`): se juega afuera.
- El tope de nivel de las disparadoras sigue en 5.

## 2. Objetivos

- El brote 7 existe y se juega en desarrollo (`?brote=7`), en el viaje.
- Sus tropas reclutadas vuelven con el color de Chernobyl.
- Su guion provisional deja sitio para el Brick (T-079) y el jefe (T-080).

## 3. Alcance

**Incluye:** el brote `chernobyl` en `OUTBREAKS` sin jefe, con guion provisional de 8 rondas, saldo, `recruits` y quien presenta; propuestas de tinte y el elegido; las tablas de nivel que decida Carmine; avisos de sus rondas y textos; tests y catálogo.

**No incluye:** el Brick (T-079), el jefe (T-080), nada nuevo que sembrar.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| B7-01 | ¿Qué tropas vuelven? | a) Los tres Copycat y el Skipper; b) también el Minstrel; c) también los Lurker | a): el brote estrena el Brick y ponerse a cubierto, que ya es bastante que aprender | Carmine |
| B7-02 | ¿Qué tinte? | Tres propuestas en `/proposals/variantes.html` (botón "Brote 7"): A, Hierro (gris oscuro azulado); B, Óxido (marrón rojizo); C, Ceniza (gris claro) | A, Hierro. Ninguna en naranja o rojo vivo, que son del quemado | Carmine |
| B7-03 | ¿Cuántas rondas y con cuánto se empieza? | a) 8 rondas y 700 monedas, como el brote 6; b) otro número | a) | Carmine |
| B7-04 | Nivel de las tropas (regla 14) | Propuesta: las reclutadas, del 5 al 9 (`high`) en todas las rondas; el Brick, por debajo: nivel 4 en las rondas 1 y 2, 5 en la 3 y la 4, 6 en la 5 y la 6, 7 en la 7; la escolta del jefe, 10, y su guardia, Bricks de nivel 8 | La propuesta. El Brick tiene 1000 de vida de base y las semillas le hacen la mitad: con el nivel de las demás sería un muro | Carmine |
| B7-05 | ¿Sube el tope de nivel de las plantas? | a) Sigue en 5 y se decide con la simulación de T-080; b) sube a 7 en este brote; c) sube a 10 | a) en esta task. Carmine ya dijo que llegará a 10 más adelante: este brote, con el Brick y la ballesta mejorada, dirá cuándo | Carmine |
| B7-06 | ¿Quién presenta el brote? | a) Ada; b) Patty | a): no desbloquea nada, pero la tropa nueva pide ballesta | Carmine |

## 5. Criterios de aceptación

### Regla

- [ ] El brote 7 (`chernobyl`) está en la lista, cerrado al jugador y jugable en desarrollo (`?brote=7`). No aparece en la ruta como jugable y no cambia el aviso de beta.
- [ ] Se juega afuera, con el escenario y la música del viaje.
- [ ] Empieza con el saldo de B7-03 (nunca por debajo del mínimo) y con todo lo desbloqueado en los brotes 1 a 6, también la ballesta.
- [ ] Guion PROVISIONAL de 8 rondas con las tropas de B7-01 y las tablas de B7-04 (las nuevas, en `ENEMY_LEVELS.tables`). Sin Brick y sin jefe todavía.
- [ ] Sus tropas salen con el tinte de B7-02, con su nombre y sus reglas de siempre.
- [ ] El tope de nivel es el de B7-05 (un test lo vigila).

### Calidad

- [ ] Las tropas con el tinte nuevo están en el catálogo (regla 16) y en `/proposals/variantes.html`.
- [ ] Avisos de sus rondas, su nombre por llegar y lo que cuenta Boxer del virus real (`story.lore.chernobyl`), en español e inglés.
- [ ] Los brotes 1 a 6 dan lo mismo en `npm run sim`.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: no cambia nada para el jugador, parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El tinte sobre el aura de nivel y los estados:** el gris oscuro no puede tapar el frenado ni el oculto, ni confundirse con el mármol del brote 5. Se prueba en la galería.
- **El aviso de beta:** tiene que seguir saliendo al vencer a Melissa mientras el brote 7 no tenga jefe.

## 7. Objetivo final con ejemplos

- **Brote 7 en desarrollo, ronda 1:** 700 monedas, tope de nivel 5, afuera, la ballesta en la bandeja y Copycat de color hierro.
- **Jugador normal:** el brote 7 sigue "por llegar".
- **Error a evitar:** que el brote 7 cuente como último y deje de salir el aviso de beta tras Melissa.

## 8. Cómo probarlo (QA)

1. Abrir `?brote=7` y jugar dos rondas.
2. Con un perfil que venció a Melissa, mirar la ruta: el brote 7 sigue por llegar.
3. Comparar las tropas con su original en el catálogo.
