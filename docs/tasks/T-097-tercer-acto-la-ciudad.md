# [Historia] El tercer acto: la ciudad que se recupera, desde el brote 10

- **Estado:** Completada (23 dic 2026, 0.33.8)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-099 (el brote 10 en preparación)
- **Bloquea a:** T-102
- **Origen:** tentativa TT-002, revisada el 23 dic 2026; diseño en `docs/specs/15-brote-10-sasser.md` y plan en `docs/specs/13-la-ciudad-y-el-final.md`

## 1. Contexto

Decidido por Carmine el 22 dic 2026: hasta el brote 9 el escenario es el de hoy; del 10 al 19 van a la ciudad a por la segunda torre, y el escenario es "La ciudad que se recupera", ya dibujada.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Los actos son dos, `defense` y `journey` (`ACTS`, `src/game/core/acts.ts`). El último no tiene fin: sin esta task, el brote 10 cae en el viaje.
- Un acto nuevo no compila sin su música (`MUSIC_STAGES`, `src/game/config/music.ts:107`), su escenario (`SCENERY_OF_ACT`, `src/game/view/scenery.ts`) y su tramo de la ruta (`ACT_LOOK`, `src/ui/RouteScenery.tsx:20`). También pide el cartel de su puerta (`route.gates`, hoy solo `journey`).
- `StretchLook` tiene dos aspectos, `garden` y `outside`. La ciudad necesita el suyo.
- El paisaje existe: `CITY_LANDSCAPE` (`src/game/view/landscapes/city.ts`), con una sola luz encendida (`LIGHTS`). Solo se ve en `/proposals/escenario.html`.
- La portada cambia sola: `coverScenery` da el escenario del acto que toca tras el último jefe vencido.
- **La torre del final sale siempre la última** (`FinalSpire`, `src/ui/RouteMap.tsx:440`; parada `final` en `src/game/core/route.ts:125`). Con el viaje acabado en el brote 9, tiene que quedarse en ese punto.

## 2. Objetivos

- **Que al entrar en el brote 10 se note que el sitio es otro.**
- **Que la ruta cuente la historia:** la primera torre, caída, y las que faltan, a lo lejos.
- **Que la portada siga al jugador,** como en los otros actos.

## 3. Alcance

**Incluye:** el acto `city` (sugerido) desde el brote 10; el paisaje de la ciudad en el juego, al amanecer y revisado con un combate encima; el suelo del tablero (TA-02); su música de ronda; su tramo en la ruta, con su puerta y su cartel; la torre como lugar del camino, apagada al vencer a Nimda; un final nuevo de la ruta; el ADR-0028 y las guías al día.

**No incluye:** las tropas (T-098); el brote (T-099); las viñetas de la llegada (T-102); la lluvia y la noche (LC-02: brotes 13 y 16); el escenario de la tercera torre y el del final.

## 4. Decisiones pendientes

Cerrado por Carmine: la ciudad va del 10 al 19 (TA-01, 22 dic 2026) y cambia de luz: amanecer, lluvia y noche (LC-02, 23 dic 2026).

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TA-02 | El suelo del tablero | a) La placa reconquistada, como en el viaje. b) Asfalto roto con raíces | **Cerrada (23 dic 2026): b).** Asfalto roto con raíces | Carmine |
| TA-03 | La música de ronda | a) Una pista propia. b) La del viaje | **Cerrada (23 dic 2026): a).** Una pista propia, a elegir de oído | Carmine |
| TA-04 | Qué se ve al final de la ruta | a) Una silueta de Moira, con sus ojos, detrás de la ciudad. b) Las otras dos torres, a lo lejos. c) Niebla | **Cerrada (23 dic 2026): b).** Las otras dos torres, a lo lejos | Carmine |
| TA-05 | El cartel de la puerta entre el 9 y el 10 | "Camino de la ciudad" (*On the way to the city*) | **Cerrada (23 dic 2026): "Camino de la ciudad",** y el rótulo del tramo, "La ciudad" (*The city*) | Carmine |
| TA-06 | ¿Se enciende un barrio por cada jefe vencido? (LC-02) | a) Ya en esta task. b) Con el brote 11, cuando haya algo que comparar | **Cerrada (23 dic 2026): b).** Con el brote 11 | Carmine |

