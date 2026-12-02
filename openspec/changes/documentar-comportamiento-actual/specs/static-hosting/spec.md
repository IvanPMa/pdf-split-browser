# Spec Delta

## Purpose

Define the conditions for publishing the application as a free static site
available to everyone, without a backend or costs for storing or transferring
PDFs.

## ADDED Requirements

### Requirement: Static Application

The system SHALL build into a set of static files that can be served by any
hosting provider without running server-side code.

#### Scenario: Production build

- **WHEN** the production build is run
- **THEN** a publishable directory containing HTML, CSS, JavaScript, and the
  included PDF worker is generated

#### Scenario: Publish to static hosting

- **WHEN** the build directory is uploaded to static hosting
- **THEN** the application works without configuring a database or application
  server

### Requirement: Free Deployment on Netlify

The system SHALL include the configuration needed to deploy on Netlify's free
plan with the correct build command and publish directory.

#### Scenario: Deployment from a repository

- **WHEN** the repository is connected to Netlify
- **THEN** Netlify uses the project configuration, builds the application, and
  publishes the output directory

#### Scenario: Manual deployment

- **WHEN** the project maintainer drags the build directory to Netlify Drop
- **THEN** the application is published and accessible over HTTPS

### Requirement: No Server Services

The system SHALL NOT require serverless functions, a backend, a database,
remote file storage, or scheduled jobs to work.

#### Scenario: Full use without a backend

- **WHEN** a user uploads, splits, previews, and downloads a PDF
- **THEN** none of those actions invokes a server service

### Requirement: Public Access Without Accounts

The system SHALL be accessible to anyone with the site address, without
registration, an invitation, or an application-imposed document limit.

#### Scenario: Anonymous visitor

- **WHEN** a person opens the public address in a compatible browser
- **THEN** they can use all features without signing in

### Requirement: Network Resources Limited to the Site

The system SHALL load all resources from its own hosting domain and SHALL NOT
depend on CDNs, remote fonts, or external APIs.

#### Scenario: First load from hosting

- **WHEN** the browser requests the published application
- **THEN** all required resources are served from the same site

### Requirement: PDFs Do Not Consume Hosting Resources

The system SHALL process documents on the client so that hosting only serves
the application's files and does not store or transfer users' PDFs.

#### Scenario: Use with large documents

- **WHEN** many people process PDFs using the published application
- **THEN** hosting traffic and storage correspond only to the application's
  static files

### Requirement: Security and Cache Headers

The reference deployment SHALL serve the application with basic security
headers and SHALL cache versioned resources for a long duration.

#### Scenario: Hosting response

- **WHEN** the browser requests the page and its versioned resources
- **THEN** the page includes security headers and versioned resources are
  served with long-lived caching
