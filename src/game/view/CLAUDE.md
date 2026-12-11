# src/game/view: cómo se ve el juego

Lo que pinta Phaser. Antes de tocar nada, el índice `docs/guias/graficos.md`, `graficos/base.md` y el archivo del tema (regla 4 de `CLAUDE.md` de la raíz).

- **Arte y vista, separados.** Los `*Art.ts` (y `landscapes/`, `floors/`, `shooters/`, `characters/`, `cinematic/`) pintan con Canvas 2D sin Phaser, en medidas de diseño, y se pueden testear. Los `*View.ts` montan las imágenes en la escena, las sincronizan con el estado (`sync`) y animan los eventos.
- **Texturas.** Todo el arte se pinta una vez al crear la escena (`registerTextures`, `textures.ts`) a la resolución del nivel gráfico. Al crear una imagen, su escala se multiplica por `artInv()`.
- **Coordenadas.** La lógica va en casillas del tablero; a pantalla, con `perspective.toScreen` (`layout.ts`). Nunca píxeles en una regla.
- **Tiempo.** Solo el reloj y los tweens de la escena (`this.time`, `this.tweens`), que la pausa congela. Nada de `setTimeout` ni `setInterval`.
- **Niveles gráficos.** Cada efecto lee `fx.quality` (`quality.ts`, ADR-0006) al crearse y se prueba en Bajo y en Ultra.
- **Color.** `setTint` es del quemado, el frenado y el oculto. La variante de color de una tropa que vuelve va por `variantTexture` (regla 17).
- **Sonido.** Una vista no reproduce nada: lo decide `src/game/audio/cues.ts` (regla 10).
