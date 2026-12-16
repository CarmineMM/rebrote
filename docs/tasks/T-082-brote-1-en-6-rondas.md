# [Rondas] Brote 1 en 6 rondas: más corto y más fácil de ganar

- **Estado:** Completada (16 dic 2026, 0.23.1)
- **Prioridad:** Alta
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 16 dic 2026: los jugadores dicen que el brote 1 es muy largo

## 1. Contexto

El brote 1 dura unos 15 o 16 minutos en 9 rondas (T-047). Carmine quiere bajarlo a 6 rondas y, para que el jugador tenga muchas posibilidades de vencer, quitarle a Creeper un 30 % de vida y poner un tope de nivel 5 a sus tropas. Solo el brote 1: los demás siguen como están.

Hoy (comprobado el 16 dic 2026, en 0.23.0):

- El guion es `CREEPER_ROUNDS` (`src/game/config/balance/creeperRounds.ts`): 1 disparadora; 2 nada nuevo; 3 mina de fuego, acorazado y niveles; 4 mina de hielo y escupidor; 5 infundir; 6 fusionar; 7 y 8 Creeper se prepara (`bossPreparing`, `haste` 1,25 y 1,35); 9 el combate, con la escolta de 5 acorazados de nivel 10.
- Los niveles salen al azar de `ENEMY_LEVELS.tables` (`early` del 1 al 4, `mid` del 1 al 7, `late` del 3 al 9), salvo los grupos con `level` fijo (`rollEnemyLevel`, en `stepRound`). Las copias que deja Creeper al saltar son de nivel 10 (`CREEPER.copyLevel`).
- Creeper tiene 4000 de vida (`ENEMIES.creeper.hp`) y solo sale en el brote 1.
- Los avisos de cada ronda están en `round.notices.creeper` (es y en). Lo que cuenta Boxer de Creeper sale en la primera ronda en que se prepara (`bossFirstSeenRound`). Los tours salen en la ronda que desbloquea su mecánica (`toursOfRound`), y una ronda puede sacar varios.
- La primera victoria contra Creeper da de media unas 1080 semillas (8 rondas, el premio de estreno de la ronda 1, el jefe y los corazones). El primer invento cuesta 1000.

## 2. Objetivos

- **Una partida del brote 1 de unos 9 minutos:** 6 rondas.
- **Seguir enseñando lo mismo:** disparadora, las dos minas, infundir y fusionar, cada una con su tour.
- **Que Creeper sea fácil de vencer** para quien aprende.
- **Que la primera victoria dé lo mismo que antes,** para poder fabricar el primer invento.

## 3. Alcance

**Incluye:** el guion nuevo, el tope de nivel de las tropas del brote 1, la vida de Creeper, la compensación de semillas, los avisos en los dos idiomas, tests, simulación y documentación.

**No incluye:** los demás brotes, la escolta (sigue de nivel 10), el saldo inicial (250) ni las mecánicas.

## 4. Decisiones

Cerradas por Carmine el 16 dic 2026:

| # | Pregunta | Decisión | Decide |
|---|---|---|---|
| B6-01 | ¿Qué se junta para que quepan las mecánicas en 6 rondas? | Las dos minas, en la ronda 2: 1 disparadora; 2 minas de fuego y de hielo, acorazado y niveles; 3 infundir y escupidor; 4 fusionar; 5 Creeper se prepara; 6 Creeper | **Carmine (16 dic 2026)** |
| B6-02 | ¿Se compensan las semillas que se pierden con 3 rondas menos? | Sí: un premio especial de Creeper la primera vez (`victoryBonus`), para que la primera victoria dé de media lo mismo que con 9 rondas. Al repetir, nada | **Carmine (16 dic 2026)** |
| B6-03 | ¿Qué tropas tienen el tope de nivel 5? | Todas las que salen al azar y las copias que deja Creeper al saltar. La escolta sigue de nivel 10. Primero se decidió dejar las copias en el 10; con la simulación (6 de 10 victorias), Carmine eligió bajarlas al 5 (8 de 10) | **Carmine (16 dic 2026)** |
| B6-04 | ¿Cuánta vida pierde Creeper? | Un 30 %: de 4000 a 2800 | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

