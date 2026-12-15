# Mecánicas: menús, progreso e historia

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Menú de inicio, Invernadero y ruta, progreso permanente, semillas, engranajes, Laboratorio de Patty, Taller de Ada, nivel base, jugadores, tours, viñetas y nombre del jugador.

### Menú de inicio y partida guardada (T-011)
Decisiones I-01 a I-12 cerradas el 20 nov 2026.
- **Al abrir el juego sale el menú de inicio:** el título "Rebrote" con su lema arriba a la izquierda, debajo una portada en movimiento (Creeper, gusanos y plantas en plena batalla, sin desplazarse) y a la derecha el menú. Sin haber vencido a Creeper: nueva partida, continuar, opciones y créditos. Con Creeper vencido: continuar (lleva al Invernadero, T-019), opciones y créditos. "Jefes" ya no está: lo sustituye la ruta de brotes. Encima de todo, quién juega y el botón para cambiar de jugador (T-034).
- **Portada:** la batalla responde al clic (la planta dispara, el gusano se queja, Creeper habla y la mina explota y vuelve a brotar). Es solo aspecto: no cuenta para nada.
- **Nueva partida** empieza en la preparación de la ronda 1. Si hay una partida guardada, antes pide confirmar que se borrará, y dice que el progreso permanente se conserva (T-017).
- **Partida guardada:** una por jugador (T-034). Se guarda sola, sin botón:
  - al empezar la partida y al empezar cada ronda (con su aviso de lo desbloqueado, si aún no se aceptó);
  - en el momento exacto al salir al menú ("Salir al menú" en la pausa) y al ocultar o cerrar la pestaña.
- **Continuar** (antes "Cargar partida"; desde T-019, "Reanudar" en el Invernadero) la sigue donde estaba: ronda y fase, saldo, vidas, plantas, minas, enemigos (también las copias de los Copycat, T-025), balas, escupitajos y versos, y el aviso sin aceptar. El botón dice la ronda, las vidas, las monedas y cuándo se guardó; sin partida guardada está desactivado. Las monedas soltadas en el suelo no se guardan.
- **Al perder o al ganar la partida guardada se borra** (I-04): perder sigue obligando a empezar desde la ronda 1, también si se cierra la pestaña antes de perder (se guardó el momento exacto). La derrota ofrece "Jugar otra vez" y "Menú principal"; la victoria, "Al Invernadero" y "Jugar otra vez" (T-019).
- **Opciones:** idioma, pantalla completa, calidad gráfica, tours de ayuda (T-013) y FPS, las mismas en el menú de inicio ("Opciones") y en la pausa ("Ajustes"). Son del aparato, no del jugador (T-034, PF-03): cambiar de jugador no las toca. "Borrar progreso" (T-017) ya no está en Opciones: lo sustituye "Borrar jugador" (T-034).
- **Idiomas:** español e inglés en todo el juego. Por defecto, el del navegador si es uno de los dos; si no, inglés. Cambiarlo recarga el escenario y la partida sigue. "Rebrote" no se traduce.
- **Créditos:** autor (Carmine Maggio), desarrollo (Claude, con su logo), estética inspirada en Plants vs. Zombies, arte hecho con código, enemigos basados en virus reales y tecnología, con el aviso de marca de Plants vs. Zombies.
- Una partida guardada con otra versión del juego, o en una ronda que ya no existe en su brote, no se carga (tampoco las de antes de los brotes, T-018).

