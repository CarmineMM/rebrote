# [Arte] Escenario de afuera: la placa reconquistada para el segundo acto

- **Estado:** Completada (9 dic 2026, 0.17.10)
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-053
- **Bloquea a:** T-057
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

Desde el brote 5, el jugador ya no defiende el refugio: está afuera. Carmine decidió que todo el segundo acto use un escenario nuevo, con el suelo de "la placa reconquistada" de T-050, y que la portada también cambie cuando el jugador llegue a ese punto.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- El suelo es una pieza intercambiable: un `FloorDesign` en `src/game/view/floors/`, y el juego usa el que elige `FLOOR` en `src/game/view/boardFloor.ts` (T-050). La placa reconquistada está hecha (`floors/reclaimed.ts`) y se ve en `/proposals/suelo.html`. El juego usa el césped a cuadros de siempre (`floors/legacy.ts`) desde el 27 nov 2026.
- El suelo va dentro de una sola textura de terreno, `TEX.land`, que `paintLand` pinta una vez (`src/game/view/textures.ts`) con las colinas, la ciudad, el seto, el bancal, el camino, el suelo corrupto, el césped y el corte de tierra. La comparten el tablero de todos los brotes, la portada, el catálogo y las galerías. **Hoy no hay forma de tener un escenario por brote.**
- La portada es una batalla de mentira sobre ese mismo terreno (`src/game/view/titleCover.ts`). El Invernadero tiene su propio terreno (ADR-0016).
- Lo que el jugador ha vencido está en `Progress.defeated`, por perfil (ADR-0018).

## 2. Objetivos

- **El segundo acto se ve distinto:** otro suelo y otro paisaje, de afuera.
- **El escenario se elige por brote,** para que los actos siguientes puedan tener el suyo.
- **La portada lo refleja** cuando el jugador ya salió del refugio.

## 3. Alcance

**Incluye, fase 1 (propuestas):** `/proposals/escenario.html` con el tablero del brote 5 sobre la placa reconquistada y tres propuestas del paisaje de alrededor. El juego no cambia.

**Incluye, fase 2:** escenario por brote (el de siempre para los brotes 1 a 4, el nuevo desde el 5); el paisaje elegido; la portada con el escenario de afuera según ES5-03; guía de gráficos y ADR (modifica ADR-0016 o uno nuevo).

**No incluye:** cambiar el escenario de los brotes 1 a 4; el Invernadero; la ruta (T-058); la música (T-055).

### Propuestas del paisaje de alrededor (sobre la placa reconquistada)

| Propuesta | Idea |
|---|---|
| **A. La ciudad que se recupera** | A los lados, calles de asfalto roto con raíces que lo levantan; al fondo, la ciudad apagada con alguna ventana verde. A la derecha, el suelo corrupto de siempre |
| **B. El cementerio de máquinas** | Montañas de chatarra electrónica cubiertas de enredaderas, torres de antenas caídas y cables por el suelo. A lo lejos, la torre del ojo |
| **C. El campo abierto** | Campo de hierba alta y cielo grande, con postes de luz caídos y la carretera que lleva a la torre. El más luminoso: el de la esperanza |

## 4. Decisiones (cerradas el 9 dic 2026 con la recomendación)

| # | Pregunta | Opciones | Decisión | Decide |
|---|---|---|---|---|
| ES5-01 | ¿Qué paisaje pasa a la fase 2? | A, B, C o una mezcla | **Cerrada: C, el campo abierto.** Encaja con el tono heroico que pide Carmine para el acto. La galería sigue enseñando A, B y C: cambiar de paisaje es cambiar una línea (`OUTSIDE_SCENERY` en `scenery.ts`) | Carmine |
| ES5-02 | ¿Cómo se elige el escenario? | a) Por brote, en `OUTBREAKS`. b) Por acto, con una tabla de actos | **Cerrada: b.** Una tabla de actos (`ACTS`, `src/game/core/acts.ts`) sirve a la historia, la música y el escenario (ADR-0028) | Carmine |
| ES5-03 | ¿Cuándo cambia la portada? | a) Con el brote 4 vencido. b) Con el brote 5 empezado (la cinemática de la salida vista). c) Con el brote 5 vencido | **Cerrada: a.** Ya está en `Progress.defeated`, y en la historia salen al vencer a Morris | Carmine |
| ES5-04 | ¿Qué batalla enseña la portada de afuera? | La de siempre o una con lo del acto | **Cerrada:** la misma batalla. La estatua de Michelangelo dormida al fondo se añade cuando exista (T-056) | Carmine |
| ES5-05 | ¿Y el aviso de "girar la pantalla", el catálogo y las galerías? | El escenario de siempre o el del jugador | **Cerrada:** el de siempre, el jardín: no dependen del progreso | Carmine |

## 5. Criterios de aceptación

### Fase 1

- [x] `/proposals/escenario.html` enseña las tres propuestas con el tablero del brote 5 encima (plantas, minas, muro, tropas con el tinte de Michelangelo y efectos), a 1600 × 900, 812 × 375 y 568 × 320.
- [x] El juego no cambia hasta que ES5-01 esté respondida.

