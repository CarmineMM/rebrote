# [Artilugios] La ballesta recarga en 4 s

- **Estado:** Completada (14 dic 2026, 0.21.5)
- **Prioridad:** Media
- **Tamaño estimado:** XS (orientativo)
- **Depende de:** T-064
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

La ballesta de Ada (T-064, brote 6) disparaba un virote cada 2,4 s (`CROSSBOW.fireIntervalMs`, BA-02). Carmine la vio disparar muy rápido para lo mucho que pega cada virote y decidió el 14 dic 2026 que dispare uno cada 4 s. El daño del virote, lo que atraviesa y el precio no cambian.

Hoy (comprobado el 14 dic 2026, en 0.21.4): la recarga sale solo de `CROSSBOW.fireIntervalMs` (`src/game/config/balance/gadgets.ts`). La usan las reglas (`combat.ts`), la cuerda que se tensa (`crossbowView.ts`, en fracción de la recarga), la ficha (`entityInfo.ts`) y la propuesta de desarrollo (`gadgetLabStage.ts`).

## 2. Objetivos

- Que la ballesta no gane a todo: su ventaja es la fila, no el daño contra uno.

## 3. Alcance

**Incluye:** el número en `CROSSBOW`, el nombre del test, la spec (`mecanicas/artilugios.md` y `09-brote-6-melissa.md`) y la guía de desarrollo.

**No incluye:** daño, atravesar, precio, vida, arte ni sonido.

## 4. Decisiones pendientes

Ninguna.

## 5. Criterios de aceptación

- [x] La ballesta dispara un virote cada 4 s (`CROSSBOW.fireIntervalMs`: 4000).
- [x] La ficha enseña "cada 4 s" y la cuerda se tensa en los 4 s (las dos leen el mismo número).
- [x] Spec al día con el daño por segundo nuevo.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12; ajuste: parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Partida guardada:** una ballesta guardada a media recarga termina la que llevaba (hasta 2,4 s) y la siguiente ya es de 4 s. No cambia la forma de `MatchState`.
- **Balance:** contra uno solo hace 12,5 por segundo (antes 20,8) y con la fila llena 25 (antes 41,7): ahora nunca llega a una disparadora de nivel 5 (27,7). Si se queda corta, se baja en `CROSSBOW`.

## 7. Objetivo final con ejemplos

- **Un enemigo delante:** un virote de 50 cada 4 s, 12,5 por segundo.
- **Cuatro en fila:** 50 al primero y 16,7 a cada uno de los tres siguientes cada 4 s, 25 por segundo en total.

## 8. Cómo probarlo (QA)

1. Montar una ballesta en el brote 6 con un enemigo delante: dispara cada 4 s, con la cuerda tensándose en ese tiempo.
2. Abrir su ficha: "cada 4 s".
