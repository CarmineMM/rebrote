# ADR-0036: Un brote puede obligar, prestar y vetar hasta vencer a su jefe

- **Estado:** Aceptada
- **Fecha:** 2027-01-01
- **Modifica:** ADR-0034 (ninguna carta es obligatoria, EC-01)

## Contexto

A Slammer no se le gana sin el paraguas ni, casi nunca, sin la dionea; y el Tirachinas entero lo resuelve él solo (spec 18, "Simulación"). Carmine decidió que, mientras no se le venza, las dos van puestas y con candado, la traca va prestada y el Tirachinas no se puede elegir (SM-09, PZ-01 a PZ-06). Además, la primera vez se pierde siempre (SL-06), y ese día las piezas aún no existen.

Hasta ahora lo que se lleva lo decidía solo el jugador, y una carta que aún no tiene iba siempre encima de las elegidas: en este brote, 7 en la bandeja.

## Opciones

| Pregunta | Elegida | Descartada |
|---|---|---|
| Dónde se dice | Un dato del brote, `OutbreakScript.trial` | Un "si es Slammer" en el panel y otro en la partida: se olvidaría alguno |
| Cómo se sabe que ya pasó el primer intento (DO-02, Carmine) | Un nombre en `Progress.story`, como "Ada confía" | Un campo nuevo de `Progress`: sube `PROGRESS_VERSION` y borra el progreso de todos |
| Qué pasa con lo elegido en ese panel | Vale para esa partida y no se recuerda | Guardarlo en el hueco `cartas`: cambiaría lo que el jugador lleva a los demás brotes |

## Decisión

- **Tres tiempos** (`kitRules`, `src/game/core/outbreakKit.ts`): primer intento, revancha y vencido. El primero acaba cuando `Progress.story` tiene la secuencia `trial.after` (`slammerRetreat`, que apunta T-124 en el corte).
- **Con candado** (`locked`): en la revancha, puestas y dentro del tope de 5. En el primer intento no existen: la partida no las da en su ronda y el aviso de lo nuevo no las presenta.
- **Vetadas** (`barred`): fuera en los dos tiempos, aunque el jugador las tenga.
- **Prestado** (`lent`): en el nivel 1 y sin ocupar mochila.
- **Un solo sitio que decide las cartas de la partida:** `trialMatchCards`, al empezarla. Lo que venga del panel, de lo recordado o de un atajo de desarrollo pasa por ahí. Una partida guardada con una carta vetada se descarta (`isFairKit`).
- **Lo elegido no se toca:** en un brote con `trial` sin vencer, el panel lee el hueco `cartas` para marcar las primeras de siempre, pero no lo escribe. Solo apunta lo ya visto.
- **La derrota obligada (T-124)** es otro dato del brote, `trial.ambush`: en qué ronda y cuándo llega el jefe, cuánto dura y cuántas plantas aplasta antes del corte. La partida sabe desde que empieza que es el primer intento (`MatchState.ambush`) y no cambia a mitad, así que una guardada sigue igual.
- **El guion de las rondas es uno solo.** El jefe entra aparte (`springAmbush`, `src/game/core/ambush.ts`), y no con otro `roundScript` para el primer intento: lo usan muchas reglas que solo saben del brote y de la ronda.
- **El corte no es una derrota:** no pasa por el cobro (`MatchEnd.retreat`). Apunta la retirada en `Progress.story` antes de borrar la guardada, y nada más.
- **La vuelta:** el hueco `cartas` guarda también qué cartas vetadas ya se vieron de vuelta (`returned`). Si falta, se lee vacío: no hay nada que migrar.

## Consecuencias

- `PROGRESS_VERSION` no cambia. `SAVE_VERSION` tampoco cambió con el candado; sí con la derrota obligada (52).
- Otro brote con piezas obligadas es otro `trial` en `OUTBREAKS`, sin tocar el panel. Sus frases (`loadout.locked`, `lentHold` y `barred`) son hoy las de Slammer: habría que separarlas por brote.
- Otro jefe con derrota obligada necesita, además de su `trial.ambush`, decir cómo ataca ese día: lo de Slammer es `Dive.ambush`. El grito de Boxer (`story.retreat`) es hoy el suyo.
- Desde T-124 la revancha se alcanza jugando. Para verla sin pasar por la derrota, `?brote=12&intento=revancha`.
- El panel pasa a cuatro fichas por fila con 7 o más en una parte, en todos los brotes.

## Cuándo se revisa

Con el segundo brote que quiera obligar a algo: si se repite, EC-01 deja de ser la norma y hay que volver a pensarla.
