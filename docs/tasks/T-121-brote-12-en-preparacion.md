# [Brote] Brote 12, Slammer, en preparación: sus cinco rondas y las monedas de Boxer

- **Estado:** Completada (31 dic 2026, 0.48.1)
- **Prioridad:** Alta
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-118 y T-119
- **Bloquea a:** T-122, T-123 y T-124
- **Origen:** conversación de diseño del 28 dic 2026; diseño en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

Como los anteriores, entra primero en preparación, sin jefe. Deja medido el suelo y las voladoras antes de que Slammer se lance.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Los brotes están en `OUTBREAKS` (`src/game/config/balance/outbreaks.ts`) y sus nombres en `OutbreakId` (`src/game/core/outbreaks.ts`). Con `boss: null` está en preparación y se juega con `?brote=12`.
- Los guiones de la ciudad usan `street` (`src/game/config/balance/cityRounds.ts`), que pone el Brick siempre cuatro niveles por encima. **Aquí no vale:** saldrían Bricks de nivel 15 a 17, y el tope es 13.
- Una oleada puede correr más (`haste` en `RoundGroup`, `src/game/core/rounds.ts:106`).
- Las tropas que vuelven llevan el color del brote (`recruits` y `VARIANT_TINTS`, `src/game/view/troopTint.ts:267`; ADR-0024).
- Las copias de un Copycat salen con su mismo nivel si la ronda no dice otra cosa (`copyLevels`).
- El aura de nivel ya tiene oro del 10 al 14 (T-030). Hasta hoy ninguna tropa pasaba del 9.
- El brote más corto es el de Michelangelo, con 5 rondas (`src/game/config/balance/michelangeloRounds.ts`).
- **Boxer ya regala monedas** en el brote 3, cuando Brain se para a morder: `MatchState.boxerHelp` (sin dar, esperando o cobrada), `claimBoxerHelp` (`src/game/core/boxerHelp.ts:32`) y el bocadillo (`useBoxerHelp`, `src/ui/story/useBoardGift.ts:82`). La cantidad sale de `BRAIN.boxerHelp.coins`, y la frase es una sola (`story.boxerHelp`).
- **La antiaérea tiene su propio nivel (T-118, 30 dic 2026):** recién conseguida, en el nivel 1, hace 1905 de daño con cualquier nivel base. Las simulaciones de la spec 18 la llevaban en el nivel base (2438 en el 11): hay que repetirlas con la de verdad, `BotStyle.antiair` (`src/game/sim/antiairBot.ts`).
- **La antiaérea llega sin presentación:** el aviso "¡YA LO TIENES!" la salta (`announceUnlocks`, `src/game/scenes/BoardScene.ts`), igual que al Tirachinas, porque aún no la trae ninguna ronda. Aquí se le pone el suyo. Su tour ya está (`TOURS.antiair`).
- **El paraguas, igual (T-119, 30 dic 2026):** `announceUnlocks` también lo salta y su tour ya está (`TOURS.umbrella`). Tiene vida y nivel, no 5 golpes: las simulaciones de la spec 18 hay que repetirlas con el de verdad, `BotStyle.umbrella` (`src/game/sim/umbrellaBot.ts`).

## 2. Objetivos

- **El brote 12 se juega entero** con `?brote=12`, sin jefe y con las piezas nuevas.
- **La antiaérea se aprende en la ronda 1 y el paraguas en la 3.**
- **Que sea corto:** menos de 9 minutos con el jefe.
- **Que el Brick rápido se note.**

## 3. Alcance

**Incluye:** `slammer` en `OutbreakId` y en `OUTBREAKS`; su guion en un archivo propio; el tinte; las dos cartas como lo que enseña; los avisos de ronda; las 200 monedas de Boxer; lo que cuenta Boxer del virus; su simulación; las docs.

