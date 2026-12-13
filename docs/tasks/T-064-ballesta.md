# [Artilugios] La ballesta: el primer artilugio, con un virote que atraviesa

- **Estado:** Completada (14 dic 2026, 0.20.0)
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-062 (Ada la presenta) y T-063 (se desbloquea en la ronda 1 del brote 6)
- **Bloquea a:** T-065 (Melissa se mide con la ballesta y el bot tiene que saber usarla)
- **Origen:** petición de Carmine del 13 dic 2026; diseño en `docs/specs/09-brote-6-melissa.md` ("La ballesta")

## 1. Contexto

Carmine quiere una unidad nueva que no sea una planta sino un artilugio: una ballesta que dispara un proyectil que atraviesa a los enemigos, con todo su daño al primero y un porcentaje reducido a los de detrás. Hay que equilibrarla para que no sea demasiado fuerte y, de momento, no se puede infundir ni subir de nivel. Puede atravesar también a Michelangelo, y el jefe del brote 6 (T-065) se diseña pensando en ella.

Hoy (comprobado el 13 dic 2026, en 0.18.5):

- Lo que ocupa una casilla es `Sown = Plant | Mine | Wall | IceBlock` (`src/game/core/match.ts:89`); las cartas, `CardId = 'shooter' | ElementType` (`match.ts:32`): disparadora, fuego, hielo y escudo, cuatro cartas.
- Las balas dan al primer enemigo de su carril y desaparecen (`Bullet`, `src/game/core/combat.ts:179`; el bucle de las balas en la línea 1028 con `firstInPath`, línea 1625). Las plantas disparan en la línea 1084 si `hasTarget` (línea 704): un enemigo visible delante, ya en el césped y durante el ataque.
- `combat.ts` está en su tope de tamaño (1632 líneas, `SIZE_LIMITS` en `src/architecture/sizes.ts:20`): lo nuevo va en un archivo propio, como hizo T-061 con `statueTopple.ts`.
- La estatua de Michelangelo tapa su carril a las balas (MI-04) y, al vaciarse, crece un 8 % por cada disparadora sembrada (`refilledMaxHp`, `src/game/core/statueTopple.ts:18`).
- Lo que se desbloquea es una `Feature` (`src/game/core/rounds.ts:24`, con `FEATURE_SET` en la línea 38) y cada una necesita su tour (`TOUR_OF_FEATURE`, `src/ui/tour/tours.ts:39`; si falta, no compila; regla 9). Lo desbloqueado viaja a los brotes anteriores con el suyo vencido (`MatchState.carried`, regla 15).
- Arrancar (T-046) vale para disparadoras y muros y devuelve la mitad de lo gastado (`UPROOT.refund`, `uprootRefund` en `match.ts:616`).
- La partida guardada es el `MatchState` entero (`SAVE_VERSION = 17`, `src/game/save.ts:42`; regla 8).
- El bot de la simulación solo sabe sembrar disparadoras, elementos y muros (`src/game/sim/bot.ts`).
- Precios y números de las plantas: `COSTS` (`src/game/config/balance/match.ts`) y `SHOOTER` (`src/game/config/balance/plants.ts`): disparadora 100, daño 20 cada 1,4 s, 300 de vida.

## 2. Objetivos

- **Una pieza nueva, la ballesta,** que se monta en una casilla y dispara virotes que atraviesan la fila de enemigos.
- **Equilibrada:** contra un enemigo solo vale lo que una disparadora de nivel 1 por moneda; su ventaja es la fila, con un tope.
- **Una familia nueva, los artilugios:** sin chip, fabricados por Ada, que ni se infunden, ni se fusionan, ni suben de nivel (de momento). La decisión de cómo se modelan va en un ADR, porque vendrán más.
- **Que funcione con todo lo que ya existe,** también al rejugar los brotes 1 a 5 (regla 15).

## 3. Alcance

**Incluye:** la regla en `core` con test (montarla, disparar, el virote que atraviesa, desmontarla, recolocarla); sus números en un archivo nuevo de `balance/`; la carta, su aspecto (tres propuestas), el virote, su panel y su ficha; la `Feature` con su aviso (lo presenta Ada) y su tour; sus sonidos; el bot de la simulación; la partida guardada; el ADR de los artilugios; `01-mecanicas.md` (vocabulario), `mecanicas/plantas.md` (o un archivo nuevo de artilugios) y la regla 5 de `CLAUDE.md` al día.

**No incluye:** subirla de nivel, infundirla, fusionarla o mejorarla en el Laboratorio (más adelante, si Carmine quiere); otros artilugios; el jefe del brote 6 (T-065).

## 4. Decisiones pendientes

Cerrado por Carmine el 13 dic 2026: es un artilugio, no una planta; atraviesa con todo el daño al primero y menos a los de detrás; no se infunde ni sube de nivel, de momento; puede atravesar a Michelangelo.

