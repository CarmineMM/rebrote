# [Artilugios] El paraguas: la primera montura

- **Estado:** Completada (30 dic 2026, 0.47.0)
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-117
- **Bloquea a:** T-121, T-122 y T-123
- **Origen:** decidido por Carmine el 15 y el 22 dic 2026; diseño en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

Un paraguas de chapa que Ada pone encima de una planta o de un artilugio. No gasta casilla ni elemento. Para lo que cae de arriba, no los mordiscos. Es la primera de una familia nueva, las monturas. Tiene vida, y cada cosa que le cae le quita la suya; y tiene nivel, del 1 al 5, que se sube en el Taller de Ada (Carmine, 30 dic 2026; antes iba a contar 5 golpes).

Hoy (comprobado el 30 dic 2026, en 0.46.0):

- Todo lo que se pone en el tablero ocupa una casilla (`Sown`, `src/game/core/match.ts:109`). No existe nada que vaya encima.
- Infundir arrastra una carta sobre una planta, y ahí ya se decide qué casillas valen (`cardPlay`, `match.ts:447`).
- Dropper no le suelta cargas a la antiaérea (`firePower` 0): encima de ella, el paraguas espera a la gota de Chernobyl y a Slammer.
- Lo que cae encima hoy: la carga de Dropper (`fallPayloads`), la gota de Chernobyl (`meltCell` con `spitLanded`), Creeper al aterrizar (`slamDamage`), Michelangelo y Melissa entre rondas (`landStatue`) y Melissa en su pelea (`stepFlight`). Brain no golpea nada al caer.
- `GadgetKind` es la ballesta y el Tirachinas (`src/game/core/gadgets.ts:17`): los dos disparan y ocupan casilla. El paraguas no es uno de ellos.
- La gota de Chernobyl funde la casilla con lo que haya (`meltCell`, `src/game/core/smelter.ts:245`).
- Fusionar crea una planta nueva a partir de dos (`fusedPlant`, `src/game/core/sownActions.ts:169`); recolocar la mueve (`relocatePlant`, `src/game/core/powers.ts:308`); arrancar devuelve la mitad (`uprootSown`, `sownActions.ts:299`).

## 2. Objetivos

- **Que se lea de un vistazo** qué está cubierto y cuánto le queda.
- **Que cubrir sea un gesto que ya se sabe:** el de infundir.
- **Que deje la puerta abierta** a más monturas sin rehacer nada.

## 3. Alcance

**Incluye:** las monturas como familia, con su ADR; el paraguas, con su vida; sus 5 niveles en el Taller de Ada; su aspecto en tres propuestas, que Carmine ve antes de seguir con lo visual; lo que para y lo que no; el rebote de Michelangelo y Melissa; qué pasa al fusionar, recolocar, arrancar y caer; el tour, los sonidos y la ficha; el bot; un parámetro de desarrollo para tenerlo.

