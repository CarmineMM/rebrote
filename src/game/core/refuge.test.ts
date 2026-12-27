import { describe, expect, it } from 'vitest';
import { GEARS, OUTBREAKS, REFUGE, SEEDS } from '../config/balance';
import {
  addPost,
  arrive,
  basketRoom,
  benchHarvest,
  benchYield,
  boxRoom,
  canMove,
  collectBox,
  fillBox,
  isBoxFull,
  refugeCountFromParam,
  refugeWithAtLeast,
  collectBasket,
  fillBasket,
  freePosts,
  growRoom,
  isBasketFull,
  isJobs,
  isTradeOpen,
  canSendAway,
  farewellGain,
  hasNews,
  peopleAt,
  population,
  seeRefuge,
  sendAway,
  matchJobs,
  maxPosts,
  moveSurvivor,
  NO_JOBS,
  nextPost,
  nextRoom,
  openRefuge,
  opensAt,
  postBlocker,
  resting,
  roomBlocker,
  sanitizeRefuge,
  seedbedHarvest,
  seedbedYield,
  TRADE_IDS,
  tradePosts,
  workers,
  type Refuge,
  type RefugeWallet,
} from './refuge';
import { roundCount } from './outbreaks';

/**
 * El Refugio (T-075, spec 10, parte 3): los supervivientes de Ada, el sitio, los oficios con sus puestos y el semillero
 * con su cesto. SV-03: quien llega va al primer oficio abierto con puesto libre. SV-04: la ronda del jefe no cuenta.
 */
const wallet = (refuge: Refuge | null, seeds = 0, gears = 0): RefugeWallet => ({ seeds, gears, refuge });

describe('Refugio: los oficios y sus numeros (RF-04, RF-08, RF-11)', () => {
  it('hay cuatro oficios, en orden, que se abren con 3, 5, 8 y 11 supervivientes', () => {
    expect(TRADE_IDS).toEqual(['seedbed', 'scouts', 'bench', 'runners']);
    expect(TRADE_IDS.map(opensAt)).toEqual([3, 5, 8, 11]);
  });

  it('cada oficio empieza con 2 puestos y llega a 5, o a 6 el semillero y el banco; del 3.º al 6.º cuestan 20, 40, 80 y 140 engranajes (0.44.0, Carmine)', () => {
    expect(REFUGE.posts.start).toBe(2);
    expect(TRADE_IDS.map(maxPosts)).toEqual([6, 5, 6, 5]);
    expect(REFUGE.posts.prices).toEqual([20, 40, 80, 140]);
    // Hay precio para todos los puestos que se pueden montar.
    expect(REFUGE.posts.start + REFUGE.posts.prices.length).toBe(Math.max(...TRADE_IDS.map(maxPosts)));
  });

  it('el sitio pasa de 3 a 5, 8, 11, 15 y 20 por 880, 1760, 3300, 5500 y 8800 semillas (0.42.0, Carmine)', () => {
    expect(REFUGE.room.start).toBe(3);
    expect(REFUGE.room.steps.map((step) => [step.to, step.price])).toEqual([
      [5, 880],
      [8, 1760],
      [11, 3300],
      [15, 5500],
      [20, 8800],
    ]);
  });
});

