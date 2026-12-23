# [Jefe] Code Red, la Marea Roja: pleamar y bajamar

- **Estado:** Completada (23 dic 2026, 0.32.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-087 y T-088
- **Bloquea a:** T-092 (el brote 9)
- **Origen:** conversación de diseño del 22 dic 2026; diseño en `docs/specs/12-brote-8-code-red.md` ("El jefe")

## 1. Contexto

El jefe del brote 8. Carmine decidió que se asome a la derecha desde la ronda 4 acelerando a sus tropas y que en las dos últimas las acelere más. El 22 dic 2026 aprobó también cómo pelea: pleamar y bajamar, y que en la bajamar el hielo vuelva a frenar (CE-03).

El original vivía por calendario: unos días se propagaba, otros atacaba y otros dormía. De ahí sale la marea que sube y baja.

La simulación del borrador (spec 12) dice que, con nivel base 5 o más, las tropas solas no le ganan al jugador. La dificultad del brote la pone este combate.

Hoy (comprobado el 22 dic 2026, en 0.31.9):

- Los jefes van en `BossKind` (`src/game/core/combat.ts`), con sus números en `ENEMIES` y en `src/game/config/balance/bosses.ts`. Los de los brotes 5 a 7 tienen sus reglas en archivos propios (`statue.ts`, `melissaFight.ts`, `smelter.ts`).
- El que saca tropas sin parar mientras vive es Morris (`Brood` en `rounds.ts`, `MORRIS.brood`): un gusano cada poco, por turnos.
- El acelerado de una tropa se fija al nacer (`Enemy.haste`) y no cambia después. Lo que sí sube y baja en vivo es la sobrecarga, que multiplica al avanzar (`overloadHaste`, `combat.ts:578`): es el patrón para que la bajamar quite la aceleración.
- `release` le da a todo lo que sale la velocidad de la ronda si su grupo no dice otra. La ronda 8 va a +45 %: el grupo del jefe tiene que decir la suya.
- Vida de referencia: Morris, 18.000; Chernobyl, 14.000. Velocidad: Michelangelo despierto, 0,06 casillas/s; Chernobyl, 0,05.
- **Un prototipo del combate (23 dic 2026)** dice que los 20.000 de vida de la primera propuesta son pocos: caía en 60 s con nivel base 5 y en 23 s con el 8. Con 45.000 dura 103 y 43 s. La vida sola no lo hace más difícil: lo que cambia quién gana son las **oleadas de acorazados**. Una de cada tres cada 3,5 s, gana siempre con nivel base 5; una de cada dos cada 3 s, no gana nunca.
- Un jefe nuevo pide su entrada en `BOSS_NUMBERS` y `ENRAGES` del catálogo (regla 16).

## 2. Objetivos

- **Un combate de ritmo:** aguantar cuando sube, pegar cuando baja.
- **Que el hielo tenga su momento:** en la bajamar vuelve a frenar.
- **Que se lea de un vistazo** si la marea está subiendo o bajando y cuánto falta.
- **Que se distinga de Morris,** el otro jefe que llena el césped.

## 3. Alcance

**Incluye:** sus reglas en `core` con test (el ciclo, las oleadas, la inmunidad y la aceleración que se apagan, enfurecerse); sus números; el guion definitivo de la ronda 8; tres propuestas de aspecto; su barra con la marea; su ficha y sus frases; cómo se le ve asomado en las rondas 4 a 7; sonidos; el catálogo; el bot y la simulación; el brote abierto en la ruta; las docs.

**No incluye:** viñetas al vencerlo; los comentarios de T-090; el brote 9; otro escenario.

## 4. Decisiones pendientes

Cerrado por Carmine el 22 dic 2026: se asoma en la ronda 4; acelera a sus tropas; un 50 % más en la 7 y la 8 (cifra exacta en CR-02, T-087); pelea en la última ronda.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| CE-01 | Qué no se cuenta | **Cerrada:** ni latas ni marca, ni el mensaje, ni el país, ni la víctima | Aceptarla | **Carmine (23 dic 2026)** |
| CE-02 | Su nombre | **Cerrada:** a) "Code Red, la Marea Roja" (*Code Red, the Red Tide*) | a), el de la lista | **Carmine (23 dic 2026)** |
| CE-03 | Cómo pelea | **Cerrada (22 dic 2026):** a) pleamar y bajamar, como en la spec 12. En la bajamar nadie es inmune y el hielo frena | Cerrada | **Carmine (22 dic 2026)** |
| CE-04 | El ciclo | Pleamar, 16 s: anda y saca una oleada de cinco tropas de nivel 5 cada 3,5 s; dos de gusanos y una de acorazados. Bajamar, 6 s: se duerme; nadie es inmune ni va acelerado. Empieza en pleamar | **Cerrada:** así, PROVISIONAL. Si no cumple el objetivo, se ajustan solo las oleadas; en calma no hizo falta | **Carmine (23 dic 2026)** |
| CE-05 | Sus números | 45.000 de vida (49.500 con la fuerza de todos), 0,07 casillas/s, muerde como un acorazado de nivel 5 | **Cerrada:** así, PROVISIONAL (antes, 20.000), sin tocarlos al ajustar | **Carmine (23 dic 2026)** |
| CE-06 | Enfurecido, por debajo de la mitad de la vida | Pleamar de 20 s, una oleada cada 2,5 s y bajamar de 5 s | **Cerrada:** así, con las oleadas ajustadas en la simulación: cada 2,25 s, tres de cada cuatro de acorazados | **Carmine (23 dic 2026)** |
| CE-07 | Aspecto | Tres propuestas en `/proposals/jefes.html`: a) un gusano enorme que asoma de una ola granate, con cresta de espuma; b) un gusano faro, con una luz que gira y se apaga en la bajamar; c) un gusano caracola que se mete dentro para dormir | **Cerrada:** a), la ola, confirmada al ver las tres en la galería. Ninguna en rojo puro: es el color del quemado y de lo fundido por Chernobyl | **Carmine (23 dic 2026)** |
| Ronda 8 | Qué sale además del jefe | **Cerrada:** él entra a los 16 s y desde entonces lo saca todo él; en la bajamar no sale nadie | Así | **Carmine (23 dic 2026)** |

