# Design

## Context

The application is a static React SPA. `App` owns PDF intake, `Editor` owns the
selection and output workflow, and PDF processing is split between `pdf-lib`
and the `pdfjs-dist` adapter. The preview is currently rendered inside the
application root, so the existing `aria-modal` and focus handling do not make
the rest of the page inert. See `proposal.md` for the motivation.

The active baseline change already describes bilingual interface behavior and
requires the preview to isolate background content. There are no archived
capability specs yet, so this change makes no new spec delta and uses
`skip_specs: true`.

## Goals / Non-Goals

**Goals:**

- Keep all existing PDF, selection, and preview behavior while deferring
  expensive processing code until the user starts working with a document.
- Make the preview's modal boundary work for keyboard users and assistive
  technologies, including reliable state restoration after close.
- Make upload and preview behavior independently testable.
- Keep the OpenSpec language policy and active planning documents consistent
  with the bilingual application and English artifact preference.

**Non-Goals:**

- Change PDF selection semantics, supported file types, or output contents.
- Add a new runtime dependency, backend, or persistent browser storage.
- Introduce new user-facing capabilities or a new accessibility contract.
- Split unrelated application components or redesign the interface.

## Decisions

### 1. Treat the preview as a portal-based modal

Render the preview into a dedicated DOM host outside `#root`. While it is open,
mark the application root `inert` and preserve/restore its previous inert
state. Keep the existing scroll lock, initial focus, focus cycling, Escape
handling, and focus restoration; make the focusable-element selection
independent of layout properties that are unavailable in JSDOM.

**Why:** a portal allows the modal to remain interactive while the application
background is actually removed from keyboard navigation and the accessibility
tree. Restoring the previous value avoids leaving the application disabled
after close or when another state already set `inert`.

**Alternative considered:** rely on `aria-modal` and scroll locking alone.
Those communicate modal intent but do not prevent keyboard interaction with
background controls.

### 2. Defer PDF processing imports at workflow boundaries

Load `Editor` only after a document is accepted. Dynamically import the PDF.js
adapter when opening a PDF, and load `pdf-lib` inside the PDF-building
operation. Keep PDF.js worker resolution bundled with the application.

**Why:** the landing page does not need to parse, render, or create PDFs. This
keeps those libraries out of the initial entry chunk without changing the
local-processing architecture.

**Alternative considered:** raise Vite's chunk-size warning limit or suppress
the warning. That would hide the measured issue rather than reduce startup
cost.

**Acceptance target:** production output has no JavaScript entry chunk over
500 kB minified, and PDF worker resources remain same-origin.

### 3. Test behavior at component boundaries

Add focused tests for file validation and document lifecycle in `App`, picker,
keyboard, and drag/drop behavior in `Dropzone`, and preview focus, background
inertness, navigation, and cleanup in `PreviewModal`. Mock only browser/PDF
boundaries that JSDOM cannot provide; keep selection and localization tests
unchanged.

**Why:** existing pure-function tests do not cover the user-facing upload and
dialog flows where the audit found gaps.

**Alternative considered:** add end-to-end browser tooling. That is
unnecessary for these bounded component interactions and would add maintenance
and dependencies.

### 4. Align OpenSpec language and assertions

Set the project OpenSpec context to English and revise the active baseline
artifacts so they describe the bilingual UI and match its behavior. Keep the
existing change name and capability IDs; do not archive or mark its manual
verification tasks complete as part of this change.

**Why:** the language mismatch otherwise regenerates contradictory artifacts,
and changing the current change's intent or task status would obscure its
history.

## Risks / Trade-offs

- **Lazy loading adds latency to the first PDF action** → Show the existing
  loading state and keep imports cached by the module loader after first use.
- **Portal or inert cleanup leaves the page disabled** → Save prior inert and
  overflow values and restore them in effect cleanup; cover open/close and
  unmount in tests.
- **Chunk splitting creates more network requests** → Keep all chunks on the
  same origin and verify production output; the first-use cost remains bounded
  to the PDF workflow.
- **JSDOM does not implement PDF rendering or full layout** → Mock PDF.js
  rendering and assert observable dialog state, focus, and navigation rather
  than canvas pixels.

## Migration Plan

No data migration or dependency installation is required. Build and tests
validate the changes before deployment. Rollback consists of reverting the
code and OpenSpec configuration/documentation changes; no user data or stored
state is affected.
