import { PDFDocument } from 'pdf-lib';

/**
 * Crea un PDF nuevo con las páginas indicadas (1-based), conservando
 * el contenido y la calidad original de cada página.
 * Todo ocurre en memoria, dentro del navegador.
 */
export async function buildPdf(
  sourceBytes: Uint8Array,
  pages: number[],
): Promise<Uint8Array> {
  if (pages.length === 0) {
    throw new Error('No hay páginas que guardar.');
  }

  const source = await PDFDocument.load(sourceBytes);
  const output = await PDFDocument.create();
  const copiedPages = await output.copyPages(
    source,
    pages.map((page) => page - 1),
  );

  for (const page of copiedPages) {
    output.addPage(page);
  }

  output.setCreator('PDF Split — procesado localmente en el navegador');
  output.setProducer('PDF Split · pdf-lib');

  return output.save();
}

export function describePdfError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);

  if (/encrypt|password/i.test(message)) {
    return 'Este PDF está protegido con contraseña. Quita la protección y vuelve a intentarlo.';
  }
  if (/not a pdf|invalid pdf|header|firma|parsing|malformed/i.test(message)) {
    return 'El archivo no parece un PDF válido o está dañado.';
  }
  if (/memory|allocation/i.test(message)) {
    return 'El PDF es demasiado grande para procesarlo en este dispositivo.';
  }
  return 'No se pudo procesar este PDF. Prueba con otro archivo.';
}

export function buildFileName(
  originalName: string,
  mode: 'extract' | 'remove',
  resultPages: number[],
  removedCount: number,
): string {
  const base = originalName.replace(/\.pdf$/i, '').trim() || 'documento';

  if (mode === 'remove') {
    return `${base}-sin-${removedCount}-${removedCount === 1 ? 'pagina' : 'paginas'}.pdf`;
  }

  const label = formatCompact(resultPages);
  if (resultPages.length > 0 && label.length <= 48) {
    return `${base}-paginas-${label}.pdf`;
  }
  return `${base}-extraido.pdf`;
}

function formatCompact(pages: number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let previous = sorted[0];

  for (let i = 1; i <= sorted.length; i += 1) {
    const current = sorted[i];
    if (current !== undefined && current === previous + 1) {
      previous = current;
      continue;
    }
    parts.push(start === previous ? `${start}` : `${start}-${previous}`);
    if (current !== undefined) {
      start = current;
      previous = current;
    }
  }

  return parts.join('_');
}

/** Descarga un PDF desde memoria mediante un Blob local. */
export function downloadPdf(bytes: Uint8Array, fileName: string): void {
  const blob = new Blob([bytes as unknown as BlobPart], {
    type: 'application/pdf',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
