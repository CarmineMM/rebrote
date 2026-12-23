# [Historia] La llegada a la ciudad: las ventanas con luz

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** S/M (orientativo)
- **Depende de:** T-097 y T-101
- **Bloquea a:** ninguna
- **Origen:** conversación de diseño del 23 dic 2026; hilo de la ciudad en `docs/specs/13-la-ciudad-y-el-final.md`

## 1. Contexto

Empieza la tercera parte. La cinemática del brote 9 acaba con alguna luz amarilla volviendo a la ciudad: al llegar se ve que son ventanas y que queda gente. Es lo que da motivo a los diez brotes que vienen.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- Las viñetas de una ronda van en `STORY_AT_ROUND` y las de después del jefe en `STORY_AFTER_BOSS` (`src/ui/story/stories.ts:194` y `174`).
- Los comentarios van en `REMARKS` (`src/ui/story/remarks.ts:32`): añadir los de otro brote es añadir datos.
- Lo que cuenta Boxer del virus sale en la ronda en que se ve por primera vez al jefe: aquí, la 5. En esa ronda no va comentario.

## 2. Objetivos

- **Que se note que ya no están solos.**
- **Que se aprenda jugando:** un comentario da la jugada de la mina.
- **Que el final deje con ganas** del brote 11.

## 3. Alcance

**Incluye:** las viñetas de la llegada, tres comentarios y las viñetas tras vencer a Sasser; volver a verlas desde "Historia"; `04-historia.md` al día.

**No incluye:** una cinemática; enseñar a la gente de la ciudad; el encargo a CryptoLocker (brote 11); presentar el Tirachinas (se descubre solo, decidido).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| LL-01 | El guion de abajo | Aceptar o cambiar | Aceptar | Carmine |
| LL-02 | ¿Se ve a alguien en las ventanas? | a) No: solo luz, y una cortina que se mueve. b) Siluetas de gente | a): hasta el 14 no salen a ayudar, y la duda tira más | Carmine |

### Viñetas de la llegada (ronda 1, antes de todo)

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Patty (contenta) | "Mirad esas ventanas. La luz es amarilla." | "Look at those windows. The light is yellow." |
| 2 | Boxer (normal) | "Amarilla es de bombilla. Ahí vive gente." | "Yellow means a light bulb. There are people living there." |
| 3 | Ada (dudosa) | "Y llevan años con las cortinas echadas. ¿De qué se esconden, [nombre]?" | "And they've kept the curtains shut for years. What are they hiding from, [name]?" |

### Comentarios

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 2 | Ada (contenta) | "Llevan la calle puesta. Tienen mejor gusto que ella." | "They're wearing the street. They've got better taste than she does." |
| 6 | Patty (contenta) | "¿Ves la silueta? Siémbrale una mina debajo." | "See the outline? Plant a mine under it." |
| 7 | Boxer (normal) | "Que cuente lo que quiera. Moira ni sabe que estamos aquí." | "Let him count all he likes. Moira doesn't even know we're here." |

### Viñetas al vencer a Sasser

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Patty (contenta) | "¡Se encienden! ¡Una calle entera!" | "They're lighting up! A whole street!" |
| 2 | Boxer (normal) | "Ya saben que alguien ha venido a por ellos." | "Now they know someone's come for them." |
| 3 | Ada (con prisa) | "No son los únicos. Ahí arriba, en la azotea. Algo ha brillado." | "They're not the only ones. Up there, on the roof. Something glinted." |

## 5. Criterios de aceptación

- [ ] La llegada sale una vez, al empezar el brote 10, antes de los avisos de la ronda 1.
- [ ] Los tres comentarios salen en la preparación de su ronda, una vez cada uno, sin parar el juego.
- [ ] Las del final salen al vencer a Sasser por primera vez, antes del aviso de beta.
- [ ] Todas se vuelven a ver desde "Historia", dentro del brote 10. Títulos propuestos: "Luz en las ventanas" y "Una calle entera".
- [ ] Sin nombre de jugador, la frase 3 de la llegada se lee bien.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Quien venza a Sasser antes de esta task** ve las del final una vez al entrar al Invernadero, como las demás.
- **El comentario de la mina** da por hecho que el jugador la lleva. Hoy es así: las cartas se empiezan a elegir en el brote 11 (LC-06). Al rejugar el 10 después, la frase ya se habrá visto.
- **"Moira" en la ronda 7** es la primera vez que se dice en un comentario. Quien saltó la cinemática lo entiende por lo que dice Boxer.
- **"¿De qué se esconden?"** queda abierto a propósito. Se responde en el 14 y el 15, cuando ayudan.

## 7. Objetivo final con ejemplos

- **Al llegar:** tres viñetas, menos de 20 s, y a sembrar.
- **Al ganar:** se enciende una calle y algo brilla en la azotea. El brote 11 es un francotirador.
- **Error a evitar:** decir el nombre de Blaster antes de tiempo.

## 8. Cómo probarlo (QA)

1. Perfil nuevo en el brote 10: ver la llegada y luego recargar, que no se repita.
2. Llegar a la ronda 6, leer el comentario y probar la jugada.
3. Vencer a Sasser y mirar el orden: viñetas, aviso de beta, victoria.
4. "Historia" en el Invernadero.