**No incluye:** el jefe (T-123); la derrota obligada (T-124); los comentarios (T-125).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SM-07 | Los niveles (regla 14) | **Cerrada (28 dic 2026):** tropas y Brick del 10 al 13; la escolta, el 14; el Brick, más rápido | Cerrada | **Carmine (28 dic 2026)** |
| SM-01 | Qué no se cuenta | **Cerrada (31 dic 2026):** quién lo hizo, su país, qué programa aprovechaba ni qué servicios cayeron | Cerrada | **Carmine (31 dic 2026)** |
| SM-02 | Qué tropas vuelven | **Cerrada (28 dic 2026):** gusano, acorazado, Copycat, Skipper y Brick | Cerrada | **Carmine (28 dic 2026)** |
| SM-04 | Cuánto corre el Brick | **Cerrada (31 dic 2026):** a) Un 50 % más. b) El doble | a): con b), el nivel base 10 pasa de ganar 47 de 60 a 2, y el 11, de 59 a 29 | **Carmine (31 dic 2026)** |
| SM-05 | Cuántas rondas y con cuántas monedas | **Cerrado (28 dic 2026):** 5 rondas y 200 monedas de Boxer al empezar. **Cerrado (31 dic 2026):** la tabla de la spec 18 y 2000 monedas de salida (los demás, 700) | Así, PROVISIONAL. Con 700 más las 200, el nivel base 10 no gana ninguna de 60 y el 11, 3 | **Carmine (31 dic 2026)** |
| SM-15 | ¿Cuándo regala Boxer? | **Cerrada (31 dic 2026):** a) En todas las partidas de este brote. b) Solo hasta vencerlo | a): es más simple, y no cambia quién gana | **Carmine (31 dic 2026)** |
| SM-06 | El salto desde Blaster: se le gana con nivel base 8 y aquí hace falta el 10 | **Cerrada (28 dic 2026):** se queda así y se mira jugando | Cerrada | **Carmine (28 dic 2026)** |
| SM-10 | El color de Slammer | **Cerrada (31 dic 2026):** A, Papel carbón. Tres propuestas en `/proposals/variantes.html`. Ideas: papel carbón (azul de copia, con el borde corrido), relámpago (amarillo pálido) y tiza (blanco azulado) | Papel carbón: cuenta que son copias. Que no se confunda con el hielo | **Carmine (31 dic 2026)** |

## 5. Criterios de aceptación

### Rondas

- [x] `?brote=12` abre el brote con las monedas y las rondas de SM-05. En la ruta sale en preparación, detrás de Blaster.
- [x] Salen las tropas de la tabla de la spec 18, con un margen de un 10 %.
- [x] Ninguna tropa baja del nivel 10 ni pasa del 13 en las rondas 1 a 4. Ningún Brick pasa del 13.
- [x] En la ronda 5, la escolta (5 gusanos, 1 acorazado y 2 Copycat) lleva el nivel 14. Es el único sitio donde sale.
- [x] La primera Dropper sale sola, por el centro, en la ronda 1.
- [x] La antiaérea llega en la ronda 1 y el paraguas en la 3, cada una con su "¡YA LO TIENES!" y su tour. La presenta Patty; el paraguas, Ada.
- [x] Vencido el brote, las dos valen en todos desde su ronda 1 (regla 15 y EC-06).

### Las monedas de Boxer

- [x] En la preparación de la ronda 1, Boxer asoma y da 200 monedas, con su bocadillo y su sonido de siempre.
- [x] La cantidad y el momento son datos del brote, no una comprobación suelta. La ayuda contra Brain sigue igual: 300, al morder.
- [x] Se dan una vez por partida. Recargar o reanudar no las repite, y si el ataque empieza antes de verlas, salen igual.
- [x] No se juntan dos bocadillos: lo que dice Boxer al darlas es el comentario de la ronda 1 (la frase, en T-125; hasta entonces, la de Brain).

### Se cuenta

- [x] Los cinco avisos en `round.notices.slammer`. Propuestas: ronda 1, "Vienen por arriba. Un muro no las para"; ronda 3, "Ese Brick tiene prisa"; ronda 4, "Lo que cae, cae en la casilla".
- [x] `story.lore.slammer`, en la ronda 4. Propuesta: "¡Ahí viene otra vez Slammer! En 2003 se duplicaba cada ocho segundos y medio, y en diez minutos ya estaba en todas partes. Y era minúsculo."
- [x] Nada dice qué nivel hace falta ("Nada recomendado", `guias/idiomas.md`).
- [x] Boxer, en español neutro y sin jergas.

