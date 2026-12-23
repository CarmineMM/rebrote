# Guía de gráficos y animación

Cómo se pinta y se anima Rebrote, para que todo lo nuevo (enemigos, mundos, efectos, plantas) encaje con lo que ya hay. Las decisiones de fondo están en los ADR-0004 (arte bonito y animado), ADR-0005 (cámara inclinada), ADR-0006 (ajustes gráficos), ADR-0007 (pantalla completa y pausa), ADR-0008 (combate como simulación pura), ADR-0010 (menú de inicio y portada), ADR-0011 (en móvil, solo en horizontal), ADR-0012 (tours de ayuda), ADR-0013 (efectos de sonido), ADR-0019 (viñetas de la historia y retratos) y ADR-0028 (escenario por acto). Los textos que se pintan siguen la guía de idiomas (`docs/guias/idiomas.md`, ADR-0009).

Desde T-059 la guía está partida por temas en `graficos/`. Una task lee este índice, `graficos/base.md` si pinta o anima algo, y el archivo de su tema, que lleva al final sus listas de comprobación. Dónde está cada archivo de código: `../mapa.md`.

## Qué leer

| Si la task toca... | Lee, además de `base.md` |
|---|---|
| Una tropa o un jefe (cómo se ve, cómo reacciona) | `combate.md`; si suena, `sonido.md` |
| Cómo se anima un evento del combate | `combate.md` |
| Plantas, cartas, minas, muro, inventos, la ballesta y los artilugios, subir de nivel, la ficha, el icono | `plantas.md` |
| El suelo del tablero, un paisaje, el escenario de un acto | `escenario.md` |
| HUD, menús, portada, Invernadero, ruta, tours | `menus.md` (no hace falta `base.md` si no anima nada) |
| Un texto que ve el jugador | lista "Texto nuevo en pantalla" de `menus.md` y `../idiomas.md` |
| Un sonido o una pista de música | `sonido.md` (sin `base.md`) |
| Viñetas, personajes, comentarios, cinemáticas | `historia.md` |
| Una mecánica nueva | lista "Mecánica nueva" de `menus.md` y el archivo de su tema |
| Un efecto nuevo | lista "Efecto nuevo" de `base.md` y el archivo de su tema |

## Dónde fue cada sección

La numeración de antes se mantiene en los títulos, porque las tasks y los ADR citan "sección N".

| Sección | Archivo |
|---|---|
| 1. Principios; 3. Coordenadas y perspectiva; 4. Pantalla completa; 9. Capas; 10. Cómo se pinta el arte (el estilo y la escala de arte); 11. Cómo se anima; 12. Niveles gráficos; 13. Rendimiento | `base.md` |
| 2. Dónde está cada cosa | `../mapa.md`, generado; lo que no es código, en `desarrollo.md` |
| 5. Combate en pantalla; de la 7, los enemigos (quemado, acorazado, escupidor, tropas del brote 2, Creeper, nivel, aura, acelerado, frenado) las puertas en el césped (T-093) y el reinicio (T-100) | `combate.md` |
| 6. Arrastrar y fusionar; 7. Cartas, minas e infundir, con Poderes y la ballesta de Ada; 8. Subir de nivel y ficha; de la 10, la paleta de referencia; 17. Icono del juego | `plantas.md` |
| De la 10, el suelo del tablero y el escenario por acto | `escenario.md` |
| 14. Menú de inicio y portada; 15. Tours de ayuda | `menus.md` |
| 16. Sonido, con Música de fondo | `sonido.md` |
| 18. Viñetas y personajes, con Cinemáticas | `historia.md` |

Listas de comprobación (antes, sección 19):

| Archivo | Listas |
|---|---|
| `base.md` | Efecto nuevo |
| `combate.md` | Enemigo nuevo; Tropa que vuelve en otro brote; Jefe nuevo; Rasgo de brote |
| `plantas.md` | Variante de planta nueva; Elemento nuevo; Carta nueva; Poder nuevo; Disparadora redibujada |
| `escenario.md` | Mundo o escenario nuevo; Suelo nuevo o cambiado |
| `menus.md` | HUD o menú nuevo; Texto nuevo en pantalla; Mecánica nueva; Enemigo o planta nuevos en la portada |
| `sonido.md` | Sonido nuevo; Música nueva |
| `historia.md` | Personaje nuevo; Secuencia de viñetas nueva; Cinemática nueva; Comentario nuevo |
