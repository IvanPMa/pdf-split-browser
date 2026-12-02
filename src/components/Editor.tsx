import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { LoadedDoc, Mode } from '../types';
import {
  formatPageSpec,
  parsePageSpec,
  setsEqual,
  type ParseError,
} from '../lib/pageSpec';
import {
  buildFileName,
  buildPdf,
  classifyPdfError,
  downloadPdf,
  formatFileSize,
  type PdfError,
} from '../lib/pdf';
import { pdfErrorKey } from '../i18n/messages';
import { useLanguage } from '../i18n/useLanguage';
import { PageGrid } from './PageGrid';
import { PageThumb } from './PageThumb';
import { PreviewModal } from './PreviewModal';
import {
  AlertIcon,
  DownloadIcon,
  EyeIcon,
  FilePdfIcon,
  GridIcon,
  LayersIcon,
  ScissorsIcon,
  ShieldIcon,
  SwapIcon,
  UploadIcon,
  XIcon,
} from './icons';

type Translate = ReturnType<typeof useLanguage>['t'];

interface EditorProps {
  doc: LoadedDoc;
  onChangeFile: () => void;
  onClose: () => void;
}

interface PreviewState {
  bytes: Uint8Array;
  fileName: string;
}

function specErrorText(t: Translate, error: ParseError): string {
  switch (error.code) {
    case 'invalid-token':
      return t('error.parse.invalidToken', { token: error.token });
    case 'min-page':
      return t('error.parse.minPage');
    case 'out-of-range':
      return t(
        error.total === 1
          ? 'error.parse.outOfRange.one'
          : 'error.parse.outOfRange.other',
        { page: error.page, total: error.total },
      );
  }
}