Cerradas también, el 13 dic 2026, BA-01 a BA-10 con la recomendación:

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| BA-01 | ¿A cuántos atraviesa y con cuánto? | **Cerrada (13 dic 2026):** entero al primero y un tercio a cada uno de los 3 siguientes. Con el tope, en una fila llena nunca pasa del doble de una disparadora de nivel 5 | Cerrada | **Carmine (13 dic 2026)** |
| BA-02 | Números de partida | **Cerrada (13 dic 2026):** precio 150, vida 300, virote de 50, recarga 2,4 s, virote a 9 casillas/s. PROVISIONAL: 20,8 de daño por segundo contra uno (una disparadora de nivel 1 hace 14,3; de nivel 5, 27,7) y 41,7 con la fila llena. Se ajustan con `npm run sim` | Cerrada | **Carmine (13 dic 2026)** |
| BA-03 | ¿Cómo se dice ponerla? | **Cerrada (13 dic 2026):** "montar" (en inglés, *Set up*). "Sembrar" sigue para plantas y elementos | Cerrada | **Carmine (13 dic 2026)** |
| BA-04 | ¿Y quitarla? | **Cerrada (13 dic 2026):** igual que arrancar (la mitad de lo gastado), con el botón "Desmontar" (*Dismantle*), desde que arrancar está desbloqueado (ronda 4 del brote 3) | Cerrada | **Carmine (13 dic 2026)** |
| BA-05 | ¿Se fusionan dos ballestas? | **Cerrada (13 dic 2026):** no, de momento | Cerrada | **Carmine (13 dic 2026)** |
| BA-06 | ¿Dónde va la carta? | **Cerrada (13 dic 2026):** la quinta, al final de la bandeja, con un marco de madera y latón que la distingue de las plantas | Cerrada | **Carmine (13 dic 2026)** |
| BA-07 | ¿Cuenta para lo que crece la estatua (y el escudo de Melissa) al vaciarse? | **Cerrada (13 dic 2026):** sí, como pieza que dispara | Cerrada | **Carmine (13 dic 2026)** |
| BA-08 | ¿Se recoloca con el invento? | **Cerrada (13 dic 2026):** sí | Cerrada | **Carmine (13 dic 2026)** |
| BA-09 | Aspecto | **Cerrada (13 dic 2026) en el método:** tres propuestas en una galería nueva, `/proposals/artilugios.html` (servirá para los que vengan): a) de madera sobre un trípode de tablas, con muelle y manivela; b) sobre una rueda de carretilla, con la cuerda tensada por un resorte; c) montada en una caja de herramientas, con un pequeño cargador de virotes. Todas de madera, cuerda y latón, sin luces ni pantallas. Carmine elige al verlas. **Elegida (14 dic 2026): la a), el trípode** | Cerrada | **Carmine (13 dic 2026)** |
| BA-10 | ¿A qué brote pertenece para la regla 15? | **Cerrada (13 dic 2026):** se desbloquea en la ronda 1 del brote 6 (con el brote 6 vencido, también en los brotes 1 a 5). Ada solo la promete al caer Michelangelo (T-062) | Cerrada | **Carmine (13 dic 2026)** |

## 5. Criterios de aceptación

### Montarla

- [x] Con la ballesta desbloqueada, la carta "Ballesta" sale la quinta de la bandeja, con su precio (BA-02) y su marco de artilugio (BA-06). Se monta en una casilla vacía con el mismo gesto que una disparadora (arrastrar o tocar carta y casilla).
- [x] No se monta donde no se siembra: casilla ocupada, la de la estatua de Michelangelo, fuera del césped.
- [x] Soltar fuego, hielo o escudo sobre ella no hace nada y no cobra; arrastrar otra ballesta encima no fusiona (BA-05). Ninguna de las dos cosas rompe el gesto.
- [x] Su panel no tiene "Subir": dice "Sin nivel (de momento)". Tiene "Desmontar" con arrancar desbloqueado (BA-04), que devuelve la mitad de lo gastado, redondeado hacia abajo (75).
- [x] Se recoloca con el invento (BA-08).
- [x] El nivel base del vivero no le toca.

### Disparar

- [x] Dispara un virote por su carril cuando tiene delante un enemigo visible ya en el césped, solo durante el ataque, cada 2,4 s (BA-02).
- [x] El virote da al primer enemigo que toca con su daño entero y a cada uno de los 3 siguientes de la fila con un tercio (BA-01); después desaparece. Cada enemigo recibe un golpe por virote, aunque haya dos en el mismo punto.
- [x] Atraviesa la estatua de Michelangelo: le da entero (si es la primera) y sigue a los de detrás. Lo mismo con el escudo de Melissa cuando exista (T-065).
- [x] A los ocultos no les apunta; el virote en vuelo les da como una bala (LK-04). No da a los que están en el aire ni bajo tierra: los pasa.
- [x] Muerde, escupen y recitan a la ballesta como a cualquier cosa sembrada; Michelangelo la aplasta.
- [x] Cuenta como pieza que dispara para lo que crece la estatua al vaciarse (BA-07).

### Se ve, se oye y se aprende

