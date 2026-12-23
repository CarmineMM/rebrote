# [Historia] Se acerca la torre: Boxer y Ada en los brotes 7 y 8

- **Estado:** Completada (23 dic 2026, 0.32.1)
- **Prioridad:** Baja
- **Tamaño estimado:** S (orientativo)
- **Depende de:** lo del brote 7, ninguna; lo del brote 8, T-087
- **Bloquea a:** T-096
- **Origen:** conversación de diseño del 22 dic 2026; guion en `docs/specs/04-historia.md` ("Se acerca la torre")

## 1. Contexto

En la ruta y en el campo abierto, el camino va hacia la torre. Carmine quiere que se note: en los brotes 7 y 8, Boxer y Ada dicen que están llegando a donde está la IA. En el 9 llegan (T-096).

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- Los comentarios de una línea están en `REMARKS` (`src/ui/story/remarks.ts:32`) y sus textos en `story.remarks` de `src/i18n/`. No paran el juego, salen en la preparación y solo la primera vez.
- El brote 7 tiene dos: Patty en la ronda 1 y Ada en la 3. En la 7 Boxer cuenta quién fue Chernobyl. Quedan libres la 2, la 4, la 5, la 6 y la 8.
- Un comentario nunca va en una ronda con viñeta. En el brote 8 la viñeta de Boxer sobre Code Red saldrá en la ronda 4, la primera con el jefe a la vista.
- Los comentarios ya vistos se apuntan por brote y frase: uno nuevo en el brote 7 le sale también a quien ya lo venció, al rejugarlo.

## 2. Objetivos

- **Que el jugador sienta que avanza** hacia un sitio, no solo que cambia de jefe.
- **Que la llegada del brote 9 esté preparada:** que espere encontrarla a ella.
- **Que dé una pista de juego** donde haga falta (el hielo en la ronda 1 del brote 8).

## 3. Alcance

**Incluye:** dos comentarios en el brote 7 y cuatro en el 8, con sus textos en español e inglés, y `04-historia.md` al día.

**No incluye:** viñetas; el brote 9 y la cinemática (T-096); cambiar el escenario: sigue siendo el campo abierto hasta el brote 9 (Carmine, 22 dic 2026).

## 4. Decisiones pendientes

Ninguna. Cerrado por Carmine el 22 dic 2026: Boxer y Ada lo cuentan en los brotes 7 y 8; el escenario no cambia. El 23 dic 2026 cerró HV-01 a HV-03:

- **HV-01:** el guion de abajo, con la frase de la ronda 1 del brote 8 retocada. Decía "Les das con hielo y ni tiritan", pero sale en la preparación, cuando aún no se ha dado con hielo a nadie.
- **HV-02:** a). A quien ya venció al brote 7 le salen una vez al rejugarlo, sin hacer nada.
- **HV-03:** a). La torre no crece: sin cambios de escenario.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| HV-01 | El guion de abajo | Aceptar o cambiar frases | Aceptar | Carmine |
| HV-02 | Quien ya venció al brote 7 | a) Le salen al rejugarlo, sin hacer nada. b) No le salen | a): es lo que ya hace el juego | Carmine |
| HV-03 | ¿La torre se ve más grande en el campo a cada brote? | a) No: sin cambios de escenario. b) Un poco más grande en el 7, el 8 y el 9 | a), como pidió Carmine. b) sería lo primero que añadir si las frases se quedan cortas | Carmine |

### Guion (HV-01)

| Brote | Ronda | Quién (cara) | Español | Inglés |
|---|---|---|---|---|
| 7 | 4 | Boxer (normal) | "¿Veis la torre? Hace nada la tapaba con el pulgar. Hoy ya no." | "See the tower? Not long ago I could hide it behind my thumb. Not today." |
| 7 | 6 | Ada (dudosa) | "Cada vez hay más cables por el suelo. Y todos van hacia allí." | "More and more cables on the ground. And they all lead there." |
| 8 | 1 | Ada (dudosa) | "A estos el hielo ni les hace tiritar. Yo probaría con fuego." | "Ice won't even make these shiver. I'd try fire." |
| 8 | 2 | Boxer (normal) | "Ya se oye la torre. Zumba como una nevera vieja." | "You can hear the tower now. It hums like an old fridge." |
| 8 | 5 | Ada (normal) | "Si ella está ahí arriba, ya sabe que venimos." | "If she's up there, she already knows we're coming." |
| 8 | 7 | Boxer (contento) | "Que lo sepa. Después de este, llamamos a su puerta." | "Let her. After this one, we knock on her door." |

## 5. Criterios de aceptación

- [x] Los seis comentarios salen en su ronda, con su cara y su voz, la primera vez.
- [x] Ninguno coincide con una viñeta: el brote 8 no tiene comentario en la ronda 4.
- [x] El de la ronda 1 del brote 8 espera a que se cierre lo que tenga encima (el aviso de ronda, un tour). Comprobado con la pausa; con un tour o una viñeta es la misma regla (`remarkFate`). El aviso de ronda no lo tapa: va arriba y el comentario sale debajo sin tocarlo, como todos.
- [x] Todos caben en el bocadillo en el móvil pequeño, en los dos idiomas.
- [x] A la IA se la llama "ella" (MC-12): que se llama Moira se descubre al vencer al brote 9.
- [x] `04-historia.md` dice qué se hizo.

### Calidad

- [x] Textos en español e inglés (regla 6), en español de España ("vosotros").
- [x] `npm test` y `npm run build` pasan.
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Si se hace antes que T-087,** los del brote 8 no tienen dónde salir: se cierran los del 7 y los otros van con T-087 o después.
- **Si CR-01 deja el brote 8 en 7 rondas,** el de la ronda 7 pasa a la 6.
- **La ronda 1 del brote 8 va cargada:** la barra, la inmunidad y una frase. Si en la prueba se ve demasiado, la de Ada pasa a la 2 y la de Boxer a la 3.

## 7. Objetivo final con ejemplos

- **Brote 7, ronda 4, primera vez:** Boxer asoma abajo a la derecha, dice lo de la torre y se va en unos 5 s.
- **Rejugando el brote 7 ya vencido,** sin haberlo visto: también sale, una vez.
- **Error a evitar:** Boxer hablando de la torre encima de su propia viñeta sobre Code Red.

## 8. Cómo probarlo (QA)

1. Jugador nuevo, `?brote=7`, y llegar a las rondas 4 y 6.
2. `?brote=8`, rondas 1, 2, 5 y 7. En la 4, solo la viñeta.
3. Repetir el brote: no vuelven a salir.
4. Cambiar a inglés.
