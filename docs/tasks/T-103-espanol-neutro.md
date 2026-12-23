# [Textos] Español neutro: sin jergas, y Boxer con "ustedes"

- **Estado:** Completada (23 dic 2026, 0.33.13)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** ninguna. Conviene cerrarla antes de grabar más voces: la voz dice exactamente lo que sale en pantalla
- **Origen:** conversación con Carmine del 23 dic 2026, al elegir la voz de Boxer

## 1. Contexto

Boxer va a tener voz latina (T-104). Con ella no puede decir "No os mováis". Carmine pidió además que ningún personaje use jergas: lo único que los distingue es el acento y la forma de decir las cosas. Boxer habla un español latino neutro, no venezolano.

Hoy (comprobado el 23 dic 2026, en 0.33.11):

- Todos los textos en español están en `src/i18n/es.ts`. Las formas de "vosotros" salen solo en la historia: dos de Boxer, una de Patty y seis de Ada.
- Quién dice cada frase está en `STORIES` (`src/ui/story/stories.ts`) y `REMARKS` (`src/ui/story/remarks.ts`).
- `docs/guias/idiomas.md` dice que Ada habla de vosotros a Boxer, Patty y el jugador.
- Al jugador se le habla de tú en todo el juego: eso ya vale para todos.
- Las seis frases de la rebelión ya son neutras: **no se tocan**, porque sus voces están grabadas (T-104).

## 2. Objetivos

- **Un español que se entienda igual en Vigo, en Caracas y en México.**
- **Que Boxer hable de "ustedes" siempre,** con voz o sin ella.
- **Que no vuelva a colarse:** una regla en la guía y un test.

## 3. Alcance

**Incluye:** las frases de las tablas de abajo; un repaso del resto de `es.ts` con el mismo criterio; el test; `docs/guias/idiomas.md` y `docs/specs/04-historia.md`.

**No incluye:** el inglés, salvo que una frase cambie de sentido; un idioma "español latino" aparte en Ajustes; las voces (T-104); las páginas de desarrollo.

## 4. Decisiones pendientes

Cerrado por Carmine el 23 dic 2026: Boxer, en español latino neutro; sin jergas en ningún personaje; Patty y Ada se quedan con su español de España.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| TX-01 | ¿Patty y Ada siguen con "vosotros"? | **Cerrada (23 dic 2026):** a) sí: va con su acento de España, y es forma de hablar, no jerga | Cerrada | **Carmine (23 dic 2026)** |
| TX-02 | Las frases de las tablas | **Cerrada (23 dic 2026):** aceptadas todas | Cerrada | **Carmine (23 dic 2026)** |
| TX-03 | "Vosotros" en tres jefes, visto en el repaso | **Cerrada (23 dic 2026):** solo cambia Nimda, que ya hablaba de "ustedes": "Cierren... al salir...". Morris ("contaros") y Michelangelo ("¡cantad!") se quedan | Cerrada | **Carmine (23 dic 2026)** |
| TX-04 | Dos frases más del repaso | **Cerrada (23 dic 2026):** el título de la llegada a la torre pasa a "Llegamos", y Ada dice "madera, cuerda y resortes" | Cerrada | **Carmine (23 dic 2026)** |

### Boxer

| Clave | Hoy | Nueva |
|---|---|---|
| `story.lines.creeperDown.name` | "Por cierto, con las prisas no te pregunté. ¿Cómo te llamas?" | "Por cierto, con tanta prisa no te pregunté. ¿Cómo te llamas?" |
| `story.lines.creeperDown.onward` | "...Ha empezado por el más viejo y el más torpe..." | "...Empezó por el más viejo y el más torpe..." |
| `story.lines.morrisDown.pots` | "¡Coge las macetas, [nombre], que nos vamos de excursión!" | "¡Agarra las macetas, [nombre], que nos vamos de excursión!" |
| `story.lines.adaTrusts.hands` | "Más manos. Falta nos hacen." | "Más manos. Nos hacen falta." |
| `story.lines.towerArrival.arrived` | "Hemos llegado. Esta es la torre..." | "Llegamos. Esta es la torre..." |
| `story.lines.emptyTower.there` | "Ahí está. No os mováis." | "Ahí está. No se muevan." |
| `story.remarks.morris.untouched` | "Bien. Ni se han acercado." | "Bien. Ni se acercaron." |
| `story.remarks.morris.lastOne` | "Que sea el último que nos pilla esperando." | "Que sea el último que nos encuentra esperando." |
| `story.remarks.chernobyl.thumb` | "¿Veis la torre? Hace nada la tapaba con el pulgar. Hoy ya no." | "¿Ven la torre? Hace poco la tapaba con el pulgar. Hoy ya no." |
| `story.remarks.codeRed.hum` | "...Zumba como una nevera vieja." | "...Zumba como un motor viejo." |
| `story.lore.chernobyl.line` | "...a más de un ordenador lo dejó..." | "...a más de un equipo lo dejó..." |
| `tour.steps.levelUp.up` | "Dale a «Subir»: más fuerte y más rápida" | "Toca «Subir»: más fuerte y más rápida" |

