# [Jefe] Melissa, la Mensajera: escudo, vuelos al azar y envío masivo con corneta

- **Estado:** Pendiente
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-063 (el brote 6 en preparación) y T-064 (la ballesta, para medir el brote con ella)
- **Bloquea a:** ninguna
- **Origen:** petición de Carmine del 13 dic 2026; diseño en `docs/specs/09-brote-6-melissa.md` ("El jefe")

## 1. Contexto

El jefe del brote 6 es Melissa, la sexta de la ruta (el orden de la lista es el de los brotes, `docs/specs/03-ruta-de-brotes.md`). Carmine la quiere parecida a Michelangelo pero con un escudo en vez de estatua: sale de una vez en el tablero, ya colocada, y se va acercando por sitios al azar. Si se le baja toda la vida, se acaba la ronda, como con Michelangelo desde T-061. Y cada ronda empieza con un envío de tropas al 50 % de velocidad por todos los carriles, de la tropa más básica en las primeras rondas a los tanques de nivel 10 en la final, anunciado con una trompeta de un segundo y medio.

Hoy (comprobado el 13 dic 2026, en 0.18.5):

- Las reglas de ronda de la estatua viven en `src/game/core/statue.ts`: `sleepsOnBoard` (línea 17, hoy solo Michelangelo), `jumpLanes` (línea 60, el carril de al lado), `chooseLanding` (línea 69, la casilla que se marca en la preparación) y `landStatue` (línea 94, que aplasta lo que hay). Lo que pasa al vaciarla, en `src/game/core/statueTopple.ts`: `refilledMaxHp` (línea 18), `toppleEndsRound` (23), `toppleReward` (38) y `cutRound` (47).
- Sus números, en `MICHELANGELO` (`src/game/config/balance/bosses.ts:55`): aparece en la columna 8, 4000 de vida dormida, +8 % por disparadora al vaciarse, 25 monedas en la ronda final y +30 % al tumbarla. La regla de las tres columnas libres es `BOSS_FREE_COLUMNS` (línea 80), con un test que recorre los saltos de todo jefe que duerme en el tablero.
- Despierto, Michelangelo es `ENEMIES.michelangelo` (`src/game/config/balance/enemies.ts:296`): 10.800 de vida, 0,06 casillas/s.
- Un grupo del guion puede salir por los cinco carriles (`ALL_LANES`), con nivel fijo (`level`), su propio paso (`haste`) y un grito del jefe (`shout`; `BossShout`, `src/game/core/rounds.ts:59`, hoy solo `'escort'`) (`RoundGroup` en `rounds.ts`).
- `combat.ts` está en su tope de tamaño (1632 líneas, `SIZE_LIMITS`): lo nuevo va en archivos propios.
- Los efectos de sonido son `SfxId` y `SFX` (`src/game/config/audio.ts:175`), con su fuente en `scripts/audio/manifest.ts` y la galería `/tests/sonidos.html`.
- Un jefe nuevo necesita su entrada en `BOSS_NUMBERS` y `ENRAGES` del catálogo (`src/dev/catalog/bosses.tsx`; si falta, no compila; regla 16).

## 2. Objetivos

- **Melissa, la Mensajera:** una abeja cartera tras su escudo, que aparece en la ronda 1 y se acerca ronda a ronda posándose a otro carril al azar.
- **Tumbarla acaba la ronda,** con la regla de T-061 tal cual.
- **El envío masivo:** cada ataque empieza con la corneta y una tropa por carril, despacio, que va de Copycat a Copycat acorazado de nivel 10.
- **Una pelea final propia** (ML-10), que no sea Michelangelo con otro dibujo.
- **Sin duplicar código:** lo de la estatua se generaliza para los jefes que esperan en el tablero.

## 3. Alcance

**Incluye:** las reglas en `core` con test, generalizando `statue.ts` y `statueTopple.ts`; sus números en `balance`; el guion definitivo de las 9 rondas con el envío masivo; su aspecto (tres propuestas), su barra, su ficha y sus bocadillos; sus sonidos, con la corneta; lo que cuenta Boxer de la de verdad y los comentarios del brote; el catálogo; el bot y la simulación; el brote abierto en la ruta; `mecanicas/jefes.md`, `03-ruta-de-brotes.md` y `09-brote-6-melissa.md` al día.

**No incluye:** la ballesta (T-064), Ada (T-062), viñetas al vencerla (si después del brote 6 sigue la beta, sale el aviso de beta como siempre).

## 4. Decisiones pendientes

