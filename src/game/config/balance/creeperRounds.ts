/**
 * Guion del brote 1, Creeper (T-007 a T-009, T-047): sus rondas, grupo a grupo. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMIES, ENEMY_LEVELS } from './enemies';

/**
 * Las rondas del brote 1, el de Creeper (T-007; de 7 a 10 en T-008; progresion de T-009 y T-010; de 10 a 9 en T-047, sin la de repaso), en orden. Cada una desbloquea lo suyo
 * al empezar su preparacion (`unlocks`, y el tope de nivel de las disparadoras en `levelCap`), avisa con una linea
 * (su texto, en `round.notices.creeper` de `src/i18n/`, T-011) y, si trae algo nuevo, con el aviso que hay que aceptar (salvo `quiet`: la ronda 1, T-010). Saca sus grupos de enemigos: cada grupo, un enemigo por carril de `lanes` a la vez, `atMs` milisegundos
 * despues de que empiece el ataque (en orden). La ronda acaba cuando no quedan enemigos por salir ni vivos. Los
 * carriles van de 0 (el del fondo) a 4 (el de delante).
 * Los enemigos salen con un nivel al azar segun `levels` (tablas de `ENEMY_LEVELS`; sin ella, nivel 1), salvo los
 * grupos que fijan el suyo (`level`).
 * En las rondas 7 y 8 Creeper se prepara (`bossPreparing`, se le ve a la derecha) y acelera a sus enemigos (`haste`:
 * velocidad respecto a la normal). La 9 es el combate contra Creeper: primero manda a su escolta (un grupo con su
 * propio `level` y `haste`, y un grito, `shout`, cuyo texto esta en `creeper.shouts` de `src/i18n/`) y sale detras. PROVISIONAL: se ajusta jugando.
 */
