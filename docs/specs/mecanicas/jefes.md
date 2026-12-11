# Mecánicas: jefes

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Creeper, Elk Cloner, Brain, Morris y Michelangelo.

### Jefe: Creeper (T-008)
Decisiones J-01 a J-05 cerradas el 20 nov 2026.
- Muerde como el gusano, con mucha más vida. Es más grande: le dan antes y se para más lejos a morder.
- **No tiene nivel (T-009, P-07):** muerde 117,5 (lo que mordía en T-009 un gusano de nivel 10). De la fuerza de T-010 solo le toca el 10 % de todos (A-08): 4400 de vida, mordisco de 129,25 y golpe al aterrizar de 165.
- **Escolta (T-009, P-10):** al empezar el ataque de la ronda 9 (la de su combate), Creeper grita "¡ADELANTE, MIS ACORAZADOS!" y sale un acorazado de nivel 10 (T-010, A-10) por cada carril, acelerado a su paso. Él sale 3,5 s después por el carril del centro, detrás de ellos.
- **Salto de carril:** cada vez que su vida baja de un umbral (80 % y 60 % en la fase 1; 50, 40, 30, 20 y 10 % en la fase 2) salta a un carril al azar que no es el suyo.
  - **Aviso (J-01):** primero se agacha en su carril durante 1 s (0,6 s en la fase 2) con el destino marcado. Mientras avisa no avanza ni muerde, pero le siguen dando.
  - **Vuelo:** luego vuela al carril de destino, a la misma altura del césped. En el aire no le dan las balas ni las minas y las plantas no le apuntan; no avanza ni muerde.
  - El aviso y el vuelo duran lo mismo aunque esté ralentizado. La quemadura y la ralentización se conservan al saltar.
  - Las balas que iban por su carril viejo siguen y dan a lo siguiente que encuentren.
  - Un golpe que cruza dos umbrales da un solo salto, y los umbrales que cruza mientras salta se gastan: no encadena saltos.
- **Copias (J-03):** al despegar deja en el carril que abandona, donde estaba, un gusano acelerado (+35 %); en la fase 2, dos, uno detrás del otro.
  - **T-009 (P-08):** sus copias son siempre de nivel 10. En la fase 2 cada una de las dos sale al azar: 50 % gusano, 25 % acorazado y 25 % escupidor. Todas van aceleradas igual.
- **Aterrizaje (J-05):** golpea a lo primero sembrado que tiene delante en su carril nuevo, contando lo que queda bajo su cuerpo, con la fuerza de todos (`slamDamage`, T-010). Una mina rota así no explota.
- **Fases (J-04):** la fase 2 empieza con la mitad de la vida o menos: salta más a menudo, avisa menos y deja dos copias.
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden.
- **Al derrotarlo** sus copias (y cualquier otro enemigo) caen con él: la ronda 9 queda despejada y la partida, ganada.
- Los valores están como PROVISIONAL en `ENEMIES.creeper` y `CREEPER` de `balance.ts`.

### Jefe: Elk Cloner (T-026)
Decisiones L-01 a L-09 cerradas el 21 y el 22 nov 2026 (L-02, por Carmine; las demás, con la recomendación). Resumen y simulación en `05-brote-2-elk-cloner.md`.
- **Avanza despacio (L-05):** 0,15 casillas por segundo (0,1 hasta T-035), algo menos que Creeper, sin pararse, y muerde lo que toca (también un muro) como él. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (desde T-035, 10.890 de vida, mordisco de 143, verso de 75 y poema de 558).
- **Versos (L-02):** mientras pisa el césped, cada poco toma aire (el aviso del Minstrel) y suelta un verso por su carril: la onda del Minstrel, más grande y más fuerte, que alcanza todo lo que no es escudo hasta el primer escudo, que lo recibe y la para. Ralentizado, tarda más entre versos.
- **Poema entero (L-03):** tras unos pocos versos, en vez del siguiente anuncia el poema entero. Durante un aviso largo (5 s) se queda quieto (no avanza ni muerde) y en los cinco carriles se va encendiendo un pentagrama dorado, con la cuenta atrás sobre él; el aviso no va más lento aunque esté frenado. Luego suelta una onda por cada carril, todas desde él, con mucho más daño que un verso. Cada una la para el primer escudo de su carril, como un verso.
- **No borra el tablero (L-04):** lo que tenía la vida entera, el poema lo deja como poco con el 25 % de su vida; lo ya dañado se lleva el golpe entero.
- **Escolta (L-06):** un Copycat acorazado de nivel 10 por carril y dos Minstrel de nivel 10, que salen antes que él; luego, mientras vive, refuerzos. Al mandarla grita (`shout`).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden.
- **Al derrotarlo** caen todos con él, ningún Copycat deja copia y los versos en vuelo (también los de los Minstrel) se deshacen: la ronda 8 queda despejada y el brote, ganado.
- **Aspecto (L-09):** un bicho de pie, con cuatro cuentas granate, gorguera de poeta, un disquete azul de 5¼ por cabeza (la cara en la etiqueta, la boca en la ventana de lectura) y una cornamenta dorada con una pluma. Habla rimando en un bocadillo de pergamino.
- Los valores están como PROVISIONAL en `ENEMIES.elkCloner` y `ELK_CLONER` de `balance.ts`.

