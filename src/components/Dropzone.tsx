import { useRef, useState } from 'react';
import { LockIcon, UploadIcon } from './icons';

interface DropzoneProps {
  onFile: (file: File) => void;
  loading: boolean;
}

export function Dropzone({ onFile, loading }: DropzoneProps) {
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
      aria-label="Añadir un documento PDF"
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
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      }}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />

      {loading ? (
        <>
          <span className="spinner spinner--large" aria-hidden="true" />
          <p className="dropzone-title">Leyendo el PDF…</p>
          <p className="dropzone-sub">Preparando la vista previa en tu equipo.</p>
        </>
      ) : (
        <>
          <span className="dropzone-icon" aria-hidden="true">
            <UploadIcon size={26} />
          </span>
          <p className="dropzone-title">Arrastra tu PDF aquí</p>
          <p className="dropzone-sub">
            o <span className="dropzone-link">selecciona un archivo</span>
          </p>
          <p className="dropzone-note">
            <LockIcon size={14} />
            Se abre y procesa en tu navegador. Nunca se sube.
          </p>
        </>
      )}
    </div>
  );
}
