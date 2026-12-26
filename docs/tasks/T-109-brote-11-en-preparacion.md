# [Brote] Brote 11, Blaster, en preparación: sus ocho rondas

- **Estado:** Completada (26 dic 2026, 0.37.5)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-108
- **Bloquea a:** T-110 y T-114
- **Origen:** conversación de diseño del 26 dic 2026; diseño en `docs/specs/16-brote-11-blaster.md`

## 1. Contexto

Como los anteriores, el brote entra primero en preparación, sin jefe. Deja medido el suelo: cuánto cuesta antes de que Blaster dispare.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Los brotes están en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) y sus nombres en `OutbreakId` (`src/game/core/outbreaks.ts:25`). Con `boss: null` está en preparación y se juega con `?brote=11`.
- El guion del 10 está en su archivo, `src/game/config/balance/sasserRounds.ts`, y ahí el Brick ya sale solo cuatro niveles por encima. Sirve de patrón.
- El escenario, la música y el tramo de la ruta van por actos (`ACTS`, `src/game/core/acts.ts`): el de la ciudad empieza en Sasser y vale también para este.
- El aviso de beta sale tras el último brote jugable (`src/ui/beta/betaNotice.ts`): mientras el 11 no tenga jefe, sigue siendo Sasser.

## 2. Objetivos

- **El brote 11 se juega entero** con `?brote=11`, sin jefe.
- **Una sola tropa nueva,** en la ronda 2.
- **Deja medido el suelo** para saber qué aporta T-110.

## 3. Alcance

**Incluye:** `blaster` en `OutbreakId` y en `OUTBREAKS`; su guion en un archivo propio; los avisos de ronda; lo que cuenta Boxer del virus; su simulación; las docs.

**No incluye:** el jefe, sus disparos de las rondas 6 y 7 y abrir el brote en la ruta (T-110); los comentarios (T-114).

## 4. Decisiones pendientes

Cerradas por Carmine el 26 dic 2026, todas con la recomendación.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| BL-01 | Qué no se cuenta | Quién lo hizo, su país, a qué empresa apuntaba ni a quién afectó | Aceptarla | Carmine |
| BL-02 | ¿Qué nivel llevan las tropas? (regla 14) | **Cerrada (26 dic 2026):** del 1 al 5, y el 5 solo en la escolta final | Cerrada | **Carmine (26 dic 2026)** |
| BL-03 | Las rondas | Las 8 de la tabla de la spec 16, con 700 monedas al empezar | Así, PROVISIONAL | Carmine |
| BL-04 | ¿Quién presenta el brote? | a) Ada, como el 10. b) Patty | a) | Carmine |

## 5. Criterios de aceptación

### Rondas

- [x] `?brote=11` abre el brote con las monedas y las rondas de BL-03. En la ruta sale en preparación, detrás de Sasser.
- [x] Salen las tropas de la tabla de la spec 16, con un margen de un 10 % en las cantidades.
- [x] Spotter sale por primera vez en la ronda 2, uno solo y por el centro.
- [x] En la ronda 4, un Spotter llega a cubierto detrás de un Brick.
- [x] Ninguna tropa pasa del nivel 4 en las rondas 1 a 7, salvo el Brick, que va cuatro por encima de la de más nivel de su ronda.
- [x] En la ronda 8, la escolta (5 Capper, 3 Lid y 2 Spotter) lleva el nivel 5. Es el único sitio donde sale.
- [x] No salen tropas de los brotes 1 a 9, salvo el Brick.

### Se cuenta

- [x] Los ocho avisos en `round.notices.blaster`. Propuestas: ronda 1, "Las calles de arriba. Se oye algo en las azoteas"; ronda 2, "Esa línea de luz es un aviso. Pon un muro delante"; ronda 4, "Uno se esconde detrás del Brick. Y desde ahí llega".
- [x] `story.lore.blaster`, en la ronda 5. Propuesta: "¡Cuidado, que viene Blaster! En 2003 entraba solo y te avisaba: el equipo se apaga en un minuto. Y todos tenían la misma orden: disparar contra el sitio que repartía el arreglo. Siempre a lo que más vale."
- [x] Nada dice qué nivel de las disparadoras hace falta ni lo exige para entrar: ni los avisos, ni la ruta, ni el Invernadero (Carmine, 26 dic 2026; "Nada recomendado", `guias/idiomas.md`).
- [x] Sin jergas y, Boxer, en español neutro (`guias/idiomas.md`).

### Calidad

- [x] Números en `balance`, PROVISIONAL (regla 2).
- [x] Simulación con nivel base 5, 6, 7 y 8, 24 partidas o más por caso. Referencia, sin jefe: con el 7, pasan todas la ronda 7; con el 6, unas 7 de cada 10; con el 5, casi ninguna.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El salto entre el nivel base 5 y el 6.** Con el 5 se gana a Sasser (16 de 24) y aquí el bot no pasa de la 7. Si Carmine lo quiere más suave, lo primero es quitar un Brick de la ronda 7; lo segundo, dejar la 6 en el nivel 3.
- **El aviso de beta** tiene que seguir saliendo al vencer a Sasser mientras este brote no tenga jefe.
- **Rejugar los brotes 1 a 10:** nada cambia.

## 7. Objetivo final con ejemplos

- **Ronda 1:** 17 Capper, 3 Lid y 3 Sprayer, todos de nivel 1.
- **Ronda 7:** tropas de nivel 3 y 4 y dos Bricks de nivel 8.
- **Error a evitar:** un Capper de nivel 5 en la ronda 7. El 5 es de la escolta.

## 8. Cómo probarlo (QA)

1. Jugar `?brote=11&nivelbase=7` entero.
2. Repetir con `nivelbase=6` y anotar en qué ronda se pone difícil.
3. En `/catalog/tropas.html`, ver que Spotter pasó de "Sin brote" al brote 11.

## 9. Qué se hizo y qué queda

- **El guion** (`blasterRounds.ts`): las 8 rondas de la spec, con sus cantidades exactas. Lo común con Sasser (cómo se escribe una ronda y el nivel del Brick) pasó a `cityRounds.ts`; el guion del 10 no cambia.
- **La ronda 7 saca los dos Bricks por el centro, uno tras otro,** cada uno con su Spotter detrás. A la vez y por los carriles 2 y 4, con nivel base 6 solo la pasaban 29 de 60. Las otras formas que se probaron, en la spec 16.
- **Simulación** (`blaster.sim.ts`, 60 partidas por caso): pasan la ronda 7 ninguna con nivel base 5, 48 con el 6 y todas con el 7 y el 8. Con el 6 sale algo más fácil que la referencia (8 de cada 10, y eran 7): faltan los disparos de Blaster de T-110.
- **La ronda 8 es solo la escolta,** diez tropas: sin jefe no hay refuerzos.
- **Visto** en el juego sin GPU: la ronda 1 con su aviso y sus 700 monedas; la 2 y la viñeta de Boxer a 568 × 320; la 4, con el Spotter a cubierto detrás del Brick; la ruta con Sasser vencido, donde el 11 sale "Próximamente"; y el catálogo, con su página "Brote 11".
- **Queda para el QA de Carmine:** jugar las 8 rondas seguidas con nivel base 7 y con 6.
- **Para T-110:** los disparos de las rondas 6 y 7, Blaster y sus refuerzos en la 8 (la tabla de niveles de esa ronda, 3 y 4, ya está puesta para ellos), los avisos de la 6, la 7 y la 8, su grito al mandar a la escolta y quitar a Blaster de `outbreak.comingBoss`.
