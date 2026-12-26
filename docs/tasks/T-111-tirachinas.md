# [Artilugios] El Tirachinas: la regla, la carta y el aspecto

- **Estado:** Completada (26 dic 2026, 0.39.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-112 y T-113
- **Origen:** decidido por Carmine el 15 y el 23 dic 2026; diseño y simulación en `docs/specs/17-tirachinas.md`

## 1. Contexto

La horquilla de Ada con la liana de Patty: lanza vainas en arco por encima de los escudos, no da a lo pegado y se infunde. Es la que, con mejoras, irá sustituyendo a la disparadora. Esta task trae la pieza; se consigue en T-113. Hasta entonces solo se lleva en desarrollo.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Un artilugio nuevo es un `GadgetKind` más (`GADGET_SET`, `src/game/core/gadgets.ts:18`), con su miembro de `Sown`, su `Feature` con su tour, su carta, su vista y sus números (ADR-0030).
- **Un artilugio ni se infunde ni le toca el nivel base** (`cardPlay`, `src/game/core/match.ts`; BA-05). El Tirachinas sí a las dos cosas: es el primero a medias entre planta y artilugio. La ADR-0030 dice que se revisa al llegar el segundo.
- Las cartas salen en el orden de `CARDS` (`src/game/core/rounds.ts:423`). La ballesta es la quinta.
- El daño en zona de hoy es circular y alcanza a otros carriles (`explode`, `blastGrenade`). Aquí la zona es del carril.
- `combat.ts` está casi en su tope; `match.ts` mide 752 líneas y `rounds.ts`, 771, con un máximo de 800.
- Las mejoras de la ballesta se prueban con `?taller=3,5` (`upgradesFromParam`, `src/game/core/workshop.ts:217`).

## 2. Objetivos

- **Una pieza que cambia dónde se pone cada cosa:** va detrás y necesita algo delante.
- **Que sirva contra lo que se cubre:** el Brick y su fila.
- **Que recién hecho no sea mejor que lo que sustituye.**

## 3. Alcance

**Incluye:** la regla en `core` con test; infundirlo; la carta, tres propuestas de aspecto, la vaina, su panel y su ficha; su tour; sus sonidos; el bot y la simulación; la partida guardada; el ADR; un parámetro de desarrollo para llevarlo con sus pasos (p. ej. `?tirachinas=2,3`); las docs (`mecanicas/artilugios.md`).

**No incluye:** elegir 5 cartas (T-112); investigarlo, mejorarlo y el "¡Nuevo!" (T-113); que lo elijan los jugadores antes de eso.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TI-01 | Sus números | 200 monedas, 300 de vida, 150 de daño con nivel base 1, 3,2 s de recarga, 0,9 s de vuelo. No da a menos de 2 casillas. Zona de 0,9 casillas en su carril: el primero, todo; los demás, la mitad | **Cerrada (26 dic 2026):** así, PROVISIONAL | **Carmine (26 dic 2026)** |
| TI-02 | ¿Cuánto cuesta infundirlo y qué hace? | a) 150, el doble que una disparadora de un cañón: el fuego quema y el hielo frena a todos los de la zona, como una semilla de su nivel; el escudo le dobla la vida y para lo de detrás. b) 75 | **Cerrada (26 dic 2026):** a), 150 con cualquier elemento; al arrastrar uno sembrado se paga lo que falta. Se mide en la simulación | **Carmine (26 dic 2026)** |
| TI-03 | ¿Apunta a la estatua dormida de Michelangelo y al escudo de Melissa? | a) No, si detrás hay alguien: lanza por encima. Si no hay nadie más, sí. b) Como la ballesta, siempre | **Cerrada (26 dic 2026):** a) | **Carmine (26 dic 2026)** |
| TI-04 | Su nombre en inglés | a) *Slingshot*. b) *Catapult* | **Cerrada (26 dic 2026):** a), *Slingshot*; en el código, `slingshot` | **Carmine (26 dic 2026)** |
| TI-05 | Aspecto | Tres propuestas en `/proposals/artilugios.html`: a) una horquilla de rama clavada en una caja de herramientas, con la liana viva y hojas que se mueven; b) una horquilla de tubería de latón sobre un trípode, con la liana trenzada; c) dos llaves inglesas cruzadas, con la liana atada entre ellas | **Cerrada (26 dic 2026):** a), la rama en la caja. Las otras dos se quedan en la galería | **Carmine (26 dic 2026)** |

## 5. Criterios de aceptación

### Montarlo