describe('Refugio: llegan los supervivientes de Ada (RF-03, SV-03)', () => {
  it('abre con 3 supervivientes y sitio para 3: el semillero abierto, dos en el y uno descansa', () => {
    const refuge = openRefuge();
    expect(refuge.survivors).toBe(3);
    expect(refuge.room).toBe(3);
    expect(refuge.waiting).toBe(0);
    expect(refuge.opened).toEqual(['seedbed']);
    expect(refuge.jobs).toEqual({ seedbed: 2 });
    expect(resting(refuge)).toBe(1);
    expect(refuge.basket).toBe(0);
  });

  it('los demas oficios siguen cerrados', () => {
    const refuge = openRefuge();
    expect(TRADE_IDS.filter((id) => !isTradeOpen(refuge, id))).toEqual(['scouts', 'bench', 'runners']);
    expect(freePosts(refuge, 'scouts')).toBe(0);
  });

  it('quien no cabe espera "de camino" y entra al ampliar el sitio, al primer oficio con puesto libre', () => {
    const full = arrive(openRefuge(), 2);
    expect(full.survivors).toBe(3);
    expect(full.waiting).toBe(2);
    const grown = growRoom(wallet(full, 880)).refuge as Refuge;
    expect(grown.survivors).toBe(5);
    expect(grown.waiting).toBe(0);
    // Con 5 se abren los exploradores, y los dos que entran van alli: el semillero ya esta lleno.
    expect(grown.opened).toEqual(['seedbed', 'scouts']);
    expect(grown.jobs).toEqual({ seedbed: 2, scouts: 2 });
    expect(resting(grown)).toBe(1);
  });

  it('sin puesto libre en ningun oficio abierto, quien llega descansa', () => {
    const refuge = growRoom(wallet(openRefuge(), 880)).refuge as Refuge;
    const more = arrive(refuge, 1);
    expect(more.survivors).toBe(4);
    expect(more.jobs).toEqual({ seedbed: 2 });
    expect(resting(more)).toBe(2);
  });

  it('un oficio abierto no se cierra', () => {
    const refuge: Refuge = { ...openRefuge(), survivors: 2, jobs: { seedbed: 2 } };
    expect(isTradeOpen(arrive(refuge, 0), 'seedbed')).toBe(true);
  });
});

describe('Refugio: el reparto (RF-05)', () => {
  it('se mueve a uno del descanso a un oficio con puesto libre y de vuelta, gratis', () => {
    const refuge = openRefuge();
    const montado = addPost(wallet(refuge, 0, 20), 'seedbed').refuge as Refuge;
    const moved = moveSurvivor(montado, 'rest', 'seedbed');
    expect(workers(moved.jobs, 'seedbed')).toBe(3);
    expect(resting(moved)).toBe(0);
    const back = moveSurvivor(moved, 'seedbed', 'rest');
    expect(back.jobs).toEqual({ seedbed: 2 });
    expect(resting(back)).toBe(1);
  });

  it('no se pone a mas gente que puestos ni en un oficio cerrado', () => {
    const refuge = openRefuge();
    expect(canMove(refuge, 'rest', 'seedbed')).toBe(false);
    expect(moveSurvivor(refuge, 'rest', 'seedbed')).toBe(refuge);
    expect(moveSurvivor(refuge, 'rest', 'scouts')).toBe(refuge);
  });

  it('no se mueve a quien no hay: nadie descansando o nadie en el oficio', () => {
    const working = moveSurvivor(openRefuge(), 'seedbed', 'rest');
    const allResting = moveSurvivor(working, 'seedbed', 'rest');
    expect(allResting.jobs).toEqual(NO_JOBS);
    expect(moveSurvivor(allResting, 'seedbed', 'rest')).toBe(allResting);
    expect(moveSurvivor(allResting, 'rest', 'rest')).toBe(allResting);
  });

  it('de un oficio a otro, si el otro tiene puesto libre', () => {
    const refuge = growRoom(wallet(arrive(openRefuge(), 2), 880)).refuge as Refuge;
    const freed = moveSurvivor(refuge, 'scouts', 'rest');
    const moved = moveSurvivor(freed, 'seedbed', 'scouts');
    expect(moved.jobs).toEqual({ seedbed: 1, scouts: 2 });
  });

  it('la partida se lleva el reparto de ahora, sin oficios vacios; sin Refugio, nadie', () => {
    expect(matchJobs(openRefuge())).toEqual({ seedbed: 2 });
    expect(matchJobs(moveSurvivor(moveSurvivor(openRefuge(), 'seedbed', 'rest'), 'seedbed', 'rest'))).toEqual({});
    expect(matchJobs(null)).toEqual(NO_JOBS);
  });
});

