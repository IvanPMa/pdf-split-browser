# PDF Split · local

Divisor de PDF que funciona **por completo en el navegador**. Puedes extraer o
quitar páginas de un documento y descargar el resultado sin que el archivo se
suba a ningún servidor.

![Stack](https://img.shields.io/badge/React-19-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6) ![Vite](https://img.shields.io/badge/Vite-7-646cff)

## Funciones

- Añadir un PDF arrastrándolo o desde el selector de archivos.
- Detectar automáticamente el número de páginas y mostrar miniaturas.
- **Extraer** páginas: conserva solo las páginas marcadas.
- **Quitar** páginas: elimina las páginas marcadas y mantiene el resto.
- Selección por número y por rangos: `1`, `1, 3, 5`, `5-8`, `1 a 3`, `2; 7-9`.
- Atajos para seleccionar todas, ninguna o invertir la selección.
- Vista previa del **PDF final generado**, con navegación página a página.
- Descarga del resultado con un nombre descriptivo.
- Interfaz responsive, accesible y sin dependencias externas de red.

## Privacidad: ¿dónde se guardan los PDFs?

- **En ningún servidor.** No hay backend ni peticiones para procesar el documento.
- El PDF se lee con la API `File` del navegador y se mantiene **en memoria RAM**
  mientras la pestaña está abierta.
- No se usa `localStorage`, `sessionStorage`, cookies ni IndexedDB.
- Al cerrar el documento o recargar la página, no queda ninguna copia en la app.
- La descarga se crea con un `Blob` local; el navegador la guarda donde tú elijas
  (normalmente la carpeta de Descargas).

> El único tráfico de red es el de los archivos estáticos de la propia aplicación
> (HTML, CSS, JS y el worker de PDF.js).

### ¿Y `localStorage`?

No es una buena opción para este caso:

- Solo admite texto y suele limitarse a unos 5-10 MB por origen.
- Es síncrono y puede bloquear la interfaz.
- Persiste en el dispositivo, lo que en un ordenador compartido deja los
  documentos accesibles para la siguiente persona.
- No sirve para compartir archivos entre dispositivos.

Si en el futuro se quisiera recordar documentos entre visitas, la opción técnica
sería **IndexedDB** (mayor capacidad y asíncrono), siempre con consentimiento
explícito y un botón para borrar los datos. Para una herramienta pública y
privada, lo más seguro es **no persistir nada**, como hace esta versión.

## Despliegue gratuito en Netlify

La app es 100 % estática, así que funciona en el plan gratuito de Netlify (o en
Cloudflare Pages, GitHub Pages, Vercel, etc.) sin backend, base de datos ni
funciones serverless.

1. Compila el proyecto:

   ```bash
   npm run build
   ```

2. Opción rápida: arrastra la carpeta `dist/` a
   [app.netlify.com/drop](https://app.netlify.com/drop).

3. Opción con repositorio: conecta el repositorio en Netlify. El archivo
   `netlify.toml` ya define:
   - Comando de build: `npm run build`
   - Carpeta publicada: `dist`
   - Node 22
   - Cabeceras de seguridad y caché para los assets con hash

4. Netlify sirve la app por HTTPS y le asigna una URL. Puedes añadir un dominio
   propio si quieres.

**Qué consume el plan gratuito:** solo la descarga de los archivos estáticos de
la app (unos 2,3 MB sin comprimir; el navegador los recibe comprimidos y los
assets con hash quedan en caché). Los PDFs de las personas no pasan por Netlify,
así que no consumen ancho de banda ni almacenamiento del hosting. Como
referencia, el plan gratuito de Netlify suele incluir del orden de 100 GB de
tráfico al mes, suficiente para decenas de miles de visitas; consulta los
límites vigentes antes de lanzarlo.

**Importante:** aunque Netlify no recibe los PDFs, como cualquier hosting
registra metadatos técnicos de las visitas (IP, user-agent, etc.) en sus logs.
Si añades analítica o cookies, deberás reflejarlo en una política de privacidad.

## Desarrollo

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite (normalmente `http://localhost:5173`).

Para compilar y probar la versión de producción:

```bash
npm run build
npm run preview
```

El resultado queda en `dist/` y se puede publicar en cualquier hosting estático.

## Cómo se usa

1. Añade un PDF.
2. Elige **Extraer** o **Quitar**.
3. Marca páginas en la cuadrícula o escríbelas en el campo
   (por ejemplo `1, 3, 5-8`). La selección se aplica al escribir.
4. Revisa las miniaturas del resultado o pulsa **Vista previa** para abrir el
   PDF final completo.
5. Pulsa **Descargar PDF**.

## Estructura

```
src/
  App.tsx                 carga y ciclo de vida del documento
  components/
    Editor.tsx            selección, resultado y acciones
    PageGrid.tsx          cuadrícula de páginas seleccionables
    PageThumb.tsx         miniatura perezosa con caché
    PreviewModal.tsx      visor del PDF final
    Dropzone.tsx          carga por arrastre o selector
    icons.tsx             iconos SVG inline
  lib/
    pageSpec.ts           parseo y formato de "1, 3, 5-8"
    pdf.ts                construcción del PDF, descarga y errores
    pdfjs.ts              PDF.js, miniaturas y renderizado
  types.ts
```

## Detalles técnicos

- [`pdf-lib`](https://pdf-lib.js.org/) copia las páginas originales sin
  recomprimirlas, por lo que el contenido y la calidad se conservan.
- [`pdf.js`](https://mozilla.github.io/pdf.js/) renderiza las miniaturas y la
  vista previa del PDF que se va a descargar.
- Las miniaturas se generan bajo demanda con `IntersectionObserver` y se
  cachean en memoria.
- El PDF final se construye en el momento de previsualizar o descargar y se
  reutiliza mientras la selección no cambie.

## Limitaciones

- Los PDF protegidos con contraseña no se pueden procesar; hay que quitarles la
  protección antes.
- Las páginas se conservan en su orden original. Esta versión no reordena ni
  rota páginas.
- Un PDF escaneado muy grande puede tardar en generar las miniaturas, ya que
  todo el trabajo se hace en tu dispositivo.
