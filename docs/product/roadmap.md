# NPCinator — Product Roadmap

## Purpose

This roadmap guides the continued development
of NPCinator as a standalone character generation
application.

It balances practical Dungeon Master needs,
product quality, maintainability and sustainable
software delivery.

The roadmap concludes with a stable, documented
shared release that preserves the application's
functionality, development history and supporting
evidence.

## Guiding documents

- [Product vision](vision.md)
- [Customer profile](customer-profile.md)
- [Customer journey map](../ux/customer-journey.md)
- [Service blueprint](../ux/service-blueprint.md)
- [Research and feedback framework](research-and-feedback.md)
- [UX design brief](../ux/design-brief.md)
- [Design system](../ux/design-system.md)
- [Design decision log](../ux/decision-log.md)
- [Portfolio case study](../portfolio/case-study.md)

## Prioritisation

Prioritise work according to demonstrated
customer needs, product quality and technical
value.

Use the confirmed active Dungeon Master's
experience as the initial evidence base.

Consider the principles of RICE prioritisation:

- Reach: confirmed customers who benefit.
- Impact: improvement to their experience.
- Confidence: strength of supporting evidence.
- Effort: implementation and maintenance cost.

Potential audience reach remains aspirational
until supported by adoption data or independent
customer feedback.

Do not assign speculative numerical scores
where meaningful evidence is unavailable.

Technical prerequisites and reliability work
may be prioritised independently of direct
customer-facing benefits.

## Delivery approach

Deliver work in small, independently verifiable
increments.

Each development story should establish:

- The problem or opportunity.
- The intended outcome.
- Explicit scope boundaries.
- Appropriate acceptance criteria.
- Proportionate verification requirements.
- Known limitations and dependencies.

Complete and review the active story before
committing to the next.

Avoid introducing unnecessary dependencies,
infrastructure, architectural complexity
or operating expenditure.

Preserve existing functionality unless a
change has been explicitly agreed.

## Project management

Maintain the product roadmap as the record
of development priorities and commitments.

Use identifiable development stories with
defined scope, acceptance criteria and
proportionate verification.

Preserve implementation history through
descriptive Git commits and supporting
decision records.

Review completed work before commencing
the next development increment.

Use issue tracking and project management
tooling where it provides practical value
to delivery, collaboration or feedback
management.

Avoid duplicating existing records or
introducing administrative overhead without
a corresponding benefit.

## Completed foundation

### Character generation

- Weighted character archetypes.
- Narrative character profiles.
- Independent attribute regeneration.
- Sourcebook references.
- Exact dataset duplicate checking.

### Application modernisation

- React and TypeScript application maintenance.
- Migration to Vite.
- Automated type checking, linting and formatting.
- Version and build identification.
- Responsive character collection layout.

### User experience

- Distinctive fantasy visual identity.
- Documented colour and typography system.
- Contextual character controls.
- Clipboard copying and confirmation.
- Atmospheric character reveal.
- Configurable motion preferences.
- Keyboard and focus management.
- Revivify and Banish All interactions.

### Reliability

- Offline application support.
- Controlled application update activation.
- Automatic online update discovery.
- Session collection preservation.
- Durable local collection recovery.
- Explicit collection conflict resolution.
- Exception-focused session diagnostics.

### Quality assurance

- Automated unit testing.
- Browser regression testing.
- Deployment quality gates.
- Offline and update lifecycle testing.
- Repeatable visual captures.
- Automated accessibility checks.
- Performance baselines and regression review.
- Representative physical device testing.

These achievements are subject to the known
limitations documented in the UX decision log
and supporting verification records.

## Shared-release roadmap

The following workstreams define the remaining
scope of the shared release.

Workstream identifiers provide roadmap
organisation without replacing historical
development story identifiers.

The sequence may be adjusted where evidence,
dependencies or implementation effort justify
a change.

### B1 — Product and UX guiding documents

Status: Complete.
Commitment: Required.

