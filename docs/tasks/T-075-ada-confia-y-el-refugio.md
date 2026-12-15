# [Refugio] Ada confía: llegan los supervivientes, el sitio y el semillero

- **Estado:** Pendiente
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-073 (los engranajes) y T-074 (el Invernadero nuevo)
- **Bloquea a:** T-076 y T-077
- **Origen:** petición de Carmine del 15 dic 2026; diseño en `docs/specs/10-taller-y-refugio.md` (partes 2 y 3)

## 1. Contexto

Tras el brote 6, Ada les dice que van en serio y que puede confiar en ellos. Lo que guardaba es que no estaba sola: escondía a gente en su taller, y la manda al Invernadero. Desde ahí, el Invernadero tiene un Refugio con supervivientes a los que se les da trabajo. Esta task trae la historia, la base del Refugio (supervivientes, sitio y repartirlos en oficios) y el primer oficio, el semillero. Los demás oficios llegan en T-076 y T-077.

Hoy (comprobado el 15 dic 2026, en 0.21.7):

- Al vencer a Melissa no hay viñetas: `STORY_AFTER_BOSS` (`src/ui/story/stories.ts:160`) tiene a Creeper, Morris y Michelangelo. Como el brote 6 es el último, después sale el aviso de beta.
- El progreso del jugador (`Progress`, `src/game/progress.ts:35`) guarda brotes vencidos, viñetas vistas, semillas, inventos, nivel base y regalos. Tras T-073, también los engranajes y las mejoras de la ballesta.
- Las rondas superadas de una partida se cuentan en `MatchSeeds.rounds` y todo se cobra al acabarla, ganada o perdida (`settleSeeds` y `seedPayout`, `src/game/core/seeds.ts`). Una partida acabada que se recrea no cobra dos veces (`payout`).
- Lo que una partida necesita del progreso se copia al empezarla, como el nivel base (`MatchState.baseLevel`, `src/game/core/match.ts:116`).
- Las reglas de lo que se compra fuera de la partida son puras, con su cartera: `src/game/core/shop.ts` y `src/game/core/baseLevel.ts`.
- Los personajes tienen cuatro caras y su voz (`src/game/view/characters/`); Ada ya está (`ada.ts`).

## 2. Objetivos

- **La historia:** las viñetas de "Ada confía" al vencer a Melissa.
- **El Refugio:** cuántos supervivientes hay, cuántos caben y en qué oficio está cada uno.
- **El primer oficio, el semillero:** produce semillas por ronda superada, que hay que ir a recoger.
- **La base para lo demás:** los otros tres oficios se ven cerrados, con lo que les falta para abrirse, y llegar a ellos no pide rehacer nada.

## 3. Alcance

**Incluye:** las viñetas, en los dos idiomas y en "Historia"; las reglas del Refugio en `core` con test (supervivientes, sitio, puestos, reparto, umbrales de los oficios, producción y cesto del semillero); sus números en `balance`; el Refugio en el Invernadero nuevo; ampliar el sitio con semillas y los puestos con engranajes; recoger el cesto; lo producido en la pantalla de fin de partida; sonidos; `04-historia.md`, `10-taller-y-refugio.md` y `mecanicas/interfaz-y-progreso.md` al día.

**No incluye:** encontrar supervivientes nuevos y los exploradores (T-076); el banco del taller y los recaderos (T-077); supervivientes con nombre o cara propia; que el Refugio cambie la dificultad de los brotes.

## 4. Decisiones pendientes

Cerradas por Carmine el 15 dic 2026 (RF-01 a RF-11 de la spec 10): se llaman supervivientes; Ada trae 3; se produce por rondas superadas; los oficios se abren con 3, 5, 8 y 11 supervivientes; el reparto se cambia gratis en el Invernadero y el brote usa el reparto con el que empezó; el sitio se paga con semillas y los puestos con engranajes; el guion de "Ada confía" es el de la spec.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SV-01 | ¿Cómo se ven los supervivientes? | a) Figuritas sencillas, todas parecidas, con un detalle del oficio (un cesto, un catalejo, una llave, una bolsa); sin cara detallada ni nombre. b) Solo un número en cada oficio | a): se tiene que ver gente, pero no hacen falta personajes | Carmine |
| SV-02 | ¿Quién los recibe en el Refugio? | a) Boxer, que no tiene sitio propio en el Invernadero: explica el Refugio la primera vez; b) Ada; c) nadie | a): Patty tiene su laboratorio y Ada su taller | Carmine |
| SV-03 | ¿Dónde va cada superviviente al llegar? | a) Al semillero, si tiene puesto libre, y si no, a descansar; el jugador los mueve después. b) A descansar siempre | a): el Refugio produce desde el primer momento y enseña solo para qué sirve | Carmine |
| SV-04 | ¿Se cuenta la ronda del jefe para producir? | a) No: cuentan las mismas rondas que dan semillas; b) sí | a): se reutiliza la cuenta que ya existe | Carmine |

## 5. Criterios de aceptación

### La historia

