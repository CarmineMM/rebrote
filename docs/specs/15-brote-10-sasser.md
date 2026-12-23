# Brote 10: Sasser

Diseño del 23 dic 2026. Abre la tercera parte, "La ciudad": sitio nuevo, tropas nuevas y un jefe que reinicia la pelea. Lo construyen T-097 a T-102. Lo marcado "propuesta" está por aprobar; los números son un punto de partida.

**Estado:** diseñado, sin empezar.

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
| La ciudad: escenario, música y tramo de la ruta | T-097 |
| Las tropas de la ciudad, las de corta distancia y el Brick | T-098 |
| El reinicio | T-100 |
| Al vencerlo se destapa la ficha oscura de la mesa de investigación: el Tirachinas | Su propia spec, con el brote 11 |

Nada nuevo para sembrar en este brote. Con sitio, tropas y mecánica nuevos ya son bastantes cosas de golpe.

## El reinicio (propuesta, T-100)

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

Las de T-091: la común, la acorazada, la que dispara de cerca y el Brick. La de larga distancia la estrena Blaster. Color de nacimiento, sin tinte.

El nivel 1 de estas vale lo que el 5 de las de antes. El Brick va cuatro niveles por encima (LC-03).

**Niveles (SS-03, propuesta; la regla 14 pide preguntarlos).** Con el brote 9 en los niveles 5 a 9, si Sasser empezara y acabara en el 1 sería un paseo. Propuesta: empezar en el 1, para conocerlas, y acabar en el 3, con la escolta en el 4.

| Nivel de la ciudad | Multiplica la vida vieja por | Se parece al nivel viejo |
|---|---|---|
| 1 | 5,3 | 5 |
| 2 | 8,8 | 6 a 7 |
| 3 | 13,3 | 7 a 8 |
| 4 | 18,6 | 8 a 9 |
| 5 | 28 | 9 a 10 |

## Rondas (propuesta, SS-02)

8 rondas y 700 monedas al empezar. Todo llega por la derecha.

| Ronda | Lo que enseña | Tropas | Nivel | Reinicios |
|---|---|---|---|---|
| 1 | La común, en fila | 17 | 1 | |
| 2 | La acorazada | 23 | 1 y 2 | |
| 3 | La que dispara | 27 | 1 y 2 | |
| 4 | Un Brick, y todas juntas | 34 | 2 | |
| 5 | **Sasser asoma.** El primer reinicio | 37 | 2 y 3 | 1, a los 35 s |
| 6 | Dos Bricks y dos reinicios | 40 | 2 y 3 | 2, a los 20 y a los 45 s |
| 7 | La oleada grande, con tres Bricks | 50 | 3 | 2, a los 20 y a los 45 s |
| 8 | Escolta, refuerzos y Sasser | 27 | 3; acorazadas, 4 | Los suyos |

## El jefe: Sasser, el Apagón (propuesta, T-101)

- Entra tras su escolta y anda muy despacio hacia el jardín.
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

SS-01 a SS-05 en T-099, RE-01 a RE-05 en T-100, SS-06 a SS-10 en T-101, CT-01 a CT-03 en T-098 (cerradas el 23 dic 2026), TA-02 a TA-06 en T-097, LL-01 y LL-02 en T-102.
