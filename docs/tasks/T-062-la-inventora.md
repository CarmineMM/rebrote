# [Historia] Llega Ada, la inventora: personaje nuevo y viñetas al caer Michelangelo

- **Estado:** Completada (13 dic 2026, 0.19.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** ninguna
- **Bloquea a:** T-064 (la ballesta la presenta ella)
- **Origen:** petición de Carmine del 13 dic 2026; diseño en `docs/specs/09-brote-6-melissa.md`

## 1. Contexto

Al vencer a Michelangelo no pasa nada de historia: sale la victoria y, como el brote 5 es el último, el aviso de beta. Carmine quiere que ahí aparezca una persona nueva, una adolescente genio, que les diga que eso fue muy peligroso y que no deberían estar ahí, que cuente que lleva tiempo peleando contra virus y gusanos, que se haga amiga de ellos y que presente un artilugio nuevo, la ballesta. Patty también dice que fue muy peligroso.

Hoy (comprobado el 13 dic 2026, en 0.18.5):

- Los personajes son dos: `CharacterId = 'boxer' | 'patty'` (`src/game/view/characters/design.ts:7`), con cuatro caras (`Expression`, línea 10). El dibujo de cada uno sale de `CAST` (`src/game/view/characters/cast.ts`), con sus propuestas en `boxer.ts` y `patty.ts` y la galería en `/proposals/personajes.html`.
- Quien presenta lo nuevo en el aviso "¡YA LO TIENES!" es `Presenter = 'boxer' | 'patty'` (`src/game/core/rounds.ts:66`).
- Cada personaje tiene su voz al hablar: `voiceBoxer` y `voicePatty` (`src/game/config/audio.ts:107`, `:260`).
- Un personaje nuevo tiene que estar en `PEOPLE` del catálogo (`src/dev/catalog/characters.tsx:27`); si falta, no compila (regla 16).
- Las secuencias de viñetas están en `STORIES` (`src/ui/story/stories.ts`, `ScriptedStoryId` en la línea 17) y las que salen al vencer a un jefe, en `STORY_AFTER_BOSS` (línea 139): hoy Creeper y Morris. Michelangelo no tiene.
- El aviso de beta sale tras la victoria y sus viñetas, al vencer al último brote con jefe (`betaNoticeDue` y `lastOutbreak`, `src/ui/beta/betaNotice.ts` y `src/game/core/route.ts:94`). Un brote en preparación (`boss: null`) no cuenta como último.
- La historia dice que lo del brote 1 lo da Boxer y lo demás lo crea Patty (`docs/specs/04-historia.md`).

## 2. Objetivos

- **Un personaje nuevo, Ada** (IN-01), con su dibujo, sus cuatro caras, su voz y su ficha en el catálogo.
- **Su entrada en la historia:** las viñetas al vencer a Michelangelo, con la bronca, la frase de Patty, quién es y que viaja con ellos.
- **La regla de la historia, ampliada:** los artilugios los fabrica Ada, que puede presentar lo que desbloquea una ronda.

## 3. Alcance

**Incluye:** tres propuestas de dibujo en la galería y la elegida en `CAST`; `ada` en `CharacterId` y en `Presenter`; su voz (`voiceAda`) con su fuente y alternativas; la secuencia de viñetas al vencer a Michelangelo, en español e inglés, que se vuelve a ver desde "Historia"; su ficha en `PEOPLE`; `04-historia.md` y `09-brote-6-melissa.md` al día.

**No incluye:** la ballesta ni su aviso de desbloqueo (T-064); los comentarios de Ada en el brote 6 (T-065); que Ada salga en el Invernadero (H-17 y H-18, sin decidir); una cinemática (son viñetas).

## 4. Decisiones pendientes

Cerradas por Carmine el 13 dic 2026: Ada, y todo lo demás con la recomendación.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| IN-01 | ¿Cómo se llama? | **Cerrada (13 dic 2026):** Ada, por Ada Lovelace, que programó la máquina analítica, un ordenador de engranajes sin chips. Se descartaron Hedy y Grace | Cerrada | **Carmine (13 dic 2026)** |
| IN-02 | ¿Qué aspecto tiene? | **Cerrada (13 dic 2026) en el método:** tres propuestas en `/proposals/personajes.html` (a, gafas de soldador en la frente, peto con parches, cinturón de herramientas y dos moños con lápices clavados; b, chaqueta de taller arremangada, guantes de cuero y una llave inglesa al hombro; c, sudadera grande, gorro de lana con gafas de aumento y cuerda y poleas colgando), ninguna con nada electrónico ni copiada de otro personaje. Carmine elige al verlas. **Elegida (13 dic 2026): la a)** | Cerrada | **Carmine (13 dic 2026)** |
| IN-03 | ¿Viaja con ellos desde aquí? | **Cerrada (13 dic 2026):** sí; comenta en los brotes del viaje y presenta los artilugios | Cerrada | **Carmine (13 dic 2026)** |
| IN-04 | ¿Quién presenta los artilugios? | **Cerrada (13 dic 2026):** Ada, nuevo `Presenter`. La regla de la historia queda "lo del brote 1, Boxer; las plantas, Patty; los artilugios, Ada" | Cerrada | **Carmine (13 dic 2026)** |
| IN-05 | El guion | **Cerrada (13 dic 2026):** el de `09-brote-6-melissa.md` ("Guion"), seis viñetas, con la ballesta solo prometida ("mañana os enseño mi ballesta"); llega en la ronda 1 del brote 6 | Cerrada | **Carmine (13 dic 2026)** |
| IN-06 | ¿Sale ya o espera al brote 6? | **Cerrada (13 dic 2026):** sale con esta task: tras Michelangelo, las viñetas y el aviso de beta, como adelanto | Cerrada | **Carmine (13 dic 2026)** |

