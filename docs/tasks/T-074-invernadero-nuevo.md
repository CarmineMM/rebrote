# [Invernadero] El Invernadero nuevo: sitio para el Taller y el Refugio

- **Estado:** Completada (16 dic 2026, 0.22.1)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-073 (el Taller de Ada ya existe como pestaña)
- **Bloquea a:** T-075 (el Refugio necesita su sitio)
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` ("El Invernadero nuevo")

## 1. Contexto

Carmine quiere que, al vencer a Melissa, se abra un Invernadero nuevo: con las mejoras de la ballesta (T-073) y con los supervivientes (T-075). El de hoy se pensó para una sola cosa, el Laboratorio de Patty, y con el Taller de Ada y el Refugio no cabe todo. Como con el Invernadero anterior (T-036), primero se decide viendo maquetas y luego se aplica la elegida.

Hoy (comprobado el 16 dic 2026, en 0.22.0, ya con T-073):

- El Invernadero es `src/ui/Greenhouse.tsx`: el menú (Reanudar, Siguiente brote, Ruta de brotes, Historia) y, siempre abierto a la izquierda, el Laboratorio de Patty (`src/ui/PattyLab.tsx`, T-036) con los inventos y el vivero. Patty sale dentro (`GreenhousePatty.tsx`) y el saldo de semillas, arriba (`SeedBalance`). Antes de un brote se eligen los inventos que se llevan.
- De fondo, la escena pinta el refugio de noche (`src/game/scenes/TitleScene.ts`, T-036).
- Sus estilos están en `src/styles/greenhouse.css`.
- La galería de maquetas ya existe: `/proposals/invernadero.html` (`src/dev/greenhouseLab.tsx`, `greenhouseMockups.tsx` y los decorados en SVG de `greenhouseBackdrops.tsx`). Enseña cada maqueta a 1600 × 900, 812 × 375 y 568 × 320, dentro de un marco de ese tamaño, y usa las reglas de verdad: se puede fabricar y mejorar, con un progreso que vive solo en la página. Sus tres maquetas son las de T-036 (Laboratorio de día, Refugio en la noche y Puesto en la azotea), ya elegidas y anteriores al Laboratorio de hoy.
- Tras T-073, el Taller de Ada (`src/ui/AdaWorkshop.tsx`) es una pestaña encima de la del Laboratorio, en el mismo sitio de la izquierda (`LabDesk`, en `Greenhouse.tsx`), y solo sale con Melissa vencida (`isWorkshopOpen`, `src/game/core/gears.ts`). El saldo de engranajes (`GearBalance`) va junto al de semillas arriba del menú. Lo que se hace en los dos sitios llega por `LabActions` (`src/ui/useLabActions.ts`).

## 2. Objetivos

- **Un Invernadero donde quepan tres sitios:** el Laboratorio de Patty, el Taller de Ada y el Refugio, además del menú y la ruta.
- **Decidir viendo:** tres maquetas que funcionan, a los tres tamaños.
- **Que se note que crece:** al vencer a Melissa, el Invernadero cambia y lo dice.
- **Que quepa en el móvil pequeño** sin perder nada.

## 3. Alcance

**Incluye, fase 1 (maquetas):** tres maquetas nuevas en la galería, con el Laboratorio y el Taller de verdad y el Refugio como hueco con contenido de mentira (supervivientes, sitio y oficios de ejemplo). Nada del juego cambia.

**Incluye, fase 2 (la elegida):** aplicar la maqueta elegida en el juego; el aviso de que el Invernadero crece al vencer a Melissa; `mecanicas/interfaz-y-progreso.md` y `guias/graficos/menus.md` al día.

**No incluye:** las reglas del Refugio ni sus pantallas por dentro (T-075 a T-077); la ruta de brotes; la pantalla de antes de vencer a Creeper.

## 4. Decisiones pendientes

IV-01 e IV-02, cerradas por Carmine el 16 dic 2026 con la recomendación. También decidió que las tres maquetas de T-036 salen de la galería: se queda el Invernadero de hoy y las tres nuevas. Ese mismo día, viendo las maquetas, eligió el plano (IV-03) con dos cambios.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IV-01 | ¿Qué tres maquetas? | **Cerrada (16 dic 2026): las tres.** a) **El plano:** el Invernadero como un lugar que se ve entero, con tres sitios que se tocan (la mesa de Patty, el banco de Ada y la zona de los supervivientes) y el menú en una esquina; al tocar un sitio se abre su panel. b) **Pestañas:** como hoy, con el panel de la izquierda en tres pestañas (Laboratorio, Taller y Refugio) y el menú a la derecha. c) **Tres tarjetas:** el menú en el centro y debajo tres tarjetas con el resumen de cada sitio (saldo, lo que hay por recoger, lo que se puede mejorar), que se abren a pantalla completa | Las tres. b) es la más barata; a) es la que más se siente un lugar, y la más difícil de encajar a 568 × 320 | **Carmine (16 dic 2026)** |
| IV-02 | ¿Quién ve el Invernadero nuevo? | **Cerrada (16 dic 2026): a).** a) Todos, con una sola pantalla: antes de vencer a Melissa solo enseña lo que está abierto (el Laboratorio) y al vencerla aparecen el Taller y el Refugio; b) dos pantallas distintas, la de hoy antes de Melissa y la nueva después | a): una sola pantalla que mantener, y el cambio se sigue notando porque aparecen dos sitios nuevos con su aviso | **Carmine (16 dic 2026)** |
| IV-03 | ¿Cuál pasa a la fase 2? | **Cerrada (16 dic 2026): a) El plano, con dos cambios.** 1) Entrar en un sitio es ir allí: la cámara se acerca al sitio y su panel aparece en él, no encima como una ventana; "← Invernadero" vuelve alejándose. 2) Donde quepa, quien lleva el sitio sale abajo a la derecha con una frase de ayuda: Patty en el Laboratorio, Ada en el Taller y Boxer con los supervivientes ("Aquí repartimos el trabajo") | La fase 2 no empieza sin esta respuesta | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

### Fase 1: maquetas

- [x] `/proposals/invernadero.html` enseña las tres maquetas nuevas (IV-01) junto al Invernadero de hoy, cada una a 1600 × 900, 812 × 375 y 568 × 320.
- [x] En cada maqueta se puede fabricar y mejorar en el Laboratorio y en el Taller con las reglas de verdad, y el Refugio enseña un ejemplo: 5 supervivientes, sitio para 8, dos oficios abiertos, uno con algo por recoger y dos cerrados.
- [x] Los tres saldos (semillas y engranajes; las monedas no salen aquí) se ven siempre, cada uno con su icono.
- [x] Cada maqueta se puede ver "antes de Melissa" y "después de Melissa" (IV-02).
- [x] El juego sigue usando el Invernadero de hoy.
- [x] La fase 2 no empieza hasta que IV-03 esté respondida.

Fase 1 hecha el 16 dic 2026, a la espera de IV-03. Cómo quedaron las maquetas:
- Usan los componentes del juego (`PattyLab`, `AdaWorkshop` y, en "Hoy", `Greenhouse`) con las reglas de verdad sobre un progreso de la página. Las fotos de la disparadora y de la ballesta, y el refugio de fondo, se pintan con los mismos pintores de Canvas 2D del juego, sin Phaser (`src/dev/greenhouseKit.tsx`).
- El Refugio de ejemplo (`src/dev/refugeMock.tsx`) usa los números de la spec: ampliar el sitio de 8 a 11 cuesta 3000 semillas y un puesto más, 10 engranajes; "Recoger" pasa el cesto (84) al saldo.
- Los sitios recién abiertos llevan "¡Nuevo!" hasta que se entra en ellos: es una forma de señalarlos (fase 2, el aviso de que el Invernadero crece).
- En El plano, el menú va arriba a la derecha y la vuelta a la portada pasa a un botón pequeño del menú: abajo está el Invernadero. En el móvil no hay título, como hoy.

### Fase 2: la elegida

- [x] El Invernadero del juego es la maqueta elegida, con todo lo que tenía: reanudar, siguiente brote, ruta, historia, Laboratorio, vivero, inventos que se llevan y volver a la portada.
- [x] Tocar un sitio es ir allí (IV-03): la cámara de la escena se acerca a él, su panel aparece encima y "← Invernadero" (o Esc) vuelve alejándose. Con movimiento reducido, sin el viaje.
- [x] Donde quepa, quien lleva el sitio sale abajo a la derecha y dice una frase de ayuda, letra a letra y con su voz: Patty en el Laboratorio, Ada en el Taller y Boxer en el Refugio. Tocarlo dice otra. En el móvil, su retrato pequeño y la frase van en la barra de arriba.
- [x] Al vencer a Melissa por primera vez y entrar al Invernadero, un aviso dice que ha crecido y señala los sitios nuevos. Sale una sola vez por jugador.
- [x] El Refugio sale como sitio "por llegar" hasta que T-075 lo abra.
- [x] Se puede usar entero con teclado, y el foco va donde iba.
- [x] Nada tapa nada a 568 × 320, y los botones se pueden tocar con el dedo.

### Calidad

- [x] React pinta los menús y la escena, el fondo (regla 3). Si el fondo cambia, respeta los niveles gráficos (ADR-0006).
- [x] Textos en español e inglés (regla 6). El jugador nunca lee "tienda", "comprar" ni "poder".
- [x] Sonido al abrir cada sitio, con sus alternativas (regla 10), o los de hoy si encajan.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida al cerrar la fase 2 (regla 12: cambio de diseño, parche) y línea nueva en `CHANGELOG.md`.

Fase 2 hecha el 16 dic 2026. Cómo quedó:
- El plano lo pinta la escena (`src/game/view/greenhousePlan.ts`, con medidas y pintores en `greenhouseArt.ts`) y React pone encima los sitios, el menú, el aviso y la visita (`src/ui/greenhouse/`). `LabDesk`, las pestañas y `GreenhousePatty` ya no existen; las frases de Patty siguen en su sitio, tras la de ayuda. La galería se queda con las tres maquetas (la "de hoy" se quitó: es el juego).
- Lo visto va en el hueco `invernadero` del perfil: si el aviso salió y en qué sitios nuevos se ha entrado ("¡Nuevo!"). El aviso espera a las viñetas y al aviso de beta.
- Sonido: los de hoy encajan. Tocar un sitio suena como un botón y, al llegar, quien lo lleva habla con su voz (`voicePatty`, `voiceAda`, `voiceBoxer`); no hizo falta uno nuevo.
- Rendimiento: el plano añade dos bustos que respiran y parpadean y tres tarros (el latido y el halo, solo con `glows`). La página de rendimiento (T-060) mide el tablero, no el Invernadero; medido a mano en Chrome sin ventana sobre la RTX 4060, a 1600 × 900: 60 fps en el plano y durante el viaje, en Ultra y en Bajo. La primera vez que se va a cada sitio hay una tarea de 50 a 60 ms justo al tocarlo (React monta el panel y pinta el retrato de quien lo lleva), antes de que la cámara empiece a moverse; las siguientes, ninguna.
- Probado en Chrome sin ventana a 1600 × 900, 1280 × 720, 812 × 375 y 568 × 320, antes y después de Melissa, en español e inglés, con teclado y con movimiento reducido.

## 6. Casos límite y riesgos

- **Jugador sin Melissa vencida:** ve el Invernadero con el Laboratorio y nada más (IV-02 a).
- **Jugador sin Creeper vencido:** no hay Invernadero, como hoy.
- **Partida a medias al entrar:** "Reanudar" sigue siendo el primer botón.
- **El plano en el móvil pequeño (maqueta a):** tres sitios, el menú y dos saldos en 568 × 320. Si no cabe sin apretar, esa maqueta no vale para móvil.
- **Rendimiento:** el Invernadero ya pinta una escena de fondo. Si la maqueta elegida añade dibujo animado, se mide con la página de rendimiento (T-060).
- **Tres sitios, tres personajes:** Patty en su laboratorio, Ada en su taller y Boxer con los supervivientes (IV-03, Carmine, 16 dic 2026). Lo que hace Boxer dentro del Refugio, más allá de recibir y ayudar, se decide en T-075.

## 7. Objetivo final con ejemplos

- **En la galería, maqueta "Pestañas" a 568 × 320:** se cambia de Laboratorio a Taller y a Refugio sin que nada se salga de la pantalla.
- **En el juego, tras vencer a Melissa:** al entrar sale "El Invernadero ha crecido", con el Taller de Ada y el Refugio señalados.
- **Error a evitar:** que un jugador que solo venció a Creeper vea sitios vacíos o cerrados que no entiende.

## 8. Cómo probarlo (QA)

1. `npm run dev` y abrir `/proposals/invernadero.html`: recorrer las tres maquetas a los tres tamaños, antes y después de Melissa.
2. Elegir una (IV-03).
3. Tras la fase 2: entrar al Invernadero con un perfil que solo venció a Creeper, y con otro que venció a Melissa.
4. Fabricar un invento, mejorar la cuerda de la ballesta y empezar un brote desde el Invernadero nuevo.