### Se ve

- [x] Los niveles 10 a 14 se leen en la medallita, también en 568 × 320.
- [x] El tinte no se confunde con el hielo, el quemado ni el oculto.

### Calidad

- [x] Números en `balance`, PROVISIONAL (regla 2). Textos en español e inglés (regla 6).
- [x] Simulación con nivel base 9, 10, 11 y 12, 24 partidas o más, con un bot que siembra dos antiaéreas y cubre lo que más vale. Referencia, sin jefe: con el 10 y el 11, casi todas pasan la ronda 4; con el 9, ninguna pasa de ahí.
- [x] **Sin antiaérea se pierde:** con el nivel base 10, menos de 1 de cada 10 pasa la ronda 4. Con las cargas de Dropper a 6 en vez de 9 se ganaban 53 de 60, y la pieza sobraba.
- [x] El aviso de beta sigue saliendo tras Blaster mientras este brote no tenga jefe.
- [x] `mecanicas/enemigos.md`, `mecanicas/brotes-y-rondas.md` y `03-ruta-de-brotes.md` al día.
- [x] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Con menos tropas se gana menos,** no más: también dan menos monedas. Medido en la versión de 8 rondas: con 8 de cada 10, de 37 a 27 de 60.
- **Copycat de nivel 14:** su copia sale también del 14. Son dos.
- **Las tropas del viaje ya se despidieron** en el brote 9. La excusa la da T-125 (SM-03).
- **El tope de 60 enemigos** con oleadas de cinco carriles y copias: comprobar que no se llega.

## 7. Objetivo final con ejemplos

- **Ronda 1:** 12 gusanos, 3 acorazados, 5 Copycat y 1 Dropper, todos de nivel 10.
- **Ronda 4:** tropas de nivel 12 y 13, cinco Dropper y un Brick de nivel 13.
- **Al empezar:** 2000 en el marcador, Boxer asoma y sube a 2200.
- **Error a evitar:** un Brick de nivel 17 en la ronda 4, por usar `street`.

## 8. Cómo probarlo (QA)

1. Jugar `?brote=12&nivelbase=11` entero.
2. Repetir con `nivelbase=10` y con 9, y anotar en qué ronda se pone difícil.
3. Salir al menú en cuanto asome Boxer, reanudar y ver que no da otras 200.
4. Cronometrar un Brick en cruzar tres casillas aquí y en el brote 11.
5. En `/catalog/tropas.html`, ver la página "Brote 12" y que Dropper ya no está en "Sin brote".

## 9. Cómo quedó (31 dic 2026, 0.48.1)

- **La carga de Dropper, de 9 a 15 (Carmine, 31 dic 2026).** Con 9, un jugador ordenado pasaba la ronda 4 sin dionea en 36 de 40 partidas con el nivel base 10. Con 15, en 3 de 60. Una carga del mismo nivel tumba ahora una disparadora de un cañón, y una del 13, también la de tres. Los números, en la spec 18 ("Simulación con las piezas de verdad").
- **Siete cartas en la bandeja:** es el primer brote en que pasa (las cinco de siempre y las dos piezas). A 568 × 320 la pausa se salía por la derecha: ahora las cartas llevan el precio debajo del dibujo. Medido de 568 a 1600 px de ancho.
- **El paraguas no decide las rondas:** sin él pasan las mismas. Está para Slammer (T-123).
- **El tinte y el hielo:** no se confunden, pero al frenar a una tropa azul su cuerpo cambia poco. El hielo se lee por los cristales y el copo.
- **Comprobado** con Chrome sin ventana, en Ultra y en Bajo: los dos avisos, el bocadillo de Boxer (2000, 2200 y ni una más al recargar), la ronda 4 y las medallitas a 568 × 320. **Sin probar:** una partida entera jugada a mano (QA 1, 2 y 4).
- **Para T-124:** repetir con qué nivel base se llega a la ronda 3 sin piezas, que se midió con las cargas a 9.