- [ ] Al vencer a Melissa por primera vez salen las seis viñetas de "Ada confía" (spec 10, parte 2), antes del aviso de beta si el brote 6 sigue siendo el último.
- [ ] Quien ya venció a Melissa las ve una vez al entrar al Invernadero, como pasó con las de Morris.
- [ ] Se vuelven a ver desde "Historia", en su sitio, con su título.
- [ ] Al acabarlas, el Refugio se abre con 3 supervivientes y sitio para 3, y se avisa ("¡Refugio abierto!").

### Supervivientes, sitio y reparto

- [ ] El Refugio enseña cuántos supervivientes hay y cuántos caben ("3 de 3").
- [ ] El sitio se amplía con semillas a 5, 8, 11 y 15, con los precios de la spec. Sin semillas suficientes, el botón sale gris y el precio en rojo. Dos clics seguidos no cobran dos veces.
- [ ] Cada oficio enseña sus puestos, quién está en ellos y lo que da con esa gente. Empieza con 2 puestos; el 3.º, el 4.º y el 5.º se montan con engranajes.
- [ ] Se mueve a un superviviente de un oficio a otro, o a descansar, cuando se quiera y gratis. No se puede poner a más gente que puestos.
- [ ] Los oficios que aún no se abren (exploradores, banco del taller y recaderos) se ven cerrados, con cuántos supervivientes hacen falta.
- [ ] Al empezar un brote, la partida se queda con el reparto de ese momento. Cambiarlo con una partida a medias no la cambia; "Jugar otra vez" repite el de la partida que acaba.

### El semillero

- [ ] Se abre con 3 supervivientes: al llegar los de Ada.
- [ ] Al acabar una partida, ganada o perdida, el cesto suma 3 semillas por cada superviviente que estaba en el semillero al empezarla y por cada ronda superada (SV-04).
- [ ] El cesto guarda hasta 200. Lleno, no suma más, y se avisa en el Invernadero.
- [ ] La pantalla de fin de partida dice lo que fue al cesto ("El semillero guardó 63 semillas"), aparte de lo cobrado.
- [ ] En el Refugio, "Recoger" pasa lo del cesto al saldo de semillas y lo deja vacío. Con el cesto vacío, el botón no hace nada.
- [ ] Una partida acabada que se recrea no suma dos veces.

### Calidad

- [ ] Reglas en `core`, puras y con test; números en `balance` (regla 2), PROVISIONAL. Los umbrales y los oficios son datos: añadir un oficio no pide tocar las reglas.
- [ ] Sube `PROGRESS_VERSION` y, si cambia `MatchState`, `SAVE_VERSION` (reglas 8 y 11). Sin migraciones.
- [ ] Todo lo del Refugio va en el progreso del jugador, dentro de su perfil (regla 13).
- [ ] La simulación (`npm run sim`) da lo mismo que antes: el Refugio no cambia la dificultad.
- [ ] Sonidos con alternativas (regla 10): llegar supervivientes, mover a uno, recoger el cesto y ampliar.
- [ ] Textos en español e inglés (regla 6), con "supervivientes" (*survivors*).
- [ ] El Refugio cabe en 1600 × 900, 812 × 375 y 568 × 320.
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: da al jugador algo nuevo que hacer, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Llegan más supervivientes de los que caben** (desde T-076): los que no caben esperan "de camino" y entran al ampliar el sitio.
- **Quitar un puesto no existe:** los puestos y el sitio solo crecen.
- **Abandonar una partida sin acabarla:** no produce nada, como no cobra semillas.
- **Perder en la ronda 1:** 0 rondas superadas, el cesto no suma.
- **Saldo de semillas al máximo** (`SEEDS.maxBalance`): recoger no se pasa del tope; lo que no cabe se queda en el cesto.
- **Dos pestañas abiertas:** recoger lee el progreso guardado justo antes, como las compras del Laboratorio.
- **Tono:** los supervivientes tienen humor y oficio; no se cuenta qué les pasó.
- **Riesgo de que se quede en poco:** con el juego de hoy, esta task sola da 3 supervivientes y un oficio. Lo que le da vida es T-076.

## 7. Objetivo final con ejemplos

- **Primera victoria contra Melissa:** victoria, viñetas ("Vaya. Vais en serio."), "¡Refugio abierto!" y el aviso de beta.
- **En el Refugio:** "3 de 3 supervivientes". Dos van al semillero, que tiene 2 puestos, y uno descansa.
- **Se gana un brote de 8 rondas con 2 en el semillero:** 7 rondas superadas, 42 semillas al cesto.
- **Se monta el tercer puesto del semillero (10 engranajes)** y se pone al que descansaba: la siguiente partida igual da 63.
- **Cesto con 190 y una partida que daría 42:** se queda en 200.
- **Error a evitar:** mover a todos al semillero con una partida a medias y que esa partida ya produzca con el reparto nuevo.

## 8. Cómo probarlo (QA)

1. Con un perfil nuevo en desarrollo, vencer a Melissa (`?brote=6`): viñetas, Refugio abierto y aviso de beta.
2. En el Invernadero, abrir el Refugio: 3 supervivientes, 2 en el semillero.
3. Jugar un brote y acabarlo: mirar lo que fue al cesto y recogerlo.
4. Ampliar el sitio y montar un puesto.
5. Cambiar el reparto con una partida a medias, reanudarla y acabarla: produce con el reparto antiguo.
6. Ver el Refugio en el móvil pequeño (568 × 320).
