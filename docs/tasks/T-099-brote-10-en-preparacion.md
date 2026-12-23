# [Brote] Brote 10, Sasser, en preparación: las primeras calles

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-094 (el brote 9 cerrado) y T-098 (las tropas de la ciudad)
- **Bloquea a:** T-097, T-100 y T-101
- **Origen:** conversación de diseño del 23 dic 2026; diseño en `docs/specs/15-brote-10-sasser.md`

## 1. Contexto

El brote 10 entra primero en preparación, sin jefe y sin reinicios, como los anteriores. Son ocho rondas para conocer a las tropas de la ciudad.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Los brotes están en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) y sus identificadores en `OutbreakId` (`src/game/core/outbreaks.ts:23`). Con `boss: null` está en preparación y se juega con `?brote=10`.
- `recruits` dice que las tropas son reutilizadas y pide un tinte. Las de este brote son suyas: va sin él.
- El nivel de una ronda es `RoundScript.levels`; el de un grupo suelto, `RoundGroup.level`. El Brick lo necesita: va cuatro por encima de las demás.
- Las tropas ya están en el juego desde T-098 (0.33.5): `capper`, `lid` y `sprayer` en `ENEMIES`. En el catálogo esperan en "Sin brote"; al sacarlas en este guion pasan solas a él y `roster.test.ts` deja de esperarlas ahí.
- `enemyLevels.test.ts` falla si se añade una tabla nueva a `ENEMY_LEVELS`.

## 2. Objetivos

- **El brote 10 se juega entero** con `?brote=10`, sin jefe.
- **Una tropa nueva por ronda** hasta la cuarta.
- **Deja medido el suelo:** cuánto cuesta sin reinicios, para saber qué aporta T-100.

## 3. Alcance

**Incluye:** `sasser` en `OutbreakId` y en `OUTBREAKS`; su guion de 8 rondas en un archivo propio; los avisos de ronda; lo que cuenta Boxer del virus; su bloque de simulación; las docs.

**No incluye:** el escenario y la música (T-097: hasta entonces se juega en el campo); los reinicios (T-100); el jefe y abrir el brote en la ruta (T-101); las viñetas (T-102).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SS-01 | Qué no se cuenta | Quién lo hizo, su país ni a quién afectó | Aceptarla | Carmine |
| SS-02 | Las rondas | Las 8 de la spec 15, con 700 monedas al empezar | Así | Carmine |
| SS-03 | ¿Qué nivel llevan las tropas? (regla 14) | a) Del 1 al 3, y la escolta en el 4. b) Del 1 al 4, y la escolta en el 4. c) Del 1 al 2 | a): con el reinicio, el nivel base 6 gana el 92 % y el 5, el 46 %. Con b), 43 % y 0 %. c) no está simulada con el reinicio: saldrá más fácil que el brote 9 | Carmine |
| SS-04 | Quién presenta el brote | a) Ada. b) Patty. c) Boxer | a): la ciudad es metal y enchufes | Carmine |
| SS-05 | ¿Llevan tinte? | a) No: es su primera vez, van con su color. b) Sí | a) | Carmine |

## 5. Criterios de aceptación

### Rondas

- [ ] `?brote=10` abre el brote 10 con las monedas y las rondas de SS-02. En la ruta sale en preparación, detrás de Nimda.
- [ ] En el guion salen las tropas de la tabla de la spec 15, con un margen de un 10 % en las cantidades.
- [ ] En la ronda 1 solo sale la común; en la 2 llega la acorazada; en la 3, la que dispara; en la 4, el Brick.
- [ ] Los niveles son los de SS-03. El Brick lleva cuatro más que la tropa de más nivel de su ronda.
- [ ] Todo llega por la derecha y ninguna ronda acelera a las tropas.
- [ ] No sale ninguna otra tropa de los brotes 1 a 9.

### Se cuenta

- [ ] Los ocho avisos en `round.notices.sasser`. El de la ronda 1: "Bichos de ciudad. No te fíes del nivel 1: pegan como los de nivel 5 de ayer".
- [ ] `story.lore.sasser`. Propuesta: "¡Ojo, que viene Sasser! En 2004 no hacía falta abrir nada: entraba solo, contaba 60 segundos y te reiniciaba el equipo. Y al encenderlo, otra vez."

### Calidad

- [ ] Números en `balance`, PROVISIONAL (regla 2).
- [ ] Bloque de simulación con nivel base 5, 6, 7 y 8. Sin jefe ni reinicios, referencia: con nivel base 5, 9 de 10 o más.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El aviso de beta** tiene que seguir saliendo al vencer a Nimda mientras este brote no tenga jefe.
- **Rejugar los brotes 1 a 9 con el 10 vencido:** nada cambia.
- **La común en fila:** cinco a la vez por los cinco carriles, 30 en la ronda 7. Si cansa, se cambia el dibujo de las oleadas, no la cantidad.

## 7. Objetivo final con ejemplos

- **Ronda 1:** 17 comunes de nivel 1.
- **Ronda 6:** comunes, acorazadas y tiradoras de nivel 2 y 3, con dos Bricks de nivel 7.
- **Error a evitar:** un Brick de nivel 3, que caería antes que una acorazada.

## 8. Cómo probarlo (QA)

1. `?brote=10&nivelbase=6` y jugar las 8 rondas.
2. Tocar una tropa de cada tipo y leer su nivel.
3. Con un perfil que venció a Nimda, mirar la ruta: el brote 10, por llegar.
