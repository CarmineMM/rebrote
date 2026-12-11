# [Desarrollo] Código y documentación más fáciles de trabajar para la IA

- **Estado:** Completada (11 dic 2026, 0.18.3)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** ninguna (mejor antes de T-060: tocan los mismos archivos y no deben ir en paralelo)
- **Origen:** petición de Carmine del 11 dic 2026

## 1. Contexto

Rebrote lo programa entero una IA. Cada task empieza de cero: el agente lee las reglas, las guías y el código antes de escribir una línea. Cuanto más tiene que leer y más grandes son los archivos, más cuesta cada task y más fácil es que se salte una regla. Carmine pide optimizar el código y la documentación para ese lector, solo donde sea posible y necesario, y comprobar que cada cambio sirve de verdad.

Hoy (comprobado el 11 dic 2026, en 0.18.2):

- **Tamaño del código:** 317 archivos y 85 122 líneas en `src/`, 68 de ellos tests. `src/game/view/` tiene 35 486 líneas; `src/game/core/`, 12 582; `src/ui/`, 10 682; `src/dev/`, 9 666.
- **Lectura obligada antes de empezar.** `CLAUDE.md` ("Antes de tocar nada") manda leer `docs/specs/01-mecanicas.md` siempre, `docs/guias/graficos.md` si la task pinta o anima algo y `docs/guias/idiomas.md` si cambia un texto. Una task que pinta y lleva texto obliga a leer 318 893 bytes antes de abrir la task y el código:

| Archivo | Bytes | Líneas | Cuándo se lee |
|---|---|---|---|
| `CLAUDE.md` | 18 524 | 55 | Siempre (se carga solo en cada sesión) |
| `docs/specs/01-mecanicas.md` | 112 463 | 593 | Siempre |
| `docs/guias/graficos.md` | 174 750 | 791 | Si pinta, anima o suena |
| `docs/guias/idiomas.md` | 13 156 | 132 | Si cambia un texto |

