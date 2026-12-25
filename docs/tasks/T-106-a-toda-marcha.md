# [Invernadero] A toda marcha, monedas de inicio, disparadoras hasta el 15 y el daño de lo de Ada

- **Estado:** Completada (25 dic 2026, 0.36.0)
- **Prioridad:** Media
- **Tamaño estimado:** L (orientativo)
- **Depende de:** T-105 (las investigaciones pasivas), T-083 (la mesa), T-081 (los ingenios), T-073 (la ballesta)
- **Bloquea a:** ninguna
- **Origen:** pedido de Carmine del 25 dic 2026

## 1. Contexto

Carmine pide investigaciones nuevas en la mesa de Patty y Ada, un poder que mejore de golpe todo lo que dispara, abrir el nivel 15 de las disparadoras en el tercer acto y subir lo que crece el daño de la ballesta, la rueda dentada y los abrojos.

Hoy (comprobado el 25 dic 2026, en 0.35.1):

- La mesa tiene `level10` y las dos pasivas de T-105, todas desde Melissa (`RESEARCH`, `src/game/config/balance/shop.ts`). Todo se paga solo con semillas.
- El nivel base llega al 10; cada paso cuesta un 62 % más que el anterior y el del 10, 71.200 (`BASE_LEVEL`).
- El virote hace 50, 73, 105, 152, 221 y 420. La rueda, 675, 979, 1283, 1586 y 2228, y los abrojos, 40, 58, 76, 94 y 132 por segundo: los dos suman siempre sobre el nivel 1.

## 2. Objetivos

- Monedas de inicio: una pasiva de 10 niveles.
- A toda marcha: un poder que se investiga, de 5 niveles, pagado con semillas y engranajes.
- Disparadoras hasta el nivel 15, desde el tercer acto, con el vivero a precios que se puedan pagar.
- El nivel 2 de las dos pasivas de curar, también desde el tercer acto, y sus nombres nuevos.
- Más daño por nivel para la ballesta, la rueda dentada y los abrojos.

## 3. Alcance

**Incluye:** las reglas, la mesa con sus hojas, el poder en el panel y en el tablero (cómo se ve, cómo suena mientras dura, su ficha y su tour), los textos en los dos idiomas y la documentación.

**No incluye:** cambiar la dificultad de ningún brote (regla 21 para los brotes 2, 3 y 4).

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| AM-01 | Monedas de inicio | **Cerrada (25 dic 2026):** 10 niveles, 100 monedas más cada uno (hasta 1000), 10.000 semillas cada nivel, desde que se abre la mesa | Cerrada | Carmine |
| AM-02 | ¿Cómo crece el poder nuevo? | **Cerrada (25 dic 2026):** a) cada nivel suma otro +70 % de ataque y +20 % de cadencia; b) se duplica; c) suma la mitad. Carmine: a). Dura 20 s y 15 s más por nivel | Cerrada | Carmine |
| AM-03 | ¿Cómo se llama? | **Cerrada (25 dic 2026):** a) A toda marcha (*Full Throttle*); b) Hora punta; c) Suero. Carmine: a) | Cerrada | Carmine |
| AM-04 | ¿Cuántos engranajes cuesta? | **Cerrada (25 dic 2026):** cada nivel, 10.000 semillas y 300 engranajes más que el anterior: del 1 (10.000 y 300) al 5 (50.000 y 1500), 150.000 y 4500 en total. Carmine dejó a la cuenta los engranajes del primero y pidió que subiera por nivel, para que no salga barato algo tan fuerte. Un superviviente da 95 semillas por ronda en el semillero o 3 engranajes en el banco: 10.000 semillas son el mismo trabajo que unos 316 engranajes | Cerrada | Carmine |
| AM-05 | Nombres de las pasivas de curar | **Cerrada (25 dic 2026):** "Curar al fusionar" y "Curar al infundir"; su nivel 2, desde el tercer acto | Cerrada | Carmine |
| AM-06 | Disparadoras hasta el nivel 15 | **Cerrada (25 dic 2026):** 15.000 semillas, desde el tercer acto (Nimda vencido), con el nivel 10 ya investigado | Cerrada | Carmine |
| AM-07 | Precios del vivero | **Cerrada (25 dic 2026):** a) del 1 al 5 igual y desde el 6 (8000), un 25 % más cada paso; b) igual hasta el 10 y luego un 15 % más; c) igual y luego 75.000 fijos. Carmine: a) | Cerrada | Carmine |
| AM-08 | Daño de la ballesta, la rueda y los abrojos | **Cerrada (25 dic 2026):** a) +60 % y +150 % en el último; b) +80 % y +180 %; c) +45 % y +95 %, siempre sobre el nivel anterior. Carmine: b) | Cerrada | Carmine |
| AM-09 | ¿Qué aura llevan las que disparan mientras dura? (pedido de Carmine del 25 dic 2026: que se vea sobre las plantas, más ostentosa con cada nivel y distinta de la de los enemigos) | **Cerrada (25 dic 2026):** a) girasol de luz; b) remolino de pétalos; c) engranajes de savia, en `/proposals/marcha.html`. Carmine: a) | Cerrada | Carmine |

Decidido al hacerla, por seguir lo que ya hay: A toda marcha se lleva al brote como un invento (ocupa uno de los dos huecos), trae una carga por partida y solo se usa en el ataque; su tiempo solo corre en el ataque, como el impulso de Recolocar (IP-03), y los dos se suman. Lo que duran los abrojos no cambia.

## 5. Criterios de aceptación

### Regla

- [x] Monedas de inicio: del 1 al 10, cada nivel pide el anterior y la partida empieza con 100 monedas más por nivel, en cualquier brote.
- [x] A toda marcha: +70 %, +140 %, +210 %, +280 % y +350 % de ataque; +20 %, +40 %, +60 %, +80 % y +100 % de cadencia; 20, 35, 50, 65 y 80 s de ataque. Vale para disparadoras y ballestas, también las que se siembran mientras dura.
- [x] Los niveles cuestan 10.000, 20.000, 30.000, 40.000 y 50.000 semillas, y 300, 600, 900, 1200 y 1500 engranajes; si falta cualquiera de los dos no se cobra nada.
- [x] Con el nivel 15 investigado, las disparadoras y el vivero llegan al 15; los precios del vivero son los de AM-07.
- [x] El nivel 15 y el nivel 2 de las dos pasivas de curar piden a Nimda vencido, y la mesa lo dice.
- [x] El virote hace 50, 90, 162, 292, 525 y 1470; la rueda, 675, 1215, 2187, 3937 y 11.022; los abrojos, 40, 72, 130, 233 y 653 por segundo.
- [x] El poder en marcha va en la partida guardada (`SAVE_VERSION` 41).

### Aspecto y sonido

- [x] Las hojas de la mesa, a 1600 × 900, 812 × 375 y 568 × 320.
- [x] A toda marcha se ve en todo lo que dispara mientras dura, su ficha lo dice, y tiene su sonido (también mientras dura), su icono y su tour.
- [x] El aura es la que eligió Carmine: el girasol de luz (AM-09).

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.
