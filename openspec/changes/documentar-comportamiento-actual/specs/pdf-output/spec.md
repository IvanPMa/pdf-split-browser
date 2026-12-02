# Spec Delta

## Purpose

Convert the page selection into a consistent final PDF, with the correct
semantics for extracting or removing pages, preserving the original pages, and
providing a local download with a descriptive file name.

## ADDED Requirements

### Requirement: Extract Mode

In Extract mode, the system SHALL keep only the selected pages and SHALL
exclude all other pages from the final PDF.

#### Scenario: Extract three pages

- **WHEN** the user selects pages 1, 3, and 5 in a ten-page PDF while in
  Extract mode
- **THEN** the final PDF contains exactly pages 1, 3, and 5, in that order

#### Scenario: Extract with no pages selected

- **WHEN** the system is in Extract mode and no pages are selected
- **THEN** the system indicates that no pages have been chosen yet and disables
  download and preview

### Requirement: Remove Mode

In Remove mode, the system SHALL remove the selected pages and SHALL keep the
remaining pages in their original order.

#### Scenario: Remove three pages

- **WHEN** the user selects pages 2, 4, and 5 in a ten-page PDF while in
  Remove mode
- **THEN** the final PDF contains pages 1, 3, 6, 7, 8, 9, and 10, in that order

#### Scenario: Remove with no pages selected

- **WHEN** the system is in Remove mode and no pages are selected
- **THEN** the system warns that the result will be identical to the original
  and allows it to be downloaded

#### Scenario: Remove all pages

- **WHEN** the system is in Remove mode and all pages are selected
- **THEN** the system indicates that the PDF would be empty and disables
  download and preview

### Requirement: Page Order and Content

The system SHALL preserve the pages' original order and SHALL copy their
content without recompressing, reordering, rotating, or changing their quality.

#### Scenario: Unordered selection

- **WHEN** the user enters `7, 1, 5` in Extract mode
- **THEN** the final PDF presents pages 1, 5, and 7, in that order

#### Scenario: Preserve content

- **WHEN** a page containing text and images is extracted
- **THEN** the page retains the same text, images, and orientation as in the
  original document

### Requirement: Generate on Demand

The system SHALL build the final PDF only when the user requests a preview or
download, and SHALL reuse the result while the selection and mode remain
unchanged.

#### Scenario: First preview

- **WHEN** the user selects “Preview” with a valid selection
- **THEN** the system generates the final PDF and opens it in the viewer

#### Scenario: Selection changes

- **WHEN** the user changes the selection after a result has been generated
- **THEN** the next preview or download reflects the new selection

### Requirement: Output File Name

The system SHALL build the download name from the original file name and
operation type, and SHALL use a compact page label when it is short.

#### Scenario: Extraction with a short label

- **WHEN** pages 1, 5, and 7 are extracted from `demo-10-paginas.pdf`
- **THEN** the file is named `demo-10-paginas-paginas-1_5_7.pdf`

#### Scenario: Remove pages

- **WHEN** three pages are removed from `demo-10-paginas.pdf`
- **THEN** the file is named `demo-10-paginas-sin-3-paginas.pdf`

#### Scenario: Label is too long

- **WHEN** the compact label for extracted pages exceeds 48 characters
- **THEN** the file is named `<name>-extracted.pdf`

#### Scenario: Empty original name

- **WHEN** the original file does not provide a usable name
- **THEN** the system uses `document` as the base name for the output file

### Requirement: Local Result Download

The system SHALL download the final PDF to the user's device and SHALL provide
a visual indication while it is being generated.

#### Scenario: Successful download

- **WHEN** the user selects “Download PDF” with a valid result
- **THEN** the browser saves the file with the calculated name without sending
  it to any server

#### Scenario: Generation in progress

- **WHEN** the final PDF is being built
- **THEN** the button displays “Generating…” and duplicate actions cannot be
  started

### Requirement: Generation or Download Errors

The system SHALL inform the user in the active language if the final PDF cannot
be generated or downloaded, and SHALL leave the interface ready to retry.

#### Scenario: Generation failure

- **WHEN** the document cannot be processed because of its size, damage, or
  encryption
- **THEN** the system displays a descriptive message and re-enables the buttons

### Requirement: Numeric Result Summary

The system SHALL display how many pages are selected, how many are kept or
removed depending on the mode, and how many pages will be in the final PDF.

#### Scenario: Summary in Remove mode

- **WHEN** a ten-page document has three selected pages in Remove mode
- **THEN** the summary reports 3 selected, 3 removed, and 7 pages in the final
  PDF
