# NPCinator — Service Blueprint

## Purpose

Describe how NPCinator delivers its customer
experience through application interactions,
underlying software, supporting infrastructure
and development processes.

Connect customer needs to implemented technical
capabilities and operational responsibilities.

This blueprint describes the current service,
rather than a proposed future architecture.

## Service scope

NPCinator is a free, browser-based character
generation application supporting session
preparation and live tabletop improvisation.

The application is delivered through static
web hosting, with core generation performed
locally within the browser.

Once successfully cached, core functionality
can operate without an active network
connection.

The service does not require a customer account,
remote generation service or central character
database.

## Blueprint structure

The blueprint distinguishes five service layers:

- Physical and digital evidence: what the
  customer sees or receives.
- Customer actions: activities undertaken
  by the Dungeon Master.
- Frontstage interactions: visible application
  behaviour and feedback.
- Backstage processing: software operations
  that support the visible experience.
- Supporting processes: infrastructure,
  development and quality assurance.

The line of interaction separates customer
actions from application interactions.

The line of visibility separates visible
application behaviour from underlying
software processing.

The line of internal interaction separates
application processing from supporting
delivery and maintenance processes.

## Service blueprint

```mermaid
flowchart TB
    subgraph Evidence["Physical and digital evidence"]
        direction LR
        E1["Website or cached app"]
        E2["Character dossier"]
        E3["Updated narrative"]
        E4["Copied or retained NPC"]
        E1 ~~~ E2 ~~~ E3 ~~~ E4
    end

    subgraph Customer["Customer actions"]
        direction LR
        C1["Open NPCinator"]
        C2["Select type and Scry"]
        C3["Assess and refine"]
        C4["Use and retain NPC"]
        C1 --> C2 --> C3 --> C4
    end

    LI["Line of interaction"]

    subgraph Frontstage["Frontstage interactions"]
        direction LR
        F1["Display collection"]
        F2["Reveal character"]
        F3["Re-roll and recovery controls"]
        F4["Copy and recovery feedback"]
        F1 ~~~ F2 ~~~ F3 ~~~ F4
    end

    LV["Line of visibility"]

    subgraph Backstage["Backstage processing"]
        direction LR
        B1["Restore collection"]
        B2["Generate character"]
        B3["Update character state"]
        B4["Serialise and preserve"]
        B1 ~~~ B2 ~~~ B3 ~~~ B4
    end

    LII["Line of internal interaction"]

    subgraph Support["Supporting processes"]
        direction LR
        S1["Netlify and service worker"]
        S2["Datasets and generation rules"]
        S3["Models and regression tests"]
        S4["Storage and diagnostics"]
        S1 ~~~ S2 ~~~ S3 ~~~ S4
    end

    Evidence ~~~ Customer
    Customer --> LI --> Frontstage
    Frontstage --> LV --> Backstage
    Backstage --> LII --> Support
```

The diagram provides a simplified overview.

The following matrices describe the individual
service stages and their supporting mechanisms
in greater detail.

## Customer experience matrix

| Service layer   | Access                                   | Generate                          | Refine                     | Retain and return                  |
| --------------- | ---------------------------------------- | --------------------------------- | -------------------------- | ---------------------------------- |
| Evidence        | Application interface                    | Character dossier                 | Revised narrative          | Copied text or restored collection |
| Customer action | Open application                         | Select archetype and Scry         | Assess and re-roll         | Copy, retain or reopen             |
| Frontstage      | Display controls and existing characters | Reveal new character              | Update selected attribute  | Show recovery or copy feedback     |
| Backstage       | Initialise application and restore state | Apply procedural generation rules | Replace selected attribute | Validate and preserve collection   |
| Support         | Hosting and cached assets                | Content datasets                  | Character models and tests | Browser storage and diagnostics    |

Customer actions are iterative.

A Dungeon Master may repeatedly generate
and refine characters before retaining
a suitable result.

Sourcebook consultation and actual character
role-play occur outside the application.

## Stage 1 — Access and restoration

### Customer experience

The Dungeon Master opens NPCinator and
expects to begin generating characters
with minimal delay.

Previously retained characters should
remain available where browser storage
permits recovery.

### Frontstage

- Responsive application interface.
- Character generation controls.
- Existing character collection.
- Recovery notices where applicable.
- Storage warnings where necessary.

### Backstage

The application initialises its React
component structure and collection state.

The collection recovery service assesses
available session and durable storage.

Compatible stored information is restored.

Conflicting or protected information is
handled explicitly rather than silently
replaced.

### Supporting implementation

