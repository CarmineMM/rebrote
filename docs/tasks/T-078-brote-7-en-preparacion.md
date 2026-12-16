# [Brotes] Brote 7 en preparación y tropas de Chernobyl

- **Estado:** Completada (16 dic 2026, 0.25.2)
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
| B7-01 | ¿Qué tropas vuelven? | **Cerrada (16 dic 2026): a)**, los tres Copycat y el Skipper | a): el brote estrena el Brick y ponerse a cubierto, que ya es bastante que aprender | **Carmine (16 dic 2026)** |
| B7-02 | ¿Qué tinte? | **Cerrada (16 dic 2026): A, Hierro**, elegido en `/proposals/variantes.html` (botón "Brote 7") entre A, Hierro; B, Óxido (marrón rojizo), y C, Ceniza (gris cálido). El Hierro quedó de tono medio y con planchas y remaches: gris oscuro se confundía con la Sombra de Morris | A, Hierro. Ninguna en naranja o rojo vivo, que son del quemado | **Carmine (16 dic 2026)** |
| B7-03 | ¿Cuántas rondas y con cuánto se empieza? | **Cerrada (16 dic 2026): a)**, 8 rondas y 700 monedas, como el brote 6 | a) | **Carmine (16 dic 2026)** |
| B7-04 | Nivel de las tropas (regla 14) | **Cerrada (15 dic 2026):** las reclutadas, del 5 al 9 (`high`) en todas las rondas; el Brick, por debajo: nivel 4 en las rondas 1 y 2, 5 en la 3 y la 4, 6 en la 5 y la 6, 7 en la 7; la escolta del jefe, 10, y su guardia, Bricks de nivel 8 | Cerrada | **Carmine (15 dic 2026)** |
| B7-05 | ¿Sube el tope de nivel de las plantas? | **Cerrada (15 dic 2026):** en el brote 7 sigue en 5. Subirá a 10 al final del brote 8, cuando Patty diga que ha mejorado las plantas (`03-ruta-de-brotes.md`, "Lo que viene") | Cerrada | **Carmine (15 dic 2026)** |
| B7-06 | ¿Quién presenta el brote? | **Cerrada (16 dic 2026): a)**, Ada | a): no desbloquea nada, pero la tropa nueva pide ballesta | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

### Regla

- [x] El brote 7 (`chernobyl`) está en la lista, cerrado al jugador y jugable en desarrollo (`?brote=7`). No aparece en la ruta como jugable y no cambia el aviso de beta.
- [x] Se juega afuera, con el escenario y la música del viaje.
- [x] Empieza con el saldo de B7-03 (nunca por debajo del mínimo) y con todo lo desbloqueado en los brotes 1 a 6, también la ballesta.
- [x] Guion PROVISIONAL de 8 rondas con las tropas de B7-01 y las tablas de B7-04 (las nuevas, en `ENEMY_LEVELS.tables`; no hizo falta ninguna: las tropas que vuelven usan `high`, y el nivel del Brick y de la guardia va fijo en sus grupos, con T-079 y T-080). Sin Brick y sin jefe todavía.
- [x] Sus tropas salen con el tinte de B7-02, con su nombre y sus reglas de siempre.
- [x] El tope de nivel sigue en 5 (B7-05; un test lo vigila).

### Calidad

- [x] Las tropas con el tinte nuevo están en el catálogo (regla 16) y en `/proposals/variantes.html`.
- [x] Avisos de sus rondas, su nombre por llegar y lo que cuenta Boxer del virus real (`story.lore.chernobyl`), en español e inglés.
- [x] Los brotes 1 a 6 dan lo mismo en `npm run sim` (comparado con `main`: salida idéntica; el test de Brain que falla, "sin mejoras casi no se le gana…", ya fallaba en `main`).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: no cambia nada para el jugador, parche) y línea nueva en `CHANGELOG.md`.

## Cómo quedó (16 dic 2026, 0.25.2)

- El brote `chernobyl` va el séptimo en `OUTBREAKS`, con `boss: null`, 700 monedas (`STARTING_BALANCE_FLOOR.coins`), `recruits`, presentado por Ada y su guion en `src/game/config/balance/chernobylRounds.ts`: el escupidor llega en la 3, el Skipper en la 4 y el acorazado en la 5, todo con `high`, y con menos grupos que el brote 6 para dejar sitio al Brick. Tests en `src/game/core/chernobyl.test.ts`.
- El Hierro lleva un dibujo nuevo, planchas al tresbolillo con remaches (`ironPlate`, `pattern: 'plates'` en `troopTint.ts`). Probado en la galería en Ultra: con «Hielo» el frenado se sigue leyendo, el fuego y el aura de nivel 10 también. Con el Hierro, el Copycat y el escupidor quedan casi del mismo color, como con la Miel.
- Textos: `outbreak.comingBoss.chernobyl` ("Chernobyl", hasta que CH-01 de T-080 decida el nombre), `round.notices.chernobyl` (provisionales: T-079 los rehará con el Brick) y `story.lore.chernobyl`, que no sale hasta que el jefe se prepare (T-080). La línea dice "el principio del disco", no "el disco entero", que no era cierto.
- Dos tests de antes contaban como "brotes anteriores" o "brotes con regalo de consuelo" todos los de la lista: ahora dejan fuera el 7 (`melissa.test.ts`, `seeds.test.ts`).
- La simulación no juega el brote 7: con el guion provisional no diría nada útil. Entra con T-079.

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
