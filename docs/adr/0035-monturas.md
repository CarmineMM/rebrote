# ADR-0035: Las monturas, lo que va encima de una pieza

- **Estado:** Aceptada
- **Fecha:** 2026-12-30
- **Modifica:** ADR-0010 (la partida guardada lleva las monturas puestas)

## Contexto

El paraguas de Ada (T-119) va encima de una planta o de un artilugio, sin gastar casilla ni elemento. Hasta hoy, todo lo que se ponía en el tablero ocupaba su casilla (`Sown`), y no había nada que fuera encima. Carmine quiere que sea la primera de una familia.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Una capa aparte en la partida (casilla → montura) | No toca lo sembrado | Recolocar, fusionar, arrancar, fundir y destruir tienen que acordarse de mover o quitar la suya. Si una lo olvida, queda un paraguas sobre nada |
| Que cuente como un elemento más | Reutiliza infundir entero | Ocuparía el elemento de la planta, y la ballesta no se infunde |
| Un campo opcional de la pieza, `mount` | Va con ella a todas partes sin que nadie lo mueva, y se pierde con ella | Fusionar, que hace una planta nueva, tiene que elegir cuál queda |

## Decisión

Un campo de la pieza, `mount?: Mount` (`{ kind, hp }`), en `src/game/core/mounts.ts`.

- **Lo lleva lo que dispara** (`isFiringPiece`): la disparadora, el atrapamoscas (la antiaérea), la ballesta y el Tirachinas. Uno por pieza.
- **Tiene vida, no golpes.** Cada cosa que cae le quita la suya (`UMBRELLA.weight`). El golpe que lo rompe también lo para entero.
- **Una sola puerta:** quien suelta algo desde arriba pregunta a `shelter` (o `shelterIn`, en un paso del combate) antes de dañar la casilla. Lo que llega de frente no pregunta.
- **Los jefes que ocupan casilla rebotan** (`bounceCell`): vuelven a la que dejaron. Si no venían de ninguna, van a la más cercana sin montura, nunca encima de lo que se acaba de salvar.
- **Su nivel es del jugador, no de la pieza:** va en `Upgrades.umbrella`, se sube en el Taller de Ada y se copia a la partida al empezarla, como el de la antiaérea.
- **La acción es "cubrir"** (`CardPlay.action: 'cover'`): el gesto de infundir, con sus propios motivos para no poder (`no-piece`, `covered`).
- **La vista la pinta `MountStage` desde el estado,** no con avisos: lo que recoloca, fusiona o destruye una pieza no sabe que hay monturas. Solo el golpe llega como evento (`mountHit`).

## Consecuencias

- `SAVE_VERSION` pasa a 49: las partidas a medias de antes se descartan (ADR-0014).
- Una montura nueva es otro `MountKind`, con su carta, su vida y lo que para. Si no para lo que cae, necesita su propia pregunta, no la de `shelter`.
- Algo nuevo que caiga de arriba (Slammer, T-123) llama a `shelter` con su fuerza, y nada más.

## Cuándo se revisa

Si llega una segunda montura que pueda ir en la misma pieza que el paraguas, o una que vaya sobre lo que no dispara.