| Responsibility      | Implementation                                |
| ------------------- | --------------------------------------------- |
| Application entry   | `src/index.tsx`                               |
| Main interface      | `src/components/Main.tsx`                     |
| Collection state    | `src/hooks/useCollectionSession.ts`           |
| Recovery assessment | `src/services/collectionRecovery.ts`          |
| Session storage     | `src/services/collectionStorage.ts`           |
| Durable backup      | `src/services/collectionBackup.ts`            |
| Recovery notices    | `src/components/CollectionRecoveryNotice.tsx` |

### Service dependencies

Initial access requires the application
assets to be available through hosting
or an existing browser cache.

Collection recovery depends on accessible
and compatible browser storage.

## Stage 2 — Character generation

### Customer experience

The Dungeon Master selects a character
archetype and activates Scry.

A new narrative character dossier appears
without replacing existing characters.

### Frontstage

- Character archetype selection.
- Scry generation action.
- Atmospheric character reveal.
- Responsive character dossier.
- Accessible motion preferences.

### Backstage

The main component requests a generated
character from the generation module.

The generator selects character attributes
from the application datasets.

Weighted selection influences narrative
attributes according to the selected
character archetype.

Patron selection applies the existing
contextual selection logic.

The generated character is added to
the active collection.

### Supporting implementation

| Responsibility         | Implementation                  |
| ---------------------- | ------------------------------- |
| Generation interaction | `src/components/Main.tsx`       |
| Character generation   | `src/characterGenerator.ts`     |
| Weighted selection     | `src/weightedPick.ts`           |
| Patron selection       | `src/patronSelection.ts`        |
| Character structure    | `src/models/Card.ts`            |
| Content structure      | `src/models/DataEntry.ts`       |
| Generation datasets    | `src/data/`                     |
| Character presentation | `src/components/Card.tsx`       |
| Reveal presentation    | `src/components/ScryReveal.tsx` |
| Motion preferences     | `src/hooks/useScryMotion.ts`    |

### Service dependencies

Generation depends on the availability
and validity of the bundled datasets.

It does not require a remote generation
service or active network connection.

## Stage 3 — Assessment and refinement

### Customer experience

The Dungeon Master reviews the character
and regenerates unsuitable attributes
without discarding useful information.

Characters may be removed or recovered
as required.

### Frontstage

- Readable narrative attributes.
- Contextual re-roll controls.
- Character deletion.
- Revivify recovery.
- Confirmed Banish All action.
- Keyboard and focus feedback.

### Backstage

The generation module produces a replacement
for the selected attribute.

The application updates the relevant
character within the active collection.

Deletion retains the most recently removed
character for single-level recovery.

Collection clearing requires confirmation
when multiple characters are present.

The collection state is preserved through
the existing storage mechanisms.

### Supporting implementation

| Responsibility          | Implementation                      |
| ----------------------- | ----------------------------------- |
| Contextual controls     | `src/components/Card.tsx`           |
| Attribute regeneration  | `src/characterGenerator.ts`         |
| Collection mutations    | `src/components/Main.tsx`           |
| Collection preservation | `src/hooks/useCollectionSession.ts` |
| Character presentation  | `src/styles/cards.css`              |
| Reveal and banishment   | `src/styles/reveal.css`             |

### Known friction

Some generated names are difficult to
pronounce naturally.

Name quality improvement is included
in the product roadmap.

Physical device evaluation has also
identified inconsistent keyboard
navigation in iPad Safari.

These limitations are documented rather
than treated as resolved through
automated testing alone.

## Stage 4 — Sourcebook discovery and application

### Customer experience

The Dungeon Master interprets the generated
narrative and consults relevant published
material where required.

The character may then be introduced
during gameplay or retained for preparation.

### Frontstage

- Narrative character dossier.
- Sourcebook references.
- Consistent character presentation.
- Human-readable copied character information.

### Backstage

The character model collects relevant
source references associated with the
generated attributes.

Character formatting converts structured
attributes into readable copied text.

The application provides inspiration
without determining the Dungeon Master's
subsequent narrative decisions.

### Supporting implementation

| Responsibility              | Implementation            |
| --------------------------- | ------------------------- |
| Source reference structures | `src/models/DataEntry.ts` |
| Reference aggregation       | `src/models/Card.ts`      |
| Character text formatting   | `src/models/Card.ts`      |
| Dossier and copy controls   | `src/components/Card.tsx` |
| Indexed content             | `src/data/`               |

### Service boundary

Physical sourcebook consultation and
tabletop role-play are external activities.

