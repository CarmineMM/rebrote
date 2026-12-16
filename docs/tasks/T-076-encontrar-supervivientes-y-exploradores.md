# [Refugio] Encontrar supervivientes, los exploradores y mandar a alguien a otro refugio

- **Estado:** Completada (16 dic 2026, 0.24.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-075
- **Bloquea a:** ninguna
- **Origen:** peticiones de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` (parte 3)

## 1. Contexto

Con T-075 el Refugio tiene 3 supervivientes y un oficio. Esta task le da vida: de dónde llega más gente y el segundo oficio, los exploradores, que pueden mejorar lo que se cobra al ganar. Es lo que da una razón nueva para rejugar los brotes del exterior. Y, para cuando sobre gente, Carmine quiere poder "dejar ir" a un superviviente a otro sitio a cambio de semillas o engranajes, sin que suene a venderlo.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- Lo que se cobra al ganar lo calcula `seedPayout` (`src/game/core/seeds.ts`): rondas, jefe, premio especial del jefe y corazones. Todo el azar entra por un `random` que se le pasa, y el resultado queda apuntado en la partida (`SeedPayout`), así que no se vuelve a tirar.
- La victoria y la derrota enseñan lo cobrado línea a línea (`src/ui/SeedsEarned.tsx`).
- Saber si un brote ya estaba vencido al empezar es `MatchSeeds.replay`.
- Los brotes del exterior son los del segundo acto, desde el 5 (`ACTS`, `src/game/core/acts.ts`). Los brotes 1 a 4 están dentro del refugio.
- Hoy hay 6 brotes. El 7 no existe todavía.
- Lo que dejó T-075 (0.23.0) en `src/game/core/refuge.ts`: `arrive(refuge, n)` ya hace entrar a los que caben, deja a los demás "de camino" (`Refuge.waiting`) y pone a cada uno en el primer oficio abierto con puesto libre (SV-03); ampliar el sitio (`growRoom`) hace entrar a los que esperan. Los oficios abiertos van en `Refuge.opened` y no se cierran. El reparto de la partida es `MatchState.jobs`, y lo que da cada oficio en la ficha del Refugio, `tradeYield` (`src/ui/refuge/RefugePanel.tsx`), que hoy solo dice algo del semillero. Lo del semillero va en el cobro (`SeedPayout.seedbed`) y su línea en la victoria es `SeedbedEarned`. El panel ya enseña "N de camino" si hay alguien esperando.

## 2. Objetivos

- **Que llegue gente:** 2 supervivientes la primera vez que se vence cada brote desde el 7, y un 20 % de posibilidades de encontrar a uno en cada victoria en un brote del exterior.
- **Los exploradores:** al ganar, quizá encuentran algo y se cobran más semillas.
- **Que el azar se vea:** la victoria dice qué pasó, salga o no.
- **Que el jugador decida qué hacer con la gente** cuando tiene de sobra: mandarla a otro refugio, con un regalo de despedida.

## 3. Alcance

**Incluye:** las dos formas de llegar gente, en `core` con test; el oficio de los exploradores; sus líneas en la pantalla de victoria; la espera "de camino" cuando no caben; mandar a un superviviente a otro refugio; sonidos y textos; la spec 10 al día.

**No incluye:** el banco del taller y los recaderos (T-077); el brote 7; supervivientes con nombre.

## 4. Decisiones pendientes

Cerradas por Carmine el 15 dic 2026 (spec 10): RF-03 (de dónde llega la gente), RF-04 (los exploradores se abren con 5 supervivientes) y RF-06 (solo mejoran las semillas). Sus números: como mucho un 60 % de posibilidades y como mucho un 25 % más. Las de esta task, EX-01 a EX-03 y MR-01 a MR-04, las cerró Carmine el 16 dic 2026 con la recomendación; para enviar a alguien eligió además el modo enviar (un botón y se toca a quien se va) y la versión menor.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RF-12 | ¿Cuántos supervivientes se pueden encontrar por azar en cada brote? | **Cerrada (15 dic 2026):** como mucho 2 por brote. Cuenta los encontrados alguna vez, sigan o no en el Refugio | Cerrada | **Carmine (15 dic 2026)** |
| EX-01 | ¿Sobre qué se calcula lo que encuentran los exploradores? | **Cerrada (16 dic 2026):** a) sobre todo lo cobrado en la victoria, corazones incluidos | a): un solo número que el jugador ya ve | **Carmine (16 dic 2026)** |
| EX-02 | ¿El 20 % de encontrar a alguien vale también la primera vez que se vence el brote? | **Cerrada (16 dic 2026):** a) sí, en toda victoria en el exterior | a) | **Carmine (16 dic 2026)** |
| EX-03 | ¿Quién ya tenía vencidos brotes del 7 en adelante al llegar esta task? | **Cerrada (16 dic 2026):** la regla: los 2 de cada brote llegan al vencerlo por primera vez con el Refugio abierto | La regla | **Carmine (16 dic 2026)** |
| MR-01 | ¿Cómo se dice? | **Cerrada (16 dic 2026):** a) "Enviar a otro refugio" (*Send to another shelter*): se va a echar una mano a otro sitio y deja un regalo de despedida. Nunca "vender" ni "despedir" | a): cuenta adónde va y por qué deja algo | **Carmine (16 dic 2026)** |
| MR-02 | ¿Qué deja al irse? | **Cerrada (16 dic 2026):** a) el jugador elige: 150 semillas u 8 engranajes (PROVISIONAL) | a): es la decisión que pidió Carmine. 150 semillas son unos 7 brotes de su trabajo en el semillero | **Carmine (16 dic 2026)** |
| MR-03 | ¿A quién se puede enviar? | **Cerrada (16 dic 2026):** a) a cualquiera, también a los que esperan "de camino", con una confirmación porque no se deshace. Se hace en un modo enviar: se toca a quien se va | a) | **Carmine (16 dic 2026)** |
| MR-04 | Si al irse alguien quedan menos de los que abren un oficio, ¿se cierra? | **Cerrada (16 dic 2026):** a) no: un oficio abierto se queda abierto | a): cuenta cuántos han llegado, no cuántos quedan | **Carmine (16 dic 2026)** |

## 5. Criterios de aceptación

### Llega gente

- [x] La primera victoria en un brote desde el 7, con el Refugio abierto, trae 2 supervivientes. Se prueba con un brote de mentira en los tests, porque el 7 aún no existe.
- [x] Cada victoria en un brote del exterior (desde el 5), con el Refugio abierto, tiene un 20 % de posibilidades de encontrar a 1 superviviente, hasta 2 por brote (RF-12). El tope cuenta los encontrados alguna vez: mandar a uno a otro refugio no deja volver a encontrarlo.
- [x] Los brotes 1 a 4 nunca traen a nadie.
- [x] La victoria lo dice ("¡Has encontrado a un superviviente!") y, al entrar al Refugio, el nuevo sale señalado ("¡Nuevo!" donde fue a parar; en el plano, el punto dorado del rótulo).
- [x] El que no cabe espera "de camino": el Refugio dice cuántos esperan, y entran solos al ampliar el sitio.
- [x] Un superviviente nuevo va al primer oficio abierto con puesto libre; si no hay, descansa (SV-03 de T-075).
- [x] El azar se tira una vez por partida y queda apuntado: una partida acabada que se recrea no vuelve a tirar.

### Los exploradores

- [x] El oficio se abre con 5 supervivientes en el Refugio, y se avisa.
- [x] Al ganar, con n supervivientes en los exploradores al empezar el brote: 15 % de posibilidades por cada uno, hasta el 60 %. Si sale, se cobra un 5 % más por cada uno, hasta el 25 % (EX-01).
- [x] La victoria enseña su línea: "Los exploradores encontraron 48 semillas" o "Los exploradores no encontraron nada esta vez". Sin nadie en el oficio, no sale la línea.
- [x] Al perder no hacen nada.
- [x] El oficio enseña sus números de verdad con la gente que tiene ("45 % de posibilidades de un 15 % más").

### Enviar a otro refugio

- [x] En el Refugio, cada superviviente (también los que esperan "de camino") se puede enviar a otro refugio (MR-01, MR-03).
- [x] Antes pide confirmar, diciendo que no se deshace y qué deja. El jugador elige el regalo (MR-02) y lo recibe al momento.
- [x] El que se va deja libre su puesto y su sitio; si alguien esperaba "de camino", entra.
- [x] Los oficios abiertos siguen abiertos aunque queden menos supervivientes (MR-04).
- [x] El jugador nunca lee "vender" ni "despedir".

### Calidad

- [x] Reglas en `core`, puras y con test, con el azar por parámetro como en `seedPayout`; números en `balance`, PROVISIONAL.
- [x] Sube `PROGRESS_VERSION` o `SAVE_VERSION` si cambian sus formas (reglas 8 y 11): `PROGRESS_VERSION` 9 (el Refugio guarda `found`, `fresh` y `unseen`); `SAVE_VERSION` no cambia, porque una partida guardada nunca lleva su cobro.
- [x] La simulación da lo mismo que antes.
- [x] Sonidos con alternativas (regla 10): encontrar a un superviviente y el hallazgo de los exploradores.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: parche, o menor si Carmine lo ve como algo nuevo que hacer) y línea nueva en `CHANGELOG.md`: 0.24.0, menor (Carmine, 16 dic 2026).

## 6. Casos límite y riesgos

- **Se encuentra a alguien con el Refugio lleno:** espera "de camino". No se pierde ni se deja de encontrar.
- **Tope del brote alcanzado (RF-12):** ese brote ya no encuentra a nadie, y la ruta o el Refugio lo dicen, para que el jugador no lo repita en vano.
- **Enviar y volver a encontrar:** no hay bucle. Cada brote da como mucho 2 encontrados en toda la vida del perfil, así que no se puede fabricar semillas o engranajes enviando y encontrando a los mismos.
- **Enviar a todos:** se puede. El Refugio queda vacío y los oficios, abiertos y sin gente. La confirmación avisa si el oficio se queda sin nadie.
- **Dos clics seguidos en "Enviar":** no envía a dos ni da dos regalos.
- **Saldo al máximo:** el regalo no se pasa del tope de semillas.
- **Tono:** se van contentos, a ayudar en otro sitio. Nada que suene a echarlos ni a cambiarlos por dinero.
- **Saldo de semillas al máximo:** lo de los exploradores no se pasa del tope.
- **Con el juego de hoy:** 3 de Ada y hasta 4 encontrados. Llegar a 5 pide unas 10 victorias en los brotes 5 y 6. El banco del taller (8) y los recaderos (11) esperan a los brotes 7 y 8.
- **Riesgo de aburrir:** un 20 % es una de cada cinco victorias. Si se hace pesado, se sube la posibilidad antes que bajar los umbrales.
- **Riesgo de trampa:** cerrar el juego antes de que acabe la victoria no cambia la tirada, que queda apuntada con la partida.

## 7. Objetivo final con ejemplos

- **Se repite el brote 5 y se gana:** una de cada cinco veces, "¡Has encontrado a un superviviente!".
- **Tercera vez que tocaría encontrar a alguien en el brote 5:** ya no sale; el brote dice que no queda nadie por encontrar.
- **Refugio lleno con uno "de camino":** el jugador envía a uno a otro refugio, elige 8 engranajes, y el que esperaba entra.
- **3 exploradores, victoria de 300 semillas:** 45 % de posibilidades de cobrar 45 más.
- **5 exploradores:** 60 % (el tope, no 75 %) de un 25 % más.
- **Error a evitar:** que los exploradores sumen al perder, o que la línea salga sin nadie en el oficio.

## 8. Cómo probarlo (QA)

1. Con un Refugio abierto, repetir el brote 5 varias veces en desarrollo hasta encontrar a un superviviente.
2. Ampliar el sitio, llegar a 5 y ver abrirse los exploradores.
3. Poner gente en los exploradores, ganar un brote y mirar su línea en la victoria.
4. Perder un brote: no hay línea de exploradores ni superviviente.
5. Enviar a un superviviente a otro refugio: confirmar, elegir el regalo y ver el saldo.
