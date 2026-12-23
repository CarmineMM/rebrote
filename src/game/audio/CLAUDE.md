# src/game/audio: efectos, música y voces

El único sitio que reproduce sonido (regla 10 de `CLAUDE.md` de la raíz, ADR-0013, ADR-0022 y ADR-0032). Guía: `docs/guias/graficos/sonido.md`, con las listas "Sonido nuevo", "Música nueva" y "Voz nueva".

- **Quién suena.** `sfx.ts` (efectos, `sfx.play`), `music.ts` (música) y `narration.ts` (voces de las cinemáticas) son los únicos que usan Web Audio; un test de `src/architecture/` lo vigila.
- **Qué suena.** Lo decide una regla pura con test: `cues.ts` (eventos del combate y de las rondas, acciones del jugador), `musicCues.ts` (qué pista toca), `narrationCues.ts` (las voces grabadas) y `voices.ts` (cuántos efectos suenan a la vez; no son las voces de los personajes).
- **Efecto nuevo.** Su `SfxId` y su entrada en `SFX` (`src/game/config/audio.ts`), su fuente en `scripts/audio/manifest.ts`, `npm run audio` y su grupo en `/tests/sonidos.html` (`src/dev/soundLab.tsx`). Detalle de `npm run audio` en `docs/guias/desarrollo.md`.
