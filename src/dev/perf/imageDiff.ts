/**
 * Compara dos capturas del lienzo pixel a pixel (T-060): cuantos pixeles cambian y la mayor diferencia de un canal. La usa
 * la pagina de control con las capturas de `capture.ts`.
 */

async function pixels(url: string): Promise<ImageData> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** Cuantos pixeles cambian entre dos capturas y cuanto, como mucho, en un canal (0 a 255). Otro tamano: null. */
export async function diffImages(a: string, b: string): Promise<{ changed: number; share: number; maxDelta: number } | null> {
  const [pa, pb] = await Promise.all([pixels(a), pixels(b)]);
  if (pa.width !== pb.width || pa.height !== pb.height) return null;
  let changed = 0;
  let maxDelta = 0;
  for (let i = 0; i < pa.data.length; i += 4) {
    let delta = 0;
    for (let c = 0; c < 3; c++) delta = Math.max(delta, Math.abs(pa.data[i + c] - pb.data[i + c]));
    if (delta > 0) changed++;
    maxDelta = Math.max(maxDelta, delta);
  }
  return { changed, share: Math.round((changed / (pa.width * pa.height)) * 10000) / 100, maxDelta };
}
