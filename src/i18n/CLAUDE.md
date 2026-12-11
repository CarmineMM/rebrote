# src/i18n: los textos del juego

Todo lo que lee el jugador, en español (`es.ts`, el de referencia) y en inglés (`en.ts`, con el tipo `Dictionary` de `es.ts`: si falta una clave, no compila). Antes de tocar un texto, `docs/guias/idiomas.md` (regla 6 de `CLAUDE.md` de la raíz).

- **Vocabulario.** El de la regla 5: infundir, fusionar, nivel, invento, arrancar; nunca "poder", "tienda" ni "comprar".
- **Números y plurales.** Un texto con números es una función que recibe los números y elige la forma; se formatean con `formatNumber`, `formatAmount` o `formatPercent` (`index.ts`).
- **Tests.** `i18n.test.ts` llama a cada función y compara los dos idiomas.
