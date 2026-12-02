import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  buildFileName,
  buildPdf,
  classifyPdfError,
  formatFileSize,
} from './pdf';

async function samplePdf(pageCount = 5): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  for (let page = 0; page < pageCount; page += 1) {
    document.addPage([200, 300]);
  }
  return document.save();
}

describe('classifyPdfError', () => {
  it('recognises password-protected documents', () => {
    expect(classifyPdfError(new Error('Password required'))).toBe('password');
    expect(classifyPdfError(new Error('encrypted document'))).toBe('password');
  });

  it('recognises invalid or damaged documents', () => {
    expect(classifyPdfError(new Error('Invalid PDF structure'))).toBe('invalid');
    expect(classifyPdfError(new Error('malformed header'))).toBe('invalid');
  });

  it('recognises memory failures', () => {
    expect(classifyPdfError(new Error('Cannot allocate memory'))).toBe('memory');
  });

  it('falls back to a generic error', () => {
    expect(classifyPdfError(new Error('something else'))).toBe('generic');
    expect(classifyPdfError('not an error object')).toBe('generic');
  });
});

describe('buildFileName', () => {
  it('uses a compact page label for short extractions', () => {
    expect(
      buildFileName('demo-10-paginas.pdf', 'extract', [1, 5, 7], 3, 'es'),
    ).toBe('demo-10-paginas-paginas-1_5_7.pdf');
    expect(buildFileName('report.PDF', 'extract', [1, 2, 3], 3, 'en')).toBe(
      'report-pages-1-3.pdf',
    );
  });

  it('localises the removed-pages suffix and plural', () => {
    expect(
      buildFileName('demo-10-paginas.pdf', 'remove', [2, 4, 5], 3, 'es'),
    ).toBe('demo-10-paginas-sin-3-paginas.pdf');
    expect(
      buildFileName('demo-10-paginas.pdf', 'remove', [2, 4, 5], 3, 'en'),
    ).toBe('demo-10-paginas-without-3-pages.pdf');
    expect(buildFileName('demo.pdf', 'remove', [2], 1, 'es')).toBe(
      'demo-sin-1-pagina.pdf',
    );
    expect(buildFileName('demo.pdf', 'remove', [2], 1, 'en')).toBe(
      'demo-without-1-page.pdf',
    );
  });

  it('falls back when the compact label is too long', () => {
    const scattered = Array.from({ length: 20 }, (_, index) => index * 2 + 2);
    expect(buildFileName('demo.pdf', 'extract', scattered, 20, 'es')).toBe(
      'demo-extraido.pdf',
    );
    expect(buildFileName('demo.pdf', 'extract', scattered, 20, 'en')).toBe(
      'demo-extracted.pdf',
    );
  });

  it('falls back when the original name is unusable', () => {
    expect(buildFileName('   .pdf', 'extract', [1], 1, 'es')).toBe(
      'documento-paginas-1.pdf',
    );
    expect(buildFileName('   .pdf', 'extract', [1], 1, 'en')).toBe(
      'document-pages-1.pdf',
    );
  });
});

describe('buildPdf', () => {
  it('copies only the requested pages, in order', async () => {
    const source = await samplePdf(5);
    const result = await buildPdf(source, [1, 3, 5]);
    const output = await PDFDocument.load(result);

    expect(output.getPageCount()).toBe(3);
  });

  it('rejects an empty page selection', async () => {
    const source = await samplePdf(2);
    await expect(buildPdf(source, [])).rejects.toThrow(
      'No hay páginas que guardar.',
    );
  });
});

describe('formatFileSize', () => {
  it('formats bytes, kilobytes, and megabytes', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('2 KB');
    expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1.5 MB');
  });
});
