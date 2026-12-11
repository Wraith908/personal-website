# NPCinator — From Concept to an Offline-First Character Generator

## Overview

NPCinator is an original browser-based
character generation application for
Dungeons & Dragons 5th Edition tabletop
role-playing adventures.

Conceived and developed collaboratively,
the application provides rapid character
inspiration for Dungeon Masters preparing
encounters and improvising during live play.

Development began in January 2024, with
the application publicly released under
the NPCinator name in February 2024.

The project encompasses initial product
development, iterative refinement,
technical modernisation and ongoing
maintenance.

[Launch NPCinator](https://npcinator.com)

## Product challenge

Tabletop role-playing frequently requires
Dungeon Masters to introduce unexpected
characters without interrupting gameplay.

NPCinator was developed to provide readily
usable character inspiration while preserving
the Dungeon Master's creative control.

The project combines procedural generation,
structured narrative content and a practical
interface suited to tabletop preparation
and live improvisation.

Development has continued to balance
character variety, narrative coherence,
readability, interaction efficiency and
technical simplicity.

## Development approach

The project has followed an incremental,
collaborative development approach from
its original implementation.

Early development history records iterative
changes to generation logic, narrative
datasets, grammar, branding, responsive
layouts and sourcebook references.

Subsequent development has formalised
this approach through identifiable
development stories, documented acceptance
criteria and automated verification.

Priorities are informed by Dungeon Master
play-testing, developer evaluation,
physical device observations and
technical requirements.

Significant product, design and technical
decisions are maintained alongside
the implementation.

## Original implementation

The initial application was developed
using React and Create React App.

Development established the core
character generation capabilities:

- Structured JSON datasets for character attributes.
- Procedural first-name and surname generation.
- Syllable selection and letter weighting.
- Character card generation.
- Narrative sentence construction.
- Character backgrounds, goals and challenges.
- Patron and allegiance information.
- Sourcebook references.
- Responsive phone and tablet presentation.
- Original branding and public release.

The early implementation established
the data-driven architecture and
character generation foundations that
continue to underpin NPCinator.

### Selected development milestones

| Date            | Milestone                               | Source revision                                                         |
| --------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| 22 January 2024 | Structured character attribute datasets | [d49e3f7](https://github.com/Wraith908/personal-website/commit/d49e3f7) |
| 22 January 2024 | Character card generation               | [57b14fb](https://github.com/Wraith908/personal-website/commit/57b14fb) |
| 23 January 2024 | Procedural first-name logic             | [b57c44d](https://github.com/Wraith908/personal-website/commit/b57c44d) |
| 23 January 2024 | Letter weighting                        | [4bd9f97](https://github.com/Wraith908/personal-website/commit/4bd9f97) |
| 31 January 2024 | LESS styling implementation             | [d86602d](https://github.com/Wraith908/personal-website/commit/d86602d) |
| 1 February 2024 | Public release as NPCinator             | [f831aaa](https://github.com/Wraith908/personal-website/commit/f831aaa) |
| 6 February 2024 | Class and race references               | [1cb6234](https://github.com/Wraith908/personal-website/commit/1cb6234) |
| 7 February 2024 | Responsive card layout redesign         | [956cbef](https://github.com/Wraith908/personal-website/commit/956cbef) |

These milestones are drawn from the
original repository history and represent
selected stages of development rather
than a complete implementation record.

## Product evolution

Subsequent development extended the
original generation capabilities through
weighted narrative archetypes and
contextual patron selection.

Individual attribute re-rolling allows
characters to be refined without replacing
their remaining attributes.

Sourcebook references were further
structured to support discovery of
relevant published material.

The evolving interface introduces:

- Illuminated-manuscript visual identity.
- Consistent typography and colour conventions.
- Responsive parchment-style character dossiers.
- Contextual attribute controls.
- Optional atmospheric character reveal.
- Accessible interaction feedback.
- Revivify character recovery.
- Confirmed collection clearing.

These improvements build upon the
original product objectives of readable
character information, narrative variety
and minimal interruption to gameplay.

## Technical evolution

The application retains its original
client-side, data-driven architecture.

Development has progressively improved
the separation of narrative datasets,
generation algorithms, character models,
interface components and supporting services.

Engineering improvements include:

- Migration from Create React App to Vite.
- Structured character and reference models.
- Configurable weighted generation.
- Automated dataset duplicate detection.
- Type checking, linting and formatting.
- Unit and component regression testing.
- Browser and application lifecycle testing.
- Automated deployment quality gates.
- Repeatable visual and performance assessment.

The application remains client-side,
without requiring a dedicated application
server or database.

## Offline operation and collection recovery

Progressive Web Application support allows
character generation and collection management
without connectivity after successful caching.

Physical device testing identified unexpected
loss of browser session snapshots.

A versioned collection model, durable local
backup and explicit conflict resolution were
introduced to address this failure mode.

Application updates are discovered automatically
when connected and activated explicitly.

Local diagnostics support investigation
of exceptional storage and lifecycle behaviour.

The implementation does not require accounts,
remote character storage or synchronisation
services.

## Verification and measured outcomes

The following results were recorded during
PWA acceptance on 5 December 2026.

Source revision: `61210a2`.

### Functional verification

| Verification       | Tests |
| ------------------ | ----: |
| Unit and component |   293 |
| Chromium browser   |    46 |
| PWA lifecycle      |    20 |
| Total              |   359 |

An additional 60 repeated PWA lifecycle
test executions supported reliability
assessment.

Offline acceptance was completed on
iPad and iPhone.

### Performance

| Metric                                    | Recorded result |
| ----------------------------------------- | --------------: |
| Production Lighthouse performance         |          97/100 |
| First Contentful Paint                    |           1.4 s |
| Largest Contentful Paint                  |           2.3 s |
| Cumulative Layout Shift                   |           0.004 |
| Total Blocking Time                       |           70 ms |
| Raw production assets                     |      644.34 KiB |
| Asset growth against established baseline |           2.22% |
| Median generation interaction at 100 NPCs |         29.0 ms |
| Median re-roll interaction at 100 NPCs    |         28.4 ms |

All measured generation and re-roll
interactions remained below 100 ms
under the recorded test conditions.

Durable collection recovery and lifecycle
improvements were accepted without requiring
additional performance optimisation.

See the [performance history](../ux/performance-history.md)
for measurement conditions, comparisons
and limitations.

## Delivery and maintenance

The application is deployed through Netlify
with automated validation and Chromium
regression testing.

GitHub Actions supports scheduled browser
compatibility testing and repeatable
visual evidence capture.

Recent development has been undertaken
within a browser-based iPad development
environment using GitHub Codespaces.

Development priorities, acceptance criteria
and significant decisions are maintained
in version-controlled documentation.

The project uses existing development
and hosting infrastructure rather than
introducing additional operational services.

## Visual evidence

The repository history preserves the
evolution of the application from its
original implementation.

Representative mobile, tablet and desktop
captures support comparison of subsequent
interface improvements.

The [shared-release evidence](release-evidence.md) links to
[desktop, tablet and mobile captures](screenshots/release-0-2-0/),
the iPad Safari Revivify capture, and verification results
with their source revisions.

Where historical captures are unavailable,
reconstructed examples must identify
the corresponding source revision.

## Limitations

The application has been evaluated through
developer review, Dungeon Master play-testing,
physical device observations and automated
verification.

Independent customer research and quantitative
gameplay outcome measurements have not yet
been established.

Automated accessibility results do not
establish full WCAG compliance.

Performance results are synthetic measurements
rather than field Core Web Vitals.

The recorded performance baseline relates
to the later development phase, not the
original 2024 implementation.

Offline operation and collection recovery
remain dependent on browser-managed storage
and cached application resources.

## Contributors

NPCinator was conceived and developed
collaboratively by Jacob Neilands and
Roland Neilands.

The outcomes described in this case study
represent shared project achievements,
from the original implementation through
subsequent development and maintenance.

## Supporting documentation

- [Repository history](https://github.com/Wraith908/personal-website/commits/main/)
- [Product vision](../product/vision.md)
- [Product roadmap](../product/roadmap.md)
- [Customer journey](../ux/customer-journey.md)
- [Service blueprint](../ux/service-blueprint.md)
- [Design system](../ux/design-system.md)
- [Design decision log](../ux/decision-log.md)
- [Usability review](../ux/usability-review.md)
- [Performance history](../ux/performance-history.md)
- [Application README](../../README.md)
