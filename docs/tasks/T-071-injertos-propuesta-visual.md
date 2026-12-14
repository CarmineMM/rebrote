# [Arte] Injertos: propuesta visual para las piezas de Patty

- **Estado:** Completada (14 dic 2026, 0.21.6)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** la task de sustitución, que solo se escribe si Carmine dice que sí al verlas (IJ-06)
- **Origen:** conversación de diseño del 14 dic 2026

## 1. Contexto

Quienes probaron el juego dicen que se parece a Plantas contra Zombies. Ya se rediseñó la disparadora (T-016) y se probó otro suelo (T-050, que dice: "después vendrán la bandeja de cartas, la mina y el muro, aún sin task"). Al ver la ballesta de Ada en el tablero, Carmine se dio cuenta de que le gusta más un objeto sin cara, con una silueta clara, que una planta con ojos. Pero no quiere que las piezas de Patty pasen a ser artilugios: eso es lo de Ada, y Patty y Boxer se quedan.

La idea que se quiere ver es **los injertos**: Boxer le quita los chips a la chatarra y Patty le injerta una planta, que hace de motor. La pieza es un objeto, pero lleva algo vivo dentro. Encaja con la historia sin inventar nada: las plantas las creó Patty "con biología y con la ayuda de Boxer", y la IA no controla lo que no lleva chip (`docs/specs/04-historia.md`, "Por qué disparan las plantas"). Además es el espejo de la IA final, una máquina que echa raíces: esto es lo vivo apropiándose de las máquinas, como la placa reconquistada del escenario de afuera.

Esta task es **solo la propuesta**: una galería de desarrollo para decidir viendo, como se hizo con la disparadora, el suelo y la ballesta. En el juego no cambia nada.

Hoy (comprobado el 14 dic 2026, en 0.21.5):

- La disparadora del juego es "Brote" (`SHOOTER` en `src/game/view/shooterShape.ts`). Cada forma es un `ShooterDesign` (`src/game/view/shooters/design.ts`) con sus medidas, sus cañones (`barrels`), sus marcas, su medallita y su pintor para 1, 2 y 3 cañones en normal, fuego, hielo y escudo. Están en `SHOOTER_DESIGNS` (`shooters/catalog.ts`) y el juego solo importa la activa, así que una forma nueva no entra en `npm run build` mientras no sea `SHOOTER`.
- `ShooterDesign` obliga a tener un ojo (`eye`), y el test de las formas (`shooters/designs.test.ts`) coloca la medallita "en la nuca, sin tapar el ojo". Una forma sin cara no cabe hoy en esa interfaz.
- La mina de fuego y la de hielo comparten forma y cambian de paleta (`paintMine` y `MINE_PALETTES`, `src/game/view/plantArt.ts:300` y `:204`; medidas en `MINE_SIZE`, línea 18). **Su cara cuenta cosas del juego:** dormida cierra los ojos, y en la cuenta atrás los abre mucho, suda y le brilla la mecha.
- El muro (el escudo sembrado solo) es una cúpula de corteza con cara (`paintWall`, `src/game/view/wallArt.ts:635`; `WALL_SIZE`, línea 16). **Su desgaste también se lee en la cara:** tiene tres estados (`wallWear`, línea 26) y "se le nota el apuro".
- Los colores de cada variante y las piezas comunes (hojas, brotes, semilla dorada) están en `src/game/view/shooters/kit.ts` (`SHOOTER_COLORS`, `LEAF`).
- La galería de la disparadora (`/proposals/disparadoras.html`, `src/dev/shooterLab.tsx` y `shooterLabScenes.ts`) tiene vitrina, tablero y prueba de silueta, y anima las formas con la vista de verdad (`PlantView`). La de artilugios (`/proposals/artilugios.html`, `src/dev/gadgetLab.tsx`) enseña la ballesta junto a la disparadora y el muro, y en el móvil pequeño.
- La ballesta elegida es la a), el trípode de tablas (`src/game/view/crossbowDesigns.ts`), con su paleta de madera, cuerda y latón (`crossbowKit.ts`).
- El tono de la historia nombra las "plantas con ojos" como parte de lo amigable del juego (`04-historia.md`, "Tono").

## 2. Objetivos

- **Decidir viendo.** Tres propuestas de injerto pintadas por código, con toda la familia de Patty (disparadora, fuego, hielo y escudo), al lado de lo que hay hoy y de la ballesta.
- **Silueta propia y sin cara.** Que a oscuras no recuerden a ningún otro juego, y que sin ojos sigan pareciendo vivas.
- **Que no se pierda información.** Lo que hoy cuentan las caras (la mina a punto de explotar, el muro gastado) se tiene que leer igual de rápido por otro medio.
- **Que se distingan de lo de Ada** de un vistazo: lo de Patty siempre lleva algo verde y vivo; lo de Ada, nunca.
- **Que la sustitución, si llega, sea barata:** las disparadoras propuestas ya son formas del catálogo, con sus medidas y sus cañones de verdad.

## 3. Alcance

