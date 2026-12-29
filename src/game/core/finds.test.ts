import { describe, expect, it } from 'vitest';
import { OUTBREAKS, REFUGE } from '../config/balance';
import { findsLeft, firstWinSurvivors, isOutside, rollScouts, rollSurvivors, scoutBonus, scoutChance, someoneLeft, welcomeFinds, type FindsChance } from './finds';
import { outbreakNumber } from './outbreaks';
import { arrive, growRoom, openRefuge, seeRefuge, type Refuge } from './refuge';

/**
 * Lo que se encuentra fuera al ganar (T-076, spec 10, parte 3): supervivientes (RF-03, RF-12, EX-02 y EX-03) y lo que suman
 * los exploradores (RF-06, EX-01). El azar entra por `random`, en [0, 1).
 */
const always = () => 0;
const never = () => 0.999_999;
/** Justo por debajo y justo en el 20 %: sale y no sale. */
const justIn = () => 0.199_999;
const justOut = () => 0.2;

/** Una victoria en el brote numero `number` (del exterior desde el 5), por primera vez o al repetir, con `found` ya encontrados. */
const win = (number: number, { replay = true, found = 0 }: { replay?: boolean; found?: number } = {}): FindsChance => ({ outside: number >= 5, number, replay, found });

describe('encontrar supervivientes: de donde llega la gente (T-076, RF-03)', () => {
  it('los brotes 1 a 4 son de dentro; desde el 5, del exterior (el segundo acto)', () => {
    for (const outbreak of OUTBREAKS) expect(isOutside(outbreak.id)).toBe(outbreakNumber(outbreak.id) >= 5);
  });

  it('dentro nunca se encuentra a nadie ni hay nada que contar', () => {
    for (const number of [1, 2, 3, 4]) {
      expect(rollSurvivors(win(number), openRefuge(), always)).toBeNull();
      expect(rollSurvivors(win(number, { replay: false }), openRefuge(), always)).toBeNull();
    }
  });

  it('con el Refugio cerrado no llega nadie', () => {
    expect(rollSurvivors(win(5), null, always)).toBeNull();
    expect(rollSurvivors(win(7, { replay: false }), null, always)).toBeNull();
  });

  it('fuera, un 20 % de posibilidades de encontrar a uno en cada victoria', () => {
    expect(rollSurvivors(win(5), openRefuge(), justIn)).toMatchObject({ rolled: true, found: 1, rescued: 0, left: 1 });
    expect(rollSurvivors(win(5), openRefuge(), justOut)).toMatchObject({ rolled: true, found: 0, rescued: 0, left: 2 });
  });

  it('tambien la primera vez que se vence (EX-02)', () => {
    expect(rollSurvivors(win(6, { replay: false }), openRefuge(), always)).toMatchObject({ rolled: true, found: 1 });
  });

  it('como mucho 2 por brote (RF-12): con 2 encontrados ya no se tira, y se dice que no queda nadie', () => {
    expect(findsLeft(0)).toBe(2);
    expect(findsLeft(1)).toBe(1);
    expect(findsLeft(2)).toBe(0);
    expect(rollSurvivors(win(5, { found: 1 }), openRefuge(), always)).toMatchObject({ rolled: true, found: 1, left: 0 });
    expect(rollSurvivors(win(5, { found: 2 }), openRefuge(), always)).toEqual({ rolled: false, found: 0, rescued: 0, left: 0, waiting: 0, opened: [] });
  });

  it('cada brote desde el 7 trae 2 la primera vez que se vence (EX-03); al repetirlo, no', () => {
    expect(firstWinSurvivors(6)).toBe(0);
    expect(firstWinSurvivors(7)).toBe(REFUGE.finds.firstWin);
    expect(firstWinSurvivors(26)).toBe(2);
    // Un brote 7 de mentira: aun no existe.
    expect(rollSurvivors(win(7, { replay: false }), openRefuge(), never)).toMatchObject({ rolled: true, found: 0, rescued: 2 });
    expect(rollSurvivors(win(7, { replay: false }), openRefuge(), always)).toMatchObject({ found: 1, rescued: 2 });
    expect(rollSurvivors(win(7), openRefuge(), never)).toMatchObject({ found: 0, rescued: 0 });
  });

  it('el 20 % se tira una sola vez por victoria, y no se tira si no queda nadie', () => {
    let calls = 0;
    const counting = () => {
      calls += 1;
      return 0.5;
    };
    rollSurvivors(win(5), openRefuge(), counting);
    expect(calls).toBe(1);
    rollSurvivors(win(5, { found: 2 }), openRefuge(), counting);
    rollSurvivors(win(3), openRefuge(), counting);
    expect(calls).toBe(1);
  });
});

