# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-050 | [Arte] Suelo del tablero: adiós al césped a cuadros | En espera | M | Ninguna | Ninguna (SU-01 a SU-07 cerradas); faltan la prueba de la captura y el QA en GPU y móvil |
| T-062 | [Historia] Llega Ada, la inventora: personaje nuevo y viñetas al caer Michelangelo | Pendiente | M | Ninguna | Ninguna (IN-01 a IN-06 cerradas); el dibujo se elige en la galería |
| T-063 | [Brotes] Brote 6 en preparación y tropas de Melissa | Pendiente | S | Ninguna | Ninguna (B6-01 a B6-06 cerradas: 8 rondas y 1200 monedas) |
| T-064 | [Artilugios] La ballesta: el primer artilugio, con un virote que atraviesa | Pendiente | L | T-062, T-063 | Ninguna (BA-01 a BA-10 cerradas); el dibujo se elige en la galería |
| T-065 | [Jefe] Melissa, la Mensajera: escudo, vuelos al azar y envío masivo con corneta | Pendiente | L | T-063, T-064 | Ninguna (ML-01 a ML-16 cerradas); el dibujo y la corneta se eligen en sus galerías |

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

En espera (26 nov 2026): T-050, el suelo del tablero. Las raíces al sol estuvieron en el juego un día; el 27 nov 2026 Carmine volvió al césped a cuadros de siempre. Falta la prueba de la captura y el QA en GPU y móvil para cerrarla. Es la primera de la diferenciación visual; después vendrán la bandeja de cartas, la mina y el muro, aún sin task. El aviso de beta (T-044) sale tras el final del último brote, hoy el 4, que ya está entero (T-041 a T-043): su diseño está en `../specs/07-brote-4-morris.md` y su historia en `../specs/04-historia.md`.

Pendiente (13 dic 2026): el brote 6, Melissa, con Ada y la ballesta: 8 rondas y 1200 monedas al empezar. Diseño en `../specs/09-brote-6-melissa.md`; Carmine cerró todas sus decisiones el mismo día. Orden sugerido: T-062 y T-063 (independientes entre sí), luego T-064 y al final T-065, que necesita la ballesta y que el bot sepa usarla para medir el brote.

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.