/**
 * Todos los paisajes (T-054): el jardin del refugio, los de afuera y la propuesta que no se eligio. Solo lo usan la galeria de desarrollo
 * (`/proposals/escenario.html`) y los tests: el juego importa solo los suyos (`SCENERY_OF_ACT` en `scenery.ts`), asi que los
 * demas no entran en `npm run build`.
 */
import { CITY_LANDSCAPE } from './city';
import type { LandscapeDesign } from './design';
import { FIELD_LANDSCAPE } from './field';
import { GARDEN_LANDSCAPE } from './garden';
import { SCRAPYARD_LANDSCAPE } from './scrapyard';

export const LANDSCAPE_DESIGNS: readonly LandscapeDesign[] = [GARDEN_LANDSCAPE, CITY_LANDSCAPE, SCRAPYARD_LANDSCAPE, FIELD_LANDSCAPE];

/** Nombre corto y letra de cada paisaje en la galeria, y la idea en una frase. */
export const LANDSCAPE_NAMES: Record<string, { letter: string; name: string; idea: string }> = {
  garden: {
    letter: 'Hoy',
    name: 'Jardín del refugio',
    idea: 'El de los brotes 1 a 4, tal cual, con su césped: colinas, la ciudad lejana, el seto, el bancal, el camino de piedras y el árbol.',
  },
  city: {
    letter: 'A',
    name: 'La ciudad que se recupera',
    idea: 'El de los brotes 10 en adelante (T-097), al amanecer: a los lados, calles de asfalto roto con raíces que lo levantan y un semáforo torcido que aún parpadea; al fondo, la ciudad apagada con alguna ventana verde y hiedra por las fachadas. A la derecha, el suelo corrupto de siempre.',
  },
  scrapyard: {
    letter: 'B',
    name: 'El cementerio de máquinas',
    idea: 'Montañas de chatarra electrónica cubiertas de enredaderas, torres de antenas caídas con sus luces y cables por el suelo; un monitor viejo con una planta dentro. A lo lejos, la torre del ojo.',
  },
  field: {
    letter: 'C',
    name: 'El campo abierto',
    idea: 'Hierba alta y dorada bajo un cielo grande, postes de luz caídos (una farola aún parpadea) y la carretera vieja que sale por la izquierda y se va hasta la torre del ojo, en el horizonte. El más luminoso: el de la esperanza.',
  },
};
