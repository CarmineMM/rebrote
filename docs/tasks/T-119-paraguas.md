# [Artilugios] El paraguas: la primera montura

- **Estado:** Pendiente
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-117
- **Bloquea a:** T-121, T-122 y T-123
- **Origen:** decidido por Carmine el 15 y el 22 dic 2026; diseño en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

Un paraguas de chapa que Ada pone encima de una planta o de un artilugio. No gasta casilla ni elemento. Para lo que cae de arriba, no los mordiscos. Es la primera de una familia nueva, las monturas.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Todo lo que se pone en el tablero ocupa una casilla (`Sown`, `src/game/core/match.ts:109`). No existe nada que vaya encima.
- Infundir arrastra una carta sobre una planta, y ahí ya se decide qué casillas valen (`cardPlay`, `match.ts:447`).
- `GadgetKind` es la ballesta y el Tirachinas (`src/game/core/gadgets.ts:17`): los dos disparan y ocupan casilla. El paraguas no es uno de ellos.
- La gota de Chernobyl funde la casilla con lo que haya (`meltCell`, `src/game/core/smelter.ts:245`).
- Fusionar crea una planta nueva a partir de dos (`fusedPlant`, `src/game/core/sownActions.ts:169`); recolocar la mueve (`relocatePlant`, `src/game/core/powers.ts:308`); arrancar devuelve la mitad (`uprootSown`, `sownActions.ts:299`).

## 2. Objetivos

- **Que se lea de un vistazo** qué está cubierto y cuánto le queda.
- **Que cubrir sea un gesto que ya se sabe:** el de infundir.
- **Que deje la puerta abierta** a más monturas sin rehacer nada.

## 3. Alcance

**Incluye:** las monturas como familia, con su ADR; el paraguas; su aspecto en tres propuestas; lo que para y lo que no; qué pasa al fusionar, recolocar, arrancar y caer; el tour, los sonidos y la ficha; el bot.

**No incluye:** el rebote de Slammer (T-123); otras monturas; mejoras en el Taller.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| PG-01 | Qué es | **Cerrada (15 y 23 dic 2026):** una montura, sin gastar casilla ni elemento, para lo que cae de arriba. También para la gota de Chernobyl | Cerrada | **Carmine (23 dic 2026)** |
| PG-02 | ¿Se gasta? | a) Aguanta 5 golpes y se rompe. b) Dura toda la partida | a): con b), ponerlo una vez en cada planta acaba con las voladoras. Es lo que se simuló | Carmine |
| PG-03 | Precio | 75 monedas | Así, PROVISIONAL | Carmine |
| PG-04 | ¿Para a un jefe entero que cae encima (Creeper, Brain, Michelangelo, Melissa)? | a) No. b) Sí | a): solo Slammer rebota, porque es minúsculo. Y así no cambian los brotes 1 a 6 | Carmine |
| PG-05 | ¿Qué verbo se usa? | a) "Cubrir" (*Cover*). b) "Montar", como los artilugios | a): "montar" ya significa ponerlo en una casilla (regla 5) | Carmine |
| PG-06 | ¿Se puede poner uno nuevo encima de uno gastado? | a) Sí, y lo deja nuevo. b) No, hasta que se rompa | a): deja preparar el jardín antes de la final | Carmine |
| PG-07 | ¿Para lo que llega de frente por el aire? | **Cerrada (28 dic 2026):** no, solo lo que cae de arriba (el 15 dic se pensó también como escudo) | Cerrada | **Carmine (28 dic 2026)** |

## 5. Criterios de aceptación

### Cubrir

- [ ] Se arrastra la carta sobre una disparadora, la antiaérea, la ballesta o el Tirachinas. Las casillas que valen se marcan.
- [ ] Encima de una casilla vacía, una mina, un muro o un bloque del muro de hielo no entra, y la carta vuelve sin gastar.
- [ ] No cambia nada de lo de abajo: dispara igual, conserva su elemento y se le puede infundir después.
- [ ] Se puede poner en la preparación y en el ataque.

### Parar

- [ ] Para la carga de una Dropper: la planta no pierde nada y el paraguas pierde un golpe.
- [ ] Para la gota de Chernobyl: la casilla no se funde.
- [ ] No para nada más: ni mordiscos, ni escupitajos, ni versos, ni los disparos de Spotter y Blaster.
- [ ] Al quinto golpe se rompe. El sexto ya le da a la planta.

### Qué pasa con la planta

- [ ] Recolocar la lleva con su paraguas.
- [ ] Al fusionar dos, queda el paraguas al que le quedan más golpes.
- [ ] Al arrancar, el paraguas se pierde y no devuelve nada. El botón lo dice.
- [ ] Si la planta cae por un mordisco, el paraguas cae con ella.

### Se ve, se oye y se cuenta

- [ ] Tapa la planta sin esconder la cara, el nivel ni el elemento.
- [ ] Cada golpe deja una varilla rota: se cuenta sin números y sin color.
- [ ] El panel y la ficha dicen "Paraguas: aguanta 3 más".
- [ ] Tour (regla 9): arrastrarlo sobre una planta. Sonidos con dos alternativas (regla 10): abrirse, parar y romperse.

### Calidad

- [ ] ADR nuevo: las monturas como familia (regla 7).
- [ ] "Montura" y "cubrir" en el vocabulario: `01-mecanicas.md` y la regla 5 de `CLAUDE.md`.
- [ ] La regla, pura y con test, en su archivo. Números en `balance`, PROVISIONAL.
- [ ] El brote 7 rejugado con él sale algo más fácil y nunca más difícil. Los brotes 1 a 6 dan lo mismo.
- [ ] Sube `SAVE_VERSION` (regla 8). Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [ ] Versión subida (regla 12: pieza nueva, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos cargas a la vez con un golpe de sobra:** la primera lo rompe y la segunda le da a la planta.
- **Una planta dormida por Blaster** sigue cubierta.
- **La planta con escudo y paraguas** lleva los dos, y cada uno para lo suyo. Es lo que más confunde: el tour tiene que decirlo en una frase.
- **Que no se parezca a una planta con hoja de paraguas.** Es chapa, varillas y remaches de Ada.
- **El dibujo en móvil.** Encima de la planta ya van el nivel, la burbuja de sueño y las llamas.

## 7. Objetivo final con ejemplos

- **Una disparadora de nivel 10 con paraguas, y tres cargas de 329:** sigue con su vida entera y al paraguas le quedan 2.
- **Un gusano la muerde:** pierde vida como siempre.
- **Error a evitar:** arrastrar el paraguas a una casilla vacía y perder 75 monedas.

## 8. Cómo probarlo (QA)

1. Cubrir una disparadora infundida y soltarle seis cargas.
2. Fusionarla, recolocarla y arrancarla con el paraguas puesto.
3. Rejugar la final de Chernobyl con dos paraguas en su carril.
4. Mirarlo en 568 × 320 y en gris.