Cerrado por Carmine el 13 dic 2026: parecida a Michelangelo pero con escudo; aparece de una vez en el tablero y se acerca por sitios al azar; vaciarle la vida acaba la ronda; cada ronda empieza con un envío al 50 % por los cinco carriles, de lo más básico a los tanques de nivel 10 en la final; la corneta dura un segundo y medio. El mismo día cerró ML-01 a ML-14 con la recomendación y pidió 9 rondas (ML-15), lo que obliga a ajustar ML-03 y ML-09. Queda abierta ML-16, que sale de las 9 rondas.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| ML-01 | Aspecto | **Cerrada (13 dic 2026):** tres propuestas en `/proposals/jefes.html` (a, abeja cartera con saca y el escudo como un sobre gigante con lacre; b, escudo de panal; c, escudo-buzón), las tres con corneta de posta y sin logotipos de correos reales ni de programas. La a) va en el juego hasta que Carmine elija al verlas | Cerrada | **Carmine (13 dic 2026)** |
| ML-02 | ¿Dónde aparece? | **Cerrada (13 dic 2026):** en la columna más alejada (la 9 contando desde la salida) y en un carril al azar, al empezar el ataque de la ronda 1 | Cerrada | **Carmine (13 dic 2026)** |
| ML-03 | ¿Cómo se acerca? | **Cerrada (13 dic 2026), ajustada a las 9 rondas:** en cada cambio de ronda vuela a cualquier otro carril, al azar, y una columna más cerca de la salida cada dos rondas (en las rondas 3, 5, 7 y 9). Así empieza la ronda 9 en la columna 5, con cuatro libres. Avanzando una columna por ronda, con 9 rondas llegaría a la salida | Cerrada | **Carmine (13 dic 2026)** |
| ML-04 | ¿Aplasta al posarse? | **Cerrada (13 dic 2026):** se posa en una casilla libre de la columna, al azar; si la columna está llena, aplasta lo de la casilla elegida | Cerrada | **Carmine (13 dic 2026)** |
| ML-05 | Su escudo antes de la pelea | **Cerrada (13 dic 2026):** 5000 de vida (5500 con la fuerza de todos). Al vaciarse vuelve lleno y crece con las piezas que disparan (cuánto, ML-16). Vaciarlo en el ataque de una ronda que no es la final la tumba (T-061: caen las tropas con su moneda y lo que faltaba se paga con un 30 % más); en la final y en la preparación, suelta 25. PROVISIONAL | Cerrada | **Carmine (13 dic 2026)** |
| ML-06 | ¿Tapa su carril? | **Cerrada (13 dic 2026):** sí: las balas chocan con el escudo; el virote lo atraviesa (T-064) | Cerrada | **Carmine (13 dic 2026)** |
| ML-07 | ¿La detectan las minas? | **Cerrada (13 dic 2026):** no mientras está tras el escudo (como la estatua, MI-13); en la pelea, sí | Cerrada | **Carmine (13 dic 2026)** |
| ML-08 | El envío masivo: cuándo y por dónde | **Cerrada (13 dic 2026):** al empezar cada ataque, tras posarse, toca la corneta 1,5 s y, al acabar, sale una tropa por cada carril por los agujeros de la derecha, al 50 % de su velocidad. En el guion es un grupo más (`lanes: ALL`, `haste: 0.5`, nivel fijo y un grito nuevo) | Cerrada | **Carmine (13 dic 2026)** |
| ML-09 | ¿Qué tropas manda y de qué nivel? | **Cerrada (13 dic 2026), ajustada a las 9 rondas:** rondas 1 y 2, Copycat de nivel 6; 3 y 4, Copycat de nivel 7; 5 y 6, Copycat escupidor de nivel 8; 7 y 8, Copycat escupidor de nivel 9; 9, Copycat acorazado de nivel 10 | Cerrada | **Carmine (13 dic 2026)** |
| ML-10 | La pelea final | **Cerrada (13 dic 2026): b), a saltos.** Tras su escolta suelta el escudo y cada 12 s vuela una columna más cerca, a otro carril al azar y a una casilla libre, con su sombra marcada 2 s antes; entre saltos se le dispara; si salta desde la columna de la salida, se pierde. Vida de partida: 8000 (8800 con la fuerza), unos 60 s para tumbarla. Se descartaron el vuelo recto y el escudo delante | Cerrada | **Carmine (13 dic 2026)** |
| ML-11 | Escolta de la ronda final | **Cerrada (13 dic 2026):** dos Minstrel de nivel 10 justo antes de despegar, y refuerzos mientras vive | Cerrada | **Carmine (13 dic 2026)** |
| ML-12 | Sus frases | **Cerrada (13 dic 2026):** al posarse, "Aquí tienes el documento que pediste. ¡No se lo enseñes a nadie!"; al mandar, "¡Correo para todos!"; al tumbarla, "¿Rebotado? Lo reenvío en la siguiente."; al despegar, "¡Entrega urgente!" | Cerrada | **Carmine (13 dic 2026)** |
| ML-13 | La corneta y los demás sonidos | **Cerrada (13 dic 2026) en el método:** la corneta (1,5 s) con tres alternativas (metal sintetizado, chiptune de cuatro notas y una grabación CC0 anotada en el manifiesto y en `LICENCIAS.md`), más posarse, el escudo que se vacía, despegar y su voz. Carmine elige de oído en `/tests/sonidos.html`. Ninguna imita el aviso de correo de un programa conocido | Cerrada | **Carmine (13 dic 2026)** |
| ML-14 | Comentarios y lo que cuenta Boxer | **Cerrada (13 dic 2026):** ronda 2, Ada: "Las balas chocan con su escudo. Mis virotes, no."; ronda 3, Patty: "Me gusta tenerla cerca. Aunque sea un poco mandona."; ronda 8, Boxer (`story.lore.melissa`): "¡Ojo, que viene Melissa! En 1999 llegaba en un correo y, al abrirlo, se reenviaba sola a cincuenta contactos." | Cerrada | **Carmine (13 dic 2026)** |
| ML-15 | ¿Cuántas rondas? | **Cerrada (13 dic 2026):** 9. Se prepara en la 8 (Boxer cuenta quién fue) y pelea en la 9 | Cerrada | **Carmine (13 dic 2026)** |
| ML-16 | ¿Cuánto puede crecer el escudo? | a) Crece sobre su vida de partida, no sobre la que tenía (5500 más un 8 % de 5500 por pieza), y nunca pasa de 3 veces la de partida (16.500); b) como la estatua: un 8 % por pieza sobre lo que ya tenía, sin tope | a): con 9 rondas se puede tumbar hasta 8 veces, y con la regla de la estatua diez piezas lo multiplicarían por 1,8 en cada vaciado, más de cien veces al final. El tope no cambia nada en el brote 5 | Carmine |

