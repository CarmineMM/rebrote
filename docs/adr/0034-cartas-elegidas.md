# ADR-0034: Las cartas que se llevan a un brote

- **Estado:** Aceptada. El ADR-0036 le pone una excepción: un brote puede obligar o vetar cartas hasta vencer a su jefe
- **Fecha:** 2026-12-26
- **Modifica:** ADR-0010 (la partida guardada lleva sus cartas) y ADR-0012 (el primer tour fuera del tablero, y tours que dependen de las cartas)

## Contexto

En la bandeja caben 5 cartas (LC-06). Con el Tirachinas (T-111) hay 6, y desde el brote 12 habrá 8. Hasta ahora la bandeja sacaba todo lo desbloqueado. Carmine decidió que el jugador lleva las que quiera, de 1 a 5, sin ninguna obligatoria (EC-01), y que elige desde que tiene 6 (EC-02).

El juego ya está publicado, y cambiar la forma de `Progress` borra el progreso de todos (ADR-0014).

## Opciones

**Dónde se guarda lo elegido**

| Opción | A favor | En contra |
|---|---|---|
| En `Progress`, junto a los inventos (`carried`) | Un solo sitio para lo que se lleva | Sube `PROGRESS_VERSION` y borra el progreso de los jugadores |
| En un hueco propio del perfil, como los tours vistos (ADR-0018) | No toca `Progress`. Perderlo solo cuesta volver a elegir | Lo que se lleva queda en dos sitios |

**Cómo juega la partida sin una carta**

| Opción | A favor | En contra |
|---|---|---|
| Quitarla solo de la bandeja | Poco código | Se podría infundir fuego por otro camino, y los tours y los avisos la seguirían pidiendo |
| Que la partida sepa sus cartas y lo desbloqueado se filtre con ellas | Una sola regla para todo: sin la carta, no hay nada de lo suyo | La partida guardada cambia de forma |

## Decisión

- **Lo elegido va en el hueco `cartas` del perfil** (EC-03, `src/game/cardChoice.ts`): las últimas cartas con las que se podía jugar y las que ya se vieron en el panel (las demás dicen "¡Nuevo!"). Lo que no se entiende cuenta como no elegido, y salen las 5 de siempre.
- **La partida copia las suyas al empezar** (`MatchState.cards`), como el nivel base y las mejoras. Cambiarlas con una partida a medias no la toca, y "Jugar otra vez" repite las de la partida que acaba.
- **La regla está en `src/game/core/cards.ts`.** Cada `Feature` dice de qué carta es (`CARD_OF_FEATURE`; si falta, no compila) y `withCards` quita de lo desbloqueado lo de las cartas que no se llevan. Fusionar, subir de nivel y arrancar no son de ninguna carta.
- **Una carta que el jugador aún no tiene no se puede dejar:** va siempre en la partida (`matchCards`), para que el brote que la enseña la dé en su ronda.
- **Con el jefe del brote ya vencido no se vuelve a ganar nada** (EC-06): lo que enseña ese brote está desde la ronda 1. Sin esto, llevar solo una carta que el brote da en la ronda 3 dejaría la bandeja vacía dos rondas. El tope de nivel de cada ronda no cambia.
- **Nada pide una carta que no se lleva.** Los tours (`TOUR_CARDS`) quedan para cuando se lleve, los comentarios (`Remark.cards`) no salen y el aviso de la ronda pierde la frase que la nombra (`noticeWithout`, con las palabras de cada carta en `round.cardWords` de `src/i18n/`).
- **El tour `cards` se da en el Invernadero** (EC-05), sobre el panel de verdad: `useTours` lo abre con `menu`, sin escena ni `tourHold`, y el bocadillo se pone al lado del panel (`data-tour-avoid`).

## Consecuencias

- `SAVE_VERSION` pasa a 45: las partidas a medias de antes se descartan (ADR-0014). `PROGRESS_VERSION` sigue en 15.
- Una carta nueva se añade a `CARDS`, a `CARD_OF_FEATURE` y a `round.cardWords`. Si sus avisos de ronda la nombran de otra forma, esas palabras van también ahí: el test de `noticeCards` falla si un idioma la nombra y el otro no.
- Quien rejuega un brote ya vencido lo empieza con todas sus cartas, también las que ese brote enseñaba más tarde.
- El panel sale en cuanto el jugador hace el Tirachinas en la mesa de investigación (T-113), que es la sexta carta.

## Cuándo se revisa

Con la sexta carta por investigación (LC-15, desde el brote 16), que haría que el tope dependiera del jugador, o si las cartas y los inventos pasan a elegirse juntos.
