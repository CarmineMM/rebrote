# [Historia] La retirada, el paraguas y la fiesta de Ada

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-120, T-124 y T-126
- **Bloquea a:** ninguna
- **Origen:** hilo de la ciudad (LC-08, Carmine, 23 dic 2026) y premio de Slammer (Carmine, 28 dic 2026); diseño en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

"La derrota. La primera vez que dudan." Es la única vez que huyen. Vuelven con un paraguas de chapa y una traca prestada, y al ganar, Ada se la regala.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Los comentarios van en `REMARKS` (`src/ui/story/remarks.ts:43`), uno por ronda.
- Las viñetas salen al vencer a un jefe (`STORY_AFTER_BOSS`, `src/ui/story/stories.ts:281`), al empezar una ronda (`STORY_AT_ROUND`, `:305`) o al entrar al Invernadero lo que quedó sin ver (`storiesAt`, `:373`). **No hay un momento para "se retiraron":** es nuevo.
- **Las viñetas de la retirada necesitan su propio nombre (T-124, 0.50.0).** `slammerRetreat` se apunta en el corte, antes de que salgan: con ese mismo nombre contarían como ya vistas. Salen al entrar al Invernadero con `slammerRetreat` visto y las suyas sin ver. Hoy el corte lleva directo al Invernadero (`RetreatCall`, `src/ui/story/RetreatCall.tsx`), con el negro puesto hasta que está listo.
- **En el corte ya hablan dos:** Boxer grita y Slammer presume ("¡Diez minutos! Me sobraron nueve.").
- Boxer habla en español neutro y de "ustedes"; Patty y Ada, en español de España y de "vosotros". Lo vigila un test.
- El premio de vencer a un jefe pasa al progreso en una sola escritura (`recordPayout`, `src/game/progress.ts`).

## 2. Objetivos

- **Que perder importe,** sin drama: dudan, y se les ocurre algo.
- **Que las piezas salgan de una conversación,** no de un menú.
- **Que la traca sea una promesa que se cumple.**

## 3. Alcance

**Incluye:** los comentarios del primer intento y de la revancha; las viñetas del Invernadero tras la retirada; las de la victoria; la traca de regalo; volver a verlas desde "Historia"; el aviso de beta tras Slammer; `04-historia.md` al día.

**No incluye:** voces; cinemática.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SM-03 | ¿Por qué vuelven las tropas del viaje, si se despidieron en el brote 9? | a) Slammer las ha copiado. b) Moira las ha vuelto a fabricar | a): es lo que hacía el de verdad, y explica el color | Carmine |
| SM-14 | El guion de abajo | Aceptar o cambiar | Aceptar | Carmine |

### Primer intento

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1, con las 200 monedas | Boxer (normal) | "A esas ya las vencimos, y alguien las volvió a copiar con prisa. Toma, por si acaso." | "We already beat those, and someone copied them again in a hurry. Here, just in case." |
| 2 | Ada (dudosa) | "¿Habéis visto? Vuelan. Nada de lo que tengo llega ahí arriba." | "Did you see that? They fly. Nothing I've built reaches up there." |

### En el Invernadero, tras la retirada: "Una noche para pensar" (*One night to think*)

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Patty (dudosa) | "Nunca habíamos salido corriendo." | "We've never had to run before." |
| 2 | Boxer (normal) | "Hoy sí. Y estamos los cuatro. Eso es lo que cuenta." | "Today we did. And all four of us made it. That's what counts." |
| 3 | Ada (dudosa) | "Todo lo que hago mira al frente. Y él viene de arriba." | "Everything I build looks straight ahead. And he comes from above." |
| 4 | Patty (contenta) | "Yo tengo una planta que escupe hacia el cielo. De pequeña me dio en un ojo." | "I have a plant that spits at the sky. It got me in the eye when I was little." |
| 5 | Boxer (normal) | "Y cuando algo cae de arriba, uno abre un paraguas." | "And when something falls from above, you open an umbrella." |
| 6 | Ada (con prisa) | "De chapa. Con cinco varillas. ¡Dadme una noche!" | "A tin one. With five ribs. Give me one night!" |
| 7 | Ada (contenta) | "Y llevaos esta traca. La guardaba para una fiesta, así que me la devolvéis." | "And take these firecrackers. I was saving them for a party, so I want them back." |

