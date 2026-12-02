import type { PDFDocumentProxy } from '../lib/pdfjs';
import type { Mode } from '../types';
import { useLanguage } from '../i18n/useLanguage';
import { CheckIcon, MinusIcon } from './icons';
import { PageThumb } from './PageThumb';

interface PageGridProps {
  pdf: PDFDocumentProxy;
  docKey: string;
  pageCount: number;
  selected: ReadonlySet<number>;
  mode: Mode;
  onToggle: (page: number) => void;
}

export function PageGrid({
  pdf,
  docKey,
  pageCount,
  selected,
  mode,
  onToggle,
}: PageGridProps) {
  const { t } = useLanguage();

  return (
    <div className="pages-grid" data-mode={mode}>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => {
        const isSelected = selected.has(page);
        return (
          <button
            key={page}
            type="button"
            className="page-card"
            aria-pressed={isSelected}
            onClick={() => onToggle(page)}
            title={t('editor.pageLabel', { page })}
          >
            <PageThumb pdf={pdf} docKey={docKey} pageNumber={page} />
            <span className="page-card-meta">
              <span className="page-number">
                {t('editor.pageLabel', { page })}
              </span>
              {isSelected && (
                <span className="page-state">
                  {mode === 'extract'
                    ? t('editor.stateKeep')
                    : t('editor.stateRemove')}
                </span>
              )}
            </span>
            {isSelected && (
              <span className="page-check" aria-hidden="true">
                {mode === 'extract' ? (
                  <CheckIcon size={14} />
                ) : (
                  <MinusIcon size={14} />
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
