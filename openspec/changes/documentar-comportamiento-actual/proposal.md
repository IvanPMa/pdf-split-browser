# Proposal

## Why

The application already works, but its requirements and observable behavior are
not documented as specifications. Without a baseline, future changes may
silently break local privacy, page selection, generated output, or free
deployment. OpenSpec needs to describe the current state before new features
can be planned.

## What Changes

- Document the original requirements as specifications: React with TypeScript,
  100% local processing, PDF loading, page counting, extraction, removal,
  preview, a bilingual Spanish/English interface, and free static deployment.
- Describe the behavior already implemented: validation, accepted page
  selection formats, the semantics of each mode, file names, empty states,
  errors, and preview navigation.
- Adopt **SDD + OpenSpec** as the working method: each behavior starts as a
  verifiable specification, is planned in a change, and is implemented and
  archived to update `openspec/specs/` only afterward.
- Establish consistent specification conventions: kebab-case capability
  names, English content, and the normative terms `SHALL`/`MUST`.
- Do not change the application code or behavior. This change only creates
  specification documentation and verification tasks.

## Capabilities

### New Capabilities

- `document-intake`: upload by drag and drop or file picker, file validation,
  page-count detection, and document lifecycle management.
- `page-selection`: interpretation of page lists and ranges, live validation,
  quick actions, and synchronization between text, thumbnails, and results.
- `pdf-output`: extract and remove semantics, final PDF generation, page
  preservation, download names, and error handling.
- `result-preview`: lazy document thumbnails, a visual result summary, and
  navigable preview of the actual final PDF.
- `local-privacy`: exclusively browser-based processing, with no uploads,
  persistence, or network requests for documents.
- `static-hosting`: a free public static application with no backend, database,
  or server functions, deployable to Netlify.
- `interface-guidelines`: a bilingual Spanish/English, responsive,
  keyboard-accessible interface with clearly announced states and messages.

### Modified Capabilities

- None. There are no existing capabilities in `openspec/specs/`.

## Impact

- Documentation: seven specifications will be added to `openspec/specs/` when
  this change is archived.
- Code and dependencies: unchanged.
- Runtime system: no behavior, performance, or compatibility changes.
- Verification: tasks check that each scenario describes the application's
  actual current behavior.
