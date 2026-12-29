# [Código] Hacer sitio para el brote 12: partir los archivos que están en su tope

- **Estado:** Completada (29 dic 2026, 0.44.1)
- **Prioridad:** Alta
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-117
- **Origen:** revisión del código para el brote 12 (28 dic 2026); diseño en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

El brote 12 toca las reglas del combate, las cartas, las rondas y la escena. Los cuatro archivos donde vive eso están llenos, y la regla 18 no los deja crecer. Mejor abrir sitio de una vez que hacerlo a trozos en cada task.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

| Archivo | Líneas | Tope |
|---|---|---|
| `src/game/core/match.ts` | 799 | 800 |
| `src/game/core/rounds.ts` | 796 | 800 |
| `src/App.tsx` | 792 | 800 |
| `src/game/core/combat.ts` | 1367 | 1371 (`SIZE_LIMITS`, `src/architecture/sizes.ts`) |
| `src/game/scenes/BoardScene.ts` | 2475 | 2475 (`SIZE_LIMITS`) |

## 2. Objetivos

- **Sitio de sobra** en los cinco para lo que viene.
- **Ni un cambio para el jugador.**

## 3. Alcance

**Incluye:** sacar de cada archivo una responsabilidad entera a uno nuevo, con su cabecera, y bajar los topes de `SIZE_LIMITS` a lo que midan.

**No incluye:** reglas nuevas; cambiar nombres que no haga falta; tocar la forma de lo guardado.

## 4. Decisiones pendientes

Ninguna de diseño. Por dónde partir lo decide quien la haga. Ideas, por si sirven: de `rounds.ts`, lo desbloqueado y quién lo presenta (`unlockedAt` a `infusableElements`); de `match.ts`, fusionar, subir de nivel y arrancar; de `BoardScene.ts`, el final de la partida (`enterDefeat`, `settle` y la victoria), que T-124 va a tocar.

## 5. Criterios de aceptación

- [x] `match.ts`, `rounds.ts` y `App.tsx` bajan de 700 líneas. `combat.ts` y `BoardScene.ts` bajan al menos 100 cada uno.
- [x] Los topes de `SIZE_LIMITS` quedan en lo que midan ahora.
- [x] El juego se comporta igual: ni `SAVE_VERSION` ni `PROGRESS_VERSION` cambian, y una partida guardada antes se reanuda.
- [x] La simulación del brote 11 da lo mismo que antes, partida a partida, con la misma semilla.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado (regla 18).
- [x] Versión subida (parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Importaciones en círculo** entre `match.ts` y `rounds.ts`, que ya se llaman uno a otro. Si aparece una, el corte está mal elegido.
- **Mezclar limpieza y reglas.** Si al partir se ve un fallo, va en su propio commit.

## 7. Objetivo final con ejemplos

- **Antes:** añadir una línea a `BoardScene.ts` hace fallar el test de tamaños.
- **Después:** T-117 mete su vista en `scenes/board/` y conecta con dos líneas.

## 8. Cómo probarlo (QA)

1. Jugar dos rondas del brote 11, salir y reanudar.
2. Perder y ganar una partida corta y ver que cobra igual.

## 9. Cómo quedó (29 dic 2026)

| Archivo | Antes | Ahora | Lo que salió |
|---|---|---|---|
| `match.ts` | 799 | 525 | `sownActions.ts`: infundir arrastrando, fusionar, subir de nivel y arrancar |
| `rounds.ts` | 796 | 622 | `unlocks.ts`: lo desbloqueado, el tope de nivel y quién lo presenta |
| `App.tsx` | 792 | 621 | `ui/useMatchHud.ts`: lo que la partida cuenta al HUD; `ui/matchKit.ts`: lo que lleva una partida nueva y los atajos de la dirección |
| `combat.ts` | 1367 | 1258 | `enemyStats.ts`: tipos de enemigo, medidas y fuerza por nivel (`combat.ts` lo vuelve a exportar) |
| `BoardScene.ts` | 2475 | 2322 | `board/matchEnd.ts`: derrota, victoria y cobro; `board/dropTexts.ts`: el rótulo del arrastre; `board/debugKeys.ts`: los atajos de desarrollo |

- **Importaciones:** `match.ts` usa `unlocks.ts`, que usa `rounds.ts`; `sownActions.ts` usa `match.ts` y `unlocks.ts`. Ninguna vuelve atrás.
- **Comprobado contra el código de antes:** 440 partidas simuladas del brote 11 (niveles base 5, 6, 7, 8 y 10, con y sin responder a Blaster) y 4 de cada uno de los once brotes, idénticas partida a partida; cinco partidas guardadas con la 0.44.0 se reanudan y acaban igual; y un mismo guion en el navegador (sembrar, arrastrar, atajos, guardar y continuar, perder y ganar) da lo mismo en las dos versiones.
- **El tope de `combat.ts` y `BoardScene.ts` es justo lo que miden:** quien añada una línea en ellos tiene que sacar otra.
