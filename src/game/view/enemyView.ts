/**
 * Lo que la escena le pide a la vista de cualquier enemigo (`EnemyView`). La cumplen el gusano (`WormView`, que envuelve
 * `CreeperView`), los bichos (`BugView`), el Brick (`BrickView`), las tropas de la ciudad (`CityTroopView`), las que vuelan
 * (`FlyerView`) y cada jefe. Separado de `wormView.ts` en T-079.
 */
import type { Enemy } from '../core/combat';

export interface EnemyView {
  /** `stride`: casillas que lleva andadas sin moverse de su sitio (portada del menu, T-011); en el tablero, 0. */
  sync(enemy: Enemy, stride?: number): void;
  /** La sobrecarga (T-042): las tropas llevan las rayas del acelerado mientras dura. Los jefes no la tienen: no aceleran. */
  rush?(on: boolean): void;
  /**
   * A cubierto detras de un Brick (T-079) o ya no: el que se agacha lo dice con la postura. Sale del estado
   * (`coveredIds`), como la posicion; quien no se agacha no lo tiene.
   */
  cover?(on: boolean): void;
  /**
   * La marea de Code Red (T-089): al bajar (`low`), a la tropa se le va el color de su brote y las rayas de lo que la acelera; al
   * subir, le vuelven. Sin `animate`, sin destello. Solo lo tienen las tropas que ese brote recluta.
   */
  ebb?(low: boolean, animate: boolean): void;
  /** Se pone de pie donde cayo (el reinicio, T-100): crece del suelo sin tierra ni brillos, que ya lo tapa el apagon. */
  getUp?(): void;
  chomp(): void;
  spat(): void;
  /** De donde sale su disparo, en pantalla: el Sprayer (T-098), de su pistola, Spotter (T-108), de su farola, y Dropper (T-117), de la carga que suelta. Quien no lo dice, de la boca de siempre. */
  muzzle?(): { x: number; y: number };
  /** Donde se le ve encajar los disparos, en pantalla, si no es donde dicen las reglas: Blaster (T-110), en su azotea, y lo que vuela (T-117), en el aire. Las semillas y los chorros llegan hasta ahi. */
  reach?(): { x: number; y: number };
  /** El juglar toma aire (T-025, F-04): el aviso de su verso. */
  inhale(): void;
  /** El juglar suelta su verso (T-025). */
  sang(): void;
  /** Le da una semilla. `shielded`: la paro el escudo del Brick (T-079), que la hace rebotar. */
  hit(shielded?: boolean): void;
  blasted(): void;
  frosted(): void;
  /** Sale de una casilla del muro de hielo del poder (T-021): se desliza de `fromX` a donde esta ya (casillas). */
  shoved(fromX: number, toX: number): void;
  die(): void;
  /** Sale del tablero: cruza la linea o, si vuela (T-117), se va por arriba. */
  escape(): void;
  cheer(): void;
  /** Pies en pantalla (en el suelo, aunque este en el aire) y ancho de casilla ahi. */
  ground(): { x: number; y: number; cellWidth: number };
  /** ¿Cae el punto de pantalla sobre el? Para abrir su ficha con doble clic (T-010). */
  contains(x: number, y: number): boolean;
}
