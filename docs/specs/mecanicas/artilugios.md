# Mecánicas: artilugios

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Los artilugios de Ada (T-062), la ballesta (T-064) y sus mejoras del Taller de Ada (T-073). Cómo se hacen en el código: ADR-0030 y, las mejoras, ADR-0031.

### Artilugios (T-064)
Decidido por Carmine el 13 dic 2026: lo que fabrica Ada no son plantas sino artilugios, de madera, cuerda, muelles y latón, sin un solo chip, para que la IA no los pueda tocar. Los presenta Ada en el aviso (T-062, IN-04) y los enseña Boxer en su tour.
- **Se montan** en una casilla vacía, con el mismo gesto que se siembra una disparadora (arrastrar la carta, o tocar carta y casilla). No se montan donde no se siembra: casilla ocupada, la de la estatua de Michelangelo o fuera del césped.
- **Su carta** va en la bandeja detrás de las plantas (BA-06), con un marco de madera y latón que la distingue.
- **Como lo sembrado:** tienen vida; los enemigos los muerden, les escupen, les recitan y los aplastan como a todo lo demás.
- **No se infunden, no se fusionan ni suben de nivel** (de momento), y el nivel base del vivero no les toca. Soltar fuego, hielo o escudo encima no hace nada y no cobra; otra carta de artilugio encima, tampoco. Su panel y su ficha dicen "Sin nivel (de momento)" o, con mejoras del Taller de Ada, sus pasos (T-073).
- **Se mejoran en el Taller de Ada** (T-073) con engranajes: cada artilugio trae sus mejoras, de 5 pasos, que no son niveles (EN-08). Las reglas del Taller, en `interfaz-y-progreso.md`.
- **Se desmontan** (BA-04) con las reglas de arrancar (T-046): desde que arrancar está desbloqueado, el botón "Desmontar" de su panel, con dos toques, devuelve la mitad de lo que costó, redondeado hacia abajo, esté como esté de vida.
- **Se recolocan** con el invento (BA-08), como una disparadora: tal como están y, con nivel del invento, llegan curados.
- **Viajan hacia atrás** como todo lo desbloqueado (regla 15): con su brote vencido, en los anteriores desde su ronda 1.

### La ballesta (T-064)
Decisiones BA-01 a BA-10 cerradas por Carmine el 13 dic 2026, con la recomendación. Llega en la ronda 1 del brote 6 (BA-10). Los valores están como PROVISIONAL en `CROSSBOW` (`src/game/config/balance/gadgets.ts`) y su precio en `COSTS.crossbow`.
- **Dispara un virote por su carril** cuando tiene delante un enemigo visible ya en el césped, como una disparadora: a los que ya la pasaron no les apunta, ni a los ocultos, ni a los que están en el aire o bajo tierra. A la estatua dormida, solo durante el ataque. Dispara por encima de lo propio (muros, disparadoras y bloques de hielo), como las balas.
- **El virote atraviesa (BA-01):** al primer enemigo que toca le hace su daño entero; a cada uno de los **3 siguientes** de la fila, **un tercio**. Después desaparece: el quinto no recibe nada. Cada enemigo recibe un golpe por virote, aunque haya dos en el mismo punto (cuentan los dos, uno tras otro). Si el primero muere, los de detrás reciben su tercio igual.
  - **Ocultos:** no les apunta, pero el virote que ya vuela les da, como una bala (LK-04).
  - **En el aire o bajo tierra** (el Skipper o Brain saltando, Creeper en pleno salto, Morris bajo tierra): no les da; sigue, y el siguiente se lleva el golpe que toque.
  - **Copias de los Copycat:** una que nace más adelante en su camino cuenta para la fila; las que nacen detrás de su punta, no.
- **Atraviesa la estatua de Michelangelo** (dormida o despierta): le da entera (si es la primera) y sigue a los de detrás con su tercio. Es lo único que no pierde el carril que ella tapa (MI-04). Lo mismo con el escudo de Melissa, cuando exista (T-065).
- **Cuenta como pieza que dispara** para lo que crece la estatua al vaciarse (BA-07): un 8 % más por cada disparadora y cada ballesta sembradas.