### Invernadero y ruta de brotes (T-019)
Decisiones R-01 a R-04 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0016.
- **El Invernadero** es el sitio entre un brote y el siguiente. Aparece al vencer a Creeper (R-01): un jugador nuevo va directo a jugar y nunca ve un Invernadero vacío. Se llega desde "Continuar" en la portada (R-02) y desde la victoria.
- **Se ve distinto de la portada (T-036, LP-01 y LP-02):** el título grande dice "INVERNADERO" y, en vez de la batalla, es un refugio: el invernadero atrincherado de noche, con la corrupción fuera y luz cálida dentro. No hay plantas en el jardín. A la izquierda, el Laboratorio de Patty siempre abierto. Hasta T-036 era el jardín con las plantas que el jugador ya tenía.
- **Tiene (LP-03):** a la izquierda, el Laboratorio de Patty (los inventos, T-022, y el vivero con el nivel base de la disparadora, T-023) y, desde que se vence a Melissa, el Taller de Ada en otra pestaña (T-073); en el menú de la derecha, reanudar la partida a medias (con su brote, su ronda y cuándo se guardó), el siguiente brote (el primero abierto sin vencer; si no hay más brotes en el juego, con candado y "Próximamente"), la ruta de brotes y la historia vista; abajo a la izquierda, volver a la portada.
- **Empezar un brote con una partida a medias** pide confirmación y dice cuál se pierde. El progreso se conserva.
- **La ruta** es un camino con un lugar por brote (R-03): los vencidos, superados, con un sello; el que toca, destacado con una flecha; el siguiente en sombra, con su jefe en silueta y un candado; y el destino final, pequeño y a lo lejos. Si el siguiente brote aún no existe, su lugar dice "Próximamente" y, al tocarlo, enseña el aviso de beta (T-044). El suelo está sano hasta donde llegó el jugador y corrupto después. Los brotes van por tramos, uno por acto de la historia (T-058, `routeStretches` con `ACTS`): "El refugio" (brotes 1 a 4), dentro de una valla de jardín, y "El viaje" (desde el 5), afuera. Entre los dos, la puerta del refugio con el cartel "Saliendo del refugio": cerrada hasta vencer a Morris y abierta después, aunque el brote 5 aún no se haya jugado. El lugar "Próximamente" y el destino final van en el tramo del brote que les toca (o en el último).
- **Tocar un lugar** vencido o el que toca enseña abajo su nombre, su jefe, sus rondas y el botón para jugarlo ("Jugar" o "Volver a jugar"); si la partida a medias es de ese brote, "Reanudar" y "Empezar de cero". Los lugares en sombra no se pueden elegir.
- **Teclado:** Tab o las flechas recorren los lugares, Enter elige y Esc vuelve (de la confirmación a la ficha, de la ruta al Invernadero y del Invernadero a la portada).
- **Aviso de beta (T-044, BT-01 a BT-06):** el último brote del juego es el último de `OUTBREAKS` antes del primero en preparación (`lastOutbreak` en `route.ts`): al añadir un brote terminado, el final pasa solo a él. Al vencerlo sale una vez por jugador, tras sus viñetas (al vencer a Michelangelo, las de la llegada de Ada, T-062) y antes de la victoria, "Has llegado al final de la beta. El viaje continúa: mantente a la espera de nuevo contenido. Si te ha gustado, apoya el proyecto.", la línea de que una versión nueva puede reiniciar el progreso (ADR-0014) y dos botones: "Compartir" (la hoja de compartir del aparato o, si no hay, copia la dirección del juego) y "Comentarios" (un correo nuevo para Carmine con el asunto y la versión; por si el aparato no tiene correo, la dirección a la vista para copiarla). Sin conexión, los dos lo dicen en vez de fallar. Lo visto va en el hueco `beta` del perfil con el brote que era el último: con un brote nuevo, quien lo venza lo vuelve a ver. Quien ya había vencido al último lo ve al entrar al Invernadero. En la ruta (el lugar "por llegar") y en la portada (la marca "Beta" junto a la versión) se lee siempre; quien aún no llegó al final lee "Rebrote está en beta". Los enlaces están en `src/game/config/support.ts`.
- **Patty vive en el Invernadero (T-032, VT-05):** asoma por abajo, a la izquierda del panel, sin taparlo. La mitad de las veces que se entra dice una frase corta (cinco que rotan sin repetir la anterior) y tocarla le hace decir otra. Si al entrar sale una viñeta, no saluda. Con la ruta abierta no se ve.

### Progreso permanente (T-017)
Decisiones K-01 y K-02 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0014.
- **Qué es:** lo que el jugador no pierde al acabar una partida. Es de cada jugador (T-034). Hoy, los jefes vencidos, la historia vista (T-031), las semillas (T-020), los poderes comprados, con su nivel y los que se llevan (T-022), el nivel base de la disparadora (T-023), los regalos de consuelo recibidos (T-066), los engranajes y los pasos comprados en el Taller de Ada (T-073). Las cargas de los poderes (T-021) no: son de cada partida.
- **Jefe vencido:** al vencer al jefe de un brote queda apuntado para siempre. Volver a vencerlo no cambia nada.
- **No se pierde** al ganar, al perder ni al empezar una partida nueva. Mientras el juego esté en desarrollo, un progreso guardado con otra versión de su forma se descarta, sin convertirlo (ADR-0014).
- **Se borra con el jugador:** "Borrar jugador" en la pantalla de jugadores (T-034). Hasta T-034 era "Borrar progreso", en Opciones.
- **Si algo falla:** un progreso que no se entiende cuenta como vacío, sin error, y no toca la partida guardada. En una ventana privada o con el almacenamiento lleno, el progreso dura lo que dure la sesión. Con dos pestañas abiertas, cada una escribe en su jugador.
- **Antes de T-017 (K-01):** quien venció a Creeper antes no lo tiene vencido, porque no quedó constancia: tiene que vencerlo otra vez.
- **Exportar e importar (K-02):** no por ahora; se apunta como mejora si el juego crece.

