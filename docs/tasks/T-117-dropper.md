# [Enemigos] Dropper: la primera tropa que vuela

- **Estado:** Pendiente
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-116
- **Bloquea a:** T-118, T-119, T-120, T-121 y T-126
- **Origen:** SL-01 (Carmine, 23 dic 2026); diseño en `docs/specs/19-piezas-del-aire.md`

## 1. Contexto

Hasta hoy todo lo que ataca camina. Dropper cruza el jardín por arriba, suelta tres cargas sobre lo que dispara y se va. No quiere cruzar: quiere romper plantas.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- "En el aire" significa a mitad de un salto: `isAirborne` (`src/game/core/combat.ts:386`). Lo que está fuera de alcance pasa por `isOutOfReach` (`combat.ts:399`), y lo miran las semillas, los virotes, las vainas, las minas, la granada, la rueda y los abrojos.
- Las tropas están en `ENEMIES` (`src/game/config/balance/enemies.ts`), y el tipo, `EnemyKind`, sale de ahí (`enemyStats.ts:12`).
- Todo enemigo vivo cuenta para acabar la ronda, y el que sale por la izquierda quita una vida.
- Una tropa que no sale en ningún guion va en "Sin brote" en el catálogo (`waitingTroops`, `src/dev/catalog/roster.ts:126`).
- Un ataque que cae en una casilla con aviso ya existe: la gota de Chernobyl (`spitTarget` y `meltCell`, `src/game/core/smelter.ts:232` y `245`).

## 2. Objetivos

- **Que se entienda que vuela** al primer vistazo: altura, sombra en el suelo y las semillas pasando por debajo.
- **Que no cruce nunca** ni alargue la ronda.
- **Que la carga se vea venir.**

## 3. Alcance

**Incluye:** la regla de volar, separada de la de saltar; Dropper con su vuelo, sus cargas y su marcha; tres propuestas de aspecto; su ficha, sus sonidos y su sitio en el catálogo; el bot que la cuenta.

**No incluye:** lo que la derriba (T-118, T-120 y T-126); el paraguas (T-119); meterla en un brote (T-121).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| DR-01 | Cómo ataca | **Cerrada (23 dic 2026, SL-01):** suelta 3 cargas y se va. Irse no quita vidas ni da monedas | Cerrada | **Carmine (23 dic 2026)** |
| DR-02 | ¿Cómo se llama? | a) *Dropper*, "la que suelta", en los dos idiomas. b) *Flapper* | a): dice lo que hace, como Capper o Spotter | Carmine |
| DR-03 | Aspecto. Es un bicho de la ciudad con algo de la calle | a) Una polilla que carga macetas de balcón. b) Una libélula con un saco de tuercas. c) Un abejorro con un cono de obra | a): a las polillas las atrae la luz, y ya hay una farola (Spotter). Y tira macetas sobre plantas | Carmine |
| DR-04 | Sus números | 150 de vida y 9 por carga en el nivel 1, 0,7 casillas por segundo, 1,2 s de caída, 25 monedas al derribarla | Así, PROVISIONAL | Carmine |

## 5. Criterios de aceptación

### Volar

- [ ] No le dan las semillas, los virotes, la quemadura, el hielo, las minas, la granada, la rueda ni los abrojos. Las disparadoras no le apuntan. El Tirachinas, hasta T-126, tampoco.
- [ ] No la para nada: ni muros, ni puertas, ni el muro de hielo.
- [ ] No se pone a cubierto detrás de un Brick ni da cobertura.
- [ ] Un salto (Creeper, Brain, Skipper, Melissa) sigue siendo lo que era: son dos reglas distintas, con dos nombres.

### Soltar e irse

- [ ] Recorre su carril de derecha a izquierda. Al pasar sobre algo que dispara, suelta una carga en esa casilla. Como mucho 3 en total, y una por casilla.
- [ ] La carga tarda 1,2 s en caer. Durante ese tiempo se ve su sombra en la casilla.
- [ ] Cae en la casilla. Si ahí ya no hay nada, falla. Si hay otra cosa sembrada, le da a esa.
- [ ] El daño crece con su nivel, como el de las demás. Una disparadora de 3 cañones con la vida llena aguanta una carga de nivel 13 (975 de 1406).
- [ ] Soltada la tercera, o al llegar al final, se va por arriba. No quita vidas, no da monedas y deja de contar para la ronda.
- [ ] En un carril sin nada que dispare, pasa de largo.

### Se ve, se oye y se cuenta

- [ ] Vuela por encima de las plantas, con su sombra en el suelo del carril. Se distingue de una que salta.
- [ ] Sonidos con dos alternativas (regla 10): el aleteo, soltar y el golpe.
- [ ] Su ficha dice que solo la alcanza lo que tira hacia arriba. Mientras no exista, dice que nada la alcanza.
- [ ] Sale en el catálogo, en "Sin brote", con las tres propuestas de aspecto en `/proposals/`.
- [ ] Con "reducir movimiento", no aletea ni se balancea.

### Calidad

- [ ] La regla, en su propio archivo de `core`, pura y con test.
- [ ] Números en `balance`, PROVISIONAL (regla 2). Textos en español e inglés (regla 6).
- [ ] Las cargas en vuelo se guardan con la partida: sube `SAVE_VERSION` (regla 8).
- [ ] `mecanicas/enemigos.md` al día.
- [ ] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [ ] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **La ronda que no acaba.** Es el fallo que mató la primera idea: si queda una Dropper arriba y nada la derriba, tiene que irse sola.
- **Dos cargas a la vez en la misma casilla,** de dos Dropper: caen las dos.
- **Se recoloca la planta con la sombra encima:** la carga falla.
- **El tope de 60 enemigos** la cuenta como a una más.
- **La sobrecarga del brote 4 y del 8** cuenta los enemigos del césped: ella no pisa el césped y no cuenta.
- **El daño de la carga decide si la antiaérea hace falta.** Con 6 en vez de 9, el brote 12 se gana sin ella 53 veces de 60. Si se toca, se repite esa prueba (spec 18).
- **No parecerse a un zombi con globo.** Es un bicho, y no se le pincha nada.

## 7. Objetivo final con ejemplos

- **Una Dropper de nivel 10 por un carril con 3 disparadoras:** una carga en cada una, 329 de daño, y se va. Cada una de un cañón (469 de vida) sigue en pie.
- **Un carril con una sola disparadora:** una carga y se va por la izquierda sin quitar vidas.
- **Error a evitar:** una Dropper cruza la línea y se pierde un corazón.

## 8. Cómo probarlo (QA)

1. En una partida de desarrollo, sacar una Dropper por un carril con tres disparadoras y otra por uno vacío.
2. Tirarle una granada y comprobar que no le hace nada.
3. Recolocar una planta con la sombra encima.
4. Guardar y reanudar con una carga en el aire.
5. Repetir en 568 × 320.
