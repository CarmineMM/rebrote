# [Historia] Cinemática: saliendo del refugio

- **Estado:** Pendiente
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
| SA-01 | ¿Valen los planos y los textos? | Libre | Los de arriba como punto de partida | Carmine |
| SA-02 | ¿Se ve la IA? | a) No. b) De lejos, en la torre, solo los ojos | b) "Más cerca cuando empiece el viaje", como dice la historia | Carmine |
| SA-03 | ¿Qué música? | La del viaje (T-055) o la heroica | **Cerrada (10 dic 2026, MV-03 de T-055): la del viaje** (`journey`): la cinemática la estrena | Carmine |
| SA-04 | Quien ya empezó el brote 5 antes de esta task, ¿la ve? | Sí o no | Sí, la primera vez que entre al brote o al Invernadero, como hizo T-049 | Carmine |

## 5. Criterios de aceptación

### Regla

- [ ] Al empezar el brote 5 por primera vez sale la cinemática, antes de cualquier aviso de la ronda 1.
- [ ] Dura menos de 40 s si no se toca nada, y "Saltar" siempre está a la vista.
- [ ] Usa el escenario de afuera (T-054) y la estatua (T-056).
- [ ] Vista una vez, no vuelve a salir sola, y se puede volver a ver desde el Invernadero.
- [ ] En la ronda 2 sale el comentario de Patty, sin parar el juego, solo la primera vez.

### Calidad

- [ ] La tabla de planos es pura y con test, como `REBELLION`.
- [ ] Se ve a 1600 × 900, 812 × 375 y 568 × 320, y con "reducir movimiento".
- [ ] Textos en español e inglés.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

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
