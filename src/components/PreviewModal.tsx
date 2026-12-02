import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { PDFDocumentProxy, RenderTask } from '../lib/pdfjs';
import { openPdf } from '../lib/pdfjs';
import { classifyPdfError, downloadPdf, type PdfError } from '../lib/pdf';
import { pdfErrorKey } from '../i18n/messages';
import { useLanguage } from '../i18n/useLanguage';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  DownloadIcon,
  FilePdfIcon,
  XIcon,
} from './icons';

interface PreviewModalProps {
  bytes: Uint8Array;
  fileName: string;
  onClose: () => void;
}

export function PreviewModal({ bytes, fileName, onClose }: PreviewModalProps) {
  const { t } = useLanguage();
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loadError, setLoadError] = useState<PdfError | null>(null);
  const [renderError, setRenderError] = useState(false);
  const [rendering, setRendering] = useState(true);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  );

  // Carga el PDF final (el que se descargará) en PDF.js.
  useEffect(() => {
    let alive = true;
    let loaded: PDFDocumentProxy | null = null;

    setPdf(null);
    setPageNumber(1);
    setLoadError(null);
    setRenderError(false);

    openPdf(bytes)
      .then((document) => {
        if (!alive) {
          void document.destroy();
          return;
        }
        loaded = document;
        setPdf(document);
      })
      .catch((error: unknown) => {
        if (alive) setLoadError(classifyPdfError(error));
      });

    return () => {
      alive = false;
      if (loaded) void loaded.destroy();
    };
  }, [bytes]);

  // Enfoca el cierre al abrir y devuelve el foco al botón de origen al cerrar.
  useEffect(() => {
    const trigger = previouslyFocused.current;
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(timer);
      trigger?.focus();
    };
  }, []);

  // Keep the application inaccessible while the dialog is mounted.
  useEffect(() => {
    const appRoot = document.getElementById('root');
    if (!appRoot) throw new Error('Application root #root was not found.');

    const previousInert = appRoot.hasAttribute('inert');
    const previousOverflow = document.body.style.overflow;
    appRoot.inert = true;
    document.body.style.overflow = 'hidden';

    return () => {
      appRoot.inert = previousInert;
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Trap focus and handle preview keyboard controls.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        const modal = modalRef.current;
        if (!modal) return;
        const focusables = Array.from(
          modal.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter(
          (element) =>
            !element.hidden && !element.closest('[hidden], [inert]'),
        );

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            !modal.contains(document.activeElement))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !modal.contains(document.activeElement))
        ) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPageNumber((current) =>
          pdf ? Math.min(pdf.numPages, current + 1) : current,
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPageNumber((current) => Math.max(1, current - 1));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, pdf]);

  // Mide el área disponible para ajustar la página sin recortarla.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) setStageSize({ width: rect.width, height: rect.height });
    });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Renderiza la página actual del PDF final.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!pdf || !canvas || stageSize.width < 40 || stageSize.height < 40) {
      return;
    }

    let cancelled = false;
    let task: RenderTask | null = null;

    const render = async () => {
      setRendering(true);
      setRenderError(false);

      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const base = page.getViewport({ scale: 1 });
        const maxWidth = Math.max(160, stageSize.width - 56);
        const maxHeight = Math.max(160, stageSize.height - 56);
        const scale = Math.min(maxWidth / base.width, maxHeight / base.height);
        const viewport = page.getViewport({ scale });
        const context = canvas.getContext('2d');

        if (!context) throw new Error('Canvas unavailable.');

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);

        task = page.render({
          canvas,
          viewport,
          background: '#ffffff',
          transform: dpr === 1 ? undefined : [dpr, 0, 0, dpr, 0, 0],
        });

        await task.promise;
        if (!cancelled) setRendering(false);
      } catch (error) {
        const name = (error as { name?: string } | null)?.name;
        if (!cancelled && name !== 'RenderingCancelledException') {
          setRenderError(true);
          setRendering(false);
        }
      }
    };

    void render();

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNumber, stageSize.width, stageSize.height]);

  const canGoPrevious = pageNumber > 1;
  const canGoNext = pdf !== null && pageNumber < pdf.numPages;
  const hasError = loadError !== null;

  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) throw new Error('Preview modal host #modal-root was not found.');

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="preview-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('preview.dialogLabel')}
      >
        <header className="modal-header">
          <div className="modal-heading">
            <span className="modal-file-icon" aria-hidden="true">
              <FilePdfIcon size={20} />
            </span>
            <div className="modal-heading-text">
              <strong>{t('preview.title')}</strong>
              <span title={fileName}>{fileName}</span>
            </div>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className="btn btn--secondary btn--small"
              onClick={() => downloadPdf(bytes, fileName)}
            >
              <DownloadIcon size={16} />
              {t('preview.download')}
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              className="icon-button"
              onClick={onClose}
              aria-label={t('preview.close')}
            >
              <XIcon size={20} />
            </button>
          </div>
        </header>

        <div className="modal-stage" ref={stageRef}>
          <canvas
            ref={canvasRef}
            className={`modal-canvas${
              rendering || hasError ? ' is-hidden' : ''
            }`}
            aria-label={t('preview.canvasLabel', { page: pageNumber })}
          />

          {loadError ? (
            <div className="modal-message" role="alert">
              <AlertIcon size={26} />
              <strong>{t('preview.errorTitle')}</strong>
              <p>{t(pdfErrorKey(loadError))}</p>
            </div>
          ) : (
            rendering && (
              <div className="modal-loading" aria-live="polite">
                <span className="spinner spinner--large" aria-hidden="true" />
                <span>{t('preview.loading')}</span>
              </div>
            )
          )}

          {renderError && !hasError && (
            <div className="modal-message" role="alert">
              <AlertIcon size={24} />
              <p>{t('preview.renderError')}</p>
            </div>
          )}
        </div>

        <footer className="modal-footer">
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
            disabled={!canGoPrevious}
          >
            <ArrowLeftIcon size={16} />
            {t('preview.previous')}
          </button>

          <span className="modal-page" aria-live="polite">
            {t('preview.page')} <strong>{pageNumber}</strong>
            {pdf ? ` ${t('preview.ofTotal', { total: pdf.numPages })}` : ''}
          </span>

          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() =>
              setPageNumber((current) =>
                pdf ? Math.min(pdf.numPages, current + 1) : current,
              )
            }
            disabled={!canGoNext}
          >
            {t('preview.next')}
            <ArrowRightIcon size={16} />
          </button>
        </footer>
      </div>
    </div>,
    modalRoot,
  );
}