### Semillas (T-020)
Decisiones C-01 a C-05 cerradas el 21 nov 2026. Los valores están en `SEEDS` de `balance.ts` y son PROVISIONAL hasta que existan los precios de la tienda.
- **Qué son:** la segunda moneda. Se ganan en la partida y se gastan fuera de ella (la tienda, T-022, y el nivel base, T-023). Van en el progreso permanente del jugador, nunca en el saldo de la partida. Icono propio (una semilla parda con un brote verde) y color verde: la moneda de la partida es un disco dorado.
- **Ronda superada:** cada ronda superada, menos la última (la del jefe), suma a la partida entre el 75 y el 100 % de su tope, al azar: nunca dan lo mismo (C-02). El tope en el brote 1 es 50. Sale "+N semillas" bajo "¡Ronda N superada!".
- **Premio de estreno (T-047, R9-05):** al superar la ronda 1 del brote 1 se suma además otra tirada del tope de una ronda (`openingBonus` 100 en `OUTBREAKS`), con su propio azar: la ronda 1 da el doble. Compensa la ronda de repaso que se quitó al pasar de 10 rondas a 9. Cuenta como lo de las rondas: da menos en un brote ya vencido, al perder se cobra su 25 % y las vidas lo suben. Sale en otra línea, con destellos, bajo "+N semillas": "¡Premio de estreno! +M". Los demás brotes no lo tienen.
- **Jefe vencido:** entre el 75 y el 100 % de su tope, 500 en el brote 1.
- **Brote ya vencido (C-03):** las rondas y el jefe dan entre el 15 y el 25 % de su tope. Vale lo que diga el progreso al empezar la partida.
- **Premio especial del jefe (T-052, PM-01):** un brote puede tener `victoryBonus` en `OUTBREAKS`: al ganar, suma sus puntos al % del tope de cada ronda superada y del jefe, sin azar (`victoryBonusSeeds`). Hoy solo Morris, el jefe para farmear: 45 puntos la primera vez y 50 al repetir. Las vidas lo suben como lo demás y al perder no da nada. La victoria lo enseña en su propia línea: "Premio especial del jefe (+45 %)".
- **Regalo de consuelo (T-066, CM-01 a CM-03):** un brote puede tener `defeatGifts` en `OUTBREAKS`: perder su pelea final (con el grupo del jefe ya fuera; en el brote 5, con Michelangelo despierto) regala el siguiente de la lista, entero, sin azar y aparte del 25 % de las rondas. Hoy Michelangelo y, desde T-072 (15 dic 2026), Melissa: 500 semillas la primera vez y 800 la segunda; después, nada. Perder antes de que salga el jefe no regala ni gasta regalo. En un brote ya vencido solo vale el primero, los 500: los 800 son solo para quien aún no ha vencido al jefe (T-072, 15 dic 2026; antes valían los dos). Los recibidos se cuentan en el progreso del jugador (`Progress.gifts`, por brote). La derrota lo enseña en su propia línea: "Regalo de consuelo". Como mucho 1300 semillas por jugador y jefe.
- **Regalo de consuelo de los demás jefes (T-068, 14 dic 2026):** un brote sin `defeatGifts` propios regala `SEEDS.firstDefeatGift` (300 semillas) la primera vez que se pierde su pelea final, solo si aún no se ha vencido a su jefe (lo que diga el progreso al empezar la partida, como C-03). Igual que el de Michelangelo: entero, sin azar, aparte del 25 % de las rondas, en la misma línea "Regalo de consuelo" y contado en `Progress.gifts`. Hoy, los brotes 2, 3 y 4. El brote 1 no (`defeatGifts: []`): aún no hay Invernadero. El 5 y el 6 tienen la suya (T-066, T-072).
- **Se cobran al acabar la partida.** Al ganar, todo, y cada vida que queda suma un 10 % de lo ganado en las rondas y el jefe (C-05): con 3 vidas, un 30 % más. Al perder solo se cobra el 25 % de lo que dieron las rondas (C-04): perder da algo, pero poco. Salir al menú no cobra nada: lo sumado va en la partida guardada y se cobra cuando acabe.
- **Cada brote da algo más:** los topes suben un 5 % de los del brote 1 por cada brote anterior (el brote 2, al 105 %; el 26, al 225 %).
- **Siempre en enteros,** redondeando hacia abajo. El saldo no pasa de 999.999.
- **Dónde se ve:** la victoria y la derrota enseñan lo cobrado en grande, de dónde sale (rondas, jefe y vidas; al perder, el 25 % de las rondas), si el brote ya estaba vencido y el saldo nuevo. El menú de pausa dice lo que lleva la partida y que al perder solo se cobra el 25 %. El Invernadero enseña el saldo arriba del panel, y la pantalla de jugadores lo cuenta entre lo que se pierde al borrar a uno.
- **Una sola vez:** lo cobrado pasa al progreso antes de borrar la partida guardada, en una sola escritura con el jefe vencido. Una partida acabada que se recrea (al cambiar la calidad o el idioma) no cobra otra vez, y recargar la página en la victoria tampoco.
- **Para qué tienda está pensado:** artículos normales de 1000 a 2000 semillas y el más caro de unos 10.000. Así queda con el azar:

