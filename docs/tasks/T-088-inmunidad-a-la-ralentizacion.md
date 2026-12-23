# [Mecánica] Inmunidad a efectos: tropas a las que el hielo no frena

- **Estado:** Completada (23 dic 2026, 0.31.11)
- **Prioridad:** Media
- **Tamaño estimado:** S/M (orientativo)
- **Depende de:** T-087
- **Bloquea a:** T-089
- **Origen:** conversación de diseño del 22 dic 2026; diseño en `docs/specs/12-brote-8-code-red.md`

## 1. Contexto

Lo nuevo del brote 8. Carmine quiere que los enemigos ganen inmunidad a efectos; en este brote, a la ralentización. Conviene hacerla general, porque más adelante otro brote puede ser inmune a la quemadura.

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- La ralentización llega por dos sitios, los dos en `src/game/core/combat.ts`: la semilla de hielo (`applyBulletEffect`, línea 231) y la mina de hielo (`refreshSlow` al estallar, línea 1069). No hay más: ni la rueda ni los abrojos frenan.
- La disparadora de hielo frena un 10 % por semilla hasta el 30 % (`ICE.bulletSlow`); la mina, un 70 % durante 4 s y sin daño (`ICE.blastDamage`, 0).
- La disparadora de hielo pega un 10 % menos y aguanta un 10 % más que una normal (T-069): contra una tropa inmune solo le queda la desventaja.
- El muro de hielo es un invento que **para**, no frena: no usa nada de lo anterior.
- El Brick ya avisa de algo parecido: las semillas rebotan en su plancha. Es la referencia de cómo se ve.
- Una mecánica que no se desbloquea no es una `Feature` y no lleva tour: la sobrecarga se cuenta con el aviso de ronda y una línea bajo la barra.
- `combat.ts` está en su tope de líneas (`SIZE_LIMITS`).

## 2. Objetivos

- **Que el hielo no frene a las tropas del brote 8,** ni con semillas ni con minas.
- **Que se entienda en la primera semilla:** el jugador ve que rebota y por qué.
- **Que nadie tire monedas a ciegas:** la carta lo dice antes de sembrar.
- **Que sirva para otros efectos** sin volver a escribirla.

## 3. Alcance

**Incluye:** la inmunidad declarada por el brote, como la sobrecarga; la regla pura con test; cómo se ve en el enemigo; la marca en la carta de hielo; la ficha del enemigo, de la disparadora de hielo y de la mina; un sonido; el aviso de la ronda 1; el catálogo; las docs (`mecanicas/enemigos.md` y `mecanicas/plantas.md`).

**No incluye:** que el jefe la pierda en la bajamar (T-089); inmunidad a la quemadura (solo se deja preparada); que una tropa suelta sea inmune y las demás no; cambiar los números del hielo.

## 4. Decisiones (cerradas)

Cerrado por Carmine el 22 dic 2026: en el brote 8 las tropas son inmunes a la ralentización. El 23 dic 2026 cerró las cinco con la recomendación, la a); en IE-04, "la primera vez de cada tropa" es una vez por enemigo.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IE-01 | ¿Quién es inmune? | a) Todas las tropas del brote, desde la ronda 1. b) Solo el acorazado y el Brick. c) Los gusanos la ganan en la ronda 4, al asomarse el jefe | a): una regla para todo el brote se aprende una vez | Carmine |
| IE-02 | ¿Qué pasa con la mina de hielo? | a) Se puede sembrar; estalla y no hace nada, y la carta avisa antes. b) La carta se apaga en este brote | a): bloquearla quita la jugada de guardarla para la bajamar del jefe | Carmine |
| IE-03 | ¿Y el muro de hielo? | a) Sigue parando: es una pared, no un efecto. b) Lo atraviesan | a) | Carmine |
| IE-04 | Cómo se ve | a) Un copo que se rompe contra el enemigo y la palabra "Inmune" la primera vez de cada tropa. b) Un aura fija. c) Un icono sobre la cabeza | a): el aura ya significa nivel, y con 60 enemigos los iconos ensucian | Carmine |
| IE-05 | El aviso en la carta de hielo | a) Un copo tachado en la esquina durante todo el brote y una línea al cogerla: "Aquí el hielo no frena". b) Solo el aviso de la ronda 1 | a) | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] En el brote 8, una semilla de hielo hace su daño y no frena; la quemadura funciona igual.
- [x] Una mina de hielo estalla, deja la casilla libre y no frena a nadie (IE-02).
- [x] El muro de hielo se porta como en los demás brotes (IE-03).
- [x] Las tropas inmunes muerden y avanzan a su paso entero con cualquier cantidad de hielo.
- [x] En los brotes 1 a 7 no cambia nada, también al rejugarlos con el 8 vencido (regla 15; hay test).
- [x] Un brote dice a qué es inmune con una lista de efectos. Un test prueba la regla con la quemadura, aunque ningún brote la use.

