# Gráficos: combate, tropas y jefes en pantalla

Parte de la guía de gráficos y animación (índice en `../graficos.md`). Cómo la escena anima el combate (los eventos de `stepCombat`) y cómo se ven las tropas y los jefes en el tablero.

Las referencias a "sección N" son a la numeración de antes de partir la guía (T-059): el índice (`../graficos.md`) dice en qué archivo está cada una.

## 5. Combate en pantalla (ADR-0008)

- **La escena no decide nada.** En cada `update` avanza la partida con `stepRound` y `stepCombat` (`src/game/core/`), anima los eventos que devuelven y recoloca las vistas. Ninguna vista mueve una entidad por su cuenta.
- **Cada entidad del estado tiene su vista:** los enemigos, las balas y los escupitajos se buscan por id; las plantas, por casilla. `sync(...)` recoloca la vista en cada fotograma.
- **Reacciones con valores sueltos.** Las reacciones de un gusano (salir, morder, golpe, retroceso) son valores `{ v: 0 }` que se animan con tweens y que `sync` aplica. Así una reacción nueva corta la anterior sin romper las demás.
- **Las que se van, se van solas.** Una vista que muere, se cuela o sale del tablero se quita del mapa en el acto y termina su animación sola.
- **Destello blanco:** `setTint(0xffffff).setTintMode(Phaser.TintModes.FILL)` y, para volver, `clearTint()` (o el tinte que tuviera). En Phaser 4 el color y el modo del tinte van por separado.