- [x] Tres propuestas en `/proposals/artilugios.html` y la elegida en el juego (BA-09), animada: la cuerda se tensa durante la recarga y se suelta al disparar. Respeta los niveles gráficos (ADR-0006) y la escala de arte.
- [x] El virote se ve distinto de las semillas y deja un destello en cada enemigo que atraviesa.
- [x] Sonidos nuevos con dos o tres alternativas cada uno, para elegir de oído (regla 10): montar (madera), disparar (cuerda), el virote que da (golpe seco). Atravesar a cuatro no suena como cuatro golpes: el primero entero y los demás, flojos y escalonados.
- [x] Aviso de desbloqueo en la ronda 1 del brote 6, presentado por Ada (IN-04 de T-062), y su tour (regla 9): Boxer enseña a montarla y la mano lo hace sobre el tablero de verdad; dibujo animado en `TourPicture` con un virote que cruza una fila.
- [x] Su ficha: vida, daño, "Atraviesa: un tercio a los 3 siguientes", "Artilugio de Ada" y "Sin nivel (de momento)".

### Calidad

- [x] La regla, en un archivo nuevo de `core` (no en `combat.ts`, que está en su tope) con test: montar, disparar, atravesar con el tope, los ocultos, el aire, la estatua, desmontar y recolocar.
- [x] Sus números en un archivo nuevo de `balance/` (por ejemplo `gadgets.ts`), PROVISIONAL (regla 2).
- [x] ADR nuevo, "Artilugios" (regla 7): qué es un artilugio, cómo se guarda en `Sown`, qué reglas comparte con las plantas (vida, ser mordido, recolocar, arrancar) y cuáles no (infundir, fusionar, nivel).
- [x] `SAVE_VERSION` sube (regla 8). `Progress` no cambia.
- [x] El bot de la simulación sabe montar ballestas (por ejemplo, detrás de la estatua o donde suelen ir en fila), y la simulación de los brotes 1 a 5 se pasa con y sin ellas.
- [x] Vocabulario: "artilugio", "montar" y "desmontar" en `01-mecanicas.md` y en la regla 5 de `CLAUDE.md`; la ballesta en `mecanicas/`.
- [x] Textos en español e inglés (regla 6).
- [x] La bandeja con cinco cartas cabe en 1600 × 900, 812 × 375 y 568 × 320 sin tapar el césped ni el HUD.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: una unidad nueva que cambia el modo de juego es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos enemigos en el mismo punto:** el virote cuenta los dos, en el orden en que los toca; ninguno recibe dos golpes.
- **El primero muere con el virote:** los de detrás reciben su tercio igual.
- **Copias que nacen mientras el virote vuela:** si están más adelante en su camino, cuentan para la fila.
- **Fila de más de 4:** el quinto no recibe nada (BA-01).
- **Creeper saltando de carril:** en el aire no le da; si cae en el carril del virote por delante de él, sí.
- **Elk Cloner y el Minstrel:** sus versos le quitan vida como a una disparadora.
- **Una ballesta detrás de un muro propio:** dispara por encima, como las disparadoras.
- **Rejugar el brote 5 con el brote 6 vencido:** la estatua pierde parte de su fuerza (deja de tapar el carril del todo). Se mide en la simulación del brote 5 con ballestas.
- **Riesgo de que sea "tocha":** sobre todo con Morris (gusanos en fila por los cinco carriles) y con las copias de los Copycat. El tope de BA-01 es la red; si la simulación de los brotes 2 y 4 baja mucho de duración, se baja el tercio o el tope.
- **Riesgo de que se quede corta:** no sube de nivel y el tope de las plantas subirá algún día. Cuando suba, se revisa (quizá con mejoras en el Laboratorio de Ada).

## 7. Objetivo final con ejemplos

- **Fila de 3 Copycat de nivel 7 (326 de vida):** el virote quita 50 al primero y 17 a los otros dos.
- **Fila de 6 gusanos de Morris:** 50 al primero, 17 al segundo, tercero y cuarto; el quinto y el sexto, nada.
- **La estatua dormida con 2 Lurker detrás:** 50 a la estatua y 17 a cada Lurker, aunque estén ocultos (el virote ya vuela).
- **Desmontar una ballesta:** +75.
- **Error a evitar:** arrastrar fuego sobre la ballesta cobra 75 y no hace nada. No debe cobrar.

## 8. Cómo probarlo (QA)

1. Jugar el brote 6 en desarrollo (`?brote=6`): en la ronda 1 sale el aviso con Ada y el tour de Boxer; montar una ballesta.
2. Dejar que se junten 3 o 4 tropas en su carril y ver el virote atravesarlas, con un número de daño en cada una.
3. Arrastrar fuego y otra ballesta encima: no pasa nada y no se cobra.
4. Desmontarla: devuelve 75.
5. Con el brote 6 vencido, rejugar el brote 5: la ballesta está, y su virote pasa a través de la estatua.
6. Ver la bandeja en el móvil pequeño (568 × 320).