## 5. Criterios de aceptación

### Tras el escudo (rondas 1 a 8)

- [ ] Aparece al empezar el ataque de la ronda 1 donde diga ML-02, con su casilla marcada ya en la preparación (su sombra en el suelo).
- [ ] En cada cambio de ronda se marca la casilla siguiente (ML-03, ML-04) y, al empezar el ataque, vuela ahí: otro carril cada ronda y una columna más cerca en las rondas 3, 5, 7 y 9. Nunca repite carril.
- [ ] Al posarse sigue ML-04: casilla libre si la hay; si no, aplasta lo de la elegida, sin devolver nada.
- [ ] Su escudo (ML-05) lo bajan las balas, los virotes, la quemadura, la granada y las explosiones de mina; al vaciarse vuelve lleno con su crecimiento (ML-16).
- [ ] Vaciarlo en el ataque de las rondas 1 a 8 acaba la ronda con el premio de T-061 ("¡Premio por rapidez!"); en la preparación y en la ronda 9, suelta 25.
- [ ] Tapa su carril (ML-06): las balas chocan; el virote de la ballesta da al escudo y sigue a los de detrás.
- [ ] Ocupa su casilla: no se siembra, no se monta ni se recoloca ahí. Las tropas pasan sin pararse. Las minas no la detectan (ML-07).
- [ ] No cuenta para acabar la ronda.

### El envío masivo

- [ ] Al empezar cada ataque, tras posarse, toca la corneta 1,5 s (la animación y el sonido empiezan juntos) y grita "¡Correo para todos!".
- [ ] Al acabar el toque sale una tropa por cada carril, las cinco a la vez, al 50 % de su velocidad, con la tropa y el nivel de ML-09.
- [ ] Sus copias (las de los Copycat) heredan lo lento.
- [ ] Una ronda tumbada no deja el envío a medias: si la corneta ya sonó, las tropas caen con las demás.

### La pelea final (ML-10: a saltos)

- [ ] En la ronda 9, tras su escolta (ML-11), deja el escudo y pelea a saltos (ML-10), con su vida, su barra y su ficha de pelea.
- [ ] Cada salto marca su casilla 2 s antes; en el aire no le dan las balas ni las minas; si salta desde la columna de la salida, se pierde la partida.
- [ ] Al vencerla caen todos con ella y se gana el brote.

### Se ve, se oye y se cuenta

- [ ] Tres propuestas en `/proposals/jefes.html` (ML-01) y la elegida en el juego, animada: el escudo que encaja los golpes, la corneta que se levanta, el vuelo y la sombra. Respeta los niveles gráficos y la escala de arte.
- [ ] Su barra: "Escudo · se recupera" tras el escudo; su vida en la pelea. Su ficha cuenta el escudo, que tumbarla acaba la ronda, el envío masivo y cómo pelea.
- [ ] Sus frases (ML-12) en su bocadillo, en español e inglés.
- [ ] Sus sonidos (ML-13) con su regla en `cues.ts` y su test. A ×1,5 y ×2 la corneta suena entera aunque las tropas salgan antes.
- [ ] Lo que cuenta Boxer y los comentarios (ML-14).