describe('Refugio: ampliar el sitio con semillas (RF-08)', () => {
  it('de 3 a 5 cuesta 880; sin semillas bastantes no se puede', () => {
    const refuge = openRefuge();
    expect(nextRoom(refuge)).toEqual({ room: 5, price: 880, gears: 0 });
    expect(roomBlocker(wallet(refuge, 879))).toBe('seeds');
    expect(growRoom(wallet(refuge, 879)).refuge).toBe(refuge);
    const grown = growRoom(wallet(refuge, 1000));
    expect(grown.seeds).toBe(120);
    expect(grown.refuge?.room).toBe(5);
  });

  it('dos clics seguidos no cobran dos veces: el segundo ve el saldo ya descontado', () => {
    const once = growRoom(wallet(openRefuge(), 1000));
    expect(growRoom(once)).toBe(once);
  });

  it('llega a 20 y no pasa de ahi', () => {
    let current = wallet(openRefuge(), 99_999, 500);
    for (let i = 0; i < 5; i++) current = growRoom(current);
    expect(current.refuge?.room).toBe(20);
    expect(current.seeds).toBe(99_999 - 880 - 1760 - 3300 - 5500 - 8800);
    expect(current.gears).toBe(500 - 170 - 260);
    expect(nextRoom(current.refuge as Refuge)).toBeNull();
    expect(roomBlocker(current)).toBe('max-step');
    expect(growRoom(current)).toBe(current);
  });

  it('de 11 a 15 en adelante pide ademas engranajes, el 3 % de sus semillas redondeado a 10 (0.42.1, Carmine)', () => {
    const at = (room: number) => nextRoom({ ...openRefuge(), room });
    expect([3, 5, 8, 11, 15].map((room) => at(room)?.gears)).toEqual([0, 0, 0, 170, 260]);
    for (const room of [11, 15]) expect(at(room)!.gears).toBe(Math.round((at(room)!.price * 0.03) / 10) * 10);
    const short = wallet({ ...openRefuge(), room: 11 }, 5600, 169);
    expect(roomBlocker(short)).toBe('gears');
    expect(growRoom(short)).toBe(short);
    expect(growRoom({ ...short, gears: 175 })).toMatchObject({ seeds: 100, gears: 5, refuge: { room: 15 } });
  });

  it('sin Refugio no hay sitio que ampliar', () => {
    expect(roomBlocker(wallet(null, 99_999))).toBe('closed');
  });
});

describe('Refugio: montar puestos con engranajes (RF-08)', () => {
  it('el 3.º cuesta 20, el 4.º 40, el 5.º 80 y, donde lo hay, el 6.º 140; despues, ninguno mas', () => {
    let current = wallet(openRefuge(), 0, 300);
    const paid: number[] = [];
    for (let next = nextPost(current.refuge as Refuge, 'seedbed'); next; next = nextPost(current.refuge as Refuge, 'seedbed')) {
      expect(next.post).toBe(3 + paid.length);
      paid.push(next.price);
      current = addPost(current, 'seedbed');
    }
    expect(paid).toEqual([20, 40, 80, 140]);
    expect(tradePosts(current.refuge as Refuge, 'seedbed')).toBe(6);
    expect(current.gears).toBe(20);
    // Los exploradores se quedan en 5.
    expect(nextPost({ ...openRefuge(), posts: { scouts: 4 } }, 'scouts')).toEqual({ post: 5, price: 80 });
    expect(nextPost({ ...openRefuge(), posts: { scouts: 5 } }, 'scouts')).toBeNull();
    expect(postBlocker(current, 'seedbed')).toBe('max-step');
    expect(addPost(current, 'seedbed')).toBe(current);
  });

  it('sin engranajes bastantes, o en un oficio cerrado, no se monta', () => {
    const poor = wallet(openRefuge(), 0, 9);
    expect(postBlocker(poor, 'seedbed')).toBe('gears');
    expect(addPost(poor, 'seedbed')).toBe(poor);
    const rich = wallet(openRefuge(), 0, 100);
    expect(postBlocker(rich, 'scouts')).toBe('closed');
    expect(addPost(rich, 'scouts')).toBe(rich);
  });
});