Establish maintained documentation that connects
customer needs, product design and delivery.

| Story | Deliverable                         | Status   |
| ----- | ----------------------------------- | -------- |
| B1.1  | Product vision and customer profile | Complete |
| B1.2  | Product roadmap                     | Complete |
| B1.3  | Customer journey map                | Complete |
| B1.4  | Service blueprint                   | Complete |
| B1.5  | Research and feedback framework     | Complete |
| B1.6  | Release and evidence preservation   | Complete |

### B2 — Documentation reconciliation

Status: Complete.
Commitment: Required.

Review existing documentation against the
implemented application.

Remove outdated statements, unnecessary
duplication and unsupported claims.

| Story | Deliverable                                   | Status   |
| ----- | --------------------------------------------- | -------- |
| B2.1  | README accuracy and simplification            | Complete |
| B2.2  | UX documentation reconciliation               | Complete |
| B2.3  | Development case study                        | Complete |
| B2.4  | Licensing, attribution and content provenance | Complete |

### B3 — Name pronounceability

Status: Complete.
Commitment: Required.
Historical stories: 8a, 8b (partial).

Introduced explicit vowel, positional consonant
and name fragment-count weighting.

Refined fragment selection to improve
pronounceability while retaining distinctive
fantasy combinations and name diversity.

Consolidated name endings into the positional
weighting configuration and simplified the
generation algorithm.

Comparative samples of 500 generated names
informed iterative weighting adjustments.

The final sample contained 500 unique names,
with 86.4% containing between four and eight
letters.

Automated tests cover weighting integrity,
name formatting, diversity and generation
boundaries.

Ancestry-specific and cultural naming profiles
remain outside the current release scope.

### B4 — Targeted community engagement

Status: Planned.
Commitment: Limited scope.

Review opportunities to reconnect with
existing audiences and obtain practical
Dungeon Master feedback.

Keep promotional activity proportionate to
the current product capabilities.

Review content attribution and distribution
considerations before broader promotion.

A substantial marketing campaign or feature
expansion is not required for the shared
release.

### B5 — Development tooling efficiency

Status: Planned.
Commitment: Required.
Historical story: 6.4e.3c.3a.2.

Review configuration, verification commands,
report organisation and development workflow.

Reduce unnecessary manual effort and improve
the accessibility of verification results.

Preserve effective deployment quality gates
and avoid replacing working tools without
demonstrated benefit.

### B6 — Reusable generation engine

Status: Complete.
Commitment: Required.
Historical story: 6.5.

The [character generator](../../src/characterGenerator.ts)
exposes generation and field re-roll functions to the
React interface. The [generator tests](../../src/characterGenerator.test.ts)
exercise these functions directly in Node, covering all
character types and verifying that each re-roll changes
only the selected field.

### B7 — Deterministic generation

Status: Complete.
Commitment: Required.

First-name generation, full character generation,
and individual field re-rolls accept an optional
random function. Tests cover repeatable name
sequences, all five character types, and all nine
re-roll fields. Ordinary application use defaults
to Math.random.

### B8 — Portable NPC data model

Status: Conditional.
Commitment: Review required.

Assess the practical value of improving
character identity, data validation and
portability beyond the existing model.

Retain compatibility with existing stored
collections.

Introduce additional schema or identity
complexity only where justified by a
demonstrated requirement.

Review alongside B9 before implementation.

### B9 — Import and export

Status: Conditional.
Commitment: Review required.
Historical story: 11.

Assess whether structured character or
collection interchange provides sufficient
practical and technical value.

Consider the existing clipboard functionality
and durable collection recovery.

Agree the smallest useful implementation
before committing development effort.

Shared-release decision for B8 and B9: defer a portable
NPC schema and structured import and export. Use the
existing single-NPC clipboard text for campaign notes
and retain the versioned browser collection recovery.

Revisit when a campaign workflow needs structured fields
that the clipboard text cannot carry, or when collection
transfer between browsers or devices is required.