- A unos 4 bytes por token (estimado, se mide al empezar), son unos 80 000 tokens de lectura fija por task.
- **`graficos.md` es un solo archivo para todo.** Sus secciones más grandes: "2. Dónde está cada cosa" (28 645 bytes, `graficos.md:13`), "10. Cómo se pinta el arte" (20 535, `:322`), "14. Menú de inicio y portada" (17 323, `:467`), "7. Cartas, minas e infundir" (12 618, `:213`) y "5. Combate en pantalla" (11 456, `:130`). Las listas de comprobación (sección 19, `:607` a `:791`) son 22 listas cortas, de 160 a 2 650 bytes cada una. Una task de sonido lee también la portada, el Invernadero y las cinemáticas. Muchas viñetas pasan de 1 000 caracteres en una sola línea.
- **`CLAUDE.md` se carga en todas las sesiones.** De sus 18 524 bytes, 10 357 son la sección "Comandos": casi todo son las galerías de propuestas (`/proposals/*.html`) y su historia ("Carmine eligió..."). Las reglas del proyecto son 6 857 bytes. Tiene líneas de hasta 1 385 caracteres.
- **Archivos que más se tocan** (de 132 commits): `docs/tasks/README.md` 76, `docs/guias/graficos.md` 61, `docs/specs/01-mecanicas.md` 54, `src/styles.css` 52, `CLAUDE.md` 46, `src/i18n/es.ts` y `en.ts` 43, `src/game/scenes/BoardScene.ts` 39, `src/game/config/balance.ts` 39, `src/App.tsx` 37, `src/game/EventBus.ts` 34, `src/game/view/textures.ts` 29.
- **Archivos más grandes:** `src/styles.css` (3 267 líneas), `BoardScene.ts` (3 061), `textures.ts` (2 638), `balance.ts` (2 038), `src/game/view/bugArt.ts` (1 652), `src/game/core/combat.ts` (1 642), `src/i18n/es.ts` (1 332), `src/game/view/wormView.ts` (1 160). Los más grandes son también los que más se tocan.
- **`BoardScene.ts`** tiene 53 imports, unos 180 miembros y nueve bloques ya separados por un comentario: Preparación (`:635`), Combate (`:941`), Puntero y casillas (`:1568`), Fusionar por arrastre (`:1733`), Poderes (`:2069`), Ficha de información (`:2381`), Subir de nivel (`:2493`), Tours de ayuda (`:2594`) y Monedas (`:2784`).
- **`combat.ts`:** el paso del combate es una sola función, `substep` (`combat.ts:775`), con sus ayudantes dentro como cierres (`refill`, `fall`...).
- **`textures.ts`:** `registerTextures` (`textures.ts:639`) registra en una función 126 llamadas de pintado de todas las familias (escenario, plantas, gusanos, jefes, poderes).
- **No hay mapa del código.** `README.md` tiene nueve viñetas en "Dónde está cada cosa". El mapa de verdad es la sección 2 de `graficos.md`, escrita a mano.
- **Las reglas no se comprueban solas.** No hay linter ni formateador (ni ESLint, ni Prettier, ni Biome). `tsc` va en estricto con `noUnusedLocals`. Ningún test comprueba la regla 1 (core sin Phaser), la 13 (nada de claves sueltas en `localStorage`) ni la 10 (solo `src/game/audio/` reproduce). Hoy `src/game/core/` no importa Phaser, pero nada lo impide.
- **Tests por carpeta:** `src/game/core/` y `src/game/audio/` están cubiertos. `src/game/scenes/` no tiene ninguno y `src/game/view/` tiene 15 archivos de test para 92 archivos.
- **No hay ayudas de proyecto para el agente.** `.claude/` solo tiene `launch.json`. No hay `CLAUDE.md` por carpeta, ni reglas por ruta, ni skills, ni comandos, ni hooks.
- **La receta para probar en pantalla no está en el repo.** El equipo de desarrollo es una VM sin GPU. Cómo arrancar Chromium, fijar la calidad, avanzar el tiempo y sacar capturas está solo en la memoria local de Claude Code de ese equipo. Cada task vuelve a escribir su script. `scripts/` solo tiene `audio/` e `icons/`.
- **`docs/tasks/README.md`** (11 961 bytes) lista las 58 tasks, 57 ya completadas, y se edita dos veces por task.

Docs relacionados: `CLAUDE.md`, `docs/README.md`, `docs/guias/graficos.md`, ADR-0003 (lógica pura y balance en config), ADR-0008, ADR-0023 (catálogo), ADR-0026.

## 2. Objetivos

1. **Leer menos para empezar.** Una task lee solo lo que toca: la guía de su tema y su lista de comprobación, no todo.
2. **Encontrar antes.** Un agente nuevo sabe en qué archivo está cada cosa sin recorrer el repo.
3. **Archivos que caben en la cabeza.** Los archivos grandes que más se tocan se parten por responsabilidad, sin cambiar lo que hace el juego.
4. **Reglas que se comprueban solas.** Lo que se pueda vigilar con un test deja de depender de que el agente lo recuerde.
5. **Solo lo que funciona.** Cada técnica se mide antes y después. La que no mejora, o rompe algo, se descarta y se anota.

## 3. Alcance

**Incluye:**

- La medición de partida y la de cada técnica (sección 7).
- Documentación por capas: `graficos.md` por temas con un índice, `CLAUDE.md` más corto, reglas por carpeta.
- Un mapa del código que no se queda viejo.
- Partir los archivos grandes que la medición señale.
- Tests de arquitectura para las reglas del proyecto que se puedan comprobar.
- La receta de pruebas en pantalla dentro del repo, con su script.
- Las docs de la convención nueva: ADR, `CLAUDE.md`, `docs/README.md` y la plantilla de tasks, en el mismo cambio.

**No incluye:**