| Partida (brote 1) | Semillas |
|---|---|
| Vencerlo por primera vez sin perder vidas | De 920 a 1235 (unas 1080) |
| Vencerlo por primera vez con 1 vida | De 778 a 1045 |
| Perder en la ronda 7 sin haberlo vencido | De 64 a 87 (de 55 a 75 hasta T-047: ahora la ronda 1 da el doble) |
| Perder en el combate final sin haberlo vencido | De 83 a 112 |
| Volver a vencerlo sin perder vidas | De 179 a 302 |
| Perder en la ronda 7 de un brote ya vencido | De 12 a 21 |

  Con 9 rondas y el premio de estreno, ganar el brote 1 da lo mismo que con las 10 de antes (T-047). Contando la subida por brote y suponiendo brotes de 10 rondas, las primeras victorias sin perder vidas suman, de media, unas 1080 semillas tras el brote 1, 4600 tras el 4, 13.000 tras el 10 y 45.000 tras los 26 de la ruta (unas 260 rondas); el brote 26 da unas 2400. La tienda debería costar más que eso en total, para que haya que repetir algún brote para comprarlo todo. Perder a propósito nunca da más que volver a ganar un brote ya vencido (hay un test que lo comprueba).

### Laboratorio de Patty (T-022, T-036; antes "tienda")
Decisiones T-01 a T-04 cerradas el 22 nov 2026 (T-01 cambiada por Carmine: los poderes también se mejoran por niveles). Reglas en `src/game/core/shop.ts` y lo que da cada nivel en `src/game/core/powers.ts` (`relocateAt`, `grenadeAt`, `iceWallAt`). Los valores están como PROVISIONAL en `SHOP`, `POWER_LEVELS`, `RELOCATE`, `GRENADE` e `ICE_WALL` de `balance.ts`.
- **Dónde:** en el Invernadero, siempre abierto a la izquierda (T-036). Se abre al vencer a Creeper, como el Invernadero, así que nadie lo ve cerrado: la primera vez que cae Creeper, la victoria dice "¡Laboratorio abierto!". Patty fabrica los inventos: el botón dice "Fabricar" (LP-04).
- **Comprar un poder** es para siempre y no se devuelve (T-03). Cuesta según cuántos se tienen ya: el primero, sea cual sea, 1000; el segundo, 1500, y el tercero, 2000 (T-02). Llega en el nivel 1 y, si caben, va directo a los que se llevan.
- **Mejorarlo** sube su nivel hasta el 10. Subir al nivel N cuesta 200 × N semillas, y los niveles 5 y 10, el doble: 13.800 por poder del 1 al 10. La tienda entera cuesta 45.900, algo más de lo que dan las primeras victorias de los 26 brotes.

| Poder | Cada nivel | En los niveles 5 y 10 | En el 10 |
|---|---|---|---|
| Granada | +15 % del daño de nivel 1 | +40 % en vez del 15 %, y el alcance crece 0,3 casillas | 570 de daño, alcance 2,4 |
| Muro de hielo | +20 % de la vida de nivel 1 en cada bloque | +35 % en vez del 20 %, y una casilla más | 930 por bloque, 5 casillas |
| Recolocar | Cura un 5 % de la vida entera de la planta que se mueve, sin pasarse | Una carga más por partida | 3 usos, cura el 45 % |

