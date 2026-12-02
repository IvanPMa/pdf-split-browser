# Proposal

## Why

The application has an active bilingual UI and a documented modal accessibility contract, but the OpenSpec language policy and some planning statements are stale, while the preview does not fully isolate background content. The production build also emits an oversized initial JavaScript chunk, and key upload and dialog flows lack component-level tests.

## What Changes

- Align OpenSpec's configured artifact language and the active documentation with the bilingual application, correcting the outdated Spanish-only statements.
- Make the preview behave as a fully modal dialog by isolating background content, keeping focus within the dialog, and restoring prior page state on close.
- Load PDF processing code on demand so no production entry JavaScript chunk exceeds Vite's 500 kB warning threshold; keep PDF workers served from the application origin.
- Add focused component tests for upload validation, dropzone interactions, and preview dialog accessibility and navigation.

No new user-facing capability is intended. The modal work brings the implementation into line with the existing `result-preview` contract in the active documentation change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This change does not add or alter a behavior contract; it aligns implementation and documentation with existing requirements.

## Impact

- OpenSpec configuration and the active `documentar-comportamiento-actual` planning artifacts.
- `App`, `Dropzone`, `Editor`, and `PreviewModal` component loading and interaction boundaries.
- PDF library imports and Vite production output.
- Unit tests for upload flows and modal behavior.
- No new runtime dependencies or public APIs.
