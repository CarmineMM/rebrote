# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-050 | [Arte] Suelo del tablero: adiós al césped a cuadros | En espera | M | Ninguna | Ninguna (SU-01 a SU-07 cerradas); faltan la prueba de la captura y el QA en GPU y móvil |
| T-073 | [Taller] Engranajes y el Taller de Ada: la cuerda y el virote de la ballesta | Pendiente | L | Ninguna | Ninguna (EN-01 a EN-09 cerradas: 5 pasos por mejora) |
| T-074 | [Invernadero] El Invernadero nuevo: sitio para el Taller y el Refugio | Pendiente | L | T-073 | IV-01 a IV-03 (se elige entre tres maquetas) |
| T-075 | [Refugio] Ada confía: llegan los supervivientes, el sitio y el semillero | Pendiente | L | T-073, T-074 | SV-01 a SV-04 (con recomendación) |
| T-076 | [Refugio] Encontrar supervivientes, los exploradores y mandar a alguien a otro refugio | Pendiente | L | T-075 | EX-01 a EX-03 y MR-01 a MR-04 (con recomendación); RF-12 cerrada |
| T-077 | [Refugio] El banco del taller y los recaderos | Pendiente | M | T-076 | RC-01 a RC-04 (con recomendación). Sus oficios piden los brotes 7 y 8 |
| T-078 | [Brotes] Brote 7 en preparación y tropas de Chernobyl | Pendiente | S | Ninguna | B7-01 a B7-06 (tropas, tinte, rondas, niveles y tope de las plantas) |
| T-079 | [Tropas] El Brick: un escudo con patas, y las tropas que se ponen a cubierto | Pendiente | L | T-078 | BK-01 a BK-06 (con recomendación) |
| T-080 | [Jefe] Chernobyl, el Fundidor: lento, con guardia y dejando el suelo inservible | Pendiente | L | T-078, T-079 | CH-01 a CH-08 (sobre todo CH-01, el nombre, y CH-04, cómo serpentea) |
| T-081 | [Taller] Los ingenios de Ada: la rueda dentada y los abrojos | Pendiente | L | T-073, T-074 | IG-02 a IG-09 (con recomendación); IG-01 cerrada |

## Estados

| Estado | Significa |
|---|---|
| Pendiente | Nadie la ha empezado. |
| En curso | Alguien la está haciendo. |
| En espera | Hecha y unida a `main`, pero sin cerrar: le faltan comprobaciones que no se pueden hacer en el momento (T-050, excepción pedida por Carmine). No sube la versión hasta cerrarse. |
| Completada | Todos sus criterios de aceptación están marcados y comprobados, y `npm test` y `npm run build` pasan. Lleva la fecha de cierre. |

El estado se escribe en dos sitios: en esta tabla y en la cabecera de la task (`**Estado:**`). Al empezar o cerrar una task se cambian los dos en el mismo commit; al cerrarla, su fila pasa a `completadas.md`.

## Tasks tentativas

Las ideas que aún no se han confirmado contra el código van en `tentative/`, con numeración `TT-xxx`, el mismo formato y estado "Tentativa" (ADR-0026). No se ejecutan: antes de pasar a esta tabla, con su número `T-`, hay que revisar el código. El paso a paso está en `tentative/README.md`.

## Lo que está abierto

En espera (26 nov 2026): T-050, el suelo del tablero. Las raíces al sol estuvieron en el juego un día; el 27 nov 2026 Carmine volvió al césped a cuadros de siempre. Falta la prueba de la captura y el QA en GPU y móvil para cerrarla. Es la primera de la diferenciación visual; después vendrán la bandeja de cartas, la mina y el muro, aún sin task. El aviso de beta (T-044) sale tras el final del último brote, hoy el 6 (Melissa, T-065); la historia de cada brote está en `../specs/04-historia.md`.

Hecho (14 dic 2026): el brote 6, Melissa, con Ada y la ballesta, ya se juega entero (T-062 a T-065, 0.21.0). Diseño en `../specs/09-brote-6-melissa.md`, con la simulación de T-065. Quedan en manos de Carmine el tope de nivel de las plantas (B6-05), el dibujo de Melissa (ML-01, hoy la a), el sobre, en `/proposals/jefes.html`) y la corneta (en el laboratorio de sonidos).

Hecho (14 dic 2026): T-071, los injertos (0.21.6). Galería de desarrollo en `/proposals/injertos.html`: chatarra sin chips con una planta dentro (regadera, tubería y carcasa), para ver si las piezas de Patty dejan de ser plantas con cara sin pasar a ser artilugios, que son de Ada. No cambia nada del juego. Queda en manos de Carmine IJ-06 (si se sigue adelante); si dice que sí, la sustitución será otra task.

Pendiente (15 dic 2026): el segundo enganche del juego, el Taller de Ada y el Refugio. Diseño en `../specs/10-taller-y-refugio.md`. Carmine cerró sus decisiones el mismo día. En orden: T-073 (los engranajes y las dos mejoras de la ballesta, de 5 pasos), T-074 (el Invernadero nuevo, con maquetas primero), T-075 (las viñetas de "Ada confía" y el Refugio con supervivientes, sitio y semillero), T-076 (encontrar supervivientes y los exploradores) y T-077 (el banco del taller y los recaderos, que puede esperar a los brotes 7 y 8). Los ingenios de Ada (parte 4 de la spec) van en T-081, después del Invernadero nuevo.

Pendiente (15 dic 2026): el brote 7, Chernobyl, el Fundidor. Diseño en `../specs/11-brote-7-chernobyl.md`. En orden: T-078 (el brote en preparación), T-079 (el Brick, la tropa nueva, y ponerse a cubierto) y T-080 (el jefe). No depende del Taller ni del Refugio: se puede hacer en paralelo.

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.