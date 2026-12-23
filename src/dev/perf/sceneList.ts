/**
 * Las escenas fijas de la prueba de rendimiento (T-060, seccion 7 de la task): su clave, su nombre y lo que necesita la
 * direccion del juego para empezar (`?brote=`, `?poderes=`). Sin Phaser: la lee tambien la pagina de control.
 */

export interface PerfSceneDef {
  readonly id: string;
  readonly name: string;
  /** Brote con que empieza "Nueva partida" (`?brote=`); sin el, el primero. */
  readonly outbreak?: number;
  /** Inventos de la partida (`?poderes=`). */
  readonly powers?: string;
  /** En el menu de inicio, no en el tablero. */
  readonly menu?: 'cover' | 'greenhouse';
}

export const PERF_SCENES: readonly PerfSceneDef[] = [
  { id: 'E1', name: 'Prueba H: 20 disparadoras y 60 gusanos' },
  { id: 'E2', name: 'Brote 4: Morris, sobrecarga y 60 enemigos', outbreak: 4 },
  { id: 'E3', name: 'Brote 5: tropas teñidas saliendo por primera vez', outbreak: 5 },
  { id: 'E4', name: 'Seis minas y una granada sobre un grupo', outbreak: 4, powers: 'granada:10' },
  { id: 'E5', name: '60 gusanos de nivel 20 con aura' },
  { id: 'E6', name: 'E1 a velocidad ×2' },
  { id: 'E7a', name: 'Portada', menu: 'cover' },
  { id: 'E7b', name: 'Refugio del Invernadero', menu: 'greenhouse' },
  { id: 'E8', name: '40 gusanos (la pareja de E9)' },
  { id: 'E9', name: '40 Capper: las tropas de la ciudad (T-098)' },
];

export const perfScene = (id: string): PerfSceneDef => PERF_SCENES.find((scene) => scene.id === id) ?? PERF_SCENES[0];

/** Los parametros que lee el juego al arrancar para la escena `id`. */
export function gameParams(id: string): URLSearchParams {
  const scene = perfScene(id);
  const params = new URLSearchParams();
  if (scene.outbreak) params.set('brote', String(scene.outbreak));
  // Sin el parametro, una partida nueva trae los inventos fabricados (ninguno, con el almacenamiento vacio).
  params.set('poderes', scene.powers ?? '');
  return params;
}

/** Los experimentos de `perfGame.ts` (`?exp=`) que la pagina ofrece para comparar con la base, con su nombre. */
export const EXPERIMENTS: ReadonlyArray<readonly [string, string]> = [
  ['nohud', 'sin HUD'],
  ['quieto', 'HUD con animaciones y transiciones quietas'],
  ['sinanim', 'HUD con animaciones quietas'],
  ['sintrans', 'HUD sin transiciones'],
  ['units1', 'una textura por lote'],
  ['nearest', 'texturas sin suavizar'],
];