- **Cada poder enseña** su nombre, qué hace, sus niveles en hojitas, lo que hace en su nivel y en el siguiente, si ya es suyo y el precio. Sin semillas suficientes, el botón se ve gris y el precio en rojo; en el 10, "Nivel máximo". Dos clics seguidos nunca cobran dos veces: cada compra lee el progreso guardado justo antes.
- **Los que se llevan (T-04, O-02):** con algún poder comprado, antes de empezar un brote (desde "Siguiente brote" o la ruta) se eligen hasta 2 en "Poderes del brote". Lo elegido se recuerda para el siguiente. Sin ninguno elegido, la partida va sin panel. Cambiar lo elegido no toca la partida a medias; "Jugar otra vez" repite lo de la partida que acaba.
- **Sonido:** comprar suena a semillas y ta-da (`purchase`); mejorar, a arpegio (`powerUpgrade`); llegar al 5 o al 10, como un desbloqueo.

### Engranajes y Taller de Ada (T-073)
Decisiones EN-01 a EN-09 cerradas por Carmine el 15 dic 2026. Cómo se hace: ADR-0031. Reglas en `src/game/core/gears.ts` y `src/game/core/workshop.ts`; los valores, como PROVISIONAL en `GEARS` y `WORKSHOP` (`src/game/config/balance/workshop.ts`). Diseño entero y simulación en `../10-taller-y-refugio.md` ("Parte 1").
- **Qué son los engranajes:** la tercera moneda, la de los artilugios de Ada. Van en el progreso permanente del jugador, como las semillas. Icono propio: una rueda dentada de acero azulado, el azul vaquero de Ada (la moneda de la partida es un disco dorado y la semilla, parda con brote verde).
- **De dónde salen (EN-02):** de ganar brotes, desde la primera victoria contra Melissa. Cada brote tiene su tope: 10 más 3 por cada brote anterior (el 1, 10; el 6, 25). La primera victoria lo da entero; repetir, un 20 % hacia abajo y al menos 1 (el 1, 2; el 6, 5). Solo al ganar y sin azar: perder no da nada, ni salir al menú. Antes de vencer a Melissa ninguna victoria da engranajes; la que la vence por primera vez ya cobra sus 25.
- **Se cobran con las semillas,** al acabar la partida y una sola vez: una partida acabada que se recrea no paga otra vez. El saldo no pasa de 99.999.
- **Dónde se ven:** la victoria enseña "+N engranajes" y el saldo nuevo debajo de las semillas, solo si la partida dio alguno. El Invernadero enseña el saldo junto al de semillas desde que el Taller está abierto (con los dos, solo los iconos y las cifras).
- **El Taller de Ada (EN-06):** se abre al vencer a Melissa por primera vez, y la victoria lo avisa con "¡Taller abierto!". Hasta el Invernadero nuevo (T-074) es una pestaña junto a la del Laboratorio de Patty, a la izquierda del Invernadero: un tablero de herramientas azul vaquero con la ballesta sobre el banco, tal como queda con lo mejorado, y sus dos mejoras. La pestaña del Taller lleva un remache dorado que late cuando hay algo que se puede pagar. Al volver al Invernadero se abre el Laboratorio.
- **Cada mejora enseña** su nombre, qué hace, sus 5 pasos en ruedecitas, lo que da ahora, lo que dará el siguiente ("Paso 4 de 5: de 2,8 s a 2,3 s") y el botón "Mejorar" con su precio. Sin engranajes bastantes, el botón se ve gris y el precio en rojo; con los 5 pasos, "Al máximo". Dos clics seguidos nunca cobran dos veces y lo mejorado no se devuelve. Al mejorar salta "¡Paso N!".
- **No son niveles (EN-08):** se cuentan en pasos, sin medallita ni premio cada 5 niveles. Al jugador nunca se le dice "nivel", "comprar" ni "tienda".
- **Las mejoras de la ballesta** (lo que dan, en `artilugios.md`) se copian a la partida al empezarla (EN-09): mejorar con una partida a medias no la cambia, y "Jugar otra vez" repite las de la partida que acaba.
- **Sonido:** cobrar engranajes en la victoria suena a ruedas que caen (`gears`); mejorar, a cierre de taller (`workshopUpgrade`); el último paso de una mejora, como un desbloqueo.

