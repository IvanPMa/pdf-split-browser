import type { PDFDocumentProxy } from 'pdfjs-dist';

export type Mode = 'extract' | 'remove';

export interface LoadedDoc {
  id: string;
  file: File;
  bytes: Uint8Array;
  pdf: PDFDocumentProxy;
  pageCount: number;
}
