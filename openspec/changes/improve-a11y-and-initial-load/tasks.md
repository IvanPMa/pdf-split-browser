# Tasks

## 1. Align OpenSpec language and baseline assertions

- [ ] 1.1 Change `openspec/config.yaml` to require English artifacts and verify
  the configured context no longer directs future OpenSpec work to Spanish
- [ ] 1.2 Update the active `documentar-comportamiento-actual` proposal and
  design to describe the existing Spanish/English interface, and update its
  task checks for bilingual behavior without changing task completion state;
  verify the affected statements with a targeted search
- [ ] 1.3 Update the active change's language-specific verification steps to
  check both locales, including the default Spanish language and URL-selected
  English; verify the change with
  `openspec validate documentar-comportamiento-actual --strict`

## 2. Isolate and test the preview dialog

- [ ] 2.1 Render `PreviewModal` in a dedicated portal host outside `#root`;
  make the app root inert while it is open and restore its previous inert and
  scroll state on close/unmount; verify background controls cannot receive
  focus while the dialog is open
- [ ] 2.2 Add focused `PreviewModal` tests for initial focus, focus cycling,
  Escape closure, focus restoration, background inertness, and cleanup; verify
  the tests pass without relying on JSDOM layout measurements

## 3. Defer PDF processing and cover upload interactions

- [ ] 3.1 Dynamically load the editor after a valid document is accepted,
  import PDF.js only when opening a document, and load `pdf-lib` only when
  generating output; verify existing extraction, removal, and preview flows
  still work
- [ ] 3.2 Add `App` tests for non-PDF, empty, invalid-header, zero-page, valid,
  and failed PDF loads, including preservation and cleanup of an already-open
  document; verify the upload behavior through the rendered interface
- [ ] 3.3 Add `Dropzone` tests for picker activation, Enter/Space activation,
  drag/drop, and disabled interaction while loading; verify the selected file
  is forwarded once and the file input can be reused
- [ ] 3.4 Run `npm run build` and verify no production entry JavaScript chunk
  exceeds 500 kB or triggers Vite's chunk-size warning, while the PDF.js worker
  is still emitted and loaded from the application origin

## 4. Integration verification

- [ ] 4.1 Run `npm test` and `npm run typecheck`; confirm all existing and new
  tests pass
- [ ] 4.2 Run `openspec validate improve-a11y-and-initial-load --strict` and
  confirm the change is valid with its specs artifact intentionally skipped

## Workflow follow-up

- Archive this change after its implementation tasks and review are complete.
- Keep `documentar-comportamiento-actual` open; its manual verification tasks
  must be completed separately before that change is archived.
