import type { PdfError } from '../lib/pdf';
import type { Lang } from './types';

/**
 * Todos los textos de la interfaz viven aquí, ya traducidos y empaquetados.
 * No se llama a ninguna API en tiempo de ejecución: la app sigue siendo
 * totalmente local y funciona sin conexión.
 */
const es = {
  'app.title': 'PDF Split · Divide tus PDF sin subirlos',
  'app.description':
    'Divide, extrae o quita páginas de un PDF directamente en tu navegador. Sin subidas, sin servidores y sin guardar tus documentos.',
  'app.privacyPill': '100 % local · nada sale de tu navegador',
  'app.closeAlert': 'Cerrar aviso',
  'app.loadingEditor': 'Preparando el editor…',
  'app.heroBadge': 'Sin subidas · sin cuentas · sin límites',
  'app.heroTitleLead': 'Divide tus PDF.',
  'app.heroTitleAccent': 'Sin subirlos a ningún servidor.',
  'app.heroText':
    'Añade un documento, elige las páginas que quieres conservar o eliminar y descarga el resultado. Todo ocurre en tu equipo para proteger tu información: el archivo nunca se envía a un servidor.',
  'app.featurePrivacyTitle': 'Privado por diseño',
  'app.featurePrivacyText':
    'Sin servidores ni subidas. Tus documentos no salen de tu navegador en ningún momento.',
  'app.featureSpeedTitle': 'Instantáneo',
  'app.featureSpeedText':
    'El procesado usa la potencia de tu propio equipo, sin colas ni esperas.',
  'app.featureControlTitle': 'Control total',
  'app.featureControlText':
    'Quita o extrae páginas por número o rango y revisa el resultado antes de descargarlo.',
  'app.footer':
    'Procesado con pdf-lib y PDF.js en tu navegador · sin cuentas, sin cookies, sin subidas',

  'language.label': 'Idioma',
  'language.spanish': 'Español',
  'language.english': 'English',

  'dropzone.addLabel': 'Añadir un documento PDF',
  'dropzone.loadingTitle': 'Leyendo el PDF…',
  'dropzone.loadingSub': 'Preparando la vista previa en tu equipo.',
  'dropzone.title': 'Arrastra tu PDF aquí',
  'dropzone.subPrefix': 'o ',
  'dropzone.subLink': 'selecciona un archivo',
  'dropzone.note': 'Se abre y procesa en tu navegador. Nunca se sube.',

  'editor.local': '100 % local',
  'editor.changePdf': 'Cambiar PDF',
  'editor.close': 'Cerrar',
  'editor.heading': 'Selecciona las páginas',
  'editor.subExtract': 'Marca las páginas que quieres conservar en el PDF final.',
  'editor.subRemove': 'Marca las páginas que quieres eliminar del PDF final.',
  'editor.modeGroup': 'Acción',
  'editor.extract': 'Extraer',
  'editor.remove': 'Quitar',
  'editor.specLabel': 'Páginas por número',
  'editor.specPlaceholder': 'Ej. 1, 3, 5-8',
  'editor.specHint': 'Acepta 1, 3, 5-8 o 1 a 3. Se aplica al escribir.',
  'editor.quickGroup': 'Selección rápida',
  'editor.all': 'Todas',
  'editor.none': 'Ninguna',
  'editor.invert': 'Invertir',
  'editor.eyebrow': 'Resultado',
  'editor.resultTitle': 'PDF final',
  'editor.resultExtractDesc':
    'Solo las páginas marcadas formarán el nuevo documento.',
  'editor.resultRemoveDesc':
    'Las páginas marcadas se eliminarán. El resto se mantiene tal cual.',
  'editor.emptyExtractTitle': 'Aún no hay páginas elegidas',
  'editor.emptyExtractText': 'Toca una miniatura o escribe los números de página.',
  'editor.emptyRemoveTitle': 'El PDF quedaría vacío',
  'editor.emptyRemoveText':
    'Deja al menos una página sin marcar para poder descargar.',
  'editor.stripLabel': 'Miniaturas del PDF final',
  'editor.resultPageTitle': 'Página {index} del resultado · original {page}',
  'editor.statsSelected': 'Seleccionadas',
  'editor.statsRemoved': 'Se quitan',
  'editor.statsKept': 'Se conservan',
  'editor.statsFinal': 'PDF final',
  'editor.noticeNoRemoval':
    'Todavía no has marcado páginas: el PDF final será idéntico al original.',
  'editor.download': 'Descargar PDF',
  'editor.downloading': 'Generando…',
  'editor.preview': 'Vista previa',
  'editor.preparing': 'Preparando…',
  'editor.privacyNote':
    'Se genera en tu equipo. Nada se sube ni se guarda en ningún servidor.',
  'editor.pageLabel': 'Página {page}',
  'editor.stateKeep': 'Conservar',
  'editor.stateRemove': 'Quitar',

  'preview.dialogLabel': 'Vista previa del PDF final',
  'preview.title': 'Vista previa del PDF final',
  'preview.download': 'Descargar',
  'preview.close': 'Cerrar vista previa',
  'preview.canvasLabel': 'Página {page} del PDF final',
  'preview.errorTitle': 'No se pudo abrir la vista previa',
  'preview.loading': 'Preparando la página…',
  'preview.renderError': 'No se pudo mostrar esta página.',
  'preview.previous': 'Anterior',
  'preview.next': 'Siguiente',
  'preview.page': 'Página',
  'preview.ofTotal': 'de {total}',

  'error.notPdf': 'Solo se admiten archivos PDF. Elige un documento .pdf.',
  'error.empty': 'El archivo está vacío o no es un PDF válido.',
  'error.invalidHeader': 'El archivo no parece un PDF válido. Prueba con otro.',
  'error.noPages': 'El PDF no contiene páginas.',
  'error.pdf.password':
    'Este PDF está protegido con contraseña. Quita la protección y vuelve a intentarlo.',
  'error.pdf.invalid': 'El archivo no parece un PDF válido o está dañado.',
  'error.pdf.memory':
    'El PDF es demasiado grande para procesarlo en este dispositivo.',
  'error.pdf.generic': 'No se pudo procesar este PDF. Prueba con otro archivo.',
  'error.parse.invalidToken':
    'No entiendo «{token}». Usa números o rangos: 1, 3, 5-8.',
  'error.parse.minPage': 'Las páginas empiezan en 1.',
  'error.parse.outOfRange.one':
    'La página {page} no existe: este PDF tiene {total} página.',
  'error.parse.outOfRange.other':
    'La página {page} no existe: este PDF tiene {total} páginas.',
} as const;

