/**
 * Ajusta un texto de varias lineas a su linea mas larga, para que su tarjeta no deje un hueco a la derecha. Cuando un texto
 * parte en lineas, el navegador deja la caja al ancho maximo aunque ninguna linea llegue al borde (mas aun con
 * `text-wrap: balance`), y en CSS no hay forma de encogerla: se mide el texto ya partido y se le pone ese ancho.
 * Se usa en un elemento de bloque con solo el texto dentro; su tarjeta tiene que medir lo que su contenido. Se vuelve a
 * medir si cambia el texto o el tamano de la ventana (girar el movil).
 */
import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Los trozos de linea que ocupa el texto que se ve: sin lo que es solo para el lector de pantalla. */
function textLines(element: HTMLElement): DOMRect[] {
  const lines: DOMRect[] = [];
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (texts.nextNode()) {
    if (texts.currentNode.parentElement?.closest('.visually-hidden')) continue;
    range.selectNodeContents(texts.currentNode);
    lines.push(...[...range.getClientRects()].filter((line) => line.width > 0));
  }
  return lines;
}

export function useSnugText<T extends HTMLElement>(text: string): RefObject<T | null> {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const fit = () => {
      element.style.width = '';
      const box = element.getBoundingClientRect();
      const lines = textLines(element);
      if (lines.length === 0 || element.offsetWidth === 0) return;
      // La tarjeta entra con una animacion que la escala: lo medido se pasa a su tamano de verdad.
      const scale = box.width / element.offsetWidth || 1;
      const widest = Math.max(...lines.map((line) => line.right)) - Math.min(...lines.map((line) => line.left));
      // Un pixel de mas: redondeado a la baja, la ultima palabra saltaria de linea.
      element.style.width = `${Math.ceil(widest / scale) + 1}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [text]);
  return ref;
}