## 5. Criterios de aceptación

### Asomado, rondas 4 a 7

- [x] Se le ve a la derecha desde la preparación de la ronda 4. En las rondas 7 y 8 se le nota más cerca de salir: más arriba o más agitado.
- [x] No recibe daño ni cuenta para la barra de sobrecarga.

### La pelea

- [x] En la ronda 8 entra por la derecha tras su escolta (cinco acorazados de nivel 5 y dos Bricks), con su propia velocidad, sin el +45 % de la ronda.
- [x] En pleamar anda, muerde lo que lo para y saca sus oleadas (CE-04). En bajamar se queda quieto y no saca ni muerde nada.
- [x] En bajamar ninguna tropa es inmune ni va acelerada por la ronda; al volver la pleamar, lo recuperan. Lo que ya iba frenado sigue frenado hasta que se le pase.
- [x] La sobrecarga sigue su regla: no la apaga la bajamar. El jefe ni cuenta ni acelera (MR-05).
- [x] Él también es inmune en pleamar y se le puede frenar en bajamar.
- [x] Por debajo de la mitad de la vida cambia el ciclo (CE-06), y se nota.
- [x] Si cruza el jardín, se pierde. Al vencerlo caen todos con él y se gana el brote.

### Se ve, se oye y se cuenta

- [x] Su barra enseña la marea y cuánto falta para que cambie, sin leer números. Se distingue de la barra de sobrecarga.
- [x] Un segundo antes de cada cambio hay un aviso que se ve y se oye.
- [x] Al bajar, a las tropas se les va el color de la marea; al subir, les vuelve. Se nota también en gráficos Bajo.
- [x] Frases: al entrar, "Sube la marea."; en pleamar, "¡Todos a la vez!"; al dormirse, "Solo... un momento..."; enfurecido, "¡Código rojo!"; al caer, "Se retira... la marea..."
- [x] Su ficha cuenta el ciclo, que en bajamar el hielo frena y cómo se le responde.
- [x] Sonidos nuevos con alternativas (regla 10): subir, bajar, oleada, enfurecerse y caer.