### Nivel base de la disparadora (T-023)
Decisiones N-01 a N-06 cerradas: N-01 el 21 nov 2026 y las demás el 22 nov 2026, con la recomendación. Reglas en `src/game/core/baseLevel.ts`; los valores, como PROVISIONAL en `BASE_LEVEL` de `balance.ts`.
- **Qué es:** una mejora permanente con la que toda disparadora sembrada en una partida nueva nace en ese nivel, del 1 (sin comprar nada) al 5. Sembrarla e infundirla cuesta lo mismo. Vale también al rejugar un brote ya vencido (N-04).
- **Dónde:** en el vivero del Laboratorio de Patty, debajo de los inventos (T-036). Como el laboratorio, solo existe tras vencer a Creeper. Desde T-067 se puede comprar aunque aún no se haya llegado al brote 2, que es donde se aprende a subir de nivel en la partida: el nivel base solo cambia el nivel con el que nacen.
- **Cuánto da cada paso (N-02, N-05):** lo mismo que un nivel de partida, con su premio: la que nace en el 5 es una planta de nivel 5 a todos los efectos, con +70,9 % de daño, +13,5 % de cadencia, +25 % de vida (T-035) y su jardincito.
- **Precios (N-03):** subirlo al 2 cuesta 1500 semillas; al 3, 3000; al 4, 5500, y al 5, 10.000, el artículo más caro de la tienda. Del 1 al 5, 20.000. En el 5 dice "Máximo". Dos clics seguidos nunca cobran dos veces.
- **En la partida (N-01, N-06):** el tope de nivel de cada ronda no cambia. En los brotes 1 y 2 (tope 5), una de nivel base 5 nace al máximo y, donde ya se sube de nivel, su panel dice "Máximo", como una subida al tope (en el brote 1, desde T-067, solo si se trae subir de nivel de un brote 2 vencido); con un tope mayor (si un brote lo sube) sube con normalidad desde su nivel, y subirla cuesta lo de su nivel (de 5 a 6, 175). Aunque subir de nivel siga bloqueado (en el brote 1 entero desde T-067), nacen con su nivel base. Fusionar deja el nivel más bajo de las dos, que nunca baja del nivel base. El nivel base nunca pasa del tope de ninguna ronda (un test lo comprueba).
- **Se copia al empezar la partida:** comprar otro paso con una partida a medias no la cambia, y una partida guardada antes de comprar sigue igual al cargarla. "Jugar otra vez" repite el de la partida que acaba.
- **Dónde se ve:** las disparadoras de una partida con nivel base comprado llevan el brote del Invernadero, dos hojitas prendidas en la medallita (también las fusionadas y su foto de la ficha), y su ficha dice "Nivel base N, del Invernadero".
- **Sonido:** subirlo suena como mejorar un poder; llegar al 5, como un desbloqueo.
- **Simulación** (`npm run sim`, bot sin escudos, 10 partidas del brote 1, 22 nov 2026):

  | Nivel base | Ganadas | Duración media | Combate final |
  |---|---|---|---|
  | 1 (sin comprar) | 9 de 10 | 17,3 min | 57 s |
  | 3 | 10 de 10 | 16,8 min | 50 s |
  | 5 | 10 de 10 | 16,5 min | 44 s |

  Con nivel base 1 se sigue ganando: ningún jefe cuenta con la mejora. Las rondas duran casi lo mismo, porque los enemigos salen por tiempo: rejugar el brote 1 con nivel base 5 es más cómodo, pero no da más semillas que antes (C-03).