NPCinator does not reproduce complete
sourcebooks or provide comprehensive
mechanical character validation.

## Stage 5 — Retention and continuity

### Customer experience

The Dungeon Master retains useful characters
or copies them into external campaign notes.

The application should preserve the active
collection when the customer returns,
subject to browser storage availability.

### Frontstage

- Active character collection.
- Copy confirmation or failure feedback.
- Revivify availability.
- Collection recovery notices.
- Explicit conflict resolution.
- Storage availability warnings.

### Backstage

Collection changes are serialised and
preserved through session storage and
durable local backup.

Stored information is validated before
restoration.

Existing durable information is protected
against inappropriate replacement.

Conflicting collections require an
explicit customer decision.

### Supporting implementation

| Responsibility        | Implementation                                |
| --------------------- | --------------------------------------------- |
| Clipboard interaction | `src/components/Card.tsx`                     |
| Collection model      | `src/models/Collection.ts`                    |
| State coordination    | `src/hooks/useCollectionSession.ts`           |
| Storage validation    | `src/services/collectionStorage.ts`           |
| Durable backup        | `src/services/collectionBackup.ts`            |
| Recovery assessment   | `src/services/collectionRecovery.ts`          |
| Conflict presentation | `src/components/CollectionRecoveryNotice.tsx` |

### Service limitations

Browser storage is not a guaranteed
permanent archive.

Storage restrictions, deletion or corruption
may prevent successful preservation.

Independent named collections and
cross-device synchronisation are outside
the current service scope.

External campaign records remain the
responsibility of the Dungeon Master.

## Cross-cutting service — Offline operation

### Customer experience

Once the application has been successfully
cached, the Dungeon Master can continue
generating and refining characters without
an active network connection.

### Frontstage

- Existing generation interface.
- Offline status information.
- Continued local collection management.
- Update controls reflecting connectivity.

### Backstage

The service worker precaches revisioned
application assets.

Cached assets support application loading
and operation without connectivity.

Character generation and collection
management remain local browser operations.

### Supporting implementation

| Responsibility                | Implementation                     |
| ----------------------------- | ---------------------------------- |
| Service worker                | `src/sw.ts`                        |
| PWA build configuration       | `vite.config.ts`                   |
| Application manifest          | `public/manifest.json`             |
| Connectivity and update state | `src/pwaUpdates.ts`                |
| React update state            | `src/hooks/usePWAUpdates.ts`       |
| Status presentation           | `src/components/FooterDetails.tsx` |

### Service limitations

Offline operation requires a successfully
installed and populated application cache.

The application cannot guarantee that
a browser will retain cached assets
indefinitely.

## Cross-cutting service — Application updates

### Customer experience

An available application update can be
installed at an appropriate time without
an unexpected interruption to gameplay.

### Frontstage

- Update availability notification.
- Explicit update activation.
- Connectivity and installation feedback.
- Collection warnings where applicable.

### Backstage

The application checks for updates
when online.

A waiting service worker is activated
through an explicit customer action.

Collection preservation is assessed
before requesting activation.

Conflicting collections block the
update request until resolved.

The application reloads after the
expected service worker takes control.

### Supporting implementation

| Responsibility       | Implementation                      |
| -------------------- | ----------------------------------- |
| Update coordination  | `src/pwaUpdates.ts`                 |
| Update state hook    | `src/hooks/usePWAUpdates.ts`        |
| Collection preflight | `src/hooks/useCollectionSession.ts` |
| Update interaction   | `src/components/Main.tsx`           |
| Update activation    | `src/sw.ts`                         |
| Hosting cache policy | `netlify.toml`                      |

## Service failure and recovery matrix

| Failure or interruption   | Customer-facing response                        | Supporting mechanism                  | Residual limitation                                    |
| ------------------------- | ----------------------------------------------- | ------------------------------------- | ------------------------------------------------------ |
| Network connection lost   | Continue cached generation                      | Service worker and local generation   | Cache must already be available                        |
| Session snapshot missing  | Restore durable collection                      | Collection recovery service           | Durable storage must be valid                          |
| Collection conflict       | Request explicit resolution                     | Backup comparison and recovery notice | Browser storage operations are not transactional       |
| Invalid stored collection | Protect stored information and warn             | Storage validation                    | Damaged information may not be recoverable             |
| Storage unavailable       | Display relevant warning                        | Storage error handling                | Changes may not survive reopening                      |
| Accidental deletion       | Offer Revivify                                  | Single-level recovery state           | Earlier deletions are not retained                     |
| Clipboard failure         | Display failure feedback                        | Clipboard error handling              | External transfer may require manual action            |
| Update activation failure | Report failure and permit retry where available | Update coordination and diagnostics   | Connectivity and browser behaviour remain dependencies |