describe('Refugio: el semillero y su cesto (RF-11, SV-04)', () => {
  it('95 semillas por superviviente por ronda superada (0.31.9): 2 en el semillero y 7 rondas dan 1330; 3, 1995', () => {
    expect(REFUGE.seedbed.perRound).toBe(95);
    expect(seedbedYield({ seedbed: 2 }, 7)).toBe(1330);
    expect(seedbedYield({ seedbed: 3 }, 7)).toBe(1995);
  });

  it('sin rondas superadas o sin nadie en el semillero no produce', () => {
    expect(seedbedYield({ seedbed: 2 }, 0)).toBe(0);
    expect(seedbedYield({}, 7)).toBe(0);
    expect(seedbedYield({ scouts: 2 }, 7)).toBe(0);
  });

  it('el cesto guarda 8000: con 7990 y una partida que daria 1330, se queda en 8000 y avisa de que se lleno', () => {
    expect(REFUGE.seedbed.basket).toBe(8000);
    const refuge = { ...openRefuge(), basket: 7990 };
    expect(basketRoom(refuge)).toBe(10);
    expect(seedbedHarvest({ seedbed: 2 }, 7, basketRoom(refuge))).toEqual({ stored: 10, full: true });
    const filled = fillBasket(refuge, 10);
    expect(filled.basket).toBe(8000);
    expect(isBasketFull(filled)).toBe(true);
    expect(fillBasket(filled, 42)).toBe(filled);
  });

  it('en el cesto vacio cabe el brote mas largo con los seis puestos ocupados', () => {
    const longest = Math.max(...OUTBREAKS.map((outbreak) => roundCount(outbreak.id))) - 1;
    expect(seedbedYield({ seedbed: maxPosts('seedbed') }, longest)).toBeLessThanOrEqual(REFUGE.seedbed.basket);
  });

  it('lo que cabe entero no llena el cesto', () => {
    expect(seedbedHarvest({ seedbed: 2 }, 7, REFUGE.seedbed.basket)).toEqual({ stored: 1330, full: false });
    expect(seedbedHarvest({ seedbed: 2 }, 0, 0)).toEqual({ stored: 0, full: false });
  });

  it('recoger pasa el cesto al saldo y lo deja vacio; vacio, no hace nada', () => {
    const before = wallet({ ...openRefuge(), basket: 63 }, 100);
    const after = collectBasket(before);
    expect(after.seeds).toBe(163);
    expect(after.refuge?.basket).toBe(0);
    expect(collectBasket(after)).toBe(after);
  });

  it('con el saldo cerca del maximo, recoger no se pasa: lo que no cabe se queda en el cesto', () => {
    const before = wallet({ ...openRefuge(), basket: 63 }, SEEDS.maxBalance - 20);
    const after = collectBasket(before);
    expect(after.seeds).toBe(SEEDS.maxBalance);
    expect(after.refuge?.basket).toBe(43);
    const capped = wallet({ ...openRefuge(), basket: 63 }, SEEDS.maxBalance);
    expect(collectBasket(capped)).toBe(capped);
  });
});

describe('Refugio: lo guardado', () => {
  it('un reparto valido solo tiene oficios que existen con gente de 0 a sus puestos (5 o 6)', () => {
    expect(isJobs({})).toBe(true);
    expect(isJobs({ seedbed: 2, scouts: 0 })).toBe(true);
    expect(isJobs({ seedbed: 6, bench: 6, scouts: 5 })).toBe(true);
    expect(isJobs({ seedbed: 7 })).toBe(false);
    expect(isJobs({ scouts: 6 })).toBe(false);
    expect(isJobs({ seedbed: 1.5 })).toBe(false);
    expect(isJobs({ farm: 1 })).toBe(false);
    expect(isJobs([])).toBe(false);
  });

  it('un Refugio bien guardado vuelve igual', () => {
    const refuge = addPost(growRoom(wallet(arrive(openRefuge(), 4), 800, 10)), 'seedbed').refuge as Refuge;
    const kept = fillBasket(refuge, 84);
    expect(sanitizeRefuge(JSON.parse(JSON.stringify(kept)))).toEqual(kept);
  });

  it('sin Refugio guardado, o con algo que no se entiende, no hay Refugio', () => {
    expect(sanitizeRefuge(undefined)).toBeNull();
    expect(sanitizeRefuge(null)).toBeNull();
    expect(sanitizeRefuge('refugio')).toBeNull();
  });

  it('de uno roto se queda con lo que cuadra', () => {
    const refuge = sanitizeRefuge({ survivors: 3, room: 4, waiting: -1, posts: { seedbed: 9, scouts: 3 }, jobs: { seedbed: 5, bench: 1 }, opened: ['farm'], basket: 99_999, box: 999 });
    // Un sitio que no existe vuelve al de salida; los puestos que no caben, a los de salida.
    expect(refuge).toEqual({ survivors: 3, waiting: 0, room: 3, posts: { scouts: 3 }, jobs: { seedbed: 2 }, opened: ['seedbed'], basket: REFUGE.seedbed.basket, box: REFUGE.bench.box, found: {}, fresh: {}, unseen: [] });
  });

  it('nunca mas gente trabajando que supervivientes', () => {
    const refuge = sanitizeRefuge({ survivors: 5, room: 5, posts: { seedbed: 5, scouts: 5 }, jobs: { seedbed: 4, scouts: 4 }, opened: ['seedbed', 'scouts'], basket: 0 });
    expect(refuge?.jobs).toEqual({ seedbed: 4, scouts: 1 });
  });
});