| Evento | Cómo se anima |
|---|---|
| `shot` | La planta retrocede y se aplasta un instante. Fogonazo en la boca del cañón y la semilla nace ahí. Una planta de N cañones manda N eventos a la vez, uno por cañón (`cannon`, 0 es el de arriba), con fogonazos algo más pequeños |
| `hit` | La semilla revienta en jugo con un anillo lima pequeño (la de fuego, en brasas con un anillo naranja; la de hielo, en copitos con un anillo azul). El gusano destella en blanco, retrocede y pone cara de "ay" |
| `resisted` (T-088) | Un copo que se parte en dos contra el enemigo y la palabra "Inmune" (`showResisted`, `view/resistView.ts`), una vez por enemigo. En Bajo, solo la palabra. El enemigo no se tiñe de azul ni se queda tieso con la mina |
| `bulletGone` | La semilla se apaga mientras sigue un poco |
| `bite` | El gusano se echa atrás con la boca abierta y se lanza. La planta se encoge, destella, suelta hojas y amarillea según la vida que le queda. La mina se aplasta y destella |
| `plantDestroyed` | La planta se aplasta contra el suelo con hojas y tierra. La mina se hunde y su mecha se apaga con un hilo de humo: no explota |
| `mineArmed` | La mina abre los ojos de susto, salta, sale un "!", aparece la cuenta atrás ("2", "1") y su alcance en el suelo (sección 7) |
| `mineExploded` | Fuego: bola de fuego, llamas, brasas, humo, onda en el suelo del tamaño del alcance y chamuscado que se apaga. Los gusanos alcanzados saltan (`blasted`) y la cámara tiembla un poco. Hielo (T-005): destello helado, copos, esquirlas, vaho, onda azul, cristales que brotan del suelo y escarcha que se derrite. Los gusanos alcanzados se quedan tiesos con un destello azul y tiritan (`frosted`), y la cámara tiembla menos |
| `enemyKilled` | El gusano se infla, se encoge y se deshace en píxeles verdes y morados. Sale su moneda (`rewardKill`, con lo que da su tipo, T-009) |
| `enemyEscaped` | El gusano se mete bajo tierra en el camino. "−1 ♥", un temblor corto y React rompe un corazón |
| `spat` (T-007) | El escupidor se lanza hacia delante con un chorrito de moco en la boca y el escupitajo nace ahí, pequeño, y crece con un rebote |
| `spitHit` (T-007) | El escupitajo revienta en moco verde con un anillo. La planta o la mina reaccionan como a un mordisco |
| `spitGone` (T-007) | El escupitajo cae al camino y se desvanece |
| `verseWarned` (T-025) | El Minstrel toma aire: se hincha mientras dura el aviso (sale del estado, `attackMs` frente a `warnMs`), cierra los ojos con los mofletes llenos y le destella la boca en rosa |
| `sang` (T-025) | El Minstrel se lanza con la cara de recitar (boca muy abierta), le salen notas y un anillo magenta, y el verso (`VerseView`) nace en su boca y crece con un rebote |
| `verseHit` (T-025) | El verso destella y suelta un par de notas; lo que cruza reacciona como a un escupitajo. Si lo para un escudo (`blocked`), se aplasta contra él y se deshace en notas con un anillo magenta |
| `verseGone` (T-025) | El verso sigue un poco por el camino y se apaga |
| `cloned` (T-025) | Al Copycat que cae le sale volando el disquete y su copia nace donde estaba: del tamaño del Copycat y en blanco, encoge al suyo con un rebote, con un destello, un anillo y píxeles verdes de "copiarse" |
| `attackStarted` (T-007) | Los agujeros brillan y sueltan píxeles, y salta "¡Ahí vienen!" junto a ellos, en los colores de la corrupción |
| `roundCleared` (T-007) | Las plantas dan un saltito en oleada, de izquierda a derecha, con destellos y "¡Ronda N superada!" en el centro del césped; debajo, "+N semillas" (T-020) y, en la ronda 1 del brote 1, "¡Premio de estreno! +M" con sus destellos (T-047). Tras la última no sale: le sigue la victoria |
| Derrota | Las balas y los escupitajos se apagan y los gusanos saltan de contentos. A los 1,1 s React muestra la pantalla de derrota |
| Victoria (`won`, T-007) | Las balas y los escupitajos se apagan, las plantas saltan en oleada con el rótulo de su jefe ("¡Creeper atrapado!", T-008; "¡Elk Cloner, silenciado!", T-026; sin jefe, "¡Jardín a salvo!"), y caen hojas y destellos por el césped. A los 1,6 s React muestra la pantalla de victoria |
| Enemigos acelerados (T-008) | Al salir en la ronda 5 del brote 1 (T-082; la 7 y la 8 antes, y la 8 y la 9 antes de T-047), Creeper (que se prepara a la derecha) parpadea y manda un chispazo de píxeles verdes y morados al agujero de cada carril, que brilla al llegar |
| `shout` (T-009) | Creeper, que se prepara a la derecha, se yergue de golpe, suelta píxeles y grita en su bocadillo de terminal ("¡ADELANTE, MIS ACORAZADOS!"). Su escolta sale acelerada, así que cada acorazado recibe su chispazo |
| `jumpWarned` (T-008) | El Creeper se agacha y tiembla (sale del estado, sección 7). Sale tierra a sus pies y un "!" sobre la diana del carril de destino. Una de cada dos veces suelta una frase ("¡HOP!", "¡POR AQUÍ!"…) |
| `jumped` (T-008) | Tierra, píxeles y una onda verde donde estaba. Sus copias salen del suelo ahí, con un destello y un anillo verdes de "copiarse" |
| `landed` (T-008) | Se aplasta contra el suelo y rebota, onda roja en el suelo (más encendida en la fase 2), tierra y un temblor de cámara. Lo golpeado reacciona como a un mordisco; si lo rompe, como `plantDestroyed` |
| `enemyKilled` del Creeper (T-008) | Se deshace como un gusano, con una explosión de píxeles mucho mayor, dos anillos y un temblor fuerte. Sus copias caen a la vez |
| `enemyEscaped` del Creeper (T-008) | Dice "¡NO ME ATRAPASTE!", se mete bajo tierra y sale "¡Se escapó!" en el camino, con un temblor fuerte. La derrota dice "¡Creeper se escapó!" |
| Elk Cloner se prepara (T-026) | En las rondas 5 y 6 del brote 2 (y en la preparación de la 7), de pie sobre el suelo corrupto escribiendo su poema: el pergamino se llena de tinta con lo que lleva (`bossLoadProgress`) y la pluma va por donde escribe. A cada tropa acelerada le vuela una nota dorada al agujero de su carril |
| `shout` de Elk Cloner (T-026) | Se yergue de golpe, suelta notas y lo dice rimando en su bocadillo de pergamino ("¡Copycat, en formación: que empiece la función!") |
| `verseWarned` y `sang` de Elk Cloner (T-026) | Como los del Minstrel: se hincha tomando aire (del estado, `recitePose`) con su cara de ojos cerrados y suelta el verso con la cara de recitar (la ventana del disquete muy abierta). Su verso es más grande. Una de cada tres veces dice un verso en su bocadillo |
| `poemWarned` (T-026) | Dice uno de sus versos del poema y suelta notas y un anillo dorado; en el centro del césped sale "¡Poema entero!" en dorado. Mientras dura el aviso (del estado, `poemWarning`): se hincha y tiembla, echa la cabeza atrás con los ojos muy abiertos, le brilla un halo dorado detrás, sobre la cara va la cuenta atrás y en los cinco carriles se va encendiendo un pentagrama dorado, de él hacia las plantas, con notas que avanzan |
| `grenadeLanded` (T-021) | La granada del poder bota al caer, levanta tierra con una onda clara, enciende la mecha (cara de "allá va", chispas) y aparecen su cuenta atrás ("2", "1") y su alcance en el suelo, que late. Mientras cuenta (del estado, `fuseMs`) tiembla, se hincha y parpadea cada vez más rápido |
| `grenadeExploded` (T-021) | Destello, bola de fuego, llamas, brasas, granos de granada que saltan en abanico (`fx.arils`), humo, onda roja en el suelo del tamaño de su alcance (mayor que el de la mina) y un chamuscado que se apaga. Los alcanzados saltan (`blasted`) y la cámara tiembla algo más que con la mina |
| `iceMelted` (T-021) | El bloque de hielo se hunde en un charquito azul que se seca, con vaho y unos copos |
| `poemRecited` (T-026) | Se lanza con la cara de recitar, con una lluvia de notas, destellos, dos anillos (dorado y magenta) y un temblor de cámara; nacen cinco versos dorados, uno por carril |
| `enemyKilled` de Elk Cloner (T-026) | Se deshace como un gusano (la cornamenta sale volando), con muchas notas, píxeles y destellos, dos anillos (dorado y granate) y un temblor fuerte. Caen todos a la vez y los versos en vuelo se apagan (`verseGone`). Sale "¡Elk Cloner, silenciado!" |
| `enemyEscaped` de Elk Cloner (T-026) | Dice "Fin del poema y del jardín. Firmado: Elk Cloner.", se mete bajo tierra y sale "¡Se escapó!". La derrota dice "¡Elk Cloner cruzó el jardín!" |
| `retreatStarted` (T-051) | Morris pone cara de "¡uy!", dice "¡Perdón, perdón! ¡Ya me voy!" y se da la vuelta botando; retrocede mirando a la derecha. Darse la vuelta, retroceder y lo que sigue sale del estado (`retreatPose`, como `jumpPose`): la escala horizontal pasa de 1 a −1 |
| `burrowed` (T-051) | Dice una de sus frases de siempre, levanta tierra y terrones, y se hunde encogiendo hacia la tierra (como al salir por el agujero, pero al revés). Un montículo de tierra con dos gusanitos asomando (`MORRIS_TEX.mound`) cruza al carril nuevo levantando tierra; la barra dice "Bajo tierra" |
| `surfaced` (T-051) | Sale del montículo creciendo, ya mirando a la izquierda, con tierra, terrones, un anillo ámbar en el suelo y un temblor suave. Poco después, lo que recupera (RT-06, RT-07): "+30 % de vida" en el verde de curar de recolocar, sobre su cuerpo, con destellos y un brillo verde; su barra sube y la barre un destello verde, y la marca del 30 % queda gastada. Desde entonces deja polvo detrás de la cola (con extras) y su barra dice "¡Con prisa! · +40 %" |

