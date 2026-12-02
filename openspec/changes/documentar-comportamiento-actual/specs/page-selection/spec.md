# Spec Delta

## Purpose

Define how users select pages with text or thumbnails, how page numbers are
validated, and how a single consistent selection is maintained across the text
field, grid, and result.

## ADDED Requirements

### Requirement: Select Pages Using a Number List

The system SHALL accept a list of pages separated by commas, semicolons, or
spaces and SHALL select exactly the specified pages.

#### Scenario: Simple list

- **WHEN** the user enters `1, 3, 5`
- **THEN** the system selects pages 1, 3, and 5, and no others

#### Scenario: Mixed separators

- **WHEN** the user enters `1; 2, 4`
- **THEN** the system selects pages 1, 2, and 4

### Requirement: Select Pages Using Ranges

The system SHALL accept ranges using a hyphen or the word “to,” including
descending ranges, and SHALL select every page between the endpoints.

#### Scenario: Ascending range

- **WHEN** the user enters `5-8`
- **THEN** the system selects pages 5, 6, 7, and 8

#### Scenario: Range using the word “to”

- **WHEN** the user enters `1 to 3`
- **THEN** the system selects pages 1, 2, and 3

#### Scenario: Descending range

- **WHEN** the user enters `8-6`
- **THEN** the system selects pages 6, 7, and 8

### Requirement: Normalize the Selection

The system SHALL remove duplicates, sort the pages, and SHALL rewrite the
selection as compact ranges separated by commas.

#### Scenario: Selection with duplicates

- **WHEN** the selection contains pages 1, 2, 2, and 4
- **THEN** the text field displays `1-2, 4`

#### Scenario: Selection updated from thumbnails

- **WHEN** the user selects pages 1, 2, 4, and 10 by clicking their thumbnails
- **THEN** the text field displays `1-2, 4, 10`

### Requirement: Validate Nonexistent Pages

The system SHALL reject any page number below 1 or above the document total,
and SHALL indicate the actual limit without changing the previous valid
selection.

#### Scenario: Page outside the document

- **WHEN** the user enters `99` in a ten-page PDF
- **THEN** the system reports that page 99 does not exist and that the PDF has
  10 pages, and preserves the previous selection

#### Scenario: Page zero

- **WHEN** the user enters `0`
- **THEN** the system displays “Page numbers start at 1” and preserves the
  previous selection

### Requirement: Validate Unrecognized Text

The system SHALL reject fragments that are not numbers or ranges and SHALL
display a message with the unrecognized fragment and an example of a valid
format.

#### Scenario: Invalid text

- **WHEN** the user enters `abc`
- **THEN** the system displays “I don't understand ‘abc’. Use numbers or
  ranges: 1, 3, 5-8.” and preserves the previous selection

#### Scenario: Incomplete range

- **WHEN** the user enters `3-`
- **THEN** the system displays a format error and preserves the previous
  selection

### Requirement: Apply the Selection Immediately

The system SHALL apply a valid text selection to the result as soon as it is
entered, without requiring additional confirmation.

#### Scenario: Edit the page field

- **WHEN** the user changes the text from `1, 3` to `1, 3, 5`
- **THEN** the result includes page 5 without requiring a button press

#### Scenario: Empty field

- **WHEN** the user clears all text in the field
- **THEN** no pages remain selected

### Requirement: Quick Selection Actions

The system SHALL provide actions to select all pages, select none, or invert
the current selection, and SHALL reflect the change in the text field and
result.

#### Scenario: Select all

- **WHEN** the user selects “All”
- **THEN** all pages are selected and the field displays the full range

#### Scenario: Invert the selection

- **WHEN** pages 1 and 2 of a four-page PDF are selected and the user selects
  “Invert”
- **THEN** pages 3 and 4 are selected

### Requirement: Synchronize Text and Thumbnails

The system SHALL maintain a single selection: selecting or deselecting a
thumbnail SHALL update the text field, and editing the text SHALL update the
visual state of the thumbnails.

#### Scenario: Select a thumbnail

- **WHEN** the user selects the thumbnail for page 7
- **THEN** page 7 becomes selected and is included in the text field

#### Scenario: Correct an error using thumbnails

- **WHEN** the text field contains a format error and the user selects a
  thumbnail
- **THEN** the error disappears and the field displays the normalized selection
