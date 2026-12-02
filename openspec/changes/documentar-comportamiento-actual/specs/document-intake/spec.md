# Spec Delta

## Purpose

Allow a PDF document to be added to the application, validate it, and determine
its page count before working with it, without the file leaving the user's
device.

## ADDED Requirements

### Requirement: PDF Upload

The system SHALL allow a single PDF file to be added by dragging and dropping
it onto the upload area or by using the system file picker.

#### Scenario: Add a PDF by dragging it

- **WHEN** the user drags a valid PDF file onto the upload area
- **THEN** the system opens it, shows reading progress, and moves to the page
  editor

#### Scenario: Add a PDF using the file picker

- **WHEN** the user activates the upload area with the keyboard or mouse and
  chooses a PDF
- **THEN** the system opens the selected file and moves to the page editor

### Requirement: Reject Non-PDF Files

The system SHALL reject any file whose extension or declared type does not
identify it as a PDF, and SHALL display an understandable error message without
opening the editor.

#### Scenario: File with another extension

- **WHEN** the user attempts to upload a file that does not end in `.pdf` and
  does not declare a PDF type
- **THEN** the system displays “Only PDF files are supported. Choose a .pdf
  document.” and remains on the landing page

#### Scenario: Damaged PDF or missing header

- **WHEN** a file has a PDF extension but is empty or does not contain the
  `%PDF-` signature
- **THEN** the system displays an empty-file or invalid-file error and does not
  open the editor

### Requirement: Detect and Display the Page Count

The system SHALL determine the number of pages in the PDF and SHALL display it
alongside the file name and size as soon as the document finishes loading.

#### Scenario: Valid multi-page PDF

- **WHEN** a valid ten-page PDF is loaded
- **THEN** the system displays “10 pages,” the file name, its size, and one
  thumbnail per page

#### Scenario: Single-page PDF

- **WHEN** a valid one-page PDF is loaded
- **THEN** the system displays “1 page”

### Requirement: Reject Documents Without Pages

The system SHALL reject a PDF with no pages and SHALL report the issue without
creating an editing session.

#### Scenario: Document with no pages

- **WHEN** the file opens successfully but reports zero pages
- **THEN** the system displays “The PDF contains no pages” and releases the
  document

### Requirement: Document-Opening Errors

The system SHALL translate opening failures into messages in the active
language and SHALL leave any previously open document intact.

#### Scenario: Password-protected PDF

- **WHEN** the user attempts to open an encrypted PDF
- **THEN** the system explains that the protection must be removed and
  preserves the previous document, if any

#### Scenario: Corrupt or oversized PDF

- **WHEN** the file cannot be parsed or the device does not have enough memory
- **THEN** the system displays a descriptive message and does not leave the
  interface blocked

### Requirement: Open-Document Lifecycle

The system SHALL allow the current document to be replaced with another
document or closed, and SHALL release the previous document's resources when
doing so.

#### Scenario: Change the PDF

- **WHEN** a document is open and the user selects “Change PDF” and uploads
  another file
- **THEN** the editor displays the new document with its own page count and an
  empty selection

#### Scenario: Close the document

- **WHEN** the user selects “Close”
- **THEN** the system returns to the landing page, discards the selection, and
  releases the document

### Requirement: Loading State and Concurrent Uploads

The system SHALL visually indicate that the file is being read and SHALL ignore
new upload attempts while the current one is in progress.

#### Scenario: Reading in progress

- **WHEN** a file is being opened
- **THEN** the upload area displays “Reading the PDF…” and does not accept
  another upload until the operation completes
