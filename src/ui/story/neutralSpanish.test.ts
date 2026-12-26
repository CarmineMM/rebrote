/**
 * El español de los personajes (T-103): Boxer habla de "ustedes" y nadie usa jergas de un pais. La guia, en
 * `docs/guias/idiomas.md` ("Cómo habla cada uno").
 */
import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../../game/config/balance';
import type { CharacterId } from '../../game/view/characters/design';
import { es } from '../../i18n/es';
import { hostLines } from '../greenhouse/hosts';
import { REMARKS } from './remarks';
import { STORIES, isSpoken, type StoryStep } from './stories';

/** Todos los textos de un nodo, con su clave. De una funcion, su codigo: asi se leen todas sus variantes. */
function lines(node: unknown, path: string): [string, string][] {
  if (typeof node === 'string') return [[path, node]];
  if (typeof node === 'function') return [[path, node.toString()]];
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([key, value]) => lines(value, `${path}.${key}`));
  return [];
}

const words = (line: string): string[] => line.toLowerCase().match(/\p{L}+/gu) ?? [];

/** Palabras que acaban como una forma de "vosotros" y no lo son ("lid", la tropa). Si una frase nueva trae otra, se añade aqui. */
const NOT_VOSOTROS = new Set('seis dieciséis país red pared césped usted sed correos feos caos fríos vacíos lid'.split(' '));
/** Los nombres en "-dad" y "-tad" ("ciudad", "mitad"), que no son imperativos. "Cuidad" si lo es. */
const NOUN = /^(?!cuidad$)\p{L}*([ie]dad|udad|rdad|tad)$/u;

/**
 * "Vosotros", "os" y "vuestro"; "vais", "tenéis", "salís"; "mirad", "buscadles"; "moveos", "contaros". Los infinitivos con
 * "os" van uno a uno: asi acaban demasiados nombres ("disparos", "invernaderos").
 */
const VOSOTROS =
  /^(vosotr[oa]s|os|vuestr[oa]s?|\p{L}*([aáeéo]is|ís|[aeií]d|[aeií]d(me|nos|l[aeo]s?)|[aeí]os)|(cont|cuid|enseñ|d|llev|ayud|esper|avis|present)aros|(v|hac|pon|tra|mov|met|perd|escond|proteg)eros|(dec|ped)iros)$/u;

const vosotros = (line: string): string[] => words(line).filter((word) => VOSOTROS.test(word) && !NOT_VOSOTROS.has(word) && !NOUN.test(word));

/** Lo que dice un personaje en las viñetas, las cinematicas y los comentarios. */
function storyLines(speaker: CharacterId): [string, string][] {
  const out: [string, string][] = [];
  for (const [id, steps] of Object.entries(STORIES) as [string, readonly StoryStep[]][]) {
    const texts = es.story.lines[id as keyof typeof STORIES] as Readonly<Record<string, unknown>>;
    for (const step of steps) if (isSpoken(step) && step.speaker === speaker) out.push(...lines(texts[step.id], `lines.${id}.${step.id}`));
  }
  for (const [id, remarks] of Object.entries(REMARKS)) {
    const texts = es.story.remarks[id as keyof typeof es.story.remarks] as Readonly<Record<string, unknown>>;
    for (const remark of remarks) if (remark.speaker === speaker) out.push(...lines(texts[remark.id], `remarks.${id}.${remark.id}`));
  }
  return out;
}

/** Lo demas que dice Boxer: los virus de verdad, los tours, los avisos, el Refugio y sus frases sueltas. */
const boxerElsewhere = (): [string, string][] => [
  ...OUTBREAKS.flatMap(({ id }) => lines(es.story.lore[id], `lore.${id}`)),
  ...lines(es.tour.steps, 'tour.steps'),
  ...lines(es.round.notices, 'round.notices'),
  ...lines(es.unlock.presenters.boxer, 'unlock.presenters.boxer'),
  ...lines(hostLines(es, 'refuge', true), 'hosts.refuge'),
  ...lines(hostLines(es, 'refuge', false), 'hosts.refugeSoon'),
  ...lines(es.story.boxerHelp, 'story.boxerHelp'),
  ...lines(es.defeat.friendsHelp.boxer, 'defeat.friendsHelp.boxer'),
];

describe('Boxer habla de "ustedes" (T-103)', () => {
  it('ninguna frase suya lleva formas de "vosotros"', () => {
    const all = [...storyLines('boxer'), ...boxerElsewhere()];
    expect(all.length).toBeGreaterThan(100);
    expect(all.flatMap(([path, line]) => vosotros(line).map((word) => `${path}: ${word}`))).toEqual([]);
  });

  it('las reconoce: Patty y Ada, de España, siguen con ellas (TX-01)', () => {
    const paths = (speaker: CharacterId) => storyLines(speaker).filter(([, line]) => vosotros(line).length > 0).map(([path]) => path);
    expect(paths('patty')).toEqual(['lines.morrisDown.convinced', 'lines.cityArrival.windows']);
    expect(paths('ada')).toEqual([
      'lines.michelangeloDown.dangerous',
      'lines.michelangeloDown.joining',
      'lines.adaTrusts.serious',
      'lines.adaTrusts.trust',
      'lines.adaTrusts.sendThem',
      'lines.towerArrival.tooEasy',
      'lines.rooftopPhotos.photos',
      'remarks.blaster.lightLine',
    ]);
    expect(vosotros('No os mováis. Salís, cerrad, buscadles, moveos y contaros.')).toEqual(['os', 'mováis', 'salís', 'cerrad', 'buscadles', 'moveos', 'contaros']);
  });
});

describe('sin jergas en ningun texto (T-103)', () => {
  /** "Coger" y "pillar" con todas sus formas (no "recoger"), "ordenador", "guay" y "mola". */
  const SLANG = /^(cog[eéií]\p{L}*|coj(o|a|as|an|amos|áis)|pill[aáeéoó]\p{L}*|ordenador(es)?|guay|mola(n|ba|ban)?)$/u;
  const slang = (line: string): string[] => words(line).filter((word) => SLANG.test(word));

  it('ninguno lleva una palabra de la lista', () => {
    const all = lines(es, 'es');
    expect(all.length).toBeGreaterThan(500);
    expect(all.flatMap(([path, line]) => slang(line).map((word) => `${path}: ${word}`))).toEqual([]);
  });

  it('las reconoce, y deja pasar "recoger" y "vale"', () => {
    expect(slang('¡Coge esto! Cógelo o cogerlo, que lo pillo: el ordenador mola, qué guay.')).toHaveLength(6);
    expect(slang('Ven a recogerlo: vale para todas y vale más. Recoge, recógela.')).toEqual([]);
  });
});