The application prioritises preserving
existing information and maintaining
customer control.

These mechanisms reduce known risks
but do not eliminate every possible
browser or storage failure.

## Supporting delivery processes

### Development

GitHub provides source control and
development history.

GitHub Codespaces provides the browser-based
development environment.

Vite supports local development and
production asset generation.

TypeScript provides static type checking.

ESLint and Prettier support consistent
implementation and formatting.

### Quality assurance

| Process                    | Supporting tooling                       |
| -------------------------- | ---------------------------------------- |
| Static analysis            | TypeScript and ESLint                    |
| Formatting verification    | Prettier                                 |
| Dataset duplicate checks   | Repository validation script             |
| Unit and component testing | Vitest and Testing Library               |
| Browser regression testing | Playwright                               |
| Accessibility assessment   | axe and physical device evaluation       |
| PWA lifecycle testing      | Playwright and versioned test builds     |
| Visual evidence            | Automated screenshot capture             |
| Performance assessment     | Local measurement scripts and Lighthouse |

Verification is proportionate to the
scope and risk of each development change.

Automated checks complement rather than
replace real-device evaluation.

### Deployment

Netlify builds and publishes the
static application.

The production build process includes
static checks, unit tests and Chromium
browser regression testing.

Separate verification workflows support
broader browser compatibility, visual
review and PWA lifecycle assessment.

The application does not require a
dedicated generation server or database.

### Operational diagnostics

Local session diagnostics record relevant
application lifecycle, storage and
update events.

Diagnostic history supports investigation
of exceptional behaviour.

The diagnostics are not a remote
customer analytics service.

Routine diagnostic collection is not
required where no unexpected behaviour
has occurred.

## Service responsibilities

| Responsibility                       | Accountable party                                |
| ------------------------------------ | ------------------------------------------------ |
| Product direction                    | Project contributors                             |
| Customer requirements                | Dungeon Master evaluation and contributor review |
| Application implementation           | Project contributors                             |
| Content maintenance                  | Project contributors                             |
| Hosting configuration                | Deployment maintainer                            |
| Automated verification               | Repository build and test processes              |
| Local storage and cache availability | Browser environment                              |
| Published sourcebook consultation    | Dungeon Master                                   |
| Authoritative campaign records       | Dungeon Master                                   |

These responsibilities describe the
current service boundaries rather than
a formal organisational support model.

## Service quality and evidence

The service is evaluated through:

- Direct Dungeon Master experience.
- Automated functional regression tests.
- Representative physical device testing.
- Offline and update lifecycle verification.
- Documented accessibility assessment.
- Repeatable visual and performance evidence.

The service blueprint does not establish
a formal availability agreement or
guaranteed recovery commitment.

Formal customer satisfaction and
task-completion measurements have not
yet been established.

## Improvement traceability

| Service concern                        | Supporting record |
| -------------------------------------- | ----------------- |
| Responsive presentation                | D002 and D010     |
| Contextual refinement                  | D006              |
| Atmospheric presentation               | D007              |
| Keyboard interaction                   | D009              |
| Accidental deletion recovery           | D011              |
| Performance assessment                 | D012              |
| Session preservation                   | D013              |
| Durable recovery and update acceptance | D014              |
| Name quality                           | Roadmap B3        |
| Delivery efficiency                    | Roadmap B5        |
| Generation module separation           | Roadmap B6        |
| Reproducible generation                | Roadmap B7        |

D014 supersedes the temporary-only
collection preservation policy in D013.

Roadmap items describe planned improvements,
not capabilities already delivered.

## Maintenance

Review this blueprint when a material
change affects customer interactions,
application responsibilities, supporting
infrastructure or service reliability.

Update implementation references when
modules are moved or responsibilities
change.

Keep the blueprint aligned with the
implemented application and documented
customer journey.

Preserve a representative version of
the blueprint as part of the shared
release portfolio evidence.

## Related documentation

- [Product vision](../product/vision.md)
- [Customer profile](../product/customer-profile.md)
- [Product roadmap](../product/roadmap.md)
- [Customer journey map](customer-journey.md)
- [UX design brief](design-brief.md)
- [Design system](design-system.md)
- [Design decision log](decision-log.md)
- [Usability review](usability-review.md)
- [Performance history](performance-history.md)
- [Portfolio case study](../portfolio/case-study.md)