### Se ve, se oye y se cuenta

- [x] La primera semilla de hielo que da a cada tropa enseña lo de IE-04. No se repite en cada impacto.
- [x] El tinte azul del frenado no sale nunca en una tropa inmune.
- [x] La carta de hielo lleva la marca de IE-05 solo en brotes con esa inmunidad.
- [x] La ficha del enemigo dice "Inmune a la ralentización". La de la disparadora y la mina de hielo, que en este brote no frenan.
- [x] El aviso de la ronda 1 lo cuenta junto a la barra, en una frase cada cosa.
- [x] Un sonido corto de rebote, con alternativas en el laboratorio (regla 10), que no suena más de una vez cada pocas décimas aunque den veinte semillas.
- [x] Respeta los niveles gráficos: en Bajo queda la palabra, sin trozos de copo.

### Calidad

- [x] La regla va en un archivo propio de `core`, pura y con test. `combat.ts` no crece.
- [x] Si cambia la forma de la partida guardada, sube `SAVE_VERSION` (regla 8).
- [x] La simulación compara un bot de hielo y uno de fuego en el brote 8.
- [x] Textos en español e inglés (regla 6): "Inmune", *Immune*.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Disparadora con hielo, 3 cañones y nivel 5:** sigue pegando, un 10 % menos que una normal. No es inútil, es peor. La ficha lo dice sin dramatizar.
- **Una tropa quemada y con hielo encima:** arde y no se frena.
- **El Brick:** las semillas de hielo le hacen la mitad de daño y tampoco lo frenan.
- **Riesgo de que parezca un fallo:** si el jugador ve el copo y la tropa no se frena sin explicación, lo reportará como error. Por eso el aviso va en tres sitios.
- **Riesgo de quitarle al jugador su juguete:** solo dura un brote y el jefe le devuelve una ventana (T-089).
- **No cuenta como dificultad:** en la simulación del borrador, un bot de hielo gana igual con inmunidad o sin ella (spec 12).

## 7. Objetivo final con ejemplos

- **Semilla de hielo de nivel 5 contra un gusano:** pierde la vida que toca, un copo se rompe contra él, dice "Inmune" y sigue a su paso.
- **Mina de hielo entre cuatro gusanos:** estalla, los cuatro siguen igual.
- **Muro de hielo delante de una oleada:** la oleada se para a morderlo.
- **Error a evitar:** un gusano del brote 1 que no se frena porque el jugador ya venció al brote 8.

## 8. Cómo probarlo (QA)

1. `?brote=8`, coger la carta de hielo y leer el aviso.
2. Infundir hielo y ver la primera semilla sobre cada tipo de tropa.
3. Sembrar una mina de hielo en medio de un grupo.
4. Lanzar el muro de hielo.
5. Tocar un gusano y leer su ficha.
6. `?brote=1`: el hielo frena como siempre.

## 9. Cómo quedó

- **Regla** en `src/game/core/immunity.ts`: `immunitiesOf` dice a qué es inmune la partida y `applyEffect` es el único camino por el que la quemadura y la ralentización llegan a un enemigo. `Enemy.resisted` apunta lo ya enseñado; `SAVE_VERSION` 33.
- **Vista:** `resistArt.ts` y `resistView.ts`. Se ve también en el catálogo de tropas, con el botón "Hielo" en el brote 8.
- **La ficha del Brick** no nombra el hielo en este brote: decía que le llegaba entero.
- **En pantalla compacta,** la línea de la carta baja por debajo de "Empieza en" y espera a que se vaya el aviso de la ronda.
- **Simulación** en la spec 12: con nivel base 5, todo fuego gana 20 de 20 y todo hielo, 12 de 20.
- **Queda en manos de Carmine** elegir de oído el sonido `resist`, con sus alternativas en `/tests/sonidos.html`.