- **Velocidad del juego (T-048).** A ×1,5 y ×2 la escena da a las reglas más tiempo de juego por fotograma; lo que sale del estado (pasos, saltos, cuentas atrás, avisos, barras) se acelera solo. Las animaciones de cada evento, el decorado, los bocadillos y las monedas del suelo van con el reloj de la escena, en tiempo real. Una animación fija que tenga que durar lo que una regla se divide por la velocidad (`this.speed` en `BoardScene`): el salto del jefe desde donde se prepara (`leapTo(foot, OMEN_LEAP_MS / speed)` y la espera de su vista) y el bocadillo del poema de Elk Cloner (`poemWarn(warnMs / speed)`). Un efecto nuevo atado a una duración de las reglas hace lo mismo, o mejor, se pinta desde el estado.

- **Lo que dura, sale del estado, no de un evento.** La quemadura (`enemy.burn`), la ralentización (`enemy.slow`), la cuenta atrás de la mina (`mine.fuseMs`) y, desde T-021, la curva de la granada (`grenade.flightMs`), su cuenta atrás (`grenade.fuseMs`) y el hielo que se derrite (`ice.ms`) se leen en `sync`. Así una partida que se continúa (cambio de calidad) se pinta igual sin repetir eventos.

- **Varios efectos en el mismo sitio.** Varias plantas pueden dar a la vez al mismo gusano. Los efectos que se repiten mucho (impactos) van pequeños y translúcidos para no tapar la cara del enemigo.

## 7b. Enemigos en pantalla (antes, dentro de la sección 7)

- **Gusano quemado.** Mientras `enemy.burn` existe: dos llamas titilan sobre la cabeza y el lomo, el cuerpo tira a rojo (tinte aditivo `WORM_LOOK.burnTint`) y cada 0,7 s pone cara de "ay" y suelta brasas, para que se vea que sigue perdiendo vida. Si muere quemado, queda tostado y humea.
- **Acorazado (T-007).** Es el gusano, un 12 % más grande, con casco de acero (`TEX.armorHelmet`, del tamaño de la cabeza para ir encima) y una placa por anillo (`TEX.armorPlate`), solapadas de la cola a la cabeza.
  - Las placas que lleva salen de su vida en `sync`: con el 75 % se le cae la primera, y así hasta la cuarta. Cada una sale despedida girando como una copia suelta, con esquirlas de acero (`fx.scrap`). En una partida continuada se quitan sin animar.
  - Mientras le quedan placas, cada semilla que le da saca un par de esquirlas. Al morir le sale volando el casco.
  - El destello, el quemado y el frío tiñen también la armadura.
- **Escupidor (T-007).** El mismo cuerpo en rosa chicle (`WORM_PALETTES.spitter`), con la boca de piñón y una gotita de moco colgando.
  - Mientras carga (los últimos 650 ms antes de escupir, `WORM_LOOK.spitChargeMs`) se yergue más que al morder e hincha los mofletes como globos (`TEX.spitterHeadCharge`).
  - El escupitajo (`SpitView`) sale de la boca aunque la lógica lo saque del centro, vuela bombeado a lo largo de su alcance y gira un poco. Moco con mezcla normal y contorno oscuro: sobre el césped, lo aditivo se quedaría blanco.
- **Tropas del brote 2 (T-025).** Las del brote 1 con otra cara, para que se distingan de un vistazo, y el Minstrel:
  - **Copycat:** el gusano en aguamarina con las luces moradas (una copia en negativo del gusano) y el Copycat escupidor en amarillo limón, con su boca de piñón; los dos llevan a la espalda un disquete de 5¼ (`TEX.floppy`: funda negra, etiqueta blanca con dos rayas, aro metálico y ventana con el disco), de pie sobre el lomo y siguiendo la joroba (`WORM_LOOK.pack`). El Copycat acorazado es el Copycat con casco y placas de plástico de disquete, cada pieza con su etiqueta (`TEX.floppyHelmet`, `TEX.floppyPlate`; la misma pintura que la de acero con otro material, `ArmorLook`). Al morir, el disquete sale volando como el casco del acorazado.
  - **La copia:** la misma figura al 62 % (`CLONE.size`), sin disquete, algo transparente y cada 1,7 s un parpadeo de interferencia: tiembla de lado, se apaga un instante y, con `quality.extras`, suelta algún píxel. Su aura (T-030) va a su tamaño.
  - **Minstrel:** rojo amapola con las luces verdes, sin antena y con un gorro de fieltro morado con cinta dorada, la punta hacia delante, el ala de atrás doblada y una pluma que sube hacia atrás por encima de la medallita (`TEX.minstrelHat`, en un lienzo más alto que la cabeza, `HAT_SIZE`). Caras: tranquila (sonrisa de ir a cantar), tomando aire (ojos cerrados de gusto y mofletes hinchados) y recitando (boca muy abierta y redonda), además de la dolorida. Mientras toma aire se yergue y se hincha hasta un 16 % (`WORM_LOOK.minstrel`).
  - **El verso** (`TEX.verse`): tres arcos de sonido magenta, abiertos hacia el Minstrel, el de delante grueso y los de detrás cada vez más finos, con contorno morado oscuro y mezcla normal (aditivo, sobre el césped, se quedaría blanco). Vuela a la altura de las plantas, delante de las de su carril, respirando y soltando notas detrás (`fx.note`, al ritmo de `ambientDelay`). Las notas (`TEX.note`) son corcheas doradas con contorno oscuro.
