import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from '../lib/pdfjs';
import { getCachedThumbnail, renderThumbnail } from '../lib/pdfjs';

interface PageThumbProps {
  pdf: PDFDocumentProxy;
  docKey: string;
  pageNumber: number;
  width?: number;
  className?: string;
}

/**
 * Miniatura perezosa: solo renderiza cuando entra en pantalla y
 * reutiliza la imagen ya generada para el PDF actual.
 */
export function PageThumb({
  pdf,
  docKey,
  pageNumber,
  width = 320,
  className,
}: PageThumbProps) {
  const [src, setSrc] = useState<string | null>(
    () => getCachedThumbnail(docKey, pageNumber, width) ?? null,
  );
  const [visible, setVisible] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visible) return;
    const host = hostRef.current;
    if (!host) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );

    observer.observe(host);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const cached = getCachedThumbnail(docKey, pageNumber, width);
    if (cached) {
      setSrc(cached);
      return;
    }

    let alive = true;
    renderThumbnail(pdf, docKey, pageNumber, width)
      .then((url) => {
        if (alive) setSrc(url);
      })
      .catch(() => {
        // La vista previa es opcional: si falla, queda el marcador.
      });

    return () => {
      alive = false;
    };
  }, [visible, pdf, docKey, pageNumber, width]);

  return (
    <div
      ref={hostRef}
      className={`page-thumb${src ? ' is-ready' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      {src ? (
        <img src={src} alt="" draggable={false} />
      ) : (
        <span className="thumb-skeleton" />
      )}
    </div>
  );
}