export const CREEPER_ROUNDS: readonly RoundScript[] = [
  {
    unlocks: ['shooter'],
    // T-010 (A-01): la disparadora se da por sabida; basta el aviso de una linea.
    quiet: true,
    // T-010 (A-05): el tope se queda en 5 todo el brote 1. Desde T-067 subir de nivel llega en el brote 2, pero el tope
    // sigue aqui: vale al rejugarlo con el brote 2 vencido (regla 15) y para el nivel base del Invernadero (T-023).
    levelCap: 5,
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [2] },
      { atMs: 15_000, kind: 'worm', lanes: [1] },
      { atMs: 24_000, kind: 'worm', lanes: [3] },
      { atMs: 32_000, kind: 'worm', lanes: [2] },
      { atMs: 39_000, kind: 'worm', lanes: [0] },
      { atMs: 45_000, kind: 'worm', lanes: [4] },
      { atMs: 52_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 60_000, kind: 'worm', lanes: [0, 4] },
    ],
  },
  {
    // T-067: hasta 0.21.1 desbloqueaba subir de nivel; ahora llega en la ronda 1 del brote 2.
    unlocks: [],
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [2] },
      { atMs: 8_000, kind: 'worm', lanes: [2] },
      { atMs: 16_000, kind: 'worm', lanes: [0, 4] },
      { atMs: 24_000, kind: 'worm', lanes: [1] },
      { atMs: 27_000, kind: 'worm', lanes: [1] },
      { atMs: 34_000, kind: 'worm', lanes: [3] },
      { atMs: 37_000, kind: 'worm', lanes: [3] },
      { atMs: 45_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 55_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 60_000, kind: 'worm', lanes: [2] },
      { atMs: 64_000, kind: 'worm', lanes: [2] },
    ],
  },
  {
    unlocks: ['fireMine'],
    levels: ENEMY_LEVELS.tables.early,
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [2] },
      { atMs: 10_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 22_000, kind: 'worm', lanes: [0] },
      { atMs: 23_500, kind: 'worm', lanes: [0] },
      { atMs: 25_000, kind: 'worm', lanes: [0] },
      { atMs: 36_000, kind: 'worm', lanes: [4] },
      { atMs: 37_500, kind: 'worm', lanes: [4] },
      { atMs: 39_000, kind: 'worm', lanes: [3, 4] },
      { atMs: 45_000, kind: 'armored', lanes: [2] },
      { atMs: 52_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 54_000, kind: 'worm', lanes: [2] },
      { atMs: 64_000, kind: 'worm', lanes: [0, 1] },
      { atMs: 66_000, kind: 'worm', lanes: [3, 4] },
    ],
  },
  {
    unlocks: ['iceMine'],
    levels: ENEMY_LEVELS.tables.early,
    groups: [
      { atMs: 3_000, kind: 'armored', lanes: [2] },
      { atMs: 12_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 22_000, kind: 'worm', lanes: [0, 4] },
      { atMs: 26_000, kind: 'spitter', lanes: [1] },
      { atMs: 30_000, kind: 'armored', lanes: [1] },
      { atMs: 36_000, kind: 'worm', lanes: [2, 3] },
      { atMs: 44_000, kind: 'armored', lanes: [4] },
      { atMs: 50_000, kind: 'worm', lanes: [0, 1] },
      { atMs: 54_000, kind: 'spitter', lanes: [3] },
      { atMs: 58_000, kind: 'worm', lanes: [2] },
      { atMs: 60_000, kind: 'worm', lanes: [2] },
      { atMs: 66_000, kind: 'armored', lanes: [0, 3] },
      { atMs: 72_000, kind: 'worm', lanes: [1, 4] },
    ],
  },
  {
    unlocks: ['fireInfuse', 'iceInfuse'],
    levels: ENEMY_LEVELS.tables.mid,
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 10_000, kind: 'armored', lanes: [2] },
      { atMs: 18_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 30_000, kind: 'armored', lanes: [0] },
      { atMs: 32_000, kind: 'worm', lanes: [0] },
      { atMs: 34_000, kind: 'worm', lanes: [0] },
      { atMs: 44_000, kind: 'armored', lanes: [4] },
      { atMs: 46_000, kind: 'worm', lanes: [3, 4] },
      { atMs: 58_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 61_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 72_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 78_000, kind: 'worm', lanes: [0, 2, 4] },
    ],
  },
  {
    unlocks: ['fuse'],
    levels: ENEMY_LEVELS.tables.mid,
    groups: [
      { atMs: 3_000, kind: 'spitter', lanes: [2] },
      { atMs: 10_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 18_000, kind: 'armored', lanes: [0] },
      { atMs: 24_000, kind: 'spitter', lanes: [4] },
      { atMs: 30_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'armored', lanes: [2] },
      { atMs: 42_000, kind: 'spitter', lanes: [1] },
      { atMs: 50_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 60_000, kind: 'armored', lanes: [3, 4] },
      { atMs: 66_000, kind: 'spitter', lanes: [0, 3] },
      { atMs: 74_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 82_000, kind: 'armored', lanes: [1] },
    ],
  },
  {
    unlocks: [],
    haste: 1.25,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.late,
    // T-009: un 50 % mas de cada tipo que en T-008 (50 gusanos, 12 acorazados y 12 escupidores).
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [0, 1, 3, 4] },
      { atMs: 6_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 9_000, kind: 'armored', lanes: [2] },
      { atMs: 11_000, kind: 'spitter', lanes: [0, 4] },
      { atMs: 14_000, kind: 'spitter', lanes: [1, 3] },
      { atMs: 17_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 20_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 22_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 26_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 30_000, kind: 'armored', lanes: [0, 4] },
      { atMs: 34_000, kind: 'spitter', lanes: [2] },
      { atMs: 36_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 40_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 42_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 46_000, kind: 'worm', lanes: [0, 4] },
      { atMs: 47_000, kind: 'spitter', lanes: [2] },
      { atMs: 52_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 56_000, kind: 'spitter', lanes: [0, 4] },
      { atMs: 58_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 62_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 66_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 69_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 72_000, kind: 'armored', lanes: [0, 2, 4] },
      { atMs: 76_000, kind: 'spitter', lanes: [1, 2, 3] },
      { atMs: 79_000, kind: 'spitter', lanes: [2] },
      { atMs: 82_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 85_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 88_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 92_000, kind: 'worm', lanes: [0, 2, 4] },
    ],
  },
  {
    unlocks: [],
    haste: 1.35,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.late,
    // T-009: un 50 % mas de cada tipo que en T-008 (59 gusanos, 20 acorazados y 15 escupidores).
    groups: [
      { atMs: 3_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 5_000, kind: 'worm', lanes: [1, 3] },
      { atMs: 8_000, kind: 'spitter', lanes: [0, 4] },
      { atMs: 10_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 12_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 15_000, kind: 'armored', lanes: [2] },
      { atMs: 18_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 20_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 23_000, kind: 'spitter', lanes: [1, 3] },
      { atMs: 25_000, kind: 'worm', lanes: [0, 4] },
      { atMs: 28_000, kind: 'armored', lanes: [0, 2, 4] },
      { atMs: 32_000, kind: 'spitter', lanes: [1, 3] },
      { atMs: 35_000, kind: 'armored', lanes: [0, 4] },
      { atMs: 38_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 44_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 48_000, kind: 'spitter', lanes: [2] },
      { atMs: 50_000, kind: 'armored', lanes: [1, 3] },
      { atMs: 53_000, kind: 'spitter', lanes: [0, 4] },
      { atMs: 56_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 60_000, kind: 'worm', lanes: [0, 1, 3, 4] },
      { atMs: 63_000, kind: 'armored', lanes: [2] },
      { atMs: 66_000, kind: 'armored', lanes: [0, 2, 4] },
      { atMs: 68_000, kind: 'spitter', lanes: [0, 1, 3, 4] },
      { atMs: 72_000, kind: 'worm', lanes: [1, 2, 3] },
      { atMs: 76_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 79_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 82_000, kind: 'spitter', lanes: [2] },
      { atMs: 85_000, kind: 'armored', lanes: [0, 4] },
      { atMs: 88_000, kind: 'worm', lanes: [0, 1, 2, 3, 4] },
      { atMs: 91_000, kind: 'armored', lanes: [1, 2, 3] },
      { atMs: 94_000, kind: 'worm', lanes: [0, 2, 4] },
      { atMs: 97_000, kind: 'spitter', lanes: [2] },
      { atMs: 99_000, kind: 'armored', lanes: [2] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.late,
    groups: [
      // T-009 (P-10): su escolta, un acorazado por carril, va a su paso para no dejarse adelantar. De nivel 10 (T-010).
      {
        atMs: 2_000,
        kind: 'armored',
        lanes: [0, 1, 2, 3, 4],
        level: 10,
        haste: ENEMIES.creeper.speed / ENEMIES.armored.speed,
        shout: 'escort',
      },
      { atMs: 5_500, kind: 'creeper', lanes: [2] },
    ],
  },
];
