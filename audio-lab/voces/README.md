# Voces grabadas

Los originales de las voces de las cinemáticas (T-104, ADR-0032): WAV mono de 24 kHz, tal como salieron. **No se tocan:** `npm run audio` los lee y fabrica los de `public/audio/voz/`. Se llaman `<idioma>-<secuencia>-<plano>-<paso>.wav`, y lo que dice cada uno está en `scripts/audio/narrationManifest.ts`.

Son lo único que hay que conservar: pedir otra vez la misma frase a la misma voz da otra toma, no la misma.

## Boxer en español: Achird

La misma voz que en inglés, elegida por Carmine el 24 dic 2026. Sustituye a la diseñada "Boxer de Caracas, cercano" (`voice_ei56dzoclwpf`, 0.33.14), que sonaba plana; sus originales están en el historial de git.

- **Modelo:** `gemini-3.8-flash-tts`
- **Voz:** de catálogo, `Achird`
- **Estilo,** uno por plano, para que la emoción vaya en la voz y no en las pausas:

| Plano | Estilo | Énfasis (en mayúsculas al pedirlo) |
|---|---|---|
| 1 · creeper | "dramatic storyteller, nostalgic then ominous, flowing pace" | ella |
| 2 · ai | "intense and haunted, rising menace, emotionally charged, flowing pace" | todos, nosotros |
| 3 · factory | "grave and intimate, quiet unease, soft voice, measured pace" | |
| 4 · chips | "dark and bitter, controlled intensity, measured pace" | todo, contra |
| 5 · refuge | "hushed and tense, then heartfelt, measured pace" | este |
| 6 · plants | "passionate and hopeful, rising to defiant, flowing pace" | vivo, estas, disparar |

En el plano 1 se pidió "Inofensivo, hasta" y en el 6 "sol, y alguien", con coma en vez de los puntos suspensivos del juego.

## Boxer en inglés: Achird

- **Modelo:** `gemini-3.8-flash-tts`
- **Voz:** de catálogo, `Achird`
- **Estilo:** "calm and low-key, close to the microphone, telling it to one person"
- **Planos:** la rebelión, del 1 al 6 (23 dic 2026)

El ritmo no está en los originales: se les da al fabricarlos, con `NARRATION_VOICES` (`src/game/config/narration.ts`).
