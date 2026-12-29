# [Historia] Ánimos de Patty, Boxer y Ada, y la pista de volver por más supervivientes

- **Estado:** Completada (29 dic 2026, 0.44.4)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** Ninguna
- **Bloquea a:** Ninguna
- **Origen:** Carmine, 29 dic 2026

## 1. Contexto

- **El brote 2 está callado.** Los comentarios (`REMARKS`, `src/ui/story/remarks.ts`) empiezan en el brote 4: en el 2 solo habla Boxer, para contar quién fue Elk Cloner.
- **Nadie celebra un invento.** La escena ya avisa de cada uso (`playerAction`, tipo `power`), pero solo lo escuchan los tours.
- **Nada dice que se pueda volver.** Hay supervivientes por encontrar en los brotes de afuera ya vencidos, del 5 en adelante (`src/game/core/finds.ts`), y solo lo cuenta la quinta frase de Boxer en el Refugio.

## 2. Objetivos

- **Que el brote 2 tenga compañía:** Patty y Boxer le dicen al jugador que se le da muy bien.
- **Que usar un invento se celebre:** la primera vez, con quien lo hizo.
- **Que A toda marcha sea una fiesta:** Patty y Ada, a la vez.
- **Que el jugador sepa que volver sirve de algo.**

## 3. Alcance

**Incluye:** seis comentarios en el brote 2; los ánimos al usar los inventos, los ingenios y A toda marcha; dos viñetas de Boxer en el Invernadero y una frase suya del Refugio cambiada; textos en los dos idiomas.

**No incluye:** los niveles de Sasser, que decide Carmine con sus números delante; voces grabadas; cambios en la dificultad de ningún brote.

## 4. Guion

### Comentarios del brote 2

Uno por ronda, en su preparación. En la 5 habla Boxer de Elk Cloner.

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Boxer (contento) | "Lo de Creeper no fue suerte. Esto se te da muy bien." | "Creeper wasn’t luck. You’re really good at this." |
| 2 | Patty (contenta) | "¡Mis plantas nunca habían apuntado tan bien! Eso es cosa tuya." | "My plants have never aimed this well! That’s all you." |
| 3 | Boxer (contento) | "¿Ves, Patty? Te dije que tenía talento." | "See, Patty? I told you this one had talent." |
| 4 | Patty (contenta) | "Talento y buena mano con las plantas. ¡Casi como yo!" | "Talent and a green thumb. Almost as green as mine!" |
| 6 | Boxer (normal) | "Yo tardé años en aprender esto. Tú, un rato." | "It took me years to learn this. It took you no time." |
| 7 | Patty (contenta) | "Que venga con sus poemas. ¡El jardín está en buenas manos!" | "Let him bring his poems. The garden’s in good hands!" |

### Ánimos

Salen al usarlo, abajo a la izquierda, sin parar el juego.

| Qué | Quién | Español | Inglés |
|---|---|---|---|
| Recolocar | Patty | "¡Mudanza perfecta! ¡Qué bien lo has usado!" | "Perfect move! You used that so well!" |
| Granada | Patty | "¡Qué buen lanzamiento! ¡Sabía que esa granada te iba a gustar!" | "What a throw! I knew you’d love that grenade!" |
| Muro de hielo | Patty | "¡Qué muro tan bonito! ¡Que intenten cruzarlo ahora!" | "What a lovely wall! Let them try to cross it now!" |
| Rueda dentada | Ada | "¡Mira cómo rueda! ¡Y sin un solo chip!" | "Look at it roll! And not a single chip!" |
| Abrojos | Ada | "¡Ja! ¡Que miren dónde pisan! Buen sitio para mis abrojos." | "Ha! Watch your step! Great spot for my caltrops." |
| A toda marcha, la primera vez | Patty y Ada | "¡Siii, daleee!" | "Yesss, go go go!" |
| A toda marcha, después | Patty y Ada | Una de seis, nunca la misma dos veces seguidas | Lo mismo |

### Viñetas de Boxer en el Invernadero

Salen una vez, al entrar con el Refugio abierto y alguien por encontrar en un brote ya vencido.

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Boxer (normal) | "Estuve pensando, [nombre]. Ada no puede ser la única que escondía gente." | "I’ve been thinking, [name]. Ada can’t be the only one who was hiding people." |
| 2 | Boxer (contento) | "En los brotes que superamos desde que salimos del refugio quizá quede alguien. ¡Valdría la pena volver a buscar!" | "There may still be someone in the outbreaks we’ve beaten since we left the shelter. It’d be worth going back to look!" |

## 5. Criterios de aceptación

- [x] Los seis comentarios del brote 2 salen en la preparación de su ronda, una vez cada uno, sin parar el juego.
- [x] La primera vez que se usa cada invento o ingenio, quien lo hizo lo celebra. La segunda, no.
- [x] A toda marcha se celebra siempre: la primera vez con "¡Siii, daleee!" y las demás con una frase que cambia.
- [x] Lo celebrado queda en el perfil del jugador (regla 13): cada jugador tiene lo suyo.
- [x] Un ánimo no coincide en pantalla con un comentario ni con un regalo, espera debajo de lo que tape el juego y se corta al acabar la partida.
- [x] Boxer da la pista en el Invernadero una vez, y no la da si ya no queda nadie por encontrar.
- [x] La pista habla solo de los brotes de afuera: en los cuatro primeros nunca hay nadie.
- [x] Un invento nuevo sin quien lo celebre no compila.
- [x] Probado a 1600 × 900, 812 × 375 y 568 × 320.
- [x] Textos en español e inglés (regla 6) y el test del español neutro pasa.
- [x] `npm test` y `npm run build` pasan; `npm run mapa` (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos inventos seguidos:** el segundo ánimo espera a que acabe el primero.
- **El jugador que ya los había usado antes de esta task** ve cada ánimo una vez, la próxima que lo use.
- **La granada que acaba la partida:** su ánimo no llega a verse y queda para la próxima.

## 7. Cómo probarlo (QA)

1. Con un perfil nuevo, `?brote=2`: un comentario en cada ronda menos la 5.
2. Lanzar una granada dos veces: Patty habla solo la primera.
3. Usar A toda marcha tres veces en partidas distintas: la frase cambia.
4. Con Melissa vencida, entrar al Invernadero: Boxer da la pista. Salir y volver a entrar: ya no.