- **Creeper (T-008).** El cuerpo de un gusano 1,7 veces mayor, hecho de ordenador antiguo: cabeza de monitor de carcasa crema, visto un poco de lado, con la cara en la pantalla en fósforo verde (ojos con pupila de píxel y líneas de barrido) y una antena con luz roja; anillos de carcasa con rejilla y una lucecita verde.
  - Caras (`TEX.creeperHead*`): tranquila, mordiendo (y agachado o en el aire) y dolorida (ojos apretados y una franja de interferencia). En la fase 2, las mismas en rojo con cejas de enfado (`angryHead` en `KIND_LOOK`). Al pasar a la fase 2 echa humo, sale un anillo rojo, tiembla la cámara y dice "¡GRRR! ¡AHORA VAS A VER!".
  - **El salto sale del estado** (`jumpPose` en `wormView.ts`, con `Enemy.jump`): agachado, se aplasta y tiembla; en el aire, sube en curva entre los dos carriles (más alto cuanto más lejos salta), cambia de tamaño y profundidad con el carril y su sombra se encoge en el suelo.
  - **Aviso (J-01):** mientras se agacha, una diana roja late en el suelo del carril de destino, una curva de puntos avanza hacia ella por encima de las plantas y un "!" da saltitos sobre la diana. Mientras vuela, la diana se cierra donde va a caer.
  - **Bocadillo de terminal:** fondo de pantalla, borde y letras de fósforo (rojo en la fase 2), con un cursor que parpadea. Sigue a la cabeza; si a la derecha no cabe en la pantalla, se abre a la izquierda.
  - **Luz de la antena:** un brillo que parpadea, más deprisa en la fase 2. Solo con `quality.glows`.
- **Creeper preparándose (T-008, `CreeperOmen`).** En la ronda 5 y en la preparación de la 6 (T-082; antes, de la 7 a la 9, y de la 8 a la 10 antes de T-047), enroscado en `OMEN_SPOT` (suelo corrupto, detrás de los agujeros, dentro del diseño de 1600 × 900). Respira, cabecea, suelta píxeles (`ambientDelay`) y tiene un halo verde que late (solo con `quality.glows`). En su pantalla, "CARGANDO" y una barra que se llena con las rondas (`bossLoadProgress`). Al aparecer brota del suelo y dice "CARGANDO… ¡YA CASI ESTOY!". Al empezar el combate salta en curva al agujero del carril del centro y el Creeper de verdad sale del suelo al caer.
- **Enemigo con nivel (T-009).** El de nivel 1 se ve como siempre. Desde el 2 lleva en la nuca la medallita de las disparadoras (la misma textura, `medalTexture`, con sus colores por tramo) y es un 1,8 % más grande por nivel (`WORM_LOOK.medal` y `growthPerLevel`). La medallita va en el contenedor del gusano, sigue a la cabeza y se inclina un poco con ella; en el acorazado va sobre el casco. El Creeper no lleva.
- **Aura de los tramos de nivel (T-030).** Desde el nivel 5, los gusanos, acorazados y escupidores (también las copias de Creeper; Creeper no) llevan un aura muy suave del color de su medallita: plata (5 a 9), oro (10 a 14), rubí (15 a 19) y cristal (20, que recorre el arcoíris). Son velos de luz (`TEX.auraVeils`, pintados por `paintAuraVeil`) que suben del suelo por detrás del gusano, se encienden y se apagan un poco por encima de su cabeza, con un halo tenue a los pies, motas que suben y un velo casi invisible por delante. Cada tramo es algo más alto e intenso y lleva más velos. La crea y la mueve su `WormView` (`wormAura.ts`; tramo, medidas y pintor en `wormAuraArt.ts`, con test) sin tocar su dibujo: sigue a sus pies (`ground()`) y a su profundidad, avanza con lo que pasó desde el último `sync` (así se para con la pausa) y se apaga al morir o escaparse. Los velos van con transparencia normal: la luz aditiva sobre el césped verde cambiaría el color del tramo (el rubí saldría amarillo); el halo y las motas, aditivos si hay brillos. Por nivel gráfico (`QualityProfile.auras`): en Bajo no hay aura; en Medio, solo los velos de detrás y el halo; en Alto y Ultra, entera. Sale también en la portada y, quieta, en la foto de la ficha (`portrait.ts`). Se eligió entre cuatro propuestas en `/proposals/gusanos.html`.
- **Gusano acelerado (T-008).** Mientras `enemy.haste` es mayor que 1: rayas de velocidad verde neón con borde oscuro detrás de la cola (`TEX.hasteStreak`), que titilan mientras avanza y se apagan si se para. Ondula más deprisa sin código extra, porque ondula según lo que avanza.
- **Gusano frenado (T-005).** Mientras `enemy.slow` existe: cristales de escarcha en la nuca y la cola, el cuerpo tira a azul frío (tinte multiplicado `WORM_LOOK.chillTint`) y cada 0,9 s tirita y suelta un copo. Ondula más despacio sin código extra, porque ondula según lo que avanza. Si muere frenado (y no ardía), queda congelado y se rompe en esquirlas.
  - Quemado y frenado a la vez: se ven las llamas y la escarcha (no se tapan: llamas en la coronilla y el lomo, escarcha en la nuca y la cola), con el cuerpo azul.

