# ADR-0030: Artilugios, lo que monta Ada

- **Estado:** Aceptada
- **Fecha:** 2026-12-13
- **Modificada por:** ADR-0033 (el Tirachinas se infunde y nace en el nivel base)
- **Modifica:** ADR-0008 (el combate trae un proyectil nuevo, el virote, con su paso propio) y ADR-0010 (la partida guardada lleva los artilugios montados y sus virotes)

## Contexto

Con el brote 6 llega Ada (T-062), que no hace plantas: monta artilugios de madera, cuerda, muelles y latón, sin un solo chip, para que la IA no los pueda tocar. El primero es la ballesta (T-064): dispara un virote que atraviesa la fila de enemigos de su carril, con todo su daño al primero y un tercio a cada uno de los tres siguientes (BA-01). Carmine decidió que es un artilugio y no una planta, que no se infunde, no se fusiona ni sube de nivel (de momento), que se monta como se siembra una disparadora, se desmonta como se arranca (BA-04) y se recoloca con el invento (BA-08). Vendrán más artilugios.

Lo que condiciona:
- Lo que ocupa una casilla es `Sown` (`src/game/core/match.ts`): disparadora, mina, muro y bloque de hielo, cada uno con su `kind`. Morder, escupir, recitar, aplastar y arrancar ya van por `Sown` sin mirar qué es.
- Las cartas (`CardId`) son la disparadora y los elementos, y casi todo lo que hace una carta pregunta si es la disparadora o un elemento.
- `combat.ts` está en su tope de tamaño (regla 18): lo nuevo va en un archivo propio.
- La partida guardada es el `MatchState` entero (ADR-0010) y se comprueba al cargar (`src/game/save.ts`).
- Lo desbloqueado viaja a los brotes anteriores (regla 15), y cada `Feature` necesita su tour (regla 9).

## Opciones

### Cómo se guarda un artilugio en su casilla

| Opción | A favor | En contra |
|---|---|---|
| Una disparadora con una marca (`Plant` con `gadget`) | Hereda disparar, recolocar y arrancar sin tocar nada | Hereda también infundir, fusionar, el nivel y el nivel base, y cada una de esas reglas tendría que excluirlo: la que se olvide, rompe el juego |
| Un `kind: 'gadget'` con el tipo dentro (`gadget: 'crossbow'`) | Un solo `kind` para toda la familia | Cada artilugio tendrá su estado (la ballesta, su recarga): acaba siendo una unión dentro de otra |
| Un `kind` por artilugio (`'crossbow'`), juntos en el tipo `Gadget` | Como el muro y la mina: cada uno con su estado, y `switch` sobre `kind` sin anidar. La familia se pregunta con `isGadget` | Un `kind` más por artilugio en las reglas que miran el tipo |

### Dónde va el virote

| Opción | A favor | En contra |
|---|---|---|
| Una bala más (`Bullet` con `pierce`) | Sin lista nueva en la partida | La bala da al primero y desaparece; el virote recuerda a quién atravesó. El bucle de las balas, en el tope de `combat.ts`, se partiría en dos casos |
| Una lista propia (`MatchState.bolts`) | Cada proyectil con sus reglas; la vista lo pinta aparte | Un campo más en la partida y en la comprobación al cargar |

## Decisión

Un `kind` por artilugio y una lista propia para sus proyectiles. Decidido con la recomendación al hacer T-064, el 13 dic 2026.

- **Qué es un artilugio:** lo que fabrica Ada y se monta en una casilla. Es una carta de la bandeja, detrás de las plantas (BA-06), con su `CardId` (`GadgetKind`, en `src/game/core/gadgets.ts`). Montar es jugar la carta en una casilla vacía, como sembrar: se pide su `Feature` (`sowFeature`) y no se monta donde no se siembra.
- **Cómo se guarda:** cada artilugio es un miembro de `Sown` con su `kind` y su estado (`Crossbow`: vida y recarga). No lleva la cuenta de lo gastado: siempre costó lo mismo, como el muro. `isGadget` dice si lo de una casilla es un artilugio y `isFiringPiece`, si es una pieza que dispara (disparadora o ballesta).
- **Lo que comparte con las plantas:** tiene vida (`sownMaxHp`) y los enemigos lo muerden, le escupen, le recitan y lo aplastan como a todo lo sembrado; se desmonta con las reglas de arrancar (`uprootRefund`: la mitad de lo que costó, desde que arrancar está desbloqueado), y el invento de recolocar lo mueve como a una disparadora, también curándolo con su nivel. Si dispara, apunta como una disparadora (`hasTarget`) y cuenta para lo que crece la estatua de Michelangelo al vaciarse (BA-07).
- **Lo que no comparte:** no se infunde (soltar un elemento encima no hace nada ni cobra), no se fusiona, no sube de nivel y el nivel base del vivero no le toca. Su ficha y su panel dicen el nivel de sus mejoras del Taller (0.31.6).
- **Sus proyectiles van aparte.** El virote es un `Bolt` en `MatchState.bolts`, con los enemigos que ya atravesó. Sus reglas (`boltPierces`, `movedBolt`) están en `gadgets.ts`, sin importar `combat.ts`; `stepCombat` solo las llama, después de las balas, y cuenta lo que pasa con sus eventos (`boltShot`, `boltHit`, `boltGone`).
- **Sus números**, en `src/game/config/balance/gadgets.ts` (`CROSSBOW`); su precio, también en `COSTS`.
- **Para hacer sitio en `combat.ts`,** lo que mira lo sembrado en el camino de un carril (escudos, ondas, saltos, escupitajos y mordiscos) pasó a `lanePath.ts`, y su tope bajó.

## Consecuencias

- Un artilugio nuevo es un `GadgetKind` más (sin él, `GADGET_SET` no compila), su miembro de `Sown`, su `Feature` con su tour, su carta, su vista y sus números en `gadgets.ts`. Las reglas que miran el tipo de lo sembrado (`sownMaxHp`, `sownSpent`, la comprobación al cargar) avisan al compilar si falta.
- La partida guardada sube de versión (`SAVE_VERSION` 18) y las de antes se descartan, sin migración (ADR-0014).
- Si algún día se suben de nivel o se mejoran en un laboratorio de Ada, cada artilugio llevará su nivel en su estado y, como la disparadora, lo gastado en él.
- La ballesta llega con el brote 6 y, con el brote 6 vencido, a los brotes 1 a 5 (regla 15). El bot de la simulación sabe montarla (`crossbows` en `src/game/sim/bot.ts`).

## Cuándo se revisa

Cuando llegue el segundo artilugio (si comparte tanto con la ballesta que convenga un estado común), si los artilugios suben de nivel o si alguno no se monta en una casilla.
