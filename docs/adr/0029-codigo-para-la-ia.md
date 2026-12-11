# ADR-0029: Código y documentación por capas para quien programa con IA

- **Estado:** Aceptada
- **Fecha:** 2026-12-11

## Contexto

Rebrote lo programa entero una IA, y cada task empieza sin memoria: el agente lee las reglas, las guías y el código antes de escribir una línea. Medido el 11 dic 2026 (T-059), en 0.18.2:

- Una task que pinta y lleva texto obligaba a leer 318 893 bytes antes de abrir el código: `CLAUDE.md` (18,5 KB, cargado en cada sesión), `docs/specs/01-mecanicas.md` (112 KB) y `docs/guias/graficos.md` (175 KB, un solo archivo para todo). Tres de cada cuatro agentes de prueba se toparon con el límite de tamaño de una lectura.
- Los archivos más grandes eran también los que más se tocaban: `styles.css` (3 267 líneas), `BoardScene.ts` (3 061), `textures.ts` (2 638) y `balance.ts` (2 038).
- El mapa del código era una tabla escrita a mano en la guía de gráficos, y ninguna regla de arquitectura se comprobaba sola.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Dejarlo como está | Nada que hacer | Cada task paga la lectura entera; los archivos y las guías siguen creciendo |
| Solo un índice al principio de cada documento | Barato | El agente lee igual el archivo entero: la herramienta de lectura no se para en un índice |
| Documentación por capas, mapa generado, tests de arquitectura y tope de tamaño | Cada task lee solo su tema; lo que se puede vigilar no depende de la memoria del agente | Más archivos que mantener; partir sin tests (las escenas) tiene riesgo |

## Decisión

Decidido por Carmine el 11 dic 2026 (T-059, OC-01 a OC-10, la recomendación):

- **Documentación por capas.** `CLAUDE.md` de la raíz solo lleva lo que vale para toda task, por debajo de 9 000 bytes; los comandos y las galerías van en `docs/guias/desarrollo.md`. `docs/specs/01-mecanicas.md` y `docs/guias/graficos.md` son índices cortos y lo demás va partido por tema en `docs/specs/mecanicas/` y `docs/guias/graficos/`, cada archivo de gráficos con sus listas de comprobación. Las guías describen el juego de hoy: quién eligió qué y cuándo se queda en las tasks y los ADR.
- **Reglas por carpeta.** `src/game/core/`, `src/game/view/`, `src/game/audio/`, `src/ui/` y `src/i18n/` llevan un `CLAUDE.md` corto con lo suyo. Claude Code lo carga la primera vez que el agente lee o edita un archivo de esa carpeta. Cada regla vive en un solo sitio: la carpeta apunta a la regla de la raíz, no la copia.
- **Mapa generado.** Cada archivo de `src/` y `scripts/` empieza con un comentario de cabecera; su primera frase dice qué hace. `npm run mapa` escribe `docs/mapa.md` con una línea por archivo, y un test falla si falta una cabecera o si el mapa no coincide.
- **Tope de tamaño con trinquete.** Ningún archivo pasa de 800 líneas; los que ya pasaban no pueden crecer (`SIZE_LIMITS`, `src/architecture/sizes.ts`). Los diccionarios de idiomas y el manifiesto de sonidos crecen por fuerza con cada task y van aparte (`SIZE_EXEMPT`), con su motivo.
- **Tests de arquitectura** en `src/architecture/`, con Vitest y sin dependencias nuevas: las reglas 1, 3, 10 y 13 de `CLAUDE.md`. Cada fallo dice qué regla se rompió y dónde leerla.
- **Los archivos grandes que más se tocan se parten por responsabilidad, sin cambiar lo que hacen.** `balance.ts` reexporta su carpeta `balance/` (la regla 2 la nombra); `textures.ts` registra y los pintores van en `*Art.ts` sin Phaser; `styles.css` importa en orden los de `src/styles/`; `BoardScene.ts` delega en `scenes/board/` lo que no depende de su bucle.
- **Pruebas en pantalla en el repo.** `docs/guias/pruebas.md` y `scripts/pantalla/captura.ts`: cualquier agente puede ver el juego en el equipo sin GPU sin memoria previa.
- **Cada técnica se mide** antes y después: bytes de lectura obligada y una prueba de repetición con agentes nuevos en tres tareas tipo. La que no mejora o rompe algo se descarta.

## Consecuencias

- Al empezar una task se lee la task, `01-mecanicas.md` con el archivo de su tema y, si pinta o suena, el índice de gráficos con el suyo. Nada más por obligación.
- Todo archivo nuevo lleva cabecera y se pasa `npm run mapa`; si no, falla `npm test`.
- Un archivo que llegaría a 800 líneas se parte antes; un archivo de `SIZE_LIMITS` que se parte baja su tope.
- Las tasks y ADR anteriores a T-059 citan rutas y secciones de antes (`graficos.md`, sección 13; `BoardScene.ts:578`): son historia y no se reescriben. Los índices dicen dónde fue cada sección.
- `BoardScene.ts` sigue por encima del tope: su bucle, el puntero, el arrastre y los inventos dependen de casi todo su estado y, sin tests de escena, partirlos sería reescribirlos. Queda en `SIZE_LIMITS` y no puede crecer.
