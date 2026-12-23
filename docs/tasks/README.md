# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-050 | [Arte] Suelo del tablero: adiós al césped a cuadros | En espera | M | Ninguna | Ninguna (SU-01 a SU-07 cerradas); faltan la prueba de la captura y el QA en GPU y móvil |
| T-087 | [Brote] Brote 8, Code Red, en preparación: la marea y la aceleración desde la ronda 4 | Pendiente | M | Ninguna | Ninguna (CR-01 a CR-05 cerradas) |
| T-088 | [Mecánica] Inmunidad a efectos: tropas a las que el hielo no frena | Pendiente | S/M | T-087 | IE-01 a IE-05 |
| T-089 | [Jefe] Code Red, la Marea Roja: pleamar y bajamar | Pendiente | L | T-087, T-088 | CE-01, CE-02 y CE-04 a CE-07 |
| T-090 | [Historia] Se acerca la torre: Boxer y Ada en los brotes 7 y 8 | Pendiente | S | T-087 para lo del brote 8 | HV-01 a HV-03 |
| T-091 | [Arte] Las tropas de la ciudad: propuesta visual | Pendiente | L | Ninguna; antes de T-098 | TC-02 a TC-06 (se eligen en su galería) |
| T-092 | [Brote] Brote 9, Nimda, en preparación: la despedida de las tropas de siempre | Pendiente | M | T-089 | NI-04 (se elige en la galería) |
| T-093 | [Mecánica] Puertas en el césped: tropas que no llegan por la derecha | Pendiente | M/L | T-092 | PU-06 (se elige en la galería) |
| T-094 | [Jefe] Nimda, el de las Mil Puertas: cinco puertas y a cerrarlas | Pendiente | L | T-092, T-093 | NI-10 (se elige en la galería) y NI-11 |
| T-095 | [Arte] Moira: propuesta visual de su cara y su pelo | Pendiente | M | Ninguna; antes de T-096 | MO-01 a MO-04 |
| T-096 | [Historia] La torre vacía: la llegada en el brote 9 y la cinemática que cierra el viaje | Pendiente | L | T-094, T-095 | Ninguna (H-20 y TV-01 a TV-07 cerradas) |
| T-097 | [Historia] El tercer acto: la ciudad que se recupera, desde el brote 10 | Pendiente | M | T-099 | TA-02 a TA-06 |
| T-098 | [Tropas] Las tropas de la ciudad en el juego: la común, la acorazada y la que dispara | Pendiente | L | T-091 | CT-01 a CT-03 |
| T-099 | [Brote] Brote 10, Sasser, en preparación: las primeras calles | Pendiente | M | T-094, T-098 | SS-01 a SS-05 |
| T-100 | [Mecánica] El reinicio: lo que cae mientras cuenta se levanta | Pendiente | M/L | T-099 | RE-01 a RE-05 |
| T-101 | [Jefe] Sasser, el Apagón: cancelar el reinicio | Pendiente | L | T-099, T-100 | SS-06 a SS-10 |
| T-102 | [Historia] La llegada a la ciudad: las ventanas con luz | Pendiente | S/M | T-097, T-101 | LL-01 y LL-02 |

## Estados

| Estado | Significa |
|---|---|
| Pendiente | Nadie la ha empezado. |
| En curso | Alguien la está haciendo. |
| En espera | Hecha y unida a `develop`, pero sin cerrar: le faltan comprobaciones que no se pueden hacer en el momento (T-050, excepción pedida por Carmine). No sube la versión hasta cerrarse. |
| Completada | Todos sus criterios de aceptación están marcados y comprobados, y `npm test` y `npm run build` pasan. Lleva la fecha de cierre. |

El estado se escribe en dos sitios: en esta tabla y en la cabecera de la task (`**Estado:**`). Al empezar o cerrar una task se cambian los dos en el mismo commit; al cerrarla, su fila pasa a `completadas.md`.

## Tasks tentativas

Las ideas que aún no se han confirmado contra el código van en `tentative/`, con numeración `TT-xxx`, el mismo formato y estado "Tentativa" (ADR-0026). No se ejecutan: antes de pasar a esta tabla, con su número `T-`, hay que revisar el código. El paso a paso está en `tentative/README.md`.

## Lo que está abierto

En espera (26 nov 2026): T-050, el suelo del tablero. Las raíces al sol estuvieron en el juego un día; el 27 nov 2026 Carmine volvió al césped a cuadros de siempre. Falta la prueba de la captura y el QA en GPU y móvil para cerrarla. Es la primera de la diferenciación visual; después vendrán la bandeja de cartas, la mina y el muro, aún sin task. El aviso de beta (T-044) sale tras el final del último brote, hoy el 6 (Melissa, T-065); la historia de cada brote está en `../specs/04-historia.md`.