### Jugadores (T-034)
Decisiones PF-01 a PF-07 cerradas el 21 nov 2026 con la recomendación. Cómo se hace: ADR-0018.
- **Varios jugadores en el mismo aparato**, como mucho 3 (PF-01). Cada uno tiene su progreso permanente, su partida a medias y sus tours vistos (PF-02). Los ajustes (calidad, volumen, idioma y ayuda) son del aparato y no cambian al cambiar de jugador (PF-03).
- **Al abrir el juego** no sale ninguna pantalla nueva: con un solo jugador no molesta nunca (PF-04). Un navegador sin datos crea el primero solo. El jugador activo se recuerda al recargar.
- **La portada dice quién juega**, arriba del menú, con su avatar (un brote en un círculo de su color) y el botón "Cambiar". Solo se cambia de jugador desde la portada, nunca en mitad de una partida.
- **La pantalla de jugadores**, en el panel de la portada, lista a cada uno con su avatar, su nombre, sus jefes vencidos y la última vez que jugó ("Aún sin estrenar" si nunca guardó nada); el activo, con borde dorado y "Jugando". Elegir uno lo deja activo y vuelve al menú: cambian la partida, el progreso, el Invernadero, la ruta y los tours vistos.
- **Nuevo jugador** empieza desde cero (sin progreso, sin partida y con los tours sin ver) y queda activo. Con 3 jugadores el botón se apaga y dice "Máximo de jugadores".
- **Nombre (PF-05):** mientras no elija uno (T-033), "Jugador 1", "Jugador 2"... (el menor número libre), en el idioma del juego. Los nombres se pueden repetir (PF-07). Cómo se elige: "Nombre del jugador (T-033)".
- **Borrar jugador (PF-06):** la papelera de cada fila pide confirmar y dice qué se pierde para siempre (jefes vencidos, semillas desde T-020, poderes comprados desde T-022, el nivel base desde T-023, partida guardada y tours vistos) o que no tiene nada guardado; los demás jugadores y los ajustes no cambian. Si era el activo, pasa a serlo el que jugó por última vez; si era el último, queda uno nuevo y vacío. El único jugador, sin nada guardado, no se puede borrar: no cambiaría nada.
- **Lo guardado antes de T-034** (progreso, partida a medias y tours vistos) se descarta y se borra del navegador, sin convertirlo: se empieza como "Jugador 1". Los ajustes se conservan.
- **Para el futuro:** cada jugador tiene un identificador que no cambia aunque cambie su nombre y la fecha de su último guardado. No son cuentas: no se sincronizan ni se protegen.
- **Teclado:** Tab recorre la lista, Enter elige y Esc vuelve (de la confirmación a la lista y de la lista al menú, con el foco en "Cambiar").

### Tours de ayuda (T-013)
Decisiones G-01 a G-10 cerradas el 20 nov 2026. Cómo se hace: ADR-0012.
- **Cada cosa nueva se enseña la primera vez:** al empezar la preparación de la ronda que la desbloquea, tras aceptar "¡YA LO TIENES!", sale su tour. En la ronda 1, lo básico: sembrar, el carril, monedas, vidas, la ficha y "¡Que vengan!". En la 3 y la 4, las minas; en la 5, infundir (con la carta o con una mina); en la 6, fusionar. En la ronda 1 del brote 2, subir de nivel (T-067): como el tablero empieza vacío, primero sembrar una disparadora, luego tocarla y "Subir". En la ronda 2 del brote 2, el escudo: sembrar el muro y lo que para (T-024). En la ronda 2 del brote 3, la disparadora con escudo: la carta sobre una disparadora y llevarle un muro (T-037). En la ronda 4 del brote 3, arrancar: tocar una disparadora y dar dos toques a "Arrancar" (T-046); arrancar de verdad completa el paso, pero no se exige.
- **Mira y prueba:** se oscurece todo menos lo importante y una mano hace el gesto sobre el tablero de verdad. Si el jugador lo hace, el paso se celebra ("¡Bien!") y pasa al siguiente; si no, "Siguiente". "Saltar" cierra el tour. Si no hay lo que señalar (sin planta, sin dos iguales para fusionar...), el paso sale solo con su dibujo.
- **La cuenta atrás de la preparación no corre mientras dura el tour.** "¡Que vengan!" sigue funcionando y lo cierra.
- **Un tour visto no vuelve a salir** en este navegador, tampoco en una partida nueva. Cuenta como visto al acabarlo, al saltarlo o si empieza el ataque a medias.
- **Pista de la moneda:** la primera moneda que cae al suelo lleva una mano que la toca y "¡Tócala! Vale más", sin parar el juego. Deja de salir al recoger una así, o tras salir tres veces.
- **Ayuda:** opción en Opciones y en Ajustes, encendida por defecto. Apagada, no sale ningún tour ni la pista. Apagarla a mitad de un tour lo cierra sin darlo por visto.
- **Una mecánica nueva llega con su tour** (regla 9 de `CLAUDE.md`).
- **Los da Boxer (T-032, VT-01):** su retrato y su nombre asoman por la esquina del bocadillo y dice la frase de cada paso letra a letra, y mientras sale suena un teclado bajito (no su voz de las viñetas); al hacer el gesto, sonríe. Las frases van con su voz y nunca son más largas que las de T-013. La pista de la moneda no lleva retrato.

