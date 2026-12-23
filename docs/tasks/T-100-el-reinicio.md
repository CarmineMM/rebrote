# [Mecánica] El reinicio: lo que cae mientras cuenta se levanta

- **Estado:** Completada (23 dic 2026, 0.33.10)
- **Prioridad:** Media
- **Tamaño estimado:** M/L (orientativo)
- **Depende de:** T-099
- **Bloquea a:** T-101
- **Origen:** conversación de diseño del 23 dic 2026; diseño y simulación en `docs/specs/15-brote-10-sasser.md`

## 1. Contexto

El rasgo del brote 10. Durante ocho segundos, lo que el jugador tumba no cae del todo.

La primera idea, rebobinar a todas las tropas, se descartó en la simulación: alejaba a las vivas y ayudaba al jugador. Con media vida al levantarse, no se notaba. La que funciona es esta: toda la vida y una sola vez.

Hoy (comprobado el 23 dic 2026, en 0.31.9):

- `combat.ts` ya aparta a quien cae para dejar las copias de los Copycat (`fallen`, líneas 617 a 640 y 952). Es el patrón más parecido. El archivo no puede crecer: la regla va en uno propio.
- El tope de 60 (`CROWD`, `enemies.ts:431`) no cuenta para las copias: nacen de quien ya estaba en el tablero. Los que se levantan, igual.
- La ronda acaba cuando no queda nadie ni nadie por salir (`rounds.ts:660`). Con una cuenta en marcha y siluetas en el suelo, no puede acabar.
- `rounds.ts` tiene 679 líneas y `match.ts`, 733: caben los enganches, no la regla.

## 2. Objetivos

- **Una regla que quepa en una frase:** lo que tumbas mientras cuenta se levanta.
- **Que se vea venir:** la cuenta, desde el primer segundo; la silueta, desde que cae.
- **Que haya algo mejor que hacer** que disparar igual.
- **Que valga para el jefe** (T-101) sin volver a escribirla.

## 3. Alcance

**Incluye:** la regla en `core`, con test; las horas de los reinicios en el guion de las rondas 5 a 7; la cuenta, las siluetas, el apagón y cómo se levantan; Sasser asomado, sin recibir daño; el aviso de la ronda 5; sonidos; el bot; las docs (`mecanicas/brotes-y-rondas.md`).

**No incluye:** el jefe y cancelar (T-101); reinicios en otros brotes; la noche.

## 4. Decisiones pendientes

Cerradas por Carmine el 23 dic 2026, todas con la recomendación. El aspecto de Sasser (SS-10) sigue en T-101: aquí se le ve provisional, a contraluz, con sus ocho farolillos y sin cara.

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| RE-01 | ¿Qué vuelve? | a) Solo lo que cae durante la cuenta, donde cayó. b) Todas, a donde estaban hace 8 s | a): b) ayuda al jugador (con nivel base 6 pasa del 79 al 93 % de victorias) | Carmine |
| RE-02 | ¿Con cuánta vida? | a) Toda, y cada tropa una sola vez. b) Media. c) Toda, sin tope de veces | a): b) no se nota y con c) la pelea se atasca | Carmine |
| RE-03 | ¿Pagan dos veces? | a) No: la primera caída paga, la segunda no. b) Sí | a): con b) lo mejor sería dejarlas levantarse | Carmine |
| RE-04 | Cuánto dura la cuenta | a) 8 s. b) 5 s. c) 10 s | a), PROVISIONAL: da tiempo a decidir y a sembrar | Carmine |
| RE-05 | ¿Se puede sembrar encima de una silueta? | a) Sí. Una mina se queda debajo y le estalla al levantarse; con una planta o un muro, la tropa se levanta en la primera casilla libre a la derecha. b) No | a): la mina es la mejor jugada del brote, y lo otro es la regla de las puertas (PU-02) | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] A la hora del guion empieza la cuenta de RE-04. Si no hay ninguna tropa en el tablero, ese reinicio no sale.
- [x] Una tropa que cae durante la cuenta da sus monedas y deja una silueta en su sitio.
- [x] Al llegar a cero, cada silueta se levanta en su carril y su sitio, con su nivel, toda la vida y sin fuego ni hielo.
- [x] La que ya se levantó una vez cae para siempre: no deja silueta ni paga.
- [x] Las que siguen de pie no cambian: ni sitio, ni vida, ni lo que ya llevaban encima.
- [x] No dejan silueta los jefes, las copias ni quien cruzó el jardín. La vida perdida no vuelve.
- [x] Lo sembrado, las monedas, los inventos y los ingenios gastados no cambian.
- [x] Sembrar encima de una silueta hace lo de RE-05.
- [x] La ronda no acaba mientras queden siluetas. Si la cuenta termina sin ninguna, no pasa nada más.
- [x] Una partida guardada a mitad de la cuenta sigue igual al cargarla: sube `SAVE_VERSION` (regla 8).
- [x] En los brotes 1 a 9 no cambia nada.

### Se ve, se oye y se cuenta