- [x] El brote 1 tiene 6 rondas en este orden: disparadora; minas de fuego y de hielo con el acorazado y los niveles; infundir con el escupidor; fusionar; Creeper se prepara (tropas un 25 % más rápidas); el combate.
- [x] La ronda 2 saca los tours de las dos minas, primero el de fuego.
- [x] Ninguna tropa del brote 1 que sale al azar pasa del nivel 5, ni las copias de Creeper; la escolta es de nivel 10. Es una regla del guion (`troopLevelCap`), con test, y los demás brotes no la tienen.
- [x] Creeper tiene 2800 de vida.
- [x] La primera victoria da de media lo mismo que antes (unas 1080 semillas, con 3 corazones); al repetir no hay premio especial.
- [x] Cada ronda tiene su aviso en español e inglés; lo que cuenta Boxer de Creeper sale en la ronda 5.
- [x] Sube `SAVE_VERSION`: una partida del brote 1 a medias no carga en otra ronda.
- [x] La simulación (`npm run sim`) da el brote 1 más corto y más fácil; los demás brotes, lo mismo que antes. Anotada en la spec del brote 1.
- [x] `02-brote-1-creeper.md`, `04-historia.md` y las mecánicas al día.
- [x] `npm test` y `npm run build` pasan; `npm run mapa` pasado.
- [x] Versión subida (regla 12: un ajuste, parche) y línea nueva en `CHANGELOG.md`.

Hecho el 16 dic 2026. Cómo quedó:
- El guion en `creeperRounds.ts`: las oleadas de antes en su ronda nueva (la 1 con las parejas de la antigua 2; la 2, la 3, la 4 y la 5, las de la 3, la 4, la 6 y la 7). Tablas nuevas para el brote 1, `firstMid` (del 1 al 5) y `firstLate` (del 2 al 5).
- El tope es una regla del guion (`troopLevelCap` en `OUTBREAKS`, aplicada en `stepRound` a los niveles al azar, también a los gusanos de un jefe que los suelta) y las copias de Creeper son de nivel 5 (`CREEPER.copyLevel`). La escolta, con su nivel fijo, sigue en el 10.
- La compensación es el premio especial de Creeper (`victoryBonus`, 18 puntos la primera vez y 0 al repetir): la primera victoria da de 951 a 1215 (de 920 a 1235 con 9 rondas).
- Simulación en `02-brote-1-creeper.md`: con nivel base 1, 8 de 10 en 10,1 minutos (antes, 9 de 10 en 16,1). Primero se probó con las copias de nivel 10, como se había decidido: 6 de 10; Carmine eligió bajar las copias al 5. Los demás brotes dan lo mismo que antes; la comprobación de Brain (brote 3) ya fallaba en `main`.
- Los avisos de las rondas 2 y 3 cambian (en los dos idiomas); los de la 2, la 4 y la 8 de antes desaparecen. Los tours y lo que cuenta Boxer no cambian de texto, solo de ronda. `SAVE_VERSION` 22.

## 6. Casos límite y riesgos

- **Rejugar el brote 1 con otros brotes vencidos:** trae lo desbloqueado después (regla 15); el tope de nivel sigue.
- **Dos tours en la ronda 2:** salen seguidos; la ronda espera a los dos.
- **Más fácil para los veteranos:** rejugar el brote 1 es más rápido pero da menos semillas por partida; por minuto, parecido.

## 7. Objetivo final con ejemplos

- **Primera partida:** la ronda 2 presenta las dos minas; en la 5 Boxer avisa de que viene Creeper; en la 6 llegan la escolta y Creeper, con 2800 de vida.
- **Una tropa de la ronda 5:** de nivel 2 a 5, nunca 6 o más.
- **Error a evitar:** que la escolta baje al nivel 5, o que el tope se aplique en otro brote.
