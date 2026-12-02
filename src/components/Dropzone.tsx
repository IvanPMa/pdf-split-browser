import { useRef, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import { LockIcon, UploadIcon } from './icons';

interface DropzoneProps {
  onFile: (file: File) => void;
  loading: boolean;
}

export function Dropzone({ onFile, loading }: DropzoneProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => {
    if (!loading) inputRef.current?.click();
  };

  return (
    <div
      className={`dropzone${dragging ? ' is-dragging' : ''}${
        loading ? ' is-loading' : ''
      }`}
      role="button"
      tabIndex={loading ? -1 : 0}
      aria-label={t('dropzone.addLabel')}
      aria-disabled={loading}
      aria-busy={loading}
      onClick={openPicker}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openPicker();
        }
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        if (loading) {
          dragDepth.current = 0;
          setDragging(false);
          return;
        }
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = loading ? 'none' : 'copy';
      }}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        if (loading) return;
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />

      {loading ? (
        <>
          <span className="spinner spinner--large" aria-hidden="true" />
          <p className="dropzone-title">{t('dropzone.loadingTitle')}</p>
          <p className="dropzone-sub">{t('dropzone.loadingSub')}</p>
        </>
      ) : (
        <>
          <span className="dropzone-icon" aria-hidden="true">
            <UploadIcon size={26} />
          </span>
          <p className="dropzone-title">{t('dropzone.title')}</p>
          <p className="dropzone-sub">
            {t('dropzone.subPrefix')}
            <span className="dropzone-link">{t('dropzone.subLink')}</span>
          </p>
          <p className="dropzone-note">
            <LockIcon size={14} />
            {t('dropzone.note')}
          </p>
        </>
      )}
    </div>
  );
}