- Cambiar reglas del juego, balance, arte, textos o sonido. El juego se ve, suena y se juega igual.
- Rendimiento del juego (FPS): es T-060.
- Reescribir módulos que funcionan y casi no se tocan (`bugArt.ts`, el arte de las cinemáticas): un archivo grande que nadie edita no cuesta.
- Traducir comentarios o renombrar identificadores en masa.
- Cambiar de framework, de empaquetador o de gestor de estado.
- Subir la cobertura de tests de `view/` y `scenes/`: si la medición la pide, va a una task propia.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| OC-01 | ¿Cómo se parte `graficos.md`? | **Cerrada (11 dic 2026):** a) Carpeta `docs/guias/graficos/` con un índice corto ("si tu task toca X, lee Y"), un archivo por tema y una lista de comprobación por archivo | Cerrada | Carmine |
| OC-02 | ¿Dónde van las reglas que solo valen para una carpeta? | **Cerrada (11 dic 2026):** a) Un `CLAUDE.md` corto en `src/game/core/`, `src/game/view/`, `src/game/audio/`, `src/ui/` y `src/i18n/`, que el agente carga al entrar en ella. Confirmado en la documentación de Claude Code (memory): un `CLAUDE.md` de una carpeta se carga la primera vez que el agente lee, escribe o edita un archivo de ella, también en los subagentes; no al empezar la sesión | Cerrada | Carmine |
| OC-03 | ¿Qué sale del `CLAUDE.md` de la raíz? | **Cerrada (11 dic 2026):** a) La sección "Comandos" pasa a `docs/guias/desarrollo.md`: en la raíz quedan `npm run dev`, `npm test`, `npm run build` y una línea que apunta a la guía | Cerrada | Carmine |
| OC-04 | ¿Qué archivos de código se parten? | **Cerrada (11 dic 2026):** a) Solo los que son grandes y además se tocan mucho: `BoardScene.ts`, `textures.ts`, `balance.ts` y `styles.css`, y después los que la medición señale | Cerrada | Carmine |
| OC-05 | Si se parte `balance.ts`, ¿cómo queda la regla 2? | **Cerrada (11 dic 2026):** a) Carpeta `src/game/config/balance/` con un archivo por dominio y `balance.ts` que los reexporta: la regla pasa a decir "fuera de `src/game/config/balance`" | Cerrada | Carmine |
| OC-06 | ¿Se pone un tope al tamaño de los archivos? | **Cerrada (11 dic 2026):** a) Un test con trinquete: ningún archivo nuevo pasa de 800 líneas y los que hoy pasan no pueden crecer | Cerrada | Carmine |
| OC-07 | ¿Cómo se vigilan las reglas de arquitectura? | **Cerrada (11 dic 2026):** a) Tests de Vitest que leen los imports y el texto del código, sin dependencias nuevas | Cerrada | Carmine |
| OC-08 | ¿Cómo se mide si una técnica sirve? | **Cerrada (11 dic 2026):** a) Medida fija (bytes de lectura obligada) y prueba de repetición con un agente nuevo en tres tareas tipo | Cerrada | Carmine |
| OC-09 | ¿Qué pasa con la tabla de `docs/tasks/README.md`? | **Cerrada (11 dic 2026):** a) Las completadas pasan a `docs/tasks/completadas.md` y la tabla principal deja solo las abiertas | Cerrada | Carmine |
| OC-10 | ¿La receta de pruebas sin GPU entra en el repo? | **Cerrada (11 dic 2026):** a) Sí: `docs/guias/pruebas.md` y un script reutilizable en `scripts/` que arranca el navegador, fija los ajustes y saca capturas | Cerrada | Carmine |

## 5. Criterios de aceptación

### Medición