export type MessageKey = keyof typeof es;

const en: Record<MessageKey, string> = {
  'app.title': 'PDF Split · Split your PDFs without uploading them',
  'app.description':
    'Split, extract, or remove pages from a PDF right in your browser. No uploads, no servers, and no documents stored.',
  'app.privacyPill': '100% local · nothing leaves your browser',
  'app.closeAlert': 'Dismiss alert',
  'app.loadingEditor': 'Preparing the editor…',
  'app.heroBadge': 'No uploads · no accounts · no limits',
  'app.heroTitleLead': 'Split your PDFs.',
  'app.heroTitleAccent': 'Without uploading them to any server.',
  'app.heroText':
    'Add a document, choose the pages you want to keep or remove, and download the result. Everything happens on your device to protect your information: the file is never sent to a server.',
  'app.featurePrivacyTitle': 'Private by design',
  'app.featurePrivacyText':
    'No servers or uploads. Your documents never leave your browser.',
  'app.featureSpeedTitle': 'Instant',
  'app.featureSpeedText':
    'Processing uses your own device, with no queues or waiting.',
  'app.featureControlTitle': 'Full control',
  'app.featureControlText':
    'Remove or extract pages by number or range and review the result before downloading.',
  'app.footer':
    'Powered by pdf-lib and PDF.js in your browser · no accounts, no cookies, no uploads',

  'language.label': 'Language',
  'language.spanish': 'Spanish',
  'language.english': 'English',

  'dropzone.addLabel': 'Add a PDF document',
  'dropzone.loadingTitle': 'Reading the PDF…',
  'dropzone.loadingSub': 'Preparing the preview on your device.',
  'dropzone.title': 'Drag your PDF here',
  'dropzone.subPrefix': 'or ',
  'dropzone.subLink': 'choose a file',
  'dropzone.note': 'Opens and runs in your browser. It is never uploaded.',

  'editor.local': '100% local',
  'editor.changePdf': 'Change PDF',
  'editor.close': 'Close',
  'editor.heading': 'Select pages',
  'editor.subExtract': 'Mark the pages you want to keep in the final PDF.',
  'editor.subRemove': 'Mark the pages you want to remove from the final PDF.',
  'editor.modeGroup': 'Action',
  'editor.extract': 'Extract',
  'editor.remove': 'Remove',
  'editor.specLabel': 'Pages by number',
  'editor.specPlaceholder': 'e.g. 1, 3, 5-8',
  'editor.specHint': 'Accepts 1, 3, 5-8, or 1 to 3. Applied as you type.',
  'editor.quickGroup': 'Quick selection',
  'editor.all': 'All',
  'editor.none': 'None',
  'editor.invert': 'Invert',
  'editor.eyebrow': 'Result',
  'editor.resultTitle': 'Final PDF',
  'editor.resultExtractDesc':
    'Only the marked pages will make up the new document.',
  'editor.resultRemoveDesc':
    'Marked pages will be removed. The rest stays as it is.',
  'editor.emptyExtractTitle': 'No pages selected yet',
  'editor.emptyExtractText': 'Tap a thumbnail or type the page numbers.',
  'editor.emptyRemoveTitle': 'The PDF would be empty',
  'editor.emptyRemoveText':
    'Leave at least one page unmarked so you can download.',
  'editor.stripLabel': 'Final PDF thumbnails',
  'editor.resultPageTitle': 'Result page {index} · original {page}',
  'editor.statsSelected': 'Selected',
  'editor.statsRemoved': 'Removed',
  'editor.statsKept': 'Kept',
  'editor.statsFinal': 'Final PDF',
  'editor.noticeNoRemoval':
    "You haven't marked any pages yet: the final PDF will be identical to the original.",
  'editor.download': 'Download PDF',
  'editor.downloading': 'Generating…',
  'editor.preview': 'Preview',
  'editor.preparing': 'Preparing…',
  'editor.privacyNote':
    'Generated on your device. Nothing is uploaded or stored on any server.',
  'editor.pageLabel': 'Page {page}',
  'editor.stateKeep': 'Keep',
  'editor.stateRemove': 'Remove',

  'preview.dialogLabel': 'Final PDF preview',
  'preview.title': 'Final PDF preview',
  'preview.download': 'Download',
  'preview.close': 'Close preview',
  'preview.canvasLabel': 'Final PDF page {page}',
  'preview.errorTitle': "Couldn't open the preview",
  'preview.loading': 'Preparing page…',
  'preview.renderError': "Couldn't display this page.",
  'preview.previous': 'Previous',
  'preview.next': 'Next',
  'preview.page': 'Page',
  'preview.ofTotal': 'of {total}',

  'error.notPdf': 'Only PDF files are supported. Choose a .pdf document.',
  'error.empty': 'The file is empty or is not a valid PDF.',
  'error.invalidHeader': "The file doesn't look like a valid PDF. Try another one.",
  'error.noPages': 'The PDF contains no pages.',
  'error.pdf.password':
    'This PDF is password-protected. Remove the protection and try again.',
  'error.pdf.invalid': "The file doesn't look like a valid PDF or is damaged.",
  'error.pdf.memory': 'The PDF is too large to process on this device.',
  'error.pdf.generic': "Couldn't process this PDF. Try another file.",
  'error.parse.invalidToken':
    'I don\'t understand "{token}". Use numbers or ranges: 1, 3, 5-8.',
  'error.parse.minPage': 'Pages start at 1.',
  'error.parse.outOfRange.one':
    "Page {page} doesn't exist: this PDF has {total} page.",
  'error.parse.outOfRange.other':
    "Page {page} doesn't exist: this PDF has {total} pages.",
};

export const messages: Record<Lang, Record<MessageKey, string>> = { es, en };

export function pdfErrorKey(code: PdfError): MessageKey {
  switch (code) {
    case 'password':
      return 'error.pdf.password';
    case 'invalid':
      return 'error.pdf.invalid';
    case 'memory':
      return 'error.pdf.memory';
    default:
      return 'error.pdf.generic';
  }
}
