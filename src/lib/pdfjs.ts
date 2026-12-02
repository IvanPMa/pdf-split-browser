import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

export type { PDFDocumentProxy, RenderTask };

export async function openPdf(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  // PDF.js transfiere el buffer al worker; le damos siempre una copia.
  return pdfjs.getDocument({
    data: new Uint8Array(bytes),
  }).promise;
}

const thumbnailCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 500;

let activeRenders = 0;
const renderQueue: Array<() => void> = [];
const MAX_CONCURRENT_RENDERS = 3;

async function acquireSlot(): Promise<void> {
  if (activeRenders >= MAX_CONCURRENT_RENDERS) {
    await new Promise<void>((resolve) => renderQueue.push(resolve));
  }
  activeRenders += 1;
}

function releaseSlot(): void {
  activeRenders -= 1;
  renderQueue.shift()?.();
}

export function clearThumbnailCache(): void {
  thumbnailCache.clear();
}

export function getCachedThumbnail(
  docKey: string,
  pageNumber: number,
  width: number,
): string | undefined {
  return thumbnailCache.get(`${docKey}:${pageNumber}:${width}`);
}

/**
 * Renderiza una página como imagen JPEG en memoria y la cachea.
 * Se usa tanto para la cuadrícula como para la vista previa del resultado.
 */
export async function renderThumbnail(
  pdf: PDFDocumentProxy,
  docKey: string,
  pageNumber: number,
  width: number,
): Promise<string> {
  const key = `${docKey}:${pageNumber}:${width}`;
  const cached = thumbnailCache.get(key);
  if (cached) return cached;

  await acquireSlot();
  try {
    const cachedAfterQueue = thumbnailCache.get(key);
    if (cachedAfterQueue) return cachedAfterQueue;

    const page = await pdf.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) throw new Error('Canvas no disponible.');

    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      viewport,
      background: '#ffffff',
      transform: dpr === 1 ? undefined : [dpr, 0, 0, dpr, 0, 0],
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    if (thumbnailCache.size >= MAX_CACHE_ENTRIES) {
      thumbnailCache.clear();
    }
    thumbnailCache.set(key, dataUrl);

    return dataUrl;
  } finally {
    releaseSlot();
  }
}