describe('Refugio: quien es nuevo (T-076)', () => {
  it('los de Ada no salen como nuevos: el Refugio entero lo es', () => {
    expect(openRefuge()).toMatchObject({ fresh: {}, unseen: [], found: {} });
    expect(hasNews(openRefuge())).toBe(false);
  });

  it('quien llega de fuera queda senalado donde fue a parar, y el oficio que abre, sin ver', () => {
    const grown = growRoom(wallet(openRefuge(), 99_999)).refuge as Refuge;
    const after = arrive(grown, 2);
    expect(after).toMatchObject({ survivors: 5, jobs: { seedbed: 2, scouts: 2 }, fresh: { scouts: 2 }, unseen: ['scouts'] });
    expect(hasNews(after)).toBe(true);
  });

  it('las marcas se suman entre victorias y, al entrar al Refugio, se borran', () => {
    const twice = arrive(arrive(openRefuge(), 1), 1);
    expect(twice.fresh).toEqual({ waiting: 2 });
    const seen = seeRefuge(twice);
    expect(seen).toMatchObject({ fresh: {}, unseen: [], waiting: 2 });
    expect(hasNews(seen)).toBe(false);
    expect(seeRefuge(seen)).toBe(seen);
  });

  it('ampliar el sitio no marca como nuevos a los que ya se vieron esperando', () => {
    const waiting = seeRefuge(arrive(openRefuge(), 1));
    const grown = growRoom(wallet(waiting, 99_999)).refuge as Refuge;
    expect(grown).toMatchObject({ survivors: 4, waiting: 0, fresh: {} });
  });
});

