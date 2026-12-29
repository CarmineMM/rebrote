# Brote 10: Sasser

Diseño del 23 dic 2026. Abre la tercera parte, "La ciudad": sitio nuevo, tropas nuevas y un jefe que reinicia la pelea. Lo construyen T-097 a T-102. Lo marcado "propuesta" está por aprobar; los números son un punto de partida.

**Estado:** completo desde la 0.34.2. T-099 (0.33.7) trajo sus 8 rondas, T-100 (0.33.10), los reinicios, T-101 (0.34.0), el jefe, con el que el brote se abre en la ruta al vencer a Nimda, y T-102 (0.34.2), la llegada a la ciudad.

## Idea

En cada reinicio hay una cuenta de ocho segundos. **Lo que cae mientras cuenta no cae del todo:** al llegar a cero se va la luz y se levanta donde cayó. Lo que cae fuera de la cuenta, cae para siempre.

El jugador lleva nueve brotes aprendiendo a disparar cuanto antes. Aquí hay ocho segundos en los que tumbar no sirve, y tiene que decidir qué hace con ellos.

## El original (2004)

Sasser entraba solo, sin que nadie abriera nada, y hacía fallar una pieza del sistema. El equipo avisaba de que se iba a apagar, contaba 60 segundos y se reiniciaba. Al volver a encender, otra vez. Quien se daba prisa podía pararlo escribiendo una orden antes de que acabara la cuenta (<https://en.wikipedia.org/wiki/Sasser_(computer_worm)>).

Las tres cosas están en el brote: la cuenta, volver a empezar y poder cancelarlo a tiempo.

**Qué no se cuenta (SS-01):** quién lo hizo, su país ni a quién afectó.

## Lo que trae

| Qué | Dónde |
|---|---|
| La ciudad: escenario, música y tramo de la ruta. Hecho (0.33.8) | T-097 |
| Las tropas de la ciudad, las de corta distancia y el Brick | T-098 |
| El reinicio. Hecho (0.33.10) | T-100 |
| Al vencerlo se destapa la ficha oscura de la mesa de investigación: el Tirachinas | Su propia spec, con el brote 11 |

Nada nuevo para sembrar en este brote. Con sitio, tropas y mecánica nuevos ya son bastantes cosas de golpe.

## El reinicio (T-100)

En el juego desde la 0.33.10, con RE-01 a RE-05 cerradas por Carmine el 23 dic 2026. Las reglas, en `mecanicas/brotes-y-rondas.md` ("El reinicio").

- **La cuenta** dura 8 s y se ve: Sasser asoma por la derecha con ocho luces en el lomo y se apaga una cada segundo.
- **Quien cae durante la cuenta** da sus monedas y deja su silueta en el suelo.
- **Al llegar a cero** se va la luz un segundo y las siluetas se levantan donde cayeron, con toda la vida.
- **Cada tropa se levanta una sola vez,** y la segunda vez no paga.
- **Lo demás no cambia.** Las que siguen de pie conservan sus heridas y su sitio. Lo sembrado, tampoco: las plantas no llevan chip.

**Lo que puede hacer el jugador:**

- Guardar la granada y los ingenios hasta que vuelva la luz: las siluetas se levantan juntas y a la vez.
- Sembrar una mina encima de una silueta.
- Frenar con hielo durante la cuenta en vez de rematar.
- Usar los ocho segundos para sembrar.

### Por qué así y no de otra forma

La primera idea era rebobinar: todas las tropas, vivas y caídas, volvían a donde estaban ocho segundos antes. Suena mejor y **no funciona**: a las vivas las aleja del jardín, y la simulación dice que el reinicio ayudaba al jugador.

| Prueba | Base 5 | Base 6 | Base 7 | Base 8 |
|---|---|---|---|---|
| Niveles hasta el 4, sin reinicio | 7 % | 79 % | 100 % | 100 % |
| Niveles hasta el 4, rebobinando a todas | 0 % | **93 %** | 100 % | 100 % |
| Niveles hasta el 3, sin reinicio | 93 % | 100 % | 100 % | 100 % |
| Niveles hasta el 3, se levantan con media vida | 96 % | 100 % | 100 % | 100 % |
| **Niveles hasta el 3, se levantan con toda la vida, una vez** | **46 %** | **92 %** | **100 %** | **100 %** |

- **Con media vida el reinicio no se nota.** Por eso toda.
- **"Una sola vez" no es un detalle.** Sin ese tope, un Brick delante del jefe se levantaba en cada cuenta y la pelea no acababa: con nivel base 8 se perdían 3 de 14 partidas, más que con el 7.

## Tropas y niveles

Las de T-091: la común, la acorazada, la que dispara de cerca y el Brick. La de larga distancia la estrena Blaster. Color de nacimiento, sin tinte (SS-05, cerrada). El brote lo presenta Ada (SS-04, cerrada).

El nivel 1 de estas vale lo que el 5 de las de antes. El Brick va cuatro niveles por encima (LC-03).

**Niveles (SS-03, cerrada por Carmine el 23 dic 2026).** Con el brote 9 en los niveles 5 a 9, si Sasser empezara y acabara en el 1 sería un paseo. Empieza en el 1, para conocerlas, y acaba en el 3, con la escolta en el 4.

**El nivel no se toca (0.44.6, Carmine, 29 dic 2026).** En 0.44.5 la mitad de las tropas subió un nivel desde la ronda 5, porque el brote se sentía fácil. Al jugarlo, lo fácil era el combate final, por falta de tropas: los niveles volvieron a los de siempre y lo que creció fueron los refuerzos ("Refuerzos sin parar", abajo).

| Nivel de la ciudad | Multiplica la vida vieja por | Se parece al nivel viejo |
|---|---|---|
| 1 | 5,3 | 5 |
| 2 | 8,8 | 6 a 7 |
| 3 | 13,3 | 7 a 8 |
| 4 | 18,6 | 8 a 9 |
| 5 | 28 | 9 a 10 |

## Rondas (SS-02, cerrada por Carmine el 23 dic 2026)

8 rondas y 700 monedas al empezar. Todo llega por la derecha.

| Ronda | Lo que enseña | Tropas | Nivel | Reinicios |
|---|---|---|---|---|
| 1 | La común, en fila | 17 | 1 | |
| 2 | La acorazada | 23 | 1 y 2 | |
| 3 | La que dispara | 27 | 1 y 2 | |
| 4 | Un Brick, y todas juntas | 34 | 2 | |
| 5 | **Sasser asoma.** El primer reinicio | 37 | 2 y 3 | 1, a los 35 s |
| 6 | Dos Bricks y dos reinicios | 40 | 2 y 3 | 2, a los 20 y a los 45 s |
| 7 | La oleada grande, con tres Bricks | 49 | 3 | 2, a los 20 y a los 45 s |
| 8 | Escolta, refuerzos y Sasser | 8 y los refuerzos | 3; acorazadas, 4 | Los suyos |

**Cuántas de cada (T-099, `sasserRounds.ts`):**

| Ronda | Capper | Lid | Sprayer | Brick |
|---|---|---|---|---|
| 1 | 17 | | | |
| 2 | 17 | 6 | | |
| 3 | 17 | 4 | 6 | |
| 4 | 20 | 6 | 7 | 1 |
| 5 | 25 | 6 | 6 | |
| 6 | 22 | 8 | 8 | 2 |
| 7 | 30 | 8 | 8 | 3 |
| 8, la escolta | 5 | 3 | | |
| 8, cada vuelta de refuerzos | 13 | 3 | 6 | |

La 7 y la 8 tenían 50 y 27 en el diseño. Se quitó un Lid de cada una porque, con nivel base 5, los bots ganaban 86 de 96, y la task pide 9 de cada 10.

**Refuerzos sin parar (0.44.6, Carmine, 29 dic 2026).** En la 8 salían 26 tropas y a los 62 s ya no quedaba ninguna por salir: con Sasser aún lejos, el combate se quedaba vacío. Ahora salen el doble en ese tiempo, 52, y no paran mientras él siga en pie. Van en vueltas de 24 s desde los 14 s, repartidas en ocho oleadas de 1 a 5 tropas (`REINFORCEMENTS`, `sasserRounds.ts`). Al caer él dejan de salir. Con 60 enemigos en el tablero (`CROWD`), la que no cabe no sale.

## El jefe: Sasser, el Reinicio (T-101)

SS-06 a SS-10, cerradas por Carmine el 23 y el 24 dic 2026. Su aspecto (SS-10), el gusano de luz con ocho farolillos. Las reglas, en `mecanicas/jefes.md`.

- Entra tras su escolta, a los 10 s, y anda muy despacio hacia el jardín.
- Cada 18 s se para, enciende sus ocho luces y empieza la cuenta.
- **Se puede cancelar.** Si durante la cuenta le quitan 3000 de vida, el reinicio falla: las siluetas se deshacen y él se queda aturdido 4 s. Cada cancelación pide 1000 más que la anterior.
- Por debajo de un tercio de la vida, la pausa entre cuentas baja a 12 s.
- Si cruza, se pierde.

Así la pregunta de los ocho segundos cambia en el combate final: en las rondas era "no malgastes"; aquí es "todo a por él".

**En qué se distingue.** Code Red tiene un rato bueno y uno malo; Nimda se vence por sitios; Blaster apagará una planta. Sasser es el único que deshace lo que el jugador ya hizo, y el único al que se le puede impedir.

## Simulación del borrador (23 dic 2026)

En una copia aparte del repo, en 0.31.9, con las tropas nuevas como nivel 5 por su nivel, y un prototipo del reinicio y del jefe con 45.000 de vida. El bot de siempre: área, muros y 3 cañones, sin ballestas, inventos ni ingenios. 24 partidas por caso en la configuración elegida y 14 en las demás.

| Nivel base | Ganadas | Dónde cae | Combate final | Reinicios del jefe: cancelados y cumplidos |
|---|---|---|---|---|
| 5 | 46 % | Rondas 7 y 8 | 121 s | 0,9 y 2,7 |
| 6 | 92 % | Ronda 7 | 90 s | 2,0 y 0,8 |
| 7 | 100 % | | 60 s | 2,0 y 0,3 |
| 8 | 100 % | | 48 s | 1,0 y 0,5 |

- **Queda un punto por debajo de Nimda,** que con nivel base 6 se gana en el 75 %. Es a propósito: tras un final de acto, el siguiente empieza un poco más suave.
- **Subiendo los niveles hasta el 4,** el nivel base 6 baja al 43 % y el 7 al 93 %.
- **Lo que no mide:** cancelar. El bot no apunta al jefe, así que cancela de rebote y, si se le quita esa opción, gana lo mismo. Si vale la pena cancelar solo se sabrá jugando.

## Simulación del suelo (T-099, 0.33.7)

El guion del juego, sin reinicios ni jefe (`src/game/sim/sasser.sim.ts`): es con lo que se compara T-100. El bot de siempre, 24 partidas por caso y el guion movido hasta un segundo.

| Nivel base | Ganadas | Vidas al acabar | Duración |
|---|---|---|---|
| 5 | 24 de 24 | 3 | 13 min |
| 6 | 24 de 24 | 3 | 11,6 min |
| 7 | 24 de 24 | 3 | 11,2 min |
| 8 | 24 de 24 | 3 | 11,1 min |

Con el nivel base 5 y otras cuatro tandas de azar, 94 de 96: las dos derrotas, en la ronda 8.

## Simulación con reinicios (T-100, 0.33.10)

El mismo guion y el mismo bot ("con área y 3 cañones"), con los reinicios de las rondas 5 a 7 y todavía sin jefe. Con el nivel base 5, 96 partidas por caso; con los demás, 24 (el 6 con reinicios, 96).

| Nivel base | Sin reinicios | Con reinicios | Duración |
|---|---|---|---|
| 5 | 95 de 96 | **64 de 96** | de 12,8 a 13 min |
| 6 | 24 de 24 | 96 de 96 | de 11,6 a 12,1 min |
| 7 | 24 de 24 | 24 de 24 | de 11,2 a 11,5 min |
| 8 | 24 de 24 | 24 de 24 | de 11,1 a 11,2 min |

- **Se nota donde tiene que notarse:** con nivel base 5 se pierden 3,2 partidas más de cada 10, antes de contar al jefe. La task pedía 3 contándolo a él.
- **Guardar lo gordo compensa.** Con nivel base 5 y una granada de nivel 5, tirarla en cuanto pilla a un grupo gana 73 de 96; guardarla hasta que se levantan, 83 de 96. Es lo que dice el aviso de la ronda 5.
- **Con nivel base 6 aún no cuesta ninguna partida.** Con el jefe tampoco (T-101, abajo).
- **La mina no tumba sola.** La de fuego quita 200, y un Capper de nivel 2 tiene unos 970 de vida (el de nivel 3, unos 1460). Ayuda, pero la mejor jugada del brote es la granada guardada. Si Carmine quiere que lo sea la mina, hay que darle más fuerza contra quien se levanta.

## Simulación con el jefe (T-101)

Con sus 45.000 de vida de entonces. Desde la 0.37.7 tiene 58.500: la comparación, al final de esta sección.

El brote entero (`src/game/sim/sasser.sim.ts`), con el mismo bot y 24 partidas por caso. El bot no apunta a Sasser: lo que cancela, lo cancela de rebote. La segunda fila de cada nivel lleva además una granada de nivel 5 que solo tira si con ella cancela.

| Nivel base | Granada | Ganadas | Pelea ganada | Cuentas canceladas y cumplidas |
|---|---|---|---|---|
| 5 | No | 16 de 24 | 137 s | 1,7 y 1,5 |
| 5 | Para cancelar | 16 de 24 | 131 s | 1,6 y 1,5 |
| 6 | No | 24 de 24 | 91 s | 1,8 y 0,9 |
| 6 | Para cancelar | 24 de 24 | 81 s | 1,8 y 0,3 |
| 7 | No | 24 de 24 | 55 s | 2 y 0 |
| 7 | Para cancelar | 24 de 24 | 52 s | 2 y 0 |
| 8 | No | 24 de 24 | 36 s | 1 y 0 |
| 8 | Para cancelar | 24 de 24 | 33 s | 1 y 0 |

- **Con nivel base 6 cumple:** 10 de 10 y 91 s; la task pedía de 8 a 10, y de 60 a 150 s.
- **Con el 5 sale algo más fácil de lo pedido:** 6,7 de cada 10, y se pedían de 3 a 6. Ninguna se pierde porque él cruce: caen antes de la pelea o ante su escolta.
- **Con el 7 y el 8 la pelea es corta.** Se deja así: la task no quiere subirle la vida sin límite.
- **La granada para cancelar acorta la pelea, no gana partidas.** Con nivel base 6 deja pasar 0,3 cuentas en vez de 0,9 y ahorra 10 s. Donde sí gana partidas es en la ronda 7, guardada hasta que se levantan: 22 de 24 con nivel base 5.
- **Subir el precio no cambia quién gana.** Con 4000, 5000 y 6000 la primera vez, las victorias son las mismas en los niveles 5, 6 y 7. Con 5000, el nivel base 5 cancela 0,7 en vez de 1,7; con 6000, el 6 cancela 1 en vez de 1,8. Se queda en 3000 hasta jugarlo.

**Un 30 % más de vida (0.37.7, Carmine, 26 dic 2026).** Anda muy despacio y se quiso compensar con vida: de 45.000 a 58.500 (64.350 con la fuerza de todos). La velocidad y lo demás no cambian. Las mismas partidas, sin inventos:

| Nivel base | Ganadas, antes y ahora | Pelea ganada, antes y ahora | Cuentas canceladas, antes y ahora |
|---|---|---|---|
| 5 | 16 y 16 de 24 | 137 y 160 s | 1,7 y 2,2 |
| 6 | 24 y 24 de 24 | 91 y 107 s | 1,8 y 2,8 |
| 7 | 24 y 24 de 24 | 55 y 67 s | 2 y 2,3 |
| 8 | 24 y 24 de 24 | 36 y 50 s | 1 y 2 |

La pelea dura más y el jugador ve una cuenta más, pero no cambia quién gana: con nivel base 5 se pierde antes de la pelea o ante su escolta, no por la vida del jefe.

## Simulación con refuerzos sin parar (0.44.6)

El mismo bot, sin inventos, ballestas ni artilugios, y las mismas 24 partidas por caso, con los refuerzos de antes y con los de ahora:

| Nivel base | Ganadas, antes y ahora | Vidas al acabar, ahora | Pelea ganada, antes y ahora | Cuentas canceladas y cumplidas, ahora |
|---|---|---|---|---|
| 5 | 16 y 0 de 24 | 0 | 160 s y ninguna | 1,3 y 3,4 |
| 6 | 24 y 23 de 24 | 2,9 | 107 y 153 s | 3 y 3 |
| 7 | 24 y 24 de 24 | 3 | 67 y 99 s | 3 y 1 |
| 8 | 24 y 24 de 24 | 3 | 50 y 65 s | 1,3 y 1 |

- **Ahora la partida se decide en la pelea.** Con nivel base 5, 21 de las 24 llegan a Sasser y caen con él, con un 70 % de su vida de media. Es lo mismo que en los brotes de al lado: con el 5, el bot tampoco gana a Nimda ni a Blaster.
- **Con nivel base 6 sigue cumpliendo** lo que pedía T-101, de 8 a 10 de cada 10.
- **Lo que se probó antes (0.44.5):** subir un nivel a la mitad de las tropas desde la ronda 5. Con el nivel base 5 ganaba 0 de 24 y con el 6, 21, pero cayendo en las rondas 6 y 7, no ante el jefe.

## Historia

- **Al empezar:** las viñetas de la llegada a la ciudad. Hay ventanas con luz amarilla: queda gente (T-102).
- **Ronda 5:** Boxer cuenta quién fue Sasser.
- **Al vencer:** se enciende una calle entera, y alguien los mira desde lo alto. Es Blaster.

## Riesgos de diseño

- **Que parezca una injusticia:** "lo maté y volvió". La silueta tiene que verse desde que cae, y la cuenta, desde que empieza. Si no se lee, la mecánica no vale.
- **El apagón y los ojos.** Un solo fundido a oscuro, sin parpadeos ni destellos. Sigue viéndose todo.
- **Demasiado nuevo a la vez.** El reinicio no sale hasta la ronda 5: antes, cuatro rondas para conocer las tropas.
- **Que se pise con la noche** del brote 16. Aquí la oscuridad dura un segundo y no cambia el alcance de nada.

## Decisiones

SS-01 a SS-05 en T-099 (cerradas el 23 dic 2026), RE-01 a RE-05 en T-100 (cerradas el 23 dic 2026), SS-06 a SS-10 en T-101 (cerradas el 23 y el 24 dic 2026), CT-01 a CT-03 en T-098 (cerradas el 23 dic 2026), TA-02 a TA-06 en T-097, LL-01 y LL-02 en T-102 (cerradas el 24 dic 2026).