**Incluye:** tres propuestas de disparadora como formas nuevas del catálogo (1, 2 y 3 cañones; normal, fuego, hielo y escudo); para cada propuesta, su mina (dormida y en cuenta atrás, en fuego y en hielo) y su muro (entero y con el desgaste máximo), con las medidas de hoy; una galería solo de desarrollo, `/proposals/injertos.html` (sugerida), con vitrina, tablero, silueta, familia y móvil; lo mínimo para que una forma sin cara quepa en `ShooterDesign` sin cambiar las formas que ya existen; `docs/guias/desarrollo.md` con la página nueva.

**No incluye:** cambiar nada del juego (la disparadora sigue siendo "Brote", y la mina y el muro, los de hoy); la sustitución en tablero, cartas, ficha, portada, tours, icono, catálogo y cinemática (otra task, tras IJ-06); textos del juego y de la historia (las piezas se siguen llamando disparadora, fuego, hielo, escudo y muro; lo que haya que cambiar donde dice "planta" va con la sustitución); reglas, números, sonidos y partidas guardadas; los inventos de Patty (granada, muro de hielo, recolocar), que no son plantas; las semillas que se disparan y la moneda.

## 4. Decisiones pendientes

Cerradas por Carmine el 14 dic 2026, IJ-01 a IJ-05 con la recomendación. IJ-06 sigue abierta: Carmine vio la galería y cerró la task el 14 dic 2026 sin decidirla aún; cuando la responda, se anota aquí y, si es que sí, se escribe la task de sustitución.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IJ-01 | ¿Qué tres formas se proponen? | **Cerrada (14 dic 2026):** a) regadera, b) tubería y c) carcasa: tres siluetas muy distintas (redonda, de tubos y cuadrada) y tres orígenes de la chatarra (el jardín, la fontanería y los aparatos) | Cerrada | **Carmine (14 dic 2026)** |
| IJ-02 | ¿Con cara o sin cara? | **Cerrada (14 dic 2026):** a) sin cara ninguna; la vida la dan la respiración, las hojas que se mecen y el retroceso al disparar. Si al verlas quedan frías, se prueba b) (una flor que hace de mirada) en la elegida. "Brote" sale al lado para comparar | Cerrada | **Carmine (14 dic 2026)** |
| IJ-03 | ¿Cómo se pinta cada variante? | **Cerrada (14 dic 2026):** a) el metal se queda neutro (óxido, esmalte gastado) y el color de la variante lo llevan la planta y un detalle del objeto: verde la normal, naranja y rojo el fuego, azul claro el hielo, corteza el escudo | Cerrada | **Carmine (14 dic 2026)** |
| IJ-04 | ¿Cómo avisa la mina sin cara? | **Cerrada (14 dic 2026):** a) con el objeto: dormida, tapa cerrada y luz apagada; en cuenta atrás, la mecha encendida, la tapa que tiembla y un brillo que late cada vez más deprisa. Se comprueba en la galería junto a la mina actual | Cerrada | **Carmine (14 dic 2026)** |
| IJ-05 | ¿Cómo se gasta el muro sin cara? | **Cerrada (14 dic 2026):** a) con el material: chapa abollada, remaches que saltan y la planta de dentro asomando cada vez más | Cerrada | **Carmine (14 dic 2026)** |
| IJ-06 | Tras verlas: ¿se sigue adelante? | a) Sí, con una de las tres (se escribe la task de sustitución). b) Sí, pero mezclando piezas de varias. c) Solo quitar las caras a las plantas de hoy. d) No: las plantas se quedan como están | Se decide en la galería, con la prueba de la silueta hecha a personas ajenas al proyecto. **Abierta:** la task se cerró el 14 dic 2026 sin esperarla (Carmine) | Carmine |

## 5. Criterios de aceptación

### Las propuestas

- [x] Tres formas nuevas de disparadora (IJ-01) en `src/game/view/shooters/`, dentro de `SHOOTER_DESIGNS`, cada una con 1, 2 y 3 cañones en normal, fuego, hielo y escudo (36 dibujos).
- [x] En las tres, los cañones se cuentan de un vistazo, las semillas salen de la boca de cada uno y la medallita de nivel se lee sin tapar cañones ni marcas.
- [x] Ninguna lleva cara (IJ-02). Todas llevan algo verde y vivo a la vista, y ninguna usa la paleta de madera, cuerda y latón de la ballesta.
- [x] Cada propuesta tiene su mina, dormida y en cuenta atrás, en fuego y en hielo (misma forma y otra paleta, como hoy), con las medidas de `MINE_SIZE`. La cuenta atrás se lee sin cara (IJ-04).
- [x] Cada propuesta tiene su muro, entero y con el desgaste máximo, con las medidas de `WALL_SIZE` (IJ-05).
- [x] Los colores de cada variante siguen IJ-03.

### La galería