### Calidad

- [ ] Lo de la estatua se generaliza (jefes que esperan en el tablero, con lo propio de cada uno en sus números), sin copiar `statue.ts` ni `statueTopple.ts`. El test de `BOSS_FREE_COLUMNS` recorre también a Melissa.
- [ ] Números en `balance` (un `MELISSA` en `bosses.ts` y su vida en `ENEMIES`), PROVISIONAL; el guion en un `melissaRounds.ts`.
- [ ] Si cambia la forma de `MatchState`, sube `SAVE_VERSION` (regla 8).
- [ ] El brote 6 se abre en la ruta al vencer a Michelangelo (`boss: 'melissa'`) y el aviso de beta pasa a salir tras vencerla.
- [ ] Catálogo: `BOSS_NUMBERS` y `ENRAGES` (regla 16).
- [ ] Simulación: el bot juega el brote 6 con y sin ballestas, con nivel base 1, 3 y 5; resultados anotados en `09-brote-6-melissa.md` ("Simulación (T-065)"), incluidas las partidas perdidas por mala suerte con los vuelos al azar. Con ese resultado, Carmine decide B6-05 (el tope de nivel de las plantas).
- [ ] `npm test` y `npm run build` pasan.
- [ ] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [ ] Versión subida (regla 12: un brote y su jefe es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Columna llena al posarse (ML-04 a):** aplasta lo de la casilla elegida. Si es la ballesta, también.
- **Tumbarla justo cuando suena la corneta:** la ronda se acaba; si las tropas del envío aún no salieron, cuentan como "lo que faltaba por salir" y se pagan con el 30 %.
- **Partida que empieza más tarde (desarrollo):** aparece donde le tocaría tras sus vuelos, como la estatua.
- **Envío masivo con el tablero lleno (`CROWD`, 60):** lo que no cabe espera fuera, como siempre, y sale despacio igual.
- **El azar injusto:** que se pose delante de la mejor defensa o que, en la pelea, salte dos veces a carriles sin nada. Lo compensan la sombra marcada, que nunca repite carril, recolocar y la ballesta. Si en la simulación más de 1 de cada 10 derrotas es por eso, se revisa (por ejemplo, saltar solo a carriles con algo sembrado).
- **La ronda 9 puede ser demasiado:** cinco acorazados de nivel 10 (2329 de vida y 291 de mordisco cada uno; los cinco, casi la vida de Michelangelo despierto) que tardan unos dos minutos en cruzar, más la escolta y la pelea. Si la simulación lo dice, el envío de la 9 baja a 3 carriles o al nivel 9 (se le pregunta a Carmine).
- **La corneta cansa:** suena una vez por ronda, nueve por brote. Si cansa, se baja de volumen o se acorta.
- **El escudo que crece sin freno:** ver ML-16. Un test comprueba que, tumbándola en las 8 primeras rondas con el tablero lleno, no pasa del tope.
- **A ×2:** las tropas salen a los 0,75 s reales; la corneta sigue sonando entera por encima. Aceptado.

## 7. Objetivo final con ejemplos

- **Ronda 1:** al empezar el ataque, Melissa aparece en la columna 9, carril 3. Toca la corneta 1,5 s y salen 5 Copycat de nivel 6, uno por carril, despacio. El jugador le vacía el escudo a los 40 s con dos ballestas detrás de un muro: la ronda se acaba, caen las tropas y sale «¡Premio por rapidez!» con lo que faltaba más un 30 %.
- **Ronda 2:** su sombra aparece en la columna 9, carril 0, en la preparación; al empezar el ataque vuela ahí (no aplasta: la casilla estaba libre).
- **Ronda 3:** su sombra, en la columna 8 y en otro carril.
- **Ronda 9:** salen 5 Copycat acorazados de nivel 10 al 50 %; a los ~50 s, dos Minstrel de nivel 10 y Melissa despega.
- **Error a evitar:** que la corneta suene después de que salgan las tropas, o que el envío salga por un solo carril.

## 8. Cómo probarlo (QA)

1. Jugar el brote 6 en desarrollo (`?brote=6`): ver aparecer a Melissa, la corneta y el envío en la ronda 1.
2. Vaciarle el escudo en la ronda 1 o 2: la ronda se acaba con el premio.
3. Mirar la sombra en cada preparación y comprobar que nunca repite carril y que se posa en casillas libres.
4. Llegar a la ronda 9 y ganar (o perder) la pelea final.
5. Repetir a ×2: la corneta suena entera.
6. Abrir `/catalog/jefes.html`, `/proposals/jefes.html` y `/tests/sonidos.html`.