### Jefe: Brain (T-039)
Decisiones BR-02 a BR-09 cerradas por Carmine el 22 nov 2026 con la recomendación (y qué lo descubre, al empezar la task); BR-01, el aspecto, por Carmine en la galería `/proposals/jefes.html` el 23 nov 2026. Resumen y simulación en `06-brote-3-brain.md`.
- **Avanza oculto y a saltos (BR-02)** por su carril, como el Skipper: 2 casillas por salto, 3 s en tierra (en el último segundo se agacha: el aviso) y 0,8 s en el aire. Pasa por encima de plantas y minas sin tocarlas ni pararse. En el aire no le dan las balas ni las minas (BR-08). Frenado, descansa más. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (7425 de vida desde 0.15.1, un 50 % más que en T-039, y mordisco de 88 cada 1,2 s).
- **Oculto, las plantas no le apuntan.** Una bala que ya va por el carril le da igual (LK-04), así que si se pone delante de su escolta también pierde vida.
- **Solo lo descubren** chocar con un escudo, la explosión de una mina que lo alcanza y la granada (decidido al empezar la task). Ni la cercanía de lo sembrado ni las balas, tampoco las de hielo o fuego, como a los Lurker: una bala perdida lo dejaría al descubierto todo el carril.
- **Solo lo para un escudo** (muro, disparadora con escudo o muro de hielo): cae delante, a su alcance (`hopLanding`), se descubre y lo muerde. Su hocico queda por delante del de cualquier tropa que muerda el mismo escudo: descubierto, se lleva él los disparos. Mientras lo muerde sigue descubierto, y 2 s después de que caiga (BR-03); luego descansa y vuelve a saltar. Si el escudo cae mientras vuela hacia él, aterriza donde iba a caer y sigue (también si el invento de recolocar se lleva la disparadora con escudo).
- **Una mina o la granada (BR-04)** lo descubren lo que dure su efecto, y como poco 3 s: la de fuego y la granada, 3 s; la de hielo, los 4 s que lo frena. Una mina en su carril lo detecta al caer cerca y estalla antes de que vuelva a saltar.
- **Fase 2 (BR-06):** con la mitad de la vida o menos descansa 2,4 s (más que la cuenta de una mina) y se agacha 0,6 s.
- **Escolta (BR-07):** un Lurker acorazado de nivel 10 por carril y dos Skipper de nivel 10, que salen antes que él; luego, refuerzos mientras vive. Al mandarla grita (`shout`).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden. **Al derrotarlo** caen todos con él y se gana el brote.
- **Se ve siempre:** oculto, la silueta morada que tiembla de los Lurker, con los ojos en verde; descubierto, sus colores. Su barra dice si está oculto o descubierto y marca su fase 2. Habla en un bocadillo de contestador (BR-09: "¿Me buscabas? Deja tu mensaje.").
- **Aspecto (BR-01):** un cerebro rosa bajo una cúpula de cristal, sobre un platillo de metal con luces y cuatro patas de muelle; muerde con la mandíbula del platillo.
- Los valores están como PROVISIONAL en `ENEMIES.brain` y `BRAIN` de `balance.ts`.

