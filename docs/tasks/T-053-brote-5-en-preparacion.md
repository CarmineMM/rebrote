# [Brotes] Brote 5 en preparación y tropas de Michelangelo

- **Estado:** Pendiente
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

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| B5-01 | ¿Qué tropas vuelven? | a) Las de los virus de arranque: Copycat (los tres), Minstrel, Lurker (los tres) y Skipper. b) Todas, también los gusanos | a) Michelangelo es de esa familia, y la ruta dice que si el virus no es un gusano, sus tropas tampoco | Carmine |
| B5-02 | ¿Qué tinte? | Propuestas en la galería | Tres propuestas que se lean como "mármol": blanco veteado, gris piedra, mármol rosado. Que no se confundan con el tinte de Morris | Carmine |
| B5-03 | ¿Saldo inicial? | 600 o más | 600, como el brote 4. Con el tope en 10, gastar en niveles ya compite con sembrar | Carmine |

## 5. Criterios de aceptación

### Regla

- [ ] El brote 5 está en la lista, cerrado al jugador y jugable en desarrollo. No aparece en la ruta como jugable y no cambia el aviso de beta.
- [ ] Empieza con el saldo de B5-03 y con todo lo desbloqueado en los brotes 1 a 4.
- [ ] Sus tropas salen con el tinte de Michelangelo, con su nombre y sus reglas de siempre.
- [ ] En la ronda 1 el tope de nivel pasa a 10 y Patty lo anuncia.

### Calidad

- [ ] Las tropas con el tinte nuevo están en el catálogo (regla 16) y en `/proposals/variantes.html`.
- [ ] Los brotes 1 a 4 dan lo mismo en `npm run sim`.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- Rejugar los brotes 1 a 4 con el brote 5 vencido: el tope de nivel 10 vale hacia atrás (regla 15). Comprobar que no rompe el equilibrio de los primeros brotes.
- El tinte no puede tapar el aura de nivel ni los estados (quemado, frenado, oculto).

## 7. Objetivo final con ejemplos

- **Brote 5 en desarrollo, ronda 1:** 600 monedas, el aviso de Patty del nivel 10 y Copycat de color mármol.
- **Jugador normal en la ruta:** el brote 5 sigue sin poder jugarse.

## 8. Cómo probarlo (QA)

1. Abrir el brote 5 en desarrollo y jugar las dos primeras rondas.
2. Comparar las tropas con su original en el catálogo.
