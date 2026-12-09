# [Semillas] Morris, el jefe que da más semillas

- **Estado:** Completada (9 dic 2026, 0.17.8)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-020, T-042
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 9 dic 2026

## 1. Contexto

Carmine quiere que Morris, el jefe del brote 4, sea un jefe para farmear semillas, al menos mientras el jugador tiene los niveles bajos: que vencerlo dé un premio especial la primera vez y también cada vez que se repite.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- Cada recompensa (ronda superada y jefe) da un azar entre el 75 y el 100 % de su tope la primera vez y entre el 15 y el 25 % en un brote ya vencido (`SEEDS.firstPercent` y `SEEDS.replayPercent`, `src/game/config/balance.ts:100`).
- Los topes del brote 4 son 57 por ronda y 575 el jefe (`seedCaps`, `src/game/core/seeds.ts`), y tiene 8 rondas que pagan más la del jefe.
- Con 3 vidas, vencer a Morris da unas 1170 semillas la primera vez y unas 270 al repetir.
- Lo cobrado se calcula al acabar en `seedPayout` y la victoria lo enseña por líneas en `SeedsEarned` (`src/ui/SeedsEarned.tsx`).

## 2. Objetivos

- Vencer a Morris por primera vez da un 45 % más del tope de cada recompensa.
- Volver a vencerlo da un 50 % más del tope de cada recompensa: repetirlo compensa.
- El jugador lo ve en la victoria, en su propia línea.

## 3. Alcance

**Incluye:** el premio en `OUTBREAKS` (`victoryBonus`) y su regla en `seeds.ts` con tests, la línea en la victoria en los dos idiomas y la spec de las semillas y la del brote 4.

**No incluye:** cambiar el azar de los demás brotes, el premio al perder ni la tienda.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| PM-01 | ¿Sobre qué va el 45 % y el 50 %? | **Cerrada (9 dic 2026):** a) puntos que se suman al azar de cada recompensa (rondas y jefe): la primera vez, del 120 al 145 % del tope; al repetir, del 65 al 75 %. b) un % más de todo lo cobrado; c) un % más solo de lo del jefe | Cerrada | Carmine |
| PM-02 | ¿Se ve aparte en la victoria? | **Cerrada (9 dic 2026):** a) sí, en su propia línea con el porcentaje; b) mezclado en las cifras de rondas y jefe | Cerrada | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Al vencer a Morris por primera vez, cada ronda superada y el jefe dan además el 45 % de su tope; al repetirlo, el 50 %.
- [x] Solo al ganar: al perder contra Morris se cobra lo de siempre (el 25 % de las rondas).
- [x] Las vidas que quedan suben también el premio (un 10 % cada una de lo ganado, premio incluido).
- [x] Los demás brotes no cambian.
- [x] La victoria enseña "Premio especial del jefe (+45 %)" o "(+50 %)" con lo que suma, en los dos idiomas.

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Partida guardada:** lo cobrado (`SeedPayout`) no se guarda nunca (una partida guardada siempre está sin cobrar), así que la forma guardada no cambia y `SAVE_VERSION` se queda igual.
- **Repetir da más que perder a propósito:** sigue siendo verdad, y con el premio aún más.
- **Repetir Morris da casi tanto como ganar el brote 1 por primera vez (de 920 a 1235):** es lo que se busca. Si la tienda se vacía demasiado rápido, se baja `victoryBonus.replay`.

## Cómo quedó (9 dic 2026)

- La regla está en `victoryBonusPercent` y `victoryBonusSeeds` (`src/game/core/seeds.ts`), con tests en `seeds.test.ts`; lo cobrado (`SeedPayout`) lleva `bonusPercent` y `bonusSeeds`.
- Con 3 vidas, vencer a Morris da de 1592 a 1935 semillas la primera vez (sin el premio, de 997 a 1340) y de 859 a 995 al repetir (sin él, de 195 a 331): repetirlo da casi tanto como vencerlo la primera vez sin el premio.
- La línea de la victoria se comprobó en el navegador con un cobro de mentira, en español; la victoria de verdad contra Morris no se jugó.
