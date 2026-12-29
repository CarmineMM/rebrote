# src/game/core: las reglas del juego

Funciones puras sin Phaser, React ni navegador, cada una con su test al lado (`x.ts` y `x.test.ts`). Las reglas del proyecto que mandan aquí son la 1, la 2, la 8, la 14 y la 15 de `CLAUDE.md` de la raíz; un test de `src/architecture/` avisa si un archivo de aquí importa Phaser, React o la vista.

- **Entradas.** La partida es `MatchState` (`match.ts`, `createMatch`). Avanzan el tiempo `stepRound` (`rounds.ts`), `stepIncome` (`economy.ts`) y `stepCombat` (`combat.ts`, en pasos de `MAX_STEP_MS`). Lo desbloqueado en cada ronda está en `unlocks.ts`, y los números de cada enemigo, en `enemyStats.ts`. Lo que hace el jugador (sembrar en `match.ts`; infundir arrastrando, fusionar, subir de nivel y arrancar en `sownActions.ts`) son funciones que reciben el estado y devuelven otro, sin tocar el recibido.
- **Azar.** Lo que tira dados recibe `random` (por defecto `Math.random`): los tests y los bots de `src/game/sim/` le pasan uno con semilla.
- **Números.** De `src/game/config/` (regla 2). Una regla que necesita un número nuevo lo añade allí, en el archivo de su tema.
- **Estado nuevo.** Si cambia la forma de `MatchState`, `SAVE_VERSION` y la comprobación de `src/game/save.ts` (regla 8). La vista lo pinta desde el estado, no desde un evento suelto (`docs/guias/graficos/combate.md`, sección 5).
- **Guion y jefes.** Si cambian, `npm run sim` y anotarlo en la spec del brote (`docs/guias/desarrollo.md`).
- **Diseño.** Las reglas en palabras están en `docs/specs/01-mecanicas.md` y `docs/specs/mecanicas/`: se cambian en el mismo commit que el código.