- [x] Antes de tocar nada, la task anota en "Cómo quedó" la medida de partida: bytes y tokens de lectura obligada para las tres tareas tipo de la sección 7, líneas de los diez archivos más grandes y número de archivos por encima de 800 líneas.
- [x] La prueba de repetición (OC-08) está escrita: tres encargos fijos, las preguntas de "¿dónde está...?" y cómo se cuenta (tokens leídos, lecturas de archivo, búsquedas y si el resultado pasa `npm test` y `npm run build`). Se pasa una vez antes de empezar, en una copia del repo. Una pasada por encargo antes y otra después, no tres (sección 9).
- [x] Cada técnica aplicada tiene su fila en la tabla de resultados: medida antes, medida después y veredicto (se queda o se descarta, con el motivo).
- [x] Una técnica que no mejora ninguna medida, o que hace fallar un test, el build o la simulación, está revertida y anotada como descartada.

### Documentación por capas

- [x] `graficos.md` queda según OC-01. Todo título de sección y de lista de comprobación que existía el 11 dic 2026 existe en algún archivo nuevo: no se pierde contenido. Una lista con el título viejo y su archivo nuevo está en el índice.
- [x] El índice de las guías cabe en una pantalla (menos de 4 000 bytes) y dice qué leer para cada tipo de task: tropa, jefe, efecto, HUD, texto, sonido, música, escenario, mecánica, cinemática.
- [x] Las guías describen cómo es el juego hoy. Qué eligió Carmine y cuándo se queda en las tasks y los ADR.
- [x] `CLAUDE.md` de la raíz queda según OC-03 y por debajo de 9 000 bytes, con las 17 reglas intactas.
- [x] Las reglas por carpeta están donde diga OC-02 y ninguna contradice a la raíz.
- [x] Los enlaces y rutas que citan `graficos.md` en `CLAUDE.md`, `docs/README.md`, los ADR, la plantilla y las tasks abiertas apuntan al sitio nuevo. Las tasks completadas no se reescriben.

### Mapa del código

- [x] Existe un mapa con una línea por archivo de `src/` (qué hace), agrupado por carpeta, generado por un comando a partir del comentario de cabecera de cada archivo.
- [x] Un test falla si un archivo de `src/` no tiene comentario de cabecera o si el mapa no coincide con lo que genera el comando.
- [x] La sección "Dónde está cada cosa" escrita a mano se sustituye por el mapa o apunta a él: no hay dos mapas.

### Código

- [x] Los archivos de OC-04 están partidos por responsabilidad. `BoardScene.ts` conserva el ciclo de la escena y delega en módulos los bloques que ya marca con comentarios. **En parte:** salen a `scenes/board/` aspecto, estado, avisos al HUD, ficha, tours y monedas; el bucle, el puntero, el arrastre, los inventos y subir de nivel se quedan (sección 9).
- [x] Ningún archivo partido cambia lo que hace: `npm test` pasa sin tocar ningún test salvo sus imports, y `npm run sim` da la misma tabla que antes con las mismas semillas.
- [x] El build no crece más de un 1 % (`dist/assets/index-*.js`, hoy 920 792 bytes) y el juego arranca, carga una partida guardada y abre el catálogo y las galerías.
- [x] La regla 2 y las rutas de `CLAUDE.md` quedan según OC-05.

### Barreras automáticas

- [x] Hay tests de arquitectura (OC-07) al menos para: `src/game/core/` no importa Phaser ni React (regla 1); `localStorage` solo se usa en los archivos permitidos (regla 13); solo `src/game/audio/` reproduce sonido (regla 10); React y Phaser solo se hablan por `EventBus.ts` (regla 3).
- [x] Cada test de arquitectura falla con un mensaje que dice qué regla se rompió y dónde leerla.
- [x] El tope de tamaño queda según OC-06.

### Pruebas en pantalla

- [x] La receta queda según OC-10: un agente sin memoria previa puede abrir el juego en el equipo sin GPU, fijar la calidad, avanzar el tiempo y sacar una captura siguiendo solo el repo. Lo comprobó un agente nuevo siguiendo `docs/guias/pruebas.md` (sección 9).

### Calidad

