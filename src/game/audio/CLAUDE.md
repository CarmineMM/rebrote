# src/game/audio: efectos y música

El único sitio que reproduce sonido (regla 10 de `CLAUDE.md` de la raíz, ADR-0013 y ADR-0022). Guía: `docs/guias/graficos/sonido.md`, con las listas "Sonido nuevo" y "Música nueva".

- **Quién suena.** `sfx.ts` (efectos, `sfx.play`) y `music.ts` (música) son los únicos que usan Web Audio; un test de `src/architecture/` lo vigila.
- **Qué suena.** Lo decide una regla pura con test: `cues.ts` (eventos del combate y de las rondas, acciones del jugador), `musicCues.ts` (qué pista toca) y `voices.ts` (cuánto suena a la vez).
- **Efecto nuevo.** Su `SfxId` y su entrada en `SFX` (`src/game/config/audio.ts`), su fuente en `scripts/audio/manifest.ts`, `npm run audio` y su grupo en `/tests/sonidos.html` (`src/dev/soundLab.tsx`). Detalle de `npm run audio` en `docs/guias/desarrollo.md`.
