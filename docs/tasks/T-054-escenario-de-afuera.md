# [Arte] Escenario de afuera: la placa reconquistada para el segundo acto

- **Estado:** Pendiente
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

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| ES5-01 | ¿Qué paisaje pasa a la fase 2? | A, B, C o una mezcla | Se decide con la galería delante. De partida, C encaja con el tono heroico que pide Carmine para el acto | Carmine |
| ES5-02 | ¿Cómo se elige el escenario? | a) Por brote, en `OUTBREAKS`. b) Por acto, con una tabla de actos | b) Los actos se cuentan en la historia y la música ya va por tramos (`MUSIC_STAGES`): un solo sitio que diga qué brotes son de cada acto sirve a los tres | Carmine |
| ES5-03 | ¿Cuándo cambia la portada? | a) Con el brote 4 vencido. b) Con el brote 5 empezado (la cinemática de la salida vista). c) Con el brote 5 vencido | a) Es lo más sencillo: ya está en `Progress.defeated`, y en la historia salen al vencer a Morris | Carmine |
| ES5-04 | ¿Qué batalla enseña la portada de afuera? | La de siempre o una con lo del acto | Las mismas plantas y la estatua de Michelangelo dormida al fondo (cuando exista T-056) | Carmine |
| ES5-05 | ¿Y el aviso de "girar la pantalla", el catálogo y las galerías? | El escenario de siempre o el del jugador | El de siempre: no dependen del progreso | Carmine |

## 5. Criterios de aceptación

### Fase 1

- [ ] `/proposals/escenario.html` enseña las tres propuestas con el tablero del brote 5 encima (plantas, minas, muro, tropas con el tinte de Michelangelo y efectos), a 1600 × 900, 812 × 375 y 568 × 320.
- [ ] El juego no cambia hasta que ES5-01 esté respondida.

### Fase 2

- [ ] Los brotes 1 a 4 se ven exactamente igual que antes.
- [ ] El brote 5 se juega con la placa reconquistada y el paisaje elegido.
- [ ] La portada cambia según ES5-03, para el perfil activo, y vuelve a la de siempre con un perfil que no llegó.
- [ ] Al cambiar de perfil o borrarlo, la portada sigue a lo que tenga el perfil activo.
- [ ] Un brote nuevo del segundo acto toma el escenario sin tocar código.

### Calidad

- [ ] Cambiar de escenario no deja dos texturas de terreno enteras en memoria a la vez; se suelta la que no se usa.
- [ ] Niveles gráficos (ADR-0006): en Bajo se ve sin adornos y se juega igual.
- [ ] Se leen sobre el suelo nuevo las plantas, las minas, el muro, las tropas con su tinte, los ocultos, las sombras, los resaltes de casilla y los efectos.
- [ ] Guía de gráficos al día y `/proposals/escenario.html` apuntada en `CLAUDE.md`.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Rendimiento.** La textura del terreno es grande (2900 × 1063 en Alto). Repintarla al cambiar de brote no puede congelar la pantalla; conviene hacerlo durante la carga.
- La foto de la ficha y los dibujos de los tours usan el suelo (`swatch`, T-050): en el brote 5 tienen que enseñar el suyo.
- La portada se pinta antes de saber qué perfil hay: no debe verse un parpadeo de un escenario al otro.
- Rejugar el brote 1 con el brote 5 vencido: se ve el escenario del refugio, no el de afuera.
- En una captura reciente, la ruta del Invernadero iba a 16 FPS. Medir el rendimiento antes y después de esta task.

## 7. Objetivo final con ejemplos

- **Jugador que acaba de vencer a Morris y vuelve a la portada:** ve el escenario de afuera (con ES5-03 a).
- **Mismo jugador rejuega el brote 2:** jardín del refugio y césped de siempre.
- **Segundo perfil que va por el brote 2:** la portada de siempre.

## 8. Cómo probarlo (QA)

1. Abrir `/proposals/escenario.html` y comparar las tres propuestas.
2. Tras la fase 2, jugar el brote 5 y rejugar el brote 1.
3. Cambiar de perfil en la portada.
4. Repetir en un móvil en horizontal con la calidad más baja.
