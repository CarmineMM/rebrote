# Voces grabadas

Los originales de las voces de las cinemáticas (T-104, ADR-0032): WAV mono de 24 kHz, tal como salieron. **No se tocan:** `npm run audio` los lee y fabrica los de `public/audio/voz/`. Se llaman `<idioma>-<secuencia>-<plano>-<paso>.wav`, y lo que dice cada uno está en `scripts/audio/narrationManifest.ts`.

Son lo único que hay que conservar: la voz diseñada vive en el proyecto de Google de Carmine y caduca tras un año sin usarse.

## Boxer en español: "Boxer de Caracas, cercano"

- **Modelo:** `gemini-3.8-flash-tts`
- **Voz:** diseñada, `voice_ei56dzoclwpf`
- **Descripción con la que se creó:** "A calm, warm man in his mid-30s from Caracas, Venezuela, with a natural, educated Venezuelan Spanish accent, a low, slightly husky voice and an unhurried delivery."
- **Estilo:** "calm and low-key, close to the microphone, telling it to one person"
- **Planos:** la rebelión, del 1 al 6 (23 dic 2026)

## Boxer en inglés: Achird

- **Modelo:** `gemini-3.8-flash-tts`
- **Voz:** de catálogo, `Achird`
- **Estilo:** "calm and low-key, close to the microphone, telling it to one person"
- **Planos:** la rebelión, del 1 al 6 (23 dic 2026)

El ritmo no está en los originales: se les da al fabricarlos, con `NARRATION_VOICES` (`src/game/config/narration.ts`).
