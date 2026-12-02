import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { LoadedDoc } from './types';
import { classifyPdfError, type PdfError } from './lib/pdf';
import { pdfErrorKey, type MessageKey } from './i18n/messages';
import { useLanguage } from './i18n/useLanguage';
import { Dropzone } from './components/Dropzone';
import {
  AlertIcon,
  LayersIcon,
  LockIcon,
  ScissorsIcon,
  ShieldIcon,
  XIcon,
  ZapIcon,
} from './components/icons';

const Editor = lazy(() =>
  import('./components/Editor').then((module) => ({
    default: module.Editor,
  })),
);

type LoadError =
  | { kind: 'not-pdf' }
  | { kind: 'empty' }
  | { kind: 'invalid-header' }
  | { kind: 'no-pages' }
  | { kind: 'pdf'; code: PdfError };

const localErrorKeys = {
  'not-pdf': 'error.notPdf',
  empty: 'error.empty',
  'invalid-header': 'error.invalidHeader',
  'no-pages': 'error.noPages',
} as const satisfies Record<Exclude<LoadError['kind'], 'pdf'>, MessageKey>;

function loadErrorText(
  t: (key: MessageKey) => string,
  error: LoadError,
): string {
  return error.kind === 'pdf'
    ? t(pdfErrorKey(error.code))
    : t(localErrorKeys[error.kind]);
}

export default function App() {
  const { lang, setLang, t } = useLanguage();
  const [doc, setDoc] = useState<LoadedDoc | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activePdfRef = useRef<PDFDocumentProxy | null>(null);
  const clearThumbnailCacheRef = useRef<(() => void) | null>(null);

  const loadFile = useCallback(
    async (file: File) => {
      if (loading) return;

      setError(null);

      const looksLikePdf =
        file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

      if (!looksLikePdf) {
        setError({ kind: 'not-pdf' });
        return;
      }

      setLoading(true);

      try {
        const bytes = new Uint8Array(await file.arrayBuffer());

        if (bytes.length < 5) {
          setError({ kind: 'empty' });
          return;
        }

        const header = new TextDecoder().decode(
          bytes.subarray(0, Math.min(1024, bytes.length)),
        );
        if (!header.includes('%PDF-')) {
          setError({ kind: 'invalid-header' });
          return;
        }

        const pdfjs = await import('./lib/pdfjs');
        const pdf = await pdfjs.openPdf(bytes);

        if (pdf.numPages < 1) {
          void pdf.destroy();
          setError({ kind: 'no-pages' });
          return;
        }

        const previousPdf = activePdfRef.current;
        activePdfRef.current = pdf;
        clearThumbnailCacheRef.current = pdfjs.clearThumbnailCache;
        pdfjs.clearThumbnailCache();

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
        setError({ kind: 'pdf', code: classifyPdfError(loadError) });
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
    clearThumbnailCacheRef.current?.();
    clearThumbnailCacheRef.current = null;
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

        <div className="topbar-actions">
          <div className="privacy-pill">
            <ShieldIcon size={15} />
            {t('app.privacyPill')}
          </div>

          <div
            className="lang-switch"
            role="group"
            aria-label={t('language.label')}
          >
            <button
              type="button"
              lang="es"
              className={lang === 'es' ? 'is-active' : undefined}
              aria-pressed={lang === 'es'}
              aria-label={t('language.spanish')}
              title={t('language.spanish')}
              onClick={() => setLang('es')}
            >
              ES
            </button>
            <button
              type="button"
              lang="en"
              className={lang === 'en' ? 'is-active' : undefined}
              aria-pressed={lang === 'en'}
              aria-label={t('language.english')}
              title={t('language.english')}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className={`main${doc ? ' main--editor' : ''}`}>
        {error && (
          <div className="alert" role="alert">
            <AlertIcon size={18} />
            <span>{loadErrorText(t, error)}</span>
            <button
              type="button"
              className="icon-button icon-button--small"
              onClick={() => setError(null)}
              aria-label={t('app.closeAlert')}
            >
              <XIcon size={16} />
            </button>
          </div>
        )}

        {doc ? (
          <Suspense
            fallback={<div role="status">{t('app.loadingEditor')}</div>}
          >
            <Editor
              key={doc.id}
              doc={doc}
              onChangeFile={openFilePicker}
              onClose={closeDocument}
            />
          </Suspense>
        ) : (
          <div className="landing">
            <section className="hero">
              <span className="hero-badge">
                <LockIcon size={14} />
                {t('app.heroBadge')}
              </span>
              <h1>
                {t('app.heroTitleLead')}
                <br />
                <span className="gradient-text">{t('app.heroTitleAccent')}</span>
              </h1>
              <p className="hero-text">{t('app.heroText')}</p>
            </section>

            <Dropzone onFile={loadFile} loading={loading} />

            <div className="features">
              <article className="feature">
                <span className="feature-icon">
                  <LockIcon size={20} />
                </span>
                <h3>{t('app.featurePrivacyTitle')}</h3>
                <p>{t('app.featurePrivacyText')}</p>
              </article>

              <article className="feature">
                <span className="feature-icon">
                  <ZapIcon size={20} />
                </span>
                <h3>{t('app.featureSpeedTitle')}</h3>
                <p>{t('app.featureSpeedText')}</p>
              </article>

              <article className="feature">
                <span className="feature-icon">
                  <LayersIcon size={20} />
                </span>
                <h3>{t('app.featureControlTitle')}</h3>
                <p>{t('app.featureControlText')}</p>
              </article>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <LockIcon size={14} />
        <span>{t('app.footer')}</span>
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
