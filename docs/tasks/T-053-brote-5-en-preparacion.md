# [Brotes] Brote 5 en preparación y tropas de Michelangelo

- **Estado:** Completada (9 dic 2026, 0.17.9)
- **Prioridad:** Alta
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-054, T-056, T-057, T-058
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

El diseño está en `docs/specs/08-brote-5-michelangelo.md`. Antes de construir el jefe, el escenario y la cinemática hace falta que el brote exista, como hicieron T-037 y T-041: un brote "en preparación" (`boss: null`, cerrado al jugador, jugable en desarrollo; ADR-0015).

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- `OUTBREAKS` (`src/game/config/balance.ts:1587`) tiene cuatro brotes. El de Morris empieza con 600 monedas, recluta tropas de brotes anteriores (`recruits: true`) y tiene sobrecarga.
- Las tropas que vuelven se pintan con el tinte del brote (`VARIANT_TINTS`, ADR-0024). Las propuestas de tinte del brote 4 se compararon en `/proposals/variantes.html` (T-041).
- El tope de nivel de las disparadoras sube a 10 en la ronda 1 del brote 5, y lo anuncia Patty (T-035; `docs/specs/03-ruta-de-brotes.md`, "Nivel de las plantas").
- Lo que cuenta Boxer de cada virus real sale solo en cuanto existe su texto (`story.lore.<brote>`, T-032).
- El aviso de beta sale tras el último brote que esté listo (`lastOutbreak`, `src/game/core/route.ts`). Un brote en preparación no cuenta.

## 2. Objetivos

- El brote 5 existe y se puede jugar en desarrollo.
- Sus tropas son las de la familia de los virus de arranque, con el color de Michelangelo.
- La ronda 1 sube el tope de nivel a 10, con el aviso de Patty.

## 3. Alcance

**Incluye:** el brote `michelangelo` en `OUTBREAKS` sin jefe, con guion provisional, saldo inicial y `recruits: true`; propuestas de tinte en `/proposals/variantes.html` y el elegido en `VARIANT_TINTS`; el tope de nivel 10 con su aviso; tests; catálogo.

**No incluye:** el jefe y el guion definitivo (T-056), el escenario (T-054), la música (T-055), la cinemática (T-057), la ruta (T-058).

## 4. Decisiones (cerradas el 9 dic 2026 con la recomendación)

| # | Pregunta | Opciones | Decisión | Decide |
|---|---|---|---|---|
| B5-01 | ¿Qué tropas vuelven? | a) Las de los virus de arranque: Copycat (los tres), Minstrel, Lurker (los tres) y Skipper. b) Todas, también los gusanos | **Cerrada: a.** Michelangelo es de esa familia, y la ruta dice que si el virus no es un gusano, sus tropas tampoco | Carmine |
| B5-02 | ¿Qué tinte? | Propuestas en la galería | **Cerrada: A, Mármol blanco** (Carmine, 9 dic 2026). Tres propuestas en `/proposals/variantes.html` (botón "Brote 5"), las tres con vetas: A, Mármol blanco; B, Piedra gris; C, Mármol rosado. Es la que más se lee como la estatua y lo contrario de Sombra, el de Morris; las otras se quedan como referencia | Carmine |
| B5-03 | ¿Saldo inicial? | 600 o más | **Cerrada: 600**, como el brote 4. Con el tope en 10, gastar en niveles ya compite con sembrar | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] El brote 5 está en la lista, cerrado al jugador y jugable en desarrollo. No aparece en la ruta como jugable y no cambia el aviso de beta.
- [x] Empieza con el saldo de B5-03 y con todo lo desbloqueado en los brotes 1 a 4.
- [x] Sus tropas salen con el tinte de Michelangelo, con su nombre y sus reglas de siempre.
- [x] En la ronda 1 el tope de nivel pasa a 10 y Patty lo anuncia.

### Calidad

- [x] Las tropas con el tinte nuevo están en el catálogo (regla 16) y en `/proposals/variantes.html`.
- [x] Los brotes 1 a 4 dan lo mismo en `npm run sim` (comparado con `main`: salida idéntica).
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Rejugar los brotes 1 a 4 con el brote 5 vencido: el tope de nivel 10 vale hacia atrás (regla 15). Comprobar que no rompe el equilibrio de los primeros brotes. **Comprobado:** no viaja hacia atrás. La norma ES-03 (`01-mecanicas.md`, "Y también hacia atrás") dice que "el tope de nivel no se trae hacia atrás: cada brote juega con el suyo", y el código lo cumple (`carriedFeatures` trae mecánicas, nunca el tope). Así que los brotes 1 a 4 siguen con su tope de 5 y su equilibrio no cambia; un test lo vigila (`michelangelo.test.ts`). Carmine lo confirmó el 9 dic 2026: las plantas siguen con tope 5 en los brotes 1 a 4.
- El tinte no puede tapar el aura de nivel ni los estados (quemado, frenado, oculto).

## Cómo quedó

- **Brote** (`michelangelo` en `OUTBREAKS`, `OutbreakId`): sin jefe, 600 monedas, `recruits: true` y `presenter: 'patty'`. Guion PROVISIONAL de 3 rondas (`MICHELANGELO_ROUNDS`) con las ocho tropas de los virus de arranque, tablas de nivel `mid`, `late` y `high` (hasta el 9: el nivel de verdad es MI-11, de T-056). La ronda 1 pone `levelCap: 10` y `presenter: 'patty'`; sus avisos de una línea en `round.notices.michelangelo`, su nombre en `outbreak.comingBoss` y lo que cuenta Boxer del virus real en `story.lore.michelangelo` (saldrá cuando el jefe se prepare, T-056).
- **Patty y el tope:** un aviso que solo sube el tope ya no dice "¡He creado algo nuevo!": quien lo presenta dice su frase del tope si la tiene (`unlock.levelCapLines`, `unlockSpeech`).
- **Música:** el brote 5 tiene su tramo, `journey`, en `MUSIC_STAGES`, con las pistas de la defensa hasta T-055.
- **Tinte** (`troopTint.ts`): cada propuesta dice para qué brote es (`recruiter`, `tintsFor`). Las de Michelangelo llevan vetas de mármol (`veins`, `marbleVein`), fijas en cada punto de la textura y medidas en unidades de arte, solo sobre lo que tiene color. Se probó en la galería con el aura de los niveles 5 y 10, el hielo y el fuego: se leen igual.
- **Galería** (`/proposals/variantes.html`): un botón por brote que recluta, el 5 delante; debajo de las fotos, una fila con Sombra para comparar.
- **Catálogo:** el brote 5 sale solo, en dos páginas, con "Reclutado por Michelangelo" en sus ocho tropas.

## 7. Objetivo final con ejemplos

- **Brote 5 en desarrollo, ronda 1:** 600 monedas, el aviso de Patty del nivel 10 y Copycat de color mármol.
- **Jugador normal en la ruta:** el brote 5 sigue sin poder jugarse.

## 8. Cómo probarlo (QA)

1. Abrir el brote 5 en desarrollo y jugar las dos primeras rondas.
2. Comparar las tropas con su original en el catálogo.
