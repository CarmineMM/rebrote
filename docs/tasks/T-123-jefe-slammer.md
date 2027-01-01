# [Brote] El jefe del brote 12: Slammer, el picado

- **Estado:** Pendiente
- **Prioridad:** Alta
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-119 y T-121
- **Bloquea a:** T-124
- **Origen:** conversación de diseño del 28 dic 2026; diseño y simulación en `docs/specs/18-brote-12-slammer.md`

## 1. Contexto

Decidido por Carmine (28 dic 2026), la propuesta A: vuela y cada 8,5 s se lanza sobre una planta, primero las antiaéreas, casi sin avisar. Con un paraguas rebota y queda 5 s en el suelo. Sin él, la aplasta y deja una copia que también se lanza.

Hoy (comprobado el 28 dic 2026, en 0.44.0):

- Los jefes están en `BossKind` y `BOSS_KINDS` (`src/game/core/enemyStats.ts:18` y `20`). El catálogo pide su entrada en `BOSS_NUMBERS` y `ENRAGES` (`src/dev/catalog/bosses.tsx`, regla 16).
- La pelea de cada jefe va en su archivo y se guarda con la partida. El patrón más cercano es `src/game/core/roofFight.ts` (Blaster): tampoco baja al jardín, tiene turnos y refuerzos, y se pierde por las vidas. Su vista, `scenes/board/roofStage.ts`, dentro de `BossStages`.
- Volar y soltar es de T-117; el paraguas y sus golpes, de T-119.
- **El paraguas ya no cuenta golpes (T-119, 30 dic 2026):** tiene vida, y Slammer le quita 500 (PG-08). Con 3000 en el nivel 1 aguanta seis picados. Donde aquí se lee "un golpe", son esos 500. Al caer, llama a `shelter` (ADR-0035). Lo que le quitan sus copias está por decidir.
- **Lo que se lleva ya lo manda el brote (T-122, ADR-0036).** Hasta T-124 nadie apunta la retirada, así que desde la ruta siempre sale el primer intento, sin piezas: para probar la pelea, `?brote=12&intento=revancha`.
- **En cuanto un brote tiene jefe se abre en la ruta** (`isOutbreakReady`, `src/game/core/outbreaks.ts:157`). Al cerrar esta task se podría jugar sin su derrota obligada: no conviene llevar `develop` a `main` hasta T-125.

## 2. Objetivos

- **Que la pelea se decida antes de que se lance:** dónde están los paraguas.
- **Que tumbarlo sea el momento grande:** todo el jardín disparándole 5 segundos.
- **Que dé risa lo pequeño que es** y miedo lo rápido.

## 3. Alcance

**Incluye:** su pelea en `core` con test; las copias; los refuerzos; sus números; tres propuestas de aspecto; su barra, su ficha y sus frases; los sonidos; el catálogo; el bot y la simulación; las docs.

**No incluye:** la derrota obligada (T-124); la historia (T-125); el candado (T-122).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| SM-08 | Cómo pelea | **Cerrada (28 dic 2026):** la propuesta A, "El picado" | Cerrada | **Carmine (28 dic 2026)** |
| SM-11 | Aspecto. Es el jefe más pequeño del juego | a) Un gusano diminuto con gafas de aviador y dos alas de hojalata plegadas. b) Una avispa con un pararrayos por aguijón. c) Una pulga con un muelle y capa | a): sigue siendo un gusano, como lo fue, y las gafas dan la cara | Carmine |
| SM-12 | Sus números | 130.000 de vida (143.000 con la fuerza de todos). Picado cada 8,5 s con 0,7 s de sombra; 5 s en el suelo si rebota y 1 s si aplasta. Copias: hasta 4, con un 8 % de su vida. Enfurecido, a un tercio, cada 6,5 s. Un refuerzo cada 10 s y una Dropper cada 20 | Así, PROVISIONAL, con el nivel base 11 como referencia | Carmine |
| SM-13 | ¿Se lanza antes de su ronda, como Blaster? | a) No. b) Una vez en la 4 | a): ya lo conoce de la derrota obligada. En la ronda 4 solo se le ve pasar | Carmine |

## 5. Criterios de aceptación

### La pelea

- [ ] Entra en la ronda 5, a los 12 s, tras su escolta. No anda, no muerde y no cruza.
- [ ] Arriba solo le dan la antiaérea, la traca y, desde T-126, el Tirachinas. Su quemadura se para.
- [ ] Cada 8,5 s elige casilla: una antiaérea mientras haya alguna; si no, cualquier cosa que dispare. No repite casilla si hay otra.
- [ ] 0,7 s antes de caer sale su sombra, más oscura y pequeña que la de una carga.
- [ ] **Con paraguas:** rebota, el paraguas pierde un golpe y él queda 5 s en el suelo, delante de esa planta y en su carril. Ahí le da todo: semillas, virotes, vainas, minas, granada, rueda, abrojos y elementos.
- [ ] **Sin paraguas:** la planta se pierde, tenga la vida que tenga y aunque lleve escudo. Queda 1 s en el suelo y vuelve arriba.
- [ ] Si la casilla ya está vacía, falla: 1 s en el suelo y arriba. No deja copia.
- [ ] Con un tercio de la vida o menos se lanza cada 6,5 s sobre cualquier cosa que dispare.
- [ ] Sin nada que dispare en el jardín, da vueltas y espera.
- [ ] Al vencerlo caen todos, también las voladoras y las copias, y se gana el brote.