- [x] La prueba de repetición, pasada al final, mejora a la de partida: menos tokens leídos en las tres tareas tipo y ninguna tarea que antes salía bien sale mal.
- [x] ADR nuevo con la convención (documentación por capas, mapa generado, tests de arquitectura y tope de tamaño), y `docs/README.md`, `CLAUDE.md` y `docs/tasks/0000-template.md` al día, en el mismo cambio.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12, parche: no cambia nada para el jugador) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Perder una regla al partir la guía.** Una viñeta que se queda sin sitio desaparece sin avisar. Por eso se compara la lista de títulos de antes y de después.
- **Trocear de más.** Veinte archivos pequeños obligan a veinte lecturas y pueden costar más que uno mediano. La prueba de repetición cuenta lecturas, no solo bytes: si una partición las sube, se descarta.
- **Mapa viejo.** Un mapa escrito a mano miente a las pocas tasks. Por eso se genera y un test lo vigila.
- **Reglas duplicadas.** Una regla copiada en la raíz y en una carpeta acaba con dos versiones. Cada regla vive en un solo sitio y el otro apunta.
- **Partir `BoardScene.ts` sin tests.** `src/game/scenes/` no tiene tests. La partición se hace bloque a bloque, moviendo código sin reescribirlo, y se prueba en pantalla tras cada bloque: sembrar, fusionar, infundir, subir de nivel, arrancar, un invento, la ficha, un tour y una moneda del suelo.
- **Orden de registro de las texturas.** Si `textures.ts` se parte, el orden de pintado y las claves no cambian: `portrait.ts`, el catálogo y las galerías dependen de ellas.
- **Partida guardada y progreso.** Nada de esto toca `MatchState` ni `Progress`: `SAVE_VERSION` y `PROGRESS_VERSION` no cambian. Una partida guardada en 0.18.2 se carga igual.
- **`styles.css` por partes.** El orden de las reglas importa en CSS. Al partirlo, el orden de importación reproduce el de hoy y se comprueba en 1600 × 900, 812 × 375 y 568 × 320.
- **Tasks y ADR antiguos citan rutas viejas** (`graficos.md`, sección 13; `BoardScene.ts:578`). Son historia y no se reescriben; el índice nuevo dice dónde fue cada sección.
- **La prueba de repetición tiene ruido.** Dos pasadas del mismo agente no leen lo mismo. Cada encargo se pasa tres veces y se compara la mediana.
- **Choque con T-060.** Las dos tocan `BoardScene.ts` y `textures.ts`. No se hacen a la vez.

## 7. Objetivo final con ejemplos

Un agente nuevo recibe una task, lee un índice corto, abre solo la guía de su tema y encuentra el archivo que tiene que tocar a la primera.

Las tres tareas tipo de la prueba de repetición (se ejecutan en una copia del repo y se tiran):

| Tarea tipo | Lee hoy por obligación | Objetivo |
|---|---|---|
| Tropa nueva en un brote (pinta, suena y lleva texto) | 318 893 bytes | Menos de la mitad |
| Texto nuevo en un menú (solo React e idiomas) | 144 143 bytes (`CLAUDE.md`, `01-mecanicas.md`, `idiomas.md`) | Menos de la mitad |
| Cambio de una regla en `src/game/core/` con su test | 130 987 bytes (`CLAUDE.md`, `01-mecanicas.md`) | Menos, y sin abrir ninguna guía de gráficos |

Ejemplos de veredicto:

| Técnica | Medida antes | Medida después | Veredicto |
|---|---|---|---|
| Partir `graficos.md` por temas (caso feliz) | La tropa nueva lee los 174 750 bytes | Lee el índice, "Cómo se pinta", "Cómo se anima", "Sonido" y la lista "Enemigo nuevo": unos 45 000 bytes | Se queda |
| Sacar "Comandos" de `CLAUDE.md` (caso feliz) | 18 524 bytes en cada sesión | Menos de 9 000 | Se queda |
| Partir `balance.ts` por dominio (caso límite) | Un cambio a un jefe lee 2 038 líneas | Lee el archivo de ese jefe, pero la regla 2 nombra un archivo que ya no tiene los números | Se queda solo si la regla 2, `CLAUDE.md` y el test de arquitectura cambian en el mismo commit |
| Partir `substep` de `combat.ts` en un archivo por fase (caso de descarte) | Un archivo, la simulación da su tabla | El agente abre seis archivos para seguir un paso, o `npm run sim` da otra tabla | Se descarta, se revierte y se anota el motivo |

## 8. Cómo probarlo (QA)

1. Abrir una sesión nueva del agente y pedirle una de las tareas tipo. Mirar qué archivos lee antes de escribir: el índice y la guía de su tema, no todo.
2. Preguntarle "¿dónde se decide qué suena cuando muere un gusano?" y "¿dónde está el precio de subir de nivel?": responde con el archivo correcto sin recorrer carpetas.
3. Importar Phaser a propósito en un archivo de `src/game/core/` y pasar `npm test`: falla con el mensaje de la regla 1. Deshacerlo.
4. Añadir un archivo sin comentario de cabecera y pasar `npm test`: falla el test del mapa. Deshacerlo.
5. `npm run dev`: jugar una ronda del brote 1 y una del brote 4 con una partida guardada de antes. Sembrar, fusionar, infundir, subir de nivel, arrancar, lanzar un invento, abrir una ficha y recoger una moneda.
6. Abrir `/catalog/tropas.html`, `/catalog/jefes.html` y dos galerías de `/proposals/`: salen como antes.
7. Mirar el HUD y los menús a 1600 × 900, 812 × 375 y 568 × 320: nada se ha movido.
8. Leer la tabla de resultados de la task: cada técnica tiene sus dos medidas y su veredicto.

## 9. Cómo quedó (11 dic 2026, 0.18.3)

### Medida de partida (0.18.2, antes de tocar nada)

- **Lectura obligada:** tropa nueva 318 893 bytes; texto en un menú 144 143; regla en `core/` 130 987. Unos 80 000 tokens en el primer caso.
- **Archivos:** los diez más grandes, `styles.css` (3 267 líneas), `BoardScene.ts` (3 061), `textures.ts` (2 638), `balance.ts` (2 038), `greenhouseLab.css` (1 724), `bugArt.ts` (1 652), `combat.ts` (1 642), `es.ts` (1 332), `leavingArt.ts` (1 187) y `wormView.ts` (1 160). 18 archivos de `src/` (sin tests) pasaban de 800 líneas.
- **Prueba de repetición:** se pasó en una copia del repo (un `worktree` de `HEAD`), con agentes nuevos y sin memoria. Los encargos, palabra por palabra, son los de la tabla de abajo; el agente prepara la task sin escribir código: lee lo que manda `CLAUDE.md`, busca lo que tocaría y entrega lo que leyó, su plan y las reglas que aplican. Se cuenta lo que gastó (tokens y llamadas) y si el plan nombra lo que hace falta.
  - Tropa nueva: "Añadir al brote 5 (Michelangelo) una tropa nueva, el Chiseler: un gusano que muerde como el normal, pero cada tercer mordisco hace el doble de daño...". El plan tiene que nombrar `ENEMIES` y el guion en `balance`, la regla y su test en `core`, su arte y su vista, textos en los dos idiomas, sonido (`SFX`, `cues.ts`, manifiesto), catálogo y ficha, y el tour.
  - Texto en un menú: "En el menú de pausa, debajo de su título, una línea nueva que diga la ronda actual y cuántas rondas faltan para el jefe...". El plan: `PauseMenu`, los dos diccionarios, el dato que ya llega por `RoundInfo`, el estilo y los tamaños del móvil.
  - Regla en `core/`: "Durante la sobrecarga de Morris (brote 4), el goteo de moneda se para; vuelve en cuanto acaba la sobrecarga. Con su test.". El plan: `stepIncome`, su test, la spec y la simulación del brote 4.
  - "¿Dónde está...?": qué suena al morir un gusano, el precio de subir de nivel, quién pinta la medalla, el tinte del brote 5 y la versión de la partida guardada.