## 7c. Las puertas en el césped (T-093)

El rasgo del brote 9: por ellas salen tropas en mitad del tablero. Las lleva `DoorStage` (`scenes/board/doorStage.ts`, dentro de `BossStages`), una `DoorView` por carril; las texturas (`doorTextures.ts`) solo se pintan en un brote que las tiene.

- **Todo sale del estado** (`DoorPose`: marcada, levantada o abierta), no de los eventos: la marca se desliza sola al sembrar o arrancar, y una partida cargada a medias sale ya como estaba. Del evento solo sale el destello de cada tropa que cruza (`doorUsed`).
- **La marca** es un marco de tiza lila con borde de tinta y el ojo de una cerradura, con la puerta transparente encima: se lee en el césped claro, en el suelo oscuro del brote 9 y en Bajo, sin brillos.
- **No tapa el carril de atrás:** va al 90 % de su tamaño (`DOOR_LOOK.standing`) y apoya a 0,56 del carril, por detrás de las plantas (0,62) y de quien sale (0,64).
- **La luz:** pintada en el suelo en todos los niveles; el halo que late y el destello, solo con `quality.glows`.
- **Otra propuesta** (`DOOR_DESIGN` en `doorArt.ts`) cambia el tablero y la foto de la ficha a la vez.

### La pelea de Nimda en ellas (T-094)
- **Reparto:** él es `NimdaView` (figura en `nimdaFigure.ts`, arte en `nimdaArt.ts`); las puertas, las tablas y el temblor de la cámara los lleva `DoorStage` con los eventos de `doorFight.ts`.
- **Si se asoma, está dentro o va a pie sale del estado** (`Enemy.doorFight`): una partida cargada a medias se ve igual. De los eventos salen lo que dice, el temblor de la puerta (`DoorView.knock`) y las tablas (`DoorView.boardUp`).
- **Asomado se recorta con el marco:** lo que queda dentro de la puerta no se ve por fuera. Apoya a 0,58 del carril, por delante de la puerta y por detrás de lo que sale de ella.
- **El de la ronda 7 es la misma vista** con un enemigo que no está en la partida (`omenEnemy`): lo pinta y lo quita `DoorStage`, no `BossOmen`.
- **Las tablas van en madera clara con borde de tinta** para que se lean sobre la puerta casi negra, en Bajo también. Se van solas a los 2 s; la casilla queda libre desde el portazo.

## 7d. El reinicio (T-100)

El rasgo del brote 10: lo que cae mientras Sasser cuenta se levanta. Lo lleva `RebootStage` (`scenes/board/rebootStage.ts`, dentro de `BossStages`); las vistas están en `rebootView.ts`, el dibujo en `rebootArt.ts` y las texturas en `rebootTextures.ts`, que solo se pintan en un brote que lo tiene.

- **Todo sale del estado** (`RoundState.reboot` y `Enemy.risen`): los farolillos encendidos, las siluetas, el temblor del último segundo y la señal de quien ya se levantó. Una partida cargada a mitad de la cuenta se ve igual. De los eventos salen los dos rótulos, el apagón y cómo se ponen de pie (`EnemyView.getUp`).
- **La silueta** es la propia tropa tumbada, en tinta y con borde ámbar (`REBOOT_INK`), con la señal de encendido encima. Se compone con las piezas de su foto (`piecesFor`): una tropa nueva la tiene sin dibujar nada. No se parece a la mina (color y cara), al suelo al rojo de Chernobyl (la casilla entera) ni a la tiza lila de Nimda.
- **La señal de quien ya se levantó** es un aro ámbar a trozos en el suelo, con la señal de encendido tachada delante.
- **Sasser asomado** (rondas 5 a 7 y la preparación de la 8) es `SasserOmen`, al fondo a la derecha y por detrás de todas las tropas, con la misma figura que en la pelea. Los ocho farolillos tienen que caber en 16:9 y verse bajo el letrero de la ronda en 568 × 320.
- **El apagón** (`Blackout`) es un solo fundido, a oscuro y de vuelta, de un segundo, y no llega a negro. Con "reducir movimiento" (`reducedMotion`) baja menos la luz y no tiembla nada. Nunca un parpadeo ni un destello.
- **Los brillos** de los farolillos, solo con `quality.glows`: encendido y apagado se distinguen por el color en todos los niveles.

### La pelea de Sasser (T-101)
- **Reparto:** él es `SasserView`, su cuerpo en pantalla `SasserFigure`, dónde va cada pieza `sasserRig.ts` (sin Phaser, con test), el arte `sasserArt.ts` y las texturas `sasserTextures.ts`. `RebootStage` le dice en qué está (`setFight`) y lleva las siluetas y el apagón.
- **La postura cuenta la pelea:** anda estirado, se yergue para contar y se tumba aturdido. Sale del estado (`RoundState.rebootFight`), así que una partida cargada a medias se ve igual; de los eventos salen lo que dice, las chispas y los rótulos.
- **Los farolillos son la cuenta y no se tapan:** el pico de su bocadillo sube por encima de la luz más alta (`bubbleAt`).
- **Cancelar:** revientan las luces encendidas, un destello, las siluetas se deshacen (`FallenView.crumble`) y, si se estaba yendo la luz, vuelve (`Blackout.lift`).
- **Su barra** (`BossBar`, `.is-reboot-*`): el medidor ámbar va por pasos (`CANCEL_STEPS`), para no mandar un aviso a React con cada semilla.