- [x] Página solo de desarrollo, `/proposals/injertos.html` (sugerida), fuera de `npm run build`, con sus textos en español sin pasar por `src/i18n/`.
- [x] **Vitrina:** una fila por propuesta y otra con lo de hoy ("Brote", la mina y el muro actuales), a tamaño de tablero. Las disparadoras respiran, brotan al sembrarse, disparan, crecen al fusionar (1, 2 y 3 cañones) y se marchitan con la vista de verdad (`PlantView`).
- [x] **Tablero:** con la cámara inclinada, sobre el césped del refugio y sobre el escenario de afuera, un carril por propuesta con disparadoras de varias variantes, una mina y un muro, y tropas viniendo. La ballesta de Ada, en el mismo tablero.
- [x] **Familia:** una vista con las piezas de Patty de una propuesta y la ballesta, juntas, para comprobar que se sabe de quién es cada una.
- [x] **Silueta:** las tres propuestas y "Brote" en negro sobre blanco, grandes, como A, B, C y D en orden al azar y sin nombres, con "Mostrar nombres" y "Barajar". También la mina y el muro.
- [x] **Móvil:** todo a 812 × 375 y a 568 × 320: las variantes se distinguen y los cañones se cuentan.
- [x] La mina de cada propuesta se ve pasar de dormida a cuenta atrás al lado de la mina actual, a la vez.
- [x] Se puede cambiar el nivel gráfico (Bajo, Alto y Ultra).

### Nada cambia en el juego

- [x] `SHOOTER` sigue siendo "Brote", y la mina y el muro, los de hoy. Las texturas del juego salen idénticas a las de antes de la task.
- [x] Si `ShooterDesign` cambia para admitir formas sin cara, las cuatro formas que ya existen siguen pasando sus tests tal cual, y las nuevas tienen los suyos: medidas, cañones de arriba abajo con la boca a la derecha, una marca por cañón y medallita sin tapar nada.
- [x] Reglas, números, sonidos, textos y partidas guardadas no cambian.

### Calidad

- [x] Respeta los niveles gráficos (ADR-0006) y la escala de arte, y sigue `docs/guias/graficos/plantas.md`.
- [x] `docs/guias/desarrollo.md` nombra la página nueva y lo que enseña.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: nada cambia para el jugador, parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Prueba de la silueta:** enseñar las siluetas a alguien ajeno al proyecto y preguntar a qué le recuerdan. Si nombra otro juego, esa propuesta no vale.
- **La tubería tiene un parecido peligroso:** un tubo vertical con una planta asomando recuerda a un enemigo muy conocido de otro juego. Por eso b) son codos oxidados, nunca un tubo verde y recto con la planta saliendo por arriba. Si aun así la silueta lo recuerda, se descarta.
- **Perder el encanto.** Sin ojos, el tablero puede quedar frío, y el tono del juego cuenta con las "plantas con ojos". Si pasa con las tres, queda IJ-02 b) antes de rendirse.
- **Confundirse con lo de Ada.** Chatarra y artilugios son vecinos. La regla del verde vivo y la paleta distinta se comprueban en la vista "Familia".
- **Un aparato en tu bando (propuesta c).** En la historia, lo que lleva chip es del enemigo. La carcasa tiene que verse vaciada y tomada por la planta, no encendida: sin luces ni pantallas.
- **Fusionar:** pasar de 1 a 2 y a 3 cañones tiene que crecer sin saltos raros (un caño más, un tubo más, un conducto más).
- **Infundir escudo:** en un objeto de metal, la variante de escudo tiene que seguir leyéndose como "más vida" y distinguirse de la normal.
- **El jardincito de los niveles con premio (T-027)** acompaña a la disparadora: comprobar en la vitrina que no choca con las formas nuevas.
- **Detalle fino que no se ve en pequeño:** remaches, óxido y juntas se pierden a 568 × 320. Manda la silueta.
- **Coste si se dice que sí:** la sustitución toca tablero, cartas, ficha, portada, tours, icono, catálogo, la cinemática de la salida y los textos que dicen "planta". No es esta task, pero conviene saberlo al decidir IJ-06.

## 7. Objetivo final con ejemplos

- **Vitrina, fila de la regadera:** 1, 2 y 3 caños en normal, fuego, hielo y escudo; al pulsar "Fusionar", le sale un caño más.
- **Mina de la tubería en cuenta atrás:** al lado de la mina de hoy, alguien que no conoce el juego dice cuál de las dos está a punto de explotar igual de rápido.
- **Vista "Familia":** las piezas de la carcasa y la ballesta; se señala sin dudar cuál es de Patty y cuál de Ada.
- **Silueta ante 3 personas ajenas:** ninguna nombra otro juego.
- **Error a evitar:** que al abrir el juego la disparadora ya no sea "Brote", o que `npm run build` empaquete las propuestas.

## 8. Cómo probarlo (QA)

1. `npm run dev` y abrir `/proposals/injertos.html`: recorrer vitrina, tablero, familia, silueta y móvil.
2. En la vitrina, sembrar, fusionar, infundir y marchitar cada propuesta, y comparar con "Brote".
3. Ver la mina de cada propuesta armarse al lado de la actual.
4. Hacer la prueba de la silueta con alguien ajeno al proyecto.
5. Abrir el juego y jugar dos rondas: todo sigue como antes.
6. Responder IJ-06.