### Jefe: Morris (T-042)
Decisiones MR-06, MR-07, MR-09 y MR-10 cerradas por Carmine el 23 nov 2026 con la recomendación; MR-11, con su número; MR-08, el aspecto, en la galería `/proposals/jefes.html` (la A, el enjambre). Resumen y simulación en `07-brote-4-morris.md`.
- **Nada lo para (MR-06):** anda despacio (0,13 casillas por segundo) y muerde lo que toca (muro, disparadora, mina o bloque de hielo) sin pararse: mientras muerde, avanza a la mitad de su paso. Un muro aguanta más mordiscos que una disparadora, así que lo frena durante más tiempo. Lo que deja atrás sin romper se queda donde estaba. No tiene nivel: de la fuerza de T-010 solo le toca el 10 % de todos (19.800 de vida desde T-051, 16.500 antes, y mordisco de 132 cada 1,2 s).
- **Suelta gusanos (MR-07):** mientras vive, saca gusanos por los agujeros de los cinco carriles, de uno en uno y por turnos (arriba, abajo, segundo, cuarto y centro). El primero, 4 s después de salir; luego uno cada 1,5 s, y cada vez más seguido con el tiempo que lleva fuera (no con su vida), hasta uno cada 0,4 s a los 50 s. Salen con los niveles de su ronda, la variante de Morris y su paso normal. Frenado por el hielo sigue soltándolos igual: es una carrera. Si no caben (tope de 60), esperan fuera y entran cuando hay sitio, sin que la carrera se pare.
- **Se retira al 30 % (T-051, RT-01 a RT-07):** una sola vez, al llegar al 30 % de su vida o menos, deja de morder, dice "¡Perdón, perdón! ¡Ya me voy!" y se da la vuelta (0,7 s, quieto). Retrocede 2 casillas hacia la derecha a 1,6 casillas por segundo, por encima de lo sembrado, o hasta el borde derecho del césped si llega antes. Luego dice una de sus frases de siempre, se mete bajo tierra y sale 1,6 s después en otro carril al azar (distinto del suyo), a la misma altura. Mientras se da la vuelta y retrocede le dan las balas, las minas y la granada; bajo tierra, nada: las plantas no le apuntan, las minas no se arman, la granada no le alcanza y el muro de hielo no lo mueve. Al salir recupera el 30 % de su vida entera, sin pasarse de ella (RT-06 y RT-07: del 30 % vuelve al 60 %), y desde entonces avanza un 40 % más deprisa (`Enemy.haste`), también mientras muerde. Curado, al volver a bajar del 30 % ya no se retira. Va a tiempo fijo, como el aviso de Creeper: el hielo no la alarga, y la quemadura le sigue quitando vida. Sigue soltando gusanos todo el rato. Un golpe que lo lleva de más del 30 % a 0 lo tumba sin retirada.
- **Sus gusanos se comen las balas:** los que se paran delante de él en su carril reciben los disparos que iban hacia él. Por eso se gana con daño en área: la mina de fuego y la granada tumban a los suyos y las balas le llegan.
- **No llena la sobrecarga ni lo acelera (MR-05):** sus gusanos sí.
- **Escolta:** un acorazado de nivel 10 por carril, con su grito, y dos Minstrel de nivel 10, antes que él; después, refuerzos mientras vive (Copycat, Lurker y Skipper).
- **Si cruza el borde izquierdo** se pierde la partida, queden las vidas que queden. **Al derrotarlo** caen todos con él, no suelta más gusanos, lo que esperaba fuera ya no sale y se gana el brote.
- **Habla (MR-09)** pidiendo perdón en un bocadillo de consola: "¡Perdón, perdón! ¡No paran de salir!" al salir; otras frases al soltar gusanos, al morder, al encenderse la sobrecarga, al retirarse (T-051: "¡Perdón, perdón! ¡Ya me voy!" y, al meterse bajo tierra, una de las de siempre), al escapar y al ganar. Las escribió Claude con el Morris real en mente y Carmine las dio por buenas.
- **Aspecto (MR-08, Carmine, en la galería `/proposals/jefes.html`):** un gusano enorme hecho de gusanitos apretados que asoman la cara y se le desprenden al soltar uno, con un parche en la frente (`MORRIS_DESIGN` en `src/game/view/morrisArt.ts`). Su barra dice cada cuánto suelta un gusano o, mientras muerde, "¡Mordiendo! · a media marcha".
- Los valores están como PROVISIONAL en `ENEMIES.morris` y `MORRIS` de `balance.ts` (la retirada, en `MORRIS.retreat`).