## 5. Criterios de aceptación

### El personaje

- [x] Tres propuestas de dibujo de Ada en `/proposals/personajes.html`, con sus cuatro caras (normal, con prisa, contenta y dudosa), parpadeo y boca al hablar, como las de Boxer y Patty (IN-02).
- [x] La elegida está en `CAST` y en `CAST_CHOSEN`: la a), el peto, elegida por Carmine el 13 dic 2026.
- [x] `ada` en `CharacterId` y en `Presenter`. Sale en el catálogo (`/catalog/personajes.html`) con su papel y lo que presenta.
- [x] Su voz, `voiceAda`, suena una de cada tres letras como las otras, con dos o tres alternativas en `scripts/audio/manifest.ts` para elegir de oído en `/tests/sonidos.html` (regla 10). Carmine se queda con la elegida, el pluc agudo.

### Las viñetas

- [x] Al vencer a Michelangelo por primera vez salen las viñetas de Ada (IN-05), antes del aviso de beta si el brote 5 sigue siendo el último.
- [x] Ada habla con su retrato, su nombre en la placa y su voz; Patty dice que fue muy peligroso.
- [x] La frase que usa el nombre del jugador lo dice; sin nombre, la frase va sin él.
- [x] Quien ya venció a Michelangelo las ve una vez al entrar al Invernadero, como pasó con las de Morris.
- [x] Se vuelven a ver desde "Historia", en su sitio del orden de la historia, con su título.

### Calidad

- [x] Textos en español e inglés (regla 6; `docs/guias/idiomas.md`), con el registro de España ("vosotros").
- [x] Tests: las viñetas salen tras Michelangelo y no tras los demás jefes; el aviso de beta sale después de ellas; `CAST` y `PEOPLE` tienen a Ada.
- [x] `04-historia.md` (personaje, guion y la regla de quién da qué) y `09-brote-6-melissa.md` al día.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: un personaje nuevo es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Partida ganada que se cierra en mitad de las viñetas:** salen la próxima vez al entrar al Invernadero (como las de Morris).
- **Rejugar el brote 5 con las viñetas vistas:** no vuelven a salir.
- **Retrato nuevo en el móvil pequeño (568 × 320):** el busto tiene que caber en el marco de la viñeta y en el del aviso de desbloqueo, como los otros dos.
- **Tres personajes en el mismo diálogo:** la placa de nombre usa el tono de cada uno (`CharacterTone`); el de Ada se distingue de los otros dos.
- **Ada es menor.** Tono de dibujos animados: lista y valiente, nunca en peligro real, sin bromas que no se harían con una adolescente.
- **Riesgo de parecido.** Una chica inventora con gafas en la frente es un tipo muy visto. Las propuestas se revisan para que no recuerden a ningún personaje concreto.

## 7. Objetivo final con ejemplos

- **Primera vez que cae Michelangelo:** victoria, las seis viñetas (Ada con prisa: "¡Eh, vosotros! Eso fue muy peligroso…"; Patty dudosa: "Fue muy peligroso, sí…"), y el aviso de beta.
- **Jugador sin nombre:** la última viñeta dice "Y mañana os enseño mi ballesta." sin nombre.
- **Error a evitar:** que salga el aviso de beta antes que las viñetas, o que las viñetas vuelvan a salir al rejugar el brote 5.

## 8. Cómo probarlo (QA)

1. Con un perfil nuevo en desarrollo, vencer a Michelangelo (`?brote=5`): salen las viñetas de Ada y luego el aviso de beta.
2. Volver a jugar el brote 5 y ganarlo: no salen.
3. Con un perfil que ya había vencido a Michelangelo antes de esta task: entrar al Invernadero y verlas una vez.
4. Abrir "Historia" en el Invernadero y verlas de nuevo con su título.
5. Abrir `/proposals/personajes.html` y `/catalog/personajes.html`: Ada sale con sus cuatro caras.
