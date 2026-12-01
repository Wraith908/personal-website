NPCinator — UX Design Decision Log

Product context

NPCinator is an offline-capable D&D character generation application intended to support rapid improvisation during tabletop role-playing sessions.

The interface modernisation aims to improve immersion, readability, accessibility and interaction efficiency while preserving existing generation functionality.

D001 — Illustrated visual identity

Status: Accepted with deferred refinements.

Adopt illuminated manuscript typography, antique brass, burnished copper and verdigris to establish a distinctive fantasy identity.

Use decorative typography selectively, with conventional interface typography for functional controls.

Evidence: Iterative review on iPad Safari identified insufficient wordmark legibility and horizontal overflow. Responsive sizing and layout regression checks were introduced.

Outstanding: Portrait-mobile wordmark legibility, logo refresh and verification of underlying decorative font artwork rights.

D002 — Responsive character collection

Status: Approved; implementation pending validation.

Use a responsive grid of parchment-style character dossiers with naturally sized heights and top-aligned rows.

Prioritise readable narrative text over maximum card density.

Alternatives considered:

- Fixed-height cards: rejected because narrative length varies.
- Masonry layout: deferred because predictable reading order is preferable.
- Dense multi-column layout: rejected at smaller viewport sizes.

Validation: Responsive browser tests, horizontal overflow assertions and representative viewport screenshots.

D003 — Progressive enhancement

Status: Ongoing design principle.

Decorative features must not compromise core generation functionality, offline availability, accessibility or performance.

Use local fonts, native interface controls, solid-colour fallbacks and optional CSS enhancements.

D004 — Repeatable visual evidence

Status: Implementation pending validation.

Use automated browser captures to establish comparable before-and-after design evidence across mobile, tablet and desktop viewport sizes.

Seed character generation for more consistent comparisons.

Visual captures supplement rather than replace real-device review and formal accessibility testing.

Research limitations

Current design evidence consists of developer evaluation, observed device-specific issues and automated regression testing.

No formal customer interviews, usability studies or customer satisfaction measurements have yet been conducted.
