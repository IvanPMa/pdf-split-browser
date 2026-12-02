# PDF Split · local

A PDF splitter that runs **entirely in your browser**. Extract or remove pages
from a document and download the result without the file ever being uploaded to
a server.

![Stack](https://img.shields.io/badge/React-19-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6) ![Vite](https://img.shields.io/badge/Vite-7-646cff)

## Features

- Add a PDF by dragging and dropping it or by using the file picker.
- Automatically detect the page count and show page thumbnails.
- **Extract** pages: keep only the selected pages.
- **Remove** pages: delete the selected pages and keep the rest.
- Select pages by number or range: `1`, `1, 3, 5`, `5-8`, `1 a 3`, `1 to 3`,
  `2; 7-9`.
- Quick actions to select all, select none, or invert the selection.
- Preview the **actual generated PDF**, with page-by-page navigation.
- Download the result with a descriptive file name.
- Switch the interface between Spanish and English with the ES/EN control. The
  choice is kept in the URL (`?lang=en`) and in memory, not in storage.
- Responsive, accessible interface with no external network dependencies.

## Privacy: where are the PDFs stored?

- **Nowhere on a server.** There is no backend and no request that processes the
  document.
- The PDF is read with the browser's `File` API and kept **in memory** while the
  tab is open.
- No `localStorage`, `sessionStorage`, cookies, or IndexedDB are used.
- Closing the document or reloading the page leaves no copy inside the app.
- The download is created from a local `Blob`; the browser saves it wherever
  you choose (usually the Downloads folder).

> The only network traffic is for the app's own static files: HTML, CSS,
> JavaScript, and the bundled PDF.js worker.

## Free deployment on Netlify

The app is 100% static, so it works on Netlify's free plan (or Cloudflare Pages,
GitHub Pages, Vercel, etc.) with no backend, database, or serverless functions.

1. Build the project:

   ```bash
   npm run build
   ```

2. Quick option: drag the `dist/` folder to
   [app.netlify.com/drop](https://app.netlify.com/drop).

3. Repository option: connect the repository on Netlify. The included
   `netlify.toml` already defines:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node 22
   - Security headers and caching for hashed assets

4. Netlify serves the app over HTTPS and assigns it a URL. You can add a custom
   domain if you want.

**What the free plan uses:** only the download of the app's static files (about
2.3 MB uncompressed; the browser receives them compressed and hashed assets stay
in cache). Users' PDFs never pass through Netlify, so they consume no hosting
bandwidth or storage. For reference, Netlify's free plan typically includes
around 100 GB of traffic per month, enough for tens of thousands of visits;
check the current limits before launching.

**Note:** although Netlify never receives the PDFs, like any hosting provider it
logs technical visit metadata (IP address, user agent, etc.). If you add
analytics or cookies, you must reflect that in a privacy policy.

## Development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

To build and preview the production version:

```bash
npm run build
npm run preview
```

Run the unit tests separately:

```bash
npm test
```

Run the TypeScript check separately:

```bash
npm run typecheck
```

The output goes to `dist/` and can be published on any static host.

## How to use

1. Add a PDF.
2. Choose **Extract** or **Remove**.
3. Select pages in the grid or type them into the page field
   (for example `1, 3, 5-8`). The selection is applied as you type.
4. Review the result thumbnails or press **Preview** to open the complete final
   PDF.
5. Press **Download PDF**.

## Project structure

```
src/
  App.tsx                     document loading and lifecycle
  App.test.tsx                document intake and lifecycle tests
  main.tsx                    React entry point
  types.ts                    shared document types
  vite-env.d.ts               Vite client types
  components/
    Editor.tsx                  selection, result, and actions
    Editor.test.tsx             editor interaction tests
    Dropzone.tsx                drag-and-drop and file picker
    Dropzone.test.tsx           upload interaction tests
    PageGrid.tsx                selectable page grid
    PageThumb.tsx               lazy thumbnail with cache
    PreviewModal.tsx            final PDF viewer
    PreviewModal.test.tsx       dialog accessibility and navigation tests
    icons.tsx                   inline SVG icons
  lib/
    pageSpec.ts                 parsing and formatting for "1, 3, 5-8"
    pageSpec.test.ts            page range parsing tests
    pdf.ts                      PDF building, download, and errors
    pdf.test.ts                 PDF generation tests
    pdfjs.ts                    PDF.js, thumbnails, and rendering
  i18n/
    types.ts                    supported language codes
    messages.ts                 bundled Spanish and English strings
    messages.test.ts            translation message tests
    context.ts                  language context and shared types
    LanguageProvider.tsx        active language, document metadata, and pluralization
    LanguageProvider.test.tsx   language provider tests
    useLanguage.ts              hook used by the interface components
  test/
    setup.ts                    shared Vitest setup
  styles/
    main.scss                   stylesheet entry point
    _tokens.scss                design tokens and CSS custom properties
    _mixins.scss                breakpoints, focus ring, truncation helpers
    _base.scss                  reset, typography, and app shell
    _layout.scss                header, privacy pill, footer, and alerts
    _landing.scss               hero, dropzone, and feature cards
    _editor.scss                file bar and workspace panels
    _selection.scss             page field, mode switch, and page grid
    _result.scss                result panel, stats, and notices
    _buttons.scss               buttons, icon buttons, and spinners
    _modal.scss                 final PDF preview dialog
    _animations.scss            keyframes
    _responsive.scss             breakpoint overrides
```

## Technical details

- [`pdf-lib`](https://pdf-lib.js.org/) copies the original pages without
  recompressing them, preserving content and quality.
- [`pdf.js`](https://mozilla.github.io/pdf.js/) renders thumbnails and the
  preview of the PDF that will be downloaded.
- The editor and PDF.js are loaded when a PDF is opened, and `pdf-lib` is
  loaded only when generating the output, keeping the initial bundle smaller.
- Thumbnails are generated on demand with `IntersectionObserver` and cached in
  memory.
- The final PDF is built when you preview or download it and is reused while the
  selection does not change.
- Styles use SCSS with one entry point, partials by responsibility, CSS custom
  properties for runtime tokens, and Sass variables/mixins for breakpoints and
  repeated helpers. No `@import` or deep selector nesting is used.
- Spanish and English strings are bundled at build time. The language switch
  never calls a translation API at runtime, so the app still works offline and
  no text leaves the browser.

## Limitations

- Password-protected PDFs cannot be processed; remove the protection first.
- Pages keep their original order. This version does not reorder or rotate
  pages.
- A very large scanned PDF may take a while to generate thumbnails, since all
  the work happens on your device.
