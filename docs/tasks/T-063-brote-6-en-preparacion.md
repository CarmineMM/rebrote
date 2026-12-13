# [Brotes] Brote 6 en preparación y tropas de Melissa

- **Estado:** Completada (13 dic 2026, 0.19.1)
- **Prioridad:** Alta
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-064 (la ballesta se desbloquea en su ronda 1) y T-065 (el jefe)
- **Origen:** petición de Carmine del 13 dic 2026; diseño en `docs/specs/09-brote-6-melissa.md`

## 1. Contexto

Antes de la ballesta y del jefe hace falta que el brote 6 exista, como hicieron T-041 y T-053: un brote "en preparación" (`boss: null`, cerrado al jugador y jugable en desarrollo con `?brote=6`; ADR-0015). Su jefe será Melissa, la Mensajera, el sexto de la ruta (`docs/specs/03-ruta-de-brotes.md`).

Hoy (comprobado el 13 dic 2026, en 0.18.5):

- `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) tiene cinco brotes. El 4 y el 5 empiezan con 600 monedas y reclutan tropas de los anteriores (`recruits: true`). Los ids están en `OutbreakId` (`src/game/core/outbreaks.ts:22`).
- El tinte de cada brote que recluta está en `VARIANT_TINTS` (`src/game/view/troopTint.ts:131`), con sus propuestas en `TROOP_TINTS` (`tintsFor`) y la galería en `/proposals/variantes.html`, un botón por brote.
- Las tablas de nivel de los enemigos están en `ENEMY_LEVELS.tables` (`src/game/config/balance/enemies.ts`): el brote 5 usa `from4to6`, `from4to7`, `from4to8` y `high` (del 5 al 9). La regla 14 manda preguntar a Carmine el nivel de las tropas de un brote nuevo.
- Un brote añadido al final de `OUTBREAKS` es del último acto sin tocar nada más (`ACTS`, `src/game/core/acts.ts`): el brote 6 se jugará afuera, con el escenario y la música del viaje.
- El aviso de beta y la ruta solo cuentan los brotes con jefe (`readyOutbreaks` y `lastOutbreak`, `src/game/core/route.ts:81` y `:94`): un brote en preparación no cambia nada para el jugador.
- El tope de nivel de las disparadoras sigue en 5 (Carmine, 9 dic 2026, hasta que diga el nuevo máximo).

## 2. Objetivos

- El brote 6 existe y se juega en desarrollo, en el viaje.
- Sus tropas vuelven con el color de Melissa.
- Su guion provisional deja sitio para lo que traen T-064 (la ballesta en la ronda 1) y T-065 (el jefe y el envío masivo).

## 3. Alcance

**Incluye:** el brote `melissa` en `OUTBREAKS` sin jefe, con guion provisional de 8 rondas, saldo inicial de 700 (y el mínimo desde el brote 6), `recruits: true` y quien presenta; propuestas de tinte en la galería y el elegido en `VARIANT_TINTS`; las tablas de nivel que decida Carmine; los avisos de sus rondas y su nombre de jefe por llegar en `src/i18n/`; tests y catálogo.

**No incluye:** la ballesta (T-064), el jefe, el envío masivo y el guion definitivo (T-065), Ada (T-062).

## 4. Decisiones pendientes

Cerradas por Carmine el 13 dic 2026: 8 rondas, 1200 monedas al empezar y el resto con la recomendación. Al empezar la task, el mismo día, Carmine bajó el saldo a 700, que pasa a ser la regla de inicio desde este brote (B6-03).

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| B6-01 | ¿Qué tropas vuelven? | **Cerrada (13 dic 2026):** la familia del correo: Copycat (los tres), Minstrel y Skipper, sin los Lurker ni los gusanos | Cerrada | **Carmine (13 dic 2026)** |
| B6-02 | ¿Qué tinte? | **Cerrada (13 dic 2026):** A, Miel (ámbar con rayas oscuras). Se hacen las tres propuestas en `/proposals/variantes.html` (botón "Brote 6"; B, Papel de sobre; C, Tinta) para comprobar que se lee bien | Cerrada | **Carmine (13 dic 2026)** |
| B6-03 | ¿Saldo inicial? | **Cerrada (13 dic 2026), cambiada al empezar la task:** 700, cien más que los brotes 4 y 5, sin explicarlo en la historia. Es la regla de inicio desde este brote: desde el brote 6, ningún brote empieza con menos de 700 (`STARTING_BALANCE_FLOOR`). Primero fueron 1200, el doble | Cerrada | **Carmine (13 dic 2026)** |
| B6-04 | Nivel de las tropas (regla 14) | **Cerrada (13 dic 2026), ajustada a las 8 rondas:** rondas 1 y 2, del 4 al 7; rondas 3 y 4, del 4 al 8; rondas 5 a 8, del 5 al 9 (`high`); el envío masivo, 6, 6, 7, 7, 8, 8, 9 y 10 (el 10 de la final, decidido); la escolta, 10 | Cerrada | **Carmine (13 dic 2026)** |
| B6-05 | ¿Sube el tope de nivel de las plantas? | **Cerrada (13 dic 2026):** sigue en 5 en esta task; se decide con la simulación de T-065 | Cerrada | **Carmine (13 dic 2026)** |
| B6-06 | ¿Cuántas rondas? | **Cerrada (13 dic 2026):** 8 (primero 9; Carmine lo bajó el mismo día) | Cerrada | **Carmine (13 dic 2026)** |

## 5. Criterios de aceptación

### Regla

- [x] El brote 6 (`melissa`) está en la lista, cerrado al jugador y jugable en desarrollo (`?brote=6`). No aparece en la ruta como jugable y no cambia el aviso de beta.
- [x] Se juega afuera: el escenario y la música de ronda del viaje.
- [x] Empieza con 700 monedas (B6-03) y con todo lo desbloqueado en los brotes 1 a 5.
- [x] Un test vigila que ningún brote desde el 6 empieza con menos de 700 (el número, en `balance`, no repetido a mano): `STARTING_BALANCE_FLOOR` en `src/game/config/balance/outbreaks.ts` y `belowStartingFloor` en `src/game/core/outbreaks.ts`, con su test en `melissa.test.ts`.
- [x] Guion PROVISIONAL de 8 rondas (B6-06) con las tropas de B6-01 y las tablas de B6-04 (las tablas nuevas, en `ENEMY_LEVELS.tables`, nunca a mano en el guion). Sin jefe y sin envío masivo todavía. No hizo falta ninguna tabla nueva: `from4to7`, `from4to8` y `high` ya estaban (las del brote 5); el envío masivo y la escolta, con su nivel fijo, llegan en T-065.
- [x] Sus tropas salen con el tinte de B6-02, con su nombre y sus reglas de siempre.
- [x] El tope de nivel es el de B6-05 (un test lo vigila).
- [x] `presenter` del brote: Ada (IN-04 de T-062). Si T-062 aún no está hecha, Patty hasta entonces.

### Calidad

- [x] Las tropas con el tinte nuevo están en el catálogo (regla 16) y en `/proposals/variantes.html`.
- [x] Avisos de sus rondas en `round.notices.melissa`, su nombre por llegar en `outbreak.comingBoss` y lo que cuenta Boxer del virus real en `story.lore.melissa`, en español e inglés (saldrá cuando el jefe se prepare, en T-065).
- [x] Los brotes 1 a 5 dan lo mismo en `npm run sim` (salida idéntica a la de `main`).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: un brote en preparación no cambia nada para el jugador, parche, como T-053) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El tinte sobre el aura de nivel y los estados:** el ámbar no puede confundirse con el quemado (naranja) ni tapar el frenado y el oculto. Se prueba en la galería con el aura de los niveles 5 y 10, el hielo y el fuego, como en T-053.
- **Copias de un Copycat con tinte:** la heredan (ya pasa en los brotes 4 y 5).
- **Un brote sin jefe que llega a su última ronda en desarrollo:** tiene que acabar igual que el brote 5 cuando estaba en preparación (T-053). Se comprueba jugándola.

## 7. Objetivo final con ejemplos

- **Brote 6 en desarrollo, ronda 1:** 700 monedas, tope de nivel 5, afuera y Copycat de color miel.
- **Un brote 7 de prueba con 600 monedas:** el test del mínimo falla.
- **Jugador normal en la ruta:** el brote 6 sigue "por llegar" y, tras Michelangelo, sigue saliendo el aviso de beta.
- **Error a evitar:** que el brote 6 cuente como último y el aviso de beta deje de salir tras vencer a Michelangelo.

## 8. Cómo probarlo (QA)

1. Abrir el brote 6 en desarrollo (`?brote=6`) y jugar las dos primeras rondas: escenario de afuera, música del viaje y tropas de color miel.
2. Con un perfil que haya vencido a Michelangelo, mirar la ruta: el brote 6 sigue por llegar.
3. Comparar las tropas con su original en el catálogo.

## 9. Cómo quedó (13 dic 2026, 0.19.1)

- **Saldo:** 700 monedas (Carmine lo bajó de 1200 al empezar la task). El mínimo va en `STARTING_BALANCE_FLOOR` (desde `melissa`, 700) y `belowStartingFloor` da los brotes que no lo cumplen; los brotes 1 a 5 no cuentan.
- **Guion provisional** en `src/game/config/balance/melissaRounds.ts`: 8 rondas de la familia del correo, que llegan como dice la tabla de la spec (el Minstrel en la 2, el escupidor en la 3, el Skipper en la 4 y el acorazado en la 5). Sin nivel fijo ni `haste` en ningún grupo: el envío masivo y la escolta son de T-065. La ronda 8 acaba como las demás y el brote se gana (test).
- **Tinte Miel** (`honey`) con rayas de abeja: los tintes pueden llevar ahora `veins.pattern: 'stripes'` (`beeStripe`, bandas horizontales en unidades de arte). Las otras dos propuestas, Papel de sobre (`envelope`) y Tinta (`ink`), están en la galería con su riesgo escrito: la primera se confunde con el Mármol blanco y la segunda, con la Sombra. Comprobado en la galería con los niveles 5 y 10 y el fuego, y en `?brote=6`: escenario de afuera, 700 monedas, "Ronda 1 de 8" y Copycat de color miel.
- **Quien presenta:** Ada (`presenter: 'ada'`). Como el guion aún no desbloquea nada, el aviso que la usará es el de la ballesta (T-064).
- **Simulación:** los brotes 1 a 5 dan la misma salida que `main`.

