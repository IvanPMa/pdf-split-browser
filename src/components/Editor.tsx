import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { LoadedDoc, Mode } from '../types';
import { formatPageSpec, parsePageSpec, setsEqual } from '../lib/pageSpec';
import {
  buildFileName,
  buildPdf,
  describePdfError,
  downloadPdf,
  formatFileSize,
} from '../lib/pdf';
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

interface EditorProps {
  doc: LoadedDoc;
  onChangeFile: () => void;
  onClose: () => void;
}

interface PreviewState {
  bytes: Uint8Array;
  fileName: string;
}

function pagesLabel(count: number): string {
  return `${count} ${count === 1 ? 'página' : 'páginas'}`;
}

export function Editor({ doc, onChangeFile, onClose }: EditorProps) {
  const [mode, setMode] = useState<Mode>('extract');
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [spec, setSpec] = useState('');
  const [specError, setSpecError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'download' | 'preview' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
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
    buildFileName(doc.file.name, mode, resultPages, selected.size);

  const handleDownload = async () => {
    if (resultPages.length === 0 || busy) return;
    setBusy('download');
    setActionError(null);
    try {
      const bytes = await getResultBytes();
      downloadPdf(bytes, resultName());
    } catch (error) {
      setActionError(describePdfError(error));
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
      setActionError(describePdfError(error));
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
              {pagesLabel(doc.pageCount)} · {formatFileSize(doc.file.size)} · 100 %
              local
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
            Cambiar PDF
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--small btn--danger-text"
            onClick={onClose}
          >
            <XIcon size={16} />
            Cerrar
          </button>
        </div>
      </div>

      <div className="workspace">
        <section className="panel pages-panel" aria-labelledby="pages-heading">
          <div className="panel-head">
            <div>
              <h2 id="pages-heading">Selecciona las páginas</h2>
              <p>
                {removeMode
                  ? 'Marca las páginas que quieres eliminar del PDF final.'
                  : 'Marca las páginas que quieres conservar en el PDF final.'}
              </p>
            </div>

            <div className="segmented" data-mode={mode} role="group" aria-label="Acción">
              <button
                type="button"
                className={mode === 'extract' ? 'is-active' : ''}
                aria-pressed={mode === 'extract'}
                onClick={() => setMode('extract')}
              >
                <LayersIcon size={16} />
                Extraer
              </button>
              <button
                type="button"
                className={mode === 'remove' ? 'is-active' : ''}
                aria-pressed={mode === 'remove'}
                onClick={() => setMode('remove')}
              >
                <ScissorsIcon size={16} />
                Quitar
              </button>
            </div>
          </div>

          <div className="selection-tools">
            <div className="spec-field">
              <label className="field-label" htmlFor={specId}>
                Páginas por número
              </label>
              <input
                id={specId}
                className="spec-input"
                type="text"
                value={spec}
                onChange={(event) => setSpec(event.target.value)}
                placeholder="Ej. 1, 3, 5-8"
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
                    {specError}
                  </>
                ) : (
                  'Acepta 1, 3, 5-8 o 1 a 3. Se aplica al escribir.'
                )}
              </p>
            </div>

            <div className="quick-actions" role="group" aria-label="Selección rápida">
              <button type="button" className="chip" onClick={selectAll}>
                Todas
              </button>
              <button type="button" className="chip" onClick={selectNone}>
                Ninguna
              </button>
              <button type="button" className="chip" onClick={invertSelection}>
                <SwapIcon size={14} />
                Invertir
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
              <span className="eyebrow">Resultado</span>
              <h2 id="result-heading">PDF final</h2>
            </div>
            <span className="count-badge" aria-live="polite">
              {pagesLabel(resultPages.length)}
            </span>
          </div>

          <p className="result-description">
            {removeMode
              ? 'Las páginas marcadas se eliminarán. El resto se mantiene tal cual.'
              : 'Solo las páginas marcadas formarán el nuevo documento.'}
          </p>

          <div className={`result-preview${resultEmpty ? ' is-empty' : ''}`}>
            {resultEmpty ? (
              <div className="result-empty">
                <span className="result-empty-icon" aria-hidden="true">
                  <GridIcon size={24} />
                </span>
                <strong>
                  {removeMode
                    ? 'El PDF quedaría vacío'
                    : 'Aún no hay páginas elegidas'}
                </strong>
                <span>
                  {removeMode
                    ? 'Deja al menos una página sin marcar para poder descargar.'
                    : 'Toca una miniatura o escribe los números de página.'}
                </span>
              </div>
            ) : (
              <div className="result-strip" aria-label="Miniaturas del PDF final">
                {resultPages.slice(0, 60).map((page, index) => (
                  <figure
                    key={page}
                    className="result-page"
                    title={`Página ${index + 1} del resultado · original ${page}`}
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
              <dt>Seleccionadas</dt>
              <dd>{selected.size}</dd>
            </div>
            <div className="result-stat">
              <dt>{removeMode ? 'Se quitan' : 'Se conservan'}</dt>
              <dd>{removeMode ? selected.size : resultPages.length}</dd>
            </div>
            <div className="result-stat result-stat--total">
              <dt>PDF final</dt>
              <dd>{pagesLabel(resultPages.length)}</dd>
            </div>
          </dl>

          {removeMode && selected.size === 0 && (
            <p className="notice notice--info">
              Todavía no has marcado páginas: el PDF final será idéntico al
              original.
            </p>
          )}

          {actionError && (
            <p className="notice notice--error" role="alert">
              <AlertIcon size={16} />
              {actionError}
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
              {busy === 'download' ? 'Generando…' : 'Descargar PDF'}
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
              {busy === 'preview' ? 'Preparando…' : 'Vista previa'}
            </button>
          </div>

          <p className="privacy-note">
            <ShieldIcon size={15} />
            Se genera en tu equipo. Nada se sube ni se guarda en ningún servidor.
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
