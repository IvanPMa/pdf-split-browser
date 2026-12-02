# Spec Delta

## Purpose

Provide a visual representation of the document and result, and allow users to
open the actual final PDF in a navigable viewer before downloading it.

## ADDED Requirements

### Requirement: Document Thumbnail Grid

The system SHALL display one thumbnail for each page in the original document,
identified by its page number and with a clear selected or unselected state.

#### Scenario: Multi-page document

- **WHEN** a ten-page PDF is opened
- **THEN** the grid displays ten thumbnails numbered from 1 to 10

#### Scenario: Selected page

- **WHEN** the user selects a page in Extract mode
- **THEN** its thumbnail displays the “Keep” state and a selection indicator

#### Scenario: Page selected for removal

- **WHEN** the user selects a page in Remove mode
- **THEN** its thumbnail displays the “Remove” state and a removal indicator

### Requirement: Lazy Thumbnail Loading

The system SHALL generate thumbnails on demand and SHALL reuse thumbnails
already generated for the same document without blocking the interface.

#### Scenario: Scroll through a long document

- **WHEN** the user scrolls through a long PDF
- **THEN** visible thumbnails are generated while off-screen thumbnails remain
  as loading placeholders

#### Scenario: Thumbnail already generated

- **WHEN** a page appears again in the grid or result summary
- **THEN** the system reuses the generated image rather than generating it
  again

### Requirement: Visual Summary of the Final PDF

The system SHALL display a strip containing the first pages of the result and
the total page count, indicating their correspondence to the original document.

#### Scenario: Three-page result

- **WHEN** the final PDF contains three pages
- **THEN** the summary displays three thumbnails numbered 1 to 3 and indicates
  the page total

#### Scenario: Result with many pages

- **WHEN** the final PDF contains more than 60 pages
- **THEN** the summary displays the first 60 and a counter for the remaining
  pages

### Requirement: Preview of the Actual Final PDF

The system SHALL open the generated final PDF, not an approximate
reconstruction, in a dialog and SHALL display its file name and total page count.

#### Scenario: Open the preview

- **WHEN** the user selects “Preview” with a valid result
- **THEN** a dialog opens with the first page of the PDF that will be
  downloaded and the file name

#### Scenario: Navigate between pages

- **WHEN** the user selects “Next,” “Previous,” or the keyboard arrow keys
- **THEN** the viewer displays the corresponding page and updates the “Page X
  of Y” indicator

#### Scenario: Navigation boundaries

- **WHEN** the user is on the first or last page
- **THEN** the button that would move beyond the document is disabled

### Requirement: Preview Controls and Closure

The system SHALL allow the preview to be closed with the close button,
`Escape`, or a click outside the dialog, and SHALL offer a download from within
the viewer.

#### Scenario: Close with Escape

- **WHEN** the preview is open and the user presses `Escape`
- **THEN** the dialog closes and returns to the editor

#### Scenario: Download from the viewer

- **WHEN** the user selects “Download” in the preview
- **THEN** the same PDF being viewed is downloaded

### Requirement: Preview Accessibility and Focus

The system SHALL behave as a modal dialog: it SHALL block background scrolling,
keep focus inside the dialog, and return focus to the control that opened it
when closed.

#### Scenario: Open with the keyboard

- **WHEN** the user opens the preview using the keyboard
- **THEN** focus moves to the close button and the rest of the page becomes
  inert

#### Scenario: Close and return focus

- **WHEN** the user closes the preview
- **THEN** focus returns to the editor's “Preview” button

### Requirement: Viewer Adaptation and Errors

The system SHALL fit the page to the available space without cropping it and
SHALL display understandable loading and error states.

#### Scenario: Narrow window

- **WHEN** the preview is opened on a small screen
- **THEN** the page is scaled to fit completely and the controls remain usable

#### Scenario: Error displaying a page

- **WHEN** a page of the final PDF cannot be rendered
- **THEN** the viewer displays an error message without closing the dialog
