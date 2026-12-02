# Proposal

## Why

La aplicación ya funciona, pero sus requisitos y su comportamiento observable no
están documentados como especificaciones. Sin una línea base, cualquier cambio
futuro puede romper sin aviso la privacidad local, la selección de páginas, el
resultado generado o el despliegue gratuito. OpenSpec necesita describir el
estado actual antes de planificar funciones nuevas.

## What Changes

- Se documentan como especificaciones los requisitos originales: React con
  TypeScript, procesamiento 100 % local, carga de PDF, recuento de páginas,
  extracción, eliminación, vista previa, interfaz en español y despliegue
  estático gratuito.
- Se describe el comportamiento observable ya implementado: validaciones,
  formatos de selección aceptados, semántica de cada modo, nombres de archivo,
  estados vacíos, errores y navegación de la vista previa.
- Se adopta **SDD + OpenSpec** como método de trabajo: cada comportamiento
  nace como especificación verificable, se planifica en un cambio y solo después
  se implementa y se archiva para actualizar `openspec/specs/`.
- Se fijan convenciones homogéneas para las especificaciones: nombres de
  capacidad en kebab-case, contenido en español y palabras normativas
  `SHALL`/`MUST` en inglés.
- No cambia el código ni el comportamiento de la aplicación. Este cambio solo
  crea la documentación de especificaciones y sus tareas de verificación.

## Capabilities

### New Capabilities

- `document-intake`: carga por arrastre o selector, validación del archivo,
  detección del número de páginas y gestión del ciclo de vida del documento.
- `page-selection`: interpretación de listas y rangos de páginas, validación en
  vivo, acciones rápidas y sincronización entre texto, miniaturas y resultado.
- `pdf-output`: semántica de extraer y quitar, construcción del PDF final,
  conservación de páginas, nombre de descarga y gestión de errores.
- `result-preview`: miniaturas perezosas del documento, resumen visual del
  resultado y vista previa navegable del PDF final real.
- `local-privacy`: procesamiento exclusivamente en el navegador, ausencia de
  subidas, de persistencia y de peticiones de red para los documentos.
- `static-hosting`: aplicación estática, gratuita y pública, sin backend, base
  de datos ni funciones de servidor, desplegable en Netlify.
- `interface-guidelines`: interfaz en español, responsive, accesible por teclado
  y con estados y mensajes anunciados de forma comprensible.

### Modified Capabilities

- Ninguna. No existen capacidades previas en `openspec/specs/`.

## Impact

- Documentación: se crean siete especificaciones en `openspec/specs/` al
  archivar el cambio.
- Código y dependencias: sin cambios.
- Sistema en ejecución: sin cambios de comportamiento, rendimiento ni
  compatibilidad.
- Verificación: las tareas comprueban que cada escenario describa el
  comportamiento real de la aplicación actual.
