import { describe, expect, it } from 'vitest';
import { SOURCES, importsOf, isTest, resolveImport, stripComments } from './source';

/**
 * Reglas del proyecto que se pueden comprobar leyendo el codigo (T-059, ADR-0029). Cada fallo dice que regla de
 * `CLAUDE.md` se rompio, donde y donde leerla.
 */

const files = (prefix: string, tests = true) => Object.keys(SOURCES).filter((path) => path.startsWith(prefix) && /\.tsx?$/.test(path) && (tests || !isTest(path)));

const explain = (rule: string, offenders: string[]) => `${rule}\nLo incumple:\n  ${offenders.join('\n  ')}`;

describe('regla 1: las reglas del juego, sin Phaser ni React', () => {
  it('src/game/core/ no importa Phaser, React ni la vista, las escenas, el audio o la interfaz', () => {
    const forbidden = /^(phaser|react|react-dom)(\/|$)|^src\/(game\/(view|scenes|audio)|ui)\//;
    const offenders = files('src/game/core/').flatMap((path) =>
      importsOf(SOURCES[path])
        .map((specifier) => resolveImport(path, specifier))
        .filter((target) => forbidden.test(target))
        .map((target) => `${path} importa ${target}`),
    );
    expect(offenders, explain('Regla 1 de CLAUDE.md: src/game/core/ son funciones puras sin Phaser (ADR-0008, src/game/core/CLAUDE.md).', offenders)).toEqual([]);
  });
});

describe('regla 3: React y Phaser solo se hablan por el EventBus', () => {
  it('la interfaz no importa Phaser ni las escenas (salvo sus claves)', () => {
    const react = [...files('src/ui/'), 'src/App.tsx', 'src/main.tsx'];
    const offenders = react.flatMap((path) =>
      importsOf(SOURCES[path])
        .map((specifier) => resolveImport(path, specifier))
        .filter((target) => /^phaser(\/|$)/.test(target) || (/^src\/game\/scenes\//.test(target) && target !== 'src/game/scenes/keys'))
        .map((target) => `${path} importa ${target}`),
    );
    expect(offenders, explain('Regla 3 de CLAUDE.md: React pinta HUD y menús y habla con el juego por src/game/EventBus.ts (src/ui/CLAUDE.md).', offenders)).toEqual([]);
  });

  it('el juego no importa React ni la interfaz', () => {
    // Los tests pueden comparar con la interfaz (el texto de una cinematica con el de su vineta): no son el juego.
    const offenders = files('src/game/', false).flatMap((path) =>
      importsOf(SOURCES[path])
        .map((specifier) => resolveImport(path, specifier))
        .filter((target) => /^(react|react-dom)(\/|$)/.test(target) || /^src\/ui\//.test(target))
        .map((target) => `${path} importa ${target}`),
    );
    expect(offenders, explain('Regla 3 de CLAUDE.md: Phaser pinta el tablero y avisa a React por src/game/EventBus.ts.', offenders)).toEqual([]);
  });
});

describe('regla 10: solo src/game/audio/ reproduce', () => {
  it('nadie mas usa Web Audio, <audio> ni el sonido de Phaser', () => {
    const api = /\b(AudioContext|webkitAudioContext|OfflineAudioContext|HTMLAudioElement)\b|new Audio\(|\.sound\.(add|play)\(/;
    // Las paginas de prueba de sonido y musica (`/tests/*.html`) tocan el audio directamente: no son el juego.
    const allowed = /^src\/(game\/audio|dev)\//;
    const offenders = Object.keys(SOURCES)
      .filter((path) => /\.tsx?$/.test(path) && path.startsWith('src/') && !allowed.test(path) && !isTest(path))
      .filter((path) => api.test(stripComments(SOURCES[path])));
    expect(offenders, explain('Regla 10 de CLAUDE.md: solo src/game/audio/ reproduce; los demás llaman a sfx.play (src/game/audio/CLAUDE.md).', offenders)).toEqual([]);
  });
});

describe('regla 13: nada de claves sueltas en localStorage', () => {
  it('solo el almacenamiento del perfil y los ajustes del aparato usan localStorage', () => {
    // `storage.ts` es el acceso de los perfiles (ADR-0018); `useSettings.ts`, los ajustes del aparato (`rebrote.ajustes`).
    // Las paginas de desarrollo guardan sus propias preferencias.
    const allowed = new Set(['src/game/storage.ts', 'src/ui/useSettings.ts']);
    const offenders = Object.keys(SOURCES)
      .filter((path) => /\.tsx?$/.test(path) && path.startsWith('src/') && !path.startsWith('src/dev/') && !isTest(path) && !allowed.has(path))
      .filter((path) => /\b(localStorage|sessionStorage)\b/.test(stripComments(SOURCES[path])));
    expect(offenders, explain('Regla 13 de CLAUDE.md: los datos permanentes van en el perfil del jugador (profiles.store(), ADR-0018).', offenders)).toEqual([]);
  });
});
