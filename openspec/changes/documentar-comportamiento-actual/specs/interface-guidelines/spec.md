# Spec Delta

## Purpose

Define an understandable, responsive interface in Spanish and English that can
be operated with a keyboard or screen reader, with clear loading, error, and
empty states.

## ADDED Requirements

### Requirement: Bilingual Interface and Localized Messages

The system SHALL offer the interface in Spanish and English, SHALL start in
Spanish when no other language is specified, and SHALL allow users to switch
between them with a visible and accessible `ES`/`EN` control. All visible text,
help, error messages, and document metadata SHALL match the active language.

#### Scenario: File error

- **WHEN** the user attempts to open a file that is not a PDF
- **THEN** the message in the active language says to choose a `.pdf` document

#### Scenario: Switch to English

- **WHEN** the user selects `EN`
- **THEN** the entire interface switches to English without reloading the page
  and `<html lang>` changes to `en`

#### Scenario: Switch to Spanish

- **WHEN** the user selects `ES`
- **THEN** the entire interface switches back to Spanish and
  `<html lang>` changes to `es`

#### Scenario: Language preserved in the URL

- **WHEN** the user selects English and reloads the page
- **THEN** the interface remains in English because the language is stored in
  the URL and browser storage is not used

#### Scenario: Document metadata

- **WHEN** the active language changes
- **THEN** the page title and document description update to the corresponding
  language

#### Scenario: Visible error when changing languages

- **WHEN** a validation error is visible and the user changes the language
- **THEN** the same error is displayed in the new language without losing the
  selection state

### Requirement: Responsive Design

The system SHALL adapt its layout to desktop, tablet, and mobile screens
without causing horizontal scrolling and while keeping all actions usable.

#### Scenario: Mobile screen

- **WHEN** the application is opened on a 390-pixel-wide screen
- **THEN** the editor uses a single column and the grid displays two thumbnails
  per row

#### Scenario: Desktop screen

- **WHEN** the application is opened on a wide screen
- **THEN** page selection and the result summary are displayed in separate
  panels

### Requirement: Full Keyboard Operation

The system SHALL allow all controls to be reached and activated with a
keyboard, including the upload area, thumbnails, and action buttons.

#### Scenario: Activate the upload area

- **WHEN** the upload area has focus and the user presses `Enter` or `Space`
- **THEN** the file picker opens

#### Scenario: Select a page with the keyboard

- **WHEN** a thumbnail has focus and the user presses `Enter` or `Space`
- **THEN** the page's selection state changes

### Requirement: Visible Focus

The system SHALL display a clear focus indicator on all interactive elements
and SHALL NOT remove the focus outline without replacing it with another
visible indicator.

#### Scenario: Tab navigation

- **WHEN** the user navigates the interface with the `Tab` key
- **THEN** each focused control displays a visible, recognizable outline

### Requirement: Accessible Semantics and Announcements

The system SHALL use semantic elements and accessible attributes to identify
selection state, errors, loading, and changes to the page count.

#### Scenario: Announced error

- **WHEN** the entered selection contains an error
- **THEN** the message is marked as an alert and the field is identified as
  invalid to assistive technologies

#### Scenario: Page-count change

- **WHEN** the number of pages in the result changes
- **THEN** the new count is announced politely without moving focus

#### Scenario: Selectable thumbnails

- **WHEN** a thumbnail is selected
- **THEN** its selection state is exposed through the corresponding accessible
  attribute

#### Scenario: Announced language selector

- **WHEN** assistive technology reaches the `ES`/`EN` control
- **THEN** it announces that it is a language selector and which option is
  active

### Requirement: Contrast and Readability

The system SHALL maintain sufficient text contrast for normal reading and
SHALL NOT rely on color alone to indicate states.

#### Scenario: Accessibility audit

- **WHEN** the interface is audited with an accessibility tool
- **THEN** no contrast issues are detected in text, help, or labels

#### Scenario: Selected page

- **WHEN** a page is selected
- **THEN** a text label or icon confirms the state in addition to color

### Requirement: Reduced Motion

The system SHALL respect the operating system's reduced-motion preference and
SHALL minimize animations when it is enabled.

#### Scenario: Reduced-motion preference

- **WHEN** the operating system indicates a preference for reduced motion
- **THEN** animations and transitions are shortened and animated scrolling does
  not occur

### Requirement: Loading, Empty, and Error States

The system SHALL visually communicate when it is working, when there is no
result, and when an action has failed, and SHALL disable actions that cannot
be completed.

#### Scenario: Empty result

- **WHEN** the selection would produce a PDF with no pages
- **THEN** the panel displays an explanatory empty state and the download and
  preview buttons are disabled

#### Scenario: Action in progress

- **WHEN** the result is being generated or the preview is being opened
- **THEN** the corresponding button displays a progress indicator and prevents
  duplicate actions

### Requirement: Self-Contained Visual Resources

The system SHALL use vector icons included in the application and system fonts,
without remote icon fonts or typefaces.

#### Scenario: Interface load

- **WHEN** the application is opened for the first time
- **THEN** icons and text are displayed without requesting external fonts or
  visual resources
