# Tasks

## 1. Specification inventory and consistency

- [ ] 1.1 Confirm that the seven specifications declared in the proposal exist
  (`document-intake`, `page-selection`, `pdf-output`, `result-preview`,
  `local-privacy`, `static-hosting`, `interface-guidelines`) and that
  `openspec validate documentar-comportamiento-actual` completes without errors
- [ ] 1.2 Run `openspec validate documentar-comportamiento-actual --strict` and
  fix any requirement without a scenario, without `WHEN`/`THEN`, or with a
  description longer than 500 characters
- [ ] 1.3 Check that each capability uses kebab-case and that all specification
  content is in English, with normative terms such as `SHALL`/`MUST` retained;
  verify with a search in
  `openspec/changes/documentar-comportamiento-actual/specs/`

## 2. Intake and selection verification

- [ ] 2.1 Compare `document-intake` with `src/App.tsx` and
  `src/components/Dropzone.tsx`: drag-and-drop and picker upload, rejection of
  non-PDF files, empty files, `%PDF-` signature, zero pages, encrypted PDFs,
  and document replacement/closure; record any discrepancy and correct the
  specification or open a change
- [ ] 2.2 Verify the `page-selection` scenarios in the interface with a
  ten-page PDF: `1, 3, 5`, `5-8`, `1 to 3`, `8-6`, `1; 2, 4`, `abc`, `0`,
  `3-`, “All,” “None,” and “Invert”; confirm that the previous selection is
  preserved when input is invalid
- [ ] 2.3 Verify text-to-thumbnail synchronization: selecting page 10 in the
  grid must show `1-2, 4, 10` when the previous selection was `1, 2, 4`, and
  must clear the field error
- [ ] 2.4 Run `npm run typecheck` and confirm that the project compiles without
  errors after the documentation changes

## 3. Output and preview verification

- [ ] 3.1 Generate a temporary ten-page PDF and confirm that extracting
  `1, 3, 5` produces a three-page PDF containing original pages 1, 3, and 5 in
  that order
- [ ] 3.2 Confirm that removing `2, 4, 5` produces seven pages containing
  original pages 1, 3, 6, 7, 8, 9, and 10; also confirm that removing no
  selected pages produces a ten-page PDF and that selecting all pages disables
  export
- [ ] 3.3 Verify file names:
  `demo-10-paginas-paginas-1_5_7.pdf`,
  `demo-10-paginas-sin-3-paginas.pdf`, the label-longer-than-48-characters
  case, and an empty base name
- [ ] 3.4 Open the final PDF preview and check the name, page count, button and
  arrow-key navigation, first- and last-page boundaries, closing with
  `Escape`, focus trapping, and focus returning to the trigger button
- [ ] 3.5 Review the interface at 390 pixels wide: one column, a two-thumbnail
  grid per row, no horizontal scrolling, and a usable preview
- [ ] 3.6 Delete the temporary PDFs and files created for these checks and
  confirm that none remain in the repository

## 4. Privacy, hosting, and interface verification

- [ ] 4.1 Inspect network requests during upload, extraction, preview, and
  download: only application-origin resources should appear; confirm that
  `localStorage`, `sessionStorage`, cookies, and IndexedDB are empty
- [ ] 4.2 Run `npm run build` and `npm run preview`; confirm that the PDF.js
  worker is served from the site and that `netlify.toml` specifies
  `npm run build`, `dist`, and Node 22
- [ ] 4.3 Run an accessibility audit against the production build and confirm
  there are no contrast, focus, or semantics issues on the landing page, in the
  editor, or in the preview
- [ ] 4.4 Confirm that all visible text and error messages match the active
  language; verify Spanish by default (`lang=es`) and English via `?lang=en`,
  including updates to document metadata

## 5. SDD method documentation

- [ ] 5.1 Add a “Specification-Driven Development” section to `README.md`
  explaining SDD + OpenSpec, the propose → apply → archive workflow, and where
  `openspec/specs/` and `openspec/changes/` are located
- [ ] 5.2 Verify that the documented commands (`openspec list --specs`,
  `npm run build`, `npm run typecheck`) work as written
- [ ] 5.3 Check that the README and specifications do not contradict each
  other on privacy, modes, selection formats, or deployment; correct whichever
  source is out of date

## Workflow follow-up

- Archive the change with `openspec archive documentar-comportamiento-actual`
  after completing the tasks and review.
- Confirm that `openspec/specs/` contains all seven capabilities and that
  `openspec list --specs` displays them.