- **Una pasada por encargo, no tres.** El riesgo de la sección 6 pedía la mediana de tres; se pasó una vez antes y otra después para no triplicar el gasto. Las diferencias medidas (un 40 % o más) son mucho mayores que lo que varía una pasada.

### Resultados

| Técnica | Antes | Después | Veredicto |
|---|---|---|---|
| Guía de gráficos por temas (`graficos.md` índice de 3,5 KB y `graficos/`, OC-01) | Una task que pinta leía los 174 750 bytes; tres de cuatro agentes chocaron con el tope de tamaño de una lectura | Lee el índice y dos o tres archivos de 10 a 37 KB; ninguna lectura rechazada | Se queda |
| Mecánicas por temas (`01-mecanicas.md` de 7 KB y `specs/mecanicas/`) | 112 463 bytes en toda task | 7 188 más el archivo del tema (11 a 27 KB); el historial (16 KB) no se lee | Se queda |
| `CLAUDE.md` corto y `docs/guias/desarrollo.md` (OC-03) | 18 524 bytes en cada sesión | 8 991 | Se queda |
| `CLAUDE.md` por carpeta (OC-02) | No había | Entre 0,7 y 1,4 KB; los agentes los cargan al tocar la carpeta y los citan | Se queda |
| Lectura obligada, tropa nueva | 318 893 bytes | 104 162 (+4 251 de las carpetas): 34 % | Se queda (objetivo: menos de la mitad) |
| Lectura obligada, texto en un menú | 144 143 | 84 796 (+1 745) con el archivo de mecánicas de interfaz, 59 % ; 57 643 sin él, 40 % | Se queda. Con el archivo de mecánicas de su tema no llega a la mitad: la interfaz es el archivo de mecánicas más grande (27 KB) |
| Lectura obligada, regla en `core/` | 130 987 | 31 241 (+1 406): 24 % | Se queda |
| Prueba de repetición, tropa nueva | 298 991 tokens, 51 llamadas (4 lecturas rechazadas por tamaño), plan completo | 207 137 tokens (−31 %), 55 llamadas, ninguna lectura rechazada, plan completo; además planeó dónde sacar código para no pasar los topes | Se queda |
| Prueba de repetición, texto en un menú | 181 446 tokens, 34 llamadas, plan completo | 109 668 tokens (−40 %), 26 llamadas, plan completo; vio solo que `App.tsx` está en su tope | Se queda |
| Prueba de repetición, regla en `core/` | 144 140 tokens, 27 llamadas, plan completo | 87 117 tokens (−40 %), 21 llamadas, plan completo | Se queda |
| Mapa del código generado (`docs/mapa.md`, `npm run mapa`) | Tabla a mano de 28,6 KB en la guía | 301 archivos con su cabecera; un test vigila cabeceras y mapa | Se queda, aunque la prueba "¿dónde está...?" no mejoró: 49 670 tokens y 12 llamadas antes, 49 479 y 13 después, 5 de 5 bien las dos veces. El agente fue con grep y no abrió el mapa. Las cabeceras sí cambiaron lo que encontró: la medalla, en `plantArt.ts` |
| Tests de arquitectura (OC-07) | Ninguna regla se vigilaba | Reglas 1, 3, 10 y 13: fallan con su mensaje si se rompen (probado metiendo un import de Phaser en `core/` y deshaciéndolo) | Se queda |
| Tope de 800 líneas con trinquete (OC-06) | Sin tope | `SIZE_LIMITS` con 15 archivos que no pueden crecer; `es.ts`, `en.ts` y el manifiesto de sonidos, exentos (crecen por fuerza con cada task) | Se queda |
| Partir `balance.ts` (OC-05) | 2 038 líneas | Índice de 19 líneas y 12 archivos en `balance/` (el mayor, `enemies.ts`, 422). Todas las constantes, idénticas (comparadas una a una en un test) | Se queda |
| Partir `textures.ts` | 2 638 líneas | 775: registra; los pintores van en `sceneryArt.ts`, `plantArt.ts`, `wormArt.ts` y `creeperArt.ts`. Las 200 texturas, idénticas píxel a píxel en Ultra antes y después | Se queda |
| Partir `styles.css` | 3 267 líneas | 14: importa en orden los 10 de `src/styles/` (el mayor, 550). El CSS del build, idéntico byte a byte | Se queda |
| Partir `BoardScene.ts` | 3 061 líneas | 2 519, con 6 módulos en `scenes/board/` (aspecto, estado, avisos al HUD, ficha, tours y monedas; los tres primeros puros y con test) | Se queda, parcial (ver abajo) |
| Pruebas en pantalla en el repo (OC-10) | Solo en la memoria local de Claude Code | `docs/guias/pruebas.md` y `scripts/pantalla/captura.ts`; con él se hicieron todas las pruebas de esta task | Se queda |
| Completadas fuera de la tabla (OC-09) | `docs/tasks/README.md` de 12 KB | 3 KB con las abiertas; las 57 cerradas en `completadas.md` | Se queda |

