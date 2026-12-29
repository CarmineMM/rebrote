import { describe, expect, it } from 'vitest';
import { LIMITS, OUTBREAKS, RESEARCH, SLINGSHOT, SLINGSHOT_UPGRADES, WORKSHOP } from '../config/balance';
import { createMatch } from './match';
import { choosesCards, ownedCards } from './cards';
import { doResearch, researchBlocker, type ResearchId } from './research';
import { availableCards, carriedFeatures } from './unlocks';
import { ownedSoFar } from './route';
import { slingshotStats } from './slingshot';
import {
  SLINGSHOT_UPGRADE_IDS,
  buySlingshotUpgrade,
  canImproveSlingshot,
  isSlingshotRevealed,
  nextSlingshotStep,
  ownsSlingshot,
  slingshotCurrency,
  slingshotUpgradeBlocker,
  slingshotUpgradeTotal,
  withoutOrphans,
  type SlingshotWallet,
} from './slingshotUpgrades';
import { WORKSHOP_UPGRADE_IDS, upgradesOf, workshopTotal } from './workshop';

/** Conseguir y mejorar el Tirachinas (T-113). TI-06 a TI-09, decididas por Carmine el 26 dic 2026. */
const SASSER = ['melissa', 'nimda', 'sasser'];
const wallet = (over: Partial<SlingshotWallet> = {}): SlingshotWallet => ({ seeds: 0, gears: 0, defeated: SASSER, research: [], upgrades: {}, ...over });
const mine: readonly ResearchId[] = ['slingshot'];

describe('hacer el Tirachinas (TI-06)', () => {
  it('se destapa al vencer a Sasser, no antes', () => {
    expect(isSlingshotRevealed(['melissa', 'nimda'])).toBe(false);
    expect(isSlingshotRevealed(SASSER)).toBe(true);
    expect(researchBlocker(wallet({ seeds: 9e5, gears: 9e4, defeated: ['melissa', 'nimda'] }), 'slingshot')).toBe('locked');
  });

  it('cuesta 17.000 semillas y 425 engranajes (T-128); si falta cualquiera de los dos, no cobra nada', () => {
    expect(RESEARCH.slingshot).toEqual({ price: 17_000, gears: 425, after: 'sasser' });
    const fewSeeds = wallet({ seeds: 16_999, gears: 425 });
    const fewGears = wallet({ seeds: 21_000, gears: 424 });
    expect([researchBlocker(fewSeeds, 'slingshot'), researchBlocker(fewGears, 'slingshot')]).toEqual(['seeds', 'gears']);
    expect(doResearch(fewSeeds, 'slingshot')).toBe(fewSeeds);
    expect(doResearch(fewGears, 'slingshot')).toBe(fewGears);
    const done = doResearch(wallet({ seeds: 17_100, gears: 435 }), 'slingshot');
    expect(done).toMatchObject({ seeds: 100, gears: 10, research: ['slingshot'] });
    expect(ownsSlingshot(done.research)).toBe(true);
    // El segundo clic no vuelve a cobrar.
    expect(doResearch({ ...done, seeds: 9e5, gears: 9e4 }, 'slingshot').seeds).toBe(9e5);
  });

  it('hecho, es la sexta carta y se elige antes de cualquier brote, tambien al rejugar (regla 15)', () => {
    const features = ownedSoFar(OUTBREAKS.slice(0, 10).map(({ id }) => id)).features;
    expect(choosesCards(ownedCards(features, false))).toBe(false);
    const owned = ownedCards(features, ownsSlingshot(mine));
    expect(owned).toHaveLength(LIMITS.maxCards + 1);
    expect(choosesCards(owned)).toBe(true);
    for (const { id } of OUTBREAKS) {
      const match = createMatch(5000, 0, id, true, [], 1, [...carriedFeatures(id, SASSER), 'slingshot'], undefined, undefined, mine, false, ['shooter', 'slingshot']);
      expect(availableCards(match), id).toContain('slingshot');
    }
  });
});

