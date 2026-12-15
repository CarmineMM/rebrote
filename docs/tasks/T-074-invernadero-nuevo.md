# [Invernadero] El Invernadero nuevo: sitio para el Taller y el Refugio

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-073 (el Taller de Ada ya existe como pestaña)
- **Bloquea a:** T-075 (el Refugio necesita su sitio)
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` ("El Invernadero nuevo")

## 1. Contexto

Carmine quiere que, al vencer a Melissa, se abra un Invernadero nuevo: con las mejoras de la ballesta (T-073) y con los supervivientes (T-075). El de hoy se pensó para una sola cosa, el Laboratorio de Patty, y con el Taller de Ada y el Refugio no cabe todo. Como con el Invernadero anterior (T-036), primero se decide viendo maquetas y luego se aplica la elegida.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- El Invernadero es `src/ui/Greenhouse.tsx`: el menú (Reanudar, Siguiente brote, Ruta de brotes, Historia) y, siempre abierto a la izquierda, el Laboratorio de Patty (`src/ui/PattyLab.tsx`, T-036) con los inventos y el vivero. Patty sale dentro (`GreenhousePatty.tsx`) y el saldo de semillas, arriba (`SeedBalance`). Antes de un brote se eligen los inventos que se llevan.
- De fondo, la escena pinta el refugio de noche (`src/game/scenes/TitleScene.ts`, T-036).
- Sus estilos están en `src/styles/greenhouse.css`.
- La galería de maquetas ya existe: `/proposals/invernadero.html` (`src/dev/greenhouseLab.tsx` y `greenhouseMockups.tsx`). Enseña cada maqueta a 1600 × 900, 812 × 375 y 568 × 320, dentro de un marco de ese tamaño, y usa las reglas de verdad: se puede fabricar y mejorar, con un progreso que vive solo en la página.
- Tras T-073, el Taller de Ada es una pestaña junto al Laboratorio.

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

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IV-01 | ¿Qué tres maquetas? | a) **El plano:** el Invernadero como un lugar que se ve entero, con tres sitios que se tocan (la mesa de Patty, el banco de Ada y la zona de los supervivientes) y el menú en una esquina; al tocar un sitio se abre su panel. b) **Pestañas:** como hoy, con el panel de la izquierda en tres pestañas (Laboratorio, Taller y Refugio) y el menú a la derecha. c) **Tres tarjetas:** el menú en el centro y debajo tres tarjetas con el resumen de cada sitio (saldo, lo que hay por recoger, lo que se puede mejorar), que se abren a pantalla completa | Las tres. b) es la más barata; a) es la que más se siente un lugar, y la más difícil de encajar a 568 × 320 | Carmine |
| IV-02 | ¿Quién ve el Invernadero nuevo? | a) Todos, con una sola pantalla: antes de vencer a Melissa solo enseña lo que está abierto (el Laboratorio) y al vencerla aparecen el Taller y el Refugio; b) dos pantallas distintas, la de hoy antes de Melissa y la nueva después | a): una sola pantalla que mantener, y el cambio se sigue notando porque aparecen dos sitios nuevos con su aviso | Carmine |
| IV-03 | ¿Cuál pasa a la fase 2? | La que elija Carmine al verlas | La fase 2 no empieza sin esta respuesta | Carmine |

## 5. Criterios de aceptación

### Fase 1: maquetas

- [ ] `/proposals/invernadero.html` enseña las tres maquetas nuevas (IV-01) junto al Invernadero de hoy, cada una a 1600 × 900, 812 × 375 y 568 × 320.
- [ ] En cada maqueta se puede fabricar y mejorar en el Laboratorio y en el Taller con las reglas de verdad, y el Refugio enseña un ejemplo: 5 supervivientes, sitio para 8, dos oficios abiertos, uno con algo por recoger y dos cerrados.
- [ ] Los tres saldos (semillas y engranajes; las monedas no salen aquí) se ven siempre, cada uno con su icono.
- [ ] Cada maqueta se puede ver "antes de Melissa" y "después de Melissa" (IV-02).
- [ ] El juego sigue usando el Invernadero de hoy.
- [ ] La fase 2 no empieza hasta que IV-03 esté respondida.

### Fase 2: la elegida

- [ ] El Invernadero del juego es la maqueta elegida, con todo lo que tenía: reanudar, siguiente brote, ruta, historia, Laboratorio, vivero, inventos que se llevan y volver a la portada.
- [ ] Al vencer a Melissa por primera vez y entrar al Invernadero, un aviso dice que ha crecido y señala los sitios nuevos. Sale una sola vez por jugador.
- [ ] El Refugio sale como sitio "por llegar" hasta que T-075 lo abra.
- [ ] Se puede usar entero con teclado, y el foco va donde iba.
- [ ] Nada tapa nada a 568 × 320, y los botones se pueden tocar con el dedo.

### Calidad

- [ ] React pinta los menús y la escena, el fondo (regla 3). Si el fondo cambia, respeta los niveles gráficos (ADR-0006).
- [ ] Textos en español e inglés (regla 6). El jugador nunca lee "tienda", "comprar" ni "poder".
- [ ] Sonido al abrir cada sitio, con sus alternativas (regla 10), o los de hoy si encajan.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida al cerrar la fase 2 (regla 12: cambio de diseño, parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Jugador sin Melissa vencida:** ve el Invernadero con el Laboratorio y nada más (IV-02 a).
- **Jugador sin Creeper vencido:** no hay Invernadero, como hoy.
- **Partida a medias al entrar:** "Reanudar" sigue siendo el primer botón.
- **El plano en el móvil pequeño (maqueta a):** tres sitios, el menú y dos saldos en 568 × 320. Si no cabe sin apretar, esa maqueta no vale para móvil.
- **Rendimiento:** el Invernadero ya pinta una escena de fondo. Si la maqueta elegida añade dibujo animado, se mide con la página de rendimiento (T-060).
- **Tres sitios, tres personajes:** Patty en su laboratorio y Ada en su taller. Boxer no tiene sitio propio; puede ser quien recibe a los supervivientes (se decide en T-075).

## 7. Objetivo final con ejemplos

- **En la galería, maqueta "Pestañas" a 568 × 320:** se cambia de Laboratorio a Taller y a Refugio sin que nada se salga de la pantalla.
- **En el juego, tras vencer a Melissa:** al entrar sale "El Invernadero ha crecido", con el Taller de Ada y el Refugio señalados.
- **Error a evitar:** que un jugador que solo venció a Creeper vea sitios vacíos o cerrados que no entiende.

## 8. Cómo probarlo (QA)

1. `npm run dev` y abrir `/proposals/invernadero.html`: recorrer las tres maquetas a los tres tamaños, antes y después de Melissa.
2. Elegir una (IV-03).
3. Tras la fase 2: entrar al Invernadero con un perfil que solo venció a Creeper, y con otro que venció a Melissa.
4. Fabricar un invento, mejorar la cuerda de la ballesta y empezar un brote desde el Invernadero nuevo.