export function Editor({ doc, onChangeFile, onClose }: EditorProps) {
  const { lang, t, pages } = useLanguage();
  const [mode, setMode] = useState<Mode>('extract');
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [spec, setSpec] = useState('');
  const [specError, setSpecError] = useState<ParseError | null>(null);
  const [busy, setBusy] = useState<'download' | 'preview' | null>(null);
  const [actionError, setActionError] = useState<PdfError | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const resultCache = useRef<{ key: string; bytes: Uint8Array } | null>(null);
  const specId = useId();
  const specHelpId = useId();

  const allPages = useMemo(
    () => Array.from({ length: doc.pageCount }, (_, index) => index + 1),
    [doc.pageCount],
  );

  const resultPages = useMemo(
    () =>
      mode === 'extract'
        ? allPages.filter((page) => selected.has(page))
        : allPages.filter((page) => !selected.has(page)),
    [allPages, mode, selected],
  );

  // Mantiene la selección sincronizada con el texto del campo de páginas.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const parsed = parsePageSpec(spec, doc.pageCount);
      if (!parsed.ok) {
        setSpecError(parsed.error);
        return;
      }
      setSpecError(null);
      setSelected((previous) =>
        setsEqual(previous, parsed.pages) ? previous : parsed.pages,
      );
    }, 200);

    return () => window.clearTimeout(timeout);
  }, [spec, doc.pageCount]);

  const applySelection = (next: Set<number>) => {
    setSelected(next);
    setSpec(formatPageSpec(next));
    setSpecError(null);
    setActionError(null);
  };

  const togglePage = (page: number) => {
    const next = new Set(selected);
    if (next.has(page)) {
      next.delete(page);
    } else {
      next.add(page);
    }
    applySelection(next);
  };

  const selectAll = () => applySelection(new Set(allPages));
  const selectNone = () => applySelection(new Set());
  const invertSelection = () =>
    applySelection(new Set(allPages.filter((page) => !selected.has(page))));

  const getResultBytes = async (): Promise<Uint8Array> => {
    const key = `${mode}:${resultPages.join(',')}`;
    if (resultCache.current?.key === key) return resultCache.current.bytes;

    const bytes = await buildPdf(doc.bytes, resultPages);
    resultCache.current = { key, bytes };
    return bytes;
  };

  const resultName = () =>
    buildFileName(doc.file.name, mode, resultPages, selected.size, lang);

  const handleDownload = async () => {
    if (resultPages.length === 0 || busy) return;
    setBusy('download');
    setActionError(null);
    try {
      const bytes = await getResultBytes();
      downloadPdf(bytes, resultName());
    } catch (error) {
      setActionError(classifyPdfError(error));
    } finally {
      setBusy(null);
    }
  };

  const handlePreview = async () => {
    if (resultPages.length === 0 || busy) return;
    setBusy('preview');
    setActionError(null);
    try {
      const bytes = await getResultBytes();
      setPreview({ bytes, fileName: resultName() });
    } catch (error) {
      setActionError(classifyPdfError(error));
    } finally {
      setBusy(null);
    }
  };

  const resultEmpty = resultPages.length === 0;
  const canExport = !resultEmpty && busy === null;
  const removeMode = mode === 'remove';

  return (
    <div className="editor">
      <div className="filebar">
        <div className="filebar-main">
          <span className="filebar-icon" aria-hidden="true">
            <FilePdfIcon size={22} />
          </span>
          <div className="filebar-text">
            <strong title={doc.file.name}>{doc.file.name}</strong>
            <span>
              {pages(doc.pageCount)} · {formatFileSize(doc.file.size)} ·{' '}
              {t('editor.local')}
            </span>
          </div>
        </div>

        <div className="filebar-actions">
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={onChangeFile}
          >
            <UploadIcon size={16} />
            {t('editor.changePdf')}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--small btn--danger-text"
            onClick={onClose}
          >
            <XIcon size={16} />
            {t('editor.close')}
          </button>
        </div>
      </div>

      <div className="workspace">
        <section className="panel pages-panel" aria-labelledby="pages-heading">
          <div className="panel-head">
            <div>
              <h2 id="pages-heading">{t('editor.heading')}</h2>
              <p>
                {removeMode
                  ? t('editor.subRemove')
                  : t('editor.subExtract')}
              </p>
            </div>

            <div
              className="segmented"
              data-mode={mode}
              role="group"
              aria-label={t('editor.modeGroup')}
            >
              <button
                type="button"
                className={mode === 'extract' ? 'is-active' : ''}
                aria-pressed={mode === 'extract'}
                onClick={() => setMode('extract')}
              >
                <LayersIcon size={16} />
                {t('editor.extract')}
              </button>
              <button
                type="button"
                className={mode === 'remove' ? 'is-active' : ''}
                aria-pressed={mode === 'remove'}
                onClick={() => setMode('remove')}
              >
                <ScissorsIcon size={16} />
                {t('editor.remove')}
              </button>
            </div>
          </div>

          <div className="selection-tools">
            <div className="spec-field">
              <label className="field-label" htmlFor={specId}>
                {t('editor.specLabel')}
              </label>
              <input
                id={specId}
                className="spec-input"
                type="text"
                value={spec}
                onChange={(event) => setSpec(event.target.value)}
                placeholder={t('editor.specPlaceholder')}
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={specError !== null}
                aria-describedby={specHelpId}
              />
              <p
                id={specHelpId}
                className={`field-hint${specError ? ' is-error' : ''}`}
                role={specError ? 'alert' : undefined}
              >
                {specError ? (
                  <>
                    <AlertIcon size={14} />
                    {specErrorText(t, specError)}
                  </>
                ) : (
                  t('editor.specHint')
                )}
              </p>
            </div>

            <div
              className="quick-actions"
              role="group"
              aria-label={t('editor.quickGroup')}
            >
              <button type="button" className="chip" onClick={selectAll}>
                {t('editor.all')}
              </button>
              <button type="button" className="chip" onClick={selectNone}>
                {t('editor.none')}
              </button>
              <button type="button" className="chip" onClick={invertSelection}>
                <SwapIcon size={14} />
                {t('editor.invert')}
              </button>
            </div>
          </div>

          <PageGrid
            pdf={doc.pdf}
            docKey={doc.id}
            pageCount={doc.pageCount}
            selected={selected}
            mode={mode}
            onToggle={togglePage}
          />
        </section>

        <aside className="panel result-panel" aria-labelledby="result-heading">
          <div className="result-header">
            <div>
              <span className="eyebrow">{t('editor.eyebrow')}</span>
              <h2 id="result-heading">{t('editor.resultTitle')}</h2>
            </div>
            <span className="count-badge" aria-live="polite">
              {pages(resultPages.length)}
            </span>
          </div>

          <p className="result-description">
            {removeMode
              ? t('editor.resultRemoveDesc')
              : t('editor.resultExtractDesc')}
          </p>

          <div className={`result-preview${resultEmpty ? ' is-empty' : ''}`}>
            {resultEmpty ? (
              <div className="result-empty">
                <span className="result-empty-icon" aria-hidden="true">
                  <GridIcon size={24} />
                </span>
                <strong>
                  {removeMode
                    ? t('editor.emptyRemoveTitle')
                    : t('editor.emptyExtractTitle')}
                </strong>
                <span>
                  {removeMode
                    ? t('editor.emptyRemoveText')
                    : t('editor.emptyExtractText')}
                </span>
              </div>
            ) : (
              <div className="result-strip" aria-label={t('editor.stripLabel')}>
                {resultPages.slice(0, 60).map((page, index) => (
                  <figure
                    key={page}
                    className="result-page"
                    title={t('editor.resultPageTitle', {
                      index: index + 1,
                      page,
                    })}
                  >
                    <PageThumb
                      pdf={doc.pdf}
                      docKey={doc.id}
                      pageNumber={page}
                    />
                    <figcaption>{index + 1}</figcaption>
                  </figure>
                ))}
                {resultPages.length > 60 && (
                  <div className="result-more" aria-hidden="true">
                    +{resultPages.length - 60}
                  </div>
                )}
              </div>
            )}
          </div>

          <dl className="result-stats">
            <div className="result-stat">
              <dt>{t('editor.statsSelected')}</dt>
              <dd>{selected.size}</dd>
            </div>
            <div className="result-stat">
              <dt>
                {removeMode ? t('editor.statsRemoved') : t('editor.statsKept')}
              </dt>
              <dd>{removeMode ? selected.size : resultPages.length}</dd>
            </div>
            <div className="result-stat result-stat--total">
              <dt>{t('editor.statsFinal')}</dt>
              <dd>{pages(resultPages.length)}</dd>
            </div>
          </dl>

          {removeMode && selected.size === 0 && (
            <p className="notice notice--info">{t('editor.noticeNoRemoval')}</p>
          )}

          {actionError && (
            <p className="notice notice--error" role="alert">
              <AlertIcon size={16} />
              {t(pdfErrorKey(actionError))}
            </p>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleDownload}
              disabled={!canExport}
            >
              {busy === 'download' ? (
                <span className="spinner" aria-hidden="true" />
              ) : (
                <DownloadIcon size={18} />
              )}
              {busy === 'download'
                ? t('editor.downloading')
                : t('editor.download')}
            </button>

            <button
              type="button"
              className="btn btn--secondary"
              onClick={handlePreview}
              disabled={!canExport}
            >
              {busy === 'preview' ? (
                <span className="spinner" aria-hidden="true" />
              ) : (
                <EyeIcon size={18} />
              )}
              {busy === 'preview'
                ? t('editor.preparing')
                : t('editor.preview')}
            </button>
          </div>

          <p className="privacy-note">
            <ShieldIcon size={15} />
            {t('editor.privacyNote')}
          </p>
        </aside>
      </div>

      {preview && (
        <PreviewModal
          bytes={preview.bytes}
          fileName={preview.fileName}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