### Historia y viñetas (T-031)
Decisiones Y-01 a Y-07 cerradas el 21 nov 2026: Boxer, un informático moderno (mezcla de dos propuestas de la galería); Patty, la de la bata con una flor en el pelo; lo demás, con la recomendación. Cómo se hace: ADR-0019. La historia está en `04-historia.md`.
- **Viñeta:** el busto de quien habla (Y-03), su nombre y un bocadillo sobre la escena oscurecida. Cada personaje tiene tres caras: normal, apurado y contento (Y-04).
- **Cuándo salen:** la frase de Boxer al empezar el brote 1 (en la preparación de la ronda 1, antes del tour); lo que cuenta Boxer la primera vez que cae Creeper (antes de la pantalla de victoria); y Patty la primera vez que se llega al Invernadero. Quien venció a Creeper sin ver lo de Boxer lo ve al entrar al Invernadero, antes de Patty (Y-06).
- **Boxer antes de cada jefe (T-032, VT-04):** en la preparación de la primera ronda en que se ve al jefe (la 8 del brote 1, cuando Creeper empieza a prepararse), una viñeta en la que Boxer avisa de que llega y cuenta en una línea qué fue el virus de verdad. Si no se vio entonces, sale en la preparación de las siguientes hasta la del combate. Lo completo está en la ficha del jefe.
- **La llegada de Ada (T-062):** la primera vez que cae Michelangelo, seis viñetas en las que Ada se presenta y se une al viaje, antes del aviso de beta. Quien ya lo había vencido las ve una vez al entrar al Invernadero, detrás de la salida del refugio si aún no la vio. El guion está en `04-historia.md`.
- **El texto sale letra a letra** con la voz de quien habla; un toque, un clic, Espacio o Intro lo completa, y el siguiente pasa de viñeta (Y-07). "Saltar" o Esc cierran la secuencia entera y cuenta como vista.
- **El juego espera:** mientras hay una viñeta no avanza nada ni corre la cuenta atrás. La pausa, el aviso de girar la pantalla y el cambio de idioma no la rompen: sigue donde iba.
- **Una secuencia vista no vuelve a salir sola,** tampoco tras recargar ni en otra partida: va en el progreso permanente del jugador y se borra con él. Se vuelven a ver desde "Historia" en el Invernadero (Y-05).
- **El nombre (T-033):** Boxer lo pregunta en la viñeta 4 de la caída de Creeper (ver "Nombre del jugador"). Al volver a ver esa secuencia no lo pregunta.
- **La historia no explica controles:** eso es de los tours. Quien la salte entiende el juego igual.

### Nombre del jugador (T-033)
Decisiones NJ-01 a NJ-06 cerradas el 21 nov 2026 (NJ-03 y NJ-06 cambiadas por Carmine al empezar la task). Reglas en `src/game/playerName.ts`.
- **Cuándo se pregunta (NJ-01):** tras vencer a Creeper, en la viñeta 4 de Boxer ("¿Cómo te llamas?"), después de explicar el mundo. Al acabar el texto sale el campo, con el nombre que ya tuviera (de Opciones) o vacío.
- **Cómo se contesta:** se escribe y se confirma con "¡Listo!" o con Intro; vacío o solo con espacios, el botón está apagado. "Prefiero no decirlo" pone el apodo (NJ-02). Saltar la secuencia (con "Saltar" o Esc) sin haber dado un nombre también pone el apodo: nunca queda un jugador sin nombre.
- **El apodo (NJ-03):** "Rookie", el mismo en todos los idiomas. Se guarda como un nombre más.
- **Cómo es un nombre (NJ-04):** de 1 a 12 letras, contadas como las ve el jugador (una eñe o un emoji cuentan como una). Se quitan los espacios de los lados y se deja uno solo entre palabras; no entran saltos de línea ni caracteres invisibles. Se aceptan tildes, eñes, otros alfabetos y emojis. Se muestra siempre como texto.
- **Dónde va (NJ-05):** en el perfil del jugador activo (T-034): se conserva al recargar y en partidas nuevas, y se borra al borrar el jugador.
- **Dónde se ve:** en las viñetas siguientes (Boxer y Patty le llaman por su nombre), en la portada ("Continuar · Carmine", cortado con puntos si no cabe), bajo el título del Invernadero ("¡Hola, Carmine!"), y en la fila del jugador y la lista de jugadores. Sin nombre, "Jugador N".
- **Cambiarlo:** en Opciones de la portada, sección "Jugador". No en los Ajustes de la pausa.
- **Quien vio la historia antes (NJ-06):** sin caso especial. Sigue como "Jugador N" hasta que se ponga un nombre en Opciones.
- **Teclado en pantalla:** en un móvil en horizontal, mientras se escribe, la viñeta y el panel del menú se meten en lo que deja ver el teclado: se ve lo que se escribe y el botón de confirmar.