### Lo que no cambió para el jugador

- `npm test`: 1 378 tests (22 nuevos), todos pasan; ninguno de antes se tocó salvo un comentario de `troopTint.test.ts` que citaba la guía.
- `npm run sim`: la misma tabla, línea a línea, antes y después (564 líneas comparadas, con sus semillas).
- Build: JS 921 028 bytes (antes 920 792, +0,03 %); CSS idéntico.
- En pantalla, con el script en el equipo sin GPU y comparando con la copia de antes en otro puerto: el tablero y el HUD de los brotes 1, 4 y 5 salen igual; la ronda, la sobrecarga del brote 4 y lo que señala el tour, iguales; una moneda del suelo cae, se señala y se recoge con un clic de verdad y suma lo mismo (23); la ficha de una disparadora se abre con doble clic. Una partida guardada con una disparadora sembrada se continúa desde el menú ("Continuar · Ronda 1 de 9 · 3 vidas · 150 monedas") con la planta en su casilla y el mismo saldo.
- `SAVE_VERSION` y `PROGRESS_VERSION` no cambian.

### Lo que queda distinto de lo pedido

- **`BoardScene.ts` solo en parte.** Salieron los bloques que no dependen del bucle de la escena. Preparación, combate, puntero, fusionar por arrastre, inventos y subir de nivel se quedan: tocan casi todo el estado de la escena (más de 40 campos) y, sin tests de escenas, sacarlos sería reescribirlos, no moverlos. Sigue en `SIZE_LIMITS` (2 519) y no puede crecer. Si hace falta, una task propia con tests de la escena primero.
- **El trinquete ya cuesta en las tasks que tocan archivos en su tope.** `App.tsx` está justo en el suyo (801: medía 796 y la cabecera lo pasó de 800), y `combat.ts`, `wormView.ts` y `BoardScene.ts` también. Los dos agentes de después lo vieron y planearon sacar un bloque antes de añadir (por ejemplo, las funciones de nivel y daño de `combat.ts` a un archivo propio). Es lo que pide OC-06, pero hace algo más larga la primera task que toque cada uno.
- **La medición de después lleva algo de ruido a favor de antes:** los agentes de después recibieron en su contexto el `CLAUDE.md` viejo de esta sesión además de leer el nuevo (unos 5 000 tokens de más).
- **No se partió `combat.ts`:** se toca poco desde su paso por fases (`substep`) y partirlo obligaría a seguir un paso por varios archivos. Es el ejemplo de descarte de la sección 7.