Hecho (14 dic 2026): el brote 6, Melissa, con Ada y la ballesta, ya se juega entero (T-062 a T-065, 0.21.0). Diseño en `../specs/09-brote-6-melissa.md`, con la simulación de T-065. Quedan en manos de Carmine el tope de nivel de las plantas (B6-05), el dibujo de Melissa (ML-01, hoy la a), el sobre, en `/proposals/jefes.html`) y la corneta (en el laboratorio de sonidos).

Hecho (14 dic 2026): T-071, los injertos (0.21.6). Galería de desarrollo en `/proposals/injertos.html`: chatarra sin chips con una planta dentro (regadera, tubería y carcasa), para ver si las piezas de Patty dejan de ser plantas con cara sin pasar a ser artilugios, que son de Ada. No cambia nada del juego. Queda en manos de Carmine IJ-06 (si se sigue adelante); si dice que sí, la sustitución será otra task.

Hecho (17 dic 2026): el segundo enganche del juego, el Taller de Ada y el Refugio. Diseño en `../specs/10-taller-y-refugio.md`. Lo hicieron T-073 (los engranajes y las dos mejoras de la ballesta, de 5 pasos, 0.22.0), T-074 (el Invernadero nuevo, 0.22.1), T-075 (las viñetas de "Ada confía" y el Refugio con supervivientes, sitio y semillero, 0.23.0), T-076 (encontrar supervivientes y los exploradores, 0.24.0), T-077 (el banco del taller y los recaderos, 0.25.0), T-083 (la mesa de investigación, 0.27.0) y T-081 (los ingenios de Ada, la rueda dentada y los abrojos, 0.30.0); Carmine eligió el aspecto de los ingenios (IG-09, las a)) y se quedó con sus sonidos.

Hecho (16 y 17 dic 2026), ajustes de balance: T-082 (el brote 1 en 6 rondas, 0.23.1), T-084 (el fuego y el hielo se acumulan por semilla, 0.28.3), T-085 (Chernobyl, más duro, 0.29.0) y T-086 (los brotes 2 y 3 en 7 rondas, con 150 monedas más al empezar, 0.29.2).

Hecho (16 dic 2026): el brote 7, Chernobyl, el Fundidor, ya se juega entero. Diseño en `../specs/11-brote-7-chernobyl.md`, con la simulación de T-080. Lo hicieron T-078 (el brote en preparación, 0.25.2), T-079 (el Brick, la tropa nueva, y ponerse a cubierto, 0.26.0) y T-080 (el jefe, 0.28.0). Queda en manos de Carmine el dibujo del Brick (BK-02), hoy la a), en su galería; el de Chernobyl (CH-02) lo eligió: el escarabajo.

Pendiente (22 dic 2026): el brote 8, Code Red, la Marea Roja. Diseño y simulación del borrador en `../specs/12-brote-8-code-red.md`. Orden: T-087 (el brote en preparación, con la sobrecarga y la aceleración), T-088 (la inmunidad a la ralentización), T-089 (el jefe) y T-090 (los comentarios de Boxer y Ada; los del brote 7 se pueden hacer ya). Las decisiones de T-087 están todas cerradas: se puede empezar.

Pendiente (23 dic 2026): el brote 9, Nimda, y el final del viaje. Diseño y simulación en `../specs/14-brote-9-nimda.md`. Orden: T-092 (el brote en preparación), T-093 (las puertas), T-094 (el jefe) y T-096 (la llegada a la torre y la cinemática). T-095, la cara de Moira, se puede hacer cuando se quiera, pero antes de T-096. El 23 dic 2026 Carmine cerró las reglas, los niveles (del 5 al 8 y 9 para la escolta) y el guion; quedan los dibujos y NI-11.

Pendiente (23 dic 2026): el brote 10, Sasser, el primero de la ciudad. Diseño y simulación en `../specs/15-brote-10-sasser.md`. Orden: T-091 (elegir las tropas), T-098 (meterlas en el juego), T-099 (el brote en preparación), T-097 (la ciudad), T-100 (el reinicio), T-101 (el jefe) y T-102 (la llegada). Lo primero que hay que decidir son los niveles de las tropas, SS-03.

Plan (22 y 23 dic 2026): los brotes 10 a 26, con la ciudad, las tropas nuevas, las voladoras, la derrota obligada del brote 12, la noche, el Tirachinas y los jefes humanoides, en `../specs/13-la-ciudad-y-el-final.md`. Lo siguiente que hay que diseñar es el Tirachinas y el brote 11, Blaster.

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.