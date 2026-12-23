# [Arte] Las tropas de la ciudad: propuesta visual

- **Estado:** Completada (23 dic 2026, 0.33.2)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna. No corre prisa: el brote 10 va detrás del 8 y el 9
- **Bloquea a:** T-098 (las tropas en el juego)
- **Origen:** conversación de diseño del 22 dic 2026; plan en `docs/specs/13-la-ciudad-y-el-final.md`

## 1. Contexto

Desde el brote 10 empieza la ciudad y Carmine quiere tropas nuevas. Las reglas se reutilizan; lo que cambia es el aspecto. Ya eligió la acorazada: la propuesta B del Brick, más pequeña. Faltan la común, la que dispara y la que dispara de lejos.

Esta task es **solo la propuesta**, como los injertos (T-071): una galería para decidir viendo. En el juego no cambia nada.

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- Las tres propuestas del Brick están en `BRICK_DESIGNS` (`src/game/view/brickArt.ts`). La B es `manhole`, "Escarabajo con tapa": un escarabajo de élitros de acero que carga de canto una tapa de alcantarilla. El juego usa la A, la cochinilla, así que la B está libre. Elegirla para la acorazada deja al Brick con la A (BK-02, de T-079, que seguía abierta).
- La tapa la pinta `brickShieldArt.ts`, con sus abolladuras.
- Las galerías de tropas están en `/proposals/bichos.html` (`src/dev/bugLab.tsx` y `src/dev/brickLabScenes.ts`), con pestaña de vitrina y de tablero.
- `bugArt.ts` tiene 1657 líneas y no puede crecer (`SIZE_LIMITS`); de ahí se reutilizan ojos, patas, cejas y pecas.
- El Brick lleva escudo: las semillas le hacen la mitad y las demás tropas se ponen a cubierto detrás. La acorazada no tiene nada de eso: solo mucha vida.
- El escupidor se para a 2,6 casillas (`SPITTER.range`); el Minstrel, a 3,5. No hay ninguna tropa que dispare de lejos de verdad. Blaster, el Francotirador, es el brote 11 y sus tropas iban a apuntar de lejos (`03-ruta-de-brotes.md`).

## 2. Objetivos

- **Elegir viendo** la común, la que dispara y la que dispara de lejos, y cómo queda la acorazada en pequeño.
- **Que sean una familia:** bichos de la ciudad que se han hecho la armadura con lo que hay en la calle.
- **Que se lea qué hace cada una** por la silueta, sin color y a tamaño de móvil.
- **Que no se confundan** con el Brick ni con los gusanos y bichos de los brotes 1 a 8.

## 3. Alcance

**Incluye:** tres propuestas de cada una de las tres tropas nuevas y dos de la acorazada; cada una con su andar, su ataque, su golpe y su caída; pestañas nuevas en `/proposals/bichos.html`; una escena con todas juntas sobre la ciudad; propuestas de nombre; `docs/guias/desarrollo.md` al día.

**No incluye:** meterlas en `ENEMIES`, sus números y sus reglas (T-098); la voladora (brote 12); las variantes de color; sonidos; el escenario de la ciudad en el juego (T-097).

## 4. Decisiones pendientes

Con la galería delante, Carmine eligió el 23 dic 2026 la hormiga, la tapa a la espalda, la araña y la mantis: es `chosen`, en `src/game/view/cityTroops/catalog.ts`.