**No incluye:** el rebote de Slammer (T-123); otras monturas; cómo lo consigue el jugador (T-121 y T-122).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| PG-01 | Qué es | **Cerrada (15 y 23 dic 2026):** una montura, sin gastar casilla ni elemento, para lo que cae de arriba. También para la gota de Chernobyl | Cerrada | **Carmine (23 dic 2026)** |
| PG-02 | ¿Se gasta? | **Cerrada:** tiene vida, 3000 en el nivel 1. El golpe que lo rompe también lo para entero | Cerrada | **Carmine (30 dic 2026)** |
| PG-03 | Precio | **Cerrada:** 75 monedas en todos los niveles. PROVISIONAL | Cerrada | **Carmine (30 dic 2026)** |
| PG-04 | ¿Para a un jefe entero que cae encima (Creeper, Michelangelo, Melissa)? | **Cerrada:** sí, y le cuesta mucha vida. Michelangelo y Melissa rebotan: vuelven a la casilla de la que salieron y no avanzan | Cerrada | **Carmine (30 dic 2026)** |
| PG-05 | ¿Qué verbo se usa? | **Cerrada:** "Cubrir" (*Cover*) | Cerrada | **Carmine (30 dic 2026)** |
| PG-06 | ¿Se puede poner uno nuevo encima de uno gastado? | **Cerrada:** sí, y queda nuevo. Si está entero, la carta vuelve sin gastar | Cerrada | **Carmine (30 dic 2026)** |
| PG-07 | ¿Para lo que llega de frente por el aire? | **Cerrada (28 dic 2026):** no, solo lo que cae de arriba (el 15 dic se pensó también como escudo) | Cerrada | **Carmine (28 dic 2026)** |
| PG-08 | ¿Cuánto le quita cada cosa? | **Cerrada:** la tabla de abajo. PROVISIONAL | Cerrada | **Carmine (30 dic 2026)** |
| PG-09 | ¿Tiene nivel? | **Cerrada:** 5, permanentes, en el Taller de Ada y con engranajes: 120, 200, 300 y 440 (1060). Vida: 3000, 4200, 5880, 8232 y 16.464. PROVISIONAL | Cerrada | **Carmine (30 dic 2026)** |
| PG-10 | ¿Cómo es? | **Cerrada:** a), el paraguas de chapa. Fueron tres propuestas en `/proposals/paraguas.html`: a) un paraguas de chapa de cinco gajos, b) un abanico de cinco palas sobre una rueda dentada y c) un sombrero con cinco lengüetas, sin palo | Cerrada | **Carmine (30 dic 2026)** |
| PG-11 | ¿Le suma vida la investigación "Artilugios más resistentes" (T-128)? | **Cerrada:** sí, porque es de Ada: 200 por nivel de la pasiva, hasta 1000. En el nivel 1 del paraguas, de 3000 a 4000 | Cerrada | **Carmine (30 dic 2026)** |

**Lo que le quita cada cosa, y cuántas para** (contando la que lo rompe):

| Qué cae | Vida que le quita | Nivel 1 (3000) | 2 (4200) | 3 (5880) | 4 (8232) | 5 (16.464) |
|---|---|---|---|---|---|---|
| Carga de Dropper de nivel 10 | 329, lo que a una planta | 10 | 13 | 18 | 26 | 51 |
| Carga de Dropper de nivel 13 | 975, lo que a una planta | 4 | 5 | 7 | 9 | 17 |
| Slammer (T-123) | 500 | 6 | 9 | 12 | 17 | 33 |
| Michelangelo, Melissa | 2950 | 2 | 2 | 2 | 3 | 6 |
| Creeper | 3500 | 1 | 2 | 2 | 3 | 5 |
| Gota de Chernobyl | 20.000 | 1 | 1 | 1 | 1 | 1 |

Carmine quiere que Michelangelo y Melissa lo rompan al segundo golpe casi sin importar su nivel. Primero fueron 2800; subió a 2950 el mismo día para que también sea así en el nivel 3. En el 4 hacen falta tres. Con más de 3000, el de nivel 1 se rompería al primero. La tabla no cuenta "Artilugios más resistentes" (PG-11).

## 5. Criterios de aceptación

### Cubrir

- [x] Se arrastra la carta sobre una disparadora, la antiaérea, la ballesta o el Tirachinas. Las casillas que valen se marcan.
- [x] Encima de una casilla vacía, una mina, un muro o un bloque del muro de hielo no entra, y la carta vuelve sin gastar. Tampoco sobre un paraguas entero (PG-06).
- [x] Sobre uno gastado, sí: cuesta lo mismo y queda nuevo.
- [x] No cambia nada de lo de abajo: dispara igual, conserva su elemento y se le puede infundir después.
- [x] Se puede poner en la preparación y en el ataque.

### Parar