## 7e. La línea de luz (T-108)

El aviso de quien apunta de lejos: Spotter y Blaster. La de Spotter la lleva `SnipeStage` (`scenes/board/snipeStage.ts`) y la de Blaster, `RoofStage` (abajo), las dos dentro de `BossStages`; la vista es `AimLineView` (`view/aimLineView.ts`) y el dibujo, `aimLineArt.ts`.

- **Todo sale del estado** (`Enemy.aim` y `aimProgress`): la línea, la mirilla y lo que se ha cerrado el aro. Una partida cargada a mitad de apuntar se ve igual, con la línea ya tendida. De los eventos solo sale el disparo (`sniped`).
- **Dónde acaba** lo dice `snipeEnd`, en cada fotograma: si se siembra un escudo en medio, la línea se acorta y la mirilla se corre a su casilla antes de que dispare.
- **Sin parpadeo y sin depender del color:** es crema con el borde oscuro, engorda un poco según carga, y lo que queda lo cuenta el aro. Se lee en gris y sobre el césped, la calle y las plantas.
- **Fina a propósito:** con cinco a la vez se tiene que ver el tablero. `thickness` la engorda para quien lo necesite (Blaster).
- **Profundidad:** la línea, por encima de tropas y plantas y por debajo de las monedas; la mirilla y el aro, en el suelo.

## 7f. Las azoteas de Blaster y lo que duerme (T-110)

- **Reparto:** `RoofStage` (`scenes/board/roofStage.ts`, dentro de `BossStages`) pone una azotea por carril y lleva a la pantalla su turno, desde el estado; `BlasterView` es él, `BlasterFigure` su cuerpo, `roofView.ts` las azoteas, el arte `blasterArt.ts` y `roofArt.ts` y las texturas `blasterTextures.ts`. Solo se pintan en su brote.
- **Dónde van:** detrás de los agujeros (x 10,05) y por detrás de las tropas que salen. Para las reglas él está en la última casilla; en pantalla, en su azotea, y las semillas llegan hasta allí.
- **Las rondas 5 a 7 y la pelea usan la misma figura.** De paseo no lleva barra; se puede abrir su ficha (`isOnRoofs`).
- **Dos blancos, dos líneas** desde el mismo catalejo, con su `thickness`.
- **Dormida:** `NapStage` (`scenes/board/napStage.ts`) mira el estado y pone y quita lo de cada pieza. El párpado y la cabeza caída son de `PlantView`; la cuerda floja, de `CrossbowView` (`setAsleep`); la burbuja con su anillo, `NapView` (`view/napView.ts`, arte en `napArt.ts`). La burbuja va junto al cañón: más arriba tapa la cara de la planta del carril de encima y parece suya.
- **Sin destellos ni parpadeos.** Con "reducir movimiento" la burbuja está quieta y solo baja el anillo.

## 7g. Las que vuelan (T-117)

Dropper, y lo que venga por arriba. Su carpeta es `view/flyers/`: el arte de cada propuesta, `flyerView.ts` (ella), `payloadView.ts` (la carga que cae) y `catalog.ts` (cuál usa el juego). La etapa es `FlyerStage` (`scenes/board/flyerStage.ts`), dentro de `BossStages`.

- **Que se lea su carril:** el cuerpo va alto (`FLYER_LOOK.altitude`), así que en pantalla cae sobre los carriles de atrás. Lo que dice cuál es el suyo es la sombra en el suelo, que no se mueve arriba y abajo con el vuelo, y el aro de la carga.
- **Se distingue de la que salta:** entra por arriba, no por el agujero, y no baja nunca. Al irse, sube.
- **Lo que le queda se ve:** las tuercas asoman del saco y falta una por cada una soltada (`Enemy.load`). Cae la última de `spots`.
- **La carga sale del estado** (`MatchState.payloads`): su altura, la sombra que crece y el aro que se cierra. Una partida cargada con una tuerca en el aire se ve igual. De los eventos salen soltarla, el golpe y el fallo.
- **El aro es de cinta de obra** (naranja y blanco, con contorno oscuro): se lee sobre el césped, la calle y en gris, y va en el suelo, debajo de la planta.
- **Con "reducir movimiento"** no bate las alas, no se mece ni sube y baja; la tuerca cae sin girar y el aro no se cierra: solo se marca.
- **Sin escarcha ni llamas:** el hielo y el fuego no le llegan. Si algún día le llegan, hay que dibujarlas.

## 7h. Los picados de Slammer (T-123)

Su carpeta es `view/slammer/`: el arte de cada propuesta (`aviatorArt.ts`, `waspArt.ts` y `fleaArt.ts`), `slammerFigure.ts` (su cuerpo), `slammerView.ts` (él y sus copias), `diveFx.ts` (lo de alrededor), `slammerFlyby.ts` (la pasada de la ronda 4) y `catalog.ts` (cuál usa el juego). La etapa es `DiveStage` (`scenes/board/diveStage.ts`), dentro de `BossStages`.

