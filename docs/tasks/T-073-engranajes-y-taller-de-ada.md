# [Taller] Engranajes y el Taller de Ada: la cuerda y el virote de la ballesta

- **Estado:** Completada (16 dic 2026, 0.22.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-074 (el Invernadero nuevo le da su sitio al Taller) y T-075 a T-077 (el Refugio: el banco del taller produce engranajes y los puestos se pagan con ellos)
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` ("Parte 1")

## 1. Contexto

Carmine quiere una moneda nueva para mejorar los artilugios de Ada. La ballesta no sube de nivel: tendrá dos mejoras sueltas, que se compran por separado. La cuerda la hace disparar más deprisa y el virote le da más daño. Es la primera pieza del segundo enganche del juego (el Taller y el Refugio), y vale sola aunque lo demás tarde.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- Los números de la ballesta están en `CROSSBOW` (`src/game/config/balance/gadgets.ts:11`): cuesta 150, hace 50 de daño al primero, un tercio a los 3 siguientes y recarga en 4 s (T-070). Sus reglas, en `src/game/core/gadgets.ts`, leen esos números directamente (`boltDamage`, línea 80; la recarga, en la cabecera de `Crossbow`, línea 25): hoy todas las ballestas son iguales.
- No se infunde, no se fusiona ni sube de nivel (ADR-0030). Su panel en el tablero dice que no sube y deja desmontarla (`plantPanelOf`, `src/game/scenes/board/plantPanel.ts`).
- Lo que el jugador se lleva de una partida son semillas (`src/game/core/seeds.ts`, `SEEDS` en `src/game/config/balance/match.ts:92`). Se cobran al acabar (`seedPayout`) y se enseñan en la victoria y en la derrota (`src/ui/SeedsEarned.tsx`).
- El progreso permanente es `Progress` (`src/game/progress.ts:35`, `PROGRESS_VERSION = 6`, línea 32): semillas, inventos, nivel base y regalos. No hay otra moneda.
- El modelo a seguir es el nivel base de la disparadora (T-023): reglas puras con su propia cartera (`BaseLevelWallet`, `src/game/core/baseLevel.ts:13`), precios en `BASE_LEVEL` (`balance/shop.ts`), se compra en el vivero del Laboratorio y **se copia a la partida al empezarla** (`MatchState.baseLevel`, `src/game/core/match.ts:116`).
- El Laboratorio de Patty está siempre abierto a la izquierda del Invernadero (`src/ui/PattyLab.tsx`, dentro de `src/ui/Greenhouse.tsx`). Se abre al vencer a Creeper y la victoria lo avisa con "¡Laboratorio abierto!" (`opensShop`, `src/game/core/shop.ts:38`).
- Ada ya presenta sus artilugios con sus frases (`unlock.presenters.ada`).
- Regla 14: todo lo que tiene nivel da premio cada 5 niveles. Estas mejoras no son niveles.

## 2. Objetivos

- **Una moneda nueva, los engranajes,** que se gana al vencer brotes y se guarda con el progreso del jugador.
- **El Taller de Ada** en el Invernadero: el sitio donde se gastan.
- **Dos mejoras para la ballesta, independientes:** la cuerda (recarga) y el virote (daño), de 5 pasos cada una.
- **Que crezca con el juego:** con todo comprado iguala a una disparadora de nivel 10 contra un enemigo y la dobla con la fila llena. Es muy fuerte mientras las plantas sigan topadas en el nivel 5, y lo que la frena es el precio.
- **Dejar la base para más artilugios:** cada artilugio nuevo traerá sus mejoras al Taller sin rehacer nada.

## 3. Alcance

**Incluye:** los engranajes en el progreso y en las reglas de cobro, con test; sus números en `balance`; el Taller de Ada en el Invernadero con las dos mejoras; la ballesta mejorada dentro de la partida (reglas, aspecto, panel y ficha); el aviso de "¡Taller abierto!" y lo cobrado en la pantalla de victoria; sonidos; textos en los dos idiomas; el ADR de la moneda nueva; `mecanicas/interfaz-y-progreso.md`, `01-mecanicas.md` y la regla 5 de `CLAUDE.md` al día; la simulación con la ballesta mejorada.

**No incluye:** el Refugio, los supervivientes y los oficios (T-075 a T-077); las viñetas de "Ada confía" (T-075); el Invernadero nuevo (T-074: aquí el Taller entra en el de hoy de la forma más sencilla); otros artilugios; los ingenios de Ada; gastar engranajes en otra cosa.

## 4. Decisiones pendientes

Cerradas por Carmine el 15 dic 2026. Suyo: la moneda nueva para los artilugios de Ada; las dos mejoras separadas, la cuerda (velocidad de disparo) y el virote (daño), sin subir de nivel; 5 pasos cada una; el daño de 50 a 65 en el primer paso y un crecimiento parecido; la recarga hasta 1,8 s en el quinto; que con todo comprado sea muy fuerte, pensando en que las plantas llegarán al nivel 10; y que lleguen a partir del brote 6, con el Invernadero nuevo. El resto, con la recomendación.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| EN-01 | ¿Cómo se llama la moneda? | **Cerrada (15 dic 2026):** engranajes (*Gears*). "Artilugios" ya es el nombre de las piezas | Cerrada | **Carmine (15 dic 2026)** |
| EN-02 | ¿De dónde salen? | **Cerrada (15 dic 2026):** de ganar brotes, desde la primera victoria contra Melissa: cada brote tiene su tope (10 más 3 por cada brote anterior; el 1, 10; el 6, 25); la primera victoria lo da entero y repetir, un 20 % (hacia abajo, mínimo 1). Solo al ganar y sin azar | Cerrada | **Carmine (15 dic 2026)** |
| EN-03 | ¿Cuántos pasos tiene cada mejora? | **Cerrada (15 dic 2026):** 5 | Cerrada | **Carmine (15 dic 2026)** |
| EN-04 | ¿Qué da cada paso? | **Cerrada (15 dic 2026):** cuerda: recarga de 4,0 s a 3,6, 3,2, 2,8, 2,3 y 1,8 s. Virote: daño de 50 a 65, 80, 95, 110 y 125 (15 más en cada paso). Los de detrás siguen llevándose un tercio y atraviesa a 3. Con todo, 69,4 de daño por segundo contra uno, lo mismo que una disparadora de nivel 10, y 138,9 con la fila llena. PROVISIONAL | Cerrada | **Carmine (15 dic 2026)** |
| EN-05 | ¿Cuánto cuesta cada paso? | **Cerrada (15 dic 2026):** 15, 30, 50, 80 y 120 engranajes, igual en las dos mejoras (590 todo). La primera victoria contra Melissa (25) paga el primer paso ese mismo día. PROVISIONAL | Cerrada | **Carmine (15 dic 2026)** |
| EN-06 | ¿Cuándo se abre el Taller y dónde va? | **Cerrada (15 dic 2026):** al vencer a Melissa por primera vez, con "¡Taller abierto!" en la victoria. Aquí entra en el Invernadero de hoy como una pestaña junto al Laboratorio; su sitio definitivo llega con el Invernadero nuevo (T-074), que se abre en el mismo momento | Cerrada | **Carmine (15 dic 2026)** |
| EN-07 | ¿Se nota en la ballesta? | **Cerrada (15 dic 2026):** sí: un detalle por mejora que crece con los pasos (la cuerda, más gruesa y de otro color; el virote, con otra punta), y en su ficha "Cuerda 2 de 5 · Virote 1 de 5" | Cerrada | **Carmine (15 dic 2026)** |
| EN-08 | ¿Vale la regla 14 (premio cada 5 niveles)? | **Cerrada (15 dic 2026):** no: no son niveles, no llevan medallita ni premio, aunque sean 5 pasos | Cerrada | **Carmine (15 dic 2026)** |
| EN-09 | ¿Cuándo entra una mejora en la partida? | **Cerrada (15 dic 2026):** se copia al empezar el brote, como el nivel base | Cerrada | **Carmine (15 dic 2026)** |

## 5. Criterios de aceptación

### Los engranajes

- [x] El progreso del jugador guarda sus engranajes, un entero desde 0, dentro de su perfil (regla 13).
- [x] Ganar un brote con Melissa ya vencida, o vencerla por primera vez, da engranajes según EN-02. Perder no da ninguno.
- [x] La pantalla de victoria enseña lo cobrado, con su icono, debajo de las semillas. Si la partida no da engranajes, no sale la línea.
- [x] Una partida acabada que se recrea (al cambiar la calidad o el idioma) no paga otra vez, como las semillas.
- [x] El saldo se ve en el Invernadero junto al de semillas, desde que el Taller está abierto.

### El Taller de Ada

- [x] Se abre al vencer a Melissa por primera vez (EN-06); la victoria lo avisa con "¡Taller abierto!". Antes no se ve.
- [x] Enseña la ballesta con sus dos mejoras. Cada una: su nombre, qué hace, sus 5 pasos, lo que da ahora y lo que dará el siguiente, y el precio.
- [x] Las dos mejoras se compran por separado y en cualquier orden.
- [x] Sin engranajes suficientes, el botón sale gris y el precio en rojo. Con los 5 pasos, "Al máximo". Dos clics seguidos nunca cobran dos veces.
- [x] Lo comprado no se devuelve.
- [x] El jugador nunca lee "comprar", "tienda" ni "nivel": el botón dice "Mejorar" y lo hace Ada.

### En la partida

- [x] Las ballestas de una partida nueva disparan con la recarga y el daño de las mejoras compradas (EN-04), también al rejugar brotes anteriores (regla 15).
- [x] Las mejoras se copian al empezar el brote (EN-09). "Jugar otra vez" repite las de la partida que acaba.
- [x] El daño a los de detrás es un tercio del daño mejorado. Sigue atravesando a 3.
- [x] Montarla cuesta lo mismo y tiene la misma vida.
- [x] La ballesta enseña sus mejoras (EN-07), en el tablero y en la foto de su ficha. La ficha y el panel dicen los pasos de cada una y sus números de verdad.
- [x] La cuerda se sigue tensando durante toda la recarga, sea de 4 s o de 1,8 s.

### Calidad

- [x] Reglas en `core`, puras y con test (cobro de engranajes, precios, bloqueos de compra y números de la ballesta por paso), siguiendo el modelo de `baseLevel.ts`. Números en `balance` (regla 2), PROVISIONAL.
- [x] Sube `PROGRESS_VERSION` y, si cambia la forma de `MatchState`, `SAVE_VERSION` (reglas 8 y 11). Sin migraciones.
- [x] ADR nuevo (regla 7): la segunda moneda permanente, de dónde sale, en qué se gasta y por qué no son niveles.
- [x] Sonidos con dos o tres alternativas para elegir de oído (regla 10): cobrar engranajes y mejorar en el Taller.
- [x] Icono del engranaje hecho por código, distinto de la semilla y de la moneda a tamaño pequeño.
- [x] Textos en español e inglés (regla 6). "Engranajes", "Taller de Ada" y "mejora" entran en el vocabulario de `01-mecanicas.md` y en la regla 5 de `CLAUDE.md`.
- [x] Simulación: los brotes 1 a 6 con la ballesta sin mejorar dan lo mismo que antes; con las dos mejoras en el paso 3 y con las dos enteras, se anota en `10-taller-y-refugio.md` cuánto cambian la duración y las victorias.
- [x] El Taller cabe en 1600 × 900, 812 × 375 y 568 × 320.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: da al jugador algo nuevo que hacer, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Quien ya venció a Melissa antes de esta task:** al subir `PROGRESS_VERSION` su progreso se descarta (regla 11), así que nadie se queda con Melissa vencida y sin sus 25 engranajes.
- **Partida a medias al mejorar:** sigue con las mejoras con las que empezó; la siguiente ya lleva las nuevas.
- **Rejugar un brote viejo con todo comprado:** será un paseo. Se acepta, como con el nivel base, y se mide en la simulación.
- **Las plantas siguen topadas en el nivel 5:** hasta que suban al 10, una ballesta con todo comprado pega 2,5 veces lo que una disparadora al máximo (5 veces con la fila llena). Si la simulación dice que rompe los brotes 5 y 6, se suben los precios de los pasos 4 y 5; los números no se tocan sin preguntar a Carmine.
- **A 1,8 s de recarga** hay más virotes en vuelo a la vez: comprobar que el dibujo y el sonido no se amontonan a ×2.
- **Brote con el Taller cerrado** (Melissa sin vencer): la ballesta del brote 6 es la de siempre.
- **El escudo de Melissa y la estatua de Michelangelo** crecen según las piezas que disparan, no según su daño: la ballesta mejorada los vacía antes. Se mira en la simulación del brote 5 y del 6.
- **Repetir el brote 1 para sacar engranajes:** da 2 por victoria. Sale a cuenta jugar los brotes altos, que es lo que se busca.
- **Tres monedas en pantalla:** monedas, semillas y engranajes. En la victoria y en el Invernadero cada una lleva su icono y su color; ninguna se confunde con otra en el móvil pequeño.
- **Riesgo de que parezca un nivel con otro nombre.** Por eso son dos mejoras con nombre propio, sin medallita y sin premio de los 5 niveles.

## 7. Objetivo final con ejemplos

- **Primera victoria contra Melissa:** la victoria enseña las semillas y "+25 engranajes", y avisa "¡Taller abierto!".
- **En el Taller con 25 engranajes:** se mejora la cuerda (15) y quedan 10; el virote (15) sale en gris con el precio en rojo.
- **Con la cuerda en el paso 4:** el siguiente cuesta 120 y dice "de 2,3 s a 1,8 s".
- **Siguiente partida:** las ballestas recargan en 3,6 s y se les ve la cuerda nueva. Su ficha dice "Cuerda 1 de 5 · Virote 0 de 5".
- **Repetir el brote 6 y ganar:** +5 engranajes. Repetir el brote 1 y ganar: +2. Perder: ninguno.
- **Con las dos mejoras enteras, una fila de 4 Copycat:** 125 al primero y casi 42 a cada uno de los otros tres, cada 1,8 s.
- **Error a evitar:** pulsar dos veces "Mejorar" y que cobre 15 y 30 por un solo paso.

## 8. Cómo probarlo (QA)

1. Con un perfil nuevo en desarrollo, vencer a Melissa (`?brote=6`): la victoria da engranajes y abre el Taller.
2. En el Invernadero, abrir el Taller de Ada y mejorar la cuerda. Comprobar el saldo y el botón del virote.
3. Empezar un brote: las ballestas recargan más deprisa y lo dice su ficha.
4. Mejorar algo con una partida a medias y reanudarla: sigue como estaba.
5. Repetir un brote y ganar: da el 20 % de sus engranajes. Perder: nada.
6. Ver el Taller y la victoria en el móvil pequeño (568 × 320).
