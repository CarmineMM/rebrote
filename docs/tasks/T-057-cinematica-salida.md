# [Historia] Cinemática: saliendo del refugio

- **Estado:** Completada (11 dic 2026, 0.18.1)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-053, T-054, T-055, T-056
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 9 dic 2026

## 1. Contexto

Al vencer a Morris, Boxer y Patty deciden pasar al ataque (T-043). Carmine quiere ver ese momento: una cinemática corta de ellos saliendo del refugio, que abra el segundo acto. Después, en el brote, un primer comentario de Patty avisando de que afuera no hay que confiarse.

Hoy (comprobado el 9 dic 2026, en 0.17.7):

- Las cinemáticas existen (T-049, ADR-0027): motion comic en React con Canvas 2D, planos de capas, narración en una franja con retrato y voz. Otra cinemática es otra tabla como `REBELLION` (`src/game/view/cinematic/`) y su paso en `STORIES` (`src/ui/story/stories.ts`).
- Una secuencia puede salir en la preparación de una ronda: `STORY_AT_ROUND` (`stories.ts:129`), como la apertura del brote 4.
- Una secuencia puede llevar su música (`STORY_MUSIC`).
- Los comentarios de una línea van en `REMARKS` (`src/ui/story/remarks.ts`) y sus textos en `story.remarks`. Uno por ronda y nunca en la de una viñeta (lo comprueba un test).
- La IA sale solo en silueta (`aiArt.ts`), y se revela "más cerca cuando empiece el viaje" (`docs/specs/04-historia.md`).

## 2. Objetivos

- Contar la salida del refugio en menos de 40 s.
- Estrenar el escenario y la música del segundo acto.
- Que Patty marque el tono: afuera hay esperanza, pero no hay que confiarse.

## 3. Alcance

**Incluye:** la cinemática (`leaving`) al empezar el brote 5 por primera vez, sus planos, su música, el comentario de Patty, volver a verla desde el Invernadero, textos en los dos idiomas.

**No incluye:** más comentarios del brote 5, viñetas tras vencer a Michelangelo, cambiar el Invernadero.

### Planos (borrador por aprobar)

| # | Imagen | Quién habla | Texto |
|---|---|---|---|
| 1 | El Invernadero de noche. Patty llena una carretilla de macetas y semillas | Patty | "Semillas, macetas, regadera... Creo que lo tengo todo." |
| 2 | Boxer empuja la puerta del refugio; entra la luz | Boxer | "Llevamos tanto tiempo aquí dentro que ya no me acuerdo de cómo era afuera." |
| 3 | Salen. Cielo abierto; cerca, verde; a lo lejos, morado y la torre del ojo | Patty | "Hacía años que no veía el cielo." |
| 4 | El camino por delante. A lo lejos, en medio del campo, una estatua dormida | Boxer | "Primera parada. Y alguien nos está esperando." |
| 5 | Rótulo de tebeo sobre el camino | | "Segunda parte: el viaje" |

### Comentario de Patty

En la preparación de la ronda 2 del brote 5: **"No te confíes. Aquí fuera ya no hay muros que nos protejan."** No va en la ronda 1 porque ahí ya está la cinemática, y un comentario nunca coincide con una viñeta.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SA-01 | ¿Valen los planos y los textos? | Libre | **Cerrada (11 dic 2026): la recomendación,** los de arriba como punto de partida | Carmine |
| SA-02 | ¿Se ve la IA? | a) No. b) De lejos, en la torre, solo los ojos | **Cerrada (11 dic 2026): b), la recomendación:** "más cerca cuando empiece el viaje", como dice la historia | Carmine |
| SA-03 | ¿Qué música? | La del viaje (T-055) o la heroica | **Cerrada (10 dic 2026, MV-03 de T-055): la del viaje** (`journey`): la cinemática la estrena | Carmine |
| SA-04 | Quien ya empezó el brote 5 antes de esta task, ¿la ve? | Sí o no | **Cerrada (11 dic 2026): sí, la recomendación:** la primera vez que entre al brote o al Invernadero, como hizo T-049 | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Al empezar el brote 5 por primera vez sale la cinemática, antes de cualquier aviso de la ronda 1.
- [x] Dura menos de 40 s si no se toca nada, y "Saltar" siempre está a la vista.
- [x] Usa el escenario de afuera (T-054) y la estatua (T-056).
- [x] Vista una vez, no vuelve a salir sola, y se puede volver a ver desde el Invernadero.
- [x] En la ronda 2 sale el comentario de Patty, sin parar el juego, solo la primera vez.

### Calidad

- [x] La tabla de planos es pura y con test, como `REBELLION`.
- [x] Se ve a 1600 × 900, 812 × 375 y 568 × 320, y con "reducir movimiento".
- [x] Textos en español e inglés.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

### Cómo quedó (11 dic 2026, 0.18.1)

