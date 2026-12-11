# NPCinator

Create memorable characters for your next adventure.

NPCinator is a free, data-driven non-player character
(NPC) generator for Dungeons & Dragons 5th Edition
(2014).

Designed for Dungeon Masters, it generates distinctive
characters with backgrounds, motivations, challenges
and allegiances for session preparation and live
tabletop improvisation.

Originally developed and publicly released in
2024, NPCinator continues to evolve through
collaborative development, tabletop play-testing
and iterative product improvement.

[**Try the live app**](https://npcinator.com) ·
[Engineering case study](docs/portfolio/case-study.md) ·
[Screenshots and release verification](docs/portfolio/release-evidence.md)

NPCinator runs offline after its first successful load. It recovers
NPC collections after browser session loss and preserves them through
app updates. The case study explains how those behaviours were built
and tested.

Co-developed by Jacob Neilands and Roland Neilands.

## Features

- Generate characters, heroes, villains, sidekicks
  and lackeys.
- Weighted narrative generation based on character
  archetypes.
- Contextual patron selection.
- Procedurally generated fantasy names.
- Independently re-roll individual character attributes.
- Generate and compare multiple characters.
- Copy character descriptions to the clipboard.
- Delete characters and recover the most recent
  deletion using Revivify.
- Clear multiple characters using Banish All.
- Discover relevant published material through
  sourcebook references.
- Preserve and recover the current character collection.
- Responsive mobile, tablet and desktop layouts.
- Optional atmospheric reveal animation.
- Installable Progressive Web Application (PWA).
- Offline generation and collection management
  after successful caching.
- Controlled application updates.

No account or subscription is required.

## Technology

| Technology            | Purpose                                         |
| --------------------- | ----------------------------------------------- |
| React                 | Component-based interface                       |
| TypeScript            | Type-safe application development               |
| Vite                  | Development and production builds               |
| JSON                  | Structured datasets and weighting configuration |
| Workbox               | Service worker and offline operation            |
| Vitest                | Unit and component testing                      |
| React Testing Library | Component behaviour validation                  |
| Playwright            | Browser and application lifecycle testing       |
| axe-core              | Automated accessibility assessment              |
| ESLint                | Static code analysis                            |
| Prettier              | Consistent formatting                           |
| Netlify               | Hosting and continuous deployment               |
| GitHub Actions        | Compatibility testing and visual QA             |
| Dependabot            | Dependency maintenance                          |

## Architecture

NPCinator is a client-side application.

Character generation takes place entirely within
the browser without requiring a dedicated application
server or database.

```mermaid
flowchart TD
    A["Content datasets"] --> B["Character generation"]
    C["Weighting configuration"] --> B
    B --> D["Character model"]
    D --> E["React interface"]
    E --> F["Clipboard output"]
    E <--> G["Collection state"]
    G <--> H["Session storage"]
    G <--> I["Durable local backup"]
    J["Netlify deployment"] --> K["Application assets"]
    K --> L["Service worker cache"]
    L --> E
```

The application separates narrative datasets,
generation algorithms, data models, interface
components and browser storage services.

The service worker supports offline operation
and controlled application updates.

See the [service blueprint](docs/ux/service-blueprint.md)
for the relationship between customer interactions,
application processing and supporting infrastructure.

## Repository structure

```text
src/
  components/          Interface components
  data/                Narrative datasets and configuration
  hooks/               State and lifecycle coordination
  models/              TypeScript data models
  services/            Persistence, recovery and diagnostics
  styles/              Interface styles and design tokens
  characterGenerator.ts
  patronSelection.ts
  weightedPick.ts
  pwaUpdates.ts
  sw.ts
scripts/               Development and verification tooling
tests/
  browser/             Browser regression tests
  pwa/                 Application lifecycle tests
public/                Static assets and PWA manifest
docs/
  product/             Product direction and roadmap
  ux/                  Design and evaluation records
  portfolio/           Development case study
.github/workflows/     Automated verification workflows
```

Unit and component tests are maintained alongside
the relevant source modules.

## Local development

### Prerequisites

- Node.js 22.13+ or Node.js 24 LTS
- npm
- Git

The repository's `.nvmrc` identifies the Node.js
version used by the configured build environment.

### Getting started

```bash
git clone https://github.com/Wraith908/personal-website.git
cd personal-website
npm ci
npm run dev
```

Open the local address displayed by Vite.

GitHub Codespaces can also be used for browser-based
development.

### Development commands

| Command                    | Purpose                                |
| -------------------------- | -------------------------------------- |
| `npm run dev`              | Start the development server           |
| `npm run build`            | Validate and create a production build |
| `npm run preview`          | Preview the production build           |
| `npm run typecheck`        | Validate TypeScript                    |
| `npm run lint`             | Static code analysis                   |
| `npm run lint:fix`         | Apply available lint corrections       |
| `npm run format`           | Format source and documentation        |
| `npm run format:check`     | Check formatting                       |
| `npm run check:duplicates` | Check datasets for duplicate entries   |
| `npm test`                 | Run unit and component tests           |
| `npm run test:watch`       | Run tests in watch mode                |
| `npm run check`            | Run application validation checks      |

## Verification

Install Chromium and its required system dependencies
before running browser verification in a Linux
development environment:

```bash
npx playwright install --with-deps --only-shell chromium
```

Use the unified verification commands to run
appropriate checks for the scope of a change.

| Command                        | Scope                                                               |
| ------------------------------ | ------------------------------------------------------------------- |
| `npm run verify:quick`         | Static checks, unit tests, production build and Chromium regression |
| `npm run verify`               | Quick verification and PWA lifecycle tests                          |
| `npm run verify:pwa`           | Versioned PWA builds and lifecycle tests                            |
| `npm run verify:pwa:repeat`    | Repeated PWA lifecycle verification                                 |
| `npm run verify:compatibility` | Application checks and cross-browser regression                     |
| `npm run verify:performance`   | Application checks, build and performance measurement               |
| `npm run build:log`            | Logged application checks and production build                      |
| `npm run test:browser:log`     | Logged Chromium regression against a production build               |

Cross-browser verification requires the additional
Playwright browser engines:

```bash
npx playwright install --with-deps
```

The verification runner formats source files during
applicable verification modes.

Review any resulting changes before committing.

### Verification reports

| Location                 | Contents                                                |
| ------------------------ | ------------------------------------------------------- |
| `logs/verify.log`        | Consolidated verification report                        |
| `logs/errors.log`        | Details of a failed verification stage, when applicable |
| `logs/`                  | Individual verification stage logs                      |
| `test-results/`          | Structured unit and browser test results                |
| `playwright-report/`     | Browser test report                                     |
| `pwa-test-results/`      | PWA lifecycle test results                              |
| `pwa-playwright-report/` | PWA lifecycle test report                               |
| `performance-results/`   | Performance measurement results                         |

Verification stops when a required stage fails.

Generated reports may be replaced by subsequent
verification runs.

### Visual QA

Build the application before capturing representative
interface screenshots:

```bash
npm run build
npm run ux:capture -- milestone-name
```

Add `--full` to include all configured viewports
and empty-state screenshots:

```bash
npm run ux:capture -- milestone-name --full
```

Screenshots and capture metadata are written to
`ux-captures/`.

The Visual QA captures GitHub Actions workflow
also supports screenshot capture without requiring
an active Codespace.

## Quality assurance

Automated verification covers character generation,
component behaviour, collection management,
responsive layouts, accessibility checks,
offline operation and application updates.

A scheduled GitHub Actions workflow checks the
production website using current Chromium,
Firefox and WebKit browser testing engines.

Automated verification is complemented by
physical device testing and Dungeon Master
play-testing.

See the [usability review](docs/ux/usability-review.md)
and [performance history](docs/ux/performance-history.md)
for recorded findings and limitations.

## Deployment

NPCinator is hosted on Netlify with automated
deployment from the main development branch.

The deployment pipeline validates the application,
creates an optimised production build and runs
Chromium regression tests before publication.

PWA lifecycle verification and broader browser
compatibility testing are supported by separate
verification processes.

Application version, build identifier and build
date are displayed in the footer.

## Privacy and local storage

Character generation takes place locally within
the browser.

Generated characters are not uploaded to an
application server.

The current character collection is preserved
using browser session storage and durable local
browser storage.

The collection includes active characters and
the most recently deleted character awaiting
Revivify, where applicable.

Stored collections can be restored after
refreshing, reopening or updating the application.

Conflicting collections require explicit
resolution rather than silent replacement.

Browser storage is specific to the browser
and device. It may become unavailable or be
removed when website data is cleared.

Local diagnostic history supports investigation
of unexpected application lifecycle, storage
and update behaviour.

The service worker caches application resources
to support offline operation.

Standard website hosting may record technical
connection information.

## Product and design documentation

| Document                                                       | Purpose                                           |
| -------------------------------------------------------------- | ------------------------------------------------- |
| [Product vision](docs/product/vision.md)                       | Product purpose and boundaries                    |
| [Product roadmap](docs/product/roadmap.md)                     | Development priorities and progress               |
| [Customer profile](docs/product/customer-profile.md)           | Customer needs and research limitations           |
| [Customer journey](docs/ux/customer-journey.md)                | Preparation and live-play experience              |
| [Service blueprint](docs/ux/service-blueprint.md)              | Customer experience and supporting implementation |
| [Research and feedback](docs/product/research-and-feedback.md) | Evidence collection and prioritisation            |
| [Design brief](docs/ux/design-brief.md)                        | Design objectives and constraints                 |
| [Design system](docs/ux/design-system.md)                      | Visual and interaction conventions                |
| [Design decision log](docs/ux/decision-log.md)                 | Significant design and technical decisions        |
| [Usability review](docs/ux/usability-review.md)                | Observations and outstanding limitations          |
| [Performance history](docs/ux/performance-history.md)          | Measured performance and regression assessment    |
| [Development case study](docs/portfolio/case-study.md)         | Development approach and outcomes                 |

The product roadmap is the maintained record
of planned improvements and deferred scope.

## Content and attribution

NPCinator is an independently developed, free character inspiration
application for fifth edition tabletop adventures.

Original narrative content is combined with character classifications,
fictional references and bibliographic information to support tabletop
preparation and live improvisation.

Sourcebook references encourage consultation of the original published
material.

NPCinator is unofficial Fan Content and is not approved or endorsed
by Wizards of the Coast.

Original NPCinator material is copyright 2024–present Jacob Neilands
and Roland Neilands.

Third-party material remains subject to its respective rights and
licence conditions.

See [content attribution and licensing](docs/attribution.md) for
source information and applicable licences.
