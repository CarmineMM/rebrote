# Tasks

Una task por archivo. El tamaño es orientativo. Aquí solo las abiertas; las cerradas, con el orden en que se hicieron, en `completadas.md` (T-059).

| # | Task | Estado | Tamaño | Depende de | Bloqueada por decisión |
|---|---|---|---|---|---|
| T-050 | [Arte] Suelo del tablero: adiós al césped a cuadros | En espera | M | Ninguna | Ninguna (SU-01 a SU-07 cerradas); faltan la prueba de la captura y el QA en GPU y móvil |
| T-060 | [Rendimiento] Más FPS y menos bajones, sin bajar la calidad | Pendiente | L | Ninguna (T-059 ya cerrada) | RD-01 a RD-08 |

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

Pendiente (11 dic 2026): T-060, el rendimiento del juego sin bajar la calidad. Sus fps se miden en equipos con GPU, no en la VM de desarrollo: antes hace falta la respuesta de Carmine a RD-01 (en qué equipos y en qué momentos se notan los bajones). T-059, la otra de optimización, se cerró el mismo día (0.18.3).

Al cerrar una task se sube la versión del juego (ADR-0017). Mientras el juego esté en desarrollo, ninguna task migra datos guardados (ADR-0014).

Las decisiones D-xx están en `../specs/01-mecanicas.md`. Desde T-008, cada task lleva las suyas con su propia letra.

## Template

Para crear una task nueva, `0000-template.md`.