- **Dónde está.** La tabla, en `src/game/view/cinematic/leaving.ts` (`LEAVING`); el arte, en `leavingArt.ts`; las dos cinemáticas y todos los pintores juntos, en `cinematics.ts`. La secuencia es `leaving` en `STORIES` (`src/ui/story/stories.ts`), en la ronda 1 del brote 5 (`STORY_AT_ROUND`), y el comentario, `noWalls` en `REMARKS`. Se ve en `/proposals/cinematica.html?vista=planos&cine=leaving`.
- **Los planos** son los del borrador (SA-01), en dos escenas, como la rebelión: "Antes del alba" (planos 1 y 2) y "Afuera" (3 a 5), con página que se pasa al salir. Guion final en `docs/specs/04-historia.md`.
  - El Invernadero del plano 1 es la sala del juego, con sus pintores de siempre (`refugeArt.ts`, T-036): cristales, sacos, guirnaldas y la lámpara que se mece. Lo que nombra Patty cae en la carretilla mientras lo dice; ya va dentro una disparadora en su maceta.
  - La puerta del plano 2 es la de la sala, al amanecer: el cielo de fuera se aclara por abajo y por la puerta entra la mañana.
  - Afuera (planos 3 a 5) es el campo abierto de T-054, con su hierba, sus flores, sus farolas y la torre (`towerArt.ts`); los tres planos comparten el cielo, la torre y el camino.
  - La estatua es la de Michelangelo dormida, recortada por la escena (`cinematicCutouts`), sobre un trozo de la placa reconquistada y con zetas que suben.
- **La IA (SA-02).** De pie en el brazo de abajo de la torre, delante de ella: su silueta se pierde en la de la torre y solo destacan sus ojos, que se encienden en el plano del cielo (con `cineCharge`) y siguen abiertos en los del camino. Son más grandes de lo que serían a esa distancia, para que se vean a 568 × 320.
- **Dura unos 26 s** sin tocar nada, en los dos idiomas: avanza sola (`autoAdvance`), y un toque sigue pasando antes. Un test comprueba que, en los dos idiomas, dura menos de 40 s y cada plano da tiempo a leerlo.
- **Música (SA-03).** La del viaje, a volumen normal mientras se ve (`STORY_MUSIC`); al acabar sigue la misma como música de ronda. Si sale en el Invernadero, se prepara al entrar.
- **SA-04.** Quien ya empezó el brote 5 sin verla (una partida suya guardada o Michelangelo vencido) la ve una vez al entrar al Invernadero (`STORY_CATCH_UP`). Quien acaba de vencer a Morris no: la ve al empezar el brote 5.
- **Comentario de Patty.** En la preparación de la ronda 2, con cara de preocupada, sin parar el juego y solo la primera vez, como los del brote 4.
- **Añadido durante la task** (también en el ADR-0027, "Ampliación"):
  - El plano 5 no lo dice nadie: los pasos de una secuencia pueden ser un rótulo (`CaptionStep`). Su texto sale grande arriba, algo a la izquierda para no tapar la torre, como el título de un tebeo ("Segunda parte:" pequeño encima y "El viaje" grande), y la franja va sin retrato.
  - Tres sonidos de Kenney, elegidos por su nombre: `cineClink` (lo que cae en la carretilla), `cineDoorOpen` (la puerta) y `cineStamp` (el rótulo). **Falta oírlos** en `/tests/sonidos.html` ("Cinemática de la salida").
  - Los títulos de las escenas, "Antes del alba" y "Afuera" ("Before dawn" y "Outside"), y el de la cinemática para volver a verla, "Saliendo del refugio" ("Leaving the refuge").
- **Probado** con Chromium sin GPU:
  - en la galería, los cinco planos a 1600 × 900, 812 × 375 y 568 × 320, en calidad baja y con "reducir movimiento";
  - en el juego, con `?brote=5` y un jugador nuevo: la cinemática sale al empezar, con el juego en pausa, avanza sola y "Saltar" la cierra y la apunta; con la N, en la ronda 2 sale el comentario de Patty;
  - con una partida del brote 5 guardada y sin haberla visto: sale al entrar al Invernadero.
- **Queda para el QA de Carmine:** oír los tres sonidos y la música del viaje en la cinemática, la fluidez en un móvil de verdad y el cambio de idioma o de calidad a mitad.

## 6. Casos límite y riesgos

- **Choque con la historia:** si salen del refugio, el Invernadero sigue siendo el refugio de noche. Ver H-17 en `docs/specs/04-historia.md`.
- Partida guardada en la ronda 3 del brote 5 sin haber visto la cinemática: sale al entrar al Invernadero (SA-04).

## 7. Objetivo final con ejemplos

- **Primera vez en el brote 5:** cinemática y, en la ronda 2, el comentario de Patty.
- **Segunda vez:** directo a jugar.

## 8. Cómo probarlo (QA)

1. Con un perfil que acaba de vencer a Morris, empezar el brote 5 y verla entera.
2. Saltarla en el plano 2 y comprobar que no vuelve.
3. Verla desde el Invernadero, en inglés y en un móvil en horizontal.
