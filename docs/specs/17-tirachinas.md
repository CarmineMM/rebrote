# El Tirachinas

Diseño del 26 dic 2026, a partir de lo que decidió Carmine el 15 y el 23 dic 2026. La pieza de esta fase: una horquilla de Ada con una liana de Patty que lanza vainas por encima de los escudos. Lo construyen T-111 a T-113. Todos los números son PROVISIONAL.

**Estado:** diseñado, sin empezar.

## Lo decidido

- **Es de las dos** (15 dic 2026): la horquilla, de Ada; la liana, de Patty. Hacerlo cuesta engranajes y semillas.
- **Lanza en arco** sobre el primer enemigo de su carril, por encima de los escudos, y revienta en una zona pequeña. No dispara a lo que tiene pegado.
- **Se infunde. No sube de nivel en la partida:** se mejora por pasos, la horquilla con engranajes y la liana con semillas.
- **Mucho daño, y ningún brote lo exige.**
- **Sin presentación** (23 dic 2026): se descubre en la mesa de investigación al vencer a Sasser, con un "¡Nuevo!" (LC-12).
- **El nivel base del vivero vale también para él** (LC-13).
- **Supera a la disparadora a media y larga distancia, y no da a lo pegado** (LC-14). Que la jubile el jugador, no la regla.
- **Las voladoras no son cosa suya** (SL-11).
- **Con él son 6 cartas y caben 5** (LC-06). El jugador lleva las que quiera, de 1 a 5 (26 dic 2026).

No se confunde con el paraguas, que llega en el brote 12 y es una montura.

## Cómo pelea (T-111)

| Dato | Tirachinas | Para comparar |
|---|---|---|
| Precio en la partida | 200 | Disparadora 100, ballesta 150 |
| Vida | 300 | Ballesta 300 |
| Daño de la vaina con nivel base 1 | 150; crece con el nivel base como el de la disparadora | Semilla: 20 |
| Recarga | 3,2 s | Disparadora 1,4 s, ballesta 4 s |
| No alcanza a | Lo que está a menos de 2 casillas | |
| Vuelo | 0,9 s | |
| Zona | 0,9 casillas en su carril: el primero, todo; los demás, la mitad | Mina de fuego: también los carriles de al lado |

- **La vaina sigue a su blanco** mientras vuela. Si el blanco cae antes, revienta donde estaba.
- **Por encima del Brick:** le hace el daño entero, y alcanza a quien va a cubierto detrás si está en la zona.
- **Va detrás.** No tiene alcance corto y aguanta poco: necesita algo delante.

Daño por segundo contra uno, frente a una disparadora de 3 cañones del mismo nivel:

| Nivel base | Disparadora de 3 cañones (300 monedas) | Tirachinas recién hecho (200) | Tirachinas con todo |
|---|---|---|---|
| 1 | 50 | 47 | 150 |
| 5 | 214 | 177 | 566 |
| 6 | 281 | 226 | 725 |
| 8 | 485 | 371 | 1187 |
| 10 | 1566 | 1116 | 3572 |

La disparadora, además, sube de nivel en la partida. El Tirachinas no: nace en el nivel base y ahí se queda. Es lo que hace que el vivero le importe más.

## Las mejoras (T-113)

Cinco pasos cada una, que el jugador ve como niveles del 1 al 6, igual que las de la ballesta.

| | Sin mejorar | Paso 1 | Paso 2 | Paso 3 | Paso 4 | Paso 5 |
|---|---|---|---|---|---|---|
| Horquilla: daño con nivel base 1 | 150 | 172 | 195 | 225 | 255 | 300 |
| Precio, en engranajes | | 60 | 100 | 150 | 220 | 320 |
| Liana: recarga | 3,2 s | 2,9 s | 2,7 s | 2,5 s | 2,3 s | 2,0 s |
| Precio, en semillas | | 3000 | 5000 | 8000 | 12.000 | 17.000 |

- **Hacerlo:** 6000 semillas y 150 engranajes.
- **Todo:** 850 engranajes y 45.000 semillas. Para comparar, llevar el vivero del 5 al 10 cuesta unas 65.600.
- **Cuánto se tarda (estimado):** repetir el brote 10, con 4 supervivientes en el semillero y 4 en el banco, da unas 3300 semillas y 100 engranajes. Hacerlo son 2 victorias; tenerlo entero, unas 14.

## Simulación (26 dic 2026)

En la copia de la spec 16, contra el brote 11 con nivel base 6 y 60 partidas por caso. Con Tirachinas, el bot monta 2 columnas de disparadoras y uno por carril desde la ronda 4, en el sitio de la tercera columna.

| Qué lleva | Ganadas |
|---|---|
| 3 columnas de disparadoras, sin Tirachinas | 33 de 60 |
| Tirachinas recién hecho | 26 de 60 |
| Un paso en cada mejora | 49 de 60 |
| Dos pasos | 57 de 60 |
| Dos pasos, sin zona | 35 de 60 |
| Todo | 60 de 60 |

- **Recién hecho rinde como lo que sustituye; con un paso ya lo pasa.** Es "la que reemplazará a la disparadora, con muchas mejoras".
- **La zona es la mitad de su gracia.** Sin ella no merece el hueco.
- **En el brote 10 no lo revienta:** con nivel base 5, 43 de 60 recién hecho y 54 de 60 con todo, frente a 45 de 60 sin él.
- **Comprado demasiado pronto, hunde la partida.** Si el bot ahorra para él desde la ronda 1, gana 4 de 60 y cae casi siempre en la 3. Es para cuando ya hay algo delante.

**Lo que no se ha medido:** infundido, en los brotes 1 a 9 al rejugarlos, y con los niveles 11 a 15. Es parte de T-111.

## Elegir las cartas (T-112)

Hasta hoy hay 5 cartas y se llevan todas. Con el Tirachinas son 6 y caben 5; desde el brote 12, 8. Antes de empezar un brote, el jugador elige.

- **Libertad total** (EC-01, Carmine, 26 dic 2026): de 1 a 5 cartas, las que quiera. Ninguna es obligatoria, tampoco la disparadora.
- **En el panel que ya existe,** el de los inventos ("Poderes del brote", `Loadout`), encima de ellos.
- **Se recuerda lo elegido.**
- **Lo que no se lleva no está:** sin la carta de fuego no hay mina de fuego ni se infunde fuego.
- **No se aconseja nada.** "Nada recomendado" (`guias/idiomas.md`): el panel no dice qué carta conviene en cada brote.

## Riesgos

- **Se parece a las plantas catapulta de Plantas contra Zombies,** que también lanzan por encima de los escudos, y con el hielo infundido más todavía. Quien prueba Rebrote ya dice que se le parece (T-071). Lo que lo separa: es un trasto de madera y no una planta con cara, no da a lo pegado, y lo que lanza son vainas, nunca verduras ni frutas.
- **Que deje sin sitio a la ballesta.** La ballesta atraviesa la fila entera, da a lo pegado, cuesta 50 menos y no depende del vivero. Si en T-111 una ballesta entera no compite con un Tirachinas entero, se baja la zona, no el daño.
- **Con el nivel base 15 se dispara:** unos 22.500 de daño por segundo con todo. Los jefes de los brotes 20 en adelante tienen que contar con ello.
- **Sin presentación, puede que nadie lo vea.** El "¡Nuevo!" de la mesa es lo único que lo dice. Si en las pruebas la gente no entra, Ada lo menciona en un comentario del brote 11.

## Decisiones

TI-01 a TI-05 en T-111, EC-01 a EC-05 en T-112, TI-06 a TI-09 en T-113.
