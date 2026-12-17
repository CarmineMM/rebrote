# [Taller] Los ingenios de Ada: la rueda dentada y los abrojos

<!-- Estado: "En curso" al empezar; "Completada (fecha, versión)" al cerrar (CLAUDE.md). Se cambia también en la tabla de README.md y, al cerrarla, su fila pasa a completadas.md. -->

- **Estado:** Completada (17 dic 2026, 0.30.0)
- **Prioridad:** Baja (va después del Taller y del Invernadero nuevo)
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-073 (engranajes y Taller) y T-074 (el Invernadero nuevo)
- **Bloquea a:** ninguna
- **Origen:** idea de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` ("Parte 4")

## 1. Contexto

Carmine quiere especiales nuevos, como la granada, el muro de hielo o recolocar, pero de Ada y pagados con engranajes, disponibles una vez superado el brote 6. Sus dos ideas: algo que recorre un carril haciendo daño a los enemigos por los que pasa, y un camino de púas que se coloca como el muro de hielo y daña a los que lo pisan, con un daño moderado y algo más de duración que el muro. Aceptó que lo primero sea una rueda dentada gigante en vez de un carrito o una moto, para no recordar al cortacésped de otro juego.

Hoy (comprobado el 15 dic 2026, en 0.21.7; al empezarla, en 0.29.3, el Taller, la mesa de investigación y Chernobyl ya estaban, y `combat.ts` y `BoardScene.ts` en su tope de tamaño):

- Los inventos de Patty son tres: `PowerId = 'relocate' | 'grenade' | 'iceWall'` (`src/game/core/powers.ts:23`). Se fabrican con semillas en el Laboratorio (`SHOP.powerPrices`: 1000, 1500 y 2000), tienen niveles del 1 al 10 y se lanzan desde el panel izquierdo (`src/ui/PowerPanel.tsx`).
- A un brote se llevan 2 (`POWERS.maxCarried`), elegidos antes de empezarlo, con 1 carga cada uno (`chargesPerMatch`). La granada y el muro solo se usan en el ataque (`usableInPrep`).
- La granada hace 200 de daño en el nivel 1 a todo lo que esté a 1,8 casillas (`GRENADE`). El muro de hielo son tres bloques en una columna que duran 30 s (`ICE_WALL`); para ponerlo, sus casillas tienen que estar vacías.
- Su arte está en `src/game/view/powerArt.ts` y sus vistas en `grenadeView.ts` e `iceWallView.ts`.
- Vocabulario (regla 5): "invento" es lo que Patty fabrica y se lanza desde el panel izquierdo.

## 2. Objetivos

- **Dos especiales de Ada,** sin chips: la rueda dentada y los abrojos.
- **Que se paguen con engranajes** en el Taller, tras vencer a Melissa.
- **Que obliguen a elegir:** se siguen llevando 2 a cada brote, entre inventos e ingenios.
- **Que no recuerden a otro juego:** ni un cortacésped ni una planta de pinchos.

## 3. Alcance

**Incluye:** los dos ingenios en `core` con test y sus números en `balance`; fabricarlos en el Taller; elegirlos antes del brote y lanzarlos desde el panel izquierdo; su aspecto (propuestas), sus animaciones, sus fichas, sus sonidos y sus tours; el bot de la simulación; vocabulario y specs al día.

**No incluye:** mejorarlos (más adelante, con pasos como los de la ballesta); más ingenios; cambiar los inventos de Patty.

## 4. Decisiones pendientes

Cerrado por Carmine el 15 dic 2026: los especiales de Ada con engranajes tras el brote 6; la rueda dentada (IG-01); las púas, con daño moderado y algo más de duración que el muro de hielo. El 17 dic 2026 aceptó todas las recomendaciones de abajo (IG-02 a IG-09). IG-09 era elegir en la galería: eligió las a) de los dos el mismo día, y los sonidos se quedan como están.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IG-02 | Las púas tienen un pariente en otro juego (una planta de pinchos) | a) Abrojos de chatarra, sin nada vivo, que duran un rato y no se siembran como planta; b) descartarlas | a) | **Cerrada (17 dic 2026): a)** |
| IG-03 | ¿Cómo se llaman estos especiales? | a) Ingenios, los de Ada (*Devices*); los de Patty siguen siendo inventos. b) Inventos todos | a) | **Cerrada (17 dic 2026): a)** |
| IG-04 | ¿Cuántos se llevan a un brote? | a) Los 2 de siempre, a elegir entre inventos e ingenios; b) 2 inventos y 1 ingenio | a) | **Cerrada (17 dic 2026): a)** |
| IG-05 | ¿A quién no afectan? | Ninguno de los dos toca a lo que va por el aire o bajo tierra. A los ocultos, sí. A los jefes, como a los demás (O-06) | Así | **Cerrada (17 dic 2026): así** |
| IG-06 | La rueda: números | Se lanza en el ataque sobre un carril; sale por la izquierda y lo recorre entero a 4 casillas/s; a cada enemigo que cruza le hace 150 de daño, una vez; no frena ni empuja; pasa por encima de lo sembrado sin dañarlo. Precio: 40 engranajes | Esos, PROVISIONAL: menos daño que la granada (200), pero a todo un carril | **Cerrada (17 dic 2026): esos** |
| IG-07 | Los abrojos: números | Se colocan en el ataque como el muro de hielo: tres casillas vacías en una columna. Duran 45 s. A cada enemigo que camina por encima, 40 de daño por segundo; no lo paran ni lo frenan. Mientras están, ahí no se siembra. Precio: 30 engranajes | Esos, PROVISIONAL: una tropa normal se lleva unos 160; un Brick, que cruza despacio, unos 500 | **Cerrada (17 dic 2026): esos** |
| IG-08 | ¿Tienen niveles? | a) No, de momento: se fabrican una vez y traen 1 carga; b) niveles como los inventos | a) | **Cerrada (17 dic 2026): a)** |
| IG-09 | Aspecto | Propuestas en `/proposals/artilugios.html`: la rueda, a) un engranaje de latón tan alto como una tropa, b) una rueda de madera con dientes de hierro; los abrojos, a) estrellas de chapa doblada, b) clavos soldados en cruz | Elegir en la galería | **Cerrada (17 dic 2026): a) en los dos**, el engranaje de latón y las estrellas de chapa |

## 5. Criterios de aceptación

### En el Taller

- [x] Con Melissa vencida, el Taller ofrece fabricar la rueda dentada y los abrojos con engranajes (IG-06, IG-07). Se fabrican una vez y no se devuelven.
- [x] Antes de un brote se eligen 2 entre inventos e ingenios (IG-04). Lo elegido se recuerda.

### La rueda dentada

- [x] Se lanza desde el panel izquierdo eligiendo un carril, solo en el ataque. Tiene 1 carga por partida.
- [x] Recorre el carril entero de izquierda a derecha y le hace su daño, una vez, a cada enemigo que cruza (IG-05, IG-06). No daña ni mueve lo sembrado.
- [x] No sale sola: nunca se lanza porque un enemigo llegue al final.

### Los abrojos

- [x] Se colocan como el muro de hielo, en tres casillas vacías de una columna, solo en el ataque. 1 carga por partida.
- [x] Hacen su daño por segundo a cada enemigo que camina por encima (IG-07); no lo paran. Se ven gastarse y desaparecen a los 45 s.
- [x] Los enemigos no los muerden. Mientras están, en esas casillas no se siembra ni se monta.
- [x] Al Brick le hacen el daño entero: su escudo va delante, no debajo.

### Se ve, se oye y se aprende

- [x] Propuestas en la galería (IG-09) y los elegidos en el juego, animados, de madera, cuerda y metal, sin motor ni luces. Respetan los niveles gráficos.
- [x] Sonidos con alternativas (regla 10): la rueda rodando y golpeando, y los abrojos al caer y al pisarlos.
- [x] Cada uno llega con su tour (regla 9) y su ficha.
- [x] El jugador lee "ingenio" (IG-03) y "fabricar"; nunca "comprar", "poder" ni "tienda".

### Calidad

- [x] Reglas en `core`, puras y con test; números en `balance`, PROVISIONAL.
- [x] Suben `PROGRESS_VERSION` y `SAVE_VERSION` si cambian sus formas (reglas 8 y 11).
- [x] Funcionan en los brotes 1 a 6 con sus enemigos y sus jefes (regla 15): la rueda contra Creeper saltando, Morris bajo tierra, la estatua de Michelangelo y el escudo de Melissa.
- [x] La simulación sin ingenios da lo mismo que antes; el bot sabe usarlos.
- [x] "Ingenio" entra en el vocabulario de `01-mecanicas.md` y en la regla 5 de `CLAUDE.md`.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: da al jugador algo nuevo que hacer, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **La rueda y la estatua de Michelangelo o el escudo de Melissa:** les da su golpe y sigue.
- **La rueda y un enemigo en el aire o bajo tierra:** no le da.
- **Abrojos bajo una casilla que Chernobyl va a fundir (T-080):** se funden con ella.
- **Abrojos y muro de hielo en la misma columna:** no caben a la vez en las mismas casillas.
- **Riesgo de parecido:** la rueda no puede verse como un vehículo ni salir sola desde el borde cuando llega un enemigo. Los abrojos no pueden parecer una planta.
- **Riesgo de que los abrojos sean la respuesta a todo lo lento:** un Brick se lleva 500. Si con eso la columna deja de dar miedo, se baja el daño por segundo.
- **Solo 2 huecos para 5 especiales:** es lo que se busca, pero el panel de elegir tiene que caber en el móvil pequeño.

## 7. Objetivo final con ejemplos

- **Rueda por el carril 3 con seis Copycat de 275 de vida:** cada uno pierde 150.
- **Abrojos en la columna 6, carriles 1 a 3:** un Copycat que los cruza pierde unos 160; un Brick, unos 500.
- **Antes del brote:** el jugador tiene granada, muro de hielo, recolocar, rueda y abrojos, y elige 2.
- **Error a evitar:** que la rueda dañe o empuje las plantas del carril.

## 8. Cómo probarlo (QA)

1. Con Melissa vencida y engranajes, fabricar los dos en el Taller.
2. Elegirlos antes de un brote y lanzarlos en el ataque.
3. Probar la rueda contra una fila y contra un enemigo en el aire.
4. Colocar abrojos delante de un Brick (`?brote=7`).
5. Rejugar el brote 5 y lanzar la rueda contra la estatua.

## 9. Cómo quedó (17 dic 2026)

- **Código.** Los ingenios son `DeviceId` (`'gearWheel' | 'caltrops'`) dentro de `PowerId`: comparten con los inventos el panel, las cargas y los 2 huecos (`Wallet.carried`), pero se fabrican en el Taller con engranajes (`buildDevice`, `workshop.ts`) y van en `Progress.devices`; Patty solo fabrica los suyos (`InventionId`). Sus reglas, en `core/devices.ts`: la rueda (`MatchState.wheels`, `rollWheels`) y los abrojos (`MatchState.caltrops`, `wearCaltrops`), que `stepCombat` avanza tras mover a los enemigos. Los abrojos no son lo sembrado: nadie los muerde y bloquean sembrar, montar, recolocar y el muro de hielo donde ya se bloqueaba la casilla fundida. `SAVE_VERSION` 28 y `PROGRESS_VERSION` 12.
- **Cuándo da la rueda.** Cuando su borde de delante pasa por el centro del enemigo (estaba delante al empezar el paso y ya no). Así cada uno recibe un golpe, el que está en el aire o bajo tierra en ese momento se queda sin él, y la copia que deja un Copycat al caer nace detrás y no se lleva otro.
- **Tamaño (regla 18).** Para que cupieran, `meltIce` pasó de `combat.ts` a `powers.ts` (1382 → 1371 líneas) y el apuntado de la granada y el muro, de `BoardScene.ts` a `board/powerAim.ts` (2488 → 2484); lo de los ingenios en la escena va en `board/deviceStage.ts`, y su vista y su arte, en `view/deviceView.ts` y `view/deviceArt.ts`. En `textures.ts` (800 justas) se juntaron los bucles de la granada y las minas.
- **La ficha** de los abrojos no tiene vida: `EntityInfo.hp` puede ser null y la ficha esconde la barra.
- **Elegir antes del brote** en el móvil pequeño: con cinco no cabían. Con 420 px de alto o menos van en fichas de tres por fila, sin el nivel; probado a 568 × 320 y 812 × 375 con los cinco.
- **Simulación** (17 dic 2026, 10 partidas por caso): sin ingenios, lo mismo que antes, comprobado partida a partida contra 0.29.3. Con ellos casi no cambia, salvo Morris (de 0 a 4 victorias de 10) y Chernobyl (sigue sin ganarse, pero se aguanta más). Detalle en `docs/specs/mecanicas/artilugios.md`.
- **Elegido por Carmine (17 dic 2026):** las a) de IG-09 (el engranaje de latón y las estrellas de chapa; las b) se quedan en `/proposals/artilugios.html`) y los sonidos tal como están (las alternativas, en `/tests/sonidos.html`). Los números siguen PROVISIONAL: si los abrojos resultan la respuesta a todo lo lento, se baja su daño por segundo.
