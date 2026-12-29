# [Invernadero] Dos investigaciones de vida: plantas y artilugios más resistentes

- **Estado:** Completada (29 dic 2026, 0.45.0)
- **Prioridad:** Media
- **Tamaño estimado:** M (orientativo)
- **Depende de:** T-105 (las pasivas de la mesa), T-113 (hacer el Tirachinas)
- **Bloquea a:** ninguna
- **Origen:** pedido de Carmine del 29 dic 2026

## 1. Contexto

La mesa de Patty y Ada tiene pasivas que curan, dan monedas y agrandan la mochila, pero ninguna sube la vida de lo que se siembra o se monta. Carmine pide dos: una para las plantas, pagada con semillas, y otra para los artilugios, pagada con engranajes.

## 2. Objetivos

- Cada nivel suma 200 de vida a todo lo suyo, minas incluidas.
- El precio es el mismo en todos los niveles.
- El Tirachinas, que es de Patty y de Ada, recibe las dos, y cuesta más hacerlo.

## 3. Alcance

**Incluye:** las reglas, las dos hojas de la mesa con su dibujo, los textos en los dos idiomas, las fichas del tablero, la partida guardada y el precio del Tirachinas.

**No incluye:** un tour nuevo (no hay gesto nuevo, como en T-105) ni un sonido nuevo (investigar ya suena). El muro de hielo es un invento y no cambia.

## 4. Decisiones pendientes

| # | Pregunta | Resolución | Decide |
|---|---|---|---|
| VI-01 | Cuánto da y a quién | **Cerrada (29 dic 2026):** 200 por nivel, a todos, minas incluidas | Carmine |
| VI-02 | Cuántos niveles | **Cerrada (29 dic 2026):** cinco, hasta 1000 | Carmine |
| VI-03 | Precio | **Cerrada (29 dic 2026):** fijo; 8000 semillas la de plantas y su equivalente en engranajes la de artilugios: 240, al cambio de la mesa | Carmine |
| VI-04 | El Tirachinas | **Cerrada (29 dic 2026):** suma las dos, y hacerlo pasa de 12.000 a 17.000 semillas y, en proporción, de 300 a 425 engranajes | Carmine |

## 5. Criterios de aceptación

### Regla

- [x] Con cada nivel, disparadoras, muros y minas nacen con 200 de vida más; la ballesta, con la suya, y el Tirachinas, con las dos.
- [x] Una fusionada tiene la suma de sus partes; infundir y subir de nivel conservan la proporción de vida; recolocar cura hasta la vida nueva.
- [x] Sin investigar nada, todo tiene la vida de siempre. El muro de hielo no cambia.
- [x] La vida de más va en la partida guardada (`SAVE_VERSION` 47).
- [x] La de plantas cobra solo semillas y la de artilugios, solo engranajes.

### Aspecto

- [x] Las dos hojas en la mesa a 1600 × 900, 812 × 375 y 568 × 320, en español y en inglés.
- [x] Cada hoja de la mesa se pinta en todos sus niveles (con test).
- [x] La ficha de cada pieza enseña su vida nueva.

### Calidad

- [x] `npm test` y `npm run build` pasan.
- [x] Cada archivo nuevo lleva su cabecera y `npm run mapa` está pasado; ninguno pasa de 800 líneas (regla 18).
- [x] Versión subida (regla 12) y línea nueva en `CHANGELOG.md`.