### Fase 2

- [x] Los brotes 1 a 4 se ven exactamente igual que antes.
- [x] El brote 5 se juega con la placa reconquistada y el paisaje elegido.
- [x] La portada cambia según ES5-03, para el perfil activo, y vuelve a la de siempre con un perfil que no llegó.
- [x] Al cambiar de perfil o borrarlo, la portada sigue a lo que tenga el perfil activo.
- [x] Un brote nuevo del segundo acto toma el escenario sin tocar código.

### Calidad

- [x] Cambiar de escenario no deja dos texturas de terreno enteras en memoria a la vez; se suelta la que no se usa.
- [x] Niveles gráficos (ADR-0006): en Bajo se ve sin adornos y se juega igual.
- [x] Se leen sobre el suelo nuevo las plantas, las minas, el muro, las tropas con su tinte, los ocultos, las sombras, los resaltes de casilla y los efectos.
- [x] Guía de gráficos al día y `/proposals/escenario.html` apuntada en `CLAUDE.md`.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Rendimiento.** La textura del terreno es grande (2900 × 1063 en Alto). Repintarla al cambiar de brote no puede congelar la pantalla; conviene hacerlo durante la carga.
- La foto de la ficha y los dibujos de los tours usan el suelo (`swatch`, T-050): en el brote 5 tienen que enseñar el suyo.
- La portada se pinta antes de saber qué perfil hay: no debe verse un parpadeo de un escenario al otro.
- Rejugar el brote 1 con el brote 5 vencido: se ve el escenario del refugio, no el de afuera.
- En una captura reciente, la ruta del Invernadero iba a 16 FPS. Medir el rendimiento antes y después de esta task.

## Cómo quedó

- **Actos** (`src/game/core/acts.ts`, con test): `ACTS` dice desde qué brote empieza cada acto (la defensa, desde Creeper; el viaje, desde Michelangelo); el último no tiene fin, así que un brote nuevo al final de `OUTBREAKS` es del viaje sin tocar código. `actOf` y `reachedAct`. La música va por actos (`MUSIC_STAGES` es un `Record<ActId, …>`), con las pistas de siempre en el viaje hasta T-055.
- **Escenario** (`src/game/view/scenery.ts`, con test): paisaje, suelo y columnas. `SCENERY_OF_ACT`: el jardín del refugio con el césped de siempre en la defensa y afuera, el campo abierto con la placa reconquistada (columnas insinuadas), en el viaje. `sceneryOf(brote)` y `coverScenery(vencidos)`. ADR-0028.
- **Paisajes** (`src/game/view/landscapes/`): el terreno de antes pasó tal cual de `textures.ts` a `landKit.ts` (comparado función a función con `main`: idénticas) y `garden.ts` lo pinta en el mismo orden. Los de afuera: C, el campo abierto (`field.ts`), con la carretera hasta la torre del ojo, postes caídos y hierba alta; A, la ciudad (`city.ts`), y B, la chatarrería (`scrapyard.ts`), como referencia. Lo que se mueve va en `life`: la torre del ojo al fondo, que respira y parpadea (halo solo con brillos), luces que parpadean y matas de hierba que se mecen (en Bajo, la mitad).
- **Una sola textura de terreno:** `registerLand` suelta los demás terrenos antes de pintar el suyo, al montar el decorado.
- **Portada:** lee el progreso del jugador activo al crearse (sin parpadeo) y, al cambiar de jugador o borrarlo (`playerChanged`, de React), vuelve a empezar con un fundido si su escenario es otro.
- **Ficha y tours:** la loma de la foto de la ficha y el suelo de los dibujos de los tours son los del brote (`tourGroundUrl`, `TourArt.ground`, `--pic-ground`).
- **Galería** (`/proposals/escenario.html`): pestañas por paisaje (y el jardín), con las tropas del brote 5 en mármol blanco, plantas, minas, muro y los botones de la de los suelos, de la que hereda la escena.
- **Probado** con Chrome en una GPU de escritorio: la portada de un jugador nuevo es el jardín y la de uno con Morris vencido, afuera; al cambiar entre los dos, la portada lo sigue; el brote 5 se juega afuera y el brote 1 rejugado, en el jardín; a 1600 × 900, 812 × 375 (Bajo) y 568 × 320; el tablero del brote 5 va a 60 FPS. Falta el QA en un móvil de verdad.

## 7. Objetivo final con ejemplos

- **Jugador que acaba de vencer a Morris y vuelve a la portada:** ve el escenario de afuera (con ES5-03 a).
- **Mismo jugador rejuega el brote 2:** jardín del refugio y césped de siempre.
- **Segundo perfil que va por el brote 2:** la portada de siempre.

## 8. Cómo probarlo (QA)

1. Abrir `/proposals/escenario.html` y comparar las tres propuestas.
2. Tras la fase 2, jugar el brote 5 y rejugar el brote 1.
3. Cambiar de perfil en la portada.
4. Repetir en un móvil en horizontal con la calidad más baja.
