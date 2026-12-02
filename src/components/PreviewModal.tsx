import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from '../lib/pdfjs';
import { openPdf } from '../lib/pdfjs';
import { describePdfError, downloadPdf } from '../lib/pdf';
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
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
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
    setRenderError(null);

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
        if (alive) setLoadError(describePdfError(error));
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

  // Bloquea el scroll, atrapa el foco y permite cerrar con Escape.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        const modal = modalRef.current;
        if (!modal) return;
        const focusables = Array.from(
          modal.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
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
      document.body.style.overflow = previousOverflow;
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
      setRenderError(null);

      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const base = page.getViewport({ scale: 1 });
        const maxWidth = Math.max(160, stageSize.width - 56);
        const maxHeight = Math.max(160, stageSize.height - 56);
        const scale = Math.min(maxWidth / base.width, maxHeight / base.height);
        const viewport = page.getViewport({ scale });
        const context = canvas.getContext('2d');

        if (!context) throw new Error('Canvas no disponible.');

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
          setRenderError('No se pudo mostrar esta página.');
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

  return (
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
        aria-label="Vista previa del PDF final"
      >
        <header className="modal-header">
          <div className="modal-heading">
            <span className="modal-file-icon" aria-hidden="true">
              <FilePdfIcon size={20} />
            </span>
            <div className="modal-heading-text">
              <strong>Vista previa del PDF final</strong>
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
              Descargar
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              className="icon-button"
              onClick={onClose}
              aria-label="Cerrar vista previa"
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
            aria-label={`Página ${pageNumber} del PDF final`}
          />

          {hasError ? (
            <div className="modal-message" role="alert">
              <AlertIcon size={26} />
              <strong>No se pudo abrir la vista previa</strong>
              <p>{loadError}</p>
            </div>
          ) : (
            rendering && (
              <div className="modal-loading" aria-live="polite">
                <span className="spinner spinner--large" aria-hidden="true" />
                <span>Preparando la página…</span>
              </div>
            )
          )}

          {renderError && !hasError && (
            <div className="modal-message" role="alert">
              <AlertIcon size={24} />
              <p>{renderError}</p>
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
            Anterior
          </button>

          <span className="modal-page" aria-live="polite">
            Página <strong>{pageNumber}</strong>
            {pdf ? ` de ${pdf.numPages}` : ''}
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
            Siguiente
            <ArrowRightIcon size={16} />
          </button>
        </footer>
      </div>
    </div>
  );
}