describe('Refugio: enviar a otro refugio (T-076, MR-01 a MR-04)', () => {
  /** El Refugio de Ada ampliado a 5 con 2 mas: 5 de 5 y los exploradores abiertos, con 1 de camino; ya visto. */
  const full = (): Refuge => seeRefuge(arrive(growRoom(wallet(openRefuge(), 99_999)).refuge as Refuge, 3));

  it('se puede enviar a cualquiera: de un oficio, a quien descansa o a uno de camino (MR-03)', () => {
    const refuge = full();
    expect(refuge).toMatchObject({ survivors: 5, waiting: 1, jobs: { seedbed: 2, scouts: 2 } });
    expect(resting(refuge)).toBe(1);
    for (const spot of ['seedbed', 'scouts', 'rest', 'waiting'] as const) expect(canSendAway(refuge, spot)).toBe(true);
    expect(canSendAway(refuge, 'bench')).toBe(false);
    expect(canSendAway(openRefuge(), 'waiting')).toBe(false);
  });

  it('deja el regalo elegido (MR-02): 150 semillas u 8 engranajes', () => {
    const refuge = full();
    expect(sendAway(wallet(refuge, 10, 1), 'rest', 'seeds')).toMatchObject({ seeds: 160, gears: 1 });
    expect(sendAway(wallet(refuge, 10, 1), 'rest', 'gears')).toMatchObject({ seeds: 10, gears: 9 });
  });

  it('su sitio queda libre y entra el que esperaba de camino, que va al primer oficio con puesto libre', () => {
    const after = sendAway(wallet(full()), 'scouts', 'seeds').refuge as Refuge;
    expect(after).toMatchObject({ survivors: 5, waiting: 0, jobs: { seedbed: 2, scouts: 2 } });
    const fromRest = sendAway(wallet(full()), 'rest', 'seeds').refuge as Refuge;
    expect(fromRest).toMatchObject({ survivors: 5, waiting: 0 });
    expect(resting(fromRest)).toBe(1);
  });

  it('enviar a uno de camino no cambia a los de dentro', () => {
    const before = full();
    const after = sendAway(wallet(before), 'waiting', 'gears').refuge as Refuge;
    expect(after).toMatchObject({ survivors: 5, waiting: 0, jobs: before.jobs });
  });

  it('los oficios abiertos siguen abiertos aunque se quede con menos gente, y se puede enviar a todos (MR-04)', () => {
    let refuge = full();
    let w = wallet(refuge);
    while (population(refuge) > 0) {
      const spot = (['waiting', 'rest', 'scouts', 'seedbed'] as const).find((candidate) => canSendAway(refuge, candidate));
      if (!spot) break;
      w = sendAway(w, spot, 'seeds');
      refuge = w.refuge as Refuge;
    }
    expect(refuge).toMatchObject({ survivors: 0, waiting: 0, jobs: {}, opened: ['seedbed', 'scouts'] });
    expect(w.seeds).toBe(6 * REFUGE.farewell.seeds);
    expect(isTradeOpen(refuge, 'scouts')).toBe(true);
  });

  it('un segundo clic que llega tarde no envia a otro ni da otro regalo', () => {
    const before = wallet(full(), 0, 0);
    const seen = population(before.refuge as Refuge);
    const once = sendAway(before, 'rest', 'gears', seen);
    expect(once.gears).toBe(8);
    expect(sendAway(once, 'rest', 'gears', seen)).toBe(once);
  });

  it('sin nadie en ese sitio, o sin Refugio, no hace nada', () => {
    const refuge = openRefuge();
    const before = wallet(refuge, 5, 5);
    expect(sendAway(before, 'waiting', 'seeds')).toBe(before);
    expect(sendAway(before, 'bench', 'seeds')).toBe(before);
    const closed = wallet(null);
    expect(sendAway(closed, 'rest', 'seeds')).toBe(closed);
  });

  it('el regalo no pasa del tope de su moneda', () => {
    expect(farewellGain({ seeds: SEEDS.maxBalance - 40, gears: 0 }, 'seeds')).toBe(40);
    expect(farewellGain({ seeds: SEEDS.maxBalance, gears: 0 }, 'seeds')).toBe(0);
    const after = sendAway(wallet(openRefuge(), SEEDS.maxBalance - 40), 'rest', 'seeds');
    expect(after.seeds).toBe(SEEDS.maxBalance);
    expect(after.refuge?.survivors).toBe(2);
  });

  it('si se va un recien llegado, su marca de nuevo se va con el', () => {
    const fresh = arrive(openRefuge(), 1);
    expect(fresh.fresh).toEqual({ waiting: 1 });
    expect(sendAway(wallet(fresh), 'waiting', 'seeds').refuge?.fresh).toEqual({});
    expect(peopleAt(fresh, 'waiting')).toBe(1);
  });
});

describe('Refugio: lo guardado de T-076', () => {
  it('se queda con los encontrados de cada brote, sin pasar del tope, y con las marcas que cuadran', () => {
    const refuge = sanitizeRefuge({
      ...openRefuge(),
      waiting: 1,
      found: { michelangelo: 1, melissa: 9, nada: 0, roto: 'x' },
      fresh: { seedbed: 5, rest: 1, waiting: 1, farm: 2 },
      unseen: ['seedbed', 'scouts', 'farm'],
    });
    expect(refuge?.found).toEqual({ michelangelo: 1, melissa: REFUGE.finds.perOutbreak });
    expect(refuge?.fresh).toEqual({ seedbed: 2, rest: 1, waiting: 1 });
    expect(refuge?.unseen).toEqual(['seedbed']);
  });
});