### Calidad

- [x] Reglas en archivos nuevos de `core`, puras y con test; números en `balance`, PROVISIONAL.
- [x] Sube `SAVE_VERSION`: la marea va en la partida (regla 8).
- [x] El brote 8 se abre en la ruta al vencer a Chernobyl y el aviso de beta pasa a salir tras vencerlo a él.
- [x] Catálogo: `BOSS_NUMBERS` y `ENRAGES`.
- [x] Simulación con nivel base 4, 5, 6 y 8, con y sin ballestas, y con un bot que guarda una mina de hielo para la bajamar. Objetivo: con nivel base 5, entre 4 y 7 de 10. Si se sale, se avisa a Carmine antes de tocar los niveles.
- [x] Textos en español e inglés (regla 6).
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12: un brote y su jefe, versión menor) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Una mina de hielo que estalla justo al subir la marea:** cuenta el momento del estallido. Si aún era bajamar, frena sus 4 s enteros aunque la marea suba.
- **Muros y muro de hielo:** lo paran como a cualquiera. En bajamar no los muerde.
- **El tope de 60 enemigos** (`CROWD.max`): las oleadas que no caben esperan fuera. Que no salgan todas juntas en la bajamar.
- **Partida guardada en mitad de la bajamar:** al cargar sigue donde estaba.
- **Riesgo de pelea eterna:** si duerme mucho y el jugador no aprovecha, se alarga. Tope buscado, 3 minutos de media.
- **Riesgo de que la bajamar sea "el rato en que gano":** si con nivel base 8 muere en la primera, se acorta. No se le sube la vida sin límite.

## 7. Objetivo final con ejemplos

- **Pleamar:** en 16 s salen cuatro oleadas de cinco, una de ellas de acorazados. La barra de sobrecarga se llena y van a 1,81 veces su paso.
- **Bajamar:** se duerme, a las tropas se les va el granate. Una mina de hielo guardada estalla entre ocho gusanos y los frena un 70 % durante 4 s: caen antes de que suba otra vez.
- **Por debajo de la mitad:** "¡Código rojo!" y la siguiente pleamar dura 20 s.
- **Error a evitar:** que el jefe salga a 0,10 casillas/s porque ha heredado la aceleración de la ronda.

## 8. Cómo probarlo (QA)

1. `?brote=8&nivelbase=6` y verlo asomado desde la ronda 4.
2. Llegar a la 8 y contar un ciclo entero.
3. Echar hielo en pleamar (nada) y en bajamar (frena).
4. Bajarle de la mitad de la vida.
5. Guardar y cargar en bajamar.
6. Dejar que cruce: se pierde.
7. Abrir `/catalog/jefes.html` y `/proposals/jefes.html`.

## 9. Cómo quedó (23 dic 2026)

- **Reglas:** `src/game/core/tide.ts` (el reloj y lo que cambia con él) y `RoundState.tide`; `SAVE_VERSION` 34. La ronda 8 dejó de llevar `bossPreparing`: con ella, Code Red seguía asomado mientras peleaba.
- **Simulación** en `docs/specs/12-brote-8-code-red.md`: con nivel base 5 y sin ballestas, el bot gana 13 de 20 (38 de otras 60). Se ajustaron solo las oleadas de enfurecido.
- **Pendiente de Carmine:**
  - Los siete sonidos: de momento, los recomendados. Cuando pueda oírlos, `/tests/sonidos.html`.
- **Decidido por Carmine el 23 dic 2026, al verlo:** se queda la ola (CE-07), y las ballestas están bien como están. Con lo que espera de un jugador aquí (nivel base 5 y 2 o 3 mejoras del virote), el bot gana 14 y 20 de 20.
- **Nivel recomendado en la ruta (CR-05):** descartado por Carmine (23 dic 2026): al jugador no se le dice nada "recomendado". El nivel base 5 es la referencia interna de las simulaciones: con el 4 no se llega al jefe y con el 6 se gana siempre.
- **Sin probar:** en un móvil de verdad y con GPU.