- [x] Para la carga de una Dropper: la planta no pierde nada y el paraguas pierde lo que habría perdido ella.
- [x] Para la gota de Chernobyl: la casilla no se funde. La que él pisa, sí: eso no cae de arriba.
- [x] Para el aterrizaje de Creeper.
- [x] Michelangelo y Melissa rebotan: la planta se queda y ellos vuelven a la casilla de la que salieron.
- [x] No para nada más: ni mordiscos, ni escupitajos, ni versos, ni los disparos de Spotter y Blaster.
- [x] El golpe que lo rompe no le llega a la planta. El siguiente, sí.

### El nivel

- [x] Del 1 al 5, permanente, en el Taller de Ada y con engranajes. Su ficha solo sale si el jugador tiene el paraguas.
- [x] La partida lleva el nivel con que empezó, como las mejoras de la ballesta (EN-09).
- [x] "Artilugios más resistentes" le suma su vida (PG-11).

### Qué pasa con la planta

- [x] Recolocar la lleva con su paraguas.
- [x] Al fusionar dos, queda el paraguas al que le queda más vida.
- [x] Al arrancar, el paraguas se pierde y no devuelve nada. El botón lo dice.
- [x] Si la planta cae por un mordisco, el paraguas cae con ella.

### Se ve, se oye y se cuenta

- [x] Tapa la planta sin esconder la cara, el nivel ni el elemento.
- [x] Tiene cinco varillas y se rompe una por cada quinto de vida perdido: se cuenta sin números y sin color.
- [x] El panel y la ficha dicen su nivel y su vida: "Paraguas nivel 2: 1800 de 4200".
- [x] Tour (regla 9): arrastrarlo sobre una planta. Sonidos con dos alternativas (regla 10): abrirse, parar y romperse.

### Calidad

- [x] ADR nuevo: las monturas como familia (regla 7).
- [x] "Montura" y "cubrir" en el vocabulario: `01-mecanicas.md` y la regla 5 de `CLAUDE.md`.
- [x] La regla, pura y con test, en su archivo. Números en `balance`, PROVISIONAL.
- [x] Rejugados con él, los brotes 1, 5, 6 y 7 salen algo más fáciles y nunca más difíciles (con bots, nunca más difíciles; más fácil solo se nota en el 1 y el 6, y del 5 y el 7 la simulación no dice nada). En el 2, el 3 y el 4 no para nada: dan lo mismo.
- [x] Sube `SAVE_VERSION` (regla 8). Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [x] Versión subida (regla 12: pieza nueva, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos cargas a la vez con poca vida:** la primera lo rompe y la segunda le da a la planta.
- **Un jefe que aparece y no viene de ninguna casilla** (Michelangelo y Melissa en la ronda 1) no tiene a dónde rebotar: cae en otra casilla de su columna.
- **Una planta dormida por Blaster** sigue cubierta.
- **La planta con escudo y paraguas** lleva los dos, y cada uno para lo suyo. Es lo que más confunde: el tour tiene que decirlo en una frase.
- **Que no se parezca a una planta con hoja de paraguas.** Es chapa, varillas y remaches de Ada.
- **El dibujo en móvil.** Encima de la planta ya van el nivel, la burbuja de sueño y las llamas.

## 7. Objetivo final con ejemplos

- **Una disparadora de nivel 10 con paraguas, y tres cargas de 329:** sigue con su vida entera y al paraguas de nivel 1 le quedan 2013 de 3000.
- **Un gusano la muerde:** pierde vida como siempre.
- **Error a evitar:** arrastrar el paraguas a una casilla vacía y perder 75 monedas.

## 8. Cómo probarlo (QA)

1. Cubrir una disparadora infundida y soltarle cargas hasta que se rompa, y una más.
2. Fusionarla, recolocarla y arrancarla con el paraguas puesto.
3. Rejugar la final de Chernobyl con dos paraguas en su carril.
4. Mirarlo en 568 × 320 y en gris.