- **Todo sale del estado** (`Enemy.dive`): por dónde va, la sombra, la raya y el anillo. Una partida cargada a mitad de un picado se ve igual. De los eventos salen el rebote, el aplastón y la copia.
- **La sombra va dos veces:** entera en el suelo y su borde, amarillo con halo oscuro, por delante de lo sembrado. Con el jardín lleno, la planta de delante tapa la del suelo, y son solo 0,7 s.
- **La raya es lo que se ve caer,** no él: es diminuto. Se apaga al acabar la caída, y no solo al tocar el suelo: una copia vuelve arriba en cuanto golpea.
- **Rebotar y aplastar no se parecen, tampoco en gris:** el rebote es una estrella blanca en alto, sobre el paraguas; el aplastón, tierra y una grieta oscura en el suelo.
- **A qué altura lo para el paraguas** lo dice `umbrellaSpot` de la pieza cubierta: no todas miden lo mismo.
- **Mareado,** estrellas y un anillo que se vacía con lo que le queda. Es la misma cuenta que la línea de su barra.
- **La copia es la misma figura** con otra piel (`coat`): violeta pálido y más pequeña. No se tiñe.
- **Con "reducir movimiento"** no bate las alas ni se mece, y la sombra sale ya con su tamaño.

## Listas de comprobación

### Enemigo nuevo
Ejemplos: el acorazado y el escupidor de T-007, en `wormView.ts` (`KIND_LOOK`).
- [ ] Forma y color propios que se lean de un vistazo, con cara simpática aunque sea un virus.
- [ ] Su pintor en un `*Art.ts` sin Phaser y su textura registrada en `textures.ts`, con origen en los pies y sombra.
- [ ] Animaciones de entrada (sale del agujero de su carril, `SCENERY.holeX`), avance, mordisco, golpe recibido (destello o retroceso) y muerte (encoge y suelta partículas).
- [ ] Sus reglas están en `stepCombat` con su evento y su test; la vista, en un módulo como `wormView.ts`, sigue al estado en `sync` y anima cada evento (sección 5). Si no es un gusano (un bicho, como los del brote 3), en `bugView.ts`, con su montaje en `bugArt.ts`, y lo crea `createEnemyView`. Las tropas de la ciudad (T-098) tienen su carpeta, `cityTroops/`: qué dibujo es cada una, en `kinds.ts`; su vista, `CityTroopView`; su disparo, `citySpitView.ts`, que sale de donde diga `muzzle()`.
- [ ] Se mueve en coordenadas de tablero y se pinta con `toScreen`, `cellWidthAt` y `entityDepth`.
- [ ] Tiene su `reward` en `ENEMIES`, y al morir la escena llama a `rewardKill(punto, tipo)`.
- [ ] Con nivel (T-009): de nivel 2 en adelante lleva la medallita en la nuca y no le tapa la cara; desde el 5, el aura de su tramo (T-030), que sale sola si usa `WormView`.
- [ ] Su vida y su daño salen de `enemyMaxHp` y `enemyDamage`, que ya llevan la fuerza de todos (T-010) y la curva de nivel (T-035): nada de usar `ENEMIES[tipo].hp` como vida real.
- [ ] Tiene ficha (T-010): nombre, subtítulo y cómo funciona en `entityInfo.ts`, su tono en `InfoTone` y en `.info-card.tone-*` de `src/styles/info.css`, y su caja de doble clic (`contains`) le cubre cabeza y cuerpo. La foto sale sola de su `KIND_LOOK` (desde T-025); la de las tropas de la ciudad, de `cityPieces`, y la de las que vuelan, de `flyerPieces`.
- [ ] Si ataca de una forma nueva (`attack` en `ENEMIES`, como el verso del Minstrel de T-025): su rama en `stepCombat`, su texto en la ficha y su reposo en `engagedX` (portada).
- [ ] Partículas según el nivel gráfico; probado en Bajo y en Ultra.
- [ ] Se mueve con el reloj y los tweens de la escena: con el menú de pausa abierto se queda quieto.
- [ ] Suena: sus ataques y su muerte siguen la lista "Sonido nuevo" (si muerde o escupe como los de ahora, ya suena).
- [ ] Su dibujo sale de texturas (no de un `Graphics` dibujado en la vista): así se puede teñir si otro brote la recluta (T-041, ADR-0024). Si la vista elige sus texturas, las pide con `variantTexture` (como `BugView`) o con `variantLook` (como `WormView`), y la foto de la ficha marca sus piezas como propias (`own`).
- [ ] Sale en el catálogo `/catalog/tropas.html` (T-040, ADR-0023) en cuanto está en el guion de un brote; mientras no salga en ninguno, en "Sin brote" (T-098), y `roster.test.ts` dice cuáles se espera ahí: probado ahí andando en sus tres niveles, con cada botón, y su ficha y su tabla por nivel. Si tiene propuestas de diseño, van en una página de `proposals/`.

### Tropa que vuelve en otro brote (T-041, ADR-0024)
Ejemplo: las once tropas de los brotes 1 a 3 en el brote 4 (Morris).
- [ ] No se duplica: el brote que la recluta pone `recruits: true` en `OUTBREAKS` y la saca en su guion con su tipo de siempre. Sale con la variante del brote (`troopVariant`, `Enemy.variant`).
- [ ] El brote tiene su tinte en `VARIANT_TINTS` (`troopTint.ts`; si falta, falla su test), igual para todas sus tropas. Si hay que elegirlo, sus tres propuestas en `TROOP_TINTS` con su `recruiter` (letras A, B y C) y se comparan en `/proposals/variantes.html`, que tiene un botón por brote. No se puede confundir con el tinte de otro brote que recluta (un test mide la distancia con el de Morris).
- [ ] Puesta al lado de su original, se distingue a simple vista en las once tropas (el test lo mide con su color de cuerpo) y sigue pareciendo ella misma: misma silueta, cara simpática, blancos de los ojos blancos.
- [ ] Ni el tono del frenado (azul) ni el del césped y las plantas (verde): un estado o una planta no se pueden confundir con la variante.
- [ ] El aura de nivel 5 y 10, la medallita, las llamas, la escarcha, la silueta del oculto y la copia de un Copycat se siguen leyendo (MT-05): probado en la galería en Bajo y en Ultra. Si algo no se lee, se ajusta el tinte, no el aura ni el estado.
- [ ] Su ficha dice quién la reclutó ("Reclutado por Morris") y su foto sale teñida.
- [ ] En su brote de origen se ve igual que antes.
- [ ] Sale en el catálogo de tropas con su variante (el escenario va en páginas de cinco carriles si el brote saca más tropas).

