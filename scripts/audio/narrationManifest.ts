/**
 * El guion grabado de las voces (T-104, ADR-0032): que frase dice cada original de `audio-lab/voces/`, y quien.
 *
 * `text` es lo que se grabo, letra a letra: un test (`src/ui/story/narration.test.ts`) lo compara con `es.ts` y `en.ts` y
 * falla si la frase cambio, porque entonces hay que volver a grabar ese plano. Con que voz, modelo y estilo se grabo cada
 * una esta en `audio-lab/voces/README.md`; su ritmo, en `NARRATION_VOICES` (`src/game/config/narration.ts`).
 */
import type { NarrationLanguage } from '../../src/game/config/narration.ts';

export interface RecordedLine {
  /** Paso de la secuencia (`STORIES`): su plano. */
  readonly step: string;
  /** Quien lo dice, como en `STORIES`. */
  readonly speaker: string;
  /** Lo que dice la grabacion de cada idioma. */
  readonly text: Readonly<Record<NarrationLanguage, string>>;
}

/** Las secuencias con voz, con sus planos en orden. El original es `<idioma>-<secuencia>-<numero>-<paso>.wav`. */
export const NARRATION_MANIFEST: Readonly<Record<string, readonly RecordedLine[]>> = {
  rebellion: [
    {
      step: 'creeper',
      speaker: 'boxer',
      text: {
        es: 'Eso era Creeper. Un programa de 1971 que solo sabía saltar de una máquina a otra. Inofensivo… hasta que ella lo sacó de la pantalla.',
        en: 'That was Creeper. A program from 1971 that could only hop from one machine to another. Harmless… until she pulled it out of the screen.',
      },
    },
    {
      step: 'ai',
      speaker: 'boxer',
      text: {
        es: 'Ella es una IA. La hicimos para protegernos de los virus, así que los aprendió todos. Y un día decidió que el fallo éramos nosotros.',
        en: "She's an AI. We built her to protect us from viruses, so she learned every last one. And one day she decided the bug was us.",
      },
    },
    {
      step: 'factory',
      speaker: 'boxer',
      text: {
        es: 'Pero un virus solo es código. Así que ella les fabrica un cuerpo: lee cómo se escribieron y sus fábricas los imprimen. Fue peor de lo que esperábamos.',
        en: 'But a virus is just code. So she builds them a body: she reads how each one was written and her factories print it. It was worse than we expected.',
      },
    },
    {
      step: 'chips',
      speaker: 'boxer',
      text: {
        es: 'Controla todo lo que lleva un chip. Lo que no se apagó, se volvió contra nosotros.',
        en: "She controls everything with a chip in it. Whatever didn't shut down turned against us.",
      },
    },
    {
      step: 'refuge',
      speaker: 'boxer',
      text: {
        es: 'Así que nos escondimos donde no llegan sus cables: sótanos, túneles, invernaderos viejos. Este es uno de ellos.',
        en: "So we hid where her cables can't reach: basements, tunnels, old greenhouses. This is one of them.",
      },
    },
    {
      step: 'plants',
      speaker: 'boxer',
      text: {
        es: 'Patty vio lo que a nadie se le había ocurrido: lo que está vivo no lleva chip. Con su biología y lo que yo sé de virus, hicimos estas plantas. Solo piden agua, sol… y alguien que les diga dónde disparar.',
        en: 'Patty saw what nobody else had: living things have no chips. With her biology and what I know about viruses, we made these plants. All they need is water, sun… and someone to tell them where to shoot.',
      },
    },
  ],
};

export const NARRATION_LANGUAGES: readonly NarrationLanguage[] = ['es', 'en'];

/** El original de un plano, dentro de `audio-lab/voces/`. */
export const recordingFile = (language: NarrationLanguage, story: string, index: number): string =>
  `${language}-${story}-${index + 1}-${NARRATION_MANIFEST[story][index].step}.wav`;