- [x] Su carta es la sexta, con marco de artilugio y una hoja que dice que también es de Patty. Se monta en una casilla vacía con el gesto de siempre y cuesta lo de TI-01.
- [x] Nace en el nivel base de la partida. No sube de nivel ni se fusiona: soltarle otro encima no hace nada ni cobra.
- [x] Se infunde una vez con fuego, hielo o escudo (TI-02), arrastrando la carta o un elemento sembrado, como una disparadora.
- [x] Se desmonta por la mitad de lo gastado, infusión incluida. Se recoloca con el invento.

### Lanzar

- [x] Apunta al primer enemigo de su carril que esté a 2 casillas o más, a la vista y en el césped. Lo que esté más cerca no cuenta: salta al siguiente.
- [x] La vaina tarda 0,9 s y sigue a su blanco. Si cae antes, revienta donde estaba.
- [x] Al reventar, el blanco se lleva todo el daño y los demás de su carril a 0,9 casillas o menos, la mitad. A los otros carriles no llega.
- [x] Pasa por encima del Brick y le hace el daño entero. Alcanza a quien va a cubierto detrás si está en la zona.
- [x] No da a lo que está en el aire ni bajo tierra. A los ocultos no les apunta, pero la zona les da.
- [x] El daño crece con el nivel base igual que el de la disparadora.
- [x] A toda marcha y el impulso de recolocar le valen como a todo lo que dispara, y cuenta para lo que crece la estatua (BA-07).
- [x] Los enemigos lo atacan como a todo lo sembrado.

### Se ve, se oye y se aprende

- [x] La liana se estira durante la recarga. La vaina se ve subir y caer, con su sombra en el suelo, que dice dónde va a dar.
- [x] Con un enemigo pegado y ninguno lejos, se ve que no puede: la liana no se estira.
- [x] Su ficha dice el daño, la recarga, la zona y "No alcanza a lo que tiene pegado".
- [x] Su tour (regla 9), en la primera preparación en que se lleva: ponerlo detrás de algo. Sin el aviso "¡YA LO TIENES!": no tiene presentación.
- [x] Sonidos con alternativas (regla 10): montar, tensar, soltar y reventar.

### Calidad

- [x] La regla, en un archivo propio de `core`, con test. Números en `balance`, PROVISIONAL (regla 2).
- [x] ADR nuevo, o ADR-0030 al día (regla 7): un artilugio que se infunde y al que le toca el nivel base.
- [x] La partida guardada lleva los montados y las vainas en vuelo; sube `SAVE_VERSION` (regla 8).
- [x] El bot sabe usarlo. Simulación en los brotes 1 a 11 con y sin él, sin mejorar y con todo, y también infundido.
- [x] **Una ballesta entera sigue mereciendo su hueco** frente a un Tirachinas entero en al menos dos brotes. Si no, se baja la zona.
- [x] Textos en español e inglés (regla 6). Vocabulario en `01-mecanicas.md`.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

### Después de cerrarla

- **Los sonidos:** cerrados por Carmine el 26 dic 2026. Al soltar la liana suena la alternativa 1 (0.39.2); montar, tensar y reventar se quedan como estaban.
- **El precio:** recién hecho ganaba a la tercera columna de disparadoras en Code Red y en Blaster. Carmine lo subió de 200 a 250 monedas en 0.39.1 (26 dic 2026; números en la spec 17).

## 6. Casos límite y riesgos

- **El blanco cruza la distancia mínima con la vaina en el aire:** le da igual. La distancia solo cuenta al apuntar.
- **Skipper que salta mientras vuela la vaina:** revienta donde estaba.
- **Copias de los Copycat:** las que nacen en la zona después de reventar no reciben nada.
- **Creeper en el aire o Blaster escondido:** no les apunta.
- **Con hielo se parece a la planta catapulta de hielo de Plantas contra Zombies.** Que lo que lanza sea una vaina que se abre en semillas, no una bola.
- **Rejugar los primeros brotes:** los revienta, como ya hace una disparadora de nivel base 10. Se anota, no se toca.

## 7. Objetivo final con ejemplos

- **Nivel base 6, tres Capper en fila pegados:** 725 al primero y 362 a cada uno de los otros dos.
- **Un Brick con dos Spotter detrás:** el Brick se lleva todo, sin la mitad que para su escudo; el Spotter pegado, la mitad.
- **Un Lid en la casilla de al lado y nadie más:** no lanza.
- **Error a evitar:** que dispare a lo pegado cuando tiene fuego. La infusión no cambia el alcance.

## 8. Cómo probarlo (QA)

1. En desarrollo, llevarlo al brote 10 con el parámetro nuevo y montar uno detrás de un muro.
2. Dejar que un Brick llegue con fila y ver los números de daño.
3. Infundir uno con hielo y otro con fuego.
4. Quitar lo de delante y ver que se queda sin poder lanzar.