Cerrado por Carmine el 22 dic 2026: tropas nuevas para la ciudad; reglas reutilizadas; la acorazada es la B del Brick en pequeño; ni ocultas ni saltadoras; el Brick de siempre las acompaña.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TC-01 | ¿Una tropa que dispara o dos? | **Cerrada (23 dic 2026):** a) dos, la de corta distancia, desde el brote 10, y la de larga, que estrena Blaster en el 11 | Cerrada | **Carmine (23 dic 2026)** |
| TC-02 | La común | **Cerrada (23 dic 2026):** a), la hormiga con chapa. Opciones: a) **Hormiga con chapa de botella** de casco, en fila. b) **Cucaracha con un vaso de cartón** encima. c) **Pececillo de plata** con escamas de monedas | Cerrada | **Carmine (23 dic 2026)** |
| TC-03 | La acorazada | **Cerrada (23 dic 2026):** a), la tapa a la espalda, de caparazón. Opciones: a) El escarabajo B con la tapa **a la espalda, de caparazón**. b) Con la tapa **delante, de canto**, como en la propuesta | Cerrada | **Carmine (23 dic 2026)** |
| TC-04 | La que dispara | **Cerrada (23 dic 2026):** c), la araña con surtidor. Opciones: a) **Escarabajo bombardero con un bote de espray** de abdomen; los de verdad disparan un chorro. b) **Chinche con un extintor**. c) **Araña con un surtidor de gasolina** | Cerrada | **Carmine (23 dic 2026)** |
| TC-05 | La que dispara de lejos | **Cerrada (23 dic 2026):** a), la mantis farola. Opciones: a) **Mantis farola:** alta y quieta, apunta con un haz de luz antes de disparar. b) **Saltamontes con antena** de televisión como ballesta. c) **Caracol con una cámara de tráfico** | Cerrada | **Carmine (23 dic 2026)** |
| TC-06 | Nombres. En inglés en los dos idiomas, como Copycat o Brick | Común, *Capper*; acorazada, *Lid*; la que dispara, *Sprayer*; la de lejos, *Spotter*. **Sigue abierta: pasa a T-098**, que es donde se usan | Los propuestos, tras comprobar que suenan bien | Carmine |

## 5. Criterios de aceptación

### Las propuestas

- [x] Las once propuestas (TC-02 a TC-05) se ven animadas: andar, atacar, recibir un golpe y caer.
- [x] Todas llevan un objeto de la calle, reconocible, sin marcas ni letras.
- [x] La acorazada se ve al lado del Brick del juego en sus dos versiones, y mide alrededor de dos tercios.
- [x] Ninguna usa el naranja o el rojo del quemado, el azul del frenado ni el morado del oculto como color principal.
- [x] La medallita de nivel, el aura, las llamas y la escarcha se leen encima de todas.

### La galería

- [x] Vitrina: una fila por tropa, con sus propuestas y su letra.
- [x] Silueta: las mismas en negro, junto al gusano, el Lurker, el Copycat y el Brick.
- [x] Tablero: una oleada de cada familia sobre la ciudad (`CITY_LANDSCAPE`), con plantas de verdad, también en el móvil pequeño.
- [x] Las tres luces de la ciudad (LC-02) si salen baratas; si no, solo de día y de noche.
- [x] La galería sigue fuera del build.

### Calidad

- [x] El arte nuevo va en archivos nuevos, sin Phaser, con las utilidades de `bugArt.ts`. Ninguno pasa de 800 líneas (regla 18).
- [x] `npm test` y `npm run build` pasan y `npm run mapa` está pasado.
- [x] El juego es idéntico al de antes.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **La ciudad es oscura y con mucho detalle:** un bicho gris se pierde. Es lo primero que hay que mirar en el tablero.
- **La común saldrá a decenas:** pocas piezas y pocas texturas. Que se pueda pintar una fila de 30 sin bajar el nivel gráfico.
- **Una cucaracha puede dar asco:** el tono es amigable. Ojos grandes y mejillas, como las demás.
- **La mantis farola es alta:** no puede tapar el carril de arriba.
- **Al teñirlas después** (`recruits`), el objeto de metal y el bicho tienen que cambiar de color de forma distinta.

## 7. Objetivo final con ejemplos

- **Vitrina, fila de la común:** la hormiga, la cucaracha y el pececillo andando, con su letra debajo.
- **Tablero de noche:** seis hormigas en fila, dos escarabajos, un Brick y una mantis al fondo con su haz sobre una disparadora. Se distinguen los cuatro papeles de un vistazo.
- **Error a evitar:** que alguien que ha jugado al brote 7 diga "otro Brick" al ver la acorazada.

## 8. Cómo probarlo (QA)

1. `npm run dev` y abrir `/proposals/bichos.html`.
2. Pestañas nuevas: vitrina, silueta y tablero.
3. Enseñar la silueta a alguien que no conozca el juego y preguntar cuál dispara.
4. Mirarlo en el móvil.
5. Jugar una ronda del brote 7: todo igual.