### Jefe: Michelangelo (T-056)
Decisiones MI-01 a MI-14 cerradas por Carmine el 10 dic 2026 con la recomendación, salvo MI-11 (el nivel de sus tropas, en "Nivel de los enemigos"). Resumen y simulación en `08-brote-5-michelangelo.md`. Reglas de ronda en `src/game/core/statue.ts`; de combate, en `stepCombat`.
- **Una estatua dormida desde la ronda 1 (MI-01):** aparece al empezar el ataque de la ronda 1 en la columna 6 (la 7 contando desde la salida) y en un carril al azar. Su casilla se ve agrietada ya en la preparación. Aparecer aplasta lo que haya, como saltar.
- **Dormida lo resiste todo (MI-03):** 4000 de vida (4400 con la fuerza de todos) que bajan las balas, la quemadura, la granada y la explosión de una mina; al llegar a cero vuelve llena con un 8 % más por cada disparadora sembrada en ese momento, sobre la que tenía, y suelta 25 monedas. No anda ni ataca. No cuenta para acabar la ronda: se queda de una ronda a la siguiente.
- **Tapa su carril (MI-04):** las balas chocan con ella, así que lo que va detrás no recibe disparos hasta que la pasa. Las plantas solo le disparan durante el ataque. Las tropas pasan por su casilla sin pararse.
- **Las minas no la detectan dormida (MI-13);** despierta, sí.
- **Ocupa su casilla:** no se siembra en ella, no se recoloca ahí y no cabe el muro de hielo, que tampoco la mueve (`statueBlocks`). Despierta ya no ocupa casilla.
- **Salta en cada cambio de ronda (MI-06 a MI-08):** al empezar la preparación se marca la casilla a la que saltará (`RoundState.landing`): una columna más cerca de la salida (nunca fuera del jardín) y el carril de arriba o el de abajo, al azar. Al empezar el ataque salta ahí y aplasta lo que haya (disparadora, mina, muro o bloque de hielo) sin devolver nada; ni un muro ni un escudo la paran. Una tropa en la casilla sigue a lo suyo. Conserva su vida y lo que creció. Dice "Si nunca arranca, nunca existió." Con 5 rondas, empieza la última en la columna 2.
- **Despierta al final de la última ronda (MI-05):** cuando su guion lo dice (el grupo `michelangelo` de la ronda 5, tras su escolta), con el 60 % de la vida entera de Morris: 10.800, 11.880 con la fuerza de todos. Ya no se recupera.
- **Despierta camina recto (MI-09) y muerde al paso (MI-10):** 0,06 casillas por segundo y, mientras muerde lo que toca, a la mitad (`MICHELANGELO.chewPace`), sin pararse, como Morris; mordisco de 80 (88 con la fuerza) cada 1,2 s. Tampoco se para ante un escudo. Solo le alcanzan las disparadoras que tiene delante en su carril.
- **Escolta:** un Lurker acorazado de nivel 10 en los carriles 0, 2 y 4, con su grito, y dos Minstrel de nivel 10, antes de despertar; después, refuerzos mientras vive.
- **Si cruza el borde izquierdo** se pierde la partida. **Al derrotarla** caen todos con ella y se gana el brote.
- **Se ve y se oye:** su barra dice "Dormido · se recupera" (gris y quieta) o "¡Despierto!" (las grietas laten); su ficha, si duerme ("no se le puede vencer", lo que recupera y que salta cada ronda) o si está despierta. Habla en un bocadillo de placa de piedra. Aspecto (MI-14, elegido por Carmine en `/proposals/jefes.html` el 10 dic 2026): un bicho de mármol blanco sobre un pedestal con la fecha 6·III (`STATUE_DESIGN`); las otras dos propuestas se quedan como referencia.
- **Si su ronda llega sin estatua** (una partida que empieza más tarde, en desarrollo), aparece donde le tocaría tras sus saltos; si llega el momento de despertar sin ella, aparece ya despierta.
- Los valores están como PROVISIONAL en `ENEMIES.michelangelo` y `MICHELANGELO` de `balance.ts`.
