# ADR-0033: El Tirachinas, un artilugio que se infunde

- **Estado:** Aceptada
- **Fecha:** 2026-12-26
- **Modifica:** ADR-0030 (los artilugios no se infundían ni les tocaba el nivel base) y ADR-0010 (la partida guardada lleva los Tirachinas montados y sus vainas en vuelo)

## Contexto

El Tirachinas (T-111) es el segundo artilugio: la horquilla de Ada con la liana de Patty. Lanza vainas en arco que revientan en una zona de su carril. Carmine decidió que se infunde (TI-02) y que nace en el nivel base del vivero (LC-13), dos cosas que la ADR-0030 le negaba a todo artilugio. Esa ADR pedía revisarse al llegar el segundo.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Que sea una disparadora con otro disparo | Hereda infundir y el nivel base | Hereda también fusionar y subir de nivel, que no tiene, y el alcance y el proyectil son otros |
| Que infundir y el nivel base sean de todos los artilugios | Una sola regla para la familia | Cambia la ballesta, que Carmine quiere como está (BA-05) |
| Un `kind` más de la familia, y que cada regla pregunte por lo que necesita | La ballesta no cambia. Fusionar y subir de nivel siguen siendo solo de `Plant` | Las reglas de infundir dejan de hablar solo de disparadoras |

## Decisión

Un `kind` más, `slingshot`. No hay un estado común con la ballesta: comparten vida, recarga, sueño e impulso, pero no tanto como para otra capa.

- **Lo que se infunde es `Infusable`:** la disparadora o el Tirachinas (`infusableAt`, en `match.ts`). Infundir con la carta y arrastrando un elemento pasan por ahí. La ballesta no es infundible: soltarle un elemento sigue sin hacer nada.
- **Su estado** (`Slingshot`, en `src/game/core/slingshot.ts`) lleva su nivel, que es el base de la partida y no cambia, y su elemento. Lo gastado no se guarda: sale de si está infundido (`slingshotSpent`).
- **Sus vainas van aparte** (`MatchState.pods`, `src/game/core/pods.ts`), como los virotes. Una vaina no choca con nada: guarda a quién sigue, dónde caería y lo que le queda de vuelo, y al acabar mira quién hay en la zona. `stepCombat` solo llama a `flyPods` y a `launchPods`.
- **El efecto es el de las semillas** (`bulletEffect`): la vaina se abre en tres (`SLINGSHOT.seeds`) y deja el efecto entero de una vez. No le tocan el 10 % de más del daño del fuego ni el de menos del hielo de las disparadoras (T-069): el daño de la vaina es el mismo con cualquier elemento.
- **Sus mejoras,** `fork` y `vine`, viajan en `MatchState.upgrades` con las de la ballesta. El Taller no las vende hasta T-113.
- **No lo desbloquea ningún brote.** Su `Feature` llega con la partida (`carried`), sin aviso; su tour sale con los de los poderes (`toursOfKit`).

## Consecuencias

- `SAVE_VERSION` pasa a 44: las partidas a medias de antes se descartan (ADR-0014).
- Un artilugio nuevo decide si es `Infusable` y si guarda nivel. Si no, no toca esas reglas.
- La vista de los artilugios tiene una base común (`GadgetView`) y su propio sitio en la escena (`board/gadgetStage.ts`), que sacó la ballesta de `BoardScene.ts`.

## Cuándo se revisa

Si llega un tercer artilugio que se infunda, o si alguno sube de nivel en la partida.
