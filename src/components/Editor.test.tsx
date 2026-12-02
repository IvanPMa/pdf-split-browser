import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoadedDoc } from '../types';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { Editor } from './Editor';

const { buildPdfMock, downloadPdfMock } = vi.hoisted(() => ({
  buildPdfMock: vi.fn(),
  downloadPdfMock: vi.fn(),
}));

vi.mock('../lib/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/pdf')>();
  return {
    ...actual,
    buildPdf: buildPdfMock,
    downloadPdf: downloadPdfMock,
  };
});

vi.mock('./PageThumb', () => ({ PageThumb: () => null }));

vi.mock('./PreviewModal', () => ({
  PreviewModal: ({
    fileName,
    onClose,
  }: {
    fileName: string;
    onClose: () => void;
  }) => (
    <div role="dialog" aria-label="Vista previa del PDF final">
      <span>{fileName}</span>
      <button type="button" onClick={onClose}>
        Cerrar vista previa
      </button>
    </div>
  ),
}));

function createDocument(): LoadedDoc {
  return {
    id: 'test-document',
    file: new File(['source'], 'sample.pdf', { type: 'application/pdf' }),
    bytes: new Uint8Array([1, 2, 3]),
    pdf: {} as LoadedDoc['pdf'],
    pageCount: 4,
  };
}

function renderEditor() {
  return render(
    <LanguageProvider>
      <Editor doc={createDocument()} onChangeFile={vi.fn()} onClose={vi.fn()} />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  buildPdfMock.mockReset();
  buildPdfMock.mockResolvedValue(new Uint8Array([4, 5, 6]));
  downloadPdfMock.mockReset();
});

afterEach(cleanup);

describe('Editor', () => {
  it('keeps quick selection actions and empty-result states in sync', () => {
    renderEditor();

    const pageButtons = Array.from({ length: 4 }, (_, index) =>
      screen.getByTitle(`Página ${index + 1}`),
    );
    const downloadButton = screen.getByRole('button', { name: 'Descargar PDF' });
    const previewButton = screen.getByRole('button', { name: 'Vista previa' });

    expect(downloadButton).toBeDisabled();
    expect(previewButton).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(pageButtons.every((button) => button.getAttribute('aria-pressed') === 'true')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Invertir' }));
    expect(pageButtons.every((button) => button.getAttribute('aria-pressed') === 'false')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    expect(downloadButton).toBeEnabled();
    expect(
      screen.getByText(
        'Todavía no has marcado páginas: el PDF final será idéntico al original.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByText('El PDF quedaría vacío')).toBeInTheDocument();
    expect(downloadButton).toBeDisabled();
    expect(previewButton).toBeDisabled();
  });

  it('builds and previews the selected pages with the matching output name', async () => {
    renderEditor();

    fireEvent.click(screen.getByTitle('Página 3'));
    fireEvent.click(screen.getByTitle('Página 1'));
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }));

    await waitFor(() => {
      expect(buildPdfMock).toHaveBeenCalledWith(
        new Uint8Array([1, 2, 3]),
        [1, 3],
      );
    });
    expect(
      await screen.findByRole('dialog', { name: 'Vista previa del PDF final' }),
    ).toHaveTextContent('sample-paginas-1_3.pdf');
  });

  it('removes selected pages before generating the preview', async () => {
    renderEditor();

    fireEvent.click(screen.getByTitle('Página 2'));
    fireEvent.click(screen.getByTitle('Página 4'));
    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }));

    await waitFor(() => {
      expect(buildPdfMock).toHaveBeenCalledWith(
        new Uint8Array([1, 2, 3]),
        [1, 3],
      );
    });
    expect(
      await screen.findByRole('dialog', { name: 'Vista previa del PDF final' }),
    ).toHaveTextContent('sample-sin-2-paginas.pdf');
  });
});
