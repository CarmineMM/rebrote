# [Plantas] Fuego y hielo cambian daño y vida

- **Estado:** Completada (14 dic 2026, 0.21.4; ampliada el 16 dic 2026, 0.24.1: la de escudo dispara más despacio)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-004, T-005
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

La disparadora con escudo tiene el doble de vida que una normal (E-05). Carmine decidió el 14 dic 2026 que el fuego y el hielo también cambien a la planta infundida: la de fuego, un 10 % menos de vida y un 10 % más de ataque que una normal; la de hielo, un 10 % menos de ataque y un 10 % más de vida.

Hoy (comprobado el 14 dic 2026, en 0.21.3):

- La vida máxima sale de `plantMaxHp` (`src/game/core/plants.ts`), que ya multiplica por `SHIELD.hpMultiplier` la de escudo.
- El daño de cada bala sale de `bulletDamage` (`src/game/core/combat.ts`), con `damageMultiplier` (cañones y nivel). La quemadura de la de fuego también usa `damageMultiplier`.
- Al infundir, la vida que le faltaba a la planta se conserva en proporción (`src/game/core/match.ts`).

## 2. Objetivos

- Que elegir fuego o hielo sea también elegir entre pegar más o aguantar más.

## 3. Alcance

**Incluye:** la regla en `core`, con test; los valores en `FIRE` e `ICE`; la ficha de información, que ya enseña vida y daño desde las reglas; spec y task al día.

**No incluye:** textos nuevos, sonido ni tour (no es una mecánica ni un gesto nuevos), ni cambios en las minas.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| FH-01 | ¿El 10 % de ataque del fuego sube también la quemadura? | Solo el impacto / también la quemadura | **Solo el impacto:** el ataque se compara con el de una planta normal, que no quema. Tomada así; Carmine puede cambiarla | Carmine |
| FH-02 | ¿Qué pasa con la vida que le falta al infundir? | Se conserva en proporción / se queda igual | **En proporción**, como con el escudo (lo que ya hace `infuse`). Tomada así | Carmine |
| FH-03 | ¿Se multiplica con cañones y nivel? | Sí / no | **Sí**, como el escudo. Tomada así | Carmine |

## 5. Criterios de aceptación

- [x] La disparadora de fuego hace un 10 % más de daño de impacto y tiene un 10 % menos de vida que una normal con sus mismos cañones y nivel.
- [x] La de hielo hace un 10 % menos de daño de impacto y tiene un 10 % más de vida.
- [x] La quemadura y lo que frena no cambian.
- [x] La de escudo y la normal no cambian.
- [x] La ficha de información enseña los números nuevos.
- [x] Reglas en `core` con tests; los valores en `FIRE` e `ICE` (regla 2).
- [x] Spec al día (`docs/specs/mecanicas/plantas.md`).
- [x] `npm test` y `npm run build` pasan; `npm run mapa` pasado; ningún archivo pasa su tope (regla 18).
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (14 dic 2026, 0.21.4)

- **Datos:** `damageMultiplier` y `hpMultiplier` en `FIRE` (1,1 y 0,9) y en `ICE` (0,9 y 1,1), en `src/game/config/balance/plants.ts`.
- **Reglas:** `impactMultiplier` (en `plants.ts`) es `damageMultiplier` por lo del elemento, y lo usa `bulletDamage`; la quemadura sigue con `damageMultiplier`. `plantMaxHp` multiplica por lo del elemento (escudo, fuego o hielo).
- **Partida guardada:** no cambia su forma; una planta de fuego o hielo de una partida guardada antes conserva su vida actual, con el tope nuevo.

### Ampliación: la de escudo dispara más despacio (16 dic 2026, 0.24.1)

Carmine decidió el 16 dic 2026 bajar un poco la disparadora con escudo, que ya tiene el doble de vida (E-05): tarda un 10 % más entre disparos que una normal con sus mismos cañones y nivel. El daño de cada disparo no cambia, y el muro (escudo sembrado solo) tampoco, porque no dispara.

- [x] La disparadora con escudo tarda `SHIELD.fireIntervalMultiplier` (1,1) veces lo de una normal entre disparos, multiplicado con lo que da su nivel. Nivel 1: 1,54 s en vez de 1,4 s.
- [x] Su daño por disparo y su vida no cambian; la normal, la de fuego y la de hielo tampoco cambian.
- [x] La ficha de información enseña la cadencia nueva (sale de `fireIntervalMs`).
- [x] Regla en `fireRateMultiplier` (`src/game/core/plants.ts`) con test; el valor, en `SHIELD` (regla 2).
- [x] Spec al día (`docs/specs/mecanicas/plantas.md` y la tabla de `docs/specs/01-mecanicas.md`).
- [x] `npm test` y `npm run build` pasan; ningún archivo pasa su tope (regla 18).
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

**Partida guardada:** no cambia su forma; la cadencia se calcula, no se guarda.

## 6. Casos límite y riesgos

- **Fusionar:** dos de fuego suman su vida como siempre; el tope ya lleva el 0,9.
- **Una partida guardada antes del cambio:** una de hielo puede quedar por debajo de su tope nuevo y una de fuego, un poco por encima del suyo hasta que reciba daño. No pasa nada grave mientras el juego esté en desarrollo.
- **Balance:** la de hielo pega menos; si los brotes con mucho hielo se ponen difíciles, se ajusta en `ICE`.

## 7. Objetivo final con ejemplos

- **De fuego, un cañón y nivel 1:** 22 de daño por semilla (antes 20) y 270 de vida (antes 300). Quema igual: 8 por segundo.
- **De hielo, un cañón y nivel 1:** 18 de daño (antes 20) y 330 de vida (antes 300). Frena igual: un 30 %.
- **De fuego, tres cañones y nivel 5:** 131,6 por disparo (antes 119,6) y 1013 de vida (antes 1125).

## 8. Cómo probarlo (QA)

1. Infundir fuego en una disparadora y abrir su ficha: daño y vida como en los ejemplos.
2. Lo mismo con hielo.
3. Infundir una disparadora herida: conserva la misma parte de su vida.
4. Infundir escudo en una disparadora de nivel 1 y abrir su ficha: cadencia "cada 1,54 s" y el mismo daño por disparo que una normal.
