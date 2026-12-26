# [Historia] Alguien nos vigila: los comentarios y las fotos de Blaster

- **Estado:** Completada (26 dic 2026, 0.39.3)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-110
- **Bloquea a:** T-115
- **Origen:** conversación de diseño del 26 dic 2026; hilo de la ciudad en `docs/specs/13-la-ciudad-y-el-final.md`

## 1. Contexto

El brote 10 acaba con algo que brilla en una azotea. El 11 dice qué era y prepara el "Mientras tanto...": alguien ha estado mirándolos y tomando nota.

Hoy (comprobado el 26 dic 2026, en 0.37.1):

- Los comentarios van en `REMARKS` (`src/ui/story/remarks.ts:38`), uno por ronda, y salen en su preparación. En la ronda en que se ve al jefe por primera vez habla Boxer del virus (`story.lore`): aquí, la 5.
- Las viñetas de después del jefe, en `STORY_AFTER_BOSS` (`src/ui/story/stories.ts:224`).
- Boxer habla en español neutro y de "ustedes"; Patty y Ada, en español de España y de "vosotros" (T-103). Hay un test que lo vigila.

## 2. Objetivos

- **Que los comentarios enseñen a jugar el brote:** la línea de luz y el cebo.
- **Que al vencerlo quede una pregunta:** a quién se lo contaba.

## 3. Alcance

**Incluye:** cuatro comentarios, las viñetas al vencer a Blaster con las fotos a la vista, volver a verlas desde "Historia" y `04-historia.md` al día.

**No incluye:** la cinemática (T-115); viñetas al empezar el brote.

## 4. Decisiones

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| BL-12 | El guion de abajo | **Cerrada (26 dic 2026):** aceptado. El aviso de la ronda 2 decía casi lo mismo que Ada: ahora presenta a Spotter, y la regla del muro la dice ella | Cerrada | **Carmine (26 dic 2026)** |
| BL-13 | ¿Qué encuentran en la azotea? | **Cerrada (26 dic 2026):** fotos de ellos tres. Primero se eligieron dibujos a mano y, al verlos en pantalla, Carmine prefirió fotografías. Se ven en la primera viñeta, encima del bocadillo: cuatro instantáneas, los tres y la planta | Cerrada | **Carmine (26 dic 2026)** |

### Comentarios

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Boxer (normal) | "Hay alguien en las azoteas. No se queden mucho rato quietos." | "There's someone on the rooftops. Don't stay still for too long." |
| 2 | Ada (dudosa) | "Si veis una línea de luz, está apuntando. ¡Poned un muro delante!" | "If you see a line of light, it's aiming. Put a wall in front!" |
| 4 | Patty (dudosa) | "¿Detrás del Brick? Qué valiente." | "Behind the Brick? How brave." |
| 7 | Patty (contenta) | "Siempre va a por la mejor. ¡Entonces sabemos por dónde va a salir!" | "He always goes for the best one. Then we know where he'll show up!" |

### Viñetas al vencer a Blaster

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Ada (dudosa) | "Mirad lo que tenía aquí arriba. Son fotos. De nosotros." | "Look what he had up here. They're photos. Of us." |
| 2 | Patty (dudosa) | "¿Y a quién se las mandaba?" | "And who was he sending them to?" |
| 3 | Boxer (normal) | "A nadie, todavía. Llegamos a tiempo." | "No one, not yet. We got here in time." |

La siguiente imagen es la cinemática: Moira ya lo sabe. Boxer se equivoca, como en la ronda 7 del brote anterior ("Moira ni sabe que estamos aquí").

## 5. Criterios de aceptación

- [x] Los cuatro comentarios salen en la preparación de su ronda, una vez cada uno, sin parar el juego. En la 5 habla Boxer de Blaster.
- [x] Las viñetas salen al vencer a Blaster por primera vez, antes de la cinemática cuando exista (T-115) y del aviso de beta.
- [x] Se vuelven a ver desde "Historia", dentro del brote 11. Título: "Fotos en la azotea" (*Photos on the roof*).
- [x] Quien venció a Blaster antes de esta task las ve una vez al entrar en el Invernadero.
- [x] Ninguna frase nombra a CryptoLocker ni el Tirachinas.
- [x] El test del español neutro pasa.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan; `npm run mapa` si hay archivos nuevos (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **El comentario de la 2 y el aviso de la ronda** dicen casi lo mismo. Si cansa, el aviso se queda con el nombre de la tropa y el comentario, con la regla.
- **Las fotos** no pueden parecer amenazas a una persona real: son los personajes del juego, y la mirilla a lápiz rojo va en la planta, no en ellos.

## 7. Objetivo final con ejemplos

- **Ronda 7, preparación:** Patty dice su frase y, a los 25 s del ataque, Blaster sale justo por el carril de la mejor planta.
- **Error a evitar:** Ada diciendo "pongan un muro". Ada habla de "vosotros".

## 8. Cómo probarlo (QA)

1. Jugar `?brote=11` con un perfil nuevo y ver los comentarios en su ronda.
2. Vencer a Blaster y ver las tres viñetas.
3. Volver a verlas desde "Historia", en los dos idiomas.