### Revancha

| Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1, con las 200 monedas | Boxer (contento) | "Ahora sí les llegamos. Toma, y que no quede ni una arriba." | "Now we can reach them. Take this, and don't leave a single one up there." |
| 3 | Ada (contenta) | "Cinco varillas, cinco golpes. Ponedlo encima de lo que más os duela perder." | "Five ribs, five hits. Put it over whatever you'd hate to lose most." |
| 4 | Boxer (con prisa) | Cuenta quién fue Slammer (`story.lore`, T-121) | |
| 5 | Patty (dudosa) | "Primero va a por las que le escupen. ¿Y si lo esperan tapadas?" | "He goes for the ones that spit at him first. What if they're covered?" |

### Al vencerlo: "La fiesta" (*The party*)

| # | Quién (cara) | Español | Inglés |
|---|---|---|---|
| 1 | Patty (contenta) | "¡Le hemos ganado! ¡A ese!" | "We beat him! Yes, him!" |
| 2 | Boxer (contento) | "Lo importante no era no perder, [nombre]. Era volver." | "It was never about not losing, [name]. It was about coming back." |
| 3 | Ada (contenta) | "La traca, quédatela. La fiesta era esta." | "Keep the firecrackers. This was the party." |

## 5. Criterios de aceptación

- [ ] Los comentarios del primer intento salen solo en él, y los de la revancha, solo en ella.
- [ ] Si Boxer las sigue dando ya vencido (SM-15, T-121), salen con su frase de siempre ("¡Te ayudaré, amigo!").
- [ ] "Una noche para pensar" sale al llegar al Invernadero tras la retirada. Si se cierra el juego antes de acabarla, sale la próxima vez que se entra, y las piezas ya están abiertas igual.
- [ ] Al vencer a Slammer por primera vez, la traca es del jugador, en el nivel 1, y se ve en el Taller. Va en la misma escritura que el jefe vencido: saltarse las viñetas no la pierde.
- [ ] El panel de victoria la enseña con las semillas y los engranajes.
- [ ] Las dos secuencias se vuelven a ver desde "Historia", dentro del brote 12 y en su orden.
- [ ] El aviso de beta sale al vencer a Slammer.
- [ ] El comentario que habla del paraguas solo sale con el paraguas en la partida (`Remark.cards`).
- [ ] Ninguna frase dice qué nivel hace falta. El test del español neutro pasa.
- [ ] Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan; `npm run mapa` si hay archivos nuevos (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Siete viñetas seguidas** son las que más hay hasta ahora fuera de una cinemática. Si cansan, la 2 y la 3 se juntan.
- **Las cinco varillas** son los cinco golpes que aguanta (PG-02, T-119). Si cambia el número, cambian las dos frases.
- **"Los cuatro"** son el jugador, Boxer, Patty y Ada.
- **Jugadores que ya vencieron a Slammer en `develop`** antes de esta task: reciben la traca y ven "La fiesta" al entrar al Invernadero.
- **Regalarla ya existe:** `giveDevice` (`core/workshop.ts`, T-120) la da en el nivel 1 y, si cabe, la pone en lo que se lleva; si ya la tiene, no hace nada.
- **La traca prestada y la regalada** son la misma: no puede salir dos veces en el panel.

## 7. Objetivo final con ejemplos

- **Tras el fundido:** Invernadero, siete viñetas y, al salir, el brote 12 espera en la ruta con las piezas puestas.
- **Al ganar:** tres viñetas y la traca en el Taller, lista para subir al 2 por 30 engranajes.
- **Error a evitar:** Boxer diciendo "recoged". Boxer habla de "ustedes".

## 8. Cómo probarlo (QA)

1. Con un perfil que venció a Blaster y tiene el Tirachinas, jugar el brote 12 entero: derrota, viñetas, revancha y victoria.
2. Saltar las viñetas de la victoria y ver que la traca está en el Taller.
3. Llevar la traca al brote 5 y dejarla en casa en el 12.
4. Volver a ver las dos secuencias, en los dos idiomas.
