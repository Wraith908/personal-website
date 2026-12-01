# NPCinator

Create memorable characters for your next adventure.

NPCinator is a data-driven non-player character (NPC) generator for Dungeons & Dragons 5th Edition (2014). Designed for Dungeon Masters, it creates distinctive characters with backgrounds, motivations, challenges and allegiances, ready to introduce into a tabletop role-playing campaign.

[**Launch NPCinator**](https://npcinator.com)

## Features

- Generate characters, heroes, villains, sidekicks and lackeys.
- Weighted character generation based on narrative archetypes.
- Contextual patron selection using alignment, class and subclass preferences.
- Procedurally generated fantasy names.
- Independently re-roll individual character attributes.
- Generate and compare multiple NPCs.
- Copy complete character descriptions to the clipboard.
- Delete characters with undo support.
- Sourcebook references for further reading.
- Installable Progressive Web Application (PWA).
- Offline character generation after initial loading.

No account or subscription is required.

## Technology

| Technology            | Purpose                                                   |
| --------------------- | --------------------------------------------------------- |
| React                 | Component-based interface                                 |
| TypeScript            | Type-safe application development                         |
| Vite                  | Development and production build tooling                  |
| JSON                  | Structured narrative datasets and weighting configuration |
| Workbox               | Service worker and offline functionality                  |
| Vitest                | Unit and component testing                                |
| React Testing Library | Component behaviour validation                            |
| Playwright            | Browser and end-to-end regression testing                 |
| axe-core              | Automated accessibility assessment                        |
| ESLint                | Static code analysis                                      |
| Prettier              | Consistent source formatting                              |
| Netlify               | Hosting and continuous deployment                         |
| GitHub Actions        | Scheduled browser compatibility testing                   |
| Dependabot            | Automated dependency maintenance                          |

## Architecture

NPCinator is a client-side application. Character generation takes place entirely within the browser, avoiding the need for a dedicated application server or database.

The application separates structured narrative data, generation algorithms, data models and interface components.

```
Structured datasets
        |
        v
Character generation engine
        |
        +-- Weighted narrative selection
        +-- Contextual patron selection
        +-- Procedural name generation
        |
        v
Character data model
        |
        v
React interface / Clipboard output
```

### Design principles

- Offline first: Character generation remains available without an active internet connection once application resources have been cached.
- Data-driven: Narrative content and weighting configuration are maintained separately from interface components.
- Contextual randomness: Weighted selection creates coherent characters without eliminating unexpected combinations.
- Incremental delivery: Features are developed and validated through small, independently deployable changes.
- Proportionate architecture: Technology and infrastructure are selected to meet actual product requirements rather than anticipated complexity.

## Repository structure

```
src/
  components/       React interface components
  data/             Narrative datasets and configuration
  models/           TypeScript data models
  characterGenerator.ts
  patronSelection.ts
  weightedPick.ts
  pwaUpdates.ts
  sw.ts
scripts/            Dataset validation and maintenance
tests/browser/      End-to-end browser tests
public/             Static assets and PWA manifest
.github/workflows/  Scheduled compatibility testing
```

Unit and component tests are maintained alongside the relevant source modules.

## Local development

### Prerequisites

- Node.js 22.13+ or Node.js 24 LTS
- npm
- Git

### Getting started

```
git clone https://github.com/Wraith908/personal-website.git
cd personal-website
npm ci
npm run dev
```

Open the local address displayed by Vite.

### Development commands

| Command                    | Purpose                                |
| -------------------------- | -------------------------------------- |
| npm run dev                | Start the development server           |
| npm run typecheck          | Validate TypeScript                    |
| npm run lint               | Static code analysis                   |
| npm run lint:fix           | Correct lint violations                |
| npm run format             | Format source code                     |
| npm run format:check       | Validate formatting                    |
| npm run check:duplicates   | Check datasets for duplicate entries   |
| npm test                   | Run unit and component tests           |
| npm run test:watch         | Run tests in watch mode                |
| npm run check              | Run application validation checks      |
| npm run build              | Validate and create a production build |
| npm run preview            | Preview the production build           |
| npm run test:browser:build | Run Chromium regression tests          |
| npm run test:browser       | Run the full browser test suite        |

Install browser testing dependencies before running Playwright for the first time:

npx playwright install --with-deps

## Development verification

Run `npm run verify` to format source files, validate
TypeScript, check lint rules, discover browser tests,
validate datasets, build the application and execute
Chromium regression tests.

Detailed results are written to `build.log` and
`browser.log`.

## Visual QA

Run `npm run ux:capture -- milestone-name` after
verification to capture representative mobile, tablet
and desktop layouts.

Add `--full` to include all configured viewports and
empty-state screenshots.

The Visual QA captures GitHub Actions workflow provides
downloadable screenshots, metadata and verification
reports without requiring an active Codespace.

## Design documentation

See `docs/ux/` for the product design brief, design
system, decision log and usability review.

The evolving portfolio case study is maintained in
`docs/portfolio/`.

## Quality assurance

The application uses automated validation across multiple layers:

- Strict TypeScript compilation.
- Automated static code analysis with ESLint.
- Consistent source formatting with Prettier.
- Structured dataset validation and duplicate detection.
- Character generation and weighting tests.
- Component behaviour and interaction tests.
- Clipboard, deletion and undo regression tests.
- Responsive layout checks.
- Accessibility assessments.
- Offline functionality tests.
- Cross-browser compatibility testing.

Production builds run application validation and Chromium regression tests before deployment.

A scheduled GitHub Actions workflow checks the production website against current Chromium, Firefox and WebKit browser testing engines.

## Deployment

NPCinator is hosted on Netlify with automated deployment from the main development branch.

The deployment pipeline validates the application, creates an optimised production build and runs browser regression tests.

The Progressive Web Application uses a service worker to cache application resources and support offline operation. Available application updates can be installed without unexpectedly interrupting an active character generation session.

Release version and build identification are displayed in the application footer.

## Privacy

Character generation occurs locally within the browser. Generated NPCs are not uploaded to an application server.

The current character collection is held in browser memory and is cleared when the application is refreshed or closed.

Standard website hosting may record technical connection information.

## Roadmap

Planned improvements include:

- Responsive interface and accessibility enhancements.
- Automatic local character persistence.
- Improved weighted name and syllable generation.
- Nicknames, titles and aliases.
- Owned sourcebook filtering.
- Character collection import and export.
- NPC relationships and interconnected character groups.
- Versioned generation API.
- Discord and campaign management integration.
- Attribute locking and selective regeneration.

## Content and attribution

NPCinator is an independent tabletop role-playing companion and is not an official Wizards of the Coast product.

Certain narrative and reference material originates from Dungeons & Dragons publications and other authors. Refer to the application attribution information for applicable copyright and community content arrangements.

Original application material is copyright 2024 by Jacob Neilands and Roland Neilands.

The availability of this source repository does not imply unrestricted redistribution rights for third-party content.

## Feedback

Suggestions, defect reports and feature requests are welcome via the contact details in the website footer.
