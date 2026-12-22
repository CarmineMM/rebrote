# [Historia] El tercer acto: la ciudad que se recupera, desde el brote 10

> **Tentativa.** No se ejecuta: depende de la cinemática del brote 9 (T-096) y de que exista el brote 10. Antes de pasarla a task normal hay que revisar el código (`README.md` de esta carpeta).

- **Estado:** Tentativa
- **Prioridad:** Baja
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-096 y el brote 10 en preparación
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 22 dic 2026

## 1. Contexto

Decidido por Carmine el 22 dic 2026: hasta el brote 9 el escenario es el de hoy; después van a la ciudad a por la segunda torre, del brote 10 al 19, y el escenario es "La ciudad que se recupera", ya dibujada. Es el arco más largo. Plan en `../../specs/13-la-ciudad-y-el-final.md`.

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- Los actos son dos: `defense` y `journey` (`ACTS`, `src/game/core/acts.ts`). El último no tiene fin: un brote 10 caería en el viaje.
- Un acto nuevo no compila sin su música (`MUSIC_STAGES`), su escenario (`SCENERY_OF_ACT`) y su tramo de la ruta (`ACT_LOOK`, en `src/ui/RouteScenery.tsx:20`, con su rótulo y el cartel de su puerta).
- El paisaje existe: `CITY_LANDSCAPE` (`src/game/view/landscapes/city.ts`), la propuesta A de T-054, en `/proposals/escenario.html`. No está en el juego.
- El otro paisaje sin usar es el cementerio de máquinas (`SCRAPYARD_LANDSCAPE`), que serviría para la tercera torre (brotes 20 a 23, LC-01).
- **La torre es hoy el destino final de la ruta** (`FinalSpire`, `src/ui/RouteMap.tsx:437`): sale siempre la última. Con el viaje acabado en el brote 9, tiene que quedarse en ese punto y el final pasa a ser otra cosa.

## 2. Factibilidad técnica

Escenario y música por acto ya existen: es rellenar tablas. Lo que pide pensar es la ruta: el dibujo de la ciudad en el mapa, la torre a mitad de camino (apagada una vez vencido el brote 9) y qué se ve al final. `RouteMap.tsx` y `RouteScenery.tsx` caben de sobra.

## 3. Objetivos

- **Que al entrar en el brote 10 se note que el sitio es otro.**
- **Que la ruta enseñe las tres torres** y cuál ha caído.
- **Que diez brotes en el mismo sitio no cansen** (LC-02).
- **Que la portada siga al jugador,** como en los otros actos.

## 4. Alcance

**Incluye:** el acto `city` (sugerido) desde el brote 10; el paisaje de la ciudad en el juego, revisado en móvil; su suelo del tablero; su música de ronda; su tramo en la ruta con su puerta; la torre como lugar del camino y un final nuevo.

**No incluye:** el brote 10; las tropas nuevas (T-091 y el brote 10); la tercera torre y su escenario; el escenario del final; cambiar el Invernadero.

## 5. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TA-01 | Hasta qué brote llega la ciudad | **Cerrada (22 dic 2026):** del 10 al 19 | Cerrada | **Carmine (22 dic 2026)** |
| LC-02 | ¿Cambia de luz? | **Cerrada en lo grueso (23 dic 2026):** sí. Amanecer (10 a 12), lluvia (13 a 15) y noche (16 a 19), y un barrio más encendido por cada jefe vencido. La noche trae su mecánica, que es otra task (`../../specs/13-la-ciudad-y-el-final.md`, "La noche"): aquí solo el dibujo de las dos primeras luces | Cerrada | **Carmine (23 dic 2026)** |
| TA-02 | El suelo del tablero | a) La placa reconquistada, como en el viaje. b) Asfalto roto con raíces | b) si hay tiempo; a) vale para empezar | Carmine |
| TA-03 | La música de ronda | a) Una pista propia. b) La del viaje | a) | Carmine |
| TA-04 | Qué se ve al final de la ruta | a) Una silueta de Moira, con sus ojos, detrás de la ciudad. b) Las otras dos torres, a lo lejos. c) Niebla | b): dice cuántas quedan | Carmine |
| TA-05 | El cartel de la puerta entre el 9 y el 10 | "Camino de la ciudad" | Así | Carmine |

## 6. Criterios de aceptación

Por escribir del todo al pasarla a normal. Los que no dependen de nada abierto:

- [ ] Los brotes 1 a 9 se ven y suenan como hoy, también al rejugarlos.
- [ ] El brote 10 sale con la ciudad y su música.
- [ ] En la ruta, la torre queda en el brote 9 y se apaga al vencerlo.
- [ ] La portada enseña la ciudad en cuanto se vence al brote 9.

## 7. Casos límite y riesgos

- **La ciudad no se ha probado con un combate encima:** es más oscura y con más detalle que el campo. Las tropas nuevas tienen que leerse, y desde el brote 12 también las que vuelan: el cielo no puede estar lleno de cosas.
- **Por qué la ciudad se recupera:** porque al caer la torre deja de mandar en sus máquinas (H-20). Si Carmine cambia qué es la torre, hay que buscar otra razón.

## 8. Objetivo final con ejemplos

- **Vencido el brote 9:** la portada cambia a la ciudad y en la ruta se abre la puerta "Camino de la ciudad".
- **Error a evitar:** que la torre siga saliendo al final del camino con el ojo encendido después de haberla roto.

## 9. Cómo probarlo (QA)

Por escribir al pasarla a normal.