describe('mejorarlo (TI-07 y TI-08)', () => {
  it('son la horquilla, con engranajes, y la liana, con semillas', () => {
    expect(SLINGSHOT_UPGRADE_IDS).toEqual(upgradesOf('slingshot'));
    expect(SLINGSHOT_UPGRADE_IDS.map(slingshotCurrency)).toEqual(['gears', 'seeds']);
    for (const id of SLINGSHOT_UPGRADE_IDS) expect(SLINGSHOT_UPGRADES[id].prices).toHaveLength(WORKSHOP[id].length);
  });

  it('1700 engranajes la horquilla y 90.000 semillas la liana; el Taller sigue contando solo lo suyo', () => {
    expect(SLINGSHOT_UPGRADE_IDS.map(slingshotUpgradeTotal)).toEqual([1700, 90_000]);
    expect(workshopTotal()).toBe(1040);
    expect(WORKSHOP_UPGRADE_IDS).toEqual(['cord', 'bolt']);
  });

  it('cada una cobra solo de su moneda, en cualquier orden', () => {
    const start = wallet({ seeds: 6000, gears: 320, research: mine });
    const vine = buySlingshotUpgrade(start, 'vine');
    expect(vine).toMatchObject({ seeds: 0, gears: 320, upgrades: { vine: 1 } });
    const both = buySlingshotUpgrade(buySlingshotUpgrade(vine, 'fork'), 'fork');
    expect(both).toMatchObject({ seeds: 0, gears: 0, upgrades: { vine: 1, fork: 2 } });
  });

  it('sin tenerlo, sin su moneda o al maximo no se puede, y no cambia nada', () => {
    const rich = { seeds: 9e5, gears: 9e4 };
    const cases = [
      [wallet(rich), 'fork', 'not-owned'],
      [wallet({ ...rich, gears: 119, research: mine }), 'fork', 'gears'],
      [wallet({ ...rich, seeds: 5999, research: mine }), 'vine', 'seeds'],
      [wallet({ ...rich, research: mine, upgrades: { fork: 5 } }), 'fork', 'max-step'],
    ] as const;
    for (const [w, id, blocker] of cases) {
      expect(slingshotUpgradeBlocker(w, id)).toBe(blocker);
      expect(buySlingshotUpgrade(w, id)).toBe(w);
    }
    expect(nextSlingshotStep({ fork: 5 }, 'fork')).toBeNull();
  });

  it('la mesa avisa si se puede pagar cualquiera de las dos', () => {
    expect(canImproveSlingshot(wallet({ gears: 120 }))).toBe(false);
    expect(canImproveSlingshot(wallet({ gears: 119, seeds: 5999, research: mine }))).toBe(false);
    expect(canImproveSlingshot(wallet({ gears: 120, research: mine }))).toBe(true);
    expect(canImproveSlingshot(wallet({ seeds: 6000, research: mine }))).toBe(true);
    expect(canImproveSlingshot(wallet({ seeds: 9e5, gears: 9e4, research: mine, upgrades: { fork: 5, vine: 5 } }))).toBe(false);
  });

  it('comprarlo todo cuesta justo 17.000 + 90.000 semillas y 425 + 1700 engranajes, y lanza el doble de fuerte cada 2 s', () => {
    let now = doResearch(wallet({ seeds: 107_000, gears: 2125 }), 'slingshot');
    for (const id of SLINGSHOT_UPGRADE_IDS) for (let i = 0; i < 5; i++) now = buySlingshotUpgrade(now, id);
    expect(now).toMatchObject({ seeds: 0, gears: 0, upgrades: { fork: 5, vine: 5 } });
    expect(slingshotStats(1, now.upgrades)).toEqual({ damage: 2 * SLINGSHOT.damage, fireIntervalMs: 2000 });
  });

  it('horquilla en el nivel 3, liana sin mejorar y nivel base 6: 942 por vaina cada 3,2 s', () => {
    const { damage, fireIntervalMs } = slingshotStats(6, { fork: 2 });
    expect([Math.round(damage), fireIntervalMs]).toEqual([942, 3200]);
  });

  it('lo guardado con mejoras y sin la pieza: las suyas no cuentan, las de la ballesta si', () => {
    expect(withoutOrphans({ cord: 2, fork: 3, vine: 1 }, [])).toEqual({ cord: 2 });
    expect(withoutOrphans({ cord: 2, fork: 3 }, mine)).toEqual({ cord: 2, fork: 3 });
  });
});
