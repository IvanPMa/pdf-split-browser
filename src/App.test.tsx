import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from './i18n/LanguageProvider';
import App from './App';

const { openPdfMock, clearThumbnailCacheMock } = vi.hoisted(() => ({
  openPdfMock: vi.fn(),
  clearThumbnailCacheMock: vi.fn(),
}));

vi.mock('./lib/pdfjs', () => ({
  openPdf: openPdfMock,
  clearThumbnailCache: clearThumbnailCacheMock,
  getCachedThumbnail: vi.fn(),
  renderThumbnail: vi.fn(),
}));

vi.mock('./components/Editor', () => ({
  Editor: ({
    doc,
    onClose,
  }: {
    doc: { file: File };
    onClose: () => void;
  }) => (
    <div data-testid="editor">
      <span>{doc.file.name}</span>
      <button type="button" onClick={onClose}>
        Close document
      </button>
    </div>
  ),
}));

function renderApp() {
  return render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
}

function uploadFile(container: HTMLElement, file: File) {
  const input = container.querySelector<HTMLInputElement>(
    '.app > input[type="file"]',
  );
  if (!input) throw new Error('App file input was not rendered.');
  fireEvent.change(input, { target: { files: [file] } });
}

function pdfFile(name = 'sample.pdf') {
  return new File(['%PDF-1.7\nbody'], name, { type: 'application/pdf' });
}

function mockPdf(numPages: number) {
  return { numPages, destroy: vi.fn() };
}

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  document.documentElement.lang = 'es';
  openPdfMock.mockReset();
  clearThumbnailCacheMock.mockReset();
});

afterEach(cleanup);

describe('App PDF intake', () => {
  it.each([
    [
      new File(['image'], 'image.png', { type: 'image/png' }),
      'Solo se admiten archivos PDF. Elige un documento .pdf.',
    ],
    [new File([], 'empty.pdf', { type: 'application/pdf' }), 'El archivo está vacío o no es un PDF válido.'],
    [
      new File(['not a PDF'], 'invalid.pdf', { type: 'application/pdf' }),
      'El archivo no parece un PDF válido. Prueba con otro.',
    ],
  ])('rejects invalid file input without opening PDF.js', async (file, message) => {
    const { container } = renderApp();

    uploadFile(container, file);

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(openPdfMock).not.toHaveBeenCalled();
  });

  it('rejects and destroys a PDF with no pages', async () => {
    const emptyPdf = mockPdf(0);
    openPdfMock.mockResolvedValue(emptyPdf);
    const { container } = renderApp();

    uploadFile(container, pdfFile());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El PDF no contiene páginas.',
    );
    expect(emptyPdf.destroy).toHaveBeenCalledOnce();
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
  });

  it('preserves the current document after a failed replacement and releases it on close', async () => {
    const firstPdf = mockPdf(2);
    const secondPdf = mockPdf(3);
    openPdfMock
      .mockResolvedValueOnce(firstPdf)
      .mockRejectedValueOnce(new Error('Invalid PDF structure'))
      .mockResolvedValueOnce(secondPdf);
    const { container } = renderApp();

    uploadFile(container, pdfFile('first.pdf'));
    expect(await screen.findByTestId('editor')).toHaveTextContent('first.pdf');

    uploadFile(container, pdfFile('failed-replacement.pdf'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El archivo no parece un PDF válido o está dañado.',
    );
    expect(screen.getByTestId('editor')).toHaveTextContent('first.pdf');
    expect(firstPdf.destroy).not.toHaveBeenCalled();

    uploadFile(container, pdfFile('second.pdf'));
    await waitFor(() =>
      expect(screen.getByTestId('editor')).toHaveTextContent('second.pdf'),
    );
    expect(firstPdf.destroy).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'Close document' }));

    expect(secondPdf.destroy).toHaveBeenCalledOnce();
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    expect(clearThumbnailCacheMock).toHaveBeenCalledTimes(3);
  });
});