describe('Refugio: el banco del taller y su caja (T-077, RF-11)', () => {
  it('3 engranajes por superviviente por ronda superada (0.31.9)', () => {
    expect(REFUGE.bench.perRound).toBe(3);
    expect(benchYield({ bench: 4 }, 7)).toBe(84);
    expect(benchYield({ bench: 1 }, 1)).toBe(3);
    expect(benchYield({ bench: 2 }, 0)).toBe(0);
    expect(benchYield({ seedbed: 2 }, 9)).toBe(0);
    expect(benchYield({ bench: 3 }, -1)).toBe(0);
  });

  it('en la caja vacia cabe el brote mas largo con los seis puestos ocupados', () => {
    const longest = Math.max(...OUTBREAKS.map((outbreak) => roundCount(outbreak.id))) - 1;
    expect(benchYield({ bench: maxPosts('bench') }, longest)).toBeLessThanOrEqual(REFUGE.bench.box);
  });

  it('la caja guarda hasta 200: llena, no suma mas', () => {
    expect(REFUGE.bench.box).toBe(200);
    const refuge = openRefuge();
    expect(boxRoom(null)).toBe(0);
    expect(boxRoom(refuge)).toBe(REFUGE.bench.box);
    expect(benchHarvest({ bench: 4 }, 7, 200)).toEqual({ stored: 84, full: false });
    expect(benchHarvest({ bench: 4 }, 7, 5)).toEqual({ stored: 5, full: true });
    expect(benchHarvest({ bench: 4 }, 7, 0)).toEqual({ stored: 0, full: true });
    expect(benchHarvest({}, 7, 0)).toEqual({ stored: 0, full: false });
    const full = fillBox(fillBox(refuge, 150), 150);
    expect(full.box).toBe(REFUGE.bench.box);
    expect(isBoxFull(full)).toBe(true);
    expect(fillBox(full, 3)).toBe(full);
  });

  it('"Recoger" pasa la caja al saldo de engranajes sin pasar del tope; lo que no cabe se queda', () => {
    const stash = { seeds: 0, gears: 4, refuge: { ...openRefuge(), box: 12 } };
    expect(collectBox(stash)).toMatchObject({ gears: 16, refuge: { box: 0 } });
    const rich = { ...stash, gears: GEARS.maxBalance - 5 };
    expect(collectBox(rich)).toMatchObject({ gears: GEARS.maxBalance, refuge: { box: 7 } });
    expect(collectBox({ ...stash, refuge: openRefuge() })).toEqual({ ...stash, refuge: openRefuge() });
    expect(collectBox({ seeds: 0, gears: 0, refuge: null })).toEqual({ seeds: 0, gears: 0, refuge: null });
  });
});

describe('Refugio: el atajo de desarrollo ?refugio=N (T-077)', () => {
  it('lee un numero de 1 al sitio maximo', () => {
    expect(refugeCountFromParam(null)).toBeNull();
    expect(refugeCountFromParam('11')).toBe(11);
    expect(refugeCountFromParam(' 8 ')).toBe(8);
    expect(refugeCountFromParam('0')).toBeNull();
    expect(refugeCountFromParam('21')).toBeNull();
    expect(refugeCountFromParam('muchos')).toBeNull();
  });

  it('abre el Refugio si hace falta, hace sitio y trae a los que faltan', () => {
    const refuge = refugeWithAtLeast(null, 11);
    expect(refuge).toMatchObject({ survivors: 11, waiting: 0, room: 11 });
    expect(refuge.opened).toEqual(TRADE_IDS);
    expect(workers(refuge.jobs, 'runners')).toBe(2);
    expect(refugeWithAtLeast(refuge, 5)).toBe(refuge);
    expect(refugeWithAtLeast(openRefuge(), 8)).toMatchObject({ survivors: 8, room: 8 });
  });
});