## 5. Criterios de aceptación

### El acto

- [x] El brote 10 sale con la ciudad y su música, también con `?brote=10`.
- [x] Los brotes 1 a 9 se ven y suenan como hoy, también al rejugarlos.
- [x] La portada enseña la ciudad en cuanto se vence a Nimda.
- [x] El test de los actos cubre el nuevo.

### El tablero

- [x] Con 40 tropas en pantalla se distinguen todas del fondo, en los tres niveles gráficos y en el móvil pequeño.
- [x] El cielo queda despejado: desde el brote 12 hay tropas que vuelan.
- [x] Cambiar del viaje a la ciudad no congela la pantalla más que cambiar del jardín al viaje.

### La ruta

- [x] Hay una puerta entre el brote 9 y el 10, con su cartel (TA-05). La abre Nimda.
- [x] La torre queda junto al brote 9, con el ojo encendido hasta vencerlo y apagado después.
- [x] El final es el de TA-04 y su texto de ayuda ya no dice que la torre es el destino.
- [x] Con Nimda sin vencer, la ruta no destripa que la torre no era el final.

### Calidad

- [x] La música, con licencia de las aceptadas (`MusicLicense`) y en los créditos.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **La ciudad no se ha probado con un combate encima:** es más oscura y con más detalle que el campo. Es lo primero que hay que mirar.
- **El destripe de la ruta.** Quien va por el brote 5 ve hoy la torre como destino final. Si de pronto hay algo detrás, se pierde la sorpresa de la cinemática.
- **Quien ya venció a Nimda** antes de esta task ve la ciudad al entrar. No se guarda nada nuevo.

## 7. Objetivo final con ejemplos

- **Vencido el brote 9:** la portada cambia a la ciudad, la torre de la ruta se apaga y se abre la puerta "Camino de la ciudad".
- **Rejugar el brote 6:** el campo abierto y la música del viaje, como siempre.
- **Error a evitar:** que la torre siga saliendo al final del camino con el ojo encendido después de haberla vaciado.

## 8. Cómo probarlo (QA)

1. `?brote=10`: mirar el escenario y escuchar la música.
2. Con un perfil que no ha vencido a Nimda, abrir la ruta: la torre, al fondo, como hoy.
3. Con uno que sí, la puerta abierta y la torre apagada.
4. Jugar la ronda 7 del brote 10 en el móvil, a pleno sol.

## 9. Cómo quedó

- **El suelo** es el asfalto con raíces (`floors/asphalt.ts`), claro y cálido para que Lid y el Brick, de color pizarra, destaquen. Los remiendos son oscuros: uno claro se confundía con el resalte de sembrar.
- **La luz** va en el paisaje (`LandscapeDesign.sky`): el amanecer de la ciudad, sin tocar el cielo de los brotes 1 a 9. Servirá para la lluvia y la noche.
- **La ruta** corta en la torre del acto que toca. Con Nimda sin vencer ya no sale ni "Próximamente": antes, el lugar del brote 10 contaba que había algo detrás.
- **La música** fue «Urban Battle», la recomendada, hasta la 0.33.12: Carmine eligió de oído «Gloom Horizon», y «Darkling» para los jefes de la ciudad.

**Comprobado (23 dic 2026, Chrome sin ventana en la RTX 4060):**

- Los brotes 1 a 9: las texturas del jardín, del brote 5 y de la portada son idénticas píxel a píxel a las de `develop`.
- 40 tropas (22 Capper, 7 Lid, 8 Sprayer y 3 Brick) en Bajo, Medio y Ultra a 1600 × 900, y a 812 × 375 y 568 × 320.
- El tablero y la portada a 21:9 y a 4:3; la ruta en español y en inglés, también a 568 × 320.
- Pintar la ciudad en Ultra, 152 ms; el campo, 154. Fps con 40 tropas, iguales que en el campo.

**Sin comprobar:** un móvil de verdad a pleno sol (QA, paso 4).
