# [Desarrollo] Código y documentación más fáciles de trabajar para la IA

- **Estado:** Pendiente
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
| OC-01 | ¿Cómo se parte `graficos.md`? | a) Carpeta `docs/guias/graficos/` con un índice corto ("si tu task toca X, lee Y"), un archivo por tema y una lista de comprobación por archivo; b) se queda en un archivo y solo se le añade el índice arriba | a) | Carmine |
| OC-02 | ¿Dónde van las reglas que solo valen para una carpeta? | a) Un `CLAUDE.md` corto en `src/game/core/`, `src/game/view/`, `src/game/audio/`, `src/ui/` y `src/i18n/`, que el agente carga al entrar en ella; b) `.claude/rules/` con reglas por ruta; c) se quedan todas en el `CLAUDE.md` de la raíz | a), tras confirmar en la documentación de Claude Code cómo se cargan | Carmine |
| OC-03 | ¿Qué sale del `CLAUDE.md` de la raíz? | a) La sección "Comandos" pasa a `docs/guias/desarrollo.md`: en la raíz quedan `npm run dev`, `npm test`, `npm run build` y una línea que apunta a la guía; b) no sale nada | a) | Carmine |
| OC-04 | ¿Qué archivos de código se parten? | a) Solo los que son grandes y además se tocan mucho: `BoardScene.ts`, `textures.ts`, `balance.ts` y `styles.css`, y después los que la medición señale; b) todo lo que pase de un número de líneas; c) ninguno, solo documentación | a) | Carmine |
| OC-05 | Si se parte `balance.ts`, ¿cómo queda la regla 2? | a) Carpeta `src/game/config/balance/` con un archivo por dominio y `balance.ts` que los reexporta: la regla pasa a decir "fuera de `src/game/config/balance`"; b) `balance.ts` no se parte | a) | Carmine |
| OC-06 | ¿Se pone un tope al tamaño de los archivos? | a) Un test con trinquete: ningún archivo nuevo pasa de 800 líneas y los que hoy pasan no pueden crecer; b) solo un aviso en la guía; c) sin tope | a) | Carmine |
| OC-07 | ¿Cómo se vigilan las reglas de arquitectura? | a) Tests de Vitest que leen los imports y el texto del código, sin dependencias nuevas; b) un linter (Biome o ESLint) con reglas propias; c) como hoy, a mano | a) | Carmine |
| OC-08 | ¿Cómo se mide si una técnica sirve? | a) Medida fija (bytes de lectura obligada) y prueba de repetición con un agente nuevo en tres tareas tipo; b) solo la medida fija | a) | Carmine |
| OC-09 | ¿Qué pasa con la tabla de `docs/tasks/README.md`? | a) Las completadas pasan a `docs/tasks/completadas.md` y la tabla principal deja solo las abiertas; b) se queda como está | a) | Carmine |
| OC-10 | ¿La receta de pruebas sin GPU entra en el repo? | a) Sí: `docs/guias/pruebas.md` y un script reutilizable en `scripts/` que arranca el navegador, fija los ajustes y saca capturas; b) solo la guía; c) no | a) | Carmine |

## 5. Criterios de aceptación

### Medición

- [ ] Antes de tocar nada, la task anota en "Cómo quedó" la medida de partida: bytes y tokens de lectura obligada para las tres tareas tipo de la sección 7, líneas de los diez archivos más grandes y número de archivos por encima de 800 líneas.
- [ ] La prueba de repetición (OC-08) está escrita: tres encargos fijos, las preguntas de "¿dónde está...?" y cómo se cuenta (tokens leídos, lecturas de archivo, búsquedas y si el resultado pasa `npm test` y `npm run build`). Se pasa una vez antes de empezar, en una copia del repo.
- [ ] Cada técnica aplicada tiene su fila en la tabla de resultados: medida antes, medida después y veredicto (se queda o se descarta, con el motivo).
- [ ] Una técnica que no mejora ninguna medida, o que hace fallar un test, el build o la simulación, está revertida y anotada como descartada.

### Documentación por capas

- [ ] `graficos.md` queda según OC-01. Todo título de sección y de lista de comprobación que existía el 11 dic 2026 existe en algún archivo nuevo: no se pierde contenido. Una lista con el título viejo y su archivo nuevo está en el índice.
- [ ] El índice de las guías cabe en una pantalla (menos de 4 000 bytes) y dice qué leer para cada tipo de task: tropa, jefe, efecto, HUD, texto, sonido, música, escenario, mecánica, cinemática.
- [ ] Las guías describen cómo es el juego hoy. Qué eligió Carmine y cuándo se queda en las tasks y los ADR.
- [ ] `CLAUDE.md` de la raíz queda según OC-03 y por debajo de 9 000 bytes, con las 17 reglas intactas.
- [ ] Las reglas por carpeta están donde diga OC-02 y ninguna contradice a la raíz.
- [ ] Los enlaces y rutas que citan `graficos.md` en `CLAUDE.md`, `docs/README.md`, los ADR, la plantilla y las tasks abiertas apuntan al sitio nuevo. Las tasks completadas no se reescriben.

### Mapa del código

- [ ] Existe un mapa con una línea por archivo de `src/` (qué hace), agrupado por carpeta, generado por un comando a partir del comentario de cabecera de cada archivo.
- [ ] Un test falla si un archivo de `src/` no tiene comentario de cabecera o si el mapa no coincide con lo que genera el comando.
- [ ] La sección "Dónde está cada cosa" escrita a mano se sustituye por el mapa o apunta a él: no hay dos mapas.

### Código

- [ ] Los archivos de OC-04 están partidos por responsabilidad. `BoardScene.ts` conserva el ciclo de la escena y delega en módulos los bloques que ya marca con comentarios.
- [ ] Ningún archivo partido cambia lo que hace: `npm test` pasa sin tocar ningún test salvo sus imports, y `npm run sim` da la misma tabla que antes con las mismas semillas.
- [ ] El build no crece más de un 1 % (`dist/assets/index-*.js`, hoy 920 792 bytes) y el juego arranca, carga una partida guardada y abre el catálogo y las galerías.
- [ ] La regla 2 y las rutas de `CLAUDE.md` quedan según OC-05.

### Barreras automáticas

- [ ] Hay tests de arquitectura (OC-07) al menos para: `src/game/core/` no importa Phaser ni React (regla 1); `localStorage` solo se usa en los archivos permitidos (regla 13); solo `src/game/audio/` reproduce sonido (regla 10); React y Phaser solo se hablan por `EventBus.ts` (regla 3).
- [ ] Cada test de arquitectura falla con un mensaje que dice qué regla se rompió y dónde leerla.
- [ ] El tope de tamaño queda según OC-06.

### Pruebas en pantalla

- [ ] La receta queda según OC-10: un agente sin memoria previa puede abrir el juego en el equipo sin GPU, fijar la calidad, avanzar el tiempo y sacar una captura siguiendo solo el repo.

### Calidad

- [ ] La prueba de repetición, pasada al final, mejora a la de partida: menos tokens leídos en las tres tareas tipo y ninguna tarea que antes salía bien sale mal.
- [ ] ADR nuevo con la convención (documentación por capas, mapa generado, tests de arquitectura y tope de tamaño), y `docs/README.md`, `CLAUDE.md` y `docs/tasks/0000-template.md` al día, en el mismo cambio.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12, parche: no cambia nada para el jugador) y línea nueva en `CHANGELOG.md`.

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
