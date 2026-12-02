import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { PreviewModal } from './PreviewModal';

const { openPdfMock, downloadPdfMock } = vi.hoisted(() => ({
  openPdfMock: vi.fn(),
  downloadPdfMock: vi.fn(),
}));

vi.mock('../lib/pdfjs', () => ({ openPdf: openPdfMock }));
vi.mock('../lib/pdf', () => ({
  classifyPdfError: () => 'generic',
  downloadPdf: downloadPdfMock,
}));

function createPdf() {
  return {
    numPages: 3,
    destroy: vi.fn(),
  };
}

function ModalHarness() {
  const [open, setOpen] = useState(true);

  return (
    <LanguageProvider>
      {open && (
        <PreviewModal
          bytes={new Uint8Array([1, 2, 3])}
          fileName="sample.pdf"
          onClose={() => setOpen(false)}
        />
      )}
    </LanguageProvider>
  );
}

function addModalHosts() {
  const appRoot = document.createElement('div');
  appRoot.id = 'root';
  appRoot.innerHTML = '<button type="button">Background action</button>';
  document.body.append(appRoot);

  const modalRoot = document.createElement('div');
  modalRoot.id = 'modal-root';
  document.body.append(modalRoot);

  return appRoot;
}

beforeEach(() => {
  openPdfMock.mockReset();
  openPdfMock.mockResolvedValue(createPdf());
  downloadPdfMock.mockReset();
  addModalHosts();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  document.getElementById('root')?.remove();
  document.getElementById('modal-root')?.remove();
  document.body.style.overflow = '';
  vi.unstubAllGlobals();
});

describe('PreviewModal', () => {
  it('isolates the application and traps focus within the portal dialog', async () => {
    const appRoot = document.getElementById('root')!;
    const backgroundButton = screen.queryByRole('button', {
      name: 'Background action',
    });

    render(<ModalHarness />);

    expect(appRoot.inert).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    const closeButton = await screen.findByRole('button', {
      name: 'Cerrar vista previa',
    });
    await waitFor(() => expect(closeButton).toHaveFocus());

    const downloadButton = screen.getByRole('button', { name: 'Descargar' });
    const nextButton = await screen.findByRole('button', { name: 'Siguiente' });

    downloadButton.focus();
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(nextButton).toHaveFocus();

    nextButton.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(downloadButton).toHaveFocus();

    backgroundButton?.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).not.toBe(backgroundButton);
    expect(appRoot.inert).toBe(true);
  });

  it('closes with Escape and restores focus and prior document state', async () => {
    const appRoot = document.getElementById('root')!;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.textContent = 'Open preview';
    document.body.append(trigger);
    trigger.focus();
    document.body.style.overflow = 'scroll';

    render(<ModalHarness />);
    await screen.findByRole('dialog', { name: 'Vista previa del PDF final' });
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Cerrar vista previa' }),
      ).toHaveFocus(),
    );

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
    expect(appRoot.inert).toBe(false);
    expect(document.body.style.overflow).toBe('scroll');

    trigger.remove();
  });

  it('restores a previously inert app root when unmounted', () => {
    const appRoot = document.getElementById('root')!;
    appRoot.setAttribute('inert', '');

    const { unmount } = render(<ModalHarness />);
    expect(appRoot.hasAttribute('inert')).toBe(true);

    unmount();

    expect(appRoot.inert).toBe(true);
  });

  it('updates the page label with arrow-key navigation', async () => {
    render(<ModalHarness />);
    await screen.findByRole('button', { name: 'Siguiente' });

    fireEvent.keyDown(window, { key: 'ArrowRight' });

    expect(
      screen.getByText('2', { selector: '.modal-page strong' }),
    ).toBeInTheDocument();
  });
});