### Las copias

- [ ] Sale una cada vez que aplasta algo, hasta 4 a la vez.
- [ ] Se lanzan cada 8,5 s y quitan la mitad de la vida llena de la planta.
- [ ] Contra un paraguas se rompen, y el paraguas pierde un golpe. La antiaérea las derriba.

### Refuerzos

- [ ] Una tropa cada 10 s, por turnos entre los cinco carriles, de nivel 11 y 12: gusano, Copycat, acorazado y Skipper. Hasta el tope de 60.
- [ ] Una Dropper a los 6 s y después cada 20.
- [ ] Un Brick de nivel 13 a los 16 s de la ronda.

### Se ve, se oye y se cuenta

- [ ] Al lado de un Brick parece de juguete. Su barra de jefe es la de siempre.
- [ ] El picado se lee aunque dure 0,7 s: raya en el aire, sombra y golpe. Sin destellos.
- [ ] En el suelo se le nota el mareo, con lo que le queda para levantarse.
- [ ] Se ve distinto rebotar que aplastar, también en gris.
- [ ] Sus frases, en español neutro y sin jergas. Propuestas: al salir, "Lentos. Lentos. Lentos."; al aplastar, "Tarde."; al rebotar, "¿Y eso qué es?"; al caer, "Qué... rápido...".
- [ ] Su barra dice si está arriba o en el suelo.

### Calidad

- [ ] Su pelea, en un archivo propio de `core`. Números en `balance`, PROVISIONAL (regla 2).
- [ ] Se guarda a mitad de un picado, con copias y cargas en el aire; sube `SAVE_VERSION` (regla 8).
- [ ] `BOSS_NUMBERS`, `ENRAGES` y el catálogo al día (regla 16). `mecanicas/jefes.md`, también.
- [ ] Simulación con nivel base 9 a 13, 24 partidas o más. Referencia: con el 11, 9 de 10 o más, y un combate de 45 a 90 s; con el 10, de 7 a 9 de 10; con el 9, ninguna. La revancha entera, menos de 9 minutos.
- [ ] Se pasa también con un paraguas que protege y no lo tumba. Tiene que perder: si no, la jugada del brote no está haciendo nada.
- [ ] Sonidos con alternativas (regla 10). Textos en español e inglés (regla 6).
- [ ] `npm test` y `npm run build` pasan. Cabeceras y `npm run mapa` (regla 18).
- [ ] Versión subida (regla 12: un jefe nuevo es versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Dos picados a la vez en la misma casilla,** el suyo y el de una copia, con un golpe de sobra: el primero lo para; el segundo da.
- **Se recoloca la planta con su sombra encima:** falla. Es la forma cara de esquivar.
- **Una mina en la casilla donde cae rebotado** se arma. Es una buena jugada.
- **El muro de hielo** no lo empuja.
- **La traca en pleno picado** lo tumba 5 s (TK-02). Hoy `burnFirecrackers` (`core/firecracker.ts`, T-120) espanta a todo lo que `flies`: aquí hay que separar a Slammer, que cae, y a sus copias, que se rompen.
- **Todo cubierto:** rebota siempre y dura lo que tarde en caer. Cuesta 75 por paraguas y 5 golpes cada uno: no sale gratis.
- **Copias y furia apenas cambian quién gana.** Si en pantalla son ruido, son lo primero que se quita.

## 7. Objetivo final con ejemplos

- **Dos antiaéreas con paraguas:** se lanza sobre una, rebota y queda 5 s en ese carril, con tres disparadoras dándole. Se levanta y va a por la otra.
- **La misma sin paraguas:** se pierde la antiaérea, sale una copia y las Dropper pasan libres por tres carriles.
- **Error a evitar:** Slammer en el suelo y ninguna planta de ese carril disparándole porque el juego lo sigue contando como en el aire.

## 8. Cómo probarlo (QA)

1. Jugar `?brote=12&nivelbase=11` y dejar la primera antiaérea sin paraguas.
2. Cubrirlo todo en la preparación de la 5 y contar los rebotes.
3. Recolocar una planta con su sombra encima.
4. Salir al menú con él en el suelo y dos copias arriba, y reanudar.
5. Repetir en 568 × 320, en gris y con "reducir movimiento".
