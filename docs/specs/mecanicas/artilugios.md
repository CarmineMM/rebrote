# Mecánicas: artilugios

Parte de las mecánicas (T-059). El vocabulario, las piezas, la moneda, el combate y el índice están en `../01-mecanicas.md`. Los artilugios de Ada (T-062) y la ballesta (T-064). Cómo se hacen en el código: ADR-0030.

### Artilugios (T-064)
Decidido por Carmine el 13 dic 2026: lo que fabrica Ada no son plantas sino artilugios, de madera, cuerda, muelles y latón, sin un solo chip, para que la IA no los pueda tocar. Los presenta Ada en el aviso (T-062, IN-04) y los enseña Boxer en su tour.
- **Se montan** en una casilla vacía, con el mismo gesto que se siembra una disparadora (arrastrar la carta, o tocar carta y casilla). No se montan donde no se siembra: casilla ocupada, la de la estatua de Michelangelo o fuera del césped.
- **Su carta** va en la bandeja detrás de las plantas (BA-06), con un marco de madera y latón que la distingue.
- **Como lo sembrado:** tienen vida; los enemigos los muerden, les escupen, les recitan y los aplastan como a todo lo demás.
- **No se infunden, no se fusionan ni suben de nivel** (de momento), y el nivel base del vivero no les toca. Soltar fuego, hielo o escudo encima no hace nada y no cobra; otra carta de artilugio encima, tampoco. Su panel y su ficha dicen "Sin nivel (de momento)".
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