describe('¿queda alguien por encontrar en lo ya vencido? (T-127)', () => {
  const inside = ['creeper', 'elkCloner', 'brain', 'morris'];
  const refuge = openRefuge();

  it('con un brote de afuera vencido y sin encontrar a todos, si; dentro del refugio, nunca', () => {
    expect(someoneLeft([...inside, 'michelangelo'], refuge)).toBe(true);
    expect(someoneLeft(inside, refuge)).toBe(false);
    expect(someoneLeft([], refuge)).toBe(false);
  });

  it('encontrados todos los de los vencidos, no; con otro brote mas, otra vez si', () => {
    const all = { ...refuge, found: { michelangelo: REFUGE.finds.perOutbreak } };
    expect(someoneLeft([...inside, 'michelangelo'], all)).toBe(false);
    expect(someoneLeft([...inside, 'michelangelo', 'melissa'], all)).toBe(true);
  });

  it('con el Refugio cerrado, no: aun no llega nadie. Y un brote que ya no existe no cuenta', () => {
    expect(someoneLeft([...inside, 'michelangelo'], null)).toBe(false);
    expect(someoneLeft(['otro'], refuge)).toBe(false);
  });
});

describe('encontrar supervivientes: adonde van (T-076, SV-03)', () => {
  /** El Refugio de Ada con el sitio ampliado a 5 y uno mas, ya visto: 4 de 5, y el semillero lleno. */
  const fourOfFive = (): Refuge => seeRefuge(arrive(growRoom({ seeds: 99_999, gears: 0, refuge: openRefuge() }).refuge as Refuge, 1));

  it('con el Refugio lleno, quien llega espera de camino: no se pierde', () => {
    const finds = rollSurvivors(win(5), openRefuge(), always);
    expect(finds).toMatchObject({ found: 1, waiting: 1, opened: [] });
    const after = welcomeFinds(openRefuge(), 'michelangelo', finds!);
    expect(after).toMatchObject({ survivors: 3, waiting: 1, found: { michelangelo: 1 }, fresh: { waiting: 1 } });
  });

  it('el quinto abre los exploradores y lo dice; va al primer oficio con puesto libre', () => {
    const before = fourOfFive();
    expect(before.survivors).toBe(4);
    const finds = rollSurvivors(win(6), before, always);
    expect(finds).toMatchObject({ found: 1, waiting: 0, opened: ['scouts'] });
    const after = welcomeFinds(before, 'melissa', finds!);
    expect(after.opened).toEqual(['seedbed', 'scouts']);
    expect(after.unseen).toEqual(['scouts']);
    expect(after.jobs).toEqual({ seedbed: 2, scouts: 1 });
    expect(after.fresh).toEqual({ scouts: 1 });
  });

  it('se apunta en su brote, sin pasar del tope; los que trae la primera victoria no cuentan', () => {
    const one = welcomeFinds(openRefuge(), 'michelangelo', { rolled: true, found: 1, rescued: 0, left: 1, waiting: 1, opened: [] });
    const two = welcomeFinds(one, 'michelangelo', { rolled: true, found: 1, rescued: 0, left: 0, waiting: 1, opened: [] });
    expect(two.found).toEqual({ michelangelo: 2 });
    expect(two.waiting).toBe(2);
    const rescued = welcomeFinds(openRefuge(), 'fake7', { rolled: true, found: 0, rescued: 2, left: 2, waiting: 2, opened: [] });
    expect(rescued.found).toEqual({});
    expect(rescued.waiting).toBe(2);
  });
});

describe('los exploradores (T-076, RF-06, EX-01)', () => {
  it('15 % de posibilidades por cada uno, hasta el 60 %; un 5 % mas por cada uno, hasta el 25 %', () => {
    expect([0, 1, 2, 3, 4, 5].map(scoutChance)).toEqual([0, 15, 30, 45, 60, 60]);
    expect([0, 1, 2, 3, 4, 5].map(scoutBonus)).toEqual([0, 5, 10, 15, 20, 25]);
  });

  it('3 exploradores y una victoria de 300 semillas: 45 % de posibilidades de cobrar 45 mas', () => {
    expect(rollScouts(3, 300, () => 0.449)).toEqual({ scouts: 3, chance: 45, percent: 15, found: true, seeds: 45 });
    expect(rollScouts(3, 300, () => 0.45)).toEqual({ scouts: 3, chance: 45, percent: 15, found: false, seeds: 0 });
  });

  it('5 exploradores: 60 % (el tope, no 75 %) de un 25 % mas, hacia abajo', () => {
    expect(rollScouts(5, 1001, always)).toEqual({ scouts: 5, chance: 60, percent: 25, found: true, seeds: 250 });
    expect(rollScouts(5, 1001, () => 0.6)?.found).toBe(false);
  });

  it('sin nadie en el oficio no hay nada que contar ni se tira el azar', () => {
    let calls = 0;
    expect(
      rollScouts(0, 500, () => {
        calls += 1;
        return 0;
      }),
    ).toBeNull();
    expect(calls).toBe(0);
  });
});