### Jefe nuevo (T-032, T-026)
- [ ] Su tipo en `BossKind` y `BOSS_KINDS` (`enemyStats.ts`): así no tiene nivel, si cruza se pierde y al caer cae todo, sin copias. Su vista, en `createEnemyView`, y la de cuando se prepara (con `setProgress`, `zap`, `command`, `leapTo` y `vanish`), en `createBossOmen` (`bossView.ts`); si dice frases, en un `BossBubble` con su estilo, y su grito a la escolta en `bossShouts`.
- [ ] Sus textos por jefe: `victory.title` y `victory.hint`, `defeat.bossTitle`, `bossText` y `bossHint`, `board.bossDown` y `boss.caught` (sin ellos no compila), y su barra (`BossInfo`, `.boss-bar.is-<jefe>`, `.round-info.is-boss-<jefe>`).
- [ ] Lo que cuenta Boxer del virus de verdad, en `story.lore.<brote>` de `es.ts` y `en.ts`: `line`, una línea que avisa de que llega (sale con la escena en pausa, antes de que el jefe entre); `card`, lo completo para su ficha. Sin ellos no compila. No hace falta tocar componentes ni `stories.ts`: la viñeta (`lore:<brote>`) y su título ("El Creeper de verdad") salen solos.
- [ ] Su guion pone al jefe a prepararse (`bossPreparing`) en la ronda en que debe hablar Boxer; si no, habla en la del combate. La ronda del combate no lo lleva nunca, o seguiría asomado mientras pelea (test en `rounds.test.ts`, T-089). Si no se prepara a la derecha (Nimda, T-094, que se asoma por sus puertas), `isBossPreparing` lo deja fuera y su etapa lo pinta con la vista de siempre.
- [ ] Probado: la viñeta a 1600 × 900 y a 568 × 320, y su ficha con lo de Boxer al pie.
- [ ] Sus propuestas de aspecto en `/proposals/jefes.html` (T-026), junto a los demás jefes.
- [ ] En el catálogo `/catalog/jefes.html` (T-040, ADR-0023): sus acciones (`BOSS_ACTIONS` y `DEMO` en `bossLabScenes.ts`) y su entrada en `BOSS_NUMBERS` y `ENRAGES` (`src/dev/catalog/bosses.tsx`; si falta, no compila). Probado: su ficha en sus fases, los grupos de su ronda y sus números.

- [ ] Si saca enemigos mientras vive (los gusanos de Morris, T-042), salen por los agujeros desde `stepRound`, por la cola del tope (ADR-0025), y la vista anima que se le sueltan.
- [ ] Si su pelea va por fases que también cambian a las tropas (la marea de Code Red, T-089): el reloj va en `RoundState`, `stepRound` lo avanza y cuenta los cambios con eventos, y el combate y la inmunidad lo leen de ahí. La escena lo lleva a la pantalla desde un archivo propio (`tideStage.ts`), y cada vista de tropa cambia de color con `EnemyView.ebb`, cambiando de textura, nunca con `setTint`. La barra del jefe lo enseña a saltos (`TIDE_STEPS`), que el CSS une, para no avisar al HUD en cada fotograma.
- [ ] Si está en el tablero desde la ronda 1, dormido (Michelangelo, T-056; Melissa, T-065): su entrada va en `SLEEPERS` (`core/sleepers.ts`), con sus números en `balance`, y su vista la monta `SleeperStage` (`scenes/board/sleepers.ts`) con su casilla marcada (`SleeperMark`). No se prepara a la derecha (`isBossPreparing` no lo pide; `bossPreparing` en su guion solo dice en qué ronda habla Boxer), su grupo en el guion lo despierta en vez de sacarlo, mientras duerme no cuenta para acabar la ronda (`isAsleep`) y lo que hace entre rondas (aparecer, la casilla marcada, saltar) va en `stepRound` con sus `RoundEvent`. Su casilla marcada (`RoundState.landing`) se ve a 568 × 320.

### Rasgo de brote (T-042: la sobrecarga, ADR-0025)
- [ ] Su regla en `core`, puesta por un dato del guion del brote (`overload` en `OUTBREAKS`), con test: en los brotes que no lo tienen no cambia nada.
- [ ] Lo que se puede calcular del estado no se guarda (lo llena que está la barra); lo demás va en `MatchState` y sube `SAVE_VERSION`.
- [ ] Si cambia lo que avanzan los enemigos, por su paso (`pace` en `substep`), multiplicando con el acelerado y el hielo.
- [ ] Se ve en el HUD (React, por `EventBus`: `OverloadBar`) y en el tablero (las rayas del acelerado y un rótulo), se oye (lista "Sonido nuevo") y se explica en una línea la primera vez (su aviso de ronda y la línea bajo la barra).
- [ ] Si le quita algo a una carta (la inmunidad, T-088), la carta lo dice antes de gastarla: una marca en la esquina y una línea con ella cogida, que no pise "Empieza en" ni el aviso de ronda en compacto.
- [ ] Probado a 1600 × 900, 812 × 375 y 568 × 320: no tapa la bandeja ni la barra del jefe.