| Dato | Ballesta (BA-02) | Para comparar |
|---|---|---|
| Precio | 150 | Disparadora 100, escudo 150 |
| Vida | 300 | Disparadora de nivel 1: 300 |
| Daño del virote | 50 al primero; 16,7 (un tercio) a cada uno de los 3 siguientes | Bala de nivel 1: 20; de nivel 5: 34 |
| Recarga | 4 s (2,4 s hasta T-070) | Disparadora: 1,4 s (1,23 s en el nivel 5) |
| Velocidad del virote | 9 casillas/s | Bala: 6 |
| Desmontarla | Devuelve 75 | |

Daño por segundo (desde T-070, 14 dic 2026): 12,5 contra uno solo (una disparadora de nivel 1 hace 14,3; de nivel 5, 27,7) y 25 con la fila llena. Por moneda, contra uno solo vale menos que una disparadora de nivel 1; su ventaja es la fila (con dos en fila ya le gana a la de nivel 1, 16,7), con el tope de BA-01, y ni con la fila llena llega a una de nivel 5. Antes de T-070, con 2,4 s, hacía 20,8 y 41,7.

**En la simulación (T-064, 13 dic 2026, `npm run sim`):** los brotes 1 a 5 con el bot de referencia de cada uno, con y sin ballestas (una por carril). Las rondas casi no se acortan y los combates finales, algo: Brain de 47 a 41 s y Morris de 118 a 107 s. No es "tocha". Detalle en `../09-brote-6-melissa.md` ("La ballesta").

### Las mejoras de la ballesta (T-073)
Decisiones EN-03 a EN-09 cerradas por Carmine el 15 dic 2026. Los valores están como PROVISIONAL en `WORKSHOP` (`src/game/config/balance/workshop.ts`); lo que dan en la partida lo calcula `crossbowStats` (`src/game/core/gadgets.ts`).
- **Dos mejoras independientes,** que se compran por separado y en cualquier orden: **la cuerda**, que acorta la recarga, y **el virote**, que sube el daño al primero.

| Mejora | Sin mejorar | Paso 1 | Paso 2 | Paso 3 | Paso 4 | Paso 5 |
|---|---|---|---|---|---|---|
| Cuerda (recarga) | 4,0 s | 3,6 s | 3,2 s | 2,8 s | 2,3 s | 1,8 s |
| Virote (daño al primero) | 50 | 65 | 80 | 95 | 110 | 125 |

- **Precio de cada paso** (EN-05): 15, 30, 50, 80 y 120 engranajes, igual en las dos; 590 todo el Taller.
- **Los de detrás** siguen llevándose un tercio del daño del virote (con el virote entero, casi 42), y sigue atravesando a 3. Montarla cuesta lo mismo y tiene la misma vida.
- **Se copian a la partida al empezarla** (EN-09), también al rejugar brotes anteriores (regla 15). Con el Taller cerrado, la ballesta es la de siempre.
- **Se nota en la ballesta** (EN-07), en el tablero y en la foto de su ficha: la cuerda es más gruesa y pasa de crema a coral, trenzada desde el paso 2 y con remates de latón en el 5; la punta del virote crece, con aletas desde el paso 2, de latón a cobre (pasos 3 y 4) y a oro (5), con un lazo coral desde el 4 y un brillo en el 5. La cuerda se tensa durante toda la recarga, sea de 4 s o de 1,8 s.
- **Su panel y su ficha** dicen "Cuerda 2 de 5 · Virote 1 de 5" y los números de verdad (daño, lo que atraviesa y cadencia), sin hablar de nivel.
- **Con todo comprado** iguala a una disparadora de nivel 10 contra un enemigo (69,4 de daño por segundo) y la dobla con la fila llena. **En la simulación** (16 dic 2026) acorta los combates finales hasta un tercio y en el brote 6 pasa de 0 a 3 victorias de 10 con el bot que monta ballestas. Detalle en `../10-taller-y-refugio.md` ("Simulación (T-073)").