- [x] Sasser asoma por la derecha con ocho luces y se apaga una por segundo. No recibe daño.
- [x] La silueta se distingue de una tropa, de una mina, de la casilla al rojo de Chernobyl y de la marca de Nimda. En gráficos Bajo, también.
- [x] En el último segundo tiemblan.
- [x] El apagón es un solo fundido a oscuro y de vuelta, de un segundo en total, sin parpadeos ni destellos. El tablero no deja de verse y se puede seguir sembrando. Con "reducir movimiento", solo baja la luz.
- [x] Las que se levantan llevan una señal hasta que caen: ya no volverán.
- [x] Sonidos con alternativas (regla 10): cada segundo de la cuenta, el apagón y levantarse.
- [x] El aviso de la ronda 5: "Mientras Sasser cuenta, lo que tumbes se levantará. Guarda lo gordo para cuando vuelva la luz".
- [x] Al tocar una silueta, su ficha lo explica.

### Calidad

- [x] La regla, en un archivo propio de `core`, pura y con test. Horas y duración, en `balance`, PROVISIONAL.
- [x] El bot guarda las granadas durante la cuenta en uno de sus estilos.
- [x] Simulación con nivel base 5, 6, 7 y 8, comparada con T-099 sin reinicios. Tiene que notarse: con nivel base 5, al menos 3 victorias menos de cada 10 contando al jefe.
- [x] Textos en español e inglés (regla 6): "reinicio", *reboot*.
- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.

## 6. Casos límite y riesgos

- **Una silueta con todo el carril ocupado a su derecha:** se levanta en el agujero de salida.
- **Una silueta pegada al jardín:** se levanta ahí y cruza. Es justo, pero tiene que verse: es la que más urge.
- **Quien se levanta detrás de un Brick** se pone a cubierto como cualquiera.
- **Quemaduras y ruedas en marcha** en el momento de caer: cuenta el instante de la caída.
- **Se levantan muchas a la vez:** pueden pasar de 60 un momento, como las copias. Mirarlo en el móvil.
- **"Lo maté y volvió":** si alguien que prueba el juego lo dice, falla el aviso, no la regla.

## 7. Objetivo final con ejemplos

- **Ronda 5, a los 35 s:** empieza la cuenta. Caen seis comunes y dan 90 monedas. A los 43 s se va la luz y se levantan las seis. Al volver a caer no dan nada.
- **La buena jugada:** el jugador ve tres siluetas juntas, siembra una mina en medio y espera.
- **Una acorazada con 200 de vida al empezar la cuenta** que no cae: sigue con 200 cuando vuelve la luz.
- **Error a evitar:** una tropa que cae un instante antes de la cuenta y se levanta igual.

## 8. Cómo probarlo (QA)

1. `?brote=10&nivelbase=6` y llegar a la ronda 5.
2. Tumbar tropas antes, durante y después de la cuenta.
3. Sembrar una mina y un muro encima de dos siluetas.
4. Guardar y cargar a mitad de la cuenta.
5. Enseñárselo a alguien sin explicárselo y preguntarle qué ha pasado.

## 9. Qué se hizo y qué queda

- **La regla** (`src/game/core/reboot.ts`, con test): la cuenta vive en `RoundState.reboot` y las horas, en `RoundScript.reboots`: ronda 5, a los 35 s; rondas 6 y 7, a los 20 y a los 45. `SAVE_VERSION` pasa a 38, así que las partidas a medias de antes no se cargan.
- **La mina de debajo** no salta con la silueta: le estalla 0,3 s después de levantarse (`REBOOT.mineFuseMs`), para que se vea a quién.
- **Se ve** (`RebootStage`, `rebootView.ts`, `rebootArt.ts`): Sasser provisional, a contraluz y sin cara; las siluetas, hechas con las piezas de la foto de cada tropa; el apagón y el aro de quien ya se levantó. Detalle en `docs/guias/graficos/combate.md` (7d).
- **Simulación** (spec 15): con nivel base 5, de 95 a 64 victorias de 96, 3,2 menos de cada 10 y aún sin jefe. Guardar la granada gana 83 de 96; tirarla en cuanto se puede, 73. Con nivel base 6, 7 y 8 no se pierde ninguna.
- **Visto** en el juego, sin errores en la consola: a 1600 × 900 en Ultra, Alto y Bajo, a 812 × 375 y a 568 × 320; una mina y un muro sobre dos siluetas, la ficha en los dos idiomas, guardar y cargar a mitad de la cuenta, con "reducir movimiento" y una ronda 5 entera a ×2.
- **La mina no tumba sola:** quita 200 y un Capper de nivel 2 tiene unos 970 de vida. RE-05 decía que sería la mejor jugada del brote; hoy lo es la granada guardada. No se ha tocado: lo decide Carmine.
- **Queda para el QA de Carmine:** elegir de oído los tres sonidos en `/tests/sonidos.html` ("El reinicio de Sasser") y enseñárselo a alguien sin explicárselo.
- **Para T-101:** la cuenta del jefe es la misma (`newReboot`, `stepReboot`). Al cancelarla o al vencerlo hay que dejar `round.reboot` en null, para que no se levante nadie. Su aspecto (SS-10) sustituye a `paintSasserShade`, y el sitio está en `REBOOT_LOOK.shade`.