### Patty

| Clave | Hoy | Nueva |
|---|---|---|
| `story.remarks.morris.maybe` | "Vale. Puede que tengas algo de razón." | "Está bien. Puede que tengas algo de razón." |

### El resto del juego

| Hoy | Nueva | Dónde |
|---|---|---|
| "ordenador", "ordenadores" | "equipo", "equipos" | Las historias de Creeper, Chernobyl y Nimda (`story.lore` y los datos de la victoria) |
| "Pon el móvil o la tableta de lado" | "Pon el teléfono o la tableta de lado" | El aviso de girar |
| "¡enfadado!", "¡Enfadado!" | "¡furioso!", "¡Furioso!" | La fase 2 de los jefes |
| "aplasta lo que pille" | "aplasta lo que encuentre" | Un aviso del brote 5 |
| "hay que pillarlo en tierra" | "hay que atraparlo en tierra" | La ficha del Skipper |
| "¡Rima, rima, que te pillo encima!" | "¡Rima, rima, que me tienes encima!" | Un verso de Elk Cloner: sigue rimando |
| "Con una chapa por gorra" | "Con una tapa de botella por gorra" | La ficha de Capper |
| "Estrellas de chapa" | "Estrellas de metal" | Los abrojos, dos veces |

## 5. Criterios de aceptación

### Textos

- [x] Las frases de las tablas están cambiadas según TX-02.
- [x] Las frases con "vosotros" de Patty y Ada siguen como estaban (TX-01).
- [x] Ninguna frase de Boxer lleva "vosotros", "os" ni sus verbos, tampoco en tours, avisos y el Refugio.
- [x] Ningún personaje usa jergas de un país, ni de España ni de América.
- [x] Las seis frases de la rebelión siguen letra por letra como estaban.
- [x] Todo cabe donde iba: comentarios de 80 caracteres como mucho, y la franja y las viñetas a 568 × 320.
- [x] Elk Cloner sigue rimando.

### Que no vuelva

- [x] Un test falla si una frase de Boxer lleva formas de "vosotros". Mira quién habla en `STORIES` y `REMARKS`.
- [x] Un test falla si sale en `es.ts` una palabra de una lista corta: "coger" y sus formas, "pillar" y sus formas, "ordenador", "guay", "mola". "Recoger", "vale para" y "vale más" no cuentan.
- [x] `docs/guias/idiomas.md` dice cómo habla cada uno y qué palabras se evitan, con su alternativa.

### Calidad

- [x] `04-historia.md` lleva los guiones nuevos.
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12: parche) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Neutro no es soso.** Se quitan las palabras de un sitio, no el humor: "Es una puerta con patas" se queda.
- **"Coge" y "recoge":** la segunda es neutra y está en muchos sitios. Que un reemplazo en bloque no la toque.
- **"Fuera" y "afuera"** se entienden en todas partes: no hace falta unificarlas.
- **Las tasks que vienen:** T-101 y T-102 ya llevan sus frases así. Los guiones nuevos, también.

## 7. Objetivo final con ejemplos

- **Boxer, en la torre:** "Ahí está. No se muevan."
- **Ada, en la misma escena:** "No creo que sea tan fácil. Mirad: la puerta está abierta."
- **Error a evitar:** que Boxer diga "ustedes" en la cinemática y "vosotros" en la viñeta siguiente.

## 8. Cómo probarlo (QA)

1. En "Historia", en el Invernadero, repasar todas las secuencias en español.
2. Mirar la ficha del Skipper, la de Capper y la de los abrojos.
3. Escribir "coge" en una frase de `es.ts` y pasar `npm test`: tiene que fallar.
4. Poner el juego en inglés: nada ha cambiado.
