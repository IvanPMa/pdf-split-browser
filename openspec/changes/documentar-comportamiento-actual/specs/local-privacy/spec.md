# Spec Delta

## Purpose

Ensure that documents are processed exclusively in the user's browser, without
uploads, accounts, tracking, or persistent storage of files.

## ADDED Requirements

### Requirement: Exclusively Local Processing

The system SHALL read, parse, and transform PDFs in the browser and SHALL NOT
send the document or any part of it to a server.

#### Scenario: Upload a document

- **WHEN** the user adds a PDF
- **THEN** the file is read in local memory and no network request containing
  its contents is made

#### Scenario: Generate the result

- **WHEN** a page is extracted or removed
- **THEN** the new PDF is built on the device and the download originates from
  local memory

### Requirement: No Accounts or Personal Data

The system SHALL work without registration, sign-in, or collection of personal
data, and SHALL be available to any visitor without an account-based usage
limit.

#### Scenario: First visit

- **WHEN** a person visits the application for the first time
- **THEN** they can upload and split a PDF without creating an account or
  providing personal data

### Requirement: No Document Persistence

The system SHALL NOT save the document, selection, or result in `localStorage`,
`sessionStorage`, cookies, or IndexedDB, and SHALL keep them only in memory
while the tab is open.

#### Scenario: Reload the page

- **WHEN** the user reloads the tab after uploading a PDF
- **THEN** the application returns to the landing page without restoring the
  document or selection

#### Scenario: Close the document

- **WHEN** the user selects “Close”
- **THEN** the document, its thumbnails, and the selection are discarded from
  the application's memory

### Requirement: No Server-Side Storage

The system SHALL NOT have a backend, database, or remote document storage, and
SHALL serve only the application's static files.

#### Scenario: Review network traffic

- **WHEN** network requests during normal use are inspected
- **THEN** only static resources from the application itself and its included
  PDF worker are present

### Requirement: No Tracking or Third Parties

The system SHALL NOT include analytics, tracking pixels, external fonts, CDNs,
or calls to third-party services.

#### Scenario: Initial load

- **WHEN** the application is opened in the browser
- **THEN** no resource is requested from a domain outside the application

### Requirement: User-Controlled Download

The system SHALL deliver the result as a browser download and SHALL leave it to
the user to decide whether to keep the file.

#### Scenario: Download the result

- **WHEN** the user downloads the final PDF
- **THEN** the file is saved to the location configured in the browser and the
  application does not retain a copy

### Requirement: Release Temporary Resources

The system SHALL release resources for the previous document when it is
replaced or closed, and SHALL revoke temporary download URLs.

#### Scenario: Replace a document

- **WHEN** a second PDF is uploaded while another is already open
- **THEN** the previous document and its thumbnails are no longer used and are
  released