### B10 — Portfolio evidence and release acceptance

Status: Planned.
Commitment: Required.

Consolidate evidence of product design,
software engineering, quality assurance
and real-world application usage.

Preserve representative screenshots,
architectural documentation, verification
results and known limitations.

Complete the final assessment against
the release acceptance criteria.

Confirm applicable content licences,
attribution and distribution permissions.

### B11 — Shared release and repository transition

Status: Planned.
Commitment: Required.
Historical story: 14.

Preserve a stable, independently accessible
reference release for both contributors.

Establish the repository arrangements
for continued collaborative development
and active administration.

Retain contributor development access
and preserve existing copyright ownership.

Evaluate repository forking, transfer
and tagged reference releases against
these objectives.

Preserve relevant development history,
release evidence and attribution.

Confirm applicable content permissions
and repository arrangements before
completing the transition.

## Deferred scope

The following items remain recognised but
are not required for the shared release.

| Historical story | Scope                                          |
| ---------------- | ---------------------------------------------- |
| 6.4f.1           | Portrait branding and logo refinement          |
| 6.4f.2           | Reveal animation fluidity                      |
| 6.4f.3           | Revivify animation refinement                  |
| 6.4e.3c.3c       | Historical application upgrade testing         |
| 6.4e.3c.3d       | Independent multi-tab collections              |
| 7                | Multiple named collections                     |
| 8b–8c            | Further naming diversity and cultural profiles |
| 9                | Nicknames, titles and aliases                  |
| 10               | Owned-sourcebook filtering                     |
| 12               | NPC relationship generation                    |
| 13               | Interconnected group generation                |
| 15               | Public generation API                          |
| 16               | External application integration               |
| 17               | Attribute locking                              |

Additional ruleset support, advanced character
editing, comprehensive stat blocks and other
expanded generation capabilities are outside
the committed shared-release scope.

Deferred work may be reconsidered where an
observed defect or compelling customer need
justifies a change in priorities.

## Ongoing maintenance

Continue passive monitoring of unexpected
collection loss and recovery behaviour.

Investigate material functional, accessibility
or performance regressions.

Maintain appropriate dependency updates
and compatibility verification.

Address significant defects independently
of the feature delivery sequence.

## Release acceptance

Before establishing the shared release:

- Complete the agreed development scope.
- Resolve conditional roadmap items.
- Verify application functionality and reliability.
- Review responsive behaviour and accessibility.
- Assess performance against established baselines.
- Reconcile product and technical documentation.
- Record known limitations and accepted exceptions.
- Confirm contributor attribution and licensing.

Preserve existing collection compatibility
and sustainable deployment arrangements.

## Release evidence

Preserve a concise record of the shared
release, including:

- Application version and exact source revision.
- Git release tag and deployment reference.
- Final verification and performance results.
- Representative historical and final screenshots.
- Reproducible build and verification instructions.
- Updated development case study.

Use existing screenshot capture tooling
where appropriate.

Include representative desktop, tablet and
mobile layouts, together with significant
interaction and recovery states.

Retain selected screenshots under
`docs/portfolio/screenshots/` with sufficient
metadata to identify their source and context.

Clearly distinguish original historical
captures from reconstructed examples.

Preserve evidence independently of temporary
workflow artefacts and subsequent changes
to the live application.

## Repository transition

Confirm release acceptance, contributor
arrangements and relevant content rights
before transitioning repository administration.

Preserve the identified shared release and
its supporting evidence.

Ensure the existing shared project remains
independently accessible.

The shared release must stand on its own
merits without requiring further product
expansion.

## Roadmap maintenance

Review this roadmap after each completed
development story.

Record completed work and reconsider the
next delivery increment.

Distinguish planned, active, completed,
conditional and deferred work.

Do not treat a proposed capability as an
implemented achievement.

Reassess product direction and remaining
priorities following the shared release.
