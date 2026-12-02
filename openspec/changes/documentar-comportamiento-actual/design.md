# Design

## Context

The application exists and works with React 19, TypeScript, and Vite. PDFs are
processed in the browser with `pdf-lib` to build the output and `pdf.js` for
thumbnails and preview. The planned publication target is a static site on
Netlify. There were no specifications in `openspec/specs/`, so this change
documents the current state as an SDD baseline. The motivation is described in
`proposal.md`.

## Goals / Non-Goals

**Goals:**

- Create a baseline of seven capabilities describing the application's
  observable and verifiable behavior.
- Maintain an explicit mapping between each capability and the code that
  implements it.
- Define the SDD + OpenSpec workflow so future changes start as proposals and
  update the specifications when archived.
- Ensure the specifications do not introduce features that do not yet exist.

**Non-Goals:**

- Change the code, visual design, or application behavior.
- Add features such as a PWA, page reordering, IndexedDB persistence, or
  support for additional languages beyond Spanish and English.
- Create an automated test suite; verification for this change is documentary
  and manual.
- Document internal details that may change without affecting the observable
  contract.

## Decisions

### 1. Seven capabilities organized by observable workflow

The system is divided into `document-intake`, `page-selection`, `pdf-output`,
`result-preview`, `local-privacy`, `static-hosting`, and
`interface-guidelines`.

**Why:** each capability groups requirements that change for different reasons
and can evolve without pulling in the others. `local-privacy` and
`static-hosting` are separate because one describes what happens to data and
the other describes how the site is published and funded.

**Alternatives considered:** one monolithic specification (difficult to review
and maintain) and one specification per React component (too closely tied to
implementation rather than behavior).

### 2. Document existing behavior, not desired behavior

Each requirement was checked against the code and manual tests. When the code
and README disagreed, observable behavior took precedence. Unimplemented
features were excluded rather than documented as pending.

**Why:** a baseline is useful only if it is accurate. SDD requires
specifications to describe the real system so future changes can be measured
against them.

### 3. Specifications as behavioral contracts

Requirements use `SHALL`/`MUST`, and each includes verifiable `WHEN`/`THEN`
scenarios. Function, class, and library names are excluded from specifications;
those details belong in this design.

**Why:** this allows the implementation to change without rewriting the
contract and makes it easier to turn each scenario into a future test.

### 4. Mapping capabilities to code

| Capability | Main implementation |
|---|---|
| `document-intake` | `src/App.tsx`, `src/components/Dropzone.tsx`, `src/lib/pdfjs.ts` |
| `page-selection` | `src/lib/pageSpec.ts`, `src/components/Editor.tsx`, `src/components/PageGrid.tsx` |
| `pdf-output` | `src/lib/pdf.ts`, `src/components/Editor.tsx` |
| `result-preview` | `src/components/PageThumb.tsx`, `src/components/PreviewModal.tsx`, `src/lib/pdfjs.ts` |
| `local-privacy` | `src/App.tsx`, `src/lib/pdf.ts`, `src/lib/pdfjs.ts` |
| `static-hosting` | `vite.config.ts`, `netlify.toml`, `public/robots.txt` |
| `interface-guidelines` | `src/index.css`, `src/components/*`, `index.html` |

**Why:** this makes it easier to locate the impact of a future change and
keeps the design connected to the code without putting implementation details
in the specifications.

### 5. SDD + OpenSpec workflow

The agreed cycle is: explore or propose (`openspec-propose`), implement
(`openspec-apply-change`), then verify and archive
(`openspec-archive-change`). When archived, delta specifications are added to
`openspec/specs/` and the change moves to `openspec/changes/archive/`.

**Why:** OpenSpec is already initialized and generates the required skills. A
single workflow avoids parallel documentation and preserves decision history.

**Working rule:** no behavior change is implemented without an associated
OpenSpec change; purely internal changes that do not alter the contract may use
`skip_specs: true`.

### 6. Privacy through in-memory processing and local downloads

Nothing is persisted. The document remains in memory, the download is created
with a local `Blob`, and temporary URLs are revoked. No analytics, cookies, or
browser storage are added.

**Why:** this is the product's central requirement and the safest option for a
public tool. IndexedDB was rejected because it adds persistence, consent
requirements, and risk on shared computers without improving the current
workflow.

## Risks / Trade-offs

- **Drift between specifications and code** → Every behavior change must go
  through OpenSpec; verification tasks include checking the scenarios against
  the application.
- **Documenting a bug as correct behavior** → Scenarios are limited to what was
  observed and tested; if a discrepancy appears, fix the code or open a change
  rather than disguising it in the specification.
- **Overlap between privacy, hosting, and interface** → Each capability has a
  clear boundary: data and network in `local-privacy`, publication and costs
  in `static-hosting`, accessibility and language in `interface-guidelines`.
- **Overly detailed, fragile specifications** → Describe observable inputs,
  outputs, and messages rather than internal structures or function names.
- **No automated tests in this change** → Tasks include a guided manual
  verification; a future proposal can turn scenarios into tests.

## Migration Plan

1. Review and validate the change artifacts with `openspec validate`.
2. Archive the change to copy the seven capabilities to `openspec/specs/`.
3. From then on, use `openspec list --specs` as the inventory and open a new
   change for any behavior modification.
4. No data migration or deployment is required; the application is unchanged.

## Open Questions

None. Scope questions were resolved in favor of documenting only what the
application already does.
