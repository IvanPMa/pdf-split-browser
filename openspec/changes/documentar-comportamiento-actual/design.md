# Design

## Context

La aplicación existe y funciona con React 19, TypeScript y Vite. El PDF se
procesa en el navegador con `pdf-lib` para construir la salida y `pdf.js` para
miniaturas y vista previa. La publicación prevista es un sitio estático en
Netlify. No había ninguna especificación en `openspec/specs/`, así que este
cambio documenta el estado actual como línea base SDD. La motivación está en
`proposal.md`.

## Goals / Non-Goals

**Goals:**

- Crear una línea base de siete capacidades que describa el comportamiento
  observable y verificable de la aplicación actual.
- Mantener una correspondencia explícita entre cada capacidad y las partes del
  código que la implementan.
- Dejar definido el flujo SDD + OpenSpec para que los próximos cambios nazcan
  como propuestas y actualicen las especificaciones al archivarse.
- Asegurar que las especificaciones no introducen funciones que aún no existen.

**Non-Goals:**

- Cambiar el código, el diseño visual o el comportamiento de la aplicación.
- Añadir funciones nuevas como PWA, reordenación de páginas, persistencia en
  IndexedDB o internacionalización.
- Crear una suite de pruebas automatizadas; la verificación de este cambio es
  documental y manual.
- Documentar detalles internos que puedan cambiar sin afectar al contrato
  observable.

## Decisions

### 1. Siete capacidades por flujo observable

Se divide el sistema en `document-intake`, `page-selection`, `pdf-output`,
`result-preview`, `local-privacy`, `static-hosting` e `interface-guidelines`.

**Por qué:** cada capacidad agrupa requisitos que cambian por motivos distintos
y puede evolucionar sin arrastrar a las demás. `local-privacy` y
`static-hosting` se separan porque una cosa es qué ocurre con los datos y otra
cómo se publica y financia el sitio.

**Alternativas descartadas:** una única especificación monolítica (difícil de
revisar y de mantener) y una especificación por componente React (demasiado
ligada a la implementación y no al comportamiento).

### 2. Documentar el comportamiento existente, no el deseado

Cada requisito se contrastó con el código y con las pruebas manuales realizadas.
Cuando el código y el README discrepaban, prevaleció el comportamiento
observable. Las funciones no implementadas se excluyeron en lugar de
especificarse como pendientes.

**Por qué:** una línea base solo sirve si es cierta. SDD exige que las
especificaciones describan el sistema real para que los cambios posteriores
puedan medirse contra ellas.

### 3. Especificaciones como contratos de comportamiento

Los requisitos usan `SHALL`/`MUST`, y cada uno incluye escenarios `WHEN`/`THEN`
comprobables. Se evitan nombres de funciones, clases y librerías dentro de las
especificaciones; esos detalles viven en este diseño.

**Por qué:** permite cambiar la implementación sin reescribir el contrato y
facilita convertir cada escenario en una prueba futura.

### 4. Correspondencia entre capacidades y código

| Capacidad | Implementación principal |
|---|---|
| `document-intake` | `src/App.tsx`, `src/components/Dropzone.tsx`, `src/lib/pdfjs.ts` |
| `page-selection` | `src/lib/pageSpec.ts`, `src/components/Editor.tsx`, `src/components/PageGrid.tsx` |
| `pdf-output` | `src/lib/pdf.ts`, `src/components/Editor.tsx` |
| `result-preview` | `src/components/PageThumb.tsx`, `src/components/PreviewModal.tsx`, `src/lib/pdfjs.ts` |
| `local-privacy` | `src/App.tsx`, `src/lib/pdf.ts`, `src/lib/pdfjs.ts` |
| `static-hosting` | `vite.config.ts`, `netlify.toml`, `public/robots.txt` |
| `interface-guidelines` | `src/index.css`, `src/components/*`, `index.html` |

**Por qué:** facilita localizar el impacto de un futuro cambio y mantiene el
diseño conectado con el código sin meter detalles de implementación en las
especificaciones.

### 5. Flujo SDD + OpenSpec

El ciclo acordado es: explorar o proponer (`openspec-propose`), implementar
(`openspec-apply-change`), verificar y archivar (`openspec-archive-change`). Al
archivar, las especificaciones delta se incorporan a `openspec/specs/` y el
cambio pasa a `openspec/changes/archive/`.

**Por qué:** OpenSpec ya está inicializado y genera las skills necesarias. Un
solo flujo evita documentación paralela y mantiene el historial de decisiones.

**Regla de trabajo:** ningún cambio de comportamiento se implementa sin un
cambio de OpenSpec asociado; los cambios puramente internos que no alteren el
contrato pueden usar `skip_specs: true`.

### 6. Privacidad basada en memoria y descarga local

No se persiste nada. El documento vive en memoria, la descarga se crea con un
`Blob` local y las URL temporales se revocan. No se añaden analítica, cookies ni
almacenamiento del navegador.

**Por qué:** es el requisito central del producto y la opción más segura para
una herramienta pública. IndexedDB se descartó porque añade persistencia,
consentimiento y riesgo en equipos compartidos sin mejorar el flujo actual.

## Risks / Trade-offs

- **Deriva entre especificaciones y código** → Todo cambio de comportamiento
  debe pasar por OpenSpec; las tareas de verificación incluyen contrastar los
  escenarios con la aplicación.
- **Documentar un fallo como si fuera correcto** → Los escenarios se limitan a
  lo observado y probado; si aparece una discrepancia, se corrige el código o se
  abre un cambio, no se maquilla la especificación.
- **Solapamiento entre privacidad, hosting e interfaz** → Cada capacidad tiene
  un límite claro: datos y red en `local-privacy`, publicación y costes en
  `static-hosting`, accesibilidad y idioma en `interface-guidelines`.
- **Especificaciones demasiado detalladas y frágiles** → Se describen entradas,
  salidas y mensajes observables, no estructuras internas ni nombres de
  funciones.
- **Sin pruebas automatizadas en este cambio** → Las tareas incluyen una
  verificación manual guiada; una propuesta futura puede convertir escenarios en
  pruebas.

## Migration Plan

1. Revisar y validar los artefactos del cambio con `openspec validate`.
2. Archivar el cambio para copiar las siete capacidades a `openspec/specs/`.
3. A partir de ahí, usar `openspec list --specs` como inventario y abrir un
   cambio nuevo para cualquier modificación de comportamiento.
4. No hay migración de datos ni despliegue asociado: la aplicación no cambia.

## Open Questions

Ninguna. Las dudas de alcance se resolvieron a favor de documentar únicamente lo
que la aplicación ya hace.
