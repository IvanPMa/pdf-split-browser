import { useCallback, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { LoadedDoc } from './types';
import { clearThumbnailCache, openPdf } from './lib/pdfjs';
import { describePdfError } from './lib/pdf';
import { Dropzone } from './components/Dropzone';
import { Editor } from './components/Editor';
import {
  AlertIcon,
  LayersIcon,
  LockIcon,
  ScissorsIcon,
  ShieldIcon,
  XIcon,
  ZapIcon,
} from './components/icons';

export default function App() {
  const [doc, setDoc] = useState<LoadedDoc | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activePdfRef = useRef<PDFDocumentProxy | null>(null);

  const loadFile = useCallback(
    async (file: File) => {
      if (loading) return;

      setError(null);

      const looksLikePdf =
        file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

      if (!looksLikePdf) {
        setError('Solo se admiten archivos PDF. Elige un documento .pdf.');
        return;
      }

      setLoading(true);

      try {
        const bytes = new Uint8Array(await file.arrayBuffer());

        if (bytes.length < 5) {
          setError('El archivo está vacío o no es un PDF válido.');
          return;
        }

        const header = new TextDecoder().decode(
          bytes.subarray(0, Math.min(1024, bytes.length)),
        );
        if (!header.includes('%PDF-')) {
          setError('El archivo no parece un PDF válido. Prueba con otro.');
          return;
        }

        const pdf = await openPdf(bytes);

        if (pdf.numPages < 1) {
          void pdf.destroy();
          setError('El PDF no contiene páginas.');
          return;
        }

        const previousPdf = activePdfRef.current;
        activePdfRef.current = pdf;
        clearThumbnailCache();

        setDoc({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          file,
          bytes,
          pdf,
          pageCount: pdf.numPages,
        });

        // Libera el documento anterior una vez cargado el nuevo.
        if (previousPdf) void previousPdf.destroy();
      } catch (loadError) {
        setError(describePdfError(loadError));
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  const closeDocument = () => {
    if (activePdfRef.current) {
      void activePdfRef.current.destroy();
      activePdfRef.current = null;
    }
    clearThumbnailCache();
    setDoc(null);
    setError(null);
  };

  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className="app">
      {loading && <div className="top-progress" aria-hidden="true" />}

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <ScissorsIcon size={21} />
          </span>
          <span className="brand-name">
            PDF Split
            <span className="brand-tag">local</span>
          </span>
        </div>

        <div className="privacy-pill">
          <ShieldIcon size={15} />
          100 % local · nada sale de tu navegador
        </div>
      </header>

      <main className={`main${doc ? ' main--editor' : ''}`}>
        {error && (
          <div className="alert" role="alert">
            <AlertIcon size={18} />
            <span>{error}</span>
            <button
              type="button"
              className="icon-button icon-button--small"
              onClick={() => setError(null)}
              aria-label="Cerrar aviso"
            >
              <XIcon size={16} />
            </button>
          </div>
        )}

        {doc ? (
          <Editor
            key={doc.id}
            doc={doc}
            onChangeFile={openFilePicker}
            onClose={closeDocument}
          />
        ) : (
          <div className="landing">
            <section className="hero">
              <span className="hero-badge">
                <LockIcon size={14} />
                Sin subidas · sin cuentas · sin límites
              </span>
              <h1>
                Divide tus PDF.
                <br />
                <span className="gradient-text">Sin subirlos a nadie.</span>
              </h1>
              <p className="hero-text">
                Añade un documento, elige las páginas que quieres conservar o
                eliminar y descarga el resultado. Todo ocurre en tu equipo: el
                archivo nunca viaja a un servidor.
              </p>
            </section>

            <Dropzone onFile={loadFile} loading={loading} />

            <div className="features">
              <article className="feature">
                <span className="feature-icon">
                  <LockIcon size={20} />
                </span>
                <h3>Privado por diseño</h3>
                <p>
                  Sin servidores ni subidas. Tus documentos no salen de tu
                  navegador en ningún momento.
                </p>
              </article>

              <article className="feature">
                <span className="feature-icon">
                  <ZapIcon size={20} />
                </span>
                <h3>Instantáneo</h3>
                <p>
                  El procesado usa la potencia de tu propio equipo, sin colas ni
                  esperas.
                </p>
              </article>

              <article className="feature">
                <span className="feature-icon">
                  <LayersIcon size={20} />
                </span>
                <h3>Control total</h3>
                <p>
                  Quita o extrae páginas por número o rango y revisa el resultado
                  antes de descargarlo.
                </p>
              </article>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <LockIcon size={14} />
        <span>
          Procesado con pdf-lib y PDF.js en tu navegador · sin cuentas, sin
          cookies, sin subidas
        </span>
      </footer>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void loadFile(file);
        }}
      />
    </div>
  );
}
