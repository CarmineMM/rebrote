# [Invernadero] Mochila para 3 y 4 inventos, engranajes en las monedas de inicio y menos tropas con Nimda

- **Estado:** Completada (25 dic 2026, 0.37.0)
- **Prioridad:** Media
- **Tamaño estimado:** S (orientativo)
- **Depende de:** T-106 (la mesa por líneas), T-094 (Nimda)
- **Bloquea a:** ninguna
- **Origen:** pedido de Carmine del 25 dic 2026

## 1. Contexto

Hoy (0.36.0) se llevan 2 entre inventos, ingenios y A toda marcha (`POWERS.maxCarried`). Los 10 niveles de Monedas de inicio se pagan solo con semillas. En la última ronda del brote 9 salen 10 tropas de escolta y, después, cada puerta de Nimda suelta una cada 2,8 s: Carmine dice que son muchas.

## 2. Objetivos

- Una investigación de dos niveles para llevar 3 y 4.
- Monedas de inicio, desde el nivel 5, también con engranajes.
- Un 10 % menos de tropas en la última ronda de Nimda.

## 3. Alcance

**Incluye:** las reglas, la hoja de la mesa con su dibujo, la elección antes del brote y el panel con 4, los textos en los dos idiomas y la documentación.

**No incluye:** la vida de Nimda, las rondas 1 a 7 del brote 9 ni la dificultad de ningún otro brote.

## 4. Decisiones pendientes

| # | Pregunta | Opciones | Recomendación | Decide |
|---|---|---|---|---|
| MO-01 | Precio de llevar más | **Cerrada (25 dic 2026):** llevar 3, 8000 semillas; llevar 4, 20.000 semillas y 900 engranajes | Cerrada | Carmine |
| MO-02 | Engranajes de las monedas de inicio | **Cerrada (25 dic 2026):** del nivel 5 al 10, los que equivalen a sus 10.000 semillas, sin bajar las semillas. Con la equivalencia de AM-04, 300 cada uno: 1800 en total | Cerrada | Carmine |
| MO-03 | Tropas de la última ronda de Nimda | **Cerrada (25 dic 2026):** un 10 % menos | Cerrada | Carmine |

Decidido al hacerla: se llama "Mochila más grande" (*Bigger backpack*), es pasiva y sus dos niveles están desde que se abre la mesa. El 10 % se quita en las dos cosas que traen tropas: la escolta, de 10 a 9, y las puertas, una cada 3,11 s en vez de 2,8 s.

## 5. Criterios de aceptación

- [x] Sin investigar se llevan 2; con el nivel 1, 3; con el 2, 4. El 2 pide el 1, y si faltan semillas o engranajes no se cobra nada.
- [x] La elección antes del brote, el Laboratorio y el Taller dicen el máximo de verdad.
- [x] Una partida con 4 se guarda y se carga.
- [x] El panel de la partida con 4 y la elección con todo fabricado caben a 1600 × 900, 812 × 375 y 568 × 320.
- [x] Monedas de inicio: del 1 al 4, 10.000 semillas; del 5 al 10, 10.000 semillas y 300 engranajes.
- [x] Última ronda de Nimda: 9 de escolta y una tropa por puerta cada 3,11 s; simulación antes y después anotada.
- [x] `npm test` y `npm run build` pasan; versión subida y línea en `CHANGELOG.md`.
