/**
 * Si la ronda no cabe al lado de los corazones en la primera fila del HUD (`roundFitsBesideLives`). El HUD lleva entonces
 * `is-tight` y la ronda baja: en el movil en horizontal, debajo de los corazones; en pantallas grandes, a una segunda fila
 * (las reglas estan en el CSS; de 861 a 1250 px baja siempre y la clase no cambia nada). Se vuelve a medir cuando cambia de
 * tamano el HUD, la bandeja, los marcadores o la ronda. Lo que se mide no depende de donde esta la ronda, asi que moverla no
 * hace que cambie de idea.
 * `watch`: cambia cuando aparecen o desaparecen las piezas (al entrar en el tablero, al llegar la primera ronda).
 */
import { useLayoutEffect, useState, type RefObject } from 'react';
import { balanceRoom, roundFitsBesideLives } from './hudFit';

export function useHudFit(hudRef: RefObject<HTMLElement | null>, watch: unknown): boolean {
  const [tight, setTight] = useState(false);
  useLayoutEffect(() => {
    const hud = hudRef.current;
    if (!hud) return;
    const tray = hud.querySelector<HTMLElement>('.seed-tray');
    const markers = hud.querySelector<HTMLElement>('.hud-right');
    const round = hud.querySelector<HTMLElement>('.round-info');
    const badge = hud.querySelector<HTMLElement>('.round-badge');
    if (!tray || !markers || !round || !badge) return;
    // Desde los bordes del HUD y no desde donde estan la bandeja y los marcadores: si la ronda no cabe, la rejilla se
    // desborda y empuja los marcadores a la derecha, y entonces parece que si cabe. Anchos sin transformaciones
    // (`offsetWidth`): las piezas entran con animaciones que las escalan.
    const measure = () => {
      const style = getComputedStyle(hud);
      const box = hud.getBoundingClientRect();
      const trayRight = box.left + (parseFloat(style.paddingLeft) || 0) + tray.offsetWidth;
      const markersLeft = box.right - (parseFloat(style.paddingRight) || 0) - markers.offsetWidth;
      // En el movil `.round-info` se deshace (`display: contents`) y en la primera fila solo va "Ronda N". En pantallas
      // grandes van todas sus piezas, una debajo de otra (tambien la barra del jefe), y manda la mas ancha.
      const column = getComputedStyle(round).display !== 'contents';
      const roundWidth = column ? widest(round) : badge.offsetWidth;
      const room = column ? balanceGrowth(markers) : 0;
      setTight(!roundFitsBesideLives(trayRight, roundWidth, markersLeft - room, parseFloat(style.columnGap) || 0));
    };
    const observer = new ResizeObserver(measure);
    for (const element of [hud, tray, markers, round, badge]) observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [hudRef, watch]);
  return tight;
}

/** Lo que mide la pieza mas ancha de la ronda, sin las que cuelgan sin ocupar sitio (su aviso). */
function widest(round: HTMLElement): number {
  const pieces = [...round.children].filter((piece): piece is HTMLElement => piece instanceof HTMLElement);
  return Math.max(0, ...pieces.filter((piece) => getComputedStyle(piece).position !== 'absolute').map((piece) => piece.offsetWidth));
}

function balanceGrowth(markers: HTMLElement): number {
  const value = markers.querySelector<HTMLElement>('.hud-balance-value');
  return value ? balanceRoom(value.offsetWidth, value.textContent.length) : 0;
}